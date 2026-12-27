import { begin } from './desk.js';
import { drawResults } from './results.js';
import { row } from './street.js';
import './chat.js';
begin();
document.querySelector('.strip').innerHTML = row();
const pages = [...document.querySelectorAll('.page')];
function go(first) {
  const id = pages.some(p => '#' + p.id === location.hash) ? location.hash.slice(1) : 'desk';
  pages.forEach(p => p.hidden = p.id !== id);
  document.querySelectorAll('.top nav a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = { desk: 'VayuPulse', results: 'Results | VayuPulse', how: 'How it works | VayuPulse' }[id];
  if (id === 'results') drawResults();
  scrollTo(0, 0); dispatchEvent(new Event('resize'));
  if (first !== true && id !== 'desk') Object.assign(document.querySelector(`#${id} h1`), { tabIndex: -1 }).focus({ preventScroll: true });
}
addEventListener('hashchange', go); go(true);
