const search = document.querySelector('#search');
const sections = [...document.querySelectorAll('.guide-section')];
const navLinks = [...document.querySelectorAll('.sidebar nav a')];
document.querySelector('#search-box').hidden = false;
search.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const section of sections) {
    const match = section.textContent.toLowerCase().includes(query);
    section.hidden = !match;
    if (match) count++;
    navLinks.find(link => link.hash === '#' + section.id).hidden = !match;
  }
  document.querySelector('#no-results').hidden = count > 0;
  document.querySelector('#search-status').textContent = query ? `${count} matching section${count === 1 ? '' : 's'}` : '';
});
window.addEventListener('hashchange', () => {
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  const target = document.getElementById(id);
  if (target?.hidden && search.value) {
    search.value = '';
    search.dispatchEvent(new Event('input'));
    target.scrollIntoView();
  }
});
// Highlight the section at the reading line, just below where section links land.
function highlightCurrentSection() {
  const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 8;
  // Near the end of the page, a linked section can be on screen without reaching the line.
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const linked = atEnd && sections.find(section => {
    const {top} = section.getBoundingClientRect();
    return '#' + section.id === location.hash && top > line && top < window.innerHeight;
  });
  const current = linked || sections.find(section => {
    const {top, bottom} = section.getBoundingClientRect();
    return top <= line && bottom > line;
  });
  for (const link of navLinks) {
    if (current && link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let highlightQueued = false;
function queueHighlight() {
  if (highlightQueued) return;
  highlightQueued = true;
  requestAnimationFrame(() => { highlightQueued = false; highlightCurrentSection(); });
}
window.addEventListener('scroll', queueHighlight, {passive: true});
window.addEventListener('resize', queueHighlight);
window.addEventListener('load', queueHighlight);
window.addEventListener('hashchange', queueHighlight);
search.addEventListener('input', queueHighlight);
queueHighlight();
