/* Bramblewick — all game data: towers, critters, levels, research, buildings, story. */

const TILE = 40, GRID_W = 24, GRID_H = 15;

/* ---------------- Towers ----------------
   Each tower has 2 in-level `levels` (tier 0 base, tier 1 first upgrade). Tier 2 is a
   choose-one specialization drawn from `branches` — see the Library research gate in
   RESEARCH below. `branches[N].stats` fully replaces the level stat block at tier 2
   (research mods from SaveGame.mods() still layer on top, same as any other tier). */
const TOWERS = {
  watch: {
    id: 'watch', name: 'Watchtower', icon: '🏹', sprite: 'tower_watch', cost: 50, hotkey: '1',
    desc: 'Scout kids sling acorns. Reliable single-target shooing.',
    building: null, proj: 'acorn',
    levels: [
      { dmg: 9,  range: 115, rate: 0.85 },
      { dmg: 14, range: 128, rate: 0.78, cost: 45 },
    ],
    branches: [
      { id: 'sniper', name: 'Sniper Nest', icon: '🎯',
        desc: 'Long, patient shots that hit hard. Eagle Eye crits triple instead of double.',
        stats: { dmg: 55, range: 200, rate: 1.7 }, cost: 90 },
      { id: 'rapid', name: 'Rapid Slinger', icon: '🌰',
        desc: 'Twin acorn slings, fired in a flurry.',
        stats: { dmg: 11, range: 130, rate: 0.30 }, cost: 85 },
    ],
  },
  pie: {
    id: 'pie', name: 'Pie-a-Pult', icon: '🥧', sprite: 'tower_pie', cost: 80, hotkey: '2',
    desc: "Catapults Grandma Maple's pies. Splash splats whole groups and washes off mud.",
    building: 'bakery', proj: 'pieproj',
    levels: [
      { dmg: 16, range: 125, rate: 2.2, splash: 46 },
      { dmg: 27, range: 138, rate: 2.1, splash: 54, cost: 65 },
    ],
    branches: [
      { id: 'jam', name: 'Jam Bomb', icon: '🍓',
        desc: 'Berry-jam splats leave a sticky patch that slows anyone standing in it.',
        stats: { dmg: 34, range: 150, rate: 2.1, splash: 70 }, cost: 100 },
      { id: 'cake', name: 'Wedding Cake', icon: '🎂',
        desc: 'One enormous tiered cake, lobbed with tremendous (and delicious) force.',
        stats: { dmg: 115, range: 150, rate: 3.4, splash: 44 }, cost: 110 },
    ],
  },
  bard: {
    id: 'bard', name: "Bard's Bandstand", icon: '🎻', sprite: 'tower_bard', cost: 60, hotkey: '3',
    desc: 'Lullabies make critters drowsy — everything in range slows down.',
    building: 'tavern',
    levels: [
      { range: 95,  slow: 0.32 },
      { range: 112, slow: 0.42, cost: 50 },
    ],
    branches: [
      { id: 'anthem', name: 'Rousing Anthem', icon: '🎺',
        desc: 'Trades lullabies for a marching beat — towers in range attack 15% faster.',
        stats: { range: 135, slow: 0.45 }, cost: 95 },
      { id: 'lullaby', name: 'Deep Lullaby', icon: '🌙',
        desc: 'A deeper drowse. Every few seconds, one lucky critter gets a full nap.',
        stats: { range: 120, slow: 0.65 }, cost: 95 },
    ],
  },
  goose: {
    id: 'goose', name: 'Goose Guard Pen', icon: '🪿', sprite: 'tower_goose', cost: 70, hotkey: '4',
    desc: 'Honking geese block the path and peck. Must be built beside the road. Bosses barge past.',
    building: 'goosepen', needsPath: true,
    levels: [
      { geese: 1, ghp: 75,  gdps: 7,  respawn: 11, range: 70 },
      { geese: 2, ghp: 90,  gdps: 9,  respawn: 10, range: 70, cost: 55 },
    ],
    branches: [
      { id: 'swan', name: 'Royal Swan', icon: '🦢',
        desc: 'One very dignified swan. Cannot be trampled — a charging boar breaks off and engages normally.',
        stats: { geese: 1, ghp: 320, gdps: 26, respawn: 8, range: 70 }, cost: 95 },
      { id: 'flock', name: 'Goose Flock', icon: '🪿',
        desc: 'Five geese crowd the road at once.',
        stats: { geese: 5, ghp: 80, gdps: 10, respawn: 6, range: 70 }, cost: 90 },
    ],
  },
};

