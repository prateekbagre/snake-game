# Snake

Classic Snake, rebuilt as a clean browser game with a compact responsive layout, touch controls, and a light/dark theme toggle.

![Snake desktop screenshot](./assets/screenshots/snake-desktop.png)

![Snake compact/mobile screenshot](./assets/screenshots/snake-mobile.png)

## What is included

- Grid-based Snake gameplay
- Food spawning, score tracking, and game-over states
- Keyboard controls plus on-screen controls for touch devices
- Pause, restart, and theme toggle
- Responsive layout that stays compact on smaller screens
- Deterministic core game logic with tests

## Quick Start

Run the game:

```bash
npm start
```

Then open [http://localhost:4173](http://localhost:4173).

Run the tests:

```bash
npm test
```

## Controls

- Move with `Arrow keys` or `W A S D`
- Pause or resume with `Space`
- Restart with `R`
- Use the on-screen buttons on touch devices

## Tech

This project is a dependency-free static app. The gameplay rules live in [`src/snake-logic.js`](./src/snake-logic.js), and the browser UI runs through [`src/main.browser.js`](./src/main.browser.js).
