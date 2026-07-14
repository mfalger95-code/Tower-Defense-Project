/* Test driver — appended after the game files; shares their scope. */
let failures = 0;
const assert = (cond, msg) => {
  console.log((cond ? 'PASS' : 'FAIL') + '  ' + msg);
  if (!cond) failures++;
};

document.fire('DOMContentLoaded');   // boots the game
Sfx.setMuted(true);

const el = id => document.getElementById(id);
const canvas = el('game-canvas');

function frames(n, hook) {
  for (let i = 0; i < n; i++) {
    vt += 33;
    const cb = __pending;
    if (!cb) break;
    __pending = null;
    cb(vt);
    if (hook && i % 100 === 0) hook(i);
  }
}

/* Research nodes/building cards are looked up by dataset id rather than position —
   robust against branch/building reordering. */
function findResearchNode(id) {
  for (const tree of el('research-wrap').children) {
    for (const nodesContainer of tree.children) {
      const found = nodesContainer.children.find(c => c.dataset.id === id);
      if (found) return found;
    }
  }
  return null;
}
const findBuildingCard = id => el('village-grid').children.find(c => c.dataset.id === id);

/* ============ 1. Lose flow: no towers, watch the pantry empty ============ */
Main.playLevel(1);
assert(!el('dialogue').classList.contains('hidden'), 'story dialogue appears before level 1');
el('dlg-skip').click();
el('g-btn-wave').click();          // start wave 1
frames(30000);
assert(el('res-title').textContent.includes('bare'), "no-tower run loses ('" + el('res-title').textContent + "')");
assert(!SaveGame.state.levels[1], 'no completion recorded after a loss');

/* ============ 2. Win flow: retry and build watchtowers ============ */
el('res-retry').click();           // kindness bonus retry
assert(el('dialogue').classList.contains('hidden'), 'dialogue not repeated on retry');

const watchCard = () => el('build-cards').children.find(c => c.dataset.tower === 'watch');
const spots = [[5, 6], [7, 4], [15, 4], [16, 4], [18, 10], [18, 12], [4, 5], [8, 4], [5, 8], [7, 2]];
let si = 0;
function tryBuild() {
  const c = watchCard();
  if (!c) return;
  if (!c.classList.contains('selected')) c.click();
  const [tx, ty] = spots[si % spots.length]; si++;
  canvas.fire('click', { clientX: tx * 40 + 20, clientY: ty * 40 + 20, preventDefault() {} });
}
tryBuild(); tryBuild();            // two towers from starting coins
el('g-btn-wave').click();
frames(60000, tryBuild);

const rec = SaveGame.state.levels[1];
assert(rec && rec.done, 'level 1 won and recorded: ' + JSON.stringify(rec));
assert(el('res-title').textContent.includes('defended'), "victory screen shows ('" + el('res-title').textContent + "')");
assert(SaveGame.state.supplies >= 25, 'supplies awarded: ' + SaveGame.state.supplies);
assert(SaveGame.state.blueprints >= 3, 'blueprints awarded: ' + SaveGame.state.blueprints);
assert(SaveGame.levelUnlocked(2), 'level 2 unlocked');

el('res-map').click();

/* ============ 3. Research gating: reqLevel + reqResearch ============ */
// Give ourselves plenty of blueprints so any failed purchase below is attributable
// to the gate, not to affordability.
SaveGame.state.blueprints = 20;
SaveGame.save();

Village.renderLibrary();
const bardRootBefore = SaveGame.state.blueprints;
const bardRootNode = findResearchNode('bardRoot');
assert(!!bardRootNode, 'bardRoot node renders');
bardRootNode.click();
assert(!SaveGame.state.research.bardRoot, 'bardRoot (reqLevel 3) not buyable with only level 1 beaten');
assert(SaveGame.state.blueprints === bardRootBefore, 'no blueprints spent on a gated node');

const pieRootNode = findResearchNode('pieRoot');
pieRootNode.click();
assert(!SaveGame.state.research.pieRoot, 'pieRoot (reqLevel 2) not buyable with only level 1 beaten');