/* ---------------- Critters ----------------
   hp/speed are base values; each level applies hpMult. gnaw = dps vs geese. */
const ENEMIES = {
  bunny:   { name: 'Nibbling Bunny',  sprite: 'bunny',   hp: 16,   speed: 55, coin: 5,  steal: 1, gnaw: 4 },
  boar:    { name: 'Boar Rowdy',      sprite: 'boar',    hp: 100,  speed: 30, coin: 13, steal: 2, gnaw: 12, charge: true },
  raccoon: { name: 'Raccoon Bandit',  sprite: 'raccoon', hp: 44,   speed: 66, coin: 10, steal: 2, gnaw: 6,  thief: true },
  gremlin: { name: 'Gremlin Scamp',   sprite: 'gremlin', hp: 26,   speed: 95, coin: 8,  steal: 1, gnaw: 5,  zig: true, dodge: true },
  badger:  { name: 'Mud-Coat Badger', sprite: 'badger',  hp: 72,   speed: 34, coin: 12, steal: 2, gnaw: 9,  mud: true },
  tusker:  { name: 'Old Tusker',      sprite: 'tusker',  hp: 1900, speed: 15, coin: 150, steal: 20, gnaw: 0, boss: true },
};

/* ---------------- Regions ----------------
   Levels belong to a region; the Meadowlands are the tutorial region of a larger game.
   Only one region exists today — this table exists so the data shape is ready for more. */
const REGIONS = {
  meadowlands: { name: 'The Meadowlands', tagline: 'Nine sleepy hamlets, one very determined pantry raid.' },
};

/* ---------------- Levels ----------------
   paths: arrays of [tileX, tileY] waypoints (axis-aligned; may start/end off-grid).
   waves: each wave = list of groups {e, n, gap, delay, path}.
   challenge: the third star. rewards.supplies granted on first win; blueprints: 3 first win + 2 per new star. */
function G(e, n, gap, delay, path) { return { e, n, gap, delay: delay || 0, path: path || 0 }; }

