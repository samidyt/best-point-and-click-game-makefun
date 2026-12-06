// Inventory: the strip along the bottom of the screen. Wren picks items
// up by clicking their hotspot, selects one by clicking its slot, and uses
// it by clicking a hotspot while it is selected. Clicking the selected slot
// again puts the item away.

import { ITEMS } from "./state.js";

/** Does Wren carry this item? */
export function hasItem(state, id) {
  return state.inventory.includes(id);
}

/** Pick an item up, if it is not already carried. */
export function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

/** Take an item out of the strip (used-up items leave this way). */
export function removeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

/** The item Wren is holding up right now, or null. */
export function selectedItem(state) {
  return state.selected ? ITEMS[state.selected] : null;
}

/** Toggle an inventory slot: select it, or put it away if already held up. */
export function toggleSelect(state, id) {
  state.selected = state.selected === id ? null : id;
}

/** The strip's geometry: six slots, laid out from the left. */
export const STRIP = { x: 24, y: 636, slot: 68, gap: 10, slots: 6 };

/** Which slot, if any, holds the point (canvas coordinates)? */
export function slotAt(x, y) {
  if (y < STRIP.y || y > STRIP.y + STRIP.slot) return -1;
  const rel = x - STRIP.x;
  if (rel < 0) return -1;
  const slot = Math.floor(rel / (STRIP.slot + STRIP.gap));
  if (slot >= STRIP.slots) return -1;
  if (rel - slot * (STRIP.slot + STRIP.gap) > STRIP.slot) return -1;
  return slot;
}

/** The item id in a slot, or null when the slot is empty. */
export function itemInSlot(state, slot) {
  return state.inventory[slot] ?? null;
}
