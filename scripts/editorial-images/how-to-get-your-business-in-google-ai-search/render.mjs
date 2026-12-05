// Rebuild: node scripts/editorial-images/how-to-get-your-business-in-google-ai-search/render.mjs
// Both images are illustrations of a hypothetical bakery, not screenshots of a real AI Mode answer.
// Writes manifest-entry.json next to this file; the coordinator merges it into src/data/image-manifest.json.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const slug = 'how-to-get-your-business-in-google-ai-search';
const out = (name) => fileURLToPath(new URL(`../../../public/images/posts/${name}`, import.meta.url));
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);

const browser = await chromium.launch({ headless: true, executablePath });
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  await page.setContent(await readFile(new URL('./artwork.html', import.meta.url), 'utf8'));
  await page.evaluate(() => document.fonts.ready);

  const png = await page.locator('#feature').screenshot();
  const info = await sharp(png).webp({ quality: 86 }).toFile(out(`${slug}-feature.webp`));
  const alt = 'Thumbnail reading get your business heard in AI search, with an illustrated AI Mode answer about a bakery built from its website, real photos, an Instagram reel, a forum reply and its Business Profile, and paid fake praise crossed out.';
  const hero = { src: `/images/posts/${slug}-feature.webp`, width: info.width, height: info.height, bytes: info.size, alt };
  const og = await sharp(png).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 86, mozjpeg: true }).toFile(out(`${slug}-feature-og.jpg`));

  for (const n of [1]) {
    const shot = await page.locator(`#inline${n}`).screenshot();
    const i = await sharp(shot).webp({ quality: 88 }).toFile(out(`${slug}-inline-${n}.webp`));
    console.log(`inline-${n}`, i.width, i.height, i.size);
  }

  const entry = { [slug]: { hero, og: { src: `/images/posts/${slug}-feature-og.jpg`, width: og.width, height: og.height, bytes: og.size, alt } } };
  await writeFile(new URL('./manifest-entry.json', import.meta.url), JSON.stringify(entry, null, '\t') + '\n');
  console.log(entry);
} finally { await browser.close(); }
