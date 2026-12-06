// Emberlight boot: build the canvas, wire the input, and run the loop.
// The game paints itself at 1280x720 and scales to the window; a ?shot=
// in the URL stages one of the screenshot states instead of a fresh game.

import { VIEW_W, VIEW_H, freshState } from "./state.js";
import { drawGame } from "./paint.js";
import { wireInput } from "./input.js";
import { stepWalk } from "./walk.js";
import { shotFromUrl, applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const state = freshState();
applyShot(state, shotFromUrl());
wireInput(canvas, state);

// A handle for play-testing and debugging: the canvas carries the live
// state in data attributes, refreshed every frame. It changes nothing
// about the game.
function syncDebugAttrs() {
  canvas.dataset.scene = state.scene;
  canvas.dataset.inventory = state.inventory.join(",");
  canvas.dataset.flags = Object.keys(state.flags)
    .filter((k) => state.flags[k])
    .join(",");
  canvas.dataset.dialogue = state.dialogueOpen ? "open" : "closed";
  canvas.dataset.selected = state.selected ?? "";
}

let lastTick = performance.now();

/** One frame: advance the clock, walk Wren, paint everything. */
function frame(now) {
  const dt = Math.min(0.05, (now - lastTick) / 1000);
  lastTick = now;
  state.time += dt;
  stepWalk(state, dt, (use) => use());
  drawGame(ctx, state);
  syncDebugAttrs();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
