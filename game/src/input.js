// Input: the mouse and the keyboard, translated into canvas coordinates.
// Clicking a hotspot walks Wren over and uses it; clicking an inventory
// slot picks an item up to use; Space (or a click) advances dialogue. The
// cursor turns into a pointer over anything usable.

import { hotspotsOf } from "./scenes.js";
import { freshState } from "./state.js";
import { slotAt, itemInSlot, toggleSelect } from "./inventory.js";
import { advance, isTalking } from "./dialogue.js";
import { walkTo } from "./walk.js";
import { actOn } from "./puzzles.js";
import { blip, unlockAudio } from "./sound.js";

/** Convert a pointer event into the canvas's own 1280x720 coordinates. */
function toCanvas(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

/** The hotspot under a canvas point, if any. */
function hotspotAt(state, x, y) {
  return (
    hotspotsOf(state).find(
      (h) => Math.abs(x - h.cx) <= h.w / 2 && Math.abs(y - h.cy) <= h.h / 2,
    ) ?? null
  );
}

/** Wire the canvas and the keyboard up to the game. */
export function wireInput(canvas, state) {
  canvas.addEventListener("pointermove", (event) => {
    const p = toCanvas(canvas, event);
    state.mouse = p;
    const hit = hotspotAt(state, p.x, p.y);
    state.hover = hit ? hit.id : null;
    canvas.style.cursor = hit ? "pointer" : "default";
  });

  canvas.addEventListener("pointerleave", () => {
    state.mouse = { x: -100, y: -100 };
    state.hover = null;
  });

  canvas.addEventListener("pointerdown", (event) => {
    unlockAudio();
    const p = toCanvas(canvas, event);
    state.mouse = p;
    handleClick(canvas, state, p.x, p.y);
  });

  window.addEventListener("keydown", (event) => {
    if (event.code === "Space" || event.code === "Enter") {
      event.preventDefault();
      if (isTalking(state)) advance(state);
    }
    if (event.code === "Escape") state.selected = null;
  });
}

/** One click: dialogue first, then inventory, then the scene. */
function handleClick(canvas, state, x, y) {
  // A line on screen: the click advances it, nothing else — even on the
  // win screen, so the victory lines can be read before a restart.
  if (isTalking(state)) {
    advance(state);
    blip();
    return;
  }
  // The win screen eats the click and restarts.
  if (state.flags.won) {
    if (state.time - state.wonAt > 1.5) restart(state);
    return;
  }
  // An inventory slot: pick the item up (or put it away).
  const slot = slotAt(x, y);
  if (slot >= 0) {
    const id = itemInSlot(state, slot);
    if (id) {
      toggleSelect(state, id);
      blip();
    }
    return;
  }
  // A hotspot: walk over, then use it (with the held item, if any).
  const hit = hotspotAt(state, x, y);
  if (hit) {
    blip();
    const item = state.selected;
    walkTo(state, hit.walkX, () => actOn(state, hit, item));
    state.selected = null;
    return;
  }
  // Empty ground: just walk there.
  walkTo(state, x, null);
}

/** Start over: a fresh state in the same session. */
function restart(state) {
  Object.assign(state, freshState());
}