Village.renderVillage();
const bakeryCardLocked = findBuildingCard('bakery');
// NOTE: card.className is a plain string here (matches game.js's own pattern for
// statically-computed classes); the fake classList only tracks classes set via
// classList.add/toggle, so check the className string directly, not classList.
assert(bakeryCardLocked.className.includes('locked'), 'bakery shows locked before pieRoot is researched');
assert(bakeryCardLocked.children[0].disabled, 'bakery build button disabled before pieRoot is researched');

/* ============ 4. Beat level 2 (directly — gameplay is covered elsewhere), unlock pieRoot ============ */
SaveGame.state.levels[2] = { stars: 2, done: true };
SaveGame.save();

Village.renderLibrary();
const pieRootBefore = SaveGame.state.blueprints;
findResearchNode('pieRoot').click();
assert(SaveGame.state.research.pieRoot === true, 'pieRoot bought once level 2 is beaten');
assert(SaveGame.state.blueprints === pieRootBefore - 4, 'pieRoot cost (4) deducted');

/* ============ 5. Village: bakery unlocks after pieRoot, gates pie/bard towers ============ */
SaveGame.state.supplies = 100;   // deterministic — supplies economy pacing is verified separately
SaveGame.save();
Village.renderVillage();
const bakeryCard = findBuildingCard('bakery');
assert(!bakeryCard.className.includes('locked'), 'bakery unlocked in the UI once pieRoot is owned');
bakeryCard.children[0].click();
assert(SaveGame.state.buildings.bakery === true, 'bakery built with supplies (left: ' + SaveGame.state.supplies + ')');
assert(SaveGame.towerUnlocked('pie'), 'pie-a-pult unlocked by bakery');
assert(!SaveGame.towerUnlocked('bard'), 'bard still locked without tavern');

/* ============ 6. Library: buy + respec research (roots survive respec) ============ */
Village.renderLibrary();
const bpBefore = SaveGame.state.blueprints;
findResearchNode('w1').click();
assert(SaveGame.state.research.w1 === true, 'research node w1 bought');
assert(SaveGame.state.blueprints === bpBefore - 3, 'blueprints deducted (w1 cost 3)');
assert(SaveGame.mods().watchDmg === 1.15, 'research modifier active');
Village.respec();
assert(!SaveGame.state.research.w1 && SaveGame.state.blueprints === bpBefore, 'respec refunds non-root nodes fully');
assert(SaveGame.state.research.pieRoot === true, 'respec does not clear root nodes');

/* ============ 7. Save round-trip ============ */
const snapshot = JSON.stringify(SaveGame.state);
SaveGame.load();
assert(JSON.stringify(SaveGame.state) === snapshot, 'save/load round-trip is stable');

/* ============ 8. v1 save migration ============ */
// Construct a save shaped like the pre-version format: buildings owned directly,
// with no matching root research (since roots didn't exist yet) and no version field.
const v1Save = {
  supplies: 12,
  blueprints: 6,
  buildings: { bakery: true, tavern: true, library: true },
  research: { w1: true },
  levels: { 1: { stars: 3, done: true }, 2: { stars: 2, done: true } },
  muted: false,
  seenDialogue: {},
};
localStorage.setItem('bramblewick_save_v1', JSON.stringify(v1Save));
SaveGame.load();
assert(SaveGame.state.version === 2, 'migrated save gets version 2');
assert(SaveGame.state.research.pieRoot === true, 'bakery ownership grants pieRoot on migration');
assert(SaveGame.state.research.bardRoot === true, 'tavern ownership grants bardRoot on migration');
assert(!SaveGame.state.research.gooseRoot, 'no goosepen owned — gooseRoot not granted');
assert(SaveGame.state.research.w1 === true, 'pre-existing research carried over untouched');
assert(SaveGame.state.supplies === 12 && SaveGame.state.blueprints === 6, 'supplies/blueprints carried over');
assert(SaveGame.state.feastStage === 0, 'new field defaults cleanly for an old save');
assert(JSON.stringify(SaveGame.state.critters) === '{}', 'v1 migration also defaults the critters scrapbook to {}');
assert(SaveGame.state.daresWon === 0, 'v1 migration also defaults daresWon to 0');

