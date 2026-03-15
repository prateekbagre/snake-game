import test from "node:test";
import assert from "node:assert/strict";

import {
  createInitialState,
  placeFood,
  queueDirection,
  stepGame
} from "../src/snake-logic.js";

test("moves the snake one cell in the current direction", () => {
  const state = createInitialState({
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    direction: "right",
    food: { x: 10, y: 10 }
  });

  const next = stepGame(state);

  assert.deepEqual(next.snake, [
    { x: 4, y: 3 },
    { x: 3, y: 3 },
    { x: 2, y: 3 }
  ]);
  assert.equal(next.score, 0);
  assert.equal(next.status, "running");
});

test("grows and increases score after eating food", () => {
  const state = createInitialState({
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 }
    ],
    direction: "right",
    food: { x: 4, y: 3 }
  });

  const next = stepGame(state, { random: () => 0 });

  assert.deepEqual(next.snake, [
    { x: 4, y: 3 },
    { x: 3, y: 3 },
    { x: 2, y: 3 },
    { x: 1, y: 3 }
  ]);
  assert.equal(next.score, 1);
  assert.notDeepEqual(next.food, { x: 4, y: 3 });
});

test("detects wall collisions", () => {
  const state = createInitialState({
    cols: 5,
    rows: 5,
    snake: [
      { x: 4, y: 1 },
      { x: 3, y: 1 },
      { x: 2, y: 1 }
    ],
    direction: "right",
    food: { x: 0, y: 0 }
  });

  const next = stepGame(state);

  assert.equal(next.status, "over");
});

test("detects self collisions", () => {
  const state = createInitialState({
    snake: [
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 3 },
    ],
    direction: "right",
    food: { x: 6, y: 6 }
  });

  const next = stepGame(state);

  assert.equal(next.status, "over");
});

test("prevents immediate reversal into the opposite direction", () => {
  const state = createInitialState({
    direction: "right",
    food: { x: 8, y: 8 }
  });

  const queued = queueDirection(state, "left");

  assert.equal(queued.nextDirection, "right");
});

test("places food on an open cell only", () => {
  const food = placeFood({
    cols: 2,
    rows: 2,
    snake: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 0, y: 1 }
    ],
    random: () => 0
  });

  assert.deepEqual(food, { x: 1, y: 1 });
});
