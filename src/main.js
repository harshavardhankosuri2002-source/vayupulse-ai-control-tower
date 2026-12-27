import { begin, setCity, tools } from './desk.js';
import { beginMap, drawMap } from './map.js';
import { drawList } from './list.js';
import { beginHome, drawHome } from './home.js';
import { startCall } from './voice.js';
import { startMessage } from './message.js';
import { drawResults } from './results.js';
import { row } from './street.js';
import './chat.js';
Object.assign(tools, { voice: startCall, message: startMessage });
begin(); beginMap(setCity); beginHome();
document.querySelector('.strip').innerHTML = row();
const pages = [...document.querySelectorAll('.page')];
function go(first) {
  const id = pages.some(p => '#' + p.id === location.hash) ? location.hash.slice(1) : 'home';
  pages.forEach(p => p.hidden = p.id !== id); document.querySelector('.foot').hidden = id === 'desk' || id === 'map'; document.body.dataset.page = id;
  document.querySelectorAll('.top nav a').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = { home: 'VayuPulse | Help missed parcels get home', desk: 'Parcels | VayuPulse', map: 'Map | VayuPulse', list: 'List | VayuPulse', results: 'Results | VayuPulse', how: 'How it works | VayuPulse' }[id];
  if (id === 'home') drawHome(); if (id === 'results') drawResults(); if (id === 'map') drawMap(); if (id === 'list') drawList();
  scrollTo(0, 0); dispatchEvent(new Event('resize'));
  if (first !== true && id !== 'desk' && id !== 'home') { const h = document.querySelector(`#${id} h1`); h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
const top = document.querySelector('.top'); const bar = () => top.classList.toggle('solid', scrollY > 70);
addEventListener('scroll', bar, { passive: true });
addEventListener('hashchange', go); go(true);