// An existing v2 save (version already set) that predates the Scrapbook/Dares fields —
// load() must default them the same way, not just on the v1 migration path.
const oldV2Save = {
  version: 2, supplies: 8, blueprints: 3,
  buildings: {}, research: {}, levels: {}, feastStage: 0, muted: false, seenDialogue: {},
};
localStorage.setItem('bramblewick_save_v1', JSON.stringify(oldV2Save));
SaveGame.load();
assert(JSON.stringify(SaveGame.state.critters) === '{}', 'old v2 save defaults critters to {}');
assert(JSON.stringify(SaveGame.state.critterClaims) === '{}', 'old v2 save defaults critterClaims to {}');
assert(SaveGame.state.daresWon === 0, 'old v2 save defaults daresWon to 0');
assert(SaveGame.state.supplies === 8 && SaveGame.state.blueprints === 3, 'old v2 save carries its existing fields over untouched');

/* ============ 9. Tier-3 specialization gating (in-level) ============ */
// Start clean: no branch research at all, so tier 3 must be unreachable.
SaveGame.state.research = {};
SaveGame.save();
Main.playLevel(1);
if (!el('dialogue').classList.contains('hidden')) el('dlg-skip').click();

// build one watchtower (100 coins -> 50) and take it to tier 2 (-45 -> 5)
const wc = watchCard();
if (!wc.classList.contains('selected')) wc.click();
canvas.fire('click', { clientX: 5 * 40 + 20, clientY: 6 * 40 + 20, preventDefault() {} });
canvas.fire('contextmenu', { preventDefault() {} }); // leave placement mode
canvas.fire('click', { clientX: 5 * 40 + 20, clientY: 6 * 40 + 20, preventDefault() {} }); // select it
assert(el('tp-name').textContent.includes('Lv 1'), 'tower panel opens at Lv 1');
el('tp-upgrade').click(); // -> tier 2
assert(el('tp-name').textContent.includes('Lv 2'), 'tower upgraded to Lv 2');

// (a) no branch researched: upgrade button is a disabled meta-pull hint
assert(el('tp-upgrade').disabled === true, 'tier-3 upgrade unavailable with no branch researched');
assert(el('tp-upgrade').textContent.includes('Research a specialization'), "hint points at the Library ('" + el('tp-upgrade').textContent + "')");
assert(el('tp-upgrade2').style.display === 'none', 'second upgrade button hidden with no branch researched');

// (b1) one branch researched: exactly one labelled branch button
SaveGame.state.research.sniper = true;
SaveGame.save();
canvas.fire('click', { clientX: 5 * 40 + 20, clientY: 6 * 40 + 20, preventDefault() {} }); // re-open panel
assert(el('tp-upgrade').textContent.includes('Sniper Nest'), 'researched branch offered on the upgrade button');
assert(el('tp-upgrade').disabled === true, 'branch upgrade still gated by coins (have ~5, need 90)');
assert(el('tp-upgrade2').style.display === 'none', 'second button stays hidden with one branch researched');

// (b2) both branches researched: two buttons side by side
SaveGame.state.research.rapid = true;
SaveGame.save();
canvas.fire('click', { clientX: 5 * 40 + 20, clientY: 6 * 40 + 20, preventDefault() {} });
assert(el('tp-upgrade').textContent.includes('Sniper Nest') && el('tp-upgrade2').textContent.includes('Rapid Slinger'),
  'both researched branches offered as separate buttons');
assert(el('tp-upgrade2').style.display !== 'none', 'second upgrade button visible with both branches researched');

// farm coins across the early waves until the 90-coin sniper branch is affordable
el('g-btn-wave').click();
for (let i = 0; i < 40000; i++) {
  vt += 33;
  const cb = __pending;
  if (!cb) break;
  __pending = null;
  cb(vt);
  if ((parseInt(el('g-coins').textContent, 10) || 0) >= 95) break;
}
assert((parseInt(el('g-coins').textContent, 10) || 0) >= 95, 'farmed enough coins for the branch upgrade');
canvas.fire('click', { clientX: 5 * 40 + 20, clientY: 6 * 40 + 20, preventDefault() {} });
el('tp-upgrade').click(); // choose Sniper Nest
assert(el('tp-name').textContent.includes('🎯 Sniper Nest'), "panel title shows the branch ('" + el('tp-name').textContent + "')");
assert(el('tp-info').textContent.includes('Damage: 55') && el('tp-info').textContent.includes('Range: 200'),
  'branch stats apply (' + el('tp-info').textContent.replace(/\n/g, ' · ') + ')');
