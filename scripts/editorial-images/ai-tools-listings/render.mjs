// Series hero for the "Best AI ... in 2027" listings.
// Usage: node scripts/editorial-images/ai-tools-listings/render.mjs <slug> [<slug>...]
// Reads specs.json: { "<slug>": { "topic": "AI Headshot Generators", "count": 10, "tools": ["A","B","C","D"] } }
import { chromium } from 'playwright';
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const specs = JSON.parse(await readFile(new URL('./specs.json', import.meta.url), 'utf8'));
const slugs = process.argv.slice(2);
if (!slugs.length) throw new Error('Pass at least one slug');
const out = (name) => fileURLToPath(new URL(`../../../public/images/posts/${name}`, import.meta.url));
const executablePath = process.env.CHROMIUM_PATH || (existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined);
const manifestPath = new URL('../../../src/data/image-manifest.json', import.meta.url);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));

const browser = await chromium.launch({ headless: true, executablePath });
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  const html = await readFile(new URL('./artwork.html', import.meta.url), 'utf8');
  for (const slug of slugs) {
    const s = specs[slug];
    if (!s) throw new Error(`No spec for ${slug}`);
    await page.setContent(html);
    await page.evaluate(({ topic, count, tools }) => {
      document.getElementById('num').textContent = count;
      const h1 = document.getElementById('h1');
      h1.textContent = `Best ${topic}`;
      if (topic.length > 26) h1.style.fontSize = '52px';
      document.getElementById('list').innerHTML = tools.slice(0, 4).map((t, i) => `<li><i>${i + 1}</i>${t.replace(/</g, '&lt;')}</li>`).join('');
      document.getElementById('more').textContent = count > 4 ? `+ ${count - 4} more compared` : '';
    }, s);
    await page.evaluate(() => document.fonts.ready);
    const png = await page.locator('#feature').screenshot();
    const info = await sharp(png).webp({ quality: 86 }).toFile(out(`${slug}-feature.webp`));
    const og = await sharp(png).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 86, mozjpeg: true }).toFile(out(`${slug}-feature-og.jpg`));
    const alt = `Thumbnail for the ${s.count} best ${s.topic} in 2027, listing ${s.tools.slice(0, 3).join(', ')} at the top.`;
    manifest[slug] = {
      hero: { src: `/images/posts/${slug}-feature.webp`, width: info.width, height: info.height, bytes: info.size, alt },
      og: { src: `/images/posts/${slug}-feature-og.jpg`, width: og.width, height: og.height, bytes: og.size, alt },
    };
    console.log(slug, info.size, og.size);
  }
  await writeFile(manifestPath, JSON.stringify(manifest, null, '\t') + '\n');
} finally { await browser.close(); }
