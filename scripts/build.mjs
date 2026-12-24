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
const markdown = await read('BRAND.md');
await writeFile('dist/llms-full.txt',`${(await read('agents/hawk-apps.md')).replaceAll('](../','](')}\n\n${await read('brand/updates.md')}\n\n${markdown}`);
const sections = markdown.split(/^## /m).slice(1).map(part=>{const n=part.indexOf('\n');const title=part.slice(0,n).trim();return {title,id:slug(title),body:part.slice(n+1).trim()};});
const nav = sections.map(s=>`<a href="#${s.id}">${esc(s.title)}</a>`).join('');
const families=[['2713','2713 Numeral Mark'],['wing-double','Wing R Mark · double wing'],['wing-single','Wing R Mark · single wing'],['lockup','Wordmark, Horizontal'],['stacked','Wordmark, Vertical']];
const gallery=families.map(([file,name])=>`<div class="asset-card"><div class="asset-preview ${file==='stacked'?'stacked':''}"><img src="assets/logos/${file}-red.svg" alt="${name}" loading="lazy"></div><div class="asset-info"><h3>${name}</h3><div class="downloads" aria-label="Download ${name}">${['red','black','white','grey','charcoal'].map(c=>`<a href="assets/logos/${file}-${c}.svg" download>${c} SVG</a>`).join('')}</div></div></div>`).join('');
const textures=['a','b'].map(v=>`<figure><img src="assets/textures/variant-${v}-widescreen.png" alt="Variant ${v.toUpperCase()}" width="2000" height="1125" loading="lazy"><figcaption><strong>Variant ${v.toUpperCase()} — ${v==='a'?'Oversized marks':'Tessellated pattern'}</strong><span><a href="assets/textures/variant-${v}-widescreen.png" download>Widescreen PNG</a><a href="assets/textures/variant-${v}-portrait.png" download>Portrait PNG</a></span></figcaption></figure>`).join('');
// Show unset values as status chiclets. The source pads its chiclets with underscores; the page uses real padding instead.
const chiclet=(text,state='open')=>`<strong class="chiclet chiclet-${state}">${text}</strong>`;
function statusChiclets(html) {
  const unset='NOT SET YET|NOT VERIFIED|TBD';
  return html
    .replace(/<strong class="chiclet chiclet-(\w+)">_([^<]*)_<\/strong>/g,(_,state,text)=>chiclet(text,state))
    .replace(new RegExp(`(?:<strong>)?<em>(${unset})</em>(?:</strong>)?`,'g'),(_,text)=>chiclet(text))
    .replace(/(<(?:p|li)>)(?:<strong>)?(NOT SET YET)(?:<\/strong>)?(?= means)/g,(_,tag,text)=>tag+chiclet(text))
    .replace(/(Example screenshot: )(not set yet)/g,(_,label,text)=>label+chiclet(text));
}
const articles=sections.map(s=>{
  let rendered=marked.parse(s.body);
  // Render original source tables inside accessible scroll regions, including without JS.
  rendered=rendered.replace(/<table>([\s\S]*?)<\/table>/g,(_,body)=>`<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(s.title)} table"><table>${body}</table></div>`);
  const extra=s.id.startsWith('5-')?`<div class="texture-grid">${textures}</div>`:s.id.startsWith('8-')?`<div class="asset-grid">${gallery}</div>`:'';
  return `<section class="guide-section" id="${s.id}"><h2>${esc(s.title)}</h2><div class="prose">${statusChiclets(rendered)}</div>${extra}</section>`;
}).join('');
let html=await read('site/index.html');
for(const [key,value] of Object.entries({NAV:nav,ARTICLES:articles})) html=html.replaceAll(`{{${key}}}`,value);
// Add a visible patch to each HEX code in HTML text, without changing source wording.
html=html.replace(/>([^<]*)</g, (_,text)=>'>'+text.replace(/#[0-9a-fA-F]{6}\b/g,hex=>`<span class="hex-token"><span class="hex-patch" style="background-color:${hex}" aria-hidden="true"></span><span class="hex-label">${hex}</span></span>`)+ '<');
await writeFile('dist/index.html',html);
await writeFile('dist/.nojekyll','');
await writeFile('dist/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found · Hawk brand</title><h1>Page not found</h1><p><a href="/hawk-brand/">Open the Hawk brand guide</a></p></html>');
console.log(`Built ${sections.length} source sections and original asset downloads into dist/.`);
