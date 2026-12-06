// Painting: every pixel of Emberlight is drawn here in code — the dusk
// skies, the cliffs, the lighthouse, the workshop, the lantern room, Wren
// and Maren, the hotspot glints, the dialogue box and the inventory strip.
// No images are loaded anywhere; the game paints itself each frame.

import { VIEW_W, VIEW_H, ITEMS, currentObjective, playTime } from "./state.js";
import { hotspotsOf } from "./scenes.js";
import { currentLine } from "./dialogue.js";
import { STRIP, itemInSlot } from "./inventory.js";

const GOLD = "#ffca6a";
const CREAM = "#f2e3c6";

/** Split text into lines that fit maxWidth in the canvas's current font. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A soft radial glow, for lamps and the lit lantern. */
function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** The dusk sky, shared by the two outdoor-looking scenes. */
function duskSky(ctx, won) {
  const sky = ctx.createLinearGradient(0, 0, 0, 430);
  if (won) {
    sky.addColorStop(0, "#3a2a5e");
    sky.addColorStop(0.55, "#c96a4e");
    sky.addColorStop(1, "#f7b267");
  } else {
    sky.addColorStop(0, "#241a3e");
    sky.addColorStop(0.55, "#6b3560");
    sky.addColorStop(1, "#d96a44");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 430);
  // A low sun, sinking — or rising, once the lantern burns.
  ctx.fillStyle = won ? "#ffe9a8" : "#ffb46a";
  ctx.beginPath();
  ctx.arc(won ? 1040 : 240, won ? 150 : 330, won ? 34 : 30, 0, Math.PI * 2);
  ctx.fill();
  glow(ctx, won ? 1040 : 240, won ? 150 : 330, 130, "#ffb46a", 0.5);
  // A few early stars.
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  const stars = [[90, 60], [420, 40], [700, 80], [980, 50], [1180, 110], [560, 110], [150, 150]];
  for (const [sx, sy] of stars) {
    ctx.fillRect(sx, sy, 2, 2);
  }
}

/** The sea, with slow waves that move with state.time. */
function sea(ctx, state) {
  ctx.fillStyle = "#16303a";
  ctx.fillRect(0, 400, VIEW_W, 160);
  ctx.strokeStyle = "rgba(255,190,120,0.35)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 425 + row * 28;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const wave = Math.sin((x + state.time * 40 + row * 90) / 60) * 4;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
}

/** The lighthouse tower, cream with teal bands; its lamp glows when lit. */
function lighthouse(ctx, x, baseY, lit, t) {
  // Tower body, tapering upward.
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.moveTo(x - 58, baseY);
  ctx.lineTo(x - 38, baseY - 330);
  ctx.lineTo(x + 38, baseY - 330);
  ctx.lineTo(x + 58, baseY);
  ctx.closePath();
  ctx.fill();
  // Teal bands.
  ctx.fillStyle = "#2e6f6a";
  ctx.fillRect(x - 50, baseY - 120, 100, 26);
  ctx.fillRect(x - 44, baseY - 220, 88, 26);
  // Lamp room and cap.
  ctx.fillStyle = "#1d2b33";
  ctx.fillRect(x - 46, baseY - 378, 92, 50);
  ctx.fillStyle = lit ? "#ffe9a8" : "#3a4a55";
  ctx.fillRect(x - 38, baseY - 372, 76, 38);
  ctx.fillStyle = "#8a2f2f";
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY - 378);
  ctx.lineTo(x, baseY - 412);
  ctx.lineTo(x + 52, baseY - 378);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const pulse = 0.55 + Math.sin(t * 2.4) * 0.15;
    glow(ctx, x, baseY - 353, 190, "#ffd27a", pulse);
    // The beam, sweeping the sea.
    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.moveTo(x, baseY - 353);
    ctx.lineTo(x - 420, baseY - 40);
    ctx.lineTo(x - 420, baseY + 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** A cottage with a warm window. */
function cottage(ctx, x, y, w, h, roofColor) {
  ctx.fillStyle = "#3d2f45";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x + w / 2, y - 34);
  ctx.lineTo(x + w + 10, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffd27a";
  ctx.fillRect(x + w / 2 - 12, y + 22, 24, 30);
  ctx.strokeStyle = "#241a2e";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + w / 2 - 12, y + 22, 24, 30);
}

