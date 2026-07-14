# 🏰 Bramblewick

A cozy medieval tower defense game. Shoo hungry critters away from the village pantry — nobody gets hurt, just very dizzy.

This is the **MVP slice** of the full design in [GAME_CONCEPT.md](GAME_CONCEPT.md): the complete Meadowlands region (9 levels + the Old Tusker boss), 4 towers, 5 critters, the village hub, and the Library research system.

## How to play

**Just open `index.html` in a browser.** No build step, no dependencies, no server needed — nearly all art and sound are generated in code, aside from the title screen's key art (`assets/screen_title.png`). Progress autosaves to your browser.

### Controls

- **Build:** click a tower card (or press `1`–`4`), then click a grass tile. Right-click / `Esc` cancels.
- **Upgrade / sell:** click a placed tower.
- **Abilities:** 🌾 Haybale (bowls critters backward) and 🥨 Snack Toss (critters stop to nibble) — click the button, then click the map.
- **Speed:** pause with `Space` or ⏸, fast-forward with the 1×/2× button.
- Calling the next wave early pays bonus coins.

### The loop

Win levels → earn 📦 Supplies (build the village, unlock towers) and 📜 Blueprints (research permanent upgrades in the Library, free respec) → chase the 3 stars per level: win, keep a **full pantry**, and beat each level's quirky challenge.

A few extra hooks for repeat visits:
- **🎲 Wave Dares** — some countdowns between waves offer a risk/reward gamble (tougher critters, a bonus wave of bunnies) for a coin or blueprint payout if you hold the pantry through it.
- **🌙 Midnight Raid** — once a level hits 3 stars, replay it as a tougher heroic remix (beefier, faster critters plus one special house rule) for a chunky one-time blueprint reward.
- **📖 Pip's Critter Scrapbook** — every critter shooed gets logged in the village; hit shoo-count milestones for more Blueprints and a growing collection of Pip's notes.

## Project layout

```
index.html        screens & HUD
css/style.css     cozy UI theme
js/sfx.js         WebAudio synth (all sound generated)
js/sprites.js     procedural pixel art (placeholders — final assets via PixelLab MCP)
js/data.js        towers, critters, levels, research, story
js/save.js        localStorage save + research modifiers
js/game.js        gameplay engine
js/village.js     village / level select / library screens
js/main.js        screen routing, dialogue, results
```

## Testing

A headless harness (Node, no browser) drives real clicks and frames through the engine:

- unit smoke test: lose flow, win flow, rewards, village, research, save round-trip
- campaign bot: verifies all 9 levels are beatable with a generic build ("chill core")

```
node test/smoke.js                       # unit smoke test
node test/smoke.js campaign-driver.js    # full campaign balance check
```
