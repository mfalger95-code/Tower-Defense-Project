/* Campaign bot: plays all 9 levels using hand-tuned per-level build plans that lean on
   each level's intended counter tower (pies for mud badgers, bard+goose for charging boars,
   bard for gremlin swarms, etc). A separate negative pass proves that watchtower-only spam
   — the strategy this whole rework exists to defeat — loses levels 4, 6 and 9. */
document.fire('DOMContentLoaded');
Sfx.setMuted(true);
SaveGame.reset();
SaveGame.state.buildings = { bakery: true, tavern: true, goosepen: true, library: true };
// This driver tests combat, not the research/meta gate — grant every building's root
// research directly so towers are unlocked from the start, same as the buildings above,
// plus all eight tier-3 specialization branches so plans can pick per level.
SaveGame.state.research = {
  pieRoot: true, bardRoot: true, gooseRoot: true,
  sniper: true, rapid: true, jam: true, cake: true,
  anthem: true, lullaby: true, swan: true, flock: true,
};
SaveGame.save();
// index.html gives #results a static "hidden" class; the fake DOM doesn't parse HTML,
// so seed it here or resultsVisible() reads true from frame 0 of the very first level.
document.getElementById('results').classList.add('hidden');

const el = id => document.getElementById(id);
const canvas = el('game-canvas');
const coinsNow = () => parseInt(el('g-coins').textContent, 10) || 0;
const resultsVisible = () => !el('results').classList.contains('hidden');

function frames(n, hook) {
  for (let i = 0; i < n; i++) {
    vt += 33;
    const cb = __pending;
    if (!cb) return false;
    __pending = null;
    cb(vt);
    // the win9 epilogue dialogue defers the results overlay — click through it
    // like a player would, or the loop never sees the results and "hangs"
    if (!el('dialogue').classList.contains('hidden')) el('dlg-skip').click();
    if (resultsVisible()) return true;
    if (hook && i % 90 === 0) hook();
  }
  return resultsVisible();
}

/* ============================================================
   Per-level build plans — ordered {tower, tx, ty, id} placements
   plus {upgrade, id} steps. Executed strictly in order as coins
   allow. Coordinates picked by hand from each level's path shape,
   leaning on the tower that answers that level's "question":
     L1  intro bunnies/boars       -> watch backbone + 1 goose
     L2  raccoon thieves           -> watch backbone + choke goose
     L3  gremlin swarm             -> bard slow + watch dps
     L4  mud badger packs          -> pies (splash washes mud)
     L5  gremlin flood + boars     -> bard + pie + goose (no watch)
     L6  badger pack + boar column -> bard + 2 geese + pies
     L7  gremlin flood + boars     -> bard + geese + pies
     L8  twin lanes, mixed         -> watch/pie backbone + bard
     L9  Tusker + escort           -> pies + bard + geese + watch
   ============================================================ */
/* Each plan is { builds: [{tower,tx,ty,id}...], upgrades: [id, id, ...],
   branch: {towerType: branchId} }. Builds run strictly in order (waiting for
   coins); once every build has been attempted, the bot cycles through
   `upgrades` (an id may repeat to request multiple tiers) whenever the next
   one is affordable. Keeping the two phases separate means a stalled upgrade
   can never block a later, cheaper build. The second upgrade of a tower is
   its tier-3 specialization: `branch` picks which one per tower type, chosen
   to answer the level's threat (jam/anthem vs gremlin floods, cake vs badger
   packs, swan vs boar columns, sniper vs the boss). */
