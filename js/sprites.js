/* Bramblewick — procedural pixel art. Sprites are tiny character maps rendered
   to offscreen canvases at load. No image assets. '.' = transparent.

   NOTE: these are PLACEHOLDERS. Final assets will be generated with the
   PixelLab MCP server and should replace the DEFS below one-for-one
   (same names, bottom-center anchor, ~3x scale). */
const Sprites = (() => {

  const DEFS = {
    // ---------------- critters (face right by default) ----------------
    bunny: {
      scale: 3,
      pal: { e: '#f2e3c9', d: '#d9c5a4', k: '#3a2c2c', p: '#e79aa0' },
      rows: [
        '.e......e.',
        '.ee....ee.',
        '.ed....ed.',
        '..eeeeee..',
        '.ee.ee.ke.',
        '.eeeeeepe.',
        '..eeeeee..',
        '.eeeeeeee.',
        '.eeeeeeee.',
        '..dd..dd..',
      ],
    },
    boar: {
      scale: 3,
      pal: { b: '#8a5a37', d: '#6b4226', k: '#2e1d12', w: '#f5efdd', p: '#caa383' },
      rows: [
        '....ddddd....',
        '..ddbbbbbdd..',
        '.dbbbbbbbbd..',
        '..bbbbbbkbb..',
        '..bbbbbbbbbw.',
        '..bbbbbbppp..',
        '..bbbbbbppw..',
        '..bb..bb.bb..',
      ],
    },
    raccoon: {
      scale: 3,
      pal: { g: '#a89f94', d: '#847b70', m: '#3b3430', k: '#f5efdd', n: '#2e2a26', s: '#a9743f' },
      rows: [
        '.g.......g.',
        '.gg.....gg.',
        '..ggggggg..',
        '.gmmgggmmg.',
        '.gmkgggkmg.',
        '..ggggggg..',
        '..gggnggg..',
        '.ggggggggs.',
        '.gggggggss.',
        '..dd...dd..',
      ],
    },
    gremlin: {
      scale: 3,
      pal: { G: '#7fae5b', d: '#5f8a46', k: '#2e1d12', m: '#4c3a2a' },
      rows: [
        '.G.....G.',
        'GG.....GG',
        '.GGGGGGG.',
        '.GkGGGkG.',
        '.GGGGGGG.',
        '.GGmmmGG.',
        '..GGGGG..',
        '.GGGGGGG.',
        '..d...d..',
      ],
    },
    badger: {
      scale: 3,
      pal: { g: '#8d8578', w: '#f0e8d8', k: '#33302a', u: '#7a5a35' },
      rows: [
        '...ggggggggg',
        '..ggguuggggg',
        '.gggguuggwww',
        '.ggggggggkwk',
        '.gguuggggwww',
        '..gggggugwww',
        '..ggguugggg.',
        '..gg..gg.gg.',
      ],
    },
    tusker: {
      scale: 4,
      pal: { b: '#7d4f2e', d: '#5c3a20', k: '#2e1d12', w: '#f5efdd', p: '#caa383', L: '#5f8a46' },
      rows: [
        '......dddddddd......',
        '....ddLLdddddLdd....',
        '...ddbbbbbbbbbbdd...',
        '..dbbbbbbbbbbbbbd...',
        '.dbbbbbbbbbbkbbbb...',
        '.bbbbbbbbbbbbbbbbw..',
        '.bbbbbbbbbbbbbbbww..',
        '.bbbbbbbbbbbppppw...',
        '.dbbbbbbbbbbppppw...',
        '..bbbbbbbbbbbppp....',
        '..dbbbbbbbbbbbb.....',
        '..bbb..bbb..bbb.....',
        '..dd....dd...dd.....',
      ],
    },
    goose: {
      scale: 3,
      pal: { w: '#f5efdd', d: '#d8cfba', k: '#2e2a26', o: '#e08a2e' },
      rows: [
        '......wkw.',
        '......wwoo',
        '......ww..',
        '.....www..',
        '.wwwwwww..',
        'wwwwwwwww.',
        '.wwwwwwd..',
        '..wwwwd...',
        '...o..o...',
      ],
    },

    // ---------------- towers (anchored at bottom-center) ----------------
    tower_watch: {
      scale: 3,
      pal: { r: '#b5533c', R: '#8e3f2e', w: '#9a6b3f', d: '#6e4a2a', s: '#e8c39a', f: '#e8a33d' },
      rows: [
        '......f.....',
        '.....ff.....',
        '.....rr.....',
        '....rrrr....',
        '...rrRRrr...',
        '..rrrrrrrr..',
        '...dwwwwd...',
        '...w.ss.w...',
        '...dwwwwd...',
        '....wddw....',
        '....wwww....',
        '....wddw....',
        '...wwwwww...',
        '...wddddw...',
        '..wwwwwwww..',
      ],
    },
    tower_pie: {
      scale: 3,
      pal: { w: '#9a6b3f', d: '#6e4a2a', k: '#4c3a2a', c: '#d9a24a', f: '#b0432f' },
      rows: [
        '.........ccc..',
        '........cfffc.',
        '.........ccc..',
        '.......dd.....',
        '......dd......',
        '.....dd.......',
        '..w.dd........',
        '..wddw....w...',
        '..wwwwwwwww...',
        '..dwwwwwwwd...',
        '..kk.....kk...',
        '.kkkk...kkkk..',
      ],
    },
    tower_bard: {
      scale: 3,
      pal: { r: '#b5533c', w: '#f0e0c0', p: '#9a6b3f', d: '#6e4a2a', b: '#5b7ea3', s: '#e8c39a', l: '#c98d4b' },
      rows: [
        '....rwrwrw....',
        '...rwrwrwrw...',
        '..rwrwrwrwrw..',
        '..p........p..',
        '..p...s....p..',
        '..p..sbs.l.p..',
        '..p..bbb.l.p..',
        '..p..b.b...p..',
        '..dpppppppppd.',
        '..dddddddddd..',
      ],
    },
    tower_goose: {
      scale: 3,
      pal: { p: '#9a6b3f', d: '#6e4a2a', h: '#d9b45e', w: '#f5efdd', o: '#e08a2e', k: '#2e2a26' },
      rows: [
        'p..p..p..p..p.',
        'pppppppppppppp',
        'p..p..p..p..p.',
        'p..p.wk..p..p.',  // wk drawn as w below
        'pppppwwoppppp.',
        'p.hhhwwwhh..p.',
        'p.hhhhhhhhh.p.',
        'pppppppppppppp',
        'd..d..d..d..d.',
      ],
    },

    /* ---- tier 2 / tier 3 branch variants (placeholders, like everything above).
       Naming: tower_X2 = tier 2 (reinforced), tower_X3a / tower_X3b = the two
       tier-3 specializations, in TOWERS[x].branches order. drawTower falls back
       to the base sprite for any name missing here. ---- */
    tower_watch2: { // reinforced: taller body, second flag pennant
      scale: 3,
      pal: { r: '#b5533c', R: '#8e3f2e', w: '#9a6b3f', d: '#6e4a2a', s: '#e8c39a', f: '#e8a33d' },
      rows: [
        '......f.....',
        '.....fff....',
        '.....rr.....',
        '....rrrr....',
        '...rrRRrr...',
        '..rrrrrrrr..',
        '...dwwwwd...',
        '...w.ss.w...',
        '...dwwwwd...',
        '....wddw....',
        '....wwww....',
        '....wddw....',
        '....wwww....',
        '....wddw....',
        '...wwwwww...',
        '...wddddw...',
        '..wwwwwwww..',
      ],
    },
    tower_watch3a: { // Sniper Nest: tallest silhouette, long spyglass with glint
      scale: 3,
      pal: { r: '#b5533c', R: '#8e3f2e', w: '#9a6b3f', d: '#6e4a2a', s: '#e8c39a', f: '#e8a33d', b: '#7a5a35', G: '#ffffff' },
      rows: [
        '......f.....',
        '.....ff.....',
        '.....rr.....',
        '....rrrr....',
        '...rrRRrr...',
        '..rrrrrrrr..',
        '...dwwwwd...',
        '...w.ss.wbbG',
        '...dwwwwd...',
        '....wddw....',
        '....wwww....',
        '....wddw....',
        '....wwww....',
        '....wddw....',
        '....wwww....',
        '....wddw....',
        '...wwwwww...',
        '...wddddw...',
        '..wwwwwwww..',
      ],
    },
    tower_watch3b: { // Rapid Slinger: twin sling platforms, wide silhouette
      scale: 3,
      pal: { r: '#b5533c', R: '#8e3f2e', w: '#9a6b3f', d: '#6e4a2a', s: '#e8c39a', f: '#e8a33d' },
      rows: [
        '..f......f..',
        '..ff....ff..',
        '..rr....rr..',
        '.rrrr..rrrr.',
        '.rRRr..rRRr.',
        '.dwwd..dwwd.',
        '.w.sw..ws.w.',
        '.dwwwwwwwwd.',
        '....wddw....',
        '....wwww....',
        '....wddw....',
        '...wwwwww...',
        '...wddddw...',
        '..wwwwwwww..',
      ],
    },
    tower_pie2: { // reinforced: banner pole, bigger double-crust pie
      scale: 3,
      pal: { w: '#9a6b3f', d: '#6e4a2a', k: '#4c3a2a', c: '#d9a24a', f: '#b0432f', F: '#e8a33d' },
      rows: [
        '.F.......ccc..',
        '.FF.....cfffc.',
        '.F......cfffc.',
        '.d.......ccc..',
        '.d.....dd.....',
        '.d....dd......',
        '..w..dd.......',
        '..wddw....w...',
        '..wwwwwwwww...',
        '..dwwwwwwwd...',
        '..kk.....kk...',
        '.kkkk...kkkk..',
      ],
    },
    tower_pie3a: { // Jam Bomb: berry-red cauldron pot loaded in the basket
      scale: 3,
      pal: { w: '#9a6b3f', d: '#6e4a2a', k: '#4c3a2a', j: '#c23b57', J: '#8e2440' },
      rows: [
        '......jjj.....',
        '.....jjjjj....',
        '....JjjjjjJ...',
        '....JJJJJJJ...',
        '.......dd.....',
        '......dd......',
        '..w..dd.......',
        '..wddw....w...',
        '..wwwwwwwww...',
        '..dwwwwwwwd...',
        '..kk.....kk...',
        '.kkkk...kkkk..',
      ],
    },
    tower_pie3b: { // Wedding Cake: tiered white cake with pink trim, topper
      scale: 3,
      pal: { w: '#9a6b3f', d: '#6e4a2a', k: '#4c3a2a', W: '#f5efdd', p: '#e79aa0' },
      rows: [
        '......p.......',
        '.....WWW......',
        '....WpWpW.....',
        '...WWWWWWW....',
        '..WpWpWpWpW...',
        '..WWWWWWWWW...',
        '......dd......',
        '..w..dd.......',
        '..wddw....w...',
        '..wwwwwwwww...',
        '..dwwwwwwwd...',
        '..kk.....kk...',
        '.kkkk...kkkk..',
      ],
    },
    tower_bard2: { // reinforced: flag atop the canopy, extra bunting row
      scale: 3,
      pal: { r: '#b5533c', w: '#f0e0c0', p: '#9a6b3f', d: '#6e4a2a', b: '#5b7ea3', s: '#e8c39a', l: '#c98d4b', f: '#e8a33d' },
      rows: [
        '......f.......',
        '......f.......',
        '....rwrwrw....',
        '...rwrwrwrw...',
        '..rwrwrwrwrw..',
        '..p........p..',
        '..p...s....p..',
        '..p..sbs.l.p..',
        '..p..bbb.l.p..',
        '..p..b.b...p..',
        '..dpppppppppd.',
        '..dddddddddd..',
      ],
    },
    tower_bard3a: { // Rousing Anthem: brass banner stage, trumpet raised
      scale: 3,
      pal: { r: '#b5533c', p: '#9a6b3f', d: '#6e4a2a', b: '#5b7ea3', s: '#e8c39a', B: '#d9a24a' },
      rows: [
        '....BBBBBB....',
        '...BrBrBrBB...',
        '..BBBBBBBBBB..',
        '..p...B....p..',
        '..p...s..B.p..',
        '..p..sbs.B.p..',
        '..p..bbb...p..',
        '..p..b.b...p..',
        '..dpppppppppd.',
        '..dddddddddd..',
      ],
    },
    tower_bard3b: { // Deep Lullaby: deep-blue starred canopy
      scale: 3,
      pal: { n: '#3a4d7a', S: '#f4c467', p: '#9a6b3f', d: '#6e4a2a', b: '#5b7ea3', s: '#e8c39a' },
      rows: [
        '....nnnnnn....',
        '...nSnnnSnn...',
        '..nnnnSnnnnn..',
        '..p........p..',
        '..p...s....p..',
        '..p..sbs...p..',
        '..p..bbb.S.p..',
        '..p..b.b...p..',
        '..dpppppppppd.',
        '..dddddddddd..',
      ],
    },
    tower_goose2: { // reinforced: pennant over the pen
      scale: 3,
      pal: { p: '#9a6b3f', d: '#6e4a2a', h: '#d9b45e', w: '#f5efdd', o: '#e08a2e', k: '#2e2a26', f: '#e8a33d' },
      rows: [
        'f.............',
        'ff............',
        'p..p..p..p..p.',
        'pppppppppppppp',
        'p..p..p..p..p.',
        'p..p.wk..p..p.',
        'pppppwwoppppp.',
        'p.hhhwwwhh..p.',
        'p.hhhhhhhhh.p.',
        'pppppppppppppp',
        'd..d..d..d..d.',
      ],
    },
    tower_goose3a: { // Royal Swan: one big white swan wearing a little crown
      scale: 3,
      pal: { p: '#9a6b3f', d: '#6e4a2a', h: '#d9b45e', w: '#f5efdd', o: '#e08a2e', k: '#2e2a26', c: '#f4c467' },
      rows: [
        '......c.......',
        '.....ckc......',
        'p....wk.....p.',
        'pppppwwoppppp.',
        'p...wwww....p.',
        'p..wwwwww...p.',
        'p.wwwwwwww..p.',
        'p.hwwwwwwh..p.',
        'p.hhhhhhhh..p.',
        'pppppppppppppp',
        'd..d..d..d..d.',
      ],
    },
    tower_goose3b: { // Goose Flock: a very crowded pen of honkers
      scale: 3,
      pal: { p: '#9a6b3f', d: '#6e4a2a', h: '#d9b45e', w: '#f5efdd', o: '#e08a2e', k: '#2e2a26' },
      rows: [
        'p..p..p..p..p.',
        'pppppppppppppp',
        'p.wk.wk..wk.p.',
        'p.wwowwo.wwop.',
        'pwwwwwwwwwwwp.',
        'p.wk.www.wk.p.',
        'p.wwowwwwwwop.',
        'p.hhhhhhhhh.p.',
        'pppppppppppppp',
        'd..d..d..d..d.',
      ],
    },

    // ---------------- projectiles & bits ----------------
    acorn: { scale: 3, pal: { b: '#8a5a37', d: '#5c3a20' }, rows: ['dd.', 'bbb', '.b.'] },
    pieproj: {
      scale: 3,
      pal: { c: '#d9a24a', f: '#b0432f', w: '#f5efdd' },
      rows: ['.cccc.', 'cffffc', 'cfwffc', '.cccc.'],
    },
    haybale: {
      scale: 3,
      pal: { h: '#d9b45e', d: '#b48f3e' },
      rows: ['.hhhh.', 'hdhhdh', 'hhddhh', 'hdhhdh', '.hhhh.'],
    },
    pretzel: {
      scale: 3,
      pal: { b: '#a9743f', w: '#f5efdd' },
      rows: ['.b..b.', 'bbwbbb', 'b.bb.b', 'bbwwbb', '.b..b.'],
    },

    // ---------------- scenery ----------------
    tree: {
      scale: 3,
      pal: { L: '#5f8a46', l: '#79a659', t: '#6e4a2a' },
      rows: [
        '....LLLL....',
        '..LLllLLLL..',
        '.LLllLLLLLL.',
        '.LLLLLLlLLL.',
        '..LLLLLLLL..',
        '...LLLLLL...',
        '.....tt.....',
        '.....tt.....',
        '....tttt....',
      ],
    },
    pantry: {
      scale: 3,
      pal: { r: '#b5533c', R: '#8e3f2e', w: '#e8d5ae', d: '#6e4a2a', g: '#e8a33d', k: '#4c3a2a' },
      rows: [
        '......rr......',
        '....rrRRrr....',
        '..rrrrrrrrrr..',
        '.rrRRrrrrRRrr.',
        '.wwwwwwwwwwww.',
        '.wdwwgggwwwdw.',
        '.wdwwgggwwwdw.',
        '.wwwwdddwwwww.',
        '.wwwwdkdwwwww.',
        '.wwwwdddwwwww.',
      ],
    },
    signpost: {
      scale: 3,
      pal: { w: '#9a6b3f', d: '#6e4a2a' },
      rows: ['wwwwww', 'wddddw', 'wwwwww', '..dd..', '..dd..', '..dd..'],
    },

    // ---------------- portraits ----------------
    port_maple: {
      scale: 6,
      pal: { h: '#cfc4b2', s: '#e8c39a', k: '#4c3a2a', g: '#8fae6b', w: '#f5efdd', p: '#c9899a' },
      rows: [
        '...hhhh...',
        '..hhhhhh..',
        '.hh.ss.hh.',
        '.h.ssss.h.',
        '..skskss..',
        '..ssssss..',
        '..spssps..',
        '...ssss...',
        '..gggggg..',
        '.gggwwggg.',
      ],
    },
    port_pip: {
      scale: 6,
      pal: { h: '#d9b45e', s: '#e8c39a', k: '#4c3a2a', b: '#5b7ea3', r: '#a56a3a' },
      rows: [
        '..hhhhhh..',
        '.hhhhhhhh.',
        'hhhhhhhhhh',
        '..rssssr..',
        '..skssks..',
        '..ssssss..',
        '..s.kk.s..',
        '...ssss...',
        '..bbbbbb..',
        '.bbbbbbbb.',
      ],
    },
    port_mayor: {
      scale: 6,
      pal: { s: '#e8c39a', k: '#4c3a2a', r: '#a3403a', g: '#e8a33d', h: '#b0a698' },
      rows: [
        '...hhhh...',
        '..h.ss.h..',
        '..ssssss..',
        '..skssks..',
        '..ssssss..',
        '..s.kk.s..',
        '...ssss...',
        '..rrrrrr..',
        '.rrgggg.r.',
        '.rrrrrrrr.',
      ],
    },
    port_meg: {
      scale: 6,
      pal: { p: '#5a4769', d: '#3a2c46', s: '#dfc19a', k: '#4c3a2a', g: '#8fae6b', h: '#9b9b9b' },
      rows: [
        '....pp....',
        '...pppp...',
        '..pppppp..',
        '.pppppppp.',
        'pppppppppp',
        '..h.ss.h..',
        '..skssks..',
        '..ssssss..',
        '...ssss...',
        '..gggggg..',
      ],
    },
    port_tusker: {
      scale: 6,
      pal: { b: '#7d4f2e', d: '#5c3a20', k: '#2e1d12', w: '#f5efdd', p: '#caa383', L: '#5f8a46' },
      rows: [
        '..dLddLd..',
        '.dbbbbbbd.',
        'dbbbbbbbbd',
        'bbkbbbbkbb',
        'bbbbbbbbbb',
        'bbbppppbbb',
        'wbbppppbbw',
        'wbbbppbbbw',
        '.bbbbbbbb.',
        '..dbbbbd..',
      ],
    },
  };

  const cache = {};
  const cacheWhite = {};

  function render(name, white) {
    const def = DEFS[name];
    if (!def) return null;
    const s = def.scale;
    const h = def.rows.length;
    const w = Math.max(...def.rows.map(r => r.length));
    const c = document.createElement('canvas');
    c.width = w * s; c.height = h * s;
    const ctx = c.getContext('2d');
    for (let y = 0; y < h; y++) {
      const row = def.rows[y];
      for (let x = 0; x < row.length; x++) {
        const col = def.pal[row[x]];
        if (col) { ctx.fillStyle = white ? '#ffffff' : col; ctx.fillRect(x * s, y * s, s, s); }
      }
    }
    return c;
  }

  function get(name) {
    if (!cache[name]) cache[name] = render(name, false);
    return cache[name];
  }

  /* White silhouette variant, used for the hit-flash effect. */
  function getWhite(name) {
    if (!cacheWhite[name]) cacheWhite[name] = render(name, true);
    return cacheWhite[name];
  }

  /* Draw sprite with bottom-center anchor at (x, y). flip mirrors horizontally.
     white (optional) draws the pre-rendered white-flash silhouette instead. */
  function draw(ctx, name, x, y, flip, white) {
    const img = white ? getWhite(name) : get(name);
    if (!img) return;
    ctx.save();
    if (flip) {
      ctx.translate(x, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -img.width / 2, -img.height);
    } else {
      ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height));
    }
    ctx.restore();
  }

  /* Render a portrait onto a fixed-size canvas (dialogue box). */
  function portrait(name, canvas) {
    const img = get(name);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (img) ctx.drawImage(img, (canvas.width - img.width) / 2 + 4, (canvas.height - img.height) / 2 + 4, img.width, img.height);
  }

  return { get, draw, portrait };
})();
