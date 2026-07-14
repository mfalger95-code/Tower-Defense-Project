# 🏰 Bramblewick — A Cozy Medieval Tower Defense Game

> *Working title: **Bramblewick** (alternatives: Hearth & Hedge, The Pantry Wars, Snugglekeep)*

---

## 1. Elevator Pitch

**Bramblewick** is a cozy medieval tower defense game where you protect a storybook village's pantry from waves of adorable, mischievous critters — hungry bunnies, raccoon bandits, and gremlin scamps who want your pies, not your life. Nothing ever dies: critters get bonked, tickled, and shooed away in puffs of dizzy stars. Between levels, you rebuild and decorate your village, research tower upgrades in the library, and haggle with a traveling mole peddler over lucky charms — a warm, huggable world wrapped around deep, "one more level" tower defense strategy.

**Genre:** Tower Defense (level-based campaign) · **Platform:** Web browser (HTML5) · **Art:** Cozy pixel art · **Tone:** Warm fairy tale with gentle humor

---

## 2. Vision & Tone Pillars — The Cozy Contract

The game **always** is:

1. **Kind.** No death, no blood, no fear. Enemies are hungry neighbors, not monsters. Losing is met with tea and encouragement, never punishment.
2. **Warm.** Golden-hour lighting, crackling hearths, bread smells you can almost taste. Every screen should feel like a place you'd want to live.
3. **Deep where it counts.** Cozy on the surface, genuinely strategic underneath. Tower synergies, path manipulation, and build variety reward mastery — but only optional content demands it.
4. **Generous.** Every level ends with rewards. Progress is never lost, never gated behind grinding.

The game **never** is:

- Grim, gory, or scary (even bosses are funny and lovable)
- Punishing (no permanent failure, no losing progress)
- Grindy (replaying levels is a choice for fun/stars, never a requirement)
- Cluttered (readable battlefields, calm UI, no popup noise)

---

## 3. Setting & Story

### The Village

**Bramblewick** is a half-timbered hamlet tucked between a wildflower meadow and an ancient hedge-maze forest, famous across the realm for one thing: **Grandma Maple's Honeycakes**, baked from a secret recipe in the village's Great Pantry.

### The Gentle Mystery

One autumn morning, the woodland critters — who were always friendly — suddenly start raiding the pantry in organized waves. Bunnies with tiny satchels. Raccoons with rope ladders. A badger with a battle plan. *Why now? Who's organizing them?*

Clues drip out through the campaign: mysterious crumb trails, a critter dropping a hand-drawn map, midnight baking smells no one admits to. The final reveal: **the Great Snacklord**, an enormous, lonely, extremely polite badger king living under the Frosted Peaks, smelled the honeycakes years ago and has been too shy to simply *ask* for one. His "army" is a very elaborate, very badly executed plan to get invited to dinner.

**The ending:** Bramblewick throws the Grand Harvest Feast. Every critter you've ever shooed away shows up as a guest. The Snacklord gets his honeycake. The post-game village hub is permanently full of critter friends.

### Recurring Characters (between-level dialogue vignettes, 3–5 lines each)

| Character | Role | Flavor |
|---|---|---|
| **Grandma Maple** | Baker, heart of the village | Sweet but suspiciously good at siege tactics ("We held the bridge in '52, dear.") |
| **Mayor Fennelworth** | Anxious mayor | Overreacts to everything, secretly loves the excitement |
| **Old Meg** | Hedge-witch | Deadpan, knows more about the mystery than she lets on |
| **Pip** | Shepherd kid, your "lieutenant" | Names every enemy critter, keeps a scrapbook (the in-game bestiary) |
| **Mortimer** | Traveling mole peddler | Sells charms from his cart; cheerfully vague about where he gets them |

Story delivery is light: a short illustrated dialogue box before ~half the levels, skippable, never blocking.

---

## 4. Core Gameplay Loop

### Moment-to-moment (in a level)

1. **Scout** the map: paths, build plots, level gimmick.
2. **Place towers** with starting coins (reduced if you bought charms from Mortimer).
3. **Waves roll in** — critters march the path toward the Pantry.
4. **Earn coins** per critter shooed; spend between and during waves on new towers and in-level upgrades (levels 1→3, then a branch choice).
5. **Use abilities** on cooldown (Rolling Haybale, Snack Toss) for emergencies.
6. **Pick a Blessing** at mid-level checkpoints (roguelite mini-draft, see §8).
7. **Victory fanfare** → rewards screen: coins → **Supplies** (village building), **Blueprints** (research), stars, and occasionally an **Heirloom**.

