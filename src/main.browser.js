(function () {
  const GRID_SIZE = 16;
  const TICK_MS = 140;

  const DIRECTIONS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  const OPPOSITES = {
    up: "down",
    down: "up",
    left: "right",
    right: "left"
  };

  const board = document.querySelector("#board");
  const scoreElement = document.querySelector("#score");
  const statusElement = document.querySelector("#status");
  const themeButton = document.querySelector("#theme-button");
  const pauseButton = document.querySelector("#pause-button");
  const restartButton = document.querySelector("#restart-button");
  const controlButtons = document.querySelectorAll("[data-direction]");

  let state = createInitialState();
  let paused = false;
  let timerId = null;
  let theme = getInitialTheme();

  applyTheme(theme);
  createBoard();
  render();
  startLoop();

  document.addEventListener("keydown", function (event) {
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

  pauseButton.addEventListener("click", function () {
    togglePause();
  });

  themeButton.addEventListener("click", function () {
    theme = theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    persistTheme(theme);
    renderThemeButton();
  });

  restartButton.addEventListener("click", function () {
    restart();
  });

  controlButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      state = queueDirection(state, button.dataset.direction);
      if (state.status === "ready") {
        tick();
      }
    });
  });

  function createInitialState(options) {
    options = options || {};

    const direction = options.direction || "right";
    const snake =
      options.snake || [
        { x: 3, y: 8 },
        { x: 2, y: 8 },
        { x: 1, y: 8 }
      ];

    return {
      cols: options.cols || GRID_SIZE,
      rows: options.rows || GRID_SIZE,
      snake: snake,
      direction: direction,
      nextDirection: direction,
      food:
        options.food ||
        placeFood({
          cols: options.cols || GRID_SIZE,
          rows: options.rows || GRID_SIZE,
          snake: snake
        }),
      score: 0,
      status: "ready"
    };
  }

  function queueDirection(currentState, requestedDirection) {
    if (!DIRECTIONS[requestedDirection]) {
      return currentState;
    }

    const activeDirection =
      currentState.status === "ready"
        ? currentState.direction
        : currentState.nextDirection;

    if (OPPOSITES[activeDirection] === requestedDirection) {
      return currentState;
    }

    return {
      ...currentState,
      nextDirection: requestedDirection
    };
  }

  function stepGame(currentState) {
    if (currentState.status === "over") {
      return currentState;
    }

    const direction = currentState.nextDirection || currentState.direction;
    const delta = DIRECTIONS[direction];
    const head = currentState.snake[0];
    const nextHead = { x: head.x + delta.x, y: head.y + delta.y };

    if (hitsWall(nextHead, currentState.cols, currentState.rows)) {
      return {
        ...currentState,
        direction: direction,
        nextDirection: direction,
        status: "over"
      };
    }

    const eating = positionsEqual(nextHead, currentState.food);
    const bodyToCheck = eating
      ? currentState.snake
      : currentState.snake.slice(0, -1);

    if (
      bodyToCheck.some(function (segment) {
        return positionsEqual(segment, nextHead);
      })
    ) {
      return {
        ...currentState,
        direction: direction,
        nextDirection: direction,
        status: "over"
      };
    }

    const movedSnake = [nextHead].concat(currentState.snake);
    if (!eating) {
      movedSnake.pop();
    }

    return {
      ...currentState,
      snake: movedSnake,
      direction: direction,
      nextDirection: direction,
      food: eating
        ? placeFood({
            cols: currentState.cols,
            rows: currentState.rows,
            snake: movedSnake
          })
        : currentState.food,
      score: eating ? currentState.score + 1 : currentState.score,
      status: "running"
    };
  }

  function placeFood(options) {
    const openCells = [];

    for (let y = 0; y < options.rows; y += 1) {
      for (let x = 0; x < options.cols; x += 1) {
        const occupied = options.snake.some(function (segment) {
          return segment.x === x && segment.y === y;
        });
        if (!occupied) {
          openCells.push({ x: x, y: y });
        }
      }
    }

    if (openCells.length === 0) {
      return null;
    }

    const index = Math.floor(Math.random() * openCells.length);
    return openCells[index];
  }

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
    timerId = window.setInterval(function () {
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
    const snakeCells = new Set(
      state.snake.map(function (segment) {
        return segment.x + ":" + segment.y;
      })
    );
    const head = state.snake[0];

    for (let y = 0; y < GRID_SIZE; y += 1) {
      for (let x = 0; x < GRID_SIZE; x += 1) {
        const index = y * GRID_SIZE + x;
        const cell = cells[index];
        const key = x + ":" + y;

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
    renderThemeButton();
  }

  function renderThemeButton() {
    const darkEnabled = theme === "dark";
    themeButton.textContent = darkEnabled ? "Light mode" : "Dark mode";
    themeButton.setAttribute("aria-pressed", darkEnabled ? "true" : "false");
  }

  function getStatusMessage() {
    if (state.status === "over") {
      return "Game over. Press R or Restart to play again.";
    }

    if (paused) {
      return "Paused. Press Space or Resume to continue.";
    }

    if (state.status === "ready") {
      return "Use arrow keys, WASD, or the on-screen controls to move.";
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

    return mapping[normalized] || null;
  }

  function hitsWall(position, cols, rows) {
    return (
      position.x < 0 ||
      position.y < 0 ||
      position.x >= cols ||
      position.y >= rows
    );
  }

  function positionsEqual(left, right) {
    return !!left && !!right && left.x === right.x && left.y === right.y;
  }

  function getInitialTheme() {
    try {
      const savedTheme = window.localStorage.getItem("snake-theme");
      if (savedTheme === "light" || savedTheme === "dark") {
        return savedTheme;
      }
    } catch (error) {
      return "light";
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(nextTheme) {
    document.documentElement.setAttribute("data-theme", nextTheme);
  }

  function persistTheme(nextTheme) {
    try {
      window.localStorage.setItem("snake-theme", nextTheme);
    } catch (error) {
      return;
    }
  }
})();