const LEVELS = [
  {
    id: 1, name: 'The Old Cart Road', region: 'meadowlands', hpMult: 1.0, hpRamp: 0.03, startCoins: 100, supplies: 25, seed: 11, heroicRule: 'noAbilities',
    paths: [[[-1, 7], [6, 7], [6, 3], [17, 3], [17, 11], [24, 11]]],
    challenge: { type: 'maxTowers', v: 5, text: 'Build at most 5 towers' },
    waves: [
      [G('bunny', 5, 1.3)],
      [G('bunny', 9, 0.85), G('boar', 1, 0, 5)],
      [G('bunny', 10, 0.7), G('boar', 2, 3, 5)],
      [G('boar', 3, 2.2), G('bunny', 13, 0.5, 4)],
      [G('boar', 5, 1.7), G('bunny', 18, 0.4, 3)],
    ],
  },
  {
    id: 2, name: 'Poppy Fields', region: 'meadowlands', hpMult: 1.15, hpRamp: 0.04, startCoins: 100, supplies: 30, seed: 22, heroicRule: 'maxTowers6',
    paths: [[[-1, 3], [4, 3], [4, 12], [10, 12], [10, 5], [16, 5], [16, 10], [24, 10]]],
    challenge: { type: 'minType', tower: 'watch', v: 3, text: 'Build 3 or more Watchtowers' },
    waves: [
      [G('bunny', 7, 1.0)],
      [G('bunny', 8, 0.8), G('raccoon', 2, 1.8, 3)],
      [G('raccoon', 4, 1.3), G('bunny', 8, 0.7, 2)],
      [G('bunny', 14, 0.55)],
      [G('boar', 3, 2.0), G('raccoon', 5, 1.1, 3)],
      [G('bunny', 18, 0.45), G('boar', 3, 2.2, 4), G('raccoon', 6, 1.0, 7)],
    ],
  },
  {
    id: 3, name: 'The Mill Crossing', region: 'meadowlands', hpMult: 1.3, hpRamp: 0.05, startCoins: 110, supplies: 30, seed: 33, heroicRule: 'watchCostx2',
    paths: [[[-1, 11], [8, 11], [8, 4], [14, 4], [14, 11], [20, 11], [20, 7], [24, 7]]],
    challenge: { type: 'noAbilities', text: 'Win without using abilities' },
    waves: [
      [G('bunny', 7, 1.0)],
      [G('gremlin', 5, 1.0)],
      [G('gremlin', 7, 0.85), G('bunny', 8, 0.7, 2)],
      [G('raccoon', 4, 1.2), G('gremlin', 5, 0.9, 3)],
      [G('boar', 4, 2.0)],
      [G('gremlin', 10, 0.7), G('raccoon', 5, 1.1, 4), G('boar', 3, 2.2, 6)],
    ],
  },
  {
    id: 4, name: 'Bramble Bend', region: 'meadowlands', hpMult: 1.4, hpRamp: 0.07, startCoins: 130, supplies: 30, seed: 44, heroicRule: 'snacks10',
    paths: [[[-1, 2], [19, 2], [19, 8], [5, 8], [5, 13], [24, 13]]],
    challenge: { type: 'endCoins', v: 120, text: 'Finish with 120+ coins saved up' },
    waves: [
      [G('bunny', 8, 0.9)],
      [G('badger', 3, 2.2), G('bunny', 6, 0.8, 3)],
      [G('gremlin', 9, 0.8)],
      [G('badger', 5, 1.8)],
      [G('raccoon', 6, 1.0), G('gremlin', 6, 0.85, 3)],
      [G('boar', 5, 1.8), G('badger', 6, 1.8, 4)],
      [G('badger', 9, 1.3), G('gremlin', 8, 0.7, 4), G('boar', 3, 2.2, 8), G('bunny', 16, 0.4, 10)],
    ],
  },
  {
    id: 5, name: 'Sheep Meadow', region: 'meadowlands', hpMult: 1.5, hpRamp: 0.07, startCoins: 150, supplies: 35, seed: 55, heroicRule: 'noSell',
    paths: [[[-1, 7], [5, 7], [5, 3], [11, 3], [11, 12], [17, 12], [17, 6], [24, 6]]],
    challenge: { type: 'noType', tower: 'watch', text: 'Win without building any Watchtowers' },
    waves: [
      [G('bunny', 9, 0.85)],
      [G('gremlin', 5, 1.0), G('raccoon', 2, 1.6, 3)],
      [G('boar', 3, 2.0), G('bunny', 9, 0.6, 3)],
      [G('badger', 5, 1.7)],
      [G('gremlin', 11, 0.65)],
      [G('raccoon', 7, 0.95), G('boar', 4, 2.2, 4)],
      [G('bunny', 20, 0.4), G('badger', 6, 1.8, 4), G('gremlin', 8, 0.75, 9)],
    ],
  },
  {
    id: 6, name: 'Orchard Rows', region: 'meadowlands', hpMult: 1.65, hpRamp: 0.08, startCoins: 260, supplies: 35, seed: 66, heroicRule: 'noAbilities',
    paths: [[[-1, 13], [3, 13], [3, 5], [9, 5], [9, 11], [15, 11], [15, 3], [21, 3], [21, 8], [24, 8]]],
    challenge: { type: 'minType', tower: 'goose', v: 2, text: 'Employ 2 or more Goose Guard Pens' },
    waves: [
      [G('bunny', 9, 0.9), G('gremlin', 3, 1.0, 4)],
      [G('badger', 3, 2.2), G('raccoon', 3, 1.4, 3)],
      [G('boar', 6, 1.5)],
      [G('gremlin', 9, 0.65)],
      [G('raccoon', 8, 0.85), G('badger', 4, 2.0, 4)],
      [G('boar', 7, 1.5), G('badger', 4, 1.9, 5)],
      [G('bunny', 16, 0.45), G('gremlin', 9, 0.7, 5)],
      [G('boar', 6, 1.6), G('badger', 6, 1.6, 5), G('gremlin', 8, 0.7, 7), G('raccoon', 6, 0.9, 9)],
    ],
  },
  {
    id: 7, name: 'Creekside', region: 'meadowlands', hpMult: 1.8, hpRamp: 0.08, startCoins: 195, supplies: 40, seed: 77, heroicRule: 'maxTowers6',
    paths: [[[-1, 4], [20, 4], [20, 12], [4, 12], [4, 8], [24, 8]]],
    challenge: { type: 'maxTowers', v: 6, text: 'Build at most 6 towers' },
    waves: [
      [G('bunny', 10, 0.95)],
      [G('gremlin', 6, 0.95), G('badger', 2, 2.4, 3)],
      [G('raccoon', 8, 0.85)],
      [G('boar', 7, 1.4)],
      [G('gremlin', 12, 0.6), G('badger', 5, 1.8, 4)],
      [G('boar', 7, 1.4), G('badger', 5, 1.8, 5)],
      [G('gremlin', 13, 0.55), G('boar', 5, 1.7, 5), G('raccoon', 7, 0.85, 8), G('badger', 5, 1.7, 10)],
    ],
  },
  {
    id: 8, name: 'Twin Trails', region: 'meadowlands', hpMult: 1.7, hpRamp: 0.09, startCoins: 285, supplies: 40, seed: 88, heroicRule: 'watchCostx2',
    paths: [
      [[-1, 3], [10, 3], [10, 7], [24, 7]],
      [[-1, 12], [10, 12], [10, 7], [24, 7]],
    ],
    challenge: { type: 'noAbilities', text: 'Win without using abilities' },
    waves: [
      [G('bunny', 6, 1.0, 0, 0), G('bunny', 6, 1.0, 0, 1)],
      [G('gremlin', 5, 0.95, 0, 0), G('raccoon', 3, 1.3, 1, 1)],
      [G('boar', 2, 2.2, 0, 0), G('boar', 2, 2.2, 1, 1)],
      [G('badger', 4, 1.9, 0, 0), G('gremlin', 5, 0.9, 2, 1)],
      [G('raccoon', 6, 1.0, 0, 0), G('raccoon', 6, 1.0, 0.5, 1)],
      [G('bunny', 13, 0.5, 0, 0), G('bunny', 13, 0.5, 0, 1), G('boar', 3, 2.0, 5, 0)],
      [G('badger', 6, 1.6, 0, 0), G('badger', 6, 1.6, 1, 1)],
      [G('boar', 5, 1.8, 0, 0), G('gremlin', 10, 0.6, 2, 1), G('raccoon', 7, 0.9, 6, 0), G('badger', 6, 1.6, 8, 1)],
    ],
  },
  {
    id: 9, name: "Tusker's Charge", region: 'meadowlands', hpMult: 2.1, hpRamp: 0.10, startCoins: 320, supplies: 50, seed: 99, boss: true, heroicRule: 'snacks10',
    paths: [[[-1, 7], [4, 7], [4, 2], [20, 2], [20, 12], [8, 12], [8, 7], [24, 7]]],
    challenge: { type: 'minType', tower: 'pie', v: 2, text: 'Serve pies: build 2+ Pie-a-Pults' },
    waves: [
      [G('bunny', 16, 0.55), G('gremlin', 7, 0.85, 4)],
      [G('badger', 6, 1.6), G('raccoon', 4, 1.2, 3)],
      [G('boar', 7, 1.4), G('bunny', 14, 0.45, 4)],
      [G('gremlin', 12, 0.55), G('badger', 8, 1.4, 4), G('raccoon', 6, 0.95, 9)],
      [G('tusker', 1, 0, 3), G('boar', 1, 0, 8), G('bunny', 6, 1.0, 12)],
    ],
  },
];

