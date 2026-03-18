# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Zombie Siege is a top-down 2D zombie survival game built with vanilla HTML5 Canvas and JavaScript. No build tools, no frameworks, no external assets — all art is procedural canvas drawing, all audio is Web Audio API oscillators.

## Running the Game

Open `index.html` directly in a browser. No server or build step required. The game uses plain `<script>` tags (not ES modules) to avoid CORS issues with local files.

## Architecture

### Global Namespace

Everything lives on `ZGame`. Each file guards with `var ZGame = ZGame || {};` and attaches its exports. Script load order in `index.html` matters — dependencies must load before dependents.

### Load Order (index.html)

`utils.js` → `input.js` → `audio.js` → `assets.js` → `camera.js` → `entity.js` → `particles.js` → `weapons.js` → `player.js` → `zombie.js` → `spawner.js` → `levels.js` → `hud.js` → `menu.js` → `game.js` → `main.js`

### Inheritance

`ZGame.Entity` (entity.js) is the base class with position, velocity, collision. `ZGame.Player` and `ZGame.Zombie` inherit via `Object.create(ZGame.Entity.prototype)`.

Bullets and acid projectiles are **not** entities — they're plain objects managed by object pools.

### Object Pooling (utils.js → ZGame.Pool)

Bullets (`ZGame.BulletPool`), acid (`ZGame.AcidPool`), and particles (`ZGame.Particles.pool`) use `ZGame.Pool` to avoid GC pressure. The pool's `.each(fn)` iterator removes objects when the callback returns `false`.

### Spatial Hash Grid (utils.js → ZGame.SpatialGrid)

Rebuilt every frame in `game.js` for zombie collision queries. Cell size is 128px. Entities are deduplicated by their `.id` property (from `ZGame.Entity._nextId`).

### Game State Machine (game.js)

States: `menu` → `playing` → `paused` / `gameOver` / `levelComplete` / `victory`. The `update()` method dispatches to different logic per state. Menu actions return string commands (e.g. `'startGame'`, `'retry'`) handled by `handleMenuAction()`.

### Buff System (player.js + spawner.js)

`player.buffs` is a `{ type: remainingSeconds }` dict. Buffs auto-decay each frame. `applyBuff(type, duration)` sets/refreshes a buff. `hasBuff(type)` checks if active. Buff effects are applied inline where they matter (movement speed, fire rate, damage calc, damage reduction). Visual indicators are drawn in `player.draw()`.

### Rendering Pipeline (game.js → draw())

1. `Camera.applyTransform(ctx)` — translates to world space with shake offset
2. Draw world layers: environment → obstacles → pickups → grenades → zombies → bullets → acid → player → particles
3. `Camera.resetTransform(ctx)` — back to screen space
4. Draw HUD and menu overlays

### Spawner & Wave System (spawner.js)

Manages zombie lifecycle: spawning from map edges, updating AI, handling death/drops, tracking wave completion. Pickup drops happen here with weighted rarity rolls. The magnet buff's pull effect is also in the spawner's pickup update loop.

## Key Conventions

- All drawing is procedural canvas (no image assets). Character/zombie art is in `assets.js` with Metal Slug-inspired detail (animated limbs, gear, breathing).
- Weapon definitions are data-driven in `ZGame.WeaponDefs`. Zombie types in `ZGame.ZombieTypes`. Character stats in `ZGame.CharacterDefs`.
- Level definitions in `levels.js` include world size, obstacle layout, zombie types, missions, and rewards.
- Persistence uses `localStorage` key `'zombieSiege'` for level progress and weapon unlocks.
- `gh` CLI is installed but not in the default shell PATH — use `export PATH="$PATH:/c/Program Files/GitHub CLI"` before `gh` commands.
