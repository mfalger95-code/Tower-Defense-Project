/* Bramblewick — screen routing, dialogue, results, boot. */
const Main = (() => {

  const attempts = {};   // levelId -> consecutive failed attempts (session only)
  let currentLevelId = null;
  let currentHeroic = false;

  /* ---------------- screens ---------------- */
  function show(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }

  /* ---------------- dialogue ---------------- */
  let dlgLines = [], dlgIdx = 0, dlgDone = null;

  function runDialogue(lines, done) {
    if (!lines || !lines.length) { done && done(); return; }
    dlgLines = lines; dlgIdx = 0; dlgDone = done;
    document.getElementById('dialogue').classList.remove('hidden');
    showDlgLine();
  }

  function showDlgLine() {
    const l = dlgLines[dlgIdx];
    document.getElementById('dlg-name').textContent = l.who;
    document.getElementById('dlg-line').textContent = l.line;
    Sprites.portrait(l.port, document.getElementById('dlg-portrait'));
    document.getElementById('dlg-next').textContent = dlgIdx === dlgLines.length - 1 ? 'Begin ➜' : 'Next ➜';
  }

  function dlgNext() {
    dlgIdx++;
    if (dlgIdx >= dlgLines.length) dlgClose();
    else { showDlgLine(); Sfx.play('click'); }
  }

  function dlgClose() {
    document.getElementById('dialogue').classList.add('hidden');
    const d = dlgDone; dlgDone = null;
    d && d();
  }

  /* ---------------- level flow ---------------- */
  function playLevel(id, heroic) {
    currentLevelId = id;
    currentHeroic = !!heroic;
    const lv = LEVELS.find(l => l.id === id);
    const sv = SaveGame.state;
    const startGame = () => {
      show('screen-game');
      Sfx.startMusic();
      const bonus = Math.min(6, (attempts[id] || 0) * 2);
      Game.start(lv, bonus, currentHeroic);
    };
    const dlgKey = 'lv' + id;
    if (DIALOGUES[id] && !sv.seenDialogue[dlgKey]) {
      sv.seenDialogue[dlgKey] = true;
      SaveGame.save();
      runDialogue(DIALOGUES[id], startGame);
    } else {
      startGame();
    }
  }

  function onGameEnd(result) {
    Sfx.stopMusic();
    const box = document.getElementById('results');
    const title = document.getElementById('res-title');
    const stars = document.getElementById('res-stars');
    const lines = document.getElementById('res-lines');
    const nextBtn = document.getElementById('res-next');

    const daresLine = n => n > 0 ? '<br><span class="earned">🎲 Dares won: ' + n + '</span>' : '';

    const showResults = () => {
      if (result.won && result.heroic) {
        attempts[result.level.id] = 0;
        title.textContent = '🌙 ' + result.level.name + ' — Midnight Raid survived!';
        stars.innerHTML = '';
        lines.innerHTML =
          '<div class="earned">🌙 Midnight Raid survived!</div>' +
          '<span class="earned">+📜' + result.blueprints + ' Blueprints</span>' +
          (result.firstHeroic ? '' : ' <span class="miss">(replay reward)</span>') +
          daresLine(result.daresWon);
        nextBtn.style.display = 'none';
      } else if (result.won) {
        attempts[result.level.id] = 0;
        title.textContent = '🎉 ' + result.level.name + ' — defended!';
        stars.innerHTML =
          star(true) + star(result.fullPantry) + star(result.challengeDone);
        lines.innerHTML =
          row(true, 'Pantry defended') +
          row(result.fullPantry, 'Full pantry — not a single snack lost') +
          row(result.challengeDone, 'Challenge: ' + result.level.challenge.text) +
          '<br><span class="earned">+📦' + result.supplies + ' Supplies · +📜' + result.blueprints + ' Blueprints</span>' +
          (result.first ? '' : ' <span class="miss">(replay reward)</span>') +
          daresLine(result.daresWon);
        const hasNext = LEVELS.some(l => l.id === result.level.id + 1);
        nextBtn.style.display = hasNext ? '' : 'none';
      } else {
        attempts[result.level.id] = (attempts[result.level.id] || 0) + 1;
        const bonus = Math.min(6, attempts[result.level.id] * 2);
        title.textContent = "🫖 The pantry's bare!";
        stars.innerHTML = '';
        lines.innerHTML =
          'The critters made off with every last snack.<br>' +
          'Grandma Maple insists you try again after tea.<br>' +
          '<span class="earned">Next attempt starts with +' + bonus + '🪙 (kindness bonus)</span>';
        nextBtn.style.display = 'none';
      }
      box.classList.remove('hidden');
    };

    // Final level victory epilogue (normal-mode only — heroic replays never re-trigger it)
    if (result.won && !result.heroic && result.level.id === 9 && DIALOGUES.win9 && !SaveGame.state.seenDialogue.win9) {
      SaveGame.state.seenDialogue.win9 = true;
      SaveGame.save();
      runDialogue(DIALOGUES.win9, showResults);
    } else {
      showResults();
    }
  }

  const star = on => '<span style="' + (on ? 'color:#f4c467' : 'color:#5a4769') + '">★</span>';
  const row = (on, txt) => '<div class="' + (on ? 'earned' : 'miss') + '">' + (on ? '★ ' : '☆ ') + txt + '</div>';

  function closeResults() {
    document.getElementById('results').classList.add('hidden');
  }

  /* ---------------- boot ---------------- */
  function boot() {
    SaveGame.load();
    Sfx.setMuted(!!SaveGame.state.muted);
    Game.init(onGameEnd);
    Game.onQuit = () => {
      Sfx.stopMusic();
      closeResults();
      Village.renderLevels();
      show('screen-levels');
    };

    const muteBtn = document.getElementById('btn-mute');
    const syncMute = () => muteBtn.textContent = Sfx.muted ? '🔇 Muted' : '🔊 Sound';
    syncMute();

    document.getElementById('btn-play').addEventListener('click', () => {
      Sfx.unlock(); Sfx.play('click');
      Village.renderVillage();
      show('screen-village');
    });
    muteBtn.addEventListener('click', () => {
      Sfx.setMuted(!Sfx.muted);
      SaveGame.state.muted = Sfx.muted;
      SaveGame.save();
      syncMute();
    });

    document.getElementById('btn-levels').addEventListener('click', () => { Village.renderLevels(); show('screen-levels'); Sfx.play('click'); });
    document.getElementById('btn-library').addEventListener('click', () => { Village.renderLibrary(); show('screen-library'); Sfx.play('click'); });
    document.getElementById('btn-scrapbook').addEventListener('click', () => { Village.renderScrapbook(); show('screen-scrapbook'); Sfx.play('click'); });
    document.getElementById('btn-title').addEventListener('click', () => show('screen-title'));
    document.getElementById('btn-back-village1').addEventListener('click', () => { Village.renderVillage(); show('screen-village'); });
    document.getElementById('btn-back-village2').addEventListener('click', () => { Village.renderVillage(); show('screen-village'); });
    document.getElementById('btn-back-village3').addEventListener('click', () => { Village.renderVillage(); show('screen-village'); });
    document.getElementById('btn-respec').addEventListener('click', Village.respec);

    document.getElementById('dlg-next').addEventListener('click', dlgNext);
    document.getElementById('dlg-skip').addEventListener('click', dlgClose);

    document.getElementById('res-retry').addEventListener('click', () => {
      closeResults();
      Game.stop();
      playLevel(currentLevelId, currentHeroic);
    });
    document.getElementById('res-next').addEventListener('click', () => {
      closeResults();
      Game.stop();
      playLevel(currentLevelId + 1);
    });
    document.getElementById('res-map').addEventListener('click', () => {
      closeResults();
      Game.stop();
      Sfx.stopMusic();
      Village.renderLevels();
      show('screen-levels');
    });

    show('screen-title');
  }

  document.addEventListener('DOMContentLoaded', boot);

  return { playLevel, show };
})();
