// Shots: staged states for the screenshots, reached through ?shot=.
// Each one is a state the game can really be in — the same code paints it,
// the same dialogue box opens, the same inventory strip fills — frozen at
// a moment worth showing. The cover (start) is the cliff path with Maren
// talking and two keepsakes already in the strip.

import { say } from "./dialogue.js";
import { addItem } from "./inventory.js";
import { changeScene } from "./puzzles.js";

/** Read the ?shot= value from the page's URL, or null. */
export function shotFromUrl() {
  try {
    return new URLSearchParams(window.location.search).get("shot");
  } catch {
    return null;
  }
}

/** Set the game up for the named shot. Returns true when it staged one. */
export function applyShot(state, name) {
  if (!name) return false;
  state.showAllLabels = true;
  state.wren.moving = false;
  switch (name) {
    case "start": {
      // The cover: the cliff path, Maren mid-sentence, key and flask held.
      state.scene = "village";
      state.wren.x = 760;
      state.wren.targetX = 760;
      state.flags.metMaren = true;
      state.flags.gotKey = true;
      state.flags.gotFlask = true;
      addItem(state, "key");
      addItem(state, "flask");
      say(state, [
        { speaker: "Maren", text: "The lantern's gone dark, Wren — and the festival's at dawn." },
        { speaker: "Maren", text: "Take the brass key. The oil's in the workshop, and the old mechanism will need coaxing." },
      ]);
      return true;
    }
    case "play": {
      // Mid-puzzle: the workshop, Wren thinking aloud, three keepsakes held.
      changeScene(state, "workshop", 820);
      state.showAllLabels = true;
      state.flags.gotKey = true;
      state.flags.gotFlask = true;
      state.flags.gotFlint = true;
      state.flags.doorUnlocked = true;
      addItem(state, "key");
      addItem(state, "flask");
      addItem(state, "flint");
      say(state, [
        { speaker: "Wren", text: "The gears are seized solid. Oil first, then the key — Maren wrote it in the logbook twice." },
      ]);
      return true;
    }
    case "lantern": {
      // Nearly there: the lantern room, oil in, lens polished, spark ready.
      changeScene(state, "lantern", 1000);
      state.showAllLabels = true;
      state.flags.gotKey = true;
      state.flags.gotFlask = true;
      state.flags.gotFlint = true;
      state.flags.gotCloth = true;
      state.flags.doorUnlocked = true;
      state.flags.mechOiled = true;
      state.flags.mechWound = true;
      state.flags.lanternFilled = true;
      state.flags.lensClean = true;
      addItem(state, "key");
      addItem(state, "flask");
      addItem(state, "flint");
      addItem(state, "cloth");
      say(state, [
        { speaker: "Wren", text: "Oil in. Lens polished. One spark, and the night ends." },
      ]);
      return true;
    }
    case "end": {
      // The win: the lantern burns, dawn breaks, the festival is saved.
      changeScene(state, "lantern", 520);
      state.showAllLabels = true;
      state.flags.gotKey = true;
      state.flags.gotFlask = true;
      state.flags.gotFlint = true;
      state.flags.gotCloth = true;
      state.flags.doorUnlocked = true;
      state.flags.mechOiled = true;
      state.flags.mechWound = true;
      state.flags.lanternFilled = true;
      state.flags.lensClean = true;
      state.flags.lanternLit = true;
      state.flags.won = true;
      state.wonAt = 0;
      state.time = 2.5;
      addItem(state, "key");
      addItem(state, "flask");
      addItem(state, "flint");
      addItem(state, "cloth");
      // No dialogue line here: the win panel carries the words, and it
      // paints over the dialogue box.
      return true;
    }
    default:
      return false;
  }
}