const PLANS = {
  1: {
    builds: [
      { tower: 'watch', tx: 5, ty: 5, id: 'w1' },
      { tower: 'watch', tx: 15, ty: 4, id: 'w2' },
      { tower: 'goose', tx: 18, ty: 10, id: 'g1' },
    ],
    upgrades: ['w1', 'w2', 'w1', 'w2', 'g1', 'w1', 'w2'],
    branch: { watch: 'rapid', goose: 'swan' }, // bunny streams + boar charges
  },
  2: {
    builds: [
      { tower: 'watch', tx: 2, ty: 4, id: 'w1' },
      { tower: 'watch', tx: 11, ty: 7, id: 'w2' },
      { tower: 'watch', tx: 15, ty: 7, id: 'w3' },
      { tower: 'goose', tx: 18, ty: 9, id: 'g1' },
    ],
    upgrades: ['w1', 'w2', 'w3', 'g1', 'w1', 'w2', 'w3', 'g1'],
    branch: { watch: 'rapid', goose: 'flock' }, // raccoon thieves: volume of fire + bodies
  },
  3: {
    // gremlins outrun a lone tower's kill window even right next to the road, so
    // stack TWO watchtowers immediately adjacent to the path (dwell time needs
    // the closest possible tile) plus a bard for the slow that makes the window
    // survivable; a late flanker mops up the tail.
    builds: [
      { tower: 'watch', tx: 11, ty: 5, id: 'w1' }, // core cluster, adjacent to the road
      { tower: 'watch', tx: 10, ty: 5, id: 'w2' }, // core cluster, adjacent to the road
      { tower: 'bard', tx: 12, ty: 5, id: 'b1' },  // core cluster, slow extends the window
      { tower: 'watch', tx: 21, ty: 9, id: 'w3' }, // late flanker
    ],
    upgrades: ['w1', 'w2', 'b1', 'w3', 'w1', 'w2', 'b1', 'w3'],
    branch: { watch: 'rapid', bard: 'anthem' }, // gremlin swarm: rate of fire, more of it
  },
  4: {
    builds: [
      { tower: 'pie', tx: 17, ty: 4, id: 'p1' },   // early-mid, washes mud off first badger pack
      { tower: 'watch', tx: 7, ty: 10, id: 'w1' }, // mid
      { tower: 'pie', tx: 7, ty: 11, id: 'p2' },   // mid, reinforces w1
      { tower: 'goose', tx: 18, ty: 4, id: 'g1' }, // early-mid block
    ],
    upgrades: ['p1', 'w1', 'p2', 'p1', 'g1', 'w1', 'p2'],
    branch: { pie: 'cake', watch: 'sniper', goose: 'swan' }, // badger packs: big splats
  },
  5: {
    // pie leads (splash is the only thing that clears a bunched swarm fast
    // enough — a lone watchtower can't out-dps enemies arriving faster than
    // it can kill one), watch backs it up for raw single-target dps against
    // gremlins/raccoons (geese can't touch either), bard's slow comes third
    // to extend dwell time and bunch groups for splash. No permanent
    // watchtower is *required* to win the level's own challenge star, but
    // the campaign win needs the extra dps.
    builds: [
      { tower: 'pie', tx: 8, ty: 4, id: 'p1' },     // core cluster, splash first
      { tower: 'watch', tx: 9, ty: 4, id: 'w1' },   // core cluster, fast dps
      { tower: 'bard', tx: 10, ty: 4, id: 'b1' },   // core cluster, slow
      { tower: 'goose', tx: 14, ty: 11, id: 'g1' }, // mid block, adjacent to road
      { tower: 'pie', tx: 19, ty: 7, id: 'p2' },    // late, adjacent to road
    ],
    upgrades: ['p1', 'w1', 'b1', 'g1', 'w1', 'p1', 'p2', 'b1', 'p2', 'g1'],
    branch: { pie: 'jam', watch: 'rapid', bard: 'anthem', goose: 'swan' }, // gremlin flood + boars
  },
  6: {
    // A single early cluster (4 towers) reached tier 3 fast but still lost
    // the final crescendo wave clean — it only covers the front half of a
    // very long, winding path, so the back half sails through completely
    // undefended once the wave gets big. A late cluster is required for
    // full coverage; kept small (2 towers) so it doesn't repeat the earlier
    // mistake of a second cluster that's still unbuilt when it matters.
    builds: [
      { tower: 'pie', tx: 8, ty: 8, id: 'p0' },    // early cluster: splash first — throughput vs the bunny/gremlin swarm
      { tower: 'watch', tx: 7, ty: 6, id: 'w0' },  // early cluster: fast dps vs gremlins (geese can't touch them)
      { tower: 'bard', tx: 5, ty: 6, id: 'b1' },   // early cluster: slow — cancels boar charge, stretches dwell time
      { tower: 'goose', tx: 6, ty: 6, id: 'g1' },  // early cluster: block; badgers/boars/raccoons still engage normally
      { tower: 'watch', tx: 20, ty: 5, id: 'w1' }, // late cluster: catches whatever survives the front half
    ],
    upgrades: ['p0', 'w0', 'b1', 'g1', 'w1', 'p0', 'w0', 'b1', 'g1', 'w1'],
    // lullaby over anthem here: the bard sits at the cluster's edge where the
    // anthem buff only reaches one tower, but a 0.65 slow blankets the whole choke
    branch: { pie: 'cake', watch: 'rapid', bard: 'lullaby', goose: 'swan' }, // badger packs + boar column
  },
  7: {
    // pie+watch lead the early flanker AND the main cluster, so the wave-1
    // bunny stream and the mid gremlin floods both meet real splash+dps
    // instead of a single overwhelmed watchtower. The main cluster covers
    // BOTH the vertical descent and the final approach (the path revisits
    // x~19-21 twice). Every cluster tile is adjacent to the road (near=40).
    builds: [
      { tower: 'pie', tx: 6, ty: 5, id: 'p0' },    // early flanker, splash
      { tower: 'watch', tx: 5, ty: 5, id: 'w1' },  // early flanker, dps
      { tower: 'pie', tx: 19, ty: 6, id: 'p1' },   // cluster: splash
      { tower: 'watch', tx: 19, ty: 8, id: 'w2' }, // cluster: dps vs gremlins
      { tower: 'bard', tx: 19, ty: 9, id: 'b1' },  // cluster: slow
      { tower: 'goose', tx: 19, ty: 7, id: 'g1' }, // cluster: huge-coverage chokepoint, block
      { tower: 'goose', tx: 19, ty: 10, id: 'g2' },// cluster: second block
    ],
    upgrades: ['p1', 'w2', 'p0', 'w1', 'b1', 'g1', 'p1', 'w2', 'g2', 'p0', 'w1', 'b1', 'g2'],
    branch: { pie: 'jam', watch: 'rapid', bard: 'anthem', goose: 'swan' }, // gremlin floods + boars
  },
  8: {
    // Merge point (both lanes) is the strongest single choke; flank it with
    // early per-lane pies. Trimmed from an 8-tower version (merge + early
    // pies + a whole second late-trunk cluster) down to 6 — the late
    // cluster was still mostly unbuilt by the final wave every time.
    builds: [
      { tower: 'watch', tx: 12, ty: 6, id: 'w1' }, // merge, both lanes
      { tower: 'watch', tx: 12, ty: 8, id: 'w2' }, // merge, both lanes
      { tower: 'pie', tx: 8, ty: 4, id: 'p1' },    // early top lane
      { tower: 'pie', tx: 8, ty: 11, id: 'p2' },   // early bottom lane
      { tower: 'bard', tx: 18, ty: 6, id: 'b1' },  // late trunk, slow
      { tower: 'goose', tx: 21, ty: 6, id: 'g1' }, // late trunk, block
    ],
    upgrades: ['w1', 'w2', 'p1', 'p2', 'b1', 'g1', 'w1', 'w2', 'p1', 'p2', 'b1', 'g1'],
    // lullaby, not anthem: the late-trunk bard is 240px from the merge towers,
    // so the anthem buff reaches nobody — the deep slow feeds the goose choke instead
    branch: { watch: 'rapid', pie: 'cake', bard: 'lullaby', goose: 'flock' }, // twin-lane mixed traffic
  },
  9: {
    // Tusker walks the ENTIRE path, and a fight this tight (5460 hp on a
    // single pass) can't afford a single undefended stretch — especially
    // not the final approach row right before the pantry door, which is
    // where he kept napping (and net-healing) untouched. So instead of one
    // dense end cluster, this plan lines the whole final approach
    // ((8,7)->(24,7), the last 640px) with overlapping towers at x=9/14/19/22,
    // plus one bard for slow. Simpler than stacking everything at the very
    // end, and it means SOME of the corridor is always doing damage.
    // Tusker has no mud coat and doesn't dodge, so — unlike everywhere else in
    // this campaign — raw watchtower dps-per-coin (tier 3: ~31 dps for 165
    // total investment) beats pie (tier 3: ~21 dps for 240 total investment)
    // for the pure race to kill him before he reaches the door. This plan
    // leans on watchtowers for that reason, keeps 2 pies to still answer the
    // level's own "serve pies" challenge, and one bard to slow him across
    // most of the corridor. Fewer coins needed per tier-3 tower means the
    // whole kit reaches full strength much sooner than a pie-heavy build did.
    builds: [
      { tower: 'pie', tx: 9, ty: 6, id: 'a1' },    // corridor start + challenge pie #1
      { tower: 'watch', tx: 11, ty: 8, id: 'a2' }, // corridor start
      { tower: 'bard', tx: 14, ty: 8, id: 'b1' },  // slow — covers the corridor midpoint
      { tower: 'watch', tx: 14, ty: 6, id: 'a3' }, // corridor middle
      { tower: 'watch', tx: 17, ty: 8, id: 'a4' }, // corridor middle-late
      { tower: 'watch', tx: 19, ty: 6, id: 'a5' }, // corridor late (also covers the vertical descent)
      { tower: 'watch', tx: 22, ty: 8, id: 'a6' }, // right at the door
      { tower: 'pie', tx: 22, ty: 6, id: 'a7' },   // right at the door + challenge pie #2
    ],
    upgrades: ['a2', 'a3', 'a4', 'a5', 'a6', 'b1', 'a1', 'a7',
               'a2', 'a3', 'a4', 'a5', 'a6', 'b1', 'a1', 'a7'],
    branch: { watch: 'sniper', pie: 'cake', bard: 'anthem' }, // one huge target: hit hard, hit faster
  },
};

