// Mara's Lamp — delivery program for the make.fun point-and-click game bounty.
//
// Node 22 runs this file directly. The game itself is the plain static tree in game/;
// this program simply copies game/ and screenshots/ into the output directory and writes
// dossier.json, the compact description the judge reads, using the kit's vendored builder.
// Nothing here needs a third-party package, and the browser loads nothing over the network.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The grader's published limits. Staying under them locally means the sandbox run
// cannot be refused for size; the game tree is deliberately tiny anyway.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(destination, { recursive: true });
cpSync(join(here, 'game'), join(destination, 'game'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(destination, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(destination, limits);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`dossier.json: ${Buffer.byteLength(dossier)} bytes`);
} catch (problem) {
  if (!(problem instanceof DossierError)) throw problem;
  console.error(describeRefusals(destination, problem));
  process.exitCode = 1;
}

// Explain every size/shape violation at once. buildDossier stops at the first one,
// so this walk repeats its rules to give a complete, actionable report.
function describeRefusals(root: string, first: Error): string {
  const found: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');
  const capFor = (name: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (limits as unknown as Record<string, number | undefined>)[`game_${name}`];

  const isDir = (path: string): boolean => {
    try { return lstatSync(path).isDirectory(); } catch { return false; }
  };
  const entriesIn = (path: string): { name: string; dirent: ReturnType<typeof readdirSync>[number] }[] => {
    try { return readdirSync(path, { withFileTypes: true }).map((d) => ({ name: d.name, dirent: d })); }
    catch { found.push(`dossier: cannot list ${path}`); return []; }
  };

  const gameRoot = join(root, 'game');
  const maxEntries = capFor('max_files') ?? Infinity;
  const maxBytes = capFor('max_bytes') ?? Infinity;
  const maxPath = capFor('path_max_bytes') ?? 1000;

  if (!isDir(gameRoot)) {
    found.push('dossier: game/ is missing or not a directory');
  } else {
    let count = 0;
    let totalBytes = 0;
    const perTop = new Map<string, number>();
    const dirs: string[] = [];
    const stack: string[] = [''];

    while (stack.length) {
      const rel = stack.pop()!;
      const absolute = rel === '' ? gameRoot : join(gameRoot, rel);
      for (const { name, dirent } of entriesIn(absolute)) {
        const relPath = rel === '' ? name : `${rel}/${name}`;
        count++;
        const top = relPath.split('/')[0]!;
        perTop.set(top, (perTop.get(top) ?? 0) + 1);
        if (Buffer.byteLength(relPath) > maxPath) {
          found.push(`dossier cap: game/${relPath} path too long`);
        }
        const stat = lstatSync(join(gameRoot, relPath));
        if (dirent.isDirectory()) {
          dirs.push(relPath);
          stack.push(relPath);
        } else if (dirent.isFile()) {
          totalBytes += stat.size;
        } else {
          found.push(`dossier: game/${relPath} is a link or special file`);
        }
      }
    }

    if (count > maxEntries) {
      const worst = [...perTop].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} (${fmt(v)})`);
      found.push(`dossier cap: game/ has ${fmt(count)} entries (max ${fmt(maxEntries)}); most in ${worst.join(', ')}`);
    }
    if (totalBytes > maxBytes) {
      found.push(`dossier cap: game/ totals ${fmt(totalBytes)} bytes (max ${fmt(maxBytes)})`);
    }
    if (dirs.includes('index.html')) found.push('dossier: game/index.html is a directory');
    else if (!existsSync(join(gameRoot, 'index.html'))) found.push('dossier: game/index.html is missing');
  }

  const shotRoot = join(root, 'screenshots');
  if (!isDir(shotRoot)) {
    found.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const names = entriesIn(shotRoot)
      .filter((e) => e.dirent.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (!names.length) found.push('dossier: screenshots/ has no image');
    if (names.length > 4) found.push(`dossier cap: screenshots/ has ${names.length} images (max 4): ${names.join(', ')}`);
    for (const name of names) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: bad screenshot name ${name}`);
      }
      const size = lstatSync(join(shotRoot, name)).size;
      if (size > 262144) found.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max 262144)`);
      const head = Buffer.alloc(8);
      const fd = openSync(join(shotRoot, name), 'r');
      try { readSync(fd, head, 0, 8, 0); } finally { closeSync(fd); }
      const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is not a PNG or JPEG`);
      }
    }
  }

  if (!found.length) return `main.ts: no dossier written: ${first.message}`;
  return [
    `main.ts: buildDossier refused (${found.length} ${found.length === 1 ? 'reason' : 'reasons'}):`,
    ...found.map((line) => `  ${line}`),
    `(builder stopped at: ${first.message})`,
  ].join('\n');
}