### Session loop (the addictive cadence)

Level (8–12 min) → rewards → *spend something immediately* (place a building, buy a research node) → see the next level's preview and Mortimer's new charm offer → "just one more."

### Player abilities (usable in any level, cooldown-based)

- 🌾 **Rolling Haybale** — roll a haybale down a path segment, bowling critters backward (cozy "meteor").
- 🥨 **Snack Toss** — throw a pretzel to a spot; critters stop to nibble for 3 seconds (crowd control).
- 🐓 **Rooster Reveille** *(unlocked via village Coop)* — all towers attack 50% faster for 5 seconds.

---

## 5. Towers (7 Types)

Every tower is a piece of village life, staffed by visible little villagers. In-level: upgrade 1→2→3, then choose one of **two specializations** at level 4. Persistent research trees (§10) deepen each further.

| # | Tower | Role | How it works | Level-4 specializations |
|---|---|---|---|---|
| 1 | **Watchtower** 🪵 | Single-target, reliable DPS | Scout kids sling acorns and pebbles; long range | **Eagle-Eye Perch** (sniper: huge range, crits) / **Acorn Volley** (rapid multishot) |
| 2 | **Pie-a-Pult** 🥧 | AoE splash | Grandma Maple's apprentices catapult pies; splatted critters waddle off | **Sticky Toffee Pie** (splash slows) / **Ovenstorm** (bigger blast, burns... their pride) |
| 3 | **Beekeeper's Bothy** 🐝 | Swarm / anti-air / DoT | Bees chase and tickle critters; hits flying; reveals sneaky critters | **Royal Swarm** (persistent bee cloud) / **Honeytrap** (drops honey puddles that stick swarms) |
| 4 | **Bard's Bandstand** 🎻 | Slow / support | Lullabies make critters drowsy (move + attack slow aura) | **Slumber Waltz** (chance to briefly nap critters) / **Battle Ballad** (buffs nearby towers instead) |
| 5 | **Hedge-Witch Hut** 🔮 | Anti-shield / burst magic | Old Meg's bubbles pop mud-armor and hex tough critters | **Tadpole Hex** (turns a critter into a slow, harmless tadpole for 4s) / **Bubble Barrage** (chain-pops) |
| 6 | **Windmill Market** 🌬️ | Economy | Generates bonus coins each wave; gentle breeze nudges flyers off course nearby | **Bustling Bazaar** (more coins) / **Gale Sails** (real anti-air knockback) |
| 7 | **Goose Guard Pen** 🪿 | Path blocker (melee) | Deploys three honking geese that block critters on the path (nothing stops a raccoon like an angry goose) | **Knight-Geese** (armored, taunt) / **Flock Fury** (five geese, faster respawn) |

**Design intent:** classic TD role coverage (DPS / AoE / slow / anti-air / anti-armor / economy / blocker) so build diversity is real. Coin costs tuned so a level supports ~6–9 towers — every placement matters.

---

## 6. Enemy Bestiary — The Critters (~12 + 4 bosses)

Pip's scrapbook logs each critter with a doodle and a joke bio. Roles ensure every tower has a job.

| Critter | Region | Role | Quirk |
|---|---|---|---|
| **Nibbling Bunnies** | Meadowlands | Swarm, weak | Come in fluffy stampedes; multiply if they reach a carrot patch on the map |
| **Boar Rowdies** | Meadowlands | Tank | Occasionally charge forward in a burst |
| **Raccoon Bandits** | Meadowlands | Thief | If they reach the Pantry they grab **2** snacks and sprint back out — shoo them before they escape to recover one |
| **Gremlin Scamps** | Whisperwood | Fast, erratic | Zigzag, briefly taunt towers with raspberries |
| **Mud-Coat Badgers** | Whisperwood | Shielded | Mud armor blocks physical hits; magic (Hedge-Witch) or enough splats wash it off |
| **Magpie Filchers** | Whisperwood | Flying | Swoop over ground-only towers; drop shiny coin bonuses when shooed |
| **Hedgehog Rollers** | Whisperwood | Burst-speed | Curl up and roll — untargetable while rolling, dizzy and slow after |
| **Bog Toads** | Mistmarsh | Path-cheater | Hop across water shortcuts, skipping path segments |
| **Snail Knights** | Mistmarsh | Heavy tank | Shell = huge armor; slowest enemy in the game, terrifying anyway |
| **Firefly Lanterns** | Mistmarsh | Flying swarm | Night waves; their glow *helps* you see other critters in fog — dilemma: shoo or keep? |
| **Wooly Yaklings** | Frosted Peaks | Tank / support | Warmth aura speeds up nearby critters |
| **Snowdrift Foxes** | Frosted Peaks | Stealth | Invisible in snow until close; revealed by bees, lanterns, or braziers |

