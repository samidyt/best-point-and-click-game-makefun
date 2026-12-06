// Walking: Wren crosses the scene toward the point she was sent to, at a
// steady amble, and the thing she was sent to do fires the moment she
// arrives — walking and using answer at once, never one after the other.

import { GROUND_Y } from "./scenes.js";

const WALK_SPEED = 260; // pixels per second
const ARRIVE_WITHIN = 8; // pixels

/** Send Wren to an x, and queue an interaction for when she gets there. */
export function walkTo(state, x, use) {
  const wren = state.wren;
  wren.targetX = Math.max(60, Math.min(1220, x));
  wren.moving = Math.abs(wren.targetX - wren.x) > ARRIVE_WITHIN;
  state.pendingUse = use ?? null;
  if (!wren.moving && state.pendingUse) {
    // Already standing there: do it now.
    const use = state.pendingUse;
    state.pendingUse = null;
    use();
  }
}

/** Advance one frame of walking. `onArrive` runs the queued interaction. */
export function stepWalk(state, dt, onArrive) {
  const wren = state.wren;
  if (!wren.moving) {
    wren.bob = 0;
    return;
  }
  const dx = wren.targetX - wren.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= Math.max(step, ARRIVE_WITHIN)) {
    wren.x = wren.targetX;
    wren.moving = false;
    wren.bob = 0;
    if (state.pendingUse) {
      const use = state.pendingUse;
      state.pendingUse = null;
      onArrive(use);
    }
    return;
  }
  wren.facing = dx > 0 ? 1 : -1;
  wren.x += Math.sign(dx) * step;
  // A gentle bob: two steps a second.
  wren.bob = Math.abs(Math.sin(state.time * 9)) * 4;
  wren.y = GROUND_Y;
}