/** The cliff path scene: dusk, sea, lighthouse, cottages, Maren's bench. */
function paintVillage(ctx, state) {
  const f = state.flags;
  duskSky(ctx, f.won);
  sea(ctx, state);
  // Cliffs, left and right.
  ctx.fillStyle = "#241a2e";
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 420);
  ctx.lineTo(210, 470);
  ctx.lineTo(300, 560);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(VIEW_W, 560);
  ctx.lineTo(VIEW_W, 440);
  ctx.lineTo(1120, 490);
  ctx.lineTo(1050, 560);
  ctx.closePath();
  ctx.fill();
  // Cottages.
  cottage(ctx, 120, 470, 120, 90, "#7a3b4e");
  cottage(ctx, 430, 480, 100, 80, "#4a5e7a");
  // The lighthouse, centre-right.
  lighthouse(ctx, 880, 560, f.lanternLit, state.time);
  // Cobble path.
  ctx.fillStyle = "#4a3a52";
  ctx.beginPath();
  ctx.moveTo(60, 560);
  ctx.quadraticCurveTo(640, 520, 1240, 560);
  ctx.lineTo(1240, 640);
  ctx.lineTo(60, 640);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  for (let i = 0; i < 26; i++) {
    const px = 90 + i * 46 + ((i * 37) % 20);
    ctx.fillRect(px, 585 + ((i * 53) % 30), 18, 6);
  }
  // Maren's bench and the notice board.
  ctx.fillStyle = "#5a3a28";
  ctx.fillRect(230, 500, 150, 12);
  ctx.fillRect(245, 512, 10, 48);
  ctx.fillRect(355, 512, 10, 48);
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(600, 380, 8, 120);
  ctx.fillRect(660, 380, 8, 120);
  ctx.fillStyle = "#8a6a45";
  ctx.fillRect(580, 340, 110, 70);
  ctx.fillStyle = CREAM;
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TIDE", 635, 362);
  ctx.fillText("FESTIVAL", 635, 380);
  ctx.fillText("AT DAWN", 635, 398);
  // The gull, perched — or gone, once shooed.
  if (!f.gullGone) {
    ctx.fillStyle = "#cfd6dd";
    ctx.beginPath();
    ctx.ellipse(1055, 178, 26, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1078, 168, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8a13a";
    ctx.beginPath();
    ctx.moveTo(1086, 166);
    ctx.lineTo(1096, 169);
    ctx.lineTo(1086, 172);
    ctx.closePath();
    ctx.fill();
  }
  drawMaren(ctx, 305, 500, state.time);
}

/** Old Maren, seated on her bench in her purple shawl. */
function drawMaren(ctx, x, y, t) {
  const sway = Math.sin(t * 0.8) * 1.5;
  // Shawl and skirt.
  ctx.fillStyle = "#6b4a7a";
  ctx.beginPath();
  ctx.moveTo(x - 34, y);
  ctx.quadraticCurveTo(x - 40, y - 62, x, y - 66);
  ctx.quadraticCurveTo(x + 40, y - 62, x + 34, y);
  ctx.closePath();
  ctx.fill();
  // Head and grey bun.
  ctx.fillStyle = "#e8b98a";
  ctx.beginPath();
  ctx.arc(x + sway, y - 76, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cfcfcf";
  ctx.beginPath();
  ctx.arc(x + sway - 2, y - 90, 9, 0, Math.PI * 2);
  ctx.fill();
  // Cane.
  ctx.strokeStyle = "#8a6a45";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 36, y - 58);
  ctx.lineTo(x + 44, y);
  ctx.stroke();
  // Eyes, watching the lantern.
  ctx.fillStyle = "#241a2e";
  ctx.fillRect(x + sway + 3, y - 79, 2, 2);
  ctx.fillRect(x + sway + 9, y - 79, 2, 2);
}

