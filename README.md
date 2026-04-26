# Storm Camp

This is the first playable prototype for a small top-down retro adventure game.

## Best way to share it

The easiest way to share this game is to publish it as a simple website with GitHub Pages.

I already added a GitHub Pages-friendly setup file:

- [.nojekyll](/Users/bryanjohnson/Documents/Codex/2026-04-24/i-want-you-to-help-me/.nojekyll)

And a beginner-friendly publishing guide:

- [docs/github-pages-guide.md](/Users/bryanjohnson/Documents/Codex/2026-04-24/i-want-you-to-help-me/docs/github-pages-guide.md)

## What this version does

- Renders a simple tile-based camp map
- Follows the camp sketch and drone photo in a rough retro layout
- Starts with a character select screen using your camp crew names
- Plays a short car arrival intro where the car parks by the cabin
- Lets the player move in four directions
- Blocks movement against water, trees, fences, and the cabin
- Lets the player press `Space` near camp spots to earn points
- Uses the `Space` bar as the main action button
- Turns fishing and cornhole into simple mini-games instead of instant pickups
- Adds roaming bears and coyotes that knock points off if they catch you
- Adds Don M as a random wandering woods cameo
- Ends with a short "best camp weekend" screen after enough activities are done
- Plays simple retro sound effects for menus, hazards, activity wins, Don M, and the ending
- Plays a looping campy 8-bit background music track in the browser
- Uses simple pixel-style drawing directly in the browser

## Folder structure

```text
Storm Camp/
  index.html        -> loads the game
  styles.css        -> page styling and retro presentation
  src/
    config.js       -> map size, tile size, colors, constants
    car.js          -> car intro movement and drawing
    characters.js   -> camp crew list and character colors
    don.js          -> Don M random wandering cameo
    enemy.js        -> roaming bear and coyote hazards
    map.js          -> tilemap data, collision checks, map drawing
    player.js       -> player movement and collision handling
    sound.js        -> browser audio and retro sound effects
    game.js         -> game loop, intro, activity scoring, rendering
```

## How to run it

Because this project uses simple browser files, you can start with any local static server.

If you already have Python installed:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## How to publish it for friends

Follow:

- [docs/github-pages-guide.md](/Users/bryanjohnson/Documents/Codex/2026-04-24/i-want-you-to-help-me/docs/github-pages-guide.md)

## What comes next

The next good step is to deepen the camp systems:

1. Swap the placeholder art for richer pixel art and animated props.
2. Add more mini-games for skeet, quads, or canoeing.
3. Add a little countdown or "camp day" timer.
4. Add a title screen story card with the camp lore and setup.
