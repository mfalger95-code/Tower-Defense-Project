/* Bramblewick — village hub, level select, and library screens (DOM-rendered). */
const Village = (() => {

  function renderVillage() {
    const sv = SaveGame.state;
    document.getElementById('v-supplies').textContent = sv.supplies;
    document.getElementById('v-blueprints').textContent = sv.blueprints;
    document.getElementById('btn-library').style.display = sv.buildings.library ? '' : 'none';

    const grid = document.getElementById('village-grid');
    grid.innerHTML = '';
    for (const b of BUILDINGS) {
      const card = document.createElement('div');
      card.dataset.id = b.id;
      if (b.stages) renderFeastCard(card, b, sv);
      else renderBuildingCard(card, b, sv);
      grid.appendChild(card);
    }
  }

  function renderBuildingCard(card, b, sv) {
    const owned = !!sv.buildings[b.id];
    const locked = !owned && !!b.reqResearch && !sv.research[b.reqResearch];
    card.className = 'card' + (owned ? ' owned' : '') + (locked ? ' locked' : '');
    card.innerHTML =
      '<div class="icon">' + b.icon + '</div>' +
      '<h3>' + b.name + '</h3>' +
      '<p>' + b.desc + '</p>' +
      (locked ? '<p class="lock-note">Research ' + researchNodeName(b.reqResearch) + ' in the Library first.</p>' : '');
    const btn = document.createElement('button');
    btn.className = 'btn small' + (owned || locked ? '' : ' accent');
    if (owned) {
      btn.textContent = '✓ Built'; btn.disabled = true;
    } else if (locked) {
      btn.textContent = 'Locked'; btn.disabled = true;
    } else {
      btn.textContent = 'Build — 📦' + b.cost;
      btn.disabled = sv.supplies < b.cost;
      btn.addEventListener('click', () => {
        if (sv.supplies < b.cost) return;
        sv.supplies -= b.cost;
        sv.buildings[b.id] = true;
        SaveGame.save();
        Sfx.play('upgrade');
        renderVillage();
      });
    }
    card.appendChild(btn);
  }

  /* Grand Harvest Feast — a 3-stage supply sink standing in for the Maypole's old
     one-shot purchase. Stage costs live on the building's `stages` array. Completing
     the final stage shows a small celebratory flourish and a hook for future content. */
  function renderFeastCard(card, b, sv) {
    const stage = sv.feastStage || 0;
    const complete = stage >= b.stages.length;
    card.className = 'card' + (complete ? ' owned feast-complete' : '');
    card.innerHTML =
      '<div class="icon">' + b.icon + '</div>' +
      '<h3>' + b.name + '</h3>' +
      '<p>' + b.desc + '</p>' +
      '<p class="feast-progress">Stage ' + Math.min(stage, b.stages.length) + '/' + b.stages.length + '</p>' +
      (complete ? '<p class="feast-flourish">🎉✨ The Feast is ready! (coming soon…) ✨🎉</p>' : '');
    const btn = document.createElement('button');
    btn.className = 'btn small' + (complete ? '' : ' accent');
    if (complete) {
      btn.textContent = '✓ Feast ready'; btn.disabled = true;
    } else {
      const cost = b.stages[stage];
      btn.textContent = 'Contribute — 📦' + cost + ' (stage ' + (stage + 1) + '/' + b.stages.length + ')';
      btn.disabled = sv.supplies < cost;
      btn.addEventListener('click', () => {
        if (sv.supplies < cost) return;
        sv.supplies -= cost;
        sv.feastStage = stage + 1;
        const nowComplete = sv.feastStage >= b.stages.length;
        if (nowComplete) sv.buildings[b.id] = true;
        SaveGame.save();
        Sfx.play(nowComplete ? 'fanfare' : 'upgrade');
        renderVillage();
      });
    }
    card.appendChild(btn);
  }

  function researchNodeName(id) {
    for (const towerId in RESEARCH) {
      const n = RESEARCH[towerId].find(x => x.id === id);
      if (n) return n.name;
    }
    return id;
  }

  function renderLevels() {
    const sv = SaveGame.state;
    document.getElementById('l-stars').textContent = SaveGame.totalStars();
    const titleEl = document.getElementById('level-region-title');
    if (titleEl && LEVELS.length) {
      const region = REGIONS[LEVELS[0].region];
      if (region) titleEl.textContent = region.name;
    }
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';
    for (const lv of LEVELS) {
      const unlocked = SaveGame.levelUnlocked(lv.id);
      const rec = sv.levels[lv.id] || { stars: 0 };
      const card = document.createElement('div');
      card.className = 'card' + (unlocked ? '' : ' locked');
      card.dataset.id = String(lv.id);
      const stars = '★'.repeat(rec.stars) + '<span style="opacity:.3">' + '★'.repeat(3 - rec.stars) + '</span>';
      const heroicBadge = rec.heroic ? ' 🌙' : '';
      card.innerHTML =
        '<div class="icon">' + (lv.boss ? '🐗' : unlocked ? '🌼' : '🔒') + '</div>' +
        '<h3>' + lv.id + '. ' + lv.name + heroicBadge + '</h3>' +
        '<div class="stars-row" style="color:#f4c467">' + (unlocked ? stars : '') + '</div>' +
        '<p>' + lv.waves.length + ' waves · ⭐ challenge: ' + lv.challenge.text + '</p>';
      const btn = document.createElement('button');
      btn.className = 'btn small accent';
      btn.textContent = unlocked ? (rec.stars > 0 ? 'Play again' : 'Defend!') : 'Locked';
      btn.disabled = !unlocked;
      if (unlocked) btn.addEventListener('click', () => Main.playLevel(lv.id));
      card.appendChild(btn);
      // Midnight Raid: unlocked once a level has all 3 stars — a heroic remix of the
      // same level, one special rule (see HEROIC_RULES / lv.heroicRule), win/lose only.
      if (rec.stars >= 3) {
        const moonBtn = document.createElement('button');
        moonBtn.className = 'btn small';
        moonBtn.dataset.heroic = '1';
        moonBtn.textContent = '🌙';
        const rule = HEROIC_RULES[lv.heroicRule];
        moonBtn.title = 'Midnight Raid — ' + rule.name + ': ' + rule.desc;
        moonBtn.addEventListener('click', () => Main.playLevel(lv.id, true));
        card.appendChild(moonBtn);
      }
      grid.appendChild(card);
    }
  }

  function renderLibrary() {
    const sv = SaveGame.state;
    document.getElementById('lib-blueprints').textContent = sv.blueprints;
    const wrap = document.getElementById('research-wrap');
    wrap.innerHTML = '';
    for (const towerId in RESEARCH) {
      const tw = TOWERS[towerId];
      const tree = document.createElement('div');
      tree.className = 'research-tree';
      tree.innerHTML = '<h3>' + tw.icon + ' ' + tw.name + '</h3>';
      const nodes = document.createElement('div');
      nodes.className = 'research-nodes';
      for (const n of RESEARCH[towerId]) {
        const bought = !!sv.research[n.id];
        const reqNodeOk = !n.req || !!sv.research[n.req];
        const reqLevelOk = !n.reqLevel || SaveGame.levelBeaten(n.reqLevel);
        const reqOk = reqNodeOk && reqLevelOk;
        const afford = sv.blueprints >= n.cost;
        const el = document.createElement('div');
        el.dataset.id = n.id;
        el.className = 'rnode' + (n.root ? ' root' : '') + (bought ? ' bought' : (!reqOk || !afford) ? ' unaffordable' : '');
        const lockBits = [];
        if (!reqNodeOk) lockBits.push('needs ' + reqName(towerId, n.req));
        if (!reqLevelOk) lockBits.push('beat level ' + n.reqLevel + ' first');
        el.innerHTML = '<b>' + n.name + '</b>' + n.desc +
          (bought ? ' <span style="color:#8fae6b">✓</span>'
            : '<br><span class="cost">📜' + n.cost + '</span>' +
              (lockBits.length ? ' <span style="opacity:.6">(' + lockBits.join(', ') + ')</span>' : ''));
        if (!bought && reqOk) {
          el.addEventListener('click', () => {
            if (sv.blueprints < n.cost) return;
            sv.blueprints -= n.cost;
            sv.research[n.id] = true;
            SaveGame.save();
            Sfx.play('upgrade');
            renderLibrary();
          });
        }
        nodes.appendChild(el);
      }
      tree.appendChild(nodes);
      wrap.appendChild(tree);
    }
  }

  function reqName(towerId, reqId) {
    const n = RESEARCH[towerId].find(x => x.id === reqId);
    return n ? n.name : reqId;
  }

  /* ---------------- Pip's Critter Scrapbook ---------------- */
  function renderScrapbook() {
    const sv = SaveGame.state;
    sv.critters = sv.critters || {};
    sv.critterClaims = sv.critterClaims || {};

    let granted = 0;
    const grid = document.getElementById('scrapbook-grid');
    grid.innerHTML = '';
    for (const type in ENEMIES) {
      const def = ENEMIES[type];
      const count = sv.critters[type] || 0;
      const thresholds = CRITTER_MILESTONES[type];
      const claims = sv.critterClaims[type] || {};

      let flashHtml = '';
      const stickerHtml = thresholds.map((th, i) => {
        const reached = count >= th;
        if (reached && !claims[i]) {
          claims[i] = true;
          sv.blueprints += MILESTONE_REWARDS[i];
          granted++;
          flashHtml += ' <span class="sb-flash">+' + MILESTONE_REWARDS[i] + '📜</span>';
        }
        return '<span class="sb-sticker' + (reached ? '' : ' sb-sticker-locked') + '" title="' + th + ' shooed">' + MILESTONE_ICONS[i] + '</span>';
      }).join('');
      sv.critterClaims[type] = claims;

      const page = document.createElement('div');
      page.className = 'card scrapbook-page';
      page.dataset.id = type;
      page.innerHTML =
        '<h3>' + def.name + '</h3>' +
        '<p class="sb-count">Shooed: ' + count + '</p>' +
        '<p class="sb-note">"' + CRITTER_NOTES[type] + '"</p>' +
        '<div class="sb-stickers">' + stickerHtml + flashHtml + '</div>';
      const canvas = document.createElement('canvas');
      canvas.width = 80; canvas.height = 80;
      canvas.style.order = '-1'; // .card is a flex column — draw the sprite up top
      Sprites.draw(canvas.getContext('2d'), def.sprite, 40, 64);
      page.appendChild(canvas);
      grid.appendChild(page);
    }
    if (granted) SaveGame.save();

    const heroicCount = Object.values(sv.levels).filter(r => r.heroic).length;
    document.getElementById('sb-heroics').textContent = heroicCount;
    document.getElementById('sb-dares').textContent = sv.daresWon || 0;
    const badgeLevels = LEVELS.filter(l => sv.levels[l.id] && sv.levels[l.id].heroic);
    const footer = document.getElementById('scrapbook-footer');
    footer.innerHTML =
      (badgeLevels.length
        ? '🌙 Midnight Raids survived: ' + badgeLevels.map(l => '🌙 ' + l.name).join(', ')
        : '🌙 No Midnight Raids survived yet.') +
      ' &nbsp;·&nbsp; 🎲 Total dares won: ' + (sv.daresWon || 0);
  }

  /* Root nodes are permanent unlocks (they gate a building purchase you've likely
     already spent supplies on) — they're never refunded or cleared by respec. */
  function respec() {
    const sv = SaveGame.state;
    let refund = 0;
    for (const towerId in RESEARCH) {
      for (const n of RESEARCH[towerId]) {
        if (n.root) continue;
        if (sv.research[n.id]) refund += n.cost;
      }
    }
    if (refund === 0) return;
    for (const towerId in RESEARCH) {
      for (const n of RESEARCH[towerId]) {
        if (!n.root) delete sv.research[n.id];
      }
    }
    sv.blueprints += refund;
    SaveGame.save();
    Sfx.play('coin');
    renderLibrary();
  }

  return { renderVillage, renderLevels, renderLibrary, renderScrapbook, respec };
})();
