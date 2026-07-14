# 🎨 Bramblewick — PixelLab Asset Production Plan

Ready-to-paste prompts for generating all game art via the **PixelLab MCP server**.
Every asset ID matches a sprite name in `js/sprites.js` (or a new slot for screens/village), so generated art can be swapped in one-for-one.

---

## Global style guide (prepend to every prompt)

> **Style prefix:**
> "Cozy medieval storybook pixel art, warm golden-hour palette (honey #e8a33d, cream #f2e3c9, terracotta #d07a53, sage green #8fae6b, wood brown #9a6b3f), soft rounded shapes, thick readable silhouettes, gentle 1px darker outline, no anti-aliasing, transparent background, charming and kind — never scary or gritty. Stardew Valley warmth meets Kingdom Rush readability."

Technical rules for all sprites:

- **Transparent background** (except screens/tiles), **no anti-aliasing**, limited palette (~12 colors per sprite)
- **Side view facing RIGHT** for all critters/geese — the engine mirrors sprites for leftward movement, so **no 4-direction sets needed** (big credit saver)
- **Bottom-center anchor**: feet/base touch the bottom edge, horizontally centered
- Grid tile size in-game is 40px; sprites are drawn 1:1 (no runtime scaling of PixelLab output needed if generated at the sizes below)

---

## A. Screens & key art

| ID | Size | Prompt (after style prefix) | Gens |
|---|---|---|---|
| `screen_title` | 400×250 (upscale to fit 960×600) | "Title key art: a cozy half-timbered medieval village at golden hour nestled between wildflower meadow and hedge forest, smoke curling from chimneys, a giant friendly badger silhouette peeking shyly over distant blue mountains, warm window lights, space at top for logo text" | ✔ provided (external, `assets/screen_title.png`, 1312×816) — wired up as the `#screen-title` background in `css/style.css` |
| `screen_village_bg` | 480×300 | "Village hub background, top-down-ish ¾ view: a grassy village green with a cobblestone path loop, river with small bridge at the edge, empty building plots marked by charming dirt patches with wooden stakes, big oak tree, warm afternoon light" | 1–3 |
| `village_bakery` | 64×64 | "Cozy bakery building, ¾ view: half-timbered walls, big stone bread oven chimney with smoke, pie cooling on the windowsill, hanging wooden pretzel sign" | 1–2 |
| `village_tavern` | 64×64 | "Cozy tavern building, ¾ view: warm glowing windows, lute sign above door, barrel by the entrance, ivy on the walls" | 1–2 |
| `village_goosepen` | 64×48 | "Wooden goose pen, ¾ view: low fence, small coop with straw roof, two white geese, scattered hay and feathers" | 1–2 |
| `village_library` | 64×64 | "Small stone library building, ¾ view: round window, blue door, stack of books by the entrance, owl on the roof ridge" | 1–2 |
| `village_duckpond` | 64×48 | "Small duck pond: soft blue water, lily pads, two yellow ducklings, reeds and smooth stones at the edge" | 1–2 |
| `village_flowers` | 48×32 | "Flower beds: two small wooden planter boxes overflowing with poppies, daisies and marigolds" | 1 |
| `village_maypole` | 48×80 | "Festival maypole with ribbons in warm colors, small bunting flags, flower wreath at the top" | 1 |
| `village_plot` | 64×48 | "Empty building plot: tidy dirt patch with a wooden 'coming soon' stake sign and a few planks stacked" | 1 |
| `villager_npc` ×3 | 24×32 each, 2-frame idle | "Villager: (a) grandmother in sage apron with tray of honeycakes, (b) kid with straw hat and scrapbook, (c) mayor in red coat with feathered hat — gentle idle bob" | 3–6 |

## B. Critters (animated)

All: side view facing right, **4-frame walk cycle** + **1 'dizzy/shooed' frame** (stars over head, crossed eyes — never injured).

| ID | Size | Prompt (after style prefix) | Gens |
|---|---|---|---|
| `bunny` | 32×32 | "Chubby cream-colored bunny with a tiny brown satchel, long ears, hopping walk cycle, mischievous but adorable" | 2–3 |
| `boar` | 40×32 | "Round brown boar with tiny white tusks and bristly darker mane, determined trot, slightly grumpy but huggable" | 2–3 |
| `raccoon` | 36×36 | "Sneaky raccoon bandit with dark eye-mask, striped tail, small rope coil on its back and a burlap loot satchel, tip-toe walk" | 2–3 |
| `gremlin` | 28×36 | "Small green gremlin scamp with big pointy ears, cheeky grin, patched shorts, zigzag skipping run" | 2–3 |
| `badger` | 40×32 | "Badger with white face stripes wearing a crude coat of dried mud armor (visible cracked mud plates), waddling march" — plus 1 extra frame: mud armor splashing off | 2–4 |
| `goose` | 32×32 | "Proud white guard goose with orange beak, chest puffed out; walk cycle + 1 honking/pecking attack frame with wings raised" | 2–3 |
| `tusker` (boss) | 80×64 | "Huge elderly boar king with grand curved tusks, grey muzzle, leaf-crown, kind sleepy eyes, slow heavy walk cycle; + 1 napping frame curled up with 'Z' bubble; + 1 bashful frame holding a tiny paper sign" | 3–5 |

