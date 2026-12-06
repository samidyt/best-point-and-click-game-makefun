// Dialogue: a queue of lines shown one at a time in the dialogue box.
// A line is { speaker, text }. Wren's own thoughts speak as "Wren"; Old
// Maren speaks as "Maren". Clicking (or Space) advances one line.

/** Put lines in the queue and open the box on the first of them. */
export function say(state, lines) {
  for (const line of lines) state.dialogue.push(line);
  if (state.dialogue.length > 0) state.dialogueOpen = true;
}

/** The line showing right now, or null when the box is closed. */
export function currentLine(state) {
  return state.dialogueOpen && state.dialogue.length > 0 ? state.dialogue[0] : null;
}

/** Advance one line. Returns true when a line was showing. */
export function advance(state) {
  if (!state.dialogueOpen || state.dialogue.length === 0) return false;
  state.dialogue.shift();
  if (state.dialogue.length === 0) state.dialogueOpen = false;
  return true;
}

/** Is a line on screen right now? While one is, clicks advance it. */
export function isTalking(state) {
  return state.dialogueOpen;
}

/** Maren's lines. She remembers what Wren has already done, so the same
 *  question never gets the same answer twice. */
export function marenLines(state) {
  const f = state.flags;
  if (f.won || f.lanternLit) {
    return [
      { speaker: "Maren", text: "Look at it burn, Wren. Your grandfather would have wept." },
      { speaker: "Maren", text: "Go on — the festival is yours tonight. I'll mind the light." },
    ];
  }
  if (f.mechWound) {
    return [
      { speaker: "Maren", text: "The winch turns? Then climb, child. Oil in the lantern, spark to the wick." },
      { speaker: "Wren", text: "And the lens? It's grey as dishwater." },
      { speaker: "Maren", text: "Polish it, or the flame will smoulder and die. A cloth hangs in the workshop." },
    ];
  }
  if (f.doorUnlocked) {
    return [
      { speaker: "Maren", text: "Oil on the shelf, flint on the bench, cloth on the hook. The mechanism drinks oil before it takes the key." },
      { speaker: "Wren", text: "Oil first, then the key. Got it." },
    ];
  }
  if (f.gotKey) {
    return [
      { speaker: "Maren", text: "The door, Wren. The brass key turns it. Mind the steps — they're steeper than they look." },
    ];
  }
  // First meeting: she gives the key and the whole errand in one breath.
  f.metMaren = true;
  f.gotKey = true;
  return [
    { speaker: "Maren", text: "The lantern's gone dark, Wren — and the festival's at dawn." },
    { speaker: "Maren", text: "Take the brass key. The oil's in the workshop, and the old mechanism will need coaxing." },
    { speaker: "Wren", text: "I'll have it burning before the first boat comes in. I promise." },
  ];
}
