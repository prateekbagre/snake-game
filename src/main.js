import {
  GRID_SIZE,
  TICK_MS,
  createInitialState,
  queueDirection,
  stepGame
} from "./snake-logic.js";

const board = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const statusElement = document.querySelector("#status");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const controlButtons = document.querySelectorAll("[data-direction]");

let state = createInitialState();
let paused = false;
let timerId = null;

createBoard();
render();
startLoop();

document.addEventListener("keydown", (event) => {
  const direction = getDirectionForKey(event.key);

  if (direction) {
    event.preventDefault();
    state = queueDirection(state, direction);
    if (state.status === "ready") {
      tick();
    }
    return;
  }

  if (event.key === " " || event.key === "Spacebar") {
    event.preventDefault();
    togglePause();
  }

  if (event.key.toLowerCase() === "r") {
    event.preventDefault();
    restart();
  }
});

pauseButton.addEventListener("click", () => {
  togglePause();
});

restartButton.addEventListener("click", () => {
  restart();
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.direction;
    state = queueDirection(state, direction);
    if (state.status === "ready") {
      tick();
    }
  });
});

function createBoard() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");
    fragment.appendChild(cell);
  }

  board.appendChild(fragment);
}

function startLoop() {
  stopLoop();
  timerId = window.setInterval(() => {
    if (!paused && state.status === "running") {
      tick();
    }
  }, TICK_MS);
}

function stopLoop() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function tick() {
  state = stepGame(state);
  render();
}

function togglePause() {
  if (state.status === "over") {
    return;
  }

  paused = !paused;
  render();
}

function restart() {
  state = createInitialState();
  paused = false;
  render();
  startLoop();
}

function render() {
  const cells = board.children;
  const snakeCells = new Set(state.snake.map((segment) => `${segment.x}:${segment.y}`));
  const head = state.snake[0];

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const index = y * GRID_SIZE + x;
      const cell = cells[index];
      const key = `${x}:${y}`;

      cell.className = "cell";
      if (snakeCells.has(key)) {
        cell.classList.add("snake");
      }
      if (head.x === x && head.y === y) {
        cell.classList.add("head");
      }
      if (state.food && state.food.x === x && state.food.y === y) {
        cell.classList.add("food");
      }
    }
  }

  scoreElement.textContent = String(state.score);
  pauseButton.textContent = paused ? "Resume" : "Pause";
  statusElement.textContent = getStatusMessage();
}

function getStatusMessage() {
  if (state.status === "over") {
    return "Game over. Press R or Restart to play again.";
  }

  if (paused) {
    return "Paused. Press Space or Resume to continue.";
  }

  if (state.status === "ready") {
    return "Use arrow keys or WASD to move.";
  }

  return "Eat food, avoid walls, and avoid your tail.";
}

function getDirectionForKey(key) {
  const normalized = key.toLowerCase();
  const mapping = {
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right"
  };

  return mapping[normalized] ?? null;
}