### Bosses (one per region, each a multi-phase puzzle with a comedy beat)

1. **Old Tusker** — a majestic boar granddad; periodically calls bunny stampedes; halfway through, stops for a nap you must not let him finish.
2. **The Prankmaster** — gremlin ringleader; swaps two of your towers' positions, drops whoopee-cushion traps that stun geese.
3. **Dame Escargot** — a colossal snail in full plate; immune while hiding in shell; lure her out with Snack Toss.
4. **The Great Snacklord** — the badger king; three phases, ends not with defeat but with him sheepishly holding up a tiny "invitation?" sign.

### The "Shooed, Never Hurt" Rule

- Critters at zero "resolve" (their HP) get **dizzy stars, a comic yelp, and scamper off-screen** — or parachute away, or get carried off by their friends on a tiny stretcher while munching a stolen crumb.
- Pies splat, bees tickle, hexes turn badgers briefly into indignant tadpoles. All feedback is slapstick, readable, and joyful.
- The bestiary reinforces it: shooed critters are "sent home for a nap," and all of them appear happily at the final feast.

---

## 7. Level & Campaign Structure

**4 regions × 9 levels = 36 levels** (7 standard + 1 special gimmick level + 1 boss level per region).

| Region | Palette / Mood | Signature gimmick | New pressure |
|---|---|---|---|
| **1. The Meadowlands** | Golden fields, poppies, lazy clouds | Gentle onboarding; wandering sheep occasionally block a build plot (shoo them with a click) | Teaches roles: swarm, tank, thief |
| **2. The Whisperwood** | Deep greens, fireflies, dappled light | **Day/night waves** — hang lanterns on limited hooks to reveal night critters and boost nearby towers | Flying + shielded + stealth-lite |
| **3. The Mistmarsh** | Teal fog, willows, glowing mushrooms | **Fog of war** patches + placeable plank bridges that reroute critter paths (path manipulation!) | Path-cheaters, heavy armor |
| **4. The Frosted Peaks** | Blue snow, warm windows, aurora | **Cold**: towers near a lit brazier attack normally; far ones are sleepy (-25% speed). Braziers are limited — placement puzzle | Auras, stealth, the finale |

### Per-level structure

- **Pantry supplies = lives.** The Pantry holds 20 snacks. A leaking critter happily grabs one and leaves. Lose all 20: *"The pantry's bare! Grandma Maple insists you try again after tea."* → instant retry with **+2 starting coins per consecutive attempt** (capped at +6) — the game quietly bends toward you.
- **3 stars per level:**
  - ⭐ Win the level (any snacks left)
  - ⭐ Win with a **full pantry** (no leaks)
  - ⭐ Level-specific quirky challenge (*"Win using no Watchtowers," "Shoo Old Tusker before his nap," "Keep all three geese employed"*)
- **Hard Mode** per level (unlocked by finishing its region): remixed waves, +1 star slot. This is the "spicy optional."
- **Endless Meadow** (unlocked after Region 1 boss): one endless map per region, escalating waves, leaderboard-style personal best, Heirloom drops at milestones.

---

## 8. Roguelite Layer — Charms, Blessings & Heirlooms

Randomness that creates *anticipation*, never *frustration*. All effects are bonuses; the baseline game is fully beatable without them.

### 🛒 Mortimer's Cart (pre-level)

Before each level, Mortimer the mole offers **3 random Charms** from a pool of ~30. Charms last one level and are bought with your **starting coins** — a real tradeoff (economy now vs. power later).

> Examples: *Lucky Horseshoe* (first tower each wave costs -20%) · *Jar of Wasps* (Beekeeper range +30%) · *Grandma's Rolling Pin* (Haybale cooldown halved) · *Suspicious Map* (see all wave compositions upfront)

### ✨ Village Blessings (mid-level)

At 1–2 checkpoints per level (after a set wave), pick **1 of 3 random Blessings** for the rest of the level — a tiny in-level draft that keeps replays fresh.

> Examples: *Tailwind* (all projectiles +15% speed) · *Second Helpings* (+10 coins per wave) · *Goose Rally* (geese respawn instantly this wave)

