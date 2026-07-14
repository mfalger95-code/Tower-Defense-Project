/* Bramblewick — gameplay engine: waves, towers, critters, geese, abilities, rendering. */
const Game = (() => {

  let canvas, ctx, bgCanvas;
  let dom = {};
  let level = null;
  let paths = [];          // [{pts:[{x,y}], segLens, len}]
  let pathTiles = new Set();
  let blockedTiles = new Set();
  let mods = null;

  let S = null;            // per-level mutable state
  let rafId = null;
  let lastT = 0;
  let onEnd = null;        // callback(result)

  const AB = ABILITIES;

  /* ============================ helpers ============================ */
  function mulberry(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const px = t => (t + 0.5) * TILE;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function buildPath(waypoints) {
    const pts = waypoints.map(([tx, ty]) => ({ x: px(tx), y: px(ty) }));
    const segLens = [];
    let len = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segLens.push(l); len += l;
    }
    return { pts, segLens, len };
  }

  function posAt(p, d) {
    d = Math.max(0, Math.min(p.len, d));
    let acc = 0;
    for (let i = 0; i < p.segLens.length; i++) {
      if (d <= acc + p.segLens[i] || i === p.segLens.length - 1) {
        const t = p.segLens[i] ? (d - acc) / p.segLens[i] : 0;
        const a = p.pts[i], b = p.pts[i + 1];
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx: Math.sign(b.x - a.x), dy: Math.sign(b.y - a.y) };
      }
      acc += p.segLens[i];
    }
    const last = p.pts[p.pts.length - 1];
    return { x: last.x, y: last.y, dx: 1, dy: 0 };
  }

  function nearestOnPath(pt) {
    // returns {path, d, dist}
    let best = { path: 0, d: 0, dist: 1e9 };
    paths.forEach((p, pi) => {
      let acc = 0;
      for (let i = 0; i < p.pts.length - 1; i++) {
        const a = p.pts[i], b = p.pts[i + 1];
        const abx = b.x - a.x, aby = b.y - a.y;
        const l2 = abx * abx + aby * aby;
        let t = l2 ? ((pt.x - a.x) * abx + (pt.y - a.y) * aby) / l2 : 0;
        t = Math.max(0, Math.min(1, t));
        const cx = a.x + abx * t, cy = a.y + aby * t;
        const dd = Math.hypot(pt.x - cx, pt.y - cy);
        if (dd < best.dist) best = { path: pi, d: acc + Math.sqrt(l2) * t, dist: dd };
        acc += Math.sqrt(l2);
      }
    });
    return best;
  }

  function computePathTiles() {
    pathTiles = new Set();
    for (const wps of level.paths) {
      for (let i = 0; i < wps.length - 1; i++) {
        const [x1, y1] = wps[i], [x2, y2] = wps[i + 1];
        const sx = Math.sign(x2 - x1), sy = Math.sign(y2 - y1);
        let x = x1, y = y1;
        while (true) {
          if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H) pathTiles.add(x + ',' + y);
          if (x === x2 && y === y2) break;
          x += sx; y += sy;
        }
      }
    }
  }

  /* ============================ Midnight Raid (heroic remix) ============================ */
  /* Deep-clones the level's mutable fields so normal play (level = lv, untouched) can
     never be affected — the clone alone carries `heroic:true`, so heroicRuleActive()
     only ever fires inside an actual heroic run, never off the level's static data. */
  function heroicTransform(lv) {
    const clone = JSON.parse(JSON.stringify(lv));
    clone.heroic = true;
    clone.hpMult = lv.hpMult * 1.5;
    clone.hpRamp = (lv.hpRamp || 0) + 0.02;
    clone.waves = clone.waves.map(wave => wave.map(g => Object.assign({}, g, { gap: Math.max(0.1, (g.gap || 0.2) * 0.85) })));
    return clone;
  }
  function heroicRuleActive(rule) {
    return !!(level && level.heroic && level.heroicRule === rule);
  }

  /* ============================ level setup ============================ */
  function start(lv, bonusCoins, heroic) {
    level = heroic ? heroicTransform(lv) : lv;
    mods = SaveGame.mods();
    paths = level.paths.map(buildPath);
    computePathTiles();

    const rng = mulberry(level.seed * 7919);
    blockedTiles = new Set();
    const decor = { trees: [], flowers: [] };
    for (let i = 0; i < 26; i++) {
      const tx = Math.floor(rng() * GRID_W), ty = Math.floor(rng() * GRID_H);
      const key = tx + ',' + ty;
      if (pathTiles.has(key) || blockedTiles.has(key)) continue;
      if (i < 9) { blockedTiles.add(key); decor.trees.push({ x: px(tx), y: px(ty) + 16 }); }
      else decor.flowers.push({ x: px(tx) + (rng() - 0.5) * 24, y: px(ty) + (rng() - 0.5) * 24, c: rng() });
    }

    const maxSnacks = heroicRuleActive('snacks10') ? 10 : 20;
    S = {
      coins: level.startCoins + bonusCoins + (SaveGame.state.buildings.duckpond ? 2 : 0) + (SaveGame.state.buildings.fountain ? 5 : 0),
      snacks: maxSnacks, maxSnacks,
      waveIndex: 0, phase: 'idle', cdT: 0,
      towers: [], enemies: [], projectiles: [], hayballs: [], effects: [], stains: [], zones: [],
      particles: [], shake: { t: 0, mag: 0, dur: 0 },
      spawner: null,
      placing: null, targeting: null, selected: null,
      hover: null, mouse: { x: -99, y: -99 },
      speed: 1, paused: false, time: 0,
      cds: { hay: 0, snack: 0 },
      stats: { towersBuilt: 0, built: {}, abilityUses: 0, daresWon: 0 },
      bossRef: null,
      sfxTick: 0,
      lastCoins: 0, lastSnacks: 0,
      dareOffer: null, dareAccepted: false, activeDare: null, dareSnacksLost: 0, usedBigDare: false,
    };
    S.lastCoins = S.coins; S.lastSnacks = S.snacks;

    renderBackground(decor, rng);
    updateHud(true);
    buildCards();
    dom.wavemax.textContent = level.waves.length;
    updateWaveBtn();
    updateDareUI();
    dom.pauseBtn.textContent = '⏸';
    dom.speedBtn.textContent = '1×';
    hideTowerPanel();
    if (dom.heroicPill) {
      if (heroic) {
        dom.heroicPill.style.display = '';
        dom.heroicRuleName.textContent = HEROIC_RULES[lv.heroicRule] ? HEROIC_RULES[lv.heroicRule].name : '';
      } else {
        dom.heroicPill.style.display = 'none';
      }
    }
    lastT = performance.now();
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    S = null; level = null;
  }

  /* ============================ background ============================ */
  function renderBackground(decor, rng) {
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = GRID_W * TILE; bgCanvas.height = GRID_H * TILE;
    const b = bgCanvas.getContext('2d');

    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        b.fillStyle = (x + y) % 2 ? '#7aa153' : '#80a758';
        b.fillRect(x * TILE, y * TILE, TILE, TILE);
        if (rng() < 0.3) {
          b.fillStyle = '#6f9749';
          b.fillRect(x * TILE + Math.floor(rng() * 32), y * TILE + Math.floor(rng() * 32), 6, 4);
        }
      }
    }
    // path (dirt) with soft edge
    for (const key of pathTiles) {
      const [x, y] = key.split(',').map(Number);
      b.fillStyle = '#b08e5a';
      b.fillRect(x * TILE - 3, y * TILE - 3, TILE + 6, TILE + 6);
    }
    for (const key of pathTiles) {
      const [x, y] = key.split(',').map(Number);
      b.fillStyle = '#c9a36b';
      b.fillRect(x * TILE, y * TILE, TILE, TILE);
      b.fillStyle = '#bd965f';
      for (let i = 0; i < 3; i++) b.fillRect(x * TILE + Math.floor(rng() * 30), y * TILE + Math.floor(rng() * 30), 7, 5);
    }
    // flowers
    for (const f of decor.flowers) {
      b.fillStyle = f.c < 0.33 ? '#e79aa0' : f.c < 0.66 ? '#f0e0c0' : '#e8a33d';
      b.fillRect(f.x - 3, f.y - 3, 6, 6);
      b.fillStyle = '#f7d354'; b.fillRect(f.x - 1, f.y - 1, 2, 2);
    }
    // trees
    for (const t of decor.trees) Sprites.draw(b, 'tree', t.x, t.y);
    // spawn signs + pantry
    for (const p of paths) {
      const s = posAt(p, 14);
      Sprites.draw(b, 'signpost', s.x, s.y + 10);
    }
    const endP = paths[0];
    const e = posAt(endP, endP.len - 20);
    Sprites.draw(b, 'pantry', e.x, e.y + 14);
  }

  /* ============================ Wave Dares ============================ */
  function waveHasBoss(waveGroups) {
    return waveGroups.some(g => ENEMIES[g.e] && ENEMIES[g.e].boss);
  }
  function lastNonBossWaveIndex(lv) {
    for (let i = lv.waves.length - 1; i >= 0; i--) if (!waveHasBoss(lv.waves[i])) return i;
    return -1;
  }
  function dareRewardText(d) {
    return d.reward.coins ? ('+' + d.reward.coins + '🪙') : ('+' + d.reward.blueprints + '📜');
  }
  /* Deterministically decides whether the *upcoming* wave (S.waveIndex, already
     advanced past the wave that just finished) offers a dare — see data.js DARES
     for the formulas. Called only when a countdown begins, so wave 0 and any
     boss wave are naturally excluded (no countdown ever precedes them). */
  function offerDare() {
    S.dareOffer = null;
    S.dareAccepted = false;
    const upcoming = S.waveIndex;
    if (upcoming <= 0 || upcoming >= level.waves.length) return;
    if (waveHasBoss(level.waves[upcoming])) return;
    if ((level.seed * 7 + upcoming) % 2 !== 1) return;
    let def = DARES[(level.seed + upcoming) % DARES.length];
    if (!S.usedBigDare && upcoming === lastNonBossWaveIndex(level)) { def = BIGDARE; S.usedBigDare = true; }
    S.dareOffer = { wave: upcoming, def };
  }
  function acceptDare() {
    if (!S || S.phase !== 'countdown' || !S.dareOffer || S.dareOffer.wave !== S.waveIndex || S.dareAccepted) return;
    S.dareAccepted = true;
    Sfx.play('click');
    updateDareUI();
  }
  function updateDareUI() {
    if (!dom.dareCard) return;
    if (S && S.phase === 'countdown' && S.dareOffer && S.dareOffer.wave === S.waveIndex) {
      dom.dareCard.classList.remove('hidden');
      dom.dareText.textContent = S.dareOffer.def.text + ' ' + dareRewardText(S.dareOffer.def);
      dom.dareAccept.textContent = S.dareAccepted ? 'Dare accepted!' : 'Accept the dare!';
      dom.dareAccept.disabled = S.dareAccepted;
    } else {
      dom.dareCard.classList.add('hidden');
    }
  }
  /* A snack loss during the currently-active dared wave — tallied separately from
     S.snacks itself so a mid-wave thief recapture can never mask an earlier loss. */
  function loseSnacks(n) {
    S.snacks -= n;
    if (S.activeDare) S.dareSnacksLost += n;
  }
  function resolveDare() {
    const dare = S.activeDare;
    S.activeDare = null;
    if (!dare) return;
    if (!S.dareSnacksLost) {
      if (dare.reward.coins) S.coins += dare.reward.coins;
      else { SaveGame.state.blueprints += dare.reward.blueprints; SaveGame.save(); }
      floatText(px(GRID_W / 2), 90, dareRewardText(dare) + ' dare won!', '#f4c467', true);
      sparkle(px(GRID_W / 2), 90, 8);
      Sfx.play('coin');
      S.stats.daresWon++;
    } else {
      floatText(px(GRID_W / 2), 90, 'the dare slips away…', '#c9b8a8');
    }
    S.dareSnacksLost = 0;
  }

  /* ============================ spawner ============================ */
  function startWave() {
    const wave = level.waves[S.waveIndex];
    const dared = S.dareOffer && S.dareOffer.wave === S.waveIndex && S.dareAccepted;
    S.activeDare = dared ? S.dareOffer.def : null;
    S.dareSnacksLost = 0;
    S.dareOffer = null;
    S.dareAccepted = false;
    S.spawner = wave.map(g => ({ ...g, spawned: 0, t: g.delay, gap: Math.max(0.2, g.gap || 0.2) }));
    if (S.activeDare && S.activeDare.crowd) {
      S.spawner.push({ e: 'bunny', n: S.activeDare.crowd, spawned: 0, t: 0.3, gap: 0.5, path: 0 });
    }
    updateDareUI();
    S.phase = 'wave';
    const finalWave = S.waveIndex === level.waves.length - 1;
    S.effects.push({
      type: 'banner',
      str: finalWave ? 'Final wave!' : 'Wave ' + (S.waveIndex + 1) + ' — here they come!',
      t: 0, dur: 1.6,
    });
    Sfx.play('wavestart');
    updateWaveBtn();
  }

  function spawnEnemy(type, pathIdx, atD) {
    const def = ENEMIES[type];
    // Bosses carry their own explicit hp buff (see ENEMIES.tusker) — they always
    // spawn on a level's final wave, so stacking the crescendo ramp on top would
    // multiply two "make it harder" knobs together and blow way past the
    // intended number. Trash mobs still ramp across the wave sequence.
    const hpMult = level.hpMult * (1 + (level.hpRamp || 0) * (def.boss ? 0 : S.waveIndex));
    const dareHpMult = S.activeDare ? S.activeDare.hpMult : 1;
    const dareSpdMult = S.activeDare ? S.activeDare.speedMult : 1;
    const heroicSpdMult = level.heroic ? 1.10 : 1;
    const totalHpMult = hpMult * dareHpMult;
    const e = {
      type, def,
      hp: def.hp * totalHpMult, maxHp: def.hp * totalHpMult,
      spdMult: dareSpdMult * heroicSpdMult,
      path: pathIdx || 0, d: atD !== undefined ? atD : -10, dir: 1,
      slowAmt: 0, stopT: 0, toffeeT: 0,
      engagedGoose: null, carrying: false,
      mud: !!def.mud, mudHits: 0,
      chargeT: def.charge ? 3 + Math.random() * 2 : 0, chargeActive: 0,
      napped: false, napT: 0, summonT: 9,
      wobble: Math.random() * 6.28,
      dead: false, gone: false,
      flashT: 0, jolt: 0,
    };
    S.enemies.push(e);
    if (def.boss) { S.bossRef = e; Sfx.play('boss'); shake(5, 0.25); }
    return e;
  }

  function updateSpawner(dt) {
    if (S.phase !== 'wave' || !S.spawner) return;
    let allDone = true;
    for (const g of S.spawner) {
      if (g.spawned >= g.n) continue;
      allDone = false;
      g.t -= dt;
      while (g.t <= 0 && g.spawned < g.n) {
        spawnEnemy(g.e, g.path);
        g.spawned++;
        g.t += g.gap;
      }
    }
    if (allDone && S.enemies.length === 0) {
      resolveDare();
      S.waveIndex++;
      if (S.waveIndex >= level.waves.length) { win(); }
      else {
        S.phase = 'countdown'; S.cdT = 12;
        const bonus = 5 + S.waveIndex * 2; // wave clear bonus
        S.coins += bonus;
        floatText(px(GRID_W / 2), 60, '+' + bonus + '🪙 wave bonus!', '#f4c467');
        sparkle(px(GRID_W / 2), 60, 6);
        Sfx.play('coin');
        offerDare();
      }
      updateHud();
      updateWaveBtn();
      updateDareUI();
    }
  }

  /* ============================ combat ============================ */
  function damageEnemy(e, amt, opts) {
    if (e.dead || e.gone) return;
    opts = opts || {};
    if (e.mud) {
      if (opts.splash) {
        e.mudHits++;
        if (e.mudHits >= 2) { e.mud = false; mudOff(e); }
      } else {
        amt *= 0.4;
      }
    }
    if (e.napT > 0) amt *= 1.5;
    e.hp -= amt;
    if (!opts.tick) { e.flashT = 0.09; e.jolt = 3; } // discrete hit: white flash + jolt (not per-frame goose ticks)
    if (opts.toffee) { e.toffeeT = 1.2; }
    if (e.hp <= 0) shoo(e);
  }

  function mudOff(e) {
    const p = posAt(paths[e.path], e.d);
    floatText(p.x, p.y - 30, 'splash!', '#8fb7d8');
  }

  function shoo(e) {
    e.dead = true;
    S.coins += e.def.coin;
    // Scrapbook tally lives in the persistent save (not per-run S), but isn't flushed
    // to localStorage here — win()/lose() already call SaveGame.save() at the natural
    // end-of-run checkpoint, same as every other save-only-at-checkpoints field.
    const sv = SaveGame.state;
    sv.critters[e.type] = (sv.critters[e.type] || 0) + 1;
    const p = posAt(paths[e.path], e.d);
    floatText(p.x, p.y - 34, '+' + e.def.coin, '#f4c467');
    ring(p.x, p.y - 12, 20, '#f5e9d3');
    if (e.carrying) {
      S.snacks = Math.min(S.maxSnacks, S.snacks + 1);
      floatText(p.x, p.y - 50, '+1🥨 recovered!', '#8fae6b');
    }
    if (e.engagedGoose) e.engagedGoose.enemy = null;
    // dizzy-critter celebration: no one gets hurt, they just get shooed off
    S.effects.push({ type: 'shooed', sprite: e.def.sprite, x: p.x, y: p.y, t: 0, dur: 0.5 });
    sparkle(p.x, p.y - 10, 3);
    burst(p.x, p.y - 10, '#f4c467', 4 + Math.floor(Math.random() * 3));
    if (S.sfxTick++ % 2 === 0) Sfx.play('shoo');
    Sfx.play('pop');
    updateHud();
  }

  function leak(e) {
    e.gone = true;
    if (e.engagedGoose) e.engagedGoose.enemy = null;
    loseSnacks(e.def.steal);
    const p = posAt(paths[e.path], e.d);
    floatText(p.x - 20, p.y - 30, '-' + e.def.steal + '🥨', '#d07a53');
    Sfx.play('nibble');
    updateHud();
    if (S.snacks <= 0) { S.snacks = 0; lose(); }
  }

  /* ============================ updates ============================ */
  function updateEnemies(dt) {
    for (const e of S.enemies) {
      if (e.dead || e.gone) continue;
      const p = paths[e.path];

      if (e.flashT > 0) e.flashT = Math.max(0, e.flashT - dt);
      if (e.jolt > 0) e.jolt = Math.max(0, e.jolt - 20 * dt);

      // boss behaviors
      if (e.def.boss) {
        e.summonT -= dt;
        if (e.summonT <= 0 && e.d > 0) {
          e.summonT = 9;
          for (let i = 0; i < 4; i++) spawnEnemy('bunny', e.path, Math.max(0, e.d - 20 - i * 18));
          const bp = posAt(p, e.d);
          floatText(bp.x, bp.y - 70, '*polite summoning oink*', '#f5e9d3');
        }
        if (!e.napped && e.hp <= e.maxHp / 2) { e.napped = true; e.napT = 6; }
        if (e.napT > 0) {
          e.napT -= dt;
          e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.02 * dt);
          if (Math.random() < dt * 2) {
            const bp = posAt(p, e.d);
            floatText(bp.x + 20, bp.y - 60, 'Z z z', '#c9b8a8');
          }
          continue; // napping: no movement
        }
      }

      // boar charge
      if (e.def.charge && !e.engagedGoose) {
        if (e.chargeActive > 0) e.chargeActive -= dt;
        else {
          e.chargeT -= dt;
          if (e.chargeT <= 0) { e.chargeActive = 0.8; e.chargeT = 4 + Math.random() * 2; e.trampledGeese = null; }
        }
      }

      // speed
      let spd = e.def.speed * e.spdMult * (1 - Math.min(0.65, e.slowAmt));
      if (e.chargeActive > 0) spd *= 2.2;
      if (e.carrying) spd *= 1.45;
      if (e.stopT > 0) { e.stopT -= dt; spd = 0; }
      if (e.engagedGoose) spd = 0;

      e.d += spd * dt * e.dir;

      if (e.dir === 1 && e.d >= p.len) {
        if (e.def.thief && !e.carrying) {
          // grab snacks and run for it
          e.carrying = true; e.dir = -1; e.d = p.len - 1;
          loseSnacks(e.def.steal);
          const ep = posAt(p, e.d);
          floatText(ep.x - 10, ep.y - 40, '-' + e.def.steal + '🥨 stolen!', '#d07a53');
          Sfx.play('nibble');
          updateHud();
          if (S.snacks <= 0) { S.snacks = 0; lose(); return; }
        } else {
          leak(e);
          if (S.phase === 'lost') return;
        }
      } else if (e.dir === -1 && e.d <= 0) {
        e.gone = true; // escaped with the goods
      }
      e.slowAmt = 0; // recomputed by bards next frame
      if (e.toffeeT > 0) { e.toffeeT -= dt; e.slowAmt = Math.max(e.slowAmt, 0.25); }
    }
    S.enemies = S.enemies.filter(e => !e.dead && !e.gone);
    if (S.bossRef && (S.bossRef.dead || S.bossRef.gone)) S.bossRef = null;
  }

  /* Branch definition for a specialized (tier 3) tower — null below tier 3. */
  function branchOf(t) {
    if (t.tier < 2 || !t.branch) return null;
    return TOWERS[t.type].branches.find(b => b.id === t.branch) || null;
  }

  function towerStats(t) {
    const tw = TOWERS[t.type];
    const br = branchOf(t);
    const base = br ? br.stats : tw.levels[Math.min(t.tier, tw.levels.length - 1)];
    const s = Object.assign({}, base);
    if (t.type === 'watch') {
      s.dmg *= mods.watchDmg; s.range *= mods.watchRange; s.rate /= mods.watchRate;
    } else if (t.type === 'pie') {
      s.dmg *= mods.pieDmg; s.splash *= mods.pieSplash; s.rate /= mods.pieRate;
    } else if (t.type === 'bard') {
      s.range *= mods.bardRange; s.slow += mods.bardSlow;
    } else if (t.type === 'goose') {
      s.ghp *= mods.gooseHp; s.gdps *= mods.gooseDps; s.respawn *= mods.gooseSpawn;
    }
    return s;
  }

  function pickTarget(t, range) {
    let best = null, bestScore = -1;
    for (const e of S.enemies) {
      if (e.dead || e.gone) continue;
      const p = posAt(paths[e.path], e.d);
      if (Math.hypot(p.x - t.x, p.y - t.y) > range) continue;
      const score = (e.carrying ? 10000 : 0) + e.d;
      if (score > bestScore) { bestScore = score; best = e; }
    }
    return best;
  }

  function updateTowers(dt) {
    // jam zones: sticky patches from Jam Bomb splats — slow like a bard aura
    // (max wins, recomputed every frame), so they layer with slows, never stack.
    for (const z of S.zones) {
      z.t += dt;
      for (const e of S.enemies) {
        if (e.dead || e.gone) continue;
        const p = posAt(paths[e.path], e.d);
        if (Math.hypot(p.x - z.x, p.y - z.y) <= z.r) e.slowAmt = Math.max(e.slowAmt, 0.4);
      }
    }
    S.zones = S.zones.filter(z => z.t < z.dur);

    // bard auras first
    const bards = S.towers.filter(t => t.type === 'bard');
    for (const b of bards) {
      const s = towerStats(b);
      for (const e of S.enemies) {
        if (e.dead || e.gone) continue;
        const p = posAt(paths[e.path], e.d);
        if (Math.hypot(p.x - b.x, p.y - b.y) <= s.range) e.slowAmt = Math.max(e.slowAmt, s.slow);
      }
    }

    for (const t of S.towers) {
      const s = towerStats(t);

      if (t.bornT > 0) {
        t.bornT = Math.max(0, t.bornT - dt);
        if (t.bornT === 0 && !t.landed) { t.landed = true; puff(t.x, t.y + 18, '#c9a36b', 6); }
      }
      if (t.fireT > 0) t.fireT = Math.max(0, t.fireT - dt);

      if (t.type === 'goose') { updateGeese(t, s, dt); continue; }
      if (t.type === 'bard') {
        t.pulse = (t.pulse || 0) + dt;
        if (t.branch === 'lullaby') updateLullaby(t, s, dt);
        continue;
      }

      // Anthem (1.15) and Encore (1.1) share the rateFactor mechanism: strongest
      // aura in range wins, they never multiply together.
      let rateFactor = 1;
      for (const b of bards) {
        const bs = towerStats(b);
        if (Math.hypot(t.x - b.x, t.y - b.y) > bs.range) continue;
        if (b.branch === 'anthem') rateFactor = Math.max(rateFactor, 1.15);
        else if (mods.bardEncore) rateFactor = Math.max(rateFactor, 1.1);
      }
      t.cool -= dt * rateFactor;
      if (t.cool > 0) continue;

      const target = pickTarget(t, s.range);
      if (!target) continue;
      t.cool = s.rate;

      const tp = posAt(paths[target.path], target.d);
      if (t.type === 'watch') {
        let dmg = s.dmg;
        let crit = false;
        if (mods.watchCrit && Math.random() < mods.watchCrit) {
          dmg *= t.branch === 'sniper' ? 3 : 2; // sniper nests line up the perfect bonk
          crit = true;
        }
        S.projectiles.push({ kind: 'acorn', x: t.x, y: t.y - 40, target, dmg, speed: 340, crit });
        t.fireT = 0.12;
        if (S.sfxTick++ % 3 === 0) Sfx.play('thunk');
      } else if (t.type === 'pie') {
        const fly = Math.hypot(tp.x - t.x, tp.y - t.y) / 190;
        const lead = posAt(paths[target.path], target.d + target.def.speed * target.spdMult * (1 - Math.min(0.65, target.slowAmt)) * fly * target.dir * (target.stopT > 0 || target.engagedGoose ? 0 : 1));
        S.projectiles.push({ kind: 'pie', x: t.x, y: t.y - 34, sx: t.x, sy: t.y - 34, ix: lead.x, iy: lead.y, t: 0, fly: Math.max(0.35, fly), dmg: s.dmg, splash: s.splash, jam: t.branch === 'jam' });
        t.fireT = 0.12;
        if (S.sfxTick++ % 2 === 0) Sfx.play('thunk');
      }
    }
  }

  /* Deep Lullaby: every 6s, one random non-boss critter in range gets a proper nap. */
  function updateLullaby(t, s, dt) {
    if (t.napT === undefined) t.napT = 6;
    t.napT -= dt;
    if (t.napT > 0) return;
    const eligible = S.enemies.filter(e => {
      if (e.dead || e.gone || e.def.boss) return false;
      const p = posAt(paths[e.path], e.d);
      return Math.hypot(p.x - t.x, p.y - t.y) <= s.range;
    });
    if (!eligible.length) { t.napT = 0; return; } // stay ready until someone wanders in
    const e = eligible[Math.floor(Math.random() * eligible.length)];
    e.stopT = Math.max(e.stopT, 1.2);
    const p = posAt(paths[e.path], e.d);
    floatText(p.x, p.y - 34, '💤', '#8fb7d8');
    t.napT = 6;
  }

  function updateGeese(t, s, dt) {
    if (!t.geese) t.geese = [];
    // maintain roster size
    while (t.geese.length < s.geese) {
      const offset = (t.geese.length - (s.geese - 1) / 2) * 20;
      t.geese.push({ alive: true, hp: s.ghp, maxHp: s.ghp, offset, respawnT: 0, enemy: null });
    }
    for (const g of t.geese) {
      if (!g.alive) {
        g.respawnT -= dt;
        if (g.respawnT <= 0) { g.alive = true; g.hp = s.ghp; g.maxHp = s.ghp; Sfx.play('honk'); }
        continue;
      }
      const guardD = t.guard.d + g.offset;
      if (g.enemy && (g.enemy.dead || g.enemy.gone)) g.enemy = null;
      if (!g.enemy) {
        for (const e of S.enemies) {
          if (e.dead || e.gone || e.def.boss || e.engagedGoose || e.def.dodge) continue;
          if (e.path !== t.guard.path) continue;
          if (Math.abs(e.d - guardD) < 16) {
            if (e.def.charge && e.chargeActive > 0) {
              if (t.branch === 'swan') {
                // Royal Swan cannot be trampled: the charge breaks against sheer
                // dignity and the boar engages normally below.
                e.chargeActive = 0;
                const gp = posAt(paths[t.guard.path], guardD);
                floatText(gp.x, gp.y - 34, '*regal honk*', '#f5efdd');
              } else if (e.slowAmt > 0) {
                e.chargeActive = 0; // slowed mid-charge: charge breaks, engages normally below
              } else {
                if (!e.trampledGeese) e.trampledGeese = new Set();
                if (!e.trampledGeese.has(g)) {
                  e.trampledGeese.add(g);
                  g.hp -= 20;
                  const gp = posAt(paths[t.guard.path], guardD);
                  floatText(gp.x, gp.y - 30, '*trample*', '#d07a53');
                  if (g.hp <= 0) { g.alive = false; g.respawnT = s.respawn; }
                }
                continue; // boar tramples through, not engaged
              }
            }
            g.enemy = e; e.engagedGoose = g; Sfx.play('honk'); break;
          }
        }
      }
      if (g.enemy) {
        const e = g.enemy;
        damageEnemy(e, s.gdps * dt, { tick: true });
        if (!e.dead) {
          g.hp -= e.def.gnaw * mods.gooseArmor * dt;
          if (g.hp <= 0) {
            g.alive = false; g.respawnT = s.respawn;
            e.engagedGoose = null; g.enemy = null;
            const gp = posAt(paths[t.guard.path], guardD);
            floatText(gp.x, gp.y - 30, 'goose retreats!', '#c9b8a8');
          }
        } else {
          g.enemy = null;
        }
      }
    }
  }

  function updateProjectiles(dt) {
    for (const pr of S.projectiles) {
      if (pr.kind === 'acorn') {
        const e = pr.target;
        const tp = (e.dead || e.gone) ? { x: pr.lastX || pr.x, y: pr.lastY || pr.y } : posAt(paths[e.path], e.d);
        pr.lastX = tp.x; pr.lastY = tp.y - 14;
        const dx = tp.x - pr.x, dy = (tp.y - 14) - pr.y;
        const dd = Math.hypot(dx, dy);
        if (dd < 10) {
          if (!e.dead && !e.gone) {
            damageEnemy(e, pr.dmg, {});
            burst(tp.x, tp.y - 14, Math.random() < 0.5 ? '#8a5a37' : '#f4c467', 5);
            if (pr.crit) {
              floatText(tp.x, tp.y - 44, 'bonk!', '#f4c467', true);
              sparkle(tp.x, tp.y - 44, 5);
              Sfx.play('bonk');
            }
          }
          pr.done = true;
        } else {
          const step = pr.speed * dt;
          pr.x += (dx / dd) * step;
          pr.y += (dy / dd) * step;
          pr.rot = (pr.rot || 0) + step / 8;
          pr.puffAcc = (pr.puffAcc || 0) + step;
          if (pr.puffAcc >= 40) { pr.puffAcc -= 40; puff(pr.x, pr.y, '#8a5a37', 1); }
        }
      } else if (pr.kind === 'pie') {
        pr.t += dt;
        const k = Math.min(1, pr.t / pr.fly);
        pr.x = pr.sx + (pr.ix - pr.sx) * k;
        pr.y = pr.sy + (pr.iy - pr.sy) * k - Math.sin(k * Math.PI) * 60;
        if (k >= 1) {
          pr.done = true;
          Sfx.play('splat');
          S.stains.push({ x: pr.ix, y: pr.iy, t: 0, dur: 5 });
          // Jam Bomb: the splat lingers as a sticky zone (sim-affecting — see updateTowers)
          if (pr.jam) S.zones.push({ x: pr.ix, y: pr.iy, r: 40, t: 0, dur: 2.5 });
          ring(pr.ix, pr.iy, pr.splash, '#d9a24a');
          burst(pr.ix, pr.iy, Math.random() < 0.5 ? '#f5e9d3' : '#d07a53', 8 + Math.floor(Math.random() * 3));
          shake(2, 0.15);
          for (const e of S.enemies) {
            if (e.dead || e.gone) continue;
            const ep = posAt(paths[e.path], e.d);
            if (Math.hypot(ep.x - pr.ix, ep.y - pr.iy) <= pr.splash + 10) {
              damageEnemy(e, pr.dmg, { splash: true, toffee: mods.pieToffee });
            }
          }
        }
      }
    }
    S.projectiles = S.projectiles.filter(p => !p.done);
  }

  function updateHayballs(dt) {
    for (const h of S.hayballs) {
      const move = AB.hay.rollSpeed * dt;
      h.d += move; h.travelled += move;
      h.puffAcc = (h.puffAcc || 0) + move;
      const p = paths[h.path];
      if (h.puffAcc >= 30) {
        h.puffAcc -= 30;
        const hp = posAt(p, h.d);
        puff(hp.x, hp.y + 10, '#c9a36b', 1);
      }
      for (const e of S.enemies) {
        if (e.dead || e.gone || e.path !== h.path || h.hit.has(e)) continue;
        if (Math.abs(e.d - h.d) < 24) {
          h.hit.add(e);
          const ep = posAt(p, e.d);
          damageEnemy(e, AB.hay.dmg, { splash: true });
          burst(ep.x, ep.y - 10, Math.random() < 0.5 ? '#d9b45e' : '#f4c467', 4);
          shake(3, 0.2);
          if (!e.dead && !e.def.boss) { e.d = Math.max(0, e.d - AB.hay.knockback); e.jolt = 6; }
        }
      }
      if (h.travelled >= AB.hay.rollDist || h.d >= p.len) h.done = true;
    }
    S.hayballs = S.hayballs.filter(h => !h.done);
  }

  function updateEffects(dt) {
    for (const f of S.effects) f.t += dt;
    S.effects = S.effects.filter(f => f.t < f.dur);
    for (const st of S.stains) st.t += dt;
    S.stains = S.stains.filter(st => st.t < st.dur);
  }

  function floatText(x, y, str, color, big) {
    if (!str) return;
    S.effects.push({ type: 'float', x, y, str, color, big, t: 0, dur: 1.1 });
  }
  function ring(x, y, r, color) {
    S.effects.push({ type: 'ring', x, y, r, color, t: 0, dur: 0.4 });
  }

  /* ============================ particles (render-only juice) ============================ */
  function addParticle(p) {
    S.particles.push(p);
    if (S.particles.length > 300) S.particles.splice(0, S.particles.length - 300);
  }
  function puff(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      addParticle({
        x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 14, vy: -10 - Math.random() * 14,
        grav: -4, drag: 1.2, size: 2 + Math.random() * 2,
        color, t: 0, dur: 0.5 + Math.random() * 0.3,
      });
    }
  }
  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, sp = 40 + Math.random() * 70;
      addParticle({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
        grav: 220, drag: 0.6, size: 2 + Math.random() * 3,
        color, t: 0, dur: 0.35 + Math.random() * 0.25,
      });
    }
  }
  function sparkle(x, y, n) {
    for (let i = 0; i < n; i++) {
      addParticle({
        x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 10, vy: -8 - Math.random() * 10,
        grav: -6, drag: 1, size: 2 + Math.random() * 2,
        color: Math.random() < 0.5 ? '#f5e9d3' : '#f4c467',
        flicker: true, t: 0, dur: 0.4 + Math.random() * 0.3,
      });
    }
  }
  function updateParticles(dt) {
    for (const p of S.particles) {
      p.t += dt;
      p.vy += (p.grav || 0) * dt;
      if (p.drag) { p.vx *= (1 - p.drag * dt); p.vy *= (1 - p.drag * dt); }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    S.particles = S.particles.filter(p => p.t < p.dur);
  }
  function drawParticles() {
    for (const p of S.particles) {
      const lt = Math.max(0, 1 - p.t / p.dur);
      ctx.globalAlpha = p.flicker ? (Math.sin(p.t * 40) > 0 ? lt : lt * 0.15) : lt;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  /* ============================ screen shake (draw-offset only) ============================ */
  function shake(mag, dur) {
    if (mag >= S.shake.mag) { S.shake.mag = mag; S.shake.dur = dur; S.shake.t = dur; }
  }
  function updateShake(dt) {
    if (S.shake.t > 0) {
      S.shake.t -= dt;
      if (S.shake.t <= 0) { S.shake.t = 0; S.shake.mag = 0; S.shake.dur = 0; }
    }
  }

  /* ============================ win / lose ============================ */
  function checkChallenge() {
    const c = level.challenge;
    const st = S.stats;
    switch (c.type) {
      case 'maxTowers': return st.towersBuilt <= c.v;
      case 'minType': return (st.built[c.tower] || 0) >= c.v;
      case 'noType': return !(st.built[c.tower]);
      case 'noAbilities': return st.abilityUses === 0;
      case 'endCoins': return S.coins >= c.v;
    }
    return false;
  }

  function win() {
    if (S.phase === 'won' || S.phase === 'lost') return;
    S.phase = 'won';
    Sfx.play('fanfare');

    const sv = SaveGame.state;
    const prev = sv.levels[level.id] || { stars: 0, done: false };
    sv.daresWon = (sv.daresWon || 0) + S.stats.daresWon;

    // Midnight Raid: win/lose only — no stars, no challenge, a flat blueprint reward.
    if (level.heroic) {
      const firstHeroic = !prev.heroic;
      const blueprints = firstHeroic ? 6 : 1;
      sv.levels[level.id] = Object.assign({}, prev, { heroic: true });
      sv.blueprints += blueprints;
      SaveGame.save();
      setTimeout(() => onEnd && onEnd({
        won: true, level, heroic: true, firstHeroic, blueprints, daresWon: S.stats.daresWon,
      }), 600);
      return;
    }

    const stars = 1 + (S.snacks === S.maxSnacks ? 1 : 0) + (checkChallenge() ? 1 : 0);
    const first = !prev.done;
    const newStars = Math.max(0, stars - prev.stars);
    const supplies = first ? level.supplies : 2;
    const blueprints = (first ? 3 : 0) + newStars * 2;
    sv.supplies += supplies;
    sv.blueprints += blueprints;
    sv.levels[level.id] = Object.assign({}, prev, { stars: Math.max(prev.stars, stars), done: true });
    SaveGame.save();

    setTimeout(() => onEnd && onEnd({
      won: true, level, stars,
      fullPantry: S.snacks === S.maxSnacks,
      challengeDone: checkChallenge(),
      supplies, blueprints, first, daresWon: S.stats.daresWon,
    }), 600);
  }

  function lose() {
    if (S.phase === 'won' || S.phase === 'lost') return;
    S.phase = 'lost';
    Sfx.play('sad');
    shake(4, 0.3);
    setTimeout(() => onEnd && onEnd({ won: false, level, heroic: !!level.heroic }), 800);
  }

  /* ============================ main loop ============================ */
  function loop(now) {
    rafId = requestAnimationFrame(loop);
    if (!S) return;
    let dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    if (S.paused || S.phase === 'won' || S.phase === 'lost') dt = 0;
    dt *= S.speed;
    S.time += dt;

    if (S.phase === 'countdown') {
      S.cdT -= dt;
      updateWaveBtn();
      updateDareUI();
      if (S.cdT <= 0) startWave();
    }
    for (const k in S.cds) if (S.cds[k] > 0) S.cds[k] -= dt;
    updateAbilityButtons();

    updateSpawner(dt);
    updateEnemies(dt);
    if (!S) return; // lose() may have been triggered mid-update via callback timing
    updateTowers(dt);
    updateProjectiles(dt);
    updateHayballs(dt);
    updateEffects(dt);
    updateParticles(dt);
    updateShake(dt);
    render();
  }

  /* ============================ rendering ============================ */
  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    if (S.shake.t > 0) {
      const amt = S.shake.mag * (S.shake.dur ? S.shake.t / S.shake.dur : 0);
      ctx.translate((Math.random() - 0.5) * 2 * amt, (Math.random() - 0.5) * 2 * amt);
    }
    ctx.drawImage(bgCanvas, 0, 0);

    // pie stains
    for (const st of S.stains) {
      ctx.globalAlpha = 0.5 * (1 - st.t / st.dur);
      ctx.fillStyle = '#b0432f';
      ctx.beginPath(); ctx.ellipse(st.x, st.y, 16, 9, 0, 0, 6.29); ctx.fill();
      ctx.globalAlpha = 1;
    }

    // jam zones — the stain visual scaled up, jam-red, with a soft pulsing rim
    for (const z of S.zones) {
      const fade = 1 - z.t / z.dur;
      ctx.globalAlpha = 0.4 * fade;
      ctx.fillStyle = '#c23b57';
      ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r * 0.9, z.r * 0.5, 0, 0, 6.29); ctx.fill();
      ctx.globalAlpha = (0.25 + 0.15 * Math.sin(S.time * 6)) * fade;
      ctx.strokeStyle = '#e05c7a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r * 0.9, z.r * 0.5, 0, 0, 6.29); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // spawn arrows during countdown / idle
    if (S.phase === 'countdown' || S.phase === 'idle') {
      const blink = Math.sin(S.time * 5 + performance.now() / 200) > 0;
      if (blink !== false) {
        ctx.fillStyle = 'rgba(240, 224, 192, 0.85)';
        for (const p of paths) {
          const s = posAt(p, 6);
          ctx.font = 'bold 22px sans-serif';
          ctx.fillText('➜', s.x - 10, s.y - 24);
        }
      }
    }

    // depth-sorted drawables
    const draws = [];

    for (const t of S.towers) {
      draws.push({ y: t.y + 18, fn: () => drawTower(t) });
      if (t.type === 'goose' && t.geese) {
        for (const g of t.geese) {
          if (!g.alive) continue;
          const gp = posAt(paths[t.guard.path], t.guard.d + g.offset);
          draws.push({ y: gp.y, fn: () => drawGoose(g, gp) });
        }
      }
    }
    for (const e of S.enemies) {
      const p = posAt(paths[e.path], e.d);
      draws.push({ y: p.y, fn: () => drawEnemy(e, p) });
    }
    for (const h of S.hayballs) {
      const p = posAt(paths[h.path], h.d);
      draws.push({ y: p.y + 1, fn: () => Sprites.draw(ctx, 'haybale', p.x, p.y + 10 + Math.sin(S.time * 20) * 2) });
    }
    draws.sort((a, b) => a.y - b.y);
    for (const d of draws) d.fn();

    // projectiles on top
    for (const pr of S.projectiles) {
      if (pr.kind === 'acorn') {
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(pr.rot || 0);
        Sprites.draw(ctx, 'acorn', 0, 0);
        ctx.restore();
      } else {
        const k = pr.fly ? pr.t / pr.fly : 0;
        if (k > 0.5) {
          const grow = (k - 0.5) / 0.5;
          ctx.globalAlpha = 0.35 * grow;
          ctx.fillStyle = '#1d1526';
          ctx.beginPath(); ctx.ellipse(pr.ix, pr.iy, 10 * grow, 5 * grow, 0, 0, 6.29); ctx.fill();
          ctx.globalAlpha = 1;
        }
        Sprites.draw(ctx, 'pieproj', pr.x, pr.y);
      }
    }

    drawParticles();

    // effects
    for (const f of S.effects) {
      if (f.type === 'float') {
        ctx.globalAlpha = 1 - f.t / f.dur;
        ctx.font = (f.big ? 'bold 20px ' : 'bold 15px ') + 'Trebuchet MS';
        ctx.fillStyle = '#1d1526';
        ctx.fillText(f.str, f.x - 18 + 1, f.y - f.t * 26 + 1);
        ctx.fillStyle = f.color;
        ctx.fillText(f.str, f.x - 18, f.y - f.t * 26);
        ctx.globalAlpha = 1;
      } else if (f.type === 'ring') {
        ctx.globalAlpha = 1 - f.t / f.dur;
        ctx.strokeStyle = f.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + 0.6 * (f.t / f.dur)), 0, 6.29); ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (f.type === 'shooed') {
        const k = f.t / f.dur;
        ctx.globalAlpha = 1 - k;
        const wob = Math.sin(f.t * 16) * 8;
        const fy = f.y - f.t * 70;
        Sprites.draw(ctx, f.sprite, f.x + wob, fy);
        ctx.fillStyle = '#f4c467';
        ctx.font = '13px serif';
        for (let i = 0; i < 3; i++) {
          const ang = f.t * 8 + i * 2.094;
          ctx.fillText('✶', f.x + wob + Math.cos(ang) * 16, fy - 10 + Math.sin(ang) * 16);
        }
        ctx.globalAlpha = 1;
      } else if (f.type === 'banner') {
        const inT = 0.3, outT = 0.3, holdEnd = f.dur - outT;
        const cw = canvas.width;
        let xOff = 0;
        if (f.t < inT) {
          const e = f.t / inT, ease = 1 - Math.pow(1 - e, 3);
          xOff = -cw * (1 - ease);
        } else if (f.t > holdEnd) {
          const e = (f.t - holdEnd) / outT, ease = Math.pow(e, 3);
          xOff = cw * ease;
        }
        const by = 70;
        ctx.fillStyle = 'rgba(29,21,38,0.75)';
        ctx.fillRect(xOff, by - 22, cw, 44);
        ctx.fillStyle = '#f5e9d3';
        ctx.font = 'bold 22px Trebuchet MS';
        ctx.textAlign = 'center';
        ctx.fillText(f.str, cw / 2 + xOff, by + 7);
        ctx.textAlign = 'left';
      }
    }

    drawPlacementUI();
    drawSelection();
    ctx.restore();

    drawBossBar();

    if (S.paused) {
      ctx.fillStyle = 'rgba(29, 21, 38, 0.55)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#f5e9d3';
      ctx.font = 'bold 34px Trebuchet MS';
      ctx.textAlign = 'center';
      ctx.fillText('☕ Paused — the critters wait politely', canvas.width / 2, canvas.height / 2);
      ctx.textAlign = 'left';
    }
  }

  /* Sprite name by tier/branch: tower_X (t1), tower_X2 (t2), tower_X3a/3b (branches),
     falling back to the base sprite for any def that doesn't exist yet. */
  function towerSprite(t) {
    const tw = TOWERS[t.type];
    let name = tw.sprite;
    if (t.tier >= 2 && t.branch) {
      const bi = tw.branches.findIndex(b => b.id === t.branch);
      name = tw.sprite + '3' + (bi === 1 ? 'b' : 'a');
    } else if (t.tier === 1) {
      name = tw.sprite + '2';
    }
    return Sprites.get(name) ? name : tw.sprite;
  }

  function drawTower(t) {
    let dy = 0;
    if (t.bornT > 0) {
      const k = t.bornT / 0.25;
      dy = -40 * k * k;
      if (k < 0.2) dy += 1; // squash on landing
    }
    if (t.fireT > 0) dy += 2 * (t.fireT / 0.12);
    Sprites.draw(ctx, towerSprite(t), t.x, t.y + 18 + dy);
    // tier pips
    for (let i = 0; i <= t.tier; i++) {
      ctx.fillStyle = '#f4c467';
      ctx.fillRect(t.x - 9 + i * 7, t.y + 21, 5, 5);
    }
    if (t.type === 'bard') {
      const s = towerStats(t);
      const ph = (t.pulse || 0) % 1.6;
      if (ph < 0.8) {
        ctx.globalAlpha = 0.25 * (1 - ph / 0.8);
        ctx.strokeStyle = '#8fb7d8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(t.x, t.y, s.range * (0.5 + 0.5 * ph / 0.8), 0, 6.29); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (Math.floor((t.pulse || 0) * 2) % 3 === 0) {
        ctx.fillStyle = '#f5e9d3'; ctx.font = '13px serif';
        ctx.fillText('♪', t.x + 14 + Math.sin(S.time * 3) * 3, t.y - 34 - ((t.pulse || 0) % 1.6) * 10);
      }
    }
  }

  function drawGoose(g, gp) {
    Sprites.draw(ctx, 'goose', gp.x, gp.y + 8 + Math.sin(S.time * 8 + g.offset) * 1.5, g.enemy ? false : Math.sin(S.time) < 0);
    if (g.hp < g.maxHp) {
      ctx.fillStyle = '#1d1526'; ctx.fillRect(gp.x - 12, gp.y - 30, 24, 4);
      ctx.fillStyle = '#8fae6b'; ctx.fillRect(gp.x - 11, gp.y - 29, 22 * Math.max(0, g.hp / g.maxHp), 2);
    }
  }

  function drawEnemy(e, p) {
    let ox = 0, oy = Math.sin(S.time * 7 + e.wobble) * 1.5;
    if (e.def.zig) ox = Math.sin(e.d / 26) * 9 * (p.dy !== 0 ? 1 : 0), oy += Math.sin(e.d / 26) * 5 * (p.dx !== 0 ? 1 : 0);
    if (e.jolt > 0) { ox += (Math.random() - 0.5) * 2 * e.jolt; oy += (Math.random() - 0.5) * 2 * e.jolt; }
    const flip = (p.dx * e.dir) < 0;
    Sprites.draw(ctx, e.def.sprite, p.x + ox, p.y + 14 + oy, flip, e.flashT > 0);

    // mud coat shimmer
    if (e.mud) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#7a5a35';
      ctx.fillRect(p.x - 12, p.y - 4, 24, 5);
      ctx.globalAlpha = 1;
    }
    if (e.carrying) {
      ctx.font = '13px sans-serif';
      ctx.fillText('🥨', p.x + 8, p.y - 20);
    }
    if (e.stopT > 0) {
      ctx.font = '12px sans-serif';
      ctx.fillText('🥨', p.x - 4, p.y - 26 - Math.sin(S.time * 6) * 2);
    }
    // hp bar
    if (e.hp < e.maxHp && !e.def.boss) {
      const w = 26;
      ctx.fillStyle = '#1d1526'; ctx.fillRect(p.x - w / 2, p.y - 26, w, 4);
      ctx.fillStyle = '#e8a33d'; ctx.fillRect(p.x - w / 2 + 1, p.y - 25, (w - 2) * Math.max(0, e.hp / e.maxHp), 2);
    }
  }

  function drawBossBar() {
    if (!S.bossRef) return;
    const e = S.bossRef;
    const w = 420;
    const x = (canvas.width - w) / 2;
    ctx.fillStyle = 'rgba(29,21,38,0.8)'; ctx.fillRect(x - 6, 10, w + 12, 30);
    ctx.fillStyle = '#f5e9d3'; ctx.font = 'bold 13px Trebuchet MS';
    ctx.fillText('🐗 Old Tusker' + (e.napT > 0 ? ' — napping! (extra bonkable)' : ''), x, 23);
    ctx.fillStyle = '#4a3a58'; ctx.fillRect(x, 27, w, 9);
    ctx.fillStyle = e.napT > 0 ? '#8fb7d8' : '#d07a53';
    ctx.fillRect(x, 27, w * Math.max(0, e.hp / e.maxHp), 9);
  }

  function tileAt(mx, my) {
    const tx = Math.floor(mx / TILE), ty = Math.floor(my / TILE);
    if (tx < 0 || tx >= GRID_W || ty < 0 || ty >= GRID_H) return null;
    return { tx, ty };
  }

  /* Watchtowers cost double under the watchCostx2 heroic rule; every other tower and
     all normal play is untouched. */
  function towerCost(type) {
    const base = TOWERS[type].cost;
    return (type === 'watch' && heroicRuleActive('watchCostx2')) ? base * 2 : base;
  }

  function canPlace(type, tx, ty) {
    const key = tx + ',' + ty;
    if (pathTiles.has(key) || blockedTiles.has(key)) return false;
    for (const t of S.towers) if (t.tx === tx && t.ty === ty) return false;
    if (heroicRuleActive('maxTowers6') && S.towers.length >= 6) return false;
    if (TOWERS[type].needsPath) {
      const near = nearestOnPath({ x: px(tx), y: px(ty) });
      if (near.dist > 62) return false;
    }
    return true;
  }

  function drawPlacementUI() {
    if (S.targeting) {
      ctx.strokeStyle = '#f4c467'; ctx.lineWidth = 2;
      if (S.targeting === 'snack') {
        ctx.beginPath(); ctx.arc(S.mouse.x, S.mouse.y, AB.snack.radius, 0, 6.29); ctx.stroke();
        Sprites.draw(ctx, 'pretzel', S.mouse.x, S.mouse.y + 8);
      } else {
        Sprites.draw(ctx, 'haybale', S.mouse.x, S.mouse.y + 8);
        ctx.font = '12px Trebuchet MS'; ctx.fillStyle = '#f5e9d3';
        ctx.fillText('click near the road', S.mouse.x - 40, S.mouse.y + 28);
      }
      return;
    }
    if (!S.placing) return;
    const tl = tileAt(S.mouse.x, S.mouse.y);
    if (!tl) return;
    const ok = canPlace(S.placing, tl.tx, tl.ty);
    const cx = px(tl.tx), cy = px(tl.ty);
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = ok ? '#8fae6b' : '#d07a53';
    ctx.fillRect(tl.tx * TILE, tl.ty * TILE, TILE, TILE);
    ctx.globalAlpha = 0.85;
    Sprites.draw(ctx, TOWERS[S.placing].sprite, cx, cy + 18);
    ctx.globalAlpha = 0.35;
    const st = towerStats({ type: S.placing, tier: 0 });
    if (st.range) {
      ctx.strokeStyle = ok ? '#f5e9d3' : '#d07a53'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, st.range, 0, 6.29); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawSelection() {
    const t = S.selected;
    if (!t) return;
    const s = towerStats(t);
    if (s.range) {
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = '#f5e9d3'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(t.x, t.y, s.range, 0, 6.29); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  /* ============================ HUD / DOM ============================ */
  function pulseEl(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth; // force reflow so re-adding restarts the animation
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 300);
  }

  function updateHud(force) {
    const coinsInt = Math.floor(S.coins);
    dom.coins.textContent = coinsInt;
    dom.snacks.textContent = S.snacks;
    dom.wave.textContent = Math.min(S.waveIndex + (S.phase === 'wave' ? 1 : 0), level.waves.length);
    if (coinsInt > S.lastCoins) pulseEl(dom.coins, 'pulse-gold');
    if (S.snacks < S.lastSnacks) pulseEl(dom.snacks, 'pulse-red');
    S.lastCoins = coinsInt;
    S.lastSnacks = S.snacks;
    refreshBuildAfford();
  }

  function updateWaveBtn() {
    const b = dom.waveBtn;
    if (S.phase === 'idle') { b.disabled = false; b.textContent = 'Start wave!'; }
    else if (S.phase === 'countdown') { b.disabled = false; b.textContent = '⏩ Call early +' + Math.max(0, Math.floor(S.cdT)) + '🪙 (' + Math.ceil(S.cdT) + 's)'; }
    else { b.disabled = true; b.textContent = 'Wave ' + Math.min(S.waveIndex + 1, level.waves.length) + ' incoming!'; }
  }

  function updateAbilityButtons() {
    const blocked = heroicRuleActive('noAbilities');
    for (const k of ['hay', 'snack']) {
      const btn = k === 'hay' ? dom.abHay : dom.abSnack;
      const cd = S.cds[k];
      btn.disabled = cd > 0 || blocked;
      btn.querySelector('.cd').textContent = blocked ? 'disabled' : (cd > 0 ? 'ready in ' + Math.ceil(cd) + 's' : 'ready!');
      btn.classList.toggle('selected', S.targeting === k);
    }
  }

  function buildCards() {
    dom.buildCards.innerHTML = '';
    for (const id in TOWERS) {
      const tw = TOWERS[id];
      const unlocked = SaveGame.towerUnlocked(id);
      const el = document.createElement('div');
      el.className = 'build-card' + (unlocked ? '' : ' locked');
      el.dataset.tower = id;
      el.title = tw.desc + (unlocked ? '' : '\n(Locked — build ' + tw.building + ' in the village)');
      el.innerHTML = '<div class="bc-icon">' + tw.icon + '</div>' + tw.name +
        '<div class="bc-cost">🪙' + towerCost(id) + '</div><div class="bc-key">[' + tw.hotkey + ']</div>';
      if (unlocked) {
        el.addEventListener('click', () => togglePlacing(id));
      }
      dom.buildCards.appendChild(el);
    }
    refreshBuildAfford();
  }

  function refreshBuildAfford() {
    if (!dom.buildCards) return;
    for (const el of dom.buildCards.children) {
      const id = el.dataset.tower;
      if (!SaveGame.towerUnlocked(id)) continue;
      el.classList.toggle('poor', S.coins < towerCost(id));
      el.classList.toggle('selected', S.placing === id);
    }
  }

  function togglePlacing(id) {
    if (!SaveGame.towerUnlocked(id) || S.coins < towerCost(id)) return;
    S.targeting = null;
    S.placing = S.placing === id ? null : id;
    S.selected = null;
    hideTowerPanel();
    Sfx.play('click');
    refreshBuildAfford();
  }

  /* Which branch each upgrade button offers while a tier-2 tower is selected. */
  let tpBranches = [null, null];

  function researchedBranches(type) {
    return TOWERS[type].branches.filter(b => !!SaveGame.state.research[b.id]);
  }

  function showTowerPanel(t) {
    S.selected = t;
    const tw = TOWERS[t.type];
    const br = branchOf(t);
    const s = towerStats(t);
    dom.tpName.textContent = br
      ? br.icon + ' ' + br.name + ' (Lv ' + (t.tier + 1) + ')'
      : tw.icon + ' ' + tw.name + ' (Lv ' + (t.tier + 1) + ')';
    let info = '';
    if (t.type === 'watch' || t.type === 'pie') info = 'Damage: ' + Math.round(s.dmg) + '\nRange: ' + Math.round(s.range) + '\nEvery ' + s.rate.toFixed(2) + 's';
    if (t.type === 'pie') info += '\nSplash: ' + Math.round(s.splash);
    if (t.type === 'bard') info = 'Slow: ' + Math.round(s.slow * 100) + '%\nRange: ' + Math.round(s.range);
    if (t.type === 'goose') info = 'Geese: ' + s.geese + '\nPeck: ' + Math.round(s.gdps) + '/s\nStamina: ' + Math.round(s.ghp);
    if (t.branch === 'anthem') info += '\nTowers in range: +15% attack speed';
    if (t.branch === 'lullaby') info += '\nNaps a critter every 6s';
    if (t.branch === 'jam') info += '\nSplats leave a slowing jam patch';
    dom.tpInfo.textContent = info;

    tpBranches = [null, null];
    dom.tpUpgrade2.style.display = 'none';
    if (t.tier === 0) {
      const cost = tw.levels[1].cost;
      dom.tpUpgrade.textContent = '⬆ Upgrade 🪙' + cost;
      dom.tpUpgrade.disabled = S.coins < cost;
      dom.tpUpgrade.style.display = '';
    } else if (t.tier === 1) {
      // tier 3 is a choose-one specialization — only researched branches are offered
      const avail = researchedBranches(t.type);
      if (avail.length === 0) {
        dom.tpUpgrade.textContent = '📚 Research a specialization in the Library';
        dom.tpUpgrade.disabled = true;
        dom.tpUpgrade.style.display = '';
      } else {
        tpBranches[0] = avail[0];
        dom.tpUpgrade.textContent = '⬆ ' + avail[0].icon + ' ' + avail[0].name + ' 🪙' + avail[0].cost;
        dom.tpUpgrade.disabled = S.coins < avail[0].cost;
        dom.tpUpgrade.style.display = '';
        if (avail[1]) {
          tpBranches[1] = avail[1];
          dom.tpUpgrade2.textContent = '⬆ ' + avail[1].icon + ' ' + avail[1].name + ' 🪙' + avail[1].cost;
          dom.tpUpgrade2.disabled = S.coins < avail[1].cost;
          dom.tpUpgrade2.style.display = '';
        }
      }
    } else {
      dom.tpUpgrade.style.display = 'none';
    }
    if (heroicRuleActive('noSell')) {
      dom.tpSell.textContent = '💰 Selling disabled';
      dom.tpSell.disabled = true;
    } else {
      dom.tpSell.textContent = '💰 Sell 🪙' + Math.floor(t.invested * 0.7);
      dom.tpSell.disabled = false;
    }
    dom.towerPanel.classList.remove('hidden');
  }

  function hideTowerPanel() {
    S && (S.selected = null);
    dom.towerPanel && dom.towerPanel.classList.add('hidden');
  }

  /* ============================ input ============================ */
  function canvasPos(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * (canvas.width / r.width), y: (ev.clientY - r.top) * (canvas.height / r.height) };
  }

  function onCanvasClick(ev) {
    if (!S || S.phase === 'won' || S.phase === 'lost') return;
    const m = canvasPos(ev);

    if (S.targeting) {
      useAbility(S.targeting, m);
      return;
    }
    if (S.placing) {
      const tl = tileAt(m.x, m.y);
      if (tl && canPlace(S.placing, tl.tx, tl.ty) && S.coins >= towerCost(S.placing)) {
        placeTower(S.placing, tl.tx, tl.ty);
        if (S.coins < towerCost(S.placing)) S.placing = null;
        refreshBuildAfford();
      }
      return;
    }
    // select a tower?
    let picked = null;
    for (const t of S.towers) {
      if (Math.hypot(t.x - m.x, t.y - m.y) < 24) { picked = t; break; }
    }
    if (picked) { showTowerPanel(picked); Sfx.play('click'); }
    else hideTowerPanel();
  }

  function placeTower(type, tx, ty) {
    const cost = towerCost(type);
    const t = {
      type, tier: 0, branch: null, tx, ty, x: px(tx), y: px(ty),
      cool: 0.3, invested: cost, pulse: 0,
      bornT: 0.25, landed: false, fireT: 0,
    };
    if (TOWERS[type].needsPath) t.guard = nearestOnPath({ x: t.x, y: t.y });
    S.coins -= cost;
    S.towers.push(t);
    S.stats.towersBuilt++;
    S.stats.built[type] = (S.stats.built[type] || 0) + 1;
    Sfx.play('place');
    updateHud();
  }

  function useAbility(kind, m) {
    if (S.cds[kind] > 0 || heroicRuleActive('noAbilities')) { S.targeting = null; return; }
    if (kind === 'hay') {
      const near = nearestOnPath(m);
      if (near.dist > 80) { floatText(m.x, m.y, 'too far from the road!', '#f0e0c0'); return; }
      S.hayballs.push({ path: near.path, d: near.d, travelled: 0, hit: new Set(), done: false });
      S.cds.hay = AB.hay.cooldown;
      Sfx.play('woosh');
    } else {
      let any = false;
      for (const e of S.enemies) {
        if (e.dead || e.gone) continue;
        const p = posAt(paths[e.path], e.d);
        if (Math.hypot(p.x - m.x, p.y - m.y) <= AB.snack.radius) {
          e.stopT = e.def.boss ? AB.snack.stopTime / 2 : AB.snack.stopTime;
          any = true;
        }
      }
      S.effects.push({ type: 'float', x: m.x, y: m.y, str: any ? 'snack break!' : '*pretzel lands softly*', color: '#f0e0c0', t: 0, dur: 1.1 });
      puff(m.x, m.y + 8, '#e8c39a', 5);
      S.cds.snack = AB.snack.cooldown;
      Sfx.play('nibble');
    }
    S.stats.abilityUses++;
    S.targeting = null;
  }

  function init(endCallback) {
    onEnd = endCallback;
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    dom = {
      coins: document.getElementById('g-coins'),
      snacks: document.getElementById('g-snacks'),
      wave: document.getElementById('g-wave'),
      wavemax: document.getElementById('g-wave-max'),
      waveBtn: document.getElementById('g-btn-wave'),
      pauseBtn: document.getElementById('g-btn-pause'),
      speedBtn: document.getElementById('g-btn-speed'),
      quitBtn: document.getElementById('g-btn-quit'),
      buildCards: document.getElementById('build-cards'),
      abHay: document.getElementById('ab-hay'),
      abSnack: document.getElementById('ab-snack'),
      towerPanel: document.getElementById('tower-panel'),
      tpName: document.getElementById('tp-name'),
      tpInfo: document.getElementById('tp-info'),
      tpUpgrade: document.getElementById('tp-upgrade'),
      tpUpgrade2: document.getElementById('tp-upgrade2'),
      tpSell: document.getElementById('tp-sell'),
      tpClose: document.getElementById('tp-close'),
      dareCard: document.getElementById('dare-card'),
      dareText: document.getElementById('dare-text'),
      dareAccept: document.getElementById('dare-accept'),
      heroicPill: document.getElementById('g-heroic-pill'),
      heroicRuleName: document.getElementById('g-heroic-rule-name'),
    };

    canvas.addEventListener('click', onCanvasClick);
    canvas.addEventListener('mousemove', ev => { if (S) S.mouse = canvasPos(ev); });
    canvas.addEventListener('contextmenu', ev => {
      ev.preventDefault();
      if (S) { S.placing = null; S.targeting = null; hideTowerPanel(); refreshBuildAfford(); }
    });

    dom.waveBtn.addEventListener('click', () => {
      if (!S) return;
      if (S.phase === 'idle') startWave();
      else if (S.phase === 'countdown') {
        S.coins += Math.max(0, Math.floor(S.cdT));
        Sfx.play('coin');
        startWave();
        updateHud();
      }
    });
    dom.pauseBtn.addEventListener('click', () => {
      if (!S) return;
      S.paused = !S.paused;
      dom.pauseBtn.textContent = S.paused ? '▶' : '⏸';
    });
    dom.speedBtn.addEventListener('click', () => {
      if (!S) return;
      S.speed = S.speed === 1 ? 2 : 1;
      dom.speedBtn.textContent = S.speed + '×';
    });
    dom.quitBtn.addEventListener('click', () => {
      stop();
      if (onQuit) onQuit();
    });
    dom.abHay.addEventListener('click', () => { if (S && S.cds.hay <= 0 && !heroicRuleActive('noAbilities')) { S.targeting = S.targeting === 'hay' ? null : 'hay'; S.placing = null; } });
    dom.abSnack.addEventListener('click', () => { if (S && S.cds.snack <= 0 && !heroicRuleActive('noAbilities')) { S.targeting = S.targeting === 'snack' ? null : 'snack'; S.placing = null; } });
    dom.dareAccept.addEventListener('click', acceptDare);

    const onUpgradeClick = slot => {
      const t = S && S.selected;
      if (!t || t.tier >= 2) return;
      if (t.tier === 0) {
        if (slot === 1) return; // second button only exists for branch choices
        const cost = TOWERS[t.type].levels[1].cost;
        if (S.coins < cost) return;
        S.coins -= cost; t.invested += cost; t.tier = 1;
        // (goose) extra geese join on next roster check automatically
      } else {
        const b = tpBranches[slot];
        if (!b || S.coins < b.cost) return;
        S.coins -= b.cost; t.invested += b.cost; t.tier = 2; t.branch = b.id;
        if (t.type === 'goose' && t.geese) {
          // specialization replaces the roster wholesale (a swan is not two geese)
          for (const g of t.geese) if (g.enemy) { g.enemy.engagedGoose = null; g.enemy = null; }
          t.geese = [];
        }
      }
      Sfx.play('upgrade');
      updateHud();
      showTowerPanel(t);
    };
    dom.tpUpgrade.addEventListener('click', () => onUpgradeClick(0));
    dom.tpUpgrade2.addEventListener('click', () => onUpgradeClick(1));
    dom.tpSell.addEventListener('click', () => {
      const t = S && S.selected;
      if (!t || heroicRuleActive('noSell')) return;
      S.coins += Math.floor(t.invested * 0.7);
      // free any geese engagements
      if (t.geese) for (const g of t.geese) if (g.enemy) g.enemy.engagedGoose = null;
      S.towers = S.towers.filter(x => x !== t);
      hideTowerPanel();
      Sfx.play('coin');
      updateHud();
    });
    dom.tpClose.addEventListener('click', hideTowerPanel);

    document.addEventListener('keydown', ev => {
      if (!S || document.getElementById('screen-game').classList.contains('active') === false) return;
      if (ev.key === 'Escape') { S.placing = null; S.targeting = null; hideTowerPanel(); refreshBuildAfford(); }
      if (ev.key === ' ') { ev.preventDefault(); dom.pauseBtn.click(); }
      for (const id in TOWERS) if (TOWERS[id].hotkey === ev.key) togglePlacing(id);
    });
  }

  let onQuit = null;

  return {
    init, start, stop,
    set onQuit(fn) { onQuit = fn; },
    /* Test-only introspection hook — exposes internal state so the headless driver can
       verify per-wave modifiers (dares, heroic rules) that have no other observable
       signal. Never read by game code itself. */
    get _debug() { return { S, level }; },
  };
})();
