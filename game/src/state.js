// Game state for Emberlight: the flags the story remembers, the inventory,
// Wren's position, and the dialogue that is open right now.

export const VIEW_W = 1280;
export const VIEW_H = 720;

/** The four things Wren can carry, in the order they join the strip. */
export const ITEMS = {
  key: { id: "key", name: "Brass Key", blurb: "Old and heavy. It turns the lighthouse lock." },
  flask: { id: "flask", name: "Oil Flask", blurb: "Lamp oil, stoppered tight." },
  flint: { id: "flint", name: "Flint Striker", blurb: "Steel and flint. One good spark." },
  cloth: { id: "cloth", name: "Lens Cloth", blurb: "Soft, lint-free, smelling faintly of vinegar." },
};

/** A fresh game: nothing found, nothing lit, Wren on the cliff path. */
export function freshState() {
  return {
    scene: "village",
    // Story flags — the NPCs read these, so they remember what Wren did.
    flags: {
      metMaren: false,
      gotKey: false,
      doorUnlocked: false,
      gotFlask: false,
      gotFlint: false,
      gotCloth: false,
      lensClean: false,
      mechOiled: false,
      mechWound: false,
      lanternFilled: false,
      lanternLit: false,
      gullGone: false,
      readBoard: false,
      readLog: false,
      won: false,
    },
    inventory: [], // item ids, in pickup order
    selected: null, // id of the item Wren is holding up to use, or null
    // Wren's walk: x is where she stands, targetX where she is headed, and
    // pendingUse is the interaction that fires when she arrives.
    wren: { x: 560, y: 560, targetX: 560, facing: 1, bob: 0, moving: false },
    pendingUse: null, // { hotspot, item } | null
    dialogue: [], // queued lines { speaker, text }
    dialogueOpen: false,
    hover: null, // hotspot id under the mouse, or null
    mouse: { x: -100, y: -100 },
    showAllLabels: false, // staged screenshots turn every hotspot label on
    time: 0, // seconds since the game started (drives glints and waves)
    wonAt: 0, // time the lantern was lit
    startedAt: Date.now(),
  };
}

/** The one-line objective the HUD shows, following the story's progress. */
export function currentObjective(state) {
  const f = state.flags;
  if (f.won) return "The lantern burns. The festival is saved.";
  if (f.lanternLit) return "The lantern burns!";
  if (f.lanternFilled) return "Oil is in. Strike the flint — but mind the sooty lens.";
  if (f.mechWound) return "The winch turns. Climb to the lantern room.";
  if (f.mechOiled) return "The gears are oiled. Turn them with the brass key.";
  if (f.doorUnlocked) return "The workshop is open. Find oil, flint and a cloth.";
  if (f.gotKey) return "The brass key turns the lighthouse door.";
  return "The great lantern is dark. Ask Old Maren what to do.";
}

/** How long Wren has been playing, as mm:ss, for the win screen. */
export function playTime(state) {
  const seconds = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}
