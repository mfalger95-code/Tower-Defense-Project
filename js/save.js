/* Bramblewick — localStorage save + research modifiers. */
const SaveGame = (() => {
  const KEY = 'bramblewick_save_v1';

  const fresh = () => ({
    version: 2,
    supplies: 0,
    blueprints: 0,
    buildings: {},           // id -> true
    research: {},            // node id -> true
    levels: {},              // id -> { stars, done }
    feastStage: 0,           // Grand Harvest Feast contribution stage (0-3)
    muted: false,
    seenDialogue: {},        // key -> true
    critters: {},            // ENEMIES id -> total shooed count (Pip's Scrapbook)
    critterClaims: {},        // ENEMIES id -> { milestoneIndex: true } (one-time blueprint claims)
    daresWon: 0,              // lifetime Wave Dares won, accumulated on level win
  });

  let state = fresh();

  /* Old saves (pre-version field) built the unlock buildings directly with no
     research gate. Migrating grants the matching root research node retroactively
     so those players don't lose access to towers they already had. */
  const ROOT_FOR_BUILDING = { bakery: 'pieRoot', tavern: 'bardRoot', goosepen: 'gooseRoot' };

  function migrateFromV1() {
    for (const b in ROOT_FOR_BUILDING) {
      if (state.buildings[b]) state.research[ROOT_FOR_BUILDING[b]] = true;
    }
    state.version = 2;
  }

  function allResearchIds() {
    const ids = new Set();
    for (const branch in RESEARCH) for (const n of RESEARCH[branch]) ids.add(n.id);
    return ids;
  }

  /* Drop any research ids the current data no longer knows about (e.g. removed
     nodes from an old save) — silently, so a save never gets stuck erroring out. */
  function sanitizeResearch() {
    const ids = allResearchIds();
    for (const k in state.research) if (!ids.has(k)) delete state.research[k];
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = Object.assign(fresh(), parsed);
        if (!parsed.version) migrateFromV1();
        sanitizeResearch();
      }
    } catch (e) { state = fresh(); }
    return state;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function has(nodeId) { return !!state.research[nodeId]; }

  /* Aggregate research into multipliers/flags the game reads each frame. */
  function mods() {
    return {
      watchDmg:   has('w1') ? 1.15 : 1,
      watchRange: has('w2') ? 1.15 : 1,
      watchRate:  has('w3') ? 1.12 : 1,
      watchCrit:  has('w4') ? 0.15 : 0,
      pieSplash:  has('p1') ? 1.15 : 1,
      pieDmg:     has('p2') ? 1.15 : 1,
      pieRate:    has('p3') ? 1.12 : 1,
      pieToffee:  has('p4'),
      bardRange:  has('b1') ? 1.15 : 1,
      bardSlow:   has('b2') ? 0.08 : 0,
      bardEncore: has('b3'),
      gooseHp:    has('g1') ? 1.25 : 1,
      gooseDps:   has('g2') ? 1.3 : 1,
      gooseSpawn: has('g3') ? 0.75 : 1,
      gooseArmor: has('g4') ? 0.8 : 1,
    };
  }

  function totalStars() {
    let s = 0;
    for (const k in state.levels) s += state.levels[k].stars || 0;
    return s;
  }

  function levelUnlocked(id) {
    if (id === 1) return true;
    const prev = state.levels[id - 1];
    return !!(prev && prev.stars >= 1);
  }

  function towerUnlocked(towerId) {
    const b = TOWERS[towerId].building;
    return !b || !!state.buildings[b];
  }

  function levelBeaten(id) {
    const rec = state.levels[id];
    return !!(rec && rec.done);
  }

  return {
    get state() { return state; },
    load, save, mods, totalStars, levelUnlocked, towerUnlocked, levelBeaten,
    reset() { state = fresh(); save(); },
  };
})();