function attemptBuildAt(tower, tx, ty) {
  const card = el('build-cards').children.find(c => c.dataset.tower === tower);
  if (!card) return false;
  if (!card.classList.contains('selected')) card.click();
  const before = coinsNow();
  canvas.fire('click', { clientX: tx * 40 + 20, clientY: ty * 40 + 20, preventDefault() {} });
  return coinsNow() < before;
}

const NEARBY_OFFSETS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]];
function findFreeSpot(tower, tx, ty) {
  for (const [dx, dy] of NEARBY_OFFSETS) {
    const ntx = tx + dx, nty = ty + dy;
    if (ntx < 0 || ntx >= 24 || nty < 0 || nty >= 15) continue;
    if (attemptBuildAt(tower, ntx, nty)) return { tx: ntx, ty: nty };
  }
  return null;
}

function playPlan(level, plan) {
  Main.playLevel(level.id);
  if (!el('dialogue').classList.contains('hidden')) el('dlg-skip').click();

  const placedAt = {};   // id -> {tx,ty}
  const typeOf = {};     // id -> tower type
  const tierOf = {};     // id -> current tier (0-based)
  const towerCount = {}; // built-tower count, for the results table
  let bi = 0, ui = 0;

  const doBuild = () => {
    const step = plan.builds[bi];
    const spot = findFreeSpot(step.tower, step.tx, step.ty);
    if (spot) {
      placedAt[step.id] = spot;
      typeOf[step.id] = step.tower;
      tierOf[step.id] = 0;
      towerCount[step.tower] = (towerCount[step.tower] || 0) + 1;
    }
    bi++;
  };
  // tier 0->1 is the plain upgrade button; tier 1->2 is the specialization
  // choice — with every branch researched the panel offers both in branches[]
  // order, so pick the button matching the plan's chosen branch for this type.
  const branchIndexFor = type => {
    const want = plan.branch && plan.branch[type];
    const idx = want ? TOWERS[type].branches.findIndex(b => b.id === want) : 0;
    return idx < 0 ? 0 : idx;
  };
  const branchCostFor = type => TOWERS[type].branches[branchIndexFor(type)].cost;

  const doUpgrade = () => {
    const id = plan.upgrades[ui];
    const pos = placedAt[id];
    canvas.fire('contextmenu', { preventDefault() {} }); // clear placement mode first
    canvas.fire('click', { clientX: pos.tx * 40 + 20, clientY: pos.ty * 40 + 20, preventDefault() {} });
    const up = tierOf[id] === 0 || branchIndexFor(typeOf[id]) === 0 ? el('tp-upgrade') : el('tp-upgrade2');
    if (!up.disabled && up.style.display !== 'none') { up.click(); tierOf[id]++; }
    el('tp-close').click();
    ui++;
  };

  // Whichever of "next build" / "next upgrade" is cheaper goes first, as long
  // as it's affordable right now. Two simpler strategies were tried and both
  // failed: pure build-then-upgrade leaves a big kit sitting at tier 1 for
  // most of a level (upgrades never even start until every tower is down),
  // while eager "build if affordable, else upgrade" lets a cheap upgrade
  // permanently skim coins that were accumulating toward a pricier build.
  // Racing on raw cost sidesteps both: cheap wins get taken immediately
  // either way, and a big build's turn always comes once cheaper upgrades
  // in the queue are exhausted (each tower only has 2 upgrade tiers).
  const bot = () => {
    const buildPending = bi < plan.builds.length;
    const buildCost = buildPending ? TOWERS[plan.builds[bi].tower].cost : Infinity;

    let upgradeCost = Infinity;
    while (ui < plan.upgrades.length) {
      const id = plan.upgrades[ui];
      if (!placedAt[id]) { upgradeCost = Infinity; break; } // not built yet — wait for it, don't skip
      if (tierOf[id] >= 2) { ui++; continue; } // already maxed, skip to the next queued upgrade
      upgradeCost = tierOf[id] === 0 ? TOWERS[typeOf[id]].levels[1].cost : branchCostFor(typeOf[id]);
      break;
    }
    if (ui >= plan.upgrades.length) upgradeCost = Infinity;

    const coins = coinsNow();
    const canBuild = buildPending && coins >= buildCost;
    const canUpgrade = upgradeCost !== Infinity && coins >= upgradeCost;
    if (!canBuild && !canUpgrade) return; // nothing affordable yet (or plan exhausted) — wait
    if (canBuild && (!canUpgrade || buildCost <= upgradeCost)) doBuild();
    else doUpgrade();
  };

  bot(); bot(); bot();
  el('g-btn-wave').click();
  const ended = frames(150000, bot);
  const won = ended && el('res-title').textContent.includes('defended');
  const towers = Object.values(towerCount).reduce((a, b) => a + b, 0);
  el('res-map').click();
  return { won, ended, towers };
}

