import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname, relative } from 'node:path';

const html = await readFile('dist/index.html','utf8');
const normalize = text => text.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/<\/?(?:p|div|h[1-6]|td|th|tr|table|br)\b[^>]*>/g,' ').replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&quot;','\"').replaceAll('&lt;','<').replaceAll('&gt;','>').replace(/[|#*_`]/g,'').replace(/\s+/g,' ').trim();
const guide = normalize(await readFile('BRAND.md','utf8'));
const sourceParagraphs = JSON.parse(await readFile('sources/wording.json','utf8'));
for (const paragraph of sourceParagraphs) assert(guide.includes(normalize(paragraph)),`Source wording changed: ${paragraph}`);
const page = normalize(html.replaceAll('&#39;',"'").replace(/<(?:li|section|nav|small|label)\b/g,' $&'));
// The site folds the section 8 file table into the logo cards, so its headings and repeated labels are not shown.
const foldedIntoCards = new Set(['Logo files','FILE NAME','COLORS','Red, black, white, grey, charcoal','Wing R Mark, double wing','Wing R Mark, single wing']);
// Section 6 merges the source's two font tables into one, so their old headings and combined cells are not shown word for word.
const mergedFontCells = new Set(['FAMILY','CUTS WE USE','ROLE','SOURCE','Bold Italic, Semi Bold, Normal','All headings, subtitles, table headers','Google Fonts — add via More fonts','Display on slides and print only, 36 pt and up','Normal, Semi Bold','Body copy, captions, table cells','Built into Docs and Slides','Normal, Bold','Numbers only: scores, times, dimensions — tabular figures','Not available for Google Products, Install from 0.1_Fonts','Univers (district font)','Not used — licensed, unavailable in Google Workspace','Substituted by Barlow / Open Sans','Barlow Bold, 28pt','Barlow Regular, 14pt','Barlow Bold Italic, ALL CAPS, 15pt','Barlow SemiBold, title case, 13 / 12 / 11pt','Open Sans Regular / SemiBold, 10.5pt min','Open Sans SemiBold, 10.5pt','Barlow Condensed Bold Italic, CAPS, 36pt+']);
for (const fact of ['Title Barlow Bold 28 pt','Subtitle Barlow Regular 14 pt','Heading 1 Barlow Bold Italic, ALL CAPS 15 pt','Heading 2 / 3 / 4 Barlow SemiBold, title case 13 / 12 / 11 pt','Body Open Sans Regular / SemiBold 10.5 pt min','Caption / label Open Sans SemiBold 10.5 pt','Display Barlow Condensed Bold Italic, CAPS 36 pt+','Figures Roboto Mono Regular / Bold, tabular','Table headers also use Barlow','Install SF Sports Night from 0.1Fonts']) assert(page.includes(fact),`Font rule missing from the site: ${fact}`);
for (const paragraph of sourceParagraphs) assert(foldedIntoCards.has(paragraph)||mergedFontCells.has(paragraph)||page.includes(normalize(paragraph).replace('(not designed yet)','not designed yet')),`Source wording missing from the site: ${paragraph}`);
assert.equal((html.match(/class="guide-section"/g)||[]).length,13,'Keep all thirteen source sections');
for (const file of await readdir('dist',{recursive:true})) {
 if (!/\.(?:html|md|txt|json|css|js|svg)$/.test(file)) continue;
 // Team links are fine to publish, because Google controls who can open them. Keep them free of account and tracking details.
 for (const [url] of (await readFile(`dist/${file}`,'utf8')).matchAll(/https?:\/\/(?:docs|drive)\.google\.com[^\s"')<>`]*/g)) assert(/^https:\/\/(?:drive\.google\.com\/drive\/folders\/[\w-]+|docs\.google\.com\/(?:document|presentation|spreadsheets|forms)\/d\/[\w-]+\/preview)$/.test(url),`Use a plain folder link or a /preview file link in ${file}: ${url}`);
}
const visibleHexValues=html.replace(/<[^>]*>/g,' ').match(/#[0-9a-fA-F]{6}\b/g)||[];
assert(visibleHexValues.length>0,'Expected HEX values in the source guide');
assert.equal((html.match(/class="hex-patch"/g)||[]).length,visibleHexValues.length,'Every visible HEX value needs a color patch');
assert(/Wing R \+ 2713 Mark<\/strong> <strong class="chiclet chiclet-open">not designed yet</.test(html),'The planned mark needs its status chiclet');
assert(!/class="chiclet[^>]*>[^<]*_/.test(html),'Chiclets use padding, not underscores');
assert(!/<em>(?:NOT SET YET|NOT VERIFIED|TBD)<\/em>/.test(html),'Unset values need a status chiclet');
assert.equal((html.match(/class="contrast-sample"/g)||[]).length,(html.match(/Aa 24/g)||[]).length,'Every contrast sample needs its colors');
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
assert(!/<a\b[^>]*cobrand-first-lockup/.test(html),'The FIRST lockup is shown for reference only, without a download');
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
assert.equal(createHash('sha256').update(await readFile('dist/images/cobrand-first-lockup.png')).digest('hex'),provenance.displayOnlyArtwork.sha256,'Changed original: FIRST lockup');
for (const {path,sha256} of provenance.exampleImages) {
 assert.equal(createHash('sha256').update(await readFile(path.replace('site/','dist/'))).digest('hex'),sha256,`Changed original: ${path}`);
 assert(html.includes(path.replace('site/','')),`Example not shown on the site: ${path}`);
}
const [,cutRight,cutLeft]=html.match(/class="band" points="0,0 840,0 840,([\d.]+) 0,([\d.]+)"/);
assert(Math.abs(Math.atan((cutLeft-cutRight)/840)*180/Math.PI-10)<.01,'The angled header example must follow the 10 degree rule');
assert.equal((html.match(/callout-rail /g)||[]).length,6,'Every callout needs its colored rail');
for (const p of ['BRAND.md','agents/hawk-apps.md','llms.txt','llms-full.txt','sources/provenance.json','sources/brand-reference.md']) assert((await stat(`dist/${p}`)).size>100);
const css=await readFile('brand/tokens.css','utf8');
assert(!css.includes('SF Sports Night'),'SF Sports Night is not a web or app font');
const siteCss=await readFile('dist/styles.css','utf8');
assert.equal((siteCss.match(/SF Sports Night/g)||[]).length,2,'SF Sports Night is loaded for one sample only');
assert.equal((html.match(/sf-sports-night-sample/g)||[]).length,1,'SF Sports Night is shown in one table cell only');
assert.equal(createHash('sha256').update(await readFile('dist/assets/fonts/sf-sports-night-LICENSE.pdf')).digest('hex'),provenance.fonts.sfSportsNight.licenseFile.sha256,'The SF Sports Night license must ship with the font');
for (const [key,color] of Object.entries(tokens.colors)) assert(css.includes(`--hawk-${key}: ${color.value};`));
console.log(`Checked ${sourceParagraphs.length} original source passages, ${links} local links and font URLs, unique anchors, ${manifest.length} original asset hashes, the SF Sports Night file, and agent downloads.`);
