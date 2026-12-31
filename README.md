# Rogue Atlas

[Open the public beta](https://rogue-atlas.github.io/)

An unofficial Project Rogue levelling planner for levels 1–70. Choose a melee weapon and destination to compare camps, equipment and travel.

**Polearms → Abyss Keep** is the most developed route. Other combinations are drafts. XP estimates, spawn mixes and item eligibility need field testing.

The planner uses a snapshot of the [Project Rogue Codex](https://traecneh.github.io/Project-Rogue-Codex/) and [Project Rogue Map](https://traecneh.github.io/Project-Rogue-Map/). See **Method & sources** in the planner for assumptions.

[Report a correction](https://github.com/rogue-atlas/rogue-atlas.github.io/issues) with your level, weapon, camp and what you observed.

Open `index.html` locally to run the planner. GitHub Pages publishes the root of `main`.

## Underground camps and travel

Expand **Underground camps & entrances** above the route. Each rank compares the full mixed spawn against surface options at that stage. Travel starts at the previous selected camp. The map links identify crossings and the destination. The model assumes unrestricted two-way ladders, follows directed portals and omits Silvest, quest, battleground, jail and conflicting arena links. It does not check keys. A missing path is labelled and its travel cost is an estimate.

To regenerate `terrain.js`, put [map data](https://github.com/traecneh/Project-Rogue-Map/tree/main/data) files `caves.json`, `portals.json`, `encounters.json`, `navigation/overworld.bin` and `navigation/underground.bin` together in one directory, without subdirectories. Save the [Codex monster table](https://traecneh.github.io/Project-Rogue-Codex/pages/enemies/monsters_data03.json) there as `monsters.json`. With Playwright and Chromium installed, run `node tools/terrain.cjs <directory>` from the site root, then `node tests/underground.cjs`. Set CHROME_PATH if using a system browser.

The generator checks every underground encounter chunk. It selects a walkable tile near the centre within each chunk and keeps a representative near a crossing per distinct mix. Walking costs count eight-direction steps without diagonal corner cutting. The browser combines these distances with the configured transition delay, and checks round-trip reachability from Jeel. Boss camps keep their destination requirements.