/* ============================================================
   Watchtower-only greedy bot for the negative test: ranks tiles
   by path coverage (same heuristic as a naive player would use),
   builds watchtowers only, and upgrades them round-robin.
   ============================================================ */
function spotsFor(level) {
  const pathTiles = new Set();
  for (const wps of level.paths) {
    for (let i = 0; i < wps.length - 1; i++) {
      const [x1, y1] = wps[i], [x2, y2] = wps[i + 1];
      const sx = Math.sign(x2 - x1), sy = Math.sign(y2 - y1);
      let x = x1, y = y1;
      while (true) {
        if (x >= 0 && x < 24 && y >= 0 && y < 15) pathTiles.add(x + ',' + y);
        if (x === x2 && y === y2) break;
        x += sx; y += sy;
      }
    }
  }
  const samples = [];
  for (const wps of level.paths) {
    const pts = wps.map(([x, y]) => ({ x: (x + 0.5) * 40, y: (y + 0.5) * 40 }));
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12));
      for (let k = 0; k <= n; k++) samples.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n });
    }
  }
  const cands = [];
  for (let ty = 0; ty < 15; ty++) for (let tx = 0; tx < 24; tx++) {
    if (pathTiles.has(tx + ',' + ty)) continue;
    const cx = tx * 40 + 20, cy = ty * 40 + 20;
    let cov = 0, near = 1e9;
    for (const s of samples) {
      const d = Math.hypot(s.x - cx, s.y - cy);
      if (d <= 142) cov++; // tier-3 watchtower range
      if (d < near) near = d;
    }
    if (cov > 0 && near <= 95) cands.push({ tx, ty, cov });
  }
  cands.sort((a, b) => b.cov - a.cov);
  return cands.slice(0, 25);
}