### 🏺 Heirlooms (permanent relics)

Rare permanent drops from boss levels, Hard Mode, and Endless milestones. Displayed on a shelf in the village Museum; equip **up to 3** in your pre-level loadout.

> Examples: *The First Pie Tin* (Pie-a-Pults start at level 2) · *Meg's Spare Wand* (start every level with 1 free Hex charge) · *Snacklord's Napkin* (pantry +2 snacks)

---

## 9. Meta-Progression I — Rebuilding the Village

The home screen **is** the village: a strollable pixel-art hub you watch grow from a sleepy hamlet into a bustling storybook town. Levels award **Supplies** (timber, stone, cloth bundles); buildings are placed and upgraded with them.

### Buildings (functional)

| Building | Unlocks |
|---|---|
| **Bakery** | Pie-a-Pult tower + pie research branch |
| **Apiary** | Beekeeper's Bothy + bee research |
| **Tavern** | Bard's Bandstand + a place where story vignettes happen |
| **Meg's Hut** | Hedge-Witch tower + hex research |
| **Windmill** | Windmill Market tower |
| **Goose Pen** | Goose Guard + goose research |
| **Library** | The research screen itself (§10); upgrade to widen Blueprint income |
| **Mortimer's Stall** | Permanent cart spot: +1 charm offer, occasional discounts |
| **Museum** | Heirloom shelf + bestiary gallery |
| **Chicken Coop** | Rooster Reveille ability |

### Decorations (cosmetic + tiny charm)

Flower beds, string lights, a duck pond, banners, a festival maypole… mostly pure cosmetics bought with spare Supplies, each adding at most a whisper of a bonus (*Duck Pond: +1 starting coin*). Star milestones unlock premium decorations — stars always buy *pretty*, never *power you're missing*.

**Life in the hub:** villagers wander, wave, and offer one-line dialogue; shooed critters begin peacefully visiting as the story softens; seasons shift subtly as the campaign progresses. The village is the emotional scoreboard — you can *see* everything you've accomplished.

---

## 10. Meta-Progression II — Tower Research Trees

In the **Library**, spend **Blueprints** (earned every level, bonus from stars and Hard Mode) on a persistent research tree per tower — 10–12 nodes each, ~80 nodes total.

- Early nodes: stat nudges (+range, -cost, +goose).
- Mid nodes: mechanics (*Watchtowers can target flying* · *Pies leave a brief slow puddle*).
- Capstones: build-defining (*Bandstand songs also generate 1 coin/second* · *Hexed critters tickle their neighbors*).
- **Free respec, always.** Theorycrafting is the fun; locking players into regret is not cozy.
- **Loadout ritual:** before each level pick your towers (all 7 fit eventually; early on plots and economy force real choices), up to 3 Heirlooms, and browse Mortimer's charms — a satisfying pre-level "packing your bag" moment.

### The Three Currencies (kept deliberately simple)

| Currency | Earned | Spent on | Scope |
|---|---|---|---|
| 🪙 **Coins** | In-level, per shooed critter | Towers, in-level upgrades, Charms | Resets each level |
| 📦 **Supplies** | Level completion | Village buildings & decorations | Permanent |
| 📜 **Blueprints** | Level completion, stars, Hard Mode | Library research | Permanent |

---

## 11. Difficulty Philosophy — Chill Core, Spicy Optional

- **The campaign path is warm.** A player who places sensible towers and reads the level clears everything. Failure triggers gentle rubber-banding (retry coin bonus), and Pip offers a contextual hint (*"Those badgers hate Meg's bubbles!"*) — hints suggest, never solve.
- **The spice is self-selected:** full-pantry stars, quirky challenge stars, Hard Mode remixes, and Endless mode form a smooth ramp up to genuinely demanding strategy for players who want it.
- **No fail anxiety:** the pause button always works, there's slow (0.5×), normal, and fast-forward (2×) speed, and mid-level checkpoints let you rewind to the last Blessing choice instead of restarting the level.

---

## 12. Addictiveness Design — Every Hook Mapped to a Mechanic