/* ---------------- Wave Dares ----------------
   Offered during the countdown before select waves (see Game.offerDare) — a small
   risk/reward gamble the player can accept for that wave only. `hpMult`/`speedMult`
   apply only to enemies spawned in the dared wave (never to ENEMIES defs directly —
   see spawnEnemy's per-enemy spdMult). `reward` pays out coins or blueprints if the
   wave finishes with zero snacks lost during it. */
const DARES = [
  { id: 'speedy', name: 'Speedy Dare', text: 'Pip dares you: let this wave scamper 25% faster!',
    hpMult: 1,    speedMult: 1.25, reward: { coins: 18 } },
  { id: 'hearty', name: 'Hearty Dare', text: 'Pip dares you: let this wave arrive 35% heartier!',
    hpMult: 1.35, speedMult: 1,    reward: { coins: 22 } },
  { id: 'crowd',  name: 'Crowd Dare',  text: 'Pip dares you: invite 4 extra bunnies to the parade!',
    hpMult: 1,    speedMult: 1,    crowd: 4, reward: { coins: 15 } },
];
/* Replaces a rolled DARES entry on the last non-boss wave of a level (at most once per
   level — see Game.offerDare) when the roll would have offered a dare that wave anyway. */
const BIGDARE = {
  id: 'bigdare', name: 'Big Dare', text: "Pip's biggest dare yet: 40% heartier AND 15% faster, all at once!",
  hpMult: 1.4, speedMult: 1.15, reward: { blueprints: 1 },
};