/** Wren, the keeper's apprentice: teal cloak, hood, and a brass lantern. */
function drawWren(ctx, state) {
  const w = state.wren;
  const x = w.x;
  const feet = 560 - w.bob;
  const dir = w.facing;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(dir * 1.25, 1.25);
  // Cloak.
  ctx.fillStyle = "#2e7f7a";
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.quadraticCurveTo(-26, -52, -10, -78);
  ctx.lineTo(10, -78);
  ctx.quadraticCurveTo(26, -52, 20, 0);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = "#2e7f7a";
  ctx.beginPath();
  ctx.arc(0, -88, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2c89b";
  ctx.beginPath();
  ctx.arc(3, -86, 11, 0, Math.PI * 2);
  ctx.fill();
  // Scarf.
  ctx.fillStyle = "#c96a4e";
  ctx.fillRect(-12, -74, 24, 6);
  // Legs, stepping while she walks.
  ctx.strokeStyle = "#241a2e";
  ctx.lineWidth = 5;
  const step = w.moving ? Math.sin(state.time * 9) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(6, -8);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();
  // The little brass lantern in her hand, glowing.
  ctx.fillStyle = "#b8862f";
  ctx.fillRect(14, -52, 14, 18);
  ctx.fillStyle = "#ffe9a8";
  ctx.fillRect(17, -49, 8, 12);
  ctx.restore();
  glow(ctx, x + dir * 24, feet - 44, 46, "#ffca6a", 0.35);
}

/** The workshop: warm wood, shelves, bench, and the great gears. */
function paintWorkshop(ctx, state) {
  const f = state.flags;
  // Walls and floor.
  ctx.fillStyle = "#4a3226";
  ctx.fillRect(0, 0, VIEW_W, 430);
  ctx.fillStyle = "#3a281e";
  ctx.fillRect(0, 430, VIEW_W, 130);
  // A window with dusk in it.
  ctx.fillStyle = "#241a3e";
  ctx.fillRect(60, 90, 150, 130);
  ctx.fillStyle = "#d96a44";
  ctx.fillRect(70, 160, 130, 50);
  ctx.strokeStyle = "#2e1e14";
  ctx.lineWidth = 6;
  ctx.strokeRect(60, 90, 150, 130);
  ctx.beginPath();
  ctx.moveTo(135, 90);
  ctx.lineTo(135, 220);
  ctx.moveTo(60, 155);
  ctx.lineTo(210, 155);
  ctx.stroke();
  // Shelves with jars — and the oil flask, until Wren takes it.
  ctx.fillStyle = "#5a3a28";
  ctx.fillRect(230, 330, 220, 12);
  ctx.fillRect(230, 220, 220, 12);
  ctx.fillStyle = "#7a5a3a";
  for (const [jx, jy] of [[250, 290], [330, 285], [390, 292]]) {
    ctx.fillRect(jx, jy, 26, 40);
  }
  if (!f.gotFlask) {
    ctx.fillStyle = "#b8862f";
    ctx.beginPath();
    ctx.ellipse(290, 305, 14, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8a13a";
    ctx.fillRect(284, 282, 12, 8);
  }
  // The workbench with the flint striker.
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(520, 440, 260, 16);
  ctx.fillRect(540, 456, 14, 104);
  ctx.fillRect(746, 456, 14, 104);
  if (!f.gotFlint) {
    ctx.fillStyle = "#9aa0a8";
    ctx.beginPath();
    ctx.moveTo(610, 440);
    ctx.lineTo(640, 428);
    ctx.lineTo(648, 440);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#5a6068";
    ctx.fillRect(600, 436, 34, 5);
  }
  // The hook with the lens cloth.
  ctx.strokeStyle = "#2e1e14";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(900, 268, 10, Math.PI, 0);
  ctx.stroke();
  if (!f.gotCloth) {
    ctx.fillStyle = "#dfe8ee";
    ctx.beginPath();
    ctx.moveTo(884, 278);
    ctx.lineTo(916, 278);
    ctx.lineTo(910, 340);
    ctx.lineTo(890, 340);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#7a9ab0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(884, 300);
    ctx.lineTo(916, 300);
    ctx.stroke();
  }
  // The gear mechanism, right side.
  ctx.fillStyle = "#3a3f46";
  ctx.beginPath();
  ctx.arc(1070, 440, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#565d66";
  const teeth = 10;
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2 + (f.mechWound ? state.time * 0.4 : 0);
    ctx.fillRect(1070 + Math.cos(a) * 58 - 6, 440 + Math.sin(a) * 58 - 6, 12, 12);
  }
  ctx.fillStyle = "#2e3238";
  ctx.beginPath();
  ctx.arc(1070, 440, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = f.mechOiled ? "#8a6a2f" : "#6a5a3a";
  ctx.fillRect(1058, 500, 24, 14);
  // The stairs up, far right, and the door out, far left.
  ctx.fillStyle = "#2e1e14";
  ctx.fillRect(1150, 400, 90, 160);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = "#5a3a28";
    ctx.fillRect(1155 + i * 4, 520 - i * 26, 80 - i * 4, 10);
  }
  ctx.fillStyle = "#5a3a28";
  ctx.fillRect(55, 380, 90, 180);
  ctx.fillStyle = "#b8862f";
  ctx.beginPath();
  ctx.arc(132, 470, 5, 0, Math.PI * 2);
  ctx.fill();
  // The toolbox under the bench.
  ctx.fillStyle = "#7a2f2f";
  ctx.fillRect(420, 500, 100, 50);
  ctx.fillStyle = "#5a2020";
  ctx.fillRect(420, 500, 100, 12);
  // Warm lamplight over the bench.
  glow(ctx, 650, 380, 220, "#ffb46a", 0.22);
}

/** The lantern room: round walls, windows, the great lantern itself. */
function paintLantern(ctx, state) {
  const f = state.flags;
  // Round room walls.
  ctx.fillStyle = "#3d3345";
  ctx.fillRect(0, 0, VIEW_W, 560);
  ctx.fillStyle = "#2e2438";
  ctx.beginPath();
  ctx.ellipse(640, 560, 700, 120, 0, Math.PI, 0);
  ctx.fill();
  // Windows on the night (or the dawn, once it burns).
  for (const wx of [120, 1120]) {
    ctx.fillStyle = f.won ? "#f7b267" : "#141a33";
    ctx.beginPath();
    ctx.arc(wx, 250, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#1d2b33";
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.fillStyle = f.won ? "#ffe9a8" : "rgba(255,255,255,0.85)";
    for (const [sx, sy] of [[wx - 30, 220], [wx + 25, 200], [wx + 5, 280]]) {
      ctx.fillRect(sx, sy, 3, 3);
    }
  }
  // The logbook desk.
  ctx.fillStyle = "#5a3a28";
  ctx.fillRect(220, 470, 130, 14);
  ctx.fillRect(235, 484, 12, 76);
  ctx.fillRect(323, 484, 12, 76);
  ctx.fillStyle = CREAM;
  ctx.fillRect(245, 448, 80, 24);
  ctx.strokeStyle = "#8a6a45";
  ctx.lineWidth = 2;
  ctx.strokeRect(245, 448, 80, 24);
  // The great lens, on its stand.
  ctx.fillStyle = "#5a5f66";
  ctx.fillRect(868, 360, 24, 90);
  ctx.fillRect(840, 448, 80, 12);
  const lensGlow = f.lensClean ? "rgba(190,220,255,0.9)" : "rgba(120,120,110,0.85)";
  ctx.fillStyle = lensGlow;
  ctx.beginPath();
  ctx.ellipse(880, 300, 46, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = f.lensClean ? "#cfe4ff" : "#55554a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(880, 300, 30, 46, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!f.lensClean) {
    ctx.fillStyle = "rgba(60,60,50,0.5)";
    ctx.beginPath();
    ctx.ellipse(880, 315, 40, 40, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The great lantern, centre stage.
  drawGreatLantern(ctx, 640, 470, f);
  // The stairs down.
  ctx.fillStyle = "#2e1e14";
  ctx.fillRect(1090, 470, 100, 90);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#5a3a28";
    ctx.fillRect(1095 + i * 4, 540 - i * 22, 90 - i * 4, 10);
  }
  // When it burns, the whole room glows.
  if (f.lanternLit) {
    glow(ctx, 640, 330, 420, "#ffd27a", 0.5);
  }
}

/** The great lantern: brass, glass, and a wick that can catch. */
function drawGreatLantern(ctx, x, baseY, f) {
  // Plinth and brass body.
  ctx.fillStyle = "#3a3f46";
  ctx.fillRect(x - 90, baseY - 14, 180, 16);
  ctx.fillStyle = "#8a6a2f";
  ctx.fillRect(x - 62, baseY - 150, 124, 136);
  ctx.fillStyle = "#6a5220";
  ctx.fillRect(x - 62, baseY - 150, 124, 12);
  // The glass, dark until the wick catches.
  ctx.fillStyle = f.lanternLit ? "#ffe9a8" : "#2e3a44";
  ctx.beginPath();
  ctx.ellipse(x, baseY - 82, 44, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b8862f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(x, baseY - 82, 44, 58, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The wick and, when lit, the flame.
  ctx.fillStyle = "#241a2e";
  ctx.fillRect(x - 3, baseY - 60, 6, 26);
  if (f.lanternLit) {
    ctx.fillStyle = "#ff9a3a";
    ctx.beginPath();
    ctx.ellipse(x, baseY - 78, 10, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.ellipse(x, baseY - 74, 5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cap and finial.
  ctx.fillStyle = "#8a2f2f";
  ctx.beginPath();
  ctx.moveTo(x - 70, baseY - 150);
  ctx.lineTo(x, baseY - 196);
  ctx.lineTo(x + 70, baseY - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(x, baseY - 202, 7, 0, Math.PI * 2);
  ctx.fill();
  // The oil gauge: full once Wren pours the flask in.
  ctx.fillStyle = "#2e3238";
  ctx.fillRect(x + 70, baseY - 60, 12, 46);
  ctx.fillStyle = f.lanternFilled ? "#e8a13a" : "#3a3f46";
  ctx.fillRect(x + 72, baseY - (f.lanternFilled ? 58 : 16), 8, f.lanternFilled ? 42 : 2);
}

/** One item's little picture, drawn for the inventory strip. */
function drawItemIcon(ctx, id, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === "key") {
    ctx.strokeStyle = GOLD;
    ctx.fillStyle = GOLD;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, -8, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, -1);
    ctx.lineTo(14, 14);
    ctx.stroke();
    ctx.fillRect(8, 8, 4, 8);
    ctx.fillRect(13, 13, 4, 6);
  } else if (id === "flask") {
    ctx.fillStyle = "#b8862f";
    ctx.beginPath();
    ctx.ellipse(0, 4, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e8a13a";
    ctx.beginPath();
    ctx.ellipse(0, 8, 9, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6b4a2f";
    ctx.fillRect(-4, -18, 8, 8);
  } else if (id === "flint") {
    ctx.fillStyle = "#9aa0a8";
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(2, -14);
    ctx.lineTo(14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.moveTo(12, -16);
    ctx.lineTo(15, -8);
    ctx.lineTo(20, -12);
    ctx.lineTo(16, -6);
    ctx.lineTo(20, -2);
    ctx.lineTo(12, -6);
    ctx.lineTo(8, -12);
    ctx.closePath();
    ctx.fill();
  } else if (id === "cloth") {
    ctx.fillStyle = "#dfe8ee";
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(14, -10);
    ctx.lineTo(10, 14);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#7a9ab0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(14, 0);
    ctx.moveTo(-7, -10);
    ctx.lineTo(-9, 14);
    ctx.stroke();
  }
  ctx.restore();
}

/** The hotspot glints: small pulsing dots that say "you can use this". */
function drawHotspots(ctx, state) {
  const t = state.time;
  ctx.textAlign = "center";
  for (const h of hotspotsOf(state)) {
    const gx = h.cx;
    const gy = h.cy - h.h / 2 + 8;
    const pulse = 0.6 + Math.sin(t * 3 + h.cx) * 0.4;
    ctx.save();
    ctx.globalAlpha = 0.45 + pulse * 0.4;
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(gx, gy, 5 + pulse * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(gx, gy, 11 + pulse * 4, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    const showLabel = state.showAllLabels || state.hover === h.id;
    if (showLabel) {
      ctx.font = "bold 14px Georgia, serif";
      const label = `${h.verb} ${h.label}`;
      const w = ctx.measureText(label).width + 20;
      const lx = Math.max(70, Math.min(VIEW_W - 70, gx));
      const ly = gy - 26;
      ctx.fillStyle = "rgba(20,16,30,0.88)";
      ctx.beginPath();
      ctx.roundRect(lx - w / 2, ly - 13, w, 24, 12);
      ctx.fill();
      ctx.fillStyle = GOLD;
      ctx.fillText(label, lx, ly + 4);
    }
    if (state.hover === h.id) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,202,106,0.7)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(h.cx - h.w / 2, h.cy - h.h / 2, h.w, h.h);
      ctx.restore();
    }
  }
}

/** The top bar: the objective on the left, the scene on the right. */
function drawHud(ctx, state) {
  ctx.fillStyle = "rgba(16,12,26,0.72)";
  ctx.fillRect(0, 0, VIEW_W, 44);
  ctx.fillStyle = CREAM;
  ctx.font = "15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(currentObjective(state), 18, 28);
  ctx.textAlign = "right";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 15px Georgia, serif";
  const sceneName = { village: "Mirell — Cliff Path", workshop: "Old Workshop", lantern: "Lantern Room" }[state.scene];
  ctx.fillText(sceneName, VIEW_W - 18, 28);
}

/** The dialogue box: portrait, speaker name, wrapped text. */
function drawDialogue(ctx, state) {
  const line = currentLine(state);
  if (!line) return;
  const box = { x: 90, y: 478, w: 1100, h: 132 };
  ctx.fillStyle = "rgba(16,12,26,0.92)";
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 14);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Portrait: a little painted face.
  const px = box.x + 62;
  const py = box.y + 62;
  ctx.fillStyle = line.speaker === "Maren" ? "#6b4a7a" : "#2e7f7a";
  ctx.beginPath();
  ctx.arc(px, py, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f2c89b";
  ctx.beginPath();
  ctx.arc(px, py - 2, 24, 0, Math.PI * 2);
  ctx.fill();
  if (line.speaker === "Maren") {
    ctx.fillStyle = "#cfcfcf";
    ctx.beginPath();
    ctx.arc(px - 2, py - 22, 12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#2e7f7a";
    ctx.beginPath();
    ctx.arc(px, py - 12, 25, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillStyle = "#241a2e";
  ctx.fillRect(px - 10, py - 4, 3, 3);
  ctx.fillRect(px + 7, py - 4, 3, 3);
  // Name and text.
  ctx.textAlign = "left";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(line.speaker, box.x + 122, box.y + 34);
  ctx.fillStyle = "#f5eedd";
  ctx.font = "18px Georgia, serif";
  const lines = wrapText(ctx, line.text, box.w - 160);
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, box.x + 122, box.y + 62 + i * 26));
  if (state.dialogue.length > 1) {
    ctx.fillStyle = GOLD;
    ctx.font = "13px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText("click to continue ▼", box.x + box.w - 18, box.y + box.h - 14);
  }
}

/** The inventory strip along the bottom, with its slots and item pictures. */
function drawInventory(ctx, state) {
  ctx.fillStyle = "rgba(16,12,26,0.85)";
  ctx.fillRect(0, VIEW_H - 84, VIEW_W, 84);
  ctx.fillStyle = GOLD;
  ctx.font = "bold 12px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("INVENTORY", STRIP.x, STRIP.y - 8);
  for (let slot = 0; slot < STRIP.slots; slot++) {
    const sx = STRIP.x + slot * (STRIP.slot + STRIP.gap);
    const sy = STRIP.y;
    const id = itemInSlot(state, slot);
    ctx.fillStyle = state.selected === id && id ? "rgba(255,202,106,0.25)" : "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.roundRect(sx, sy, STRIP.slot, STRIP.slot, 10);
    ctx.fill();
    ctx.strokeStyle = state.selected === id && id ? GOLD : "rgba(255,255,255,0.25)";
    ctx.lineWidth = state.selected === id && id ? 3 : 1;
    ctx.stroke();
    if (id) drawItemIcon(ctx, id, sx + STRIP.slot / 2, sy + STRIP.slot / 2, 44);
  }
  // The selected item's name, so the player knows what they hold up.
  const held = state.selected ? ITEMS[state.selected] : null;
  ctx.textAlign = "left";
  if (held) {
    ctx.fillStyle = GOLD;
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText(held.name, 560, STRIP.y + 26);
    ctx.fillStyle = "#cfc4ae";
    ctx.font = "13px Georgia, serif";
    ctx.fillText(held.blurb, 560, STRIP.y + 48);
  } else if (state.inventory.length === 0) {
    ctx.fillStyle = "#8a7f6e";
    ctx.font = "13px Georgia, serif";
    ctx.fillText("Nothing yet — click things in the scene to pick them up.", 560, STRIP.y + 40);
  }
}

/** The win screen: dawn breaks, and the festival is saved. */
function drawWin(ctx, state) {
  if (!state.flags.won) return;
  const age = state.time - state.wonAt;
  const alpha = Math.min(1, age / 1.2);
  ctx.save();
  ctx.globalAlpha = alpha * 0.45;
  const dawn = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  dawn.addColorStop(0, "#f7b267");
  dawn.addColorStop(1, "#e8734a");
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(16,12,26,0.88)";
  ctx.beginPath();
  ctx.roundRect(300, 60, 680, 270, 18);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText("The Lantern Burns Again", 640, 140);
  ctx.fillStyle = "#f5eedd";
  ctx.font = "19px Georgia, serif";
  ctx.fillText("Dawn breaks over Mirell, and the boats turn for home.", 640, 188);
  ctx.fillText("The Tide Festival is saved — and Wren kept her promise.", 640, 218);
  ctx.fillStyle = "#cfc4ae";
  ctx.font = "16px Georgia, serif";
  ctx.fillText(`Finished in ${playTime(state)}  •  ${state.inventory.length} keepsakes in the strip`, 640, 262);
  ctx.fillStyle = GOLD;
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText("Click anywhere to play again", 640, 305);
  ctx.restore();
}

/** The little label that follows the mouse when an item is held up. */
function drawCursorLabel(ctx, state) {
  const held = state.selected ? ITEMS[state.selected] : null;
  if (!held) return;
  const { x, y } = state.mouse;
  if (x < 0 || y < 0) return;
  ctx.font = "bold 14px Georgia, serif";
  const label = `Use ${held.name}`;
  const w = ctx.measureText(label).width + 20;
  ctx.fillStyle = "rgba(20,16,30,0.9)";
  ctx.beginPath();
  ctx.roundRect(x + 16, y - 30, w, 24, 12);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.textAlign = "left";
  ctx.fillText(label, x + 26, y - 13);
}

/** One whole frame of the game. */
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.scene === "village") paintVillage(ctx, state);
  else if (state.scene === "workshop") paintWorkshop(ctx, state);
  else paintLantern(ctx, state);
  drawWren(ctx, state);
  drawHotspots(ctx, state);
  drawHud(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawCursorLabel(ctx, state);
  drawWin(ctx, state);
}