| Psychological hook | Mechanic delivering it |
|---|---|
| **"One more level" cadence** | Short 8–12 min levels; reward screen always leaves something to spend *right now*; next-level preview + fresh charm offer shown before you can quit |
| **Visible progress** | The village hub physically grows — the single most powerful cozy retention device |
| **Near-miss chasing** | Full-pantry star ("lost ONE snack, ugh, again!") and quirky challenge stars make instant-replay irresistible |
| **Variable rewards** | Mortimer's random charm offers, mid-level Blessing drafts, rare Heirloom drops |
| **Build expression** | 7 towers × branch choices × research trees × Heirloom loadouts = "my build" identity and theorycrafting |
| **Collection instinct** | Pip's bestiary (log every critter), Heirloom shelf, decoration catalog |
| **Mastery curve** | Path manipulation (Mistmarsh planks), brazier placement puzzles, Hard Mode remixes, Endless bests |
| **Anticipation between sessions** | Region cliffhangers in the mystery; a "tomorrow Mortimer restocks" note softens session end |

**Ethical line:** all hooks are content-and-mastery based. No energy systems, no timers that punish absence, no dark patterns. The game is addictive the way a good book is.

---

## 13. Art & Audio Direction

### Art

- **Cozy pixel art**, ~32px base tiles, chunky readable sprites with 2–4 frame idle charm animations (geese preening, bakers kneading).
- **Warm global palette** — honey, terracotta, sage — with a distinct sub-palette per region (golden / deep green / teal-fog / blue-with-warm-windows).
- **Juice, gently:** squash-and-stretch on hits, pie splats, floating "Zzz" from drowsy critters, confetti on wave clear, soft screen shake (toggleable) on boss stomps.
- **References:** Stardew Valley (warmth), Kingdom Rush (TD readability), Wargroove (character charm), Turnip Boy (critter comedy).
- **Asset pipeline:** final sprite assets will be generated via the **PixelLab MCP server**. The current in-code procedural sprites (`js/sprites.js`) are placeholders to be replaced one-for-one with PixelLab-generated art when credits are available. Ready-to-paste prompts for every asset (plus a credit estimate) live in **`PIXELLAB_ASSETS.md`**.

### Audio

- **Music:** lute, hurdy-gurdy, recorder, and hand drums; each region gets a folk theme; combat layers a bouncier arrangement over the same melody (vertical layering, no jarring transitions). Village hub theme = the game's "home smell."
- **SFX:** soft and tactile — thunks, boings, honks, tiny critter giggles and indignant squeaks, kettle whistles. No screams, no metal-on-flesh, ever.
- **The Bard's Bandstand actually plays audible music** that fits the soundtrack's key — slowing enemies to a lullaby you can hear.

---

## 14. UX & Platform Notes (Browser-First)

- **Tech candidates:** Phaser 3 + TypeScript (recommended — batteries included for tilemaps, tweens, audio) or hand-rolled Canvas/WebGL for maximum control. Decide at prototype time.
- **Target:** 60 fps at 1280×720 logical resolution, integer-scaled pixel art, responsive letterboxing.
- **Input:** mouse-first (hover ranges, drag-to-place, right-click cancel); all interactions designed tap-compatible so a later mobile/touch port is cheap.
- **Sessions:** levels are 8–12 minutes; autosave to `localStorage` after every level, building placed, and research node (cloud save later if accounts ever exist).
- **Accessibility:** colorblind-safe enemy role markers (shape + color), scalable UI text, screen-shake and flash toggles, full game playable at 0.5× speed.
- **Performance guardrails:** cap ~60 active critters + ~120 projectiles per frame; object pooling from day one.

---

## 15. Scope Summary

### MVP / Vertical Slice (build first)

- Region 1 (The Meadowlands): 9 levels incl. Old Tusker boss
- 4 towers: Watchtower, Pie-a-Pult, Bard's Bandstand, Goose Guard (covers DPS/AoE/slow/blocker)
- 5 enemies + 1 boss; pantry lives; 3-star system; 2 player abilities
- Minimal village: Bakery, Tavern, Goose Pen, Library with small research trees
- **No roguelite layer yet** — Charms/Blessings/Heirlooms come after the core loop is proven fun

### Full Concept (this document)

36 levels · 4 regions · 7 towers with branches + research trees · 12 critters + 4 bosses · full village with decorations · Charms, Blessings & Heirlooms · Hard Mode + Endless · light story campaign

### Someday / Post-Launch Dreams

- **Seasons & festivals:** the village celebrates real-calendar seasons with themed levels
- **Co-op:** two players split tower duties on wide maps
- **New Region:** "The Saltmarsh Coast" — otter pirates 🦦
- **Critter Sanctuary:** shooed critters can be befriended and placed in the village as pets
- **Map editor & community levels**

---

*Bramblewick: where the only thing under siege is the snack supply.* 🥧
