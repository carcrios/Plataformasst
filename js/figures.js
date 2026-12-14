// Galerías ilustradas por módulo: se muestran después de la lectura del módulo que habla del tema.
import { FIGURES_A } from './figures-a.js';
import { FIGURES_B } from './figures-b.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const FIGURES = [...FIGURES_A, ...FIGURES_B];

export function figuresFor(course, modIndex) {
  const title = course.modules?.[modIndex]?.title || '';
  return FIGURES.filter((f) => f.course === course.id && f.mod.test(title)).map(renderGallery).join('');
}

export function renderGallery(g) {
  return `
  <section class="sst-lockdev" aria-label="${esc(g.title)}">
    <span class="sst-step-kicker">Así se ve</span>
    <h3>${esc(g.title)}</h3>
    <p class="sst-lockdev-lead">${esc(g.lead)}</p>
    <div class="sst-lockdev-grid">
      ${g.items.map((d) => `<figure class="sst-lockdev-card"><div class="sst-lockdev-art">${d.a}</div><figcaption><strong>${esc(d.n)}</strong><span>${esc(d.u)}</span></figcaption></figure>`).join('')}
    </div>
  </section>`;
}
