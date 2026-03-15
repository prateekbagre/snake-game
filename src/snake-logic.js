export const GRID_SIZE = 16;
export const TICK_MS = 140;

export const DIRECTIONS = {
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

export function createInitialState(options = {}) {
  const cols = options.cols ?? GRID_SIZE;
  const rows = options.rows ?? GRID_SIZE;
  const direction = options.direction ?? "right";
  const snake =
    options.snake ?? [
      { x: 3, y: 8 },
      { x: 2, y: 8 },
      { x: 1, y: 8 }
    ];
  const food =
    options.food ??
    placeFood({
      cols,
      rows,
      snake,
      random: options.random
    });

  return {
    cols,
    rows,
    snake,
    direction,
    nextDirection: direction,
    food,
    score: 0,
    status: "ready"
  };
}

export function queueDirection(state, requestedDirection) {
  if (!DIRECTIONS[requestedDirection]) {
    return state;
  }

  const currentDirection =
    state.status === "ready" ? state.direction : state.nextDirection;

  if (OPPOSITES[currentDirection] === requestedDirection) {
    return state;
  }

  return {
    ...state,
    nextDirection: requestedDirection
  };
}

export function stepGame(state, options = {}) {
  if (state.status === "over") {
    return state;
  }

  const direction = state.nextDirection ?? state.direction;
  const delta = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = {
    x: head.x + delta.x,
    y: head.y + delta.y
  };

  if (hitsWall(nextHead, state.cols, state.rows)) {
    return {
      ...state,
      direction,
      nextDirection: direction,
      status: "over"
    };
  }

  const eating = positionsEqual(nextHead, state.food);
  const bodyToCheck = eating ? state.snake : state.snake.slice(0, -1);

  if (bodyToCheck.some((segment) => positionsEqual(segment, nextHead))) {
    return {
      ...state,
      direction,
      nextDirection: direction,
      status: "over"
    };
  }

  const movedSnake = [nextHead, ...state.snake];
  if (!eating) {
    movedSnake.pop();
  }

  return {
    ...state,
    snake: movedSnake,
    direction,
    nextDirection: direction,
    food: eating
      ? placeFood({
          cols: state.cols,
          rows: state.rows,
          snake: movedSnake,
          random: options.random
        })
      : state.food,
    score: eating ? state.score + 1 : state.score,
    status: "running"
  };
}

export function placeFood({ cols, rows, snake, random = Math.random }) {
  const openCells = [];

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) {
        openCells.push({ x, y });
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  const index = Math.min(
    openCells.length - 1,
    Math.floor(random() * openCells.length)
  );
  return openCells[index];
}

function hitsWall(position, cols, rows) {
  return position.x < 0 || position.y < 0 || position.x >= cols || position.y >= rows;
}

function positionsEqual(left, right) {
  return Boolean(left && right) && left.x === right.x && left.y === right.y;
}
