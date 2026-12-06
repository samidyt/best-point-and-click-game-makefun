// Puzzles: what happens when Wren reaches a hotspot, with or without an
// item held up. Every branch answers in the story's own words, and the
// chain runs on story logic — oil before the key, a clean lens before the
// flame — never on combining everything with everything.

import { say, marenLines } from "./dialogue.js";
import { addItem } from "./inventory.js";
import { chime, success, thud } from "./sound.js";

/** Move Wren to another scene, standing at the given x. */
export function changeScene(state, scene, x) {
  state.scene = scene;
  state.wren.x = x;
  state.wren.targetX = x;
  state.wren.moving = false;
  state.pendingUse = null;
  state.selected = null;
  state.hover = null;
}

/** Run a hotspot's action. `item` is the selected item id, or null. */
export function actOn(state, hotspot, item) {
  const f = state.flags;
  switch (hotspot.act) {
    case "maren": {
      const hadKey = f.gotKey;
      say(state, marenLines(state));
      if (!hadKey && f.gotKey) {
        addItem(state, "key");
        chime();
      }
      return;
    }
    case "door": {
      if (!f.doorUnlocked) {
        if (item === "key") {
          f.doorUnlocked = true;
          chime();
          say(state, [
            { speaker: "Wren", text: "The lock turns — stiff, then smooth. The workshop smells of oil and old rope." },
          ]);
        } else if (!f.gotKey) {
          thud();
          say(state, [{ speaker: "Wren", text: "Locked. The brass lock wants a key — Maren will have it." }]);
        } else {
          say(state, [{ speaker: "Wren", text: "Locked. The brass key should turn this." }]);
        }
      } else {
        changeScene(state, "workshop", 220);
        say(state, [{ speaker: "Wren", text: "Shelves, bench, and the old gears. Oil, flint, cloth — somewhere in here." }]);
      }
      return;
    }
    case "board": {
      if (!f.readBoard) {
        f.readBoard = true;
        say(state, [
          { speaker: "Wren", text: "TIDE FESTIVAL — AT DAWN. 'The great lantern shall burn, that the boats may come home.'" },
          { speaker: "Wren", text: "Dawn is not far off. I had better hurry." },
        ]);
      } else {
        say(state, [{ speaker: "Wren", text: "Tide Festival, at dawn. The lantern has to burn." }]);
      }
      return;
    }
    case "gull": {
      if (!f.gullGone) {
        f.gullGone = true;
        say(state, [{ speaker: "Wren", text: "Shoo! — and off it goes, scolding me all the way to the sea." }]);
      } else {
        say(state, [{ speaker: "Wren", text: "Just the wind now, and the smell of salt." }]);
      }
      return;
    }
    case "tower": {
      say(state, [
        f.lanternLit
          ? { speaker: "Wren", text: "There it is — the light, sweeping the water like it never left." }
          : { speaker: "Wren", text: "Dark. Sixty years that light has burned, and tonight it is dark." },
      ]);
      return;
    }
    case "flask": {
      if (!f.gotFlask) {
        f.gotFlask = true;
        addItem(state, "flask");
        chime();
        say(state, [{ speaker: "Wren", text: "Oil flask — full, and stoppered tight. The lantern will drink this." }]);
      } else {
        say(state, [{ speaker: "Wren", text: "An empty shelf, and a ring where the flask sat." }]);
      }
      return;
    }
    case "flint": {
      if (!f.gotFlint) {
        f.gotFlint = true;
        addItem(state, "flint");
        chime();
        say(state, [{ speaker: "Wren", text: "Flint striker. One good spark is all a wick needs." }]);
      } else {
        say(state, [{ speaker: "Wren", text: "Just the half-mended wick now." }]);
      }
      return;
    }
    case "cloth": {
      if (!f.gotCloth) {
        f.gotCloth = true;
        addItem(state, "cloth");
        chime();
        say(state, [{ speaker: "Wren", text: "Lens cloth — soft, lint-free. Maren keeps it smelling of vinegar." }]);
      } else {
        say(state, [{ speaker: "Wren", text: "An empty hook, swaying a little." }]);
      }
      return;
    }
    case "mechanism": {
      if (item === "flask" && !f.mechOiled) {
        f.mechOiled = true;
        say(state, [{ speaker: "Wren", text: "Oil into the gears — they drink it down, and the grinding eases." }]);
      } else if (item === "key" && f.mechOiled && !f.mechWound) {
        f.mechWound = true;
        chime();
        say(state, [
          { speaker: "Wren", text: "The key fits the winding socket. The gears catch — clunk, clunk — and the stair winch turns." },
          { speaker: "Wren", text: "The way up is open." },
        ]);
      } else if (item === "key" && !f.mechOiled) {
        thud();
        say(state, [{ speaker: "Wren", text: "The key fits, but the gears only grind. They need oil first." }]);
      } else if (f.mechWound) {
        say(state, [{ speaker: "Wren", text: "The winch turns smooth as a mill wheel. Upstairs, then." }]);
      } else if (item) {
        thud();
        say(state, [{ speaker: "Wren", text: "That doesn't fit the mechanism." }]);
      } else {
        say(state, [
          { speaker: "Wren", text: f.mechOiled ? "Oiled, but still. It wants the key in its socket." : "Seized solid with salt. Oil first, then the key." },
        ]);
      }
      return;
    }
    case "stairsUp": {
      if (f.mechOiled && f.mechWound) {
        changeScene(state, "lantern", 320);
        say(state, [{ speaker: "Wren", text: "Up the winding stair — and there it is. The great lantern, cold and waiting." }]);
      } else {
        thud();
        say(state, [{ speaker: "Wren", text: "The stair winch is seized. The mechanism below has to turn first." }]);
      }
      return;
    }
    case "toolbox": {
      say(state, [{ speaker: "Wren", text: "Spanners, a coil of wick, and a dozen things Maren calls 'just in case'." }]);
      return;
    }
    case "leaveWorkshop": {
      changeScene(state, "village", 700);
      return;
    }
    case "lantern": {
      if (item === "flask" && !f.lanternFilled) {
        f.lanternFilled = true;
        say(state, [{ speaker: "Wren", text: "Oil into the reservoir — it glugs down, and the wick darkens, ready." }]);
      } else if (item === "flint" && f.lanternFilled && f.lensClean) {
        f.lanternLit = true;
        f.won = true;
        state.wonAt = state.time;
        success();
        say(state, [
          { speaker: "Wren", text: "One spark — the wick catches — and the light pours out over the water!" },
          { speaker: "Maren", text: "There she burns! Oh, Wren — you did it. You did it." },
        ]);
      } else if (item === "flint" && f.lanternFilled && !f.lensClean) {
        thud();
        say(state, [{ speaker: "Wren", text: "A spark catches — then smoulders and dies in the smoke. The lens is too sooty to let it breathe." }]);
      } else if (item === "flint" && !f.lanternFilled) {
        thud();
        say(state, [{ speaker: "Wren", text: "Nothing to light. The lantern is dry as bone — it needs oil first." }]);
      } else if (f.lanternLit) {
        say(state, [{ speaker: "Wren", text: "It burns steady and gold. The boats will see it for miles." }]);
      } else if (item) {
        thud();
        say(state, [{ speaker: "Wren", text: "That won't light the lantern." }]);
      } else {
        say(state, [
          {
            speaker: "Wren",
            text: f.lanternFilled
              ? "Oil's in. Now a spark — but the lens is sooty, and a smoky flame won't carry."
              : "A brass giant with a cold, dry wick. It needs oil, and a spark.",
          },
        ]);
      }
      return;
    }
    case "lens": {
      if (item === "cloth" && !f.lensClean) {
        f.lensClean = true;
        chime();
        say(state, [{ speaker: "Wren", text: "Round and round with the cloth — and the soot lifts. The lens gleams like a held moon." }]);
      } else if (f.lensClean) {
        say(state, [{ speaker: "Wren", text: "The lens gleams. Whatever burns behind it will carry for miles." }]);
      } else if (item) {
        thud();
        say(state, [{ speaker: "Wren", text: "That won't clean the lens." }]);
      } else {
        say(state, [{ speaker: "Wren", text: "Grey with soot. No flame will shine through that — it needs the cloth." }]);
      }
      return;
    }
    case "logbook": {
      if (!f.readLog) {
        f.readLog = true;
        say(state, [
          { speaker: "Wren", text: "'Third of Tide-month: the winch sticks when the salt gets in. Oil it, then the key. Never the key first.'" },
          { speaker: "Wren", text: "Maren wrote that in the year my father was born. Some advice doesn't age." },
        ]);
      } else {
        say(state, [{ speaker: "Wren", text: "'Oil it, then the key. Never the key first.' Underlined twice." }]);
      }
      return;
    }
    case "window": {
      say(state, [
        { speaker: "Wren", text: f.won ? "Dawn, properly now — pink over the water, and the boats turning for home." : "The sea, black and patient, and the first thin line of dawn." },
      ]);
      return;
    }
    case "stairsDown": {
      changeScene(state, "workshop", 1100);
      return;
    }
    default: {
      say(state, [{ speaker: "Wren", text: hotspot.look }]);
    }
  }
}