/* ---------------- Midnight Raid (heroic remix) ----------------
   One rule per level (see LEVELS[].heroicRule), enforced by Game only while
   level.heroic is true — see Game.heroicRuleActive. Normal play never reads these. */
const HEROIC_RULES = {
  noAbilities: { name: 'No Abilities',       desc: 'Haybale and Snack Toss are off the table tonight — towers only.' },
  maxTowers6:  { name: 'Six Towers Max',     desc: 'Build at most 6 towers this raid.' },
  watchCostx2: { name: 'Costly Watchtowers', desc: 'Watchtowers cost double.' },
  snacks10:    { name: 'Thin Pantry',        desc: 'The pantry only holds 10 snacks tonight.' },
  noSell:      { name: 'No Refunds',         desc: 'Towers can be built but never sold.' },
};

/* ---------------- Pip's Critter Scrapbook ----------------
   Handwritten-feel notes, keyed by ENEMIES id. Milestone thresholds (shooed count) each
   grant a one-time blueprint reward the first time they're crossed — see
   Village.renderScrapbook / save.critterClaims. Old Tusker is an ultra-rare boss
   encounter, so his milestones sit far lower than the trash mobs'. */
const CRITTER_NOTES = {
  bunny:   "Bunny gang #47, spotted! Sir Fluffington's cousins, probably. They ALWAYS go for the honeycakes first.",
  boar:    "Boars charge like a runaway hay cart with legs. I keep a whole chart of their favorite napping spots now.",
  raccoon: "Rope ladders. They use ROPE LADDERS. Someone is teaching them structural engineering and I NEED to know who.",
  gremlin: "Gremlins zigzag too fast for my crayon to follow. This is technically a self-portrait of me trying to draw one.",
  badger:  "Mud coats are genius armor, not gonna lie. Good thing pie washes it right off. Don't tell them that.",
  tusker:  "Turns out the scary boar granddad just wanted an invitation this whole time. Big soft honeycake thief. 10/10 would befriend again.",
};
const CRITTER_MILESTONES = { bunny: [10, 50, 200], boar: [10, 50, 200], raccoon: [10, 50, 200], gremlin: [10, 50, 200], badger: [10, 50, 200], tusker: [1, 3, 5] };
const MILESTONE_ICONS = ['🥉', '🥈', '🥇'];
const MILESTONE_REWARDS = [1, 2, 3];

/* ---------------- Research (Library) ----------------
   `req`: prerequisite node id within the same branch.
   `reqLevel`: a level id that must be beaten (won) before this node is buyable.
   `root`: true for the branch-unlocking node — exempt from respec, grants the matching
   building's `reqResearch` gate. Watchtower is the tutorial tower and has no root;
   it's available from the very start.

   The last two nodes in each tower's tree are its tier-3 SPECIALIZATION unlocks — buying
   one lets that tower's in-level upgrade panel offer the matching branch from TOWERS[id]
   .branches (node id === branch id, so the two never drift apart). Without at least one
   bought, that tower caps at tier 2 in-level. Full tree costs 143 blueprints. */
