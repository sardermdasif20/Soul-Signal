# SOUL//SIGNAL — Ghost Protocol: Afterimage (Build 2.0)

**[Play in your browser](https://sardermdasif20.github.io/Soul-Signal/)**

[![The title screen](docs/title.jpg)](https://sardermdasif20.github.io/Soul-Signal/)

An original, browser-based, single-player cybersecurity social-deduction game. Explore a supernatural cyberpunk world, investigate crew signals, complete defensive security operations, collect clues, and identify a fictional rogue signal.

## What's new in Build 2.0

- **Three campaign chapters** with distinct maps, layouts, terminal objectives, and story text.
- **Five defensive operations per chapter** covering log integrity, access control, suspicious traffic, backups, and safe patch verification.
- **Crew testimony and case file**: approach crew members to collect clues, then review the evidence log.
- **Social deduction finale**: use the gathered evidence to identify the rogue signal.
- **Integrity and threat systems**: the simulation becomes more pressured as time passes.
- **Three difficulty settings**: Rookie, Standard, Expert.
- **Progression**: earn XP, increase your operator level, and track wins.
- **Minimap, live crew roster, mission progress, timer, pause menu, and mobile-friendly layout.**
- No external game engine, server, account, or package installation required.

## Run locally

Download or clone this repository, then open `index.html` from its root in a modern browser.

For local hosting, you can also run a simple static server from this folder:

```bash
py -m http.server 8000
```

Then visit `http://localhost:8000`.

## Controls

| Key | Action |
|---|---|
| WASD / Arrow keys | Move |
| E | Interact with nearby terminal or crew |
| R | Call final meeting (after all objectives) |
| Esc | Pause / resume |

You can also use the on-screen buttons.

## GitHub Pages

1. Create a new GitHub repository.
2. Upload the contents of this folder (not the ZIP itself).
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site.

## Project structure

```text
SOUL_SIGNAL_Ghost_Protocol_V2/
├── index.html
├── style.css
├── game.js
├── README.md
├── DISCLAIMER.md
└── LICENSE
```

## Notes

This is a local single-player prototype. The crew are simulated NPCs; there is no online multiplayer, matchmaking, remote server, or real network scanning. The cybersecurity tasks are fictional defensive learning scenarios, not real hacking tools.
