import { createHash } from "node:crypto";
import { access, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import config from "../app/lib/image-config.json" with { type: "json" };

const root = fileURLToPath(new URL("../", import.meta.url));
const widths = [...config.imageSizes, ...config.deviceSizes];
const manifest = {};
const jobs = [];
for (const folder of ["portfolio", "team"]) {
  for (const file of (await readdir(path.join(root, "public", folder))).sort()) {
    if (/\.(jpe?g|png|webp)$/i.test(file)) jobs.push({ folder, file });
  }
}
let created = 0;
let reused = 0;
// Bound CPU/memory on the production build machine; no service credentials or
// network calls are needed. Original photos are never modified.
sharp.concurrency(1);
async function prepare({ folder, file }) {
  const source = await readFile(path.join(root, "public", folder, file));
  const hash = createHash("sha256").update(source).update(JSON.stringify(config)).digest("hex").slice(0, 16);
  const stem = path.parse(file).name;
  const base = `/photos/${config.version}/${folder}/${stem}-${hash}`;
  manifest[`/${folder}/${file}`] = base;
  await mkdir(path.join(root, "public", "photos", config.version, folder), { recursive: true });
  for (const width of widths) {
    const destination = path.join(root, "public", `${base}-${width}.webp`);
    try { await access(destination); reused++; continue; } catch { /* Generate missing variants. */ }
    const temporary = `${destination}.tmp`;
    await sharp(source).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: config.quality }).toFile(temporary);
    await rename(temporary, destination);
    created++;
  }
}
let cursor = 0;
await Promise.all(Array.from({ length: 4 }, async () => {
  while (cursor < jobs.length) await prepare(jobs[cursor++]);
}));
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(path.join(root, "app/lib/generated-image-manifest.json"), JSON.stringify(sorted, null, 2) + "\n");
console.log(`Prepared ${jobs.length} photographs: ${created} generated variants, ${reused} reused.`);