assert(el('tp-upgrade').style.display === 'none' && el('tp-upgrade2').style.display === 'none',
  'no further upgrades offered once specialized');
el('g-btn-quit').click();

/* Steps frames until `pred()` is true or `max` frames have elapsed; returns the final
   predicate result (same shape as the existing `frames` helper, but condition-driven
   instead of a fixed count — several of the tests below need to stop at a specific
   sim moment rather than run a fixed budget). */
function stepUntil(pred, max) {
  for (let i = 0; i < max; i++) {
    vt += 33;
    const cb = __pending;
    if (!cb) break;
    __pending = null;
    cb(vt);
    if (pred()) return true;
  }
  return pred();
}

/* ============ 10. Wave Dares: offer, acceptance, per-wave hp/speed modifiers ============ */
// Level 4 (seed 44): (44*7+1) % 2 === 1 -> upcoming wave 1 offers a dare, and
// (44+1) % 3 === 0 -> DARES[0] ('speedy'), deterministically, per data.js's formulas.
SaveGame.state.levels[3] = { stars: 3, done: true }; // unlock level 4
SaveGame.save();
Main.playLevel(4);
if (!el('dialogue').classList.contains('hidden')) el('dlg-skip').click();
el('g-btn-wave').click(); // start wave 1 (idle -> wave)

const reachedCountdown2 = stepUntil(() => Game._debug.S.phase === 'countdown' && Game._debug.S.waveIndex === 1, 20000);
assert(reachedCountdown2, 'level 4 reaches the countdown before wave 2');

const offer = Game._debug.S.dareOffer;
assert(!!offer && offer.wave === 1 && offer.def.id === 'speedy', 'wave 2 dare offer is the deterministic "speedy" dare: ' + JSON.stringify(offer && offer.def && offer.def.id));
assert(!el('dare-card').classList.contains('hidden'), 'dare card is visible while a dare is offered');
assert(el('dare-text').textContent.includes(offer.def.text), 'dare card shows the dare\'s flavor text');
assert(el('dare-accept').textContent === 'Accept the dare!', 'accept button shows the un-accepted label');

el('dare-accept').click();
assert(Game._debug.S.dareAccepted === true, 'accepting locks the dare in');
assert(el('dare-accept').textContent === 'Dare accepted!' && el('dare-accept').disabled === true, 'accept button reflects the locked-in state');

el('g-btn-wave').click(); // call wave 2 early — accepting a dare never blocks the early-call button
assert(Game._debug.S.activeDare && Game._debug.S.activeDare.id === 'speedy', 'the accepted dare becomes the active dare for the wave that spawns');
assert(el('dare-card').classList.contains('hidden'), 'dare card hides once the wave has started');

stepUntil(() => Game._debug.S.enemies.length > 0, 200);
const lv4 = LEVELS.find(l => l.id === 4);
const expectedHpMult = lv4.hpMult * (1 + lv4.hpRamp * 1); // waveIndex 1; speedy dare leaves hp untouched
const daredEnemy = Game._debug.S.enemies[0];
assert(!!daredEnemy, 'wave 2 has spawned an enemy to inspect');
assert(Math.abs(daredEnemy.spdMult - 1.25) < 1e-9, 'speedy dare applies a 1.25x per-enemy speed multiplier (spdMult=' + daredEnemy.spdMult + ')');
const expectedHp = ENEMIES[daredEnemy.type].hp * expectedHpMult;
assert(Math.abs(daredEnemy.maxHp - expectedHp) < 0.01, 'speedy dare leaves hp at the normal ramp (' + daredEnemy.maxHp + ' vs expected ' + expectedHp + ')');

el('g-btn-quit').click();

