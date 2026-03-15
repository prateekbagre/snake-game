# Snake

A small browser-based implementation of the classic Snake game. The project is dependency-free, runs as a static site, and keeps the game loop deterministic in a separate logic module for straightforward testing.

![Snake desktop screenshot](./assets/screenshots/snake-desktop.png)

![Snake compact/mobile screenshot](./assets/screenshots/snake-mobile.png)

## Features

- Classic Snake loop with grid-based movement
- Food spawning and score tracking
- Wall and self-collision game-over states
- Restart and pause controls
- Keyboard controls plus on-screen touch controls
- Light and dark mode toggle
- Height-aware responsive layout that stays compact on smaller screens

## Project Structure

```text
.
|-- index.html
|-- styles.css
|-- src
|   |-- main.browser.js
|   |-- main.js
|   `-- snake-logic.js
`-- tests
    `-- snake-logic.test.js
```

## Run Locally

### Start the game

```bash
npm start
```

Open [http://localhost:4173](http://localhost:4173).

### Run tests

```bash
npm test
```

## Controls

- Move: `Arrow keys` or `W A S D`
- Pause/Resume: `Space`
- Restart: `R`
- Touch: On-screen `Up`, `Left`, `Down`, `Right` buttons

## Manual Verification Checklist

- Start moving the snake with keyboard input
- Confirm touch buttons also move the snake
- Eat food and verify the score increments
- Confirm the snake grows after eating food
- Confirm immediate reversal is blocked
- Hit a wall and verify the game ends
- Hit the snake body and verify the game ends
- Pause and resume the game
- Restart after game over
- Resize the viewport and confirm the layout stays compact without unnecessary scrolling

## Notes

- The core game logic lives in [`src/snake-logic.js`](./src/snake-logic.js) and is covered by the Node test runner.
- The browser entry point used by the app is [`src/main.browser.js`](./src/main.browser.js).
