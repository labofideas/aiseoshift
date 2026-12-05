// Rebuild: node scripts/editorial-images/november-2026-core-update-blog-traffic-drop/render.mjs
// Feature card shows TJ Digital's published page-type figures (70 client sites). The inline image is a coded mockup with sample numbers.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const slug = 'november-2026-core-update-blog-traffic-drop';
const alt = 'Thumbnail reading Blogs lost, store pages won, with a bar chart of click changes by page type after the November 2026 core update from one agency\'s 70 client sites: blog posts -13%, homepage -3%, service -1%, product +6%, category +21%.';
const inlineCount = 1;

const out = (name) => fileURLToPath(new URL(`../../../public/images/posts/${name}`, import.meta.url));
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);

const browser = await chromium.launch({ headless: true, executablePath });
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  await page.setContent(await readFile(new URL('./artwork.html', import.meta.url), 'utf8'));
  await page.evaluate(() => document.fonts.ready);

  const png = await page.locator('#feature').screenshot();
  const info = await sharp(png).webp({ quality: 86 }).toFile(out(`${slug}-feature.webp`));
  const hero = { src: `/images/posts/${slug}-feature.webp`, width: info.width, height: info.height, bytes: info.size, alt };
  const og = await sharp(png).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 86, mozjpeg: true }).toFile(out(`${slug}-feature-og.jpg`));

  for (let n = 1; n <= inlineCount; n++) {
    const shot = await page.locator(`#inline${n}`).screenshot();
    const i = await sharp(shot).webp({ quality: 88 }).toFile(out(`${slug}-inline-${n}.webp`));
    console.log(`inline-${n}`, i.width, i.height, i.size);
  }

  // Coordinator merges this into src/data/image-manifest.json.
  const entry = { [slug]: { hero, og: { src: `/images/posts/${slug}-feature-og.jpg`, width: og.width, height: og.height, bytes: og.size, alt } } };
  await writeFile(new URL('./manifest-entry.json', import.meta.url), JSON.stringify(entry, null, '\t') + '\n');
  console.log(entry);
} finally { await browser.close(); }