const RESEARCH = {
  watch: [
    { id: 'w1', name: 'Sharper Acorns', desc: '+15% damage', cost: 3 },
    { id: 'w2', name: 'Long Spyglass',  desc: '+15% range', cost: 3 },
    { id: 'w3', name: 'Double Pouch',   desc: '+12% attack speed', cost: 4 },
    { id: 'w4', name: 'Eagle Eye',      desc: '15% chance to crit for double', cost: 7, req: 'w1' },
    { id: 'sniper', name: 'Sniper Nest', desc: 'Unlocks the Sniper Nest tier-3 specialization.', cost: 8, req: 'w1', reqLevel: 5 },
    { id: 'rapid',  name: 'Rapid Slinger', desc: 'Unlocks the Rapid Slinger tier-3 specialization.', cost: 8, req: 'w1', reqLevel: 5 },
  ],
  pie: [
    { id: 'pieRoot', name: 'Pie Engineering', desc: 'Unlocks the Bakery for construction.', cost: 4, reqLevel: 2, root: true },
    { id: 'p1', name: 'Bigger Tins',   desc: '+15% splash radius', cost: 3, req: 'pieRoot' },
    { id: 'p2', name: 'Hot Filling',   desc: '+15% damage', cost: 4 },
    { id: 'p3', name: 'Quick Ovens',   desc: '+12% attack speed', cost: 4 },
    { id: 'p4', name: 'Sticky Toffee', desc: 'Splats slow critters 25% for 1.2s', cost: 7, req: 'p1' },
    { id: 'jam',  name: 'Jam Bomb', desc: 'Unlocks the Jam Bomb tier-3 specialization.', cost: 8, req: 'p1', reqLevel: 5 },
    { id: 'cake', name: 'Wedding Cake', desc: 'Unlocks the Wedding Cake tier-3 specialization.', cost: 8, req: 'p1', reqLevel: 5 },
  ],
  bard: [
    { id: 'bardRoot', name: 'Music Theory', desc: 'Unlocks the Tavern for construction.', cost: 4, reqLevel: 3, root: true },
    { id: 'b1', name: 'Louder Lute',   desc: '+15% range', cost: 3, req: 'bardRoot' },
    { id: 'b2', name: 'Deeper Drowse', desc: '+8% stronger slow', cost: 4 },
    { id: 'b3', name: 'Encore',        desc: 'Towers in the aura attack 10% faster', cost: 7, req: 'b1' },
    { id: 'anthem',  name: 'Rousing Anthem', desc: 'Unlocks the Rousing Anthem tier-3 specialization.', cost: 8, req: 'b1', reqLevel: 6 },
    { id: 'lullaby', name: 'Deep Lullaby', desc: 'Unlocks the Deep Lullaby tier-3 specialization.', cost: 8, req: 'b1', reqLevel: 6 },
  ],
  goose: [
    { id: 'gooseRoot', name: 'Goose Husbandry', desc: 'Unlocks the Goose Pen for construction.', cost: 4, reqLevel: 4, root: true },
    { id: 'g1', name: 'Hearty Geese', desc: '+25% goose stamina', cost: 3, req: 'gooseRoot' },
    { id: 'g2', name: 'Sharp Beaks',  desc: '+30% peck damage', cost: 4 },
    { id: 'g3', name: 'Quick Hatch',  desc: 'Geese regroup 25% faster', cost: 4 },
    { id: 'g4', name: 'Knight-Geese', desc: 'Geese take 20% less nibbling', cost: 7, req: 'g1' },
    { id: 'swan',  name: 'Royal Swan', desc: 'Unlocks the Royal Swan tier-3 specialization.', cost: 8, req: 'g1', reqLevel: 6 },
    { id: 'flock', name: 'Goose Flock', desc: 'Unlocks the Goose Flock tier-3 specialization.', cost: 8, req: 'g1', reqLevel: 6 },
  ],
};

/* ---------------- Village buildings ----------------
   `reqResearch`: a research root node id that must be owned before this building is buyable.
   `stages`: present only on the Grand Harvest Feast milestone — a multi-stage supply sink
   instead of a one-shot purchase (see Village.renderVillage). */
