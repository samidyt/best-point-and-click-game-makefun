// Scenes: what each place holds and where Wren walks to use it.
// A hotspot is { id, cx, cy, w, h, label, verb, act, walkX, look }:
// cx/cy is its centre, w/h its clickable box, walkX where Wren stops, and
// act names the puzzle step puzzles.js runs for it. `look` is what Wren
// says when the hotspot is only worth looking at.

export const GROUND_Y = 560;

export const SCENES = {
  village: {
    name: "Cliff Path",
    title: "Mirell — the Cliff Path",
    hotspots: [
      {
        id: "maren", cx: 305, cy: 465, w: 150, h: 190,
        label: "Old Maren", verb: "Talk", act: "maren", walkX: 430,
        look: "Maren sits wrapped in her shawl, watching the dark lantern the way sailors watch weather.",
      },
      {
        id: "door", cx: 880, cy: 460, w: 110, h: 200,
        label: "Lighthouse Door", verb: "Open", act: "door", walkX: 880,
        look: "A brass lock, green with salt. The door hasn't opened since Maren retired.",
      },
      {
        id: "board", cx: 630, cy: 400, w: 110, h: 140,
        label: "Festival Board", verb: "Read", act: "board", walkX: 630,
        look: "A poster, edges curling: TIDE FESTIVAL — AT DAWN.",
      },
      {
        id: "gull", cx: 1055, cy: 180, w: 110, h: 80,
        label: "A grey gull", verb: "Look", act: "gull", walkX: 1000,
        look: "It watches you with one yellow eye, unimpressed.",
      },
      {
        id: "tower", cx: 880, cy: 240, w: 130, h: 240,
        label: "The great lantern", verb: "Look", act: "tower", walkX: 880,
        look: "Dark. The whole village is counting on that light, and it is dark.",
      },
    ],
  },
  workshop: {
    name: "Old Workshop",
    title: "The Lighthouse — Old Workshop",
    hotspots: [
      {
        id: "flask", cx: 290, cy: 295, w: 100, h: 110,
        label: "Oil Flask", verb: "Take", act: "flask", walkX: 320,
        look: "A flask of lamp oil on the shelf, stoppered tight.",
      },
      {
        id: "flint", cx: 620, cy: 425, w: 130, h: 90,
        label: "Flint Striker", verb: "Take", act: "flint", walkX: 620,
        look: "Steel and flint, laid out on the workbench beside a half-mended wick.",
      },
      {
        id: "cloth", cx: 900, cy: 300, w: 90, h: 110,
        label: "Lens Cloth", verb: "Take", act: "cloth", walkX: 900,
        look: "A soft cloth on a hook, smelling faintly of vinegar.",
      },
      {
        id: "mechanism", cx: 1070, cy: 460, w: 150, h: 180,
        label: "Gear Mechanism", verb: "Use", act: "mechanism", walkX: 1020,
        look: "The old winch gears, seized with salt and silence.",
      },
      {
        id: "stairs", cx: 1195, cy: 490, w: 90, h: 160,
        label: "Stairs Up", verb: "Climb", act: "stairsUp", walkX: 1180,
        look: "Narrow stairs winding up to the lantern room.",
      },
      {
        id: "toolbox", cx: 470, cy: 455, w: 110, h: 90,
        label: "Toolbox", verb: "Look", act: "toolbox", walkX: 470,
        look: "Spanners, a coil of wick, and a dozen things Maren calls 'just in case'.",
      },
      {
        id: "doorOut", cx: 100, cy: 470, w: 100, h: 180,
        label: "Back Outside", verb: "Leave", act: "leaveWorkshop", walkX: 130,
        look: "The door out to the cliff path.",
      },
    ],
  },
  lantern: {
    name: "Lantern Room",
    title: "The Lighthouse — Lantern Room",
    hotspots: [
      {
        id: "lantern", cx: 640, cy: 350, w: 200, h: 260,
        label: "The Great Lantern", verb: "Use", act: "lantern", walkX: 640,
        look: "A brass giant with a cold wick. It has lit this coast for sixty years.",
      },
      {
        id: "lens", cx: 880, cy: 300, w: 120, h: 130,
        label: "The Great Lens", verb: "Use", act: "lens", walkX: 880,
        look: "The lens is grey with soot. No flame will shine through that.",
      },
      {
        id: "logbook", cx: 280, cy: 450, w: 130, h: 100,
        label: "Maren's Logbook", verb: "Read", act: "logbook", walkX: 300,
        look: "A logbook, its pages soft with years of handling.",
      },
      {
        id: "window", cx: 190, cy: 250, w: 150, h: 150,
        label: "The Window", verb: "Look", act: "window", walkX: 220,
        look: "The sea, black and patient, and the first thin line of dawn.",
      },
      {
        id: "stairsDown", cx: 1140, cy: 520, w: 110, h: 120,
        label: "Stairs Down", verb: "Climb", act: "stairsDown", walkX: 1130,
        look: "The stairs wind back down to the workshop.",
      },
    ],
  },
};

/** The hotspots of the scene Wren is standing in. */
export function hotspotsOf(state) {
  return SCENES[state.scene].hotspots;
}

/** Find a hotspot by id in the current scene. */
export function hotspotById(state, id) {
  return hotspotsOf(state).find((h) => h.id === id) ?? null;
}
