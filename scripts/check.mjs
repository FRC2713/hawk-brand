import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname, relative } from 'node:path';

const html = await readFile('dist/index.html','utf8');
const normalize = text => text.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/<\/?(?:p|div|h[1-6]|td|th|tr|table|br)\b[^>]*>/g,' ').replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&quot;','\"').replaceAll('&lt;','<').replaceAll('&gt;','>').replace(/[|#*_`]/g,'').replace(/\s+/g,' ').trim();
const guide = normalize(await readFile('BRAND.md','utf8'));
const sourceParagraphs = JSON.parse(await readFile('sources/wording.json','utf8'));
for (const paragraph of sourceParagraphs) assert(guide.includes(normalize(paragraph)),`Source wording changed: ${paragraph}`);
assert.equal((html.match(/class="guide-section"/g)||[]).length,14,'Keep all fourteen source sections');
for (const file of await readdir('dist',{recursive:true})) {
 if (!/\.(?:html|md|txt|json|css|js|svg)$/.test(file)) continue;
 assert(!/(?:docs|drive)\.google\.com/i.test(await readFile(`dist/${file}`,'utf8')),`Internal link in public file: ${file}`);
}
const visibleHexValues=html.replace(/<[^>]*>/g,' ').match(/#[0-9a-fA-F]{6}\b/g)||[];
assert(visibleHexValues.length>0,'Expected HEX values in the source guide');
assert.equal((html.match(/class="hex-patch"/g)||[]).length,visibleHexValues.length,'Every visible HEX value needs a color patch');
assert(!/class="chiclet[^>]*>[^<]*_/.test(html),'Chiclets use padding, not underscores');
assert(!/<em>(?:NOT SET YET|NOT VERIFIED|TBD)<\/em>/.test(html),'Unset values need a status chiclet');
assert(!html.includes('{{'), 'Unexpanded template token');
assert(!html.includes('<!-- palette -->'), 'Unexpanded palette');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'Duplicate HTML anchors');
let links = 0;
async function checkTarget(url, from) {
  if (/^(https?:|mailto:|data:)/.test(url)) return;
  const [path,hash] = url.split('#');
  assert(!path.startsWith('/'),'Use relative URLs for the GitHub Pages project path');
  const target = resolve(dirname(from),decodeURIComponent(path || relative(dirname(from),'dist/index.html')));
  assert(!relative(resolve('dist'),target).startsWith('..'),`Link escapes dist: ${url}`);
  assert((await stat(target)).isFile(),`Missing link target ${target}`);
  if (hash && target.endsWith('index.html')) assert(ids.includes(hash),`Missing anchor #${hash}`);
  links++;
}
for (const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) await checkTarget(url,'dist/index.html');
for (const cssFile of ['dist/styles.css','dist/brand/tokens.css']) {
 const css=await readFile(cssFile,'utf8');
 for (const [,url] of css.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) await checkTarget(url,cssFile);
}
const manifest=JSON.parse(await readFile('assets/manifest.json','utf8'));
assert.equal(manifest.filter(x=>x.path.endsWith('.svg')).length,25,'Expected five artwork families in five colors');
assert.equal(manifest.filter(x=>x.path.endsWith('.png')).length,4,'Expected two textures in two orientations');
for(const asset of manifest) {
 const bytes=await readFile(asset.path);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256,`Changed original: ${asset.path}`);
 assert.equal(bytes.length,asset.bytes);
 assert.deepEqual(await readFile(`dist/${asset.path}`),bytes);
 if(asset.path.endsWith('.svg')) {
  const svg=bytes.toString();
  assert(!/<script|<foreignObject|\bon\w+=|(?:href|src)=["']https?:/i.test(svg),`Active SVG content: ${asset.path}`);
  assert(asset.fills.length > 0,`Fill-less SVG: ${asset.path}`);
 }
}
const tokens=JSON.parse(await readFile('brand/tokens.json','utf8'));
assert.equal(Object.keys(tokens.colors).length,8);
assert.equal(tokens.colors['clear-sky'].value,'#35B7EA');
assert.equal(tokens.colors['clear-sky'].production.pantone,null,'Unverified Pantone must remain unknown');
assert.equal(tokens.colors['clear-sky'].production.pantoneStatus,'unverified');
assert.equal(tokens.colors['true-red'].production.thread,null,'Unrecorded thread must remain unknown');
assert.equal(tokens.geometry.logoClearSpaceArtworkHeightRatio,.5);
assert.equal(tokens.typography.title.family,'Barlow');
assert.equal(tokens.typography.heading.majorHeading,'Barlow');
assert.equal(tokens.typography.display.family,'Barlow Condensed');
const provenance=JSON.parse(await readFile('sources/provenance.json','utf8'));
assert.equal(createHash('sha256').update(await readFile('assets/fonts/sf-sports-night.ttf')).digest('hex'),provenance.fonts.sfSportsNight.sha256);
for (const p of ['BRAND.md','agents/hawk-apps.md','llms.txt','llms-full.txt','sources/provenance.json','sources/brand-reference.md']) assert((await stat(`dist/${p}`)).size>100);
const css=await readFile('brand/tokens.css','utf8');
assert(!css.includes('SF Sports Night'),'SF Sports Night is not a web or app font');
for (const [key,color] of Object.entries(tokens.colors)) assert(css.includes(`--hawk-${key}: ${color.value};`));
console.log(`Checked ${sourceParagraphs.length} original source passages, ${links} local links and font URLs, unique anchors, ${manifest.length} original asset hashes, the SF Sports Night file, and agent downloads.`);
