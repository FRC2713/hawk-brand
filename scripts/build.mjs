import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { marked } from 'marked';

const root = new URL('../', import.meta.url);
process.chdir(root.pathname);
const read = p => readFile(p, 'utf8');
const tokens = JSON.parse(await read('brand/tokens.json'));
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fontFaces = Object.entries({barlow:['400-normal','600-normal','700-normal','700-italic'],'barlow-condensed':['700-italic'],'open-sans':['400-normal','600-normal'],'roboto-mono':['400-normal','700-normal']}).flatMap(([family,cuts])=>cuts.map(cut=>{
  const [weight,style] = cut.split('-');
  const name = {'barlow':'Barlow','barlow-condensed':'Barlow Condensed','open-sans':'Open Sans','roboto-mono':'Roboto Mono'}[family];
  return `@font-face { font-family: '${name}'; font-style: ${style}; font-weight: ${weight}; font-display: swap; src: url('../assets/fonts/${family}-latin-${cut}.woff2') format('woff2'); }`;
})).join('\n');
const css = `/* Generated from brand/tokens.json by npm run build. */\n${fontFaces}\n:root {\n${Object.entries(tokens.colors).map(([key,c])=>`  --hawk-${key}: ${c.value};`).join('\n')}\n  --hawk-font-heading: 'Barlow', Arial, sans-serif;\n  --hawk-font-major-heading: 'Barlow', Arial, sans-serif;\n  --hawk-font-display: 'Barlow Condensed', 'Barlow', Arial, sans-serif;\n  --hawk-font-body: 'Open Sans', Arial, sans-serif;\n  --hawk-font-figures: 'Roboto Mono', monospace;\n  --hawk-cut-angle: ${tokens.geometry.cutAngleDegrees}deg;\n  --hawk-callout-rail: ${tokens.geometry.calloutRailPx}px;\n}\n.hawk-figures { font-family: var(--hawk-font-figures); font-variant-numeric: tabular-nums; }\n`;
await writeFile('brand/tokens.css',css);
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for (const p of ['assets','brand','agents','sources','llms.txt','AGENTS.md','BRAND.md']) await cp(p,`dist/${p}`,{recursive:true});
for (const p of ['styles.css','site.js']) await cp(`site/${p}`,`dist/${p}`);
await cp('site/images','dist/images',{recursive:true});
const markdown = await read('BRAND.md');
await writeFile('dist/llms-full.txt',`${(await read('agents/hawk-apps.md')).replaceAll('](../','](')}\n\n${await read('brand/updates.md')}\n\n${markdown}`);
const sections = markdown.split(/^## /m).slice(1).map(part=>{const n=part.indexOf('\n');const title=part.slice(0,n).trim();return {title,id:slug(title),body:part.slice(n+1).trim()};});
const nav = sections.map(s=>`<a href="#${s.id}">${esc(s.title)}</a>`).join('');
const logoColors=['red','black','white','grey','charcoal'];
// Pull a passage out of BRAND.md so the page keeps the source wording. Fail loudly if the source changes shape.
const take=(text,re,what)=>{const m=text.match(re);if(!m) throw new Error(`BRAND.md layout changed: ${what}`);return m;};
const downloads=(file,name,fileName)=>`<code class="file-name">${fileName}</code><div class="downloads" aria-label="Download ${name}"><span>SVG</span>${logoColors.map(c=>`<a href="assets/logos/${file}-${c}.svg" download>${c}</a>`).join('')}</div>`;
const logoImage=(file,name)=>`<img src="assets/logos/${file}-red.svg" alt="${name}" loading="lazy">`;
// Section 8: one card per mark with its image, description, file name, and downloads.
// The source's file table is folded into the cards; BRAND.md keeps the full table.
function logoSection(body) {
  const describe=title=>take(body,new RegExp(`<p><strong>${title}</strong></p>\\s*(<p>[\\s\\S]*?</p>)`),title)[1];
  const wordmarks=take(body,/<p><strong>Wordmark, Vertical<\/strong><\/p>[\s\S]*?(<p>&quot;RED HAWK[\s\S]*?<\/p>)[\s\S]*?(<p>The full wordmark[\s\S]*?<\/p>)/,'wordmark descriptions');
  const fileName=mark=>take(body,new RegExp(`^\\| ${mark} \\| (\\S+) \\|`,'m'),`file name for ${mark}`)[1];
  const links=(file,mark)=>downloads(file,mark,fileName(mark));
  const card=(title,files,text,downloadLinks,extra='')=>`<div class="asset-card"><div class="asset-preview ${extra}">${files}</div><div class="asset-info"><h3>${title}</h3>${text}${downloadLinks}</div></div>`;
  const cards=[
    card('2713 Numeral Mark',logoImage('2713','2713 Numeral Mark'),describe('2713 Numeral Mark'),links('2713','2713 Numeral Mark')),
    card('Wing R Mark',logoImage('wing-double','Wing R Mark, double wing')+logoImage('wing-single','Wing R Mark, single wing'),describe('Wing R Mark'),links('wing-double','Wing R Mark, double wing')+links('wing-single','Wing R Mark, single wing'),'pair'),
    card('Wordmark, Horizontal',logoImage('lockup','Wordmark, Horizontal'),wordmarks[1],links('lockup','Wordmark, Horizontal')),
    card('Wordmark, Vertical',logoImage('stacked','Wordmark, Vertical'),wordmarks[2],links('stacked','Wordmark, Vertical'),'stacked'),
  ].join('');
  const intro=take(body,/^[^\n]+/,'logo intro')[0];
  const planned=take(body,/<div class="source-layout-cell">(<p><strong>Wing R \+ 2713 Mark[\s\S]*?<\/p><p>[\s\S]*?<\/p>)<\/div>/,'planned mark')[1];
  const [,rules,files]=take(body,/(Pairing rules:[\s\S]*?)### Logo files\n\n([^\n]+)/,'logo rules');
  const [,cobrand,cobrandColors]=take(body,/^\| Our lockup with the FIRST logo \| (\S+) \| (.+?) \|$/m,'co-brand lockup');
  return `${intro}\n\n${files}\n\n<div class="asset-grid">${cards}<div class="asset-card wide"><div class="asset-preview"><img src="images/cobrand-first-lockup.png" alt="Red Hawk Robotics vertical wordmark, a thin grey divider, and the FIRST logo, side by side" width="3000" height="848" loading="lazy"></div><div class="asset-info"><h3>Our lockup with the FIRST logo</h3><p>${cobrandColors}</p><code class="file-name">${cobrand}</code></div></div></div>\n\n<div class="source-layout"><div class="source-layout-row"><div class="source-layout-cell">${planned}</div></div></div>\n\n### ${rules}`;
}
// Section 5: put each texture and its downloads in the box that describes it.
function textureSection(body) {
  for (const v of ['a','b']) {
    const V=v.toUpperCase();
    const cell=take(body,new RegExp(`<div class="source-layout-cell">(<h3><strong>Variant ${V}[\\s\\S]*?</p>)</div>`),`texture variant ${V}`);
    body=body.replace(cell[0],()=>`<div class="source-layout-cell texture-cell"><img src="assets/textures/variant-${v}-widescreen.png" alt="Texture variant ${V}" width="2000" height="1125" loading="lazy">${cell[1]}<div class="downloads" aria-label="Download variant ${V}"><span>Download PNG</span><a href="assets/textures/variant-${v}-widescreen.png" download>widescreen</a><a href="assets/textures/variant-${v}-portrait.png" download>portrait</a></div></div>`);
  }
  return body;
}
// Show unset values as status chiclets. The source pads its chiclets with underscores; the page uses real padding instead.
const chiclet=(text,state='open')=>`<strong class="chiclet chiclet-${state}">${text}</strong>`;
function statusChiclets(html) {
  const unset='NOT SET YET|NOT VERIFIED|TBD';
  return html
    .replace(/<strong class="chiclet chiclet-(\w+)">_([^<]*)_<\/strong>/g,(_,state,text)=>chiclet(text,state))
    .replace(new RegExp(`(?:<strong>)?<em>(${unset})</em>(?:</strong>)?`,'g'),(_,text)=>chiclet(text))
    .replace(/(<(?:p|li)>)(?:<strong>)?(NOT SET YET)(?:<\/strong>)?(?= means)/g,(_,tag,text)=>tag+chiclet(text))
    .replace(/(Example screenshot: )(not set yet)/g,(_,label,text)=>label+chiclet(text))
    .replace(/<strong>([^<]*?) \((not designed yet)\)<\/strong>/g,(_,name,text)=>`<strong>${name}</strong> ${chiclet(text)}`);
}
// Section 6: one font table for the source's two (by family and by role). BRAND.md keeps both source tables.
function fontTable(body) {
  const table=start=>take(body,new RegExp(`^\\| ${start}[^\\n]*\\n(?:\\|[^\\n]*\\n?)+`,'m'),`${start} table`)[0];
  const cells=text=>text.trim().split('\n').slice(2).map(row=>row.split('|').slice(1,-1).map(cell=>cell.trim()));
  const families=table('FAMILY'), roles=table('ROLE');
  const fonts={'Barlow Condensed':'display',Barlow:'barlow','Open Sans':'body','Roboto Mono':'figures'};
  const rows=cells(roles).map(([role,font,use])=>{
    const family=Object.keys(fonts).find(name=>font.startsWith(name));
    if(!family) throw new Error(`Unknown font in role table: ${font}`);
    const parts=font.split(', '), size=/\d/.test(parts.at(-1))?parts.pop().replace(/(\d)pt/,'$1 pt'):'—';
    const cut=parts[0].slice(family.length+1), style=[/^Bold/.test(cut)&&'bold',/^SemiBold/.test(cut)&&'semi-bold',/Italic/.test(cut)&&'italic',/CAPS/.test(font)&&'caps'].filter(Boolean).join(' ');
    const sample=parts.join(', ').replace(/ \/ (Semi)?Bold/,(_,semi)=>` / <span class="${semi?'semi-bold':'bold'}">${semi||''}Bold</span>`);
    return `<tr><td><strong>${role}</strong></td><td class="font-${fonts[family]}"><span class="${style}">${sample}</span></td><td class="size">${size}</td><td>${use}</td></tr>`;
  });
  const special=cells(families).find(([name])=>name==='**SF Sports Night**');
  if(!special) throw new Error('BRAND.md layout changed: SF Sports Night row');
  // The one live use of SF Sports Night: its own name in this table. The source limits the font to hand-designed Canva pieces.
  rows.push(`<tr><td><strong>Special pieces</strong></td><td class="sf-sports-night-sample"><strong>SF Sports Night</strong></td><td class="size">—</td><td>${special[2]}</td></tr>`);
  const merged=`<table><thead><tr><th>USE</th><th>FONT</th><th>SIZE</th><th>WHERE IT GOES</th></tr></thead><tbody>${rows.join('')}</tbody></table>\n\n<p>Table headers also use Barlow.</p>\n\n<p><strong>Where to get them:</strong> add Barlow and Barlow Condensed via <em>More fonts</em> in Google Docs or Slides. Open Sans and Roboto Mono are built in. Install SF Sports Night from <a href="https://drive.google.com/drive/folders/1O6EEWGztV3HkmdRaMtwEqu4_TsxPx0wM">0.1_Fonts</a>.</p>\n\n`;
  return body.replace(families,()=>merged).replace(roles,'');
}
// Set each large type sample in the font it names.
function typeSamples(html) {
  const swap=(re,to,what)=>{take(html,re,what);html=html.replace(re,to);};
  swap(/<p>(<strong><em>BUILT TO COMPETE)/,(_,rest)=>`<p class="display-sample">${rest}`,'display sample');
  swap(/<div class="source-layout-cell"><p><strong>6\.1<\/strong><strong>s<\/strong>([^%]*)<strong>%<\/strong>/,(_,middle)=>`<div class="source-layout-cell figures-panel"><p class="figures-sample"><strong>6.1</strong><strong class="unit">s</strong>${middle}<strong class="unit">%</strong>`,'figures sample');
  return html;
}
// Section 7: fill each empty example frame with the source's example.
function layoutExamples(body) {
  const image=(file,alt,width,height)=>`<img src="images/${file}.png" alt="${alt}" width="${width}" height="${height}" loading="lazy">`;
  // Drawn here instead of using the source picture, whose cut is about 3 degrees. The rule is 10 degrees, rising to the right.
  const right=(268-840*Math.tan(10*Math.PI/180)).toFixed(2);
  const angledHeader=`<svg class="angled-header" viewBox="0 0 840 300" role="img" aria-label="Angled cut section header example: True Red band with white 2713 mark and SECTION HEADER, its bottom edge cut at 10 degrees, rising to the right, over a Charcoal strip."><rect class="strip" width="840" height="300"/><polygon class="band" points="0,0 840,0 840,${right} 0,268"/><image href="assets/logos/2713-white.svg" x="32" y="40" width="235" height="68"/><text x="32" y="172">SECTION HEADER</text></svg>`;
  const examples={
    'Footer bar':image('footer-bar','Footer bar example: black 2713 mark at left, document title centered, page number at right, on white.',1473,164),
    'Callout bubble':'<div class="callout-bubble"><p><strong>Title Line</strong></p><p>Rest of the text. Interesting fact or note here.</p></div>',
    'Angled Cut Section Header':angledHeader,
  };
  for (const [title,example] of Object.entries(examples)) {
    const [,start]=take(body,new RegExp(`(<h4>${title}</h4>(?:(?!<div)[^\\n])*</div>)<div class="source-layout-cell"></div>`),`${title} example frame`);
    body=body.replace(`${start}<div class="source-layout-cell"></div>`,()=>`${start}<div class="source-layout-cell layout-example">${example}</div>`);
  }
  const board='<div class="source-layout-cell"><p><strong>OUR PARTNERS';
  if(!body.includes(board)) throw new Error('BRAND.md layout changed: sponsor board');
  return body.replace(board,'<div class="source-layout-cell sponsor-board"><p><strong>OUR PARTNERS');
}
// Section 9: show the source's protected-area diagram above the clear space table.
function clearSpaceDiagram(body) {
  const table=take(body,/^\| MARK \| ARTWORK HEIGHT H \|/m,'clear space table')[0];
  return body.replace(table,()=>`<div class="diagram" tabindex="0" role="region" aria-label="Clear space diagram"><img src="images/clear-space-diagram.png" alt="Clear space diagram: the red 2713 mark inside a solid red bounding box of height H, surrounded by a dashed Clear Sky boundary set X away on every side, where X is half of H." width="980" height="440" loading="lazy"></div>\n\n${table}`);
}
const prepare={'5-':textureSection,'6-':fontTable,'7-':layoutExamples,'8-':logoSection,'9-':clearSpaceDiagram};
// Section 4: show each contrast sample in the text and background colors its row names, as the source does.
function contrastSamples(html) {
  const color=name=>{const key=slug(name);if(!tokens.colors[key]) throw new Error(`Unknown color in contrast table: ${name}`);return `var(--hawk-${key})`;};
  return html.replace(/<td>((?:<strong>)?Aa 24(?:<\/strong>)?)<\/td>(\s*<td>)([^<]*)/g,(_,sample,gap,combination)=>{
    const [,text,background]=take(combination,/^(.+?) text(?: or bg)? ?\/ ?(.+?)(?: bg)?$/,`contrast row "${combination}"`);
    return `<td class="contrast-sample" style="color:${color(text)};background:${color(background)}">${sample}</td>${gap}${combination}`;
  });
}
const articles=sections.map(s=>{
  let rendered=marked.parse((prepare[s.id.slice(0,2)]||(body=>body))(s.body));
  if(s.id.startsWith('4-')) rendered=contrastSamples(rendered);
  if(s.id.startsWith('6-')) rendered=typeSamples(rendered);
  // Render original source tables inside accessible scroll regions, including without JS.
  rendered=rendered.replace(/<table>([\s\S]*?)<\/table>/g,(_,body)=>`<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(s.title)} table"><table>${body}</table></div>`);
  const membersNote=/^1[13]-/.test(s.id)?'<p class="members-note">Google links in this guide open for Red Hawk Robotics members only. Sign in with your team account.</p>':'';
  return `<section class="guide-section" id="${s.id}"><h2>${esc(s.title)}</h2><div class="prose">${membersNote}${statusChiclets(rendered)}</div></section>`;
}).join('');
let html=await read('site/index.html');
for(const [key,value] of Object.entries({NAV:nav,ARTICLES:articles})) html=html.replaceAll(`{{${key}}}`,value);
// Add a visible patch to each HEX code in HTML text, without changing source wording.
html=html.replace(/>([^<]*)</g, (_,text)=>'>'+text.replace(/#[0-9a-fA-F]{6}\b/g,hex=>`<span class="hex-token"><span class="hex-patch" style="background-color:${hex}" aria-hidden="true"></span><span class="hex-label">${hex}</span></span>`)+ '<');
await writeFile('dist/index.html',html);
await writeFile('dist/.nojekyll','');
await writeFile('dist/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found · Hawk brand</title><h1>Page not found</h1><p><a href="/hawk-brand/">Open the Hawk brand guide</a></p></html>');
console.log(`Built ${sections.length} source sections and original asset downloads into dist/.`);
