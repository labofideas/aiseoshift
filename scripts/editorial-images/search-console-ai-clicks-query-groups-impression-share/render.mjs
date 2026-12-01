// Rebuild: node scripts/editorial-images/search-console-ai-clicks-query-groups-impression-share/render.mjs
// All four images are coded mockups with sample numbers, not screenshots of a real Search Console account.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const slug = 'search-console-ai-clicks-query-groups-impression-share';
const out = (name) => fileURLToPath(new URL(`../../../public/images/posts/${name}`, import.meta.url));
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);

const browser = await chromium.launch({ headless: true, executablePath });
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  await page.setContent(await readFile(new URL('./artwork.html', import.meta.url), 'utf8'));
  await page.evaluate(() => document.fonts.ready);

  // Feature + OG
  const png = await page.locator('#feature').screenshot();
  const info = await sharp(png).webp({ quality: 86 }).toFile(out(`${slug}-feature.webp`));
  const alt = 'Thumbnail reading AI clicks are finally in GSC, with a mockup report card showing AI clicks, impressions and AI CTR tiles marked new.';
  const hero = { src: `/images/posts/${slug}-feature.webp`, width: info.width, height: info.height, bytes: info.size, alt };
  const og = await sharp(png).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 86, mozjpeg: true }).toFile(out(`${slug}-feature-og.jpg`));

  // Inline graphics
  for (const n of [1, 2, 3]) {
    const shot = await page.locator(`#inline${n}`).screenshot();
    const i = await sharp(shot).webp({ quality: 88 }).toFile(out(`${slug}-inline-${n}.webp`));
    console.log(`inline-${n}`, i.width, i.height, i.size);
  }

  const manifestPath = new URL('../../../src/data/image-manifest.json', import.meta.url);
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  manifest[slug] = { hero, og: { src: `/images/posts/${slug}-feature-og.jpg`, width: og.width, height: og.height, bytes: og.size, alt } };
  await writeFile(manifestPath, JSON.stringify(manifest, null, '\t') + '\n');
  console.log(hero);
} finally { await browser.close(); }
