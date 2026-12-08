import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const SRC = 'imagini';
const OUT = 'img';
const sursa = (ora) => `${SRC}/ChatGPT Image Dec 8, 2026, ${ora} PM.png`;

const WEBP = [
  ['01_12_41', 'hero.webp', 2000],
  ['01_12_21', 'birou.webp', 1800],
  ['01_12_49', 'kia.webp', 1200],
  ['01_13_04', 'drone.webp', 1200],
  ['01_13_11', 'lasertag.webp', 1200],
  ['01_13_18', 'numin.webp', 1200],
  ['01_13_22', 'echipa.webp', 1400],
  ['01_13_32', 'analiza.webp', 900],
];

await mkdir(OUT, { recursive: true });
for (const [ora, dest, latime] of WEBP) {
  await sharp(sursa(ora))
    .resize({ width: latime, withoutEnlargement: true })
    .webp({ quality: 76 })
    .toFile(`${OUT}/${dest}`);
  console.log('scris', dest);
}
await sharp(sursa('01_13_47'))
  .resize(1200, 630, { fit: 'cover', position: 'left' })
  .jpeg({ quality: 82 })
  .toFile(`${OUT}/og.jpg`);
console.log('scris og.jpg');
