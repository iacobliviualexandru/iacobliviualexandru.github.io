// Builds img/ascension.webp from the club app's own background and crest.
// Usage: node tools/ascension-image.mjs <hero.webp> <crest.png>
import sharp from 'sharp';
const [hero, crest] = process.argv.slice(2);
const W = 1200, H = 675;
const bg = await sharp(hero).resize(W, H, { fit: 'cover' }).modulate({ brightness: 0.55 }).toBuffer();
const logo = await sharp(crest).resize(420, 420).toBuffer();
await sharp(bg)
  .composite([{ input: logo, left: Math.round((W - 420) / 2), top: Math.round((H - 420) / 2) }])
  .webp({ quality: 76 })
  .toFile('img/ascension.webp');
console.log('scris img/ascension.webp');