const BUILDINGS = [
  { id: 'library',  name: 'The Library',   icon: '📚', cost: 20, desc: 'Unlocks tower research — spend Blueprints on permanent upgrades.' },
  { id: 'bakery',   name: 'The Bakery',    icon: '🥧', cost: 30, reqResearch: 'pieRoot',   desc: 'Unlocks the Pie-a-Pult tower. Smells incredible.' },
  { id: 'tavern',   name: 'The Tavern',    icon: '🎻', cost: 30, reqResearch: 'bardRoot',  desc: "Unlocks the Bard's Bandstand tower. Live music nightly." },
  { id: 'goosepen', name: 'The Goose Pen', icon: '🪿', cost: 45, reqResearch: 'gooseRoot', desc: 'Unlocks the Goose Guard Pen tower. Very loud. Very effective.' },
  { id: 'duckpond', name: 'The Duck Pond', icon: '🦆', cost: 20, desc: 'Lovely. +2 starting coins in every level.' },
  { id: 'fountain', name: 'The Fountain',  icon: '⛲', cost: 25, desc: '+5 starting coins in every level.' },
  { id: 'flowers',  name: 'Flower Beds',   icon: '🌸', cost: 10, desc: 'Purely decorative. Purely wonderful.' },
  { id: 'orchard',  name: 'The Orchard',   icon: '🌳', cost: 30, desc: 'Purely decorative. Blossoms every spring.' },
  { id: 'bunting',  name: 'Festival Bunting', icon: '🎀', cost: 15, desc: 'Purely decorative. Very cheerful.' },
  { id: 'maypole',  name: 'The Maypole',   icon: '🎏', desc: 'The Grand Harvest Feast — a village-wide contribution, three stages deep.',
    stages: [40, 60, 80] },
];

/* ---------------- Story vignettes (before certain levels) ---------------- */
const DIALOGUES = {
  1: [
    { who: 'Grandma Maple', port: 'port_maple', line: 'Bunnies, dear. Organized bunnies. They took an entire tray of honeycakes and left a tiny thank-you note.' },
    { who: 'Pip', port: 'port_pip', line: "I counted SIX of them! They had little satchels! I'm naming the big one Sir Fluffington." },
    { who: 'Grandma Maple', port: 'port_maple', line: "Man the watchtowers, love. And remember — we shoo, we never hurt. They're hungry, not wicked." },
  ],
  2: [
    { who: 'Mayor Fennelworth', port: 'port_mayor', line: 'Raccoons! With ROPE LADDERS! This is a coordinated operation! Someone is ORGANIZING them!' },
    { who: 'Pip', port: 'port_pip', line: 'They only steal the snacks with honey in them. I wrote it in my scrapbook. This is a clue.' },
  ],
  4: [
    { who: 'Old Meg', port: 'port_meg', line: 'Badgers in mud coats now. Sensible armor, mud. Pies wash it right off, mind you.' },
    { who: 'Old Meg', port: 'port_meg', line: "Something big is stirring under the Peaks. Something... peckish. Don't say I didn't warn you." },
  ],
  6: [
    { who: 'Pip', port: 'port_pip', line: 'Found another crumb trail! It leads north, toward the mountains. And I found this: a hand-drawn map of our pantry. In crayon.' },
    { who: 'Mayor Fennelworth', port: 'port_mayor', line: 'CRAYON?! Who is their general?! A CHILD?!' },
    { who: 'Old Meg', port: 'port_meg', line: 'Not a child. Something old, and large, and — if I read the crumbs right — terribly lonely.' },
  ],
  9: [
    { who: 'Old Meg', port: 'port_meg', line: "He's coming himself this time. Old Tusker, the boar granddad of the meadow. The critters' battering ram." },
    { who: 'Grandma Maple', port: 'port_maple', line: "Then we'll give him a warm welcome. A VERY warm welcome. Preheat the pie-a-pults, dears." },
    { who: 'Old Tusker', port: 'port_tusker', line: '*distant, polite oinking*' },
  ],
  win9: [
    { who: 'Old Tusker', port: 'port_tusker', line: '*holds up a tiny, crumpled sign that reads: "invitation?"*' },
    { who: 'Grandma Maple', port: 'port_maple', line: "Oh, you great soft thing. You could have just KNOCKED. Come along — the honeycakes are still warm." },
    { who: 'Pip', port: 'port_pip', line: 'BEST. DAY. EVER. ...wait. If Tusker was just the messenger, who drew the crayon map? (To be continued in the Whisperwood...)' },
  ],
};

/* Ability definitions */
const ABILITIES = {
  hay:   { name: 'Rolling Haybale', cooldown: 45, dmg: 35, knockback: 45, rollDist: 330, rollSpeed: 240 },
  snack: { name: 'Snack Toss', cooldown: 30, radius: 75, stopTime: 3 },
};