function playWatchOnly(level) {
  Main.playLevel(level.id);
  if (!el('dialogue').classList.contains('hidden')) el('dlg-skip').click();

  const cands = spotsFor(level);
  let ci = 0, ui = 0;
  const placed = [];

  const bot = () => {
    const card = el('build-cards').children.find(c => c.dataset.tower === 'watch');
    if (!card) return;
    if (ci < cands.length && coinsNow() >= TOWERS.watch.cost) {
      if (!card.classList.contains('selected')) card.click();
      const before = coinsNow();
      const s = cands[ci];
      canvas.fire('click', { clientX: s.tx * 40 + 20, clientY: s.ty * 40 + 20, preventDefault() {} });
      if (coinsNow() < before) placed.push(s);
      ci++;
    } else if (placed.length) {
      canvas.fire('contextmenu', { preventDefault() {} });
      const s = placed[ui % placed.length]; ui++;
      canvas.fire('click', { clientX: s.tx * 40 + 20, clientY: s.ty * 40 + 20, preventDefault() {} });
      const up = el('tp-upgrade');
      if (up.style.display !== 'none' && !up.disabled) up.click();
      el('tp-close').click();
    }
  };

  bot(); bot();
  el('g-btn-wave').click();
  const ended = frames(150000, bot);
  const won = ended && el('res-title').textContent.includes('defended');
  const towers = placed.length;
  el('res-map').click();
  return { won, ended, towers };
}

