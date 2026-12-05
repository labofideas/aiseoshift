// Rebuild: node scripts/editorial-images/does-ai-traffic-convert-better/render.mjs
// All images are coded illustrations or mockups with sample data, not screenshots of a real account or site.
// Writes manifest-entry.json next to this file; the coordinator merges it into src/data/image-manifest.json.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const slug = 'does-ai-traffic-convert-better';
const out = (name) => fileURLToPath(new URL(`../../../public/images/posts/${name}`, import.meta.url));
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);

const browser = await chromium.launch({ headless: true, executablePath });
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  await page.setContent(await readFile(new URL('./artwork.html', import.meta.url), 'utf8'));
  await page.evaluate(() => document.fonts.ready);

  const png = await page.locator('#feature').screenshot();
  const info = await sharp(png).webp({ quality: 86 }).toFile(out(`${slug}-feature.webp`));
  const alt = 'Thumbnail reading AI visitors buy more?, with a Cyber Monday 2026 badge and a card of Adobe figures: AI traffic converted 72 percent better and earned 103 percent more revenue per visit than other traffic.';
  const hero = { src: `/images/posts/${slug}-feature.webp`, width: info.width, height: info.height, bytes: info.size, alt };
  const og = await sharp(png).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 86, mozjpeg: true }).toFile(out(`${slug}-feature-og.jpg`));

  for (const n of [1, 2]) {
    const shot = await page.locator(`#inline${n}`).screenshot();
    const i = await sharp(shot).webp({ quality: 88 }).toFile(out(`${slug}-inline-${n}.webp`));
    console.log(`inline-${n}`, i.width, i.height, i.size);
  }

  const entry = { [slug]: { hero, og: { src: `/images/posts/${slug}-feature-og.jpg`, width: og.width, height: og.height, bytes: og.size, alt } } };
  await writeFile(new URL('./manifest-entry.json', import.meta.url), JSON.stringify(entry, null, '\t') + '\n');
  console.log(hero);
} finally { await browser.close(); }