## C. Towers

Static, ¾ front view, bottom-center anchor. **3 tier variants each** — tier 2/3 add visible embellishments to the same silhouette (generate tier 1, then edit/iterate for tiers 2–3).

| ID | Size | Prompt (after style prefix) | Gens |
|---|---|---|---|
| `tower_watch` 1–3 | 48×72 | "Wooden watchtower with red shingle roof and small flag; two scout kids with slings visible on the platform. Tier 2: taller with rope reinforcements and lantern. Tier 3: stone base, brass spyglass, banner" | 3–5 |
| `tower_pie` 1–3 | 56×56 | "Small wooden catapult loaded with a steaming berry pie, flour sacks beside it, baker's apprentice cranking the winch. Tier 2: double basket, bigger pie. Tier 3: reinforced oak frame, oven cart attached with chimney smoke" | 3–5 |
| `tower_bard` 1–3 | 56×64 | "Tiny bandstand stage with red-and-cream striped canopy, a bard in blue playing a lute, music notes floating. Tier 2: added drum and bunting. Tier 3: gilded canopy, second musician with flute" | 3–5 |
| `tower_goose` 1–3 | 56×48 | "Wooden goose pen beside a road: low fence, straw, water trough, one alert goose standing guard. Tier 2: two geese and a small coop. Tier 3: three geese, one wearing a tiny knight helmet, heraldic goose banner" | 3–5 |

### C2. Tier / specialization variants (names match `js/sprites.js` one-for-one)

Each is an edit of its base tower — same size, same bottom-center anchor. Tier 2 = visibly reinforced; 3a/3b = the two tier-3 specializations, with clearly distinct silhouettes.

| ID | One-line description |
|---|---|
| `tower_watch2` | Watchtower tier 2: taller timber body, rope reinforcements, second flag pennant |
| `tower_watch3a` | Sniper Nest: tallest tower on the map, long brass spyglass with a bright lens glint |
| `tower_watch3b` | Rapid Slinger: twin sling platforms side by side, acorn pouches everywhere |
| `tower_pie2` | Pie-a-Pult tier 2: banner pole, reinforced frame, bigger double-crust pie loaded |
| `tower_pie3a` | Jam Bomb: berry-red cauldron of bubbling jam in the basket, drips down the frame |
| `tower_pie3b` | Wedding Cake: enormous tiered white cake with pink trim and a topper, ready to launch |
| `tower_bard2` | Bandstand tier 2: flag atop the canopy, extra bunting row |
| `tower_bard3a` | Rousing Anthem: gilded brass banner stage, trumpet raised high |
| `tower_bard3b` | Deep Lullaby: deep-blue night canopy dotted with golden stars |
| `tower_goose2` | Goose pen tier 2: pennant flying over the pen |
| `tower_goose3a` | Royal Swan: one large white swan wearing a tiny golden crown, very dignified |
| `tower_goose3b` | Goose Flock: pen crowded wall-to-wall with honking geese |

## D. Projectiles & effects

| ID | Size | Prompt | Gens |
|---|---|---|---|
| `acorn` | 12×12 | "Single acorn, spinning-friendly round silhouette" | 1 |
| `pieproj` | 18×14 | "Berry pie seen slightly from above, golden crust, red filling" | 1 |
| `fx_splat` | 32×24 | "Soft berry-pie splat puddle, 3 fade stages" | 1–2 |
| `haybale` | 28×28 | "Round hay bale, 4-frame rolling animation" | 1–2 |
| `pretzel` | 16×16 | "Golden pretzel with salt crystals" | 1 |
| `fx_dizzy` | 24×16 | "Three little spinning stars arc (shoo effect), 2 frames" | 1 |
| `fx_zzz` | 16×24 | "Floating 'Z z z' sleep symbols, 2 frames" | 1 |

## E. Scenery & tiles