/* ============================================================ main ============================================================ */
let failures = 0;
console.log('=== Campaign — per-level plans (must all WIN) ===');
console.log('lvl  result   attempts  towers  stars');
for (const level of LEVELS) {
  const plan = PLANS[level.id];
  let attempts = 0, out = null;
  do {
    attempts++;
    out = playPlan(level, plan);
  } while (!out.won && attempts < 3);
  const rec = SaveGame.state.levels[level.id] || { stars: 0 };
  const status = out.won ? 'WON ' : (out.ended ? 'LOST' : 'HUNG');
  if (!out.won) failures++;
  console.log(String(level.id).padEnd(4) + ' ' + status + '     ' + attempts + '         ' + String(out.towers).padEnd(6) + '  ' + rec.stars + (level.boss ? '  (BOSS)' : ''));
}
console.log(failures === 0 ? '\nCAMPAIGN CLEAR — all 9 levels beatable with their intended-counter plans' : '\n' + failures + ' level(s) NOT beatable — needs tuning');

console.log('\n=== Negative test — watchtower-only spam (must all LOSE) ===');
console.log('lvl  result   towers');
const WATCH_ONLY_LEVELS = [4, 6, 9];
let negFailures = 0;
for (const id of WATCH_ONLY_LEVELS) {
  const level = LEVELS.find(l => l.id === id);
  const out = playWatchOnly(level);
  const status = out.won ? 'WON ' : (out.ended ? 'LOST' : 'HUNG');
  if (out.won) negFailures++; // a win here is a FAILURE of the negative test
  console.log(String(id).padEnd(4) + ' ' + status + '     ' + out.towers);
}
console.log(negFailures === 0 ? '\nWATCHTOWER SPAM PROPERLY FAILS on levels 4/6/9 — counters are load-bearing' : '\n' + negFailures + ' level(s) were WON by watchtower spam alone — tighten waves/counters');

const totalFailures = failures + negFailures;
process.exit(totalFailures === 0 ? 0 : 1);
