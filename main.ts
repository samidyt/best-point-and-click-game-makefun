// Emberlight hand-in (Node 22, standard library only).
//
// Copies this repository's game/ and screenshots/ into the output directory
// and writes /output/dossier.json with the vendored make.fun library, so the
// sealed scorer can gate the entry and the judge can read it.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output; inside the
// grader it is unset and /output is used. The program runs twice and both
// runs must write the same bytes, so every step below is a plain copy of
// files that already exist — nothing here is generated, timestamped or
// random.

import { cpSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

// Where this file lives is the repository root; the game and the screenshots
// sit beside it.
const REPO_ROOT = fileURLToPath(new URL(".", import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The caps the scorer enforces on this competition's hand-in.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Remove a directory tree if it is there, then recreate it empty. */
function emptyDir(path: string): void {
  rmSync(path, { recursive: true, force: true });
  mkdirSync(path, { recursive: true });
}

/** Count the plain files and their bytes under a directory, recursively. */
function tallyTree(root: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) {
        files += 1;
        bytes += statSync(path).size;
      }
    }
  };
  walk(root);
  return { files, bytes };
}

/** Copy one of the repository's hand-in folders into the output directory. */
function handInFolder(name: string): void {
  const from = join(REPO_ROOT, name);
  const to = join(OUTPUT_DIR, name);
  emptyDir(to);
  cpSync(from, to, { recursive: true });
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  handInFolder("game");
  handInFolder("screenshots");

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(OUTPUT_DIR, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  writeFileSync(join(OUTPUT_DIR, "dossier.json"), dossier);

  const game = tallyTree(join(OUTPUT_DIR, "game"));
  const shots = tallyTree(join(OUTPUT_DIR, "screenshots"));
  console.log(
    `main.ts: hand-in complete — game/ ${game.files} files, ${game.bytes} bytes; ` +
      `screenshots/ ${shots.files} files, ${shots.bytes} bytes; ` +
      `dossier.json ${dossier.byteLength} bytes`,
  );
}

main();