| ID | Size | Prompt | Gens |
|---|---|---|---|
| `tiles_grass` | 40×40 ×4 variants | "Meadow grass tile set: lush warm green with subtle blade texture, variants with tiny daisies / clover / pebbles; seamless" | 1–3 |
| `tiles_path` | 40×40 set (straight, corner, edges) | "Packed dirt road tile set with soft grassy edges and occasional cart-wheel ruts; seamless with grass tiles" | 2–4 |
| `tree` | 48×64 | "Round friendly oak tree, dense sage-green canopy with light dapples, sturdy trunk" | 1–2 |
| `flowers` ×3 | 16×16 | "Wildflower clumps: poppies / daisies / marigolds" | 1 |
| `pantry` | 72×64 | "The Great Pantry: cozy stone-and-timber storehouse with red roof, round golden door, pretzel sign, honeycake crates stacked outside, warm glow from window" | 1–3 |
| `signpost` | 24×36 | "Weathered wooden signpost with two direction boards" | 1 |

## F. Dialogue portraits

Bust portraits, 64×64, facing slightly left, warm background circle.

| ID | Prompt | Gens |
|---|---|---|
| `port_maple` | "Grandma Maple: rosy-cheeked grandmother, grey bun, round glasses, sage-green apron dusted with flour, warm knowing smile" | 1–2 |
| `port_pip` | "Pip: freckled shepherd kid with oversized straw hat, gap-tooth grin, holding a scrapbook and pencil" | 1–2 |
| `port_mayor` | "Mayor Fennelworth: plump anxious mayor, balding with side tufts, red coat with gold chain, sweating slightly, holding a tiny bell" | 1–2 |
| `port_meg` | "Old Meg: deadpan hedge-witch, purple pointed hat with herbs tucked in the band, sharp kind eyes, hedgehog on her shoulder" | 1–2 |
| `port_tusker` | "Old Tusker portrait: enormous gentle boar face with grand tusks and leaf-crown, shy hopeful eyes" | 1–2 |
| `port_mortimer` *(future)* | "Mortimer: cheerful mole peddler with tiny spectacles, patched travel coat, cart-strap over shoulder" | 1–2 |

## G. UI icons (optional — emoji work fine for the MVP)

Coin, snack pretzel, supplies crate, blueprint scroll, star — 16×16 each. ~5 gens total.

---

## 💰 Credit estimate — ✅ verified against the live MCP server (2026-07-13)

Connected to `https://api.pixellab.ai/mcp` and read the real per-tool metering. PixelLab bills in **generations** (subscription pool), with USD credits as pay-as-you-go fallback.

**Verified per-tool costs:**

| Tool (the cheap path) | Cost |
|---|---|
| `create_character` (standard mode) | **1 gen** (v3 mode: 2–9; pro mode: 20–40) |
| `animate_character` (template or v3 mode) | **1 gen per direction** (we only need 1 direction!) |
| `create_map_object` (static sprites, ≤400×400) | ~1 gen |
| Tilesets (`create_topdown_tileset`) | low single digits |
| ⚠️ `create_1_direction_object` / `create_8_direction_object` / `create_ui_asset` | **20–40 gens each — avoid** |
| ⚠️ `animate_character`/`animate_object` pro mode | **20–40 gens per direction — avoid** |

Sticking to the cheap path (standard characters, v3/template single-direction animations, `create_map_object` for all statics):

| Category | Generations (incl. retries/iterations) |
|---|---|
| A. Screens & village | 14–28 |
| B. Critters (7 animated: 1 create + 1 walk anim + 1 dizzy each) | 21–35 |
| C. Towers (4 × 3 tiers, static `create_map_object`) | 12–20 |
| D. Projectiles & effects | 7–10 |
| E. Scenery & tiles | 7–14 |
| F. Portraits (6) | 6–12 |
| G. UI icons | 0–5 |
| **Total** | **~67–124 generations** |

**Account status (checked via `get_balance`):** trial exhausted — $0.00 credits, 0 of 40 trial generations remaining (41 used). Nothing can be generated until the account is topped up.

**What it costs in money:** Tier 1 "Pixel Apprentice" (~$12/mo, confirmed by Marc) includes **2,000 images/month** — the full asset set (~67–124 generations) uses well under 10% of that quota, so budget isn't a real constraint once subscribed; even accidentally hitting a 20–40-gen pro-mode call a few times wouldn't put a dent in it. The one real caveat: Tier 1 caps image size at **320×320px**, and `screen_title` (400×250, fine) / `screen_village_bg` (480×300, exceeds it) — generate the village background in two halves and stitch, or size it down to fit.

Priority order if you want to see results fastest, not because of budget pressure: **B critters → C towers → E pantry/tiles → A village → F portraits → the rest**.

### Retry discipline (keeps the budget honest)

- Lock the style with the **first bunny**: iterate until it's perfect, then reference it ("same style as...") in every later prompt — consistency beats regeneration.
- Accept 90%-good sprites; tiny fixes are faster by hand than by reroll.
- Generate tier 2/3 towers as **edits of tier 1**, not fresh generations.