/* ============ 11. Midnight Raid (heroic remix) ============ */
SaveGame.state.levels[1] = { stars: 3, done: true }; // grant 3 stars to unlock level 1's Midnight Raid
SaveGame.save();
Village.renderLevels();
const lvl1Card = el('level-grid').children.find(c => c.dataset.id === '1');
assert(!!lvl1Card, 'level 1 card renders');
const moonBtn = lvl1Card.children.find(c => c.dataset && c.dataset.heroic === '1');
assert(!!moonBtn, 'a 3-star level shows its Midnight Raid (moon) button');

moonBtn.click(); // Main.playLevel(1, true)
if (!el('dialogue').classList.contains('hidden')) el('dlg-skip').click();
assert(Game._debug.level.heroic === true, 'the heroic transform is active for a Midnight Raid run');
assert(el('g-heroic-pill').style.display === '', 'heroic HUD pill is shown');
assert(el('g-heroic-rule-name').textContent === HEROIC_RULES[LEVELS.find(l => l.id === 1).heroicRule].name, 'heroic pill names the active rule');

el('g-btn-wave').click(); // start wave 1
stepUntil(() => Game._debug.S.enemies.length > 0, 200);
const heroicEnemy = Game._debug.S.enemies[0];
const lv1 = LEVELS.find(l => l.id === 1);
const normalHp = ENEMIES[heroicEnemy.type].hp * lv1.hpMult; // waveIndex 0, no ramp either way
assert(heroicEnemy.maxHp > normalHp * 1.4, 'heroic hp multiplier (~1.5x) is active: ' + heroicEnemy.maxHp + ' vs normal ' + normalHp);
assert(Math.abs(heroicEnemy.spdMult - 1.10) < 1e-9, 'heroic speed multiplier (1.10x) is active (spdMult=' + heroicEnemy.spdMult + ')');

// level 1's assigned heroic rule is 'noAbilities' — verify it's enforced
assert(el('ab-hay').disabled === true && el('ab-snack').disabled === true, 'abilities are disabled under the noAbilities heroic rule');

el('g-btn-quit').click();

/* ============ 12. Pip's Critter Scrapbook ============ */
SaveGame.state.critters = { bunny: 12, boar: 1, raccoon: 60, gremlin: 5, badger: 200, tusker: 3 };
SaveGame.state.critterClaims = {};
SaveGame.state.daresWon = 4;
SaveGame.state.levels[1].heroic = true; // pretend the Midnight Raid above was actually won, for the footer check
SaveGame.save();

const bpBefore2 = SaveGame.state.blueprints;
Village.renderScrapbook();
// bunny 12->crosses 10 (+1); raccoon 60->crosses 10,50 (+3); badger 200->crosses 10,50,200 (+6);
// tusker 3->crosses 1,3 (+3, thresholds [1,3,5]); boar 1 and gremlin 5 cross nothing. Total +13.
assert(SaveGame.state.blueprints === bpBefore2 + 13, 'scrapbook milestones grant blueprints once crossed: ' + SaveGame.state.blueprints + ' vs expected ' + (bpBefore2 + 13));

const grid = el('scrapbook-grid');
assert(grid.children.length === Object.keys(ENEMIES).length, 'scrapbook renders one page per critter type');
const bunnyPage = grid.children.find(c => c.dataset.id === 'bunny');
assert(!!bunnyPage && bunnyPage.innerHTML.includes('Shooed: 12'), 'scrapbook page shows the shooed count');

const bpAfterFirstRender = SaveGame.state.blueprints;
Village.renderScrapbook(); // render again — must not double-grant
assert(SaveGame.state.blueprints === bpAfterFirstRender, 'scrapbook milestones grant blueprints once, not on every render');

// (the fake harness's textContent isn't stringified on assignment — like g-wave
// elsewhere, these were set from numbers, so compare as numbers, not strings)
assert(el('sb-heroics').textContent === 1, 'scrapbook shows the count of Midnight Raid badges: ' + el('sb-heroics').textContent);
assert(el('sb-dares').textContent === 4, 'scrapbook shows total dares won: ' + el('sb-dares').textContent);
assert(el('scrapbook-footer').innerHTML.includes('4'), 'scrapbook footer mentions the dares-won total');

console.log(failures === 0 ? '\nALL TESTS PASSED' : '\n' + failures + ' FAILURE(S)');
process.exit(failures === 0 ? 0 : 1);
