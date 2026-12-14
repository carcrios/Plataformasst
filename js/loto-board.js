// Tablero LOTO de verdad interactivo: la persona manipula la máquina.
// Oprime botones, baja la palanca del seccionador, arrastra su candado y su tarjeta,
// mantiene abierta la válvula de purga, mide con el multímetro y prueba el arranque.
// El equipo reacciona como uno real: si se equivoca de orden, ve la consecuencia.
import { fx } from './media-extras.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const STEPS = [
  { k: 'aviso', t: 'Avisar a los afectados' },
  { k: 'paro', t: 'Detener con paro normal' },
  { k: 'seccionador', t: 'Seccionador en OFF' },
  { k: 'candado', t: 'Poner su candado' },
  { k: 'tarjeta', t: 'Colgar su tarjeta' },
  { k: 'purga', t: 'Purgar el aire (0 PSI)' },
  { k: 'medir', t: 'Medir 0 V con multímetro' },
  { k: 'probar', t: 'Intentar arrancar' }
];

export function renderLotoBoard(courseId, done) {
  return `
  <section class="sst-iv-card sst-sim-card sst-lotox" data-sim="loto-board" data-course="${esc(courseId)}">
    <div class="sst-iv-head">
      <div>
        <span class="sst-iv-badge">Simulador · manipule el equipo</span>
        <h3 class="sst-iv-title">Bloquee esta banda transportadora</h3>
        <p class="sst-iv-sub">Debe cambiar una pieza de la banda. Use los controles de la máquina como lo haría en planta: <b>toque, arrastre y mantenga presionado</b>. Si se salta un paso, verá qué pasa.</p>
      </div>
      <span class="sst-iv-counter ${done ? 'done' : ''}" data-sim-badge>${done ? '✓ Energía cero verificada' : `0 / ${STEPS.length}`}</span>
    </div>

    <div class="sst-lotox-stage" data-lx-stage>
      <svg viewBox="0 0 640 330" class="sst-lotox-svg" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <defs>
          <pattern id="lxBelt" width="24" height="18" patternUnits="userSpaceOnUse"><rect width="24" height="18" fill="#334155"/><rect width="4" height="18" fill="#475569"/></pattern>
        </defs>
        <rect x="0" y="292" width="640" height="38" fill="#CBD5E1"/>
        <!-- Banda -->
        <g>
          <rect x="20" y="186" width="300" height="18" fill="url(#lxBelt)" class="lx-belt"/>
          <g class="lx-pulley" style="transform-origin:34px 195px"><circle cx="34" cy="195" r="20" fill="#64748B"/><rect x="31" y="177" width="6" height="36" fill="#1E293B"/></g>
          <g class="lx-pulley" style="transform-origin:306px 195px"><circle cx="306" cy="195" r="20" fill="#64748B"/><rect x="303" y="177" width="6" height="36" fill="#1E293B"/></g>
          <rect x="50" y="214" width="10" height="78" fill="#475569"/><rect x="280" y="214" width="10" height="78" fill="#475569"/>
          <rect x="130" y="150" width="60" height="36" rx="4" fill="#D6B98C" class="lx-box"/>
          <!-- Motor -->
          <rect x="300" y="226" width="70" height="50" rx="10" fill="#2563EB"/><rect x="292" y="276" width="86" height="16" fill="#1E293B"/>
          <text x="335" y="256" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">MOTOR</text>
          <path d="M306 215 L320 228" stroke="#1E293B" stroke-width="5"/>
        </g>
        <!-- Tanque de aire y cilindro neumático -->
        <g>
          <rect x="448" y="196" width="80" height="96" rx="34" fill="#0EA5E9"/>
          <text x="488" y="258" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">AIRE</text>
          <path d="M488 196 v-40 h-160 v20" stroke="#64748B" stroke-width="6" fill="none"/>
          <rect x="318" y="146" width="20" height="34" fill="#94A3B8" class="lx-piston"/>
        </g>
        <!-- Cables al tablero -->
        <path d="M370 250 h30 v-150 h20" stroke="#0C1729" stroke-width="5" fill="none"/>
      </svg>

      <!-- Controles reales (botones HTML sobre el dibujo) -->
      <div class="lx-station" style="left:3%;top:6%">
        <span class="lx-cap">Estación</span>
        <button type="button" class="lx-btn-start" data-lx="start" aria-label="Botón de arranque">I</button>
        <button type="button" class="lx-btn-stop" data-lx="stop" aria-label="Botón de paro">O</button>
      </div>

      <button type="button" class="lx-radio" data-lx="aviso" style="left:3%;top:33%" aria-label="Avisar por radio a los operadores">📻<span>Avisar</span></button>

      <div class="lx-panel" style="left:62%;top:4%">
        <span class="lx-cap">Seccionador 440 V</span>
        <button type="button" class="lx-lever" data-lx="lever" aria-label="Palanca del seccionador" aria-pressed="false"><span class="lx-lever-arm"></span></button>
        <div class="lx-onoff"><b>ON</b><b>OFF</b></div>
        <div class="lx-hasp" data-lx-drop="hasp" aria-label="Punto de bloqueo">
          <span class="lx-hasp-hole"></span>
          <span class="lx-placed-lock" hidden>🔒</span>
          <span class="lx-placed-tag" hidden>PELIGRO<br/>C. Ríos</span>
        </div>
        <div class="lx-terminals" data-lx-drop="meter" aria-label="Bornes de salida"><i></i><i></i><i></i></div>
      </div>

      <div class="lx-gauge" style="left:84%;top:30%">
        <svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="36" fill="#fff" stroke="#0C1729" stroke-width="4"/><path d="M14 54 A30 30 0 1 1 66 54" fill="none" stroke="#E2E8F0" stroke-width="6"/><g class="lx-needle" style="transform-origin:40px 40px"><line x1="40" y1="40" x2="40" y2="12" stroke="#DC2626" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="40" cy="40" r="5" fill="#0C1729"/></svg>
        <b data-lx-psi>90 PSI</b>
      </div>
      <button type="button" class="lx-valve" data-lx="valve" style="left:84%;top:66%" aria-label="Válvula de purga: mantenga presionado"><span class="lx-valve-handle"></span><small class="lx-v-short">Purga · mantener</small><small class="lx-v-long">Válvula de purga · mantenga presionado</small></button>

      <div class="lx-hint" data-lx-hint hidden></div>
      <div class="lx-flash" data-lx-flash hidden></div>
    </div>

    <div class="lx-tray" aria-label="Sus elementos">
      <span class="lx-cap">Sus elementos — arrástrelos (o tóquelos y luego toque dónde van)</span>
      <button type="button" class="lx-item" data-lx-item="lock" aria-label="Su candado personal">🔒<small>Su candado</small></button>
      <button type="button" class="lx-item" data-lx-item="tag" aria-label="Su tarjeta de peligro"><span class="lx-tag-mini">PELIGRO</span><small>Su tarjeta</small></button>
      <button type="button" class="lx-item" data-lx-item="meter" aria-label="Multímetro"><span class="lx-meter-mini" data-lx-meter-read>— V</span><small>Multímetro</small></button>
    </div>

    <ol class="lx-steps" data-lx-steps>
      ${STEPS.map((s, i) => `<li data-lx-step="${s.k}"><span>${i + 1}</span>${s.t}</li>`).join('')}
    </ol>
    <div class="sst-sim-meter danger" data-lx-out aria-live="polite"><strong>Equipo en marcha · 440 V · 90 PSI.</strong> Empiece por avisar a los operadores que va a detener la banda.</div>
    <div class="sst-gas-actions" style="margin-top:.6rem"><button type="button" class="iui-btn iui-btn-ghost iui-btn-sm" data-lx-reset>Reiniciar</button></div>
  </section>`;
}

export function bindLotoBoard(card, onDone) {
  if (card.dataset.simBound) return;
  card.dataset.simBound = '1';
  const $ = (s) => card.querySelector(s);
  const stage = $('[data-lx-stage]');
  const out = $('[data-lx-out]');
  const badge = $('[data-sim-badge]');
  const psiEl = $('[data-lx-psi]');
  const needle = card.querySelector('.lx-needle');
  const meterRead = $('[data-lx-meter-read]');
  const flash = $('[data-lx-flash]');
  const lever = $('[data-lx="lever"]');
  let S;
  const init = () => {
    S = { aviso: false, running: true, off: false, lock: false, tag: false, psi: 90, purged: false, measured: false, tested: false, errors: 0, held: null };
    card.classList.remove('lx-off', 'lx-locked', 'lx-done');
    card.classList.add('lx-running');
    lever.setAttribute('aria-pressed', 'false');
    $('.lx-placed-lock').hidden = true;
    $('.lx-placed-tag').hidden = true;
    card.querySelectorAll('[data-lx-item]').forEach((b) => { b.hidden = false; b.classList.remove('sel'); });
    meterRead.textContent = '— V';
    setPsi(90);
    msg('danger', '<strong>Equipo en marcha · 440 V · 90 PSI.</strong> Empiece por avisar a los operadores que va a detener la banda.');
    paint();
  };
  const order = () => STEPS.map((s) => s.k);
  const doneMap = () => ({ aviso: S.aviso, paro: !S.running, seccionador: S.off, candado: S.lock, tarjeta: S.tag, purga: S.purged, medir: S.measured, probar: S.tested });
  const paint = () => {
    const d = doneMap();
    const n = order().filter((k) => d[k]).length;
    card.querySelectorAll('[data-lx-step]').forEach((li) => li.classList.toggle('ok', !!d[li.dataset.lxStep]));
    if (badge && !badge.classList.contains('done')) badge.textContent = `${n} / ${STEPS.length}`;
  };
  const msg = (kind, html) => { out.className = `sst-sim-meter ${kind}`; out.innerHTML = html; };
  const boom = (html, sound = 'alarm') => {
    S.errors += 1;
    fx(sound);
    msg('danger', `<strong>⚠ ${html}</strong>`);
    flash.hidden = false;
    flash.className = 'lx-flash on';
    setTimeout(() => { flash.hidden = true; flash.className = 'lx-flash'; }, 700);
  };
  const good = (html) => { fx('ok'); msg('warn', html); paint(); };
  function setPsi(v) {
    S && (S.psi = v);
    psiEl.textContent = `${Math.round(v)} PSI`;
    needle.style.transform = `rotate(${-120 + (v / 90) * 120}deg)`;
    card.classList.toggle('lx-pressure', v > 1);
  }
  const finish = () => {
    card.classList.add('lx-done');
    fx('done');
    const nota = S.errors === 0 ? 'Sin errores: ¡dominado!' : `Con ${S.errors} error${S.errors > 1 ? 'es' : ''}. Repita para hacerlo perfecto.`;
    msg('ok', `<strong>✓ Energía cero verificada.</strong> La banda no arrancó: está detenida, aislada, bloqueada, sin aire y medida. Ya puede cambiar la pieza. <b>${nota}</b>`);
    if (S.errors === 0 && badge) { badge.textContent = '✓ Dominado'; badge.classList.add('done'); }
    onDone?.(S.errors);
    paint();
  };

  // --- Acciones ---
  const act = {
    aviso() {
      if (S.aviso) return;
      S.aviso = true;
      good('<strong>Aviso dado.</strong> Los operadores saben que la banda se detiene. Ahora oprima el botón rojo <b>O</b> (paro normal).');
    },
    stop() {
      if (!S.running) return msg('warn', 'La banda ya está detenida. El botón de paro <b>no aísla</b> la energía: siga con el seccionador.');
      if (!S.aviso) boom('Detuvo la banda sin avisar: el operador pensó que era una falla e intentó rearrancarla. Avise siempre primero.', 'bad');
      S.running = false;
      card.classList.remove('lx-running');
      good('<strong>Banda detenida</strong>, pero sigue con 440 V: cualquiera puede oprimir <b>I</b>. Baje la <b>palanca del seccionador</b>.');
    },
    start() {
      if (S.lock && S.off) {
        if (!S.purged || !S.measured) return boom(S.purged ? 'Intentó arrancar antes de medir. Primero compruebe 0 V con el multímetro en los bornes.' : 'Con el aire aún a presión, el cilindro neumático se movió solo. Purgue antes de probar.', 'bad');
        S.tested = true;
        fx('lock');
        return finish();
      }
      if (S.running) return msg('warn', 'La banda ya está en marcha.');
      if (S.off) return msg('warn', 'Sin energía la banda no arranca… pero falta su candado: otra persona podría subir la palanca.');
      boom('¡La banda arrancó! Solo la había detenido con el botón: eso no es un bloqueo.', 'alarm');
      S.running = true;
      card.classList.add('lx-running');
      paint();
    },
    lever() {
      if (S.lock) { fx('lock'); return msg('warn', '<strong>🔒 La palanca no se mueve:</strong> su candado lo impide. Así debe ser: nadie puede reenergizar mientras usted trabaja.'); }
      if (!S.off) {
        const arc = S.running;
        S.off = true;
        S.running = false;
        card.classList.remove('lx-running');
        card.classList.add('lx-off');
        lever.setAttribute('aria-pressed', 'true');
        if (arc) { boom('Abrió el seccionador con el motor en marcha: riesgo de arco eléctrico. Detenga siempre primero con el botón de paro. El seccionador quedó en OFF: siga con su candado.', 'alarm'); return paint(); }
        fx('click');
        good('<strong>Seccionador en OFF.</strong> Ya aparece el punto de bloqueo. <b>Arrastre su candado</b> hasta él.');
      } else {
        S.off = false;
        card.classList.remove('lx-off');
        lever.setAttribute('aria-pressed', 'false');
        msg('danger', 'Volvió a energizar el tablero (ON). Bájelo de nuevo y bloquéelo.');
        paint();
      }
    },
    drop(item, target) {
      if (item === 'lock') {
        if (target !== 'hasp') return msg('warn', 'El candado va en el punto de bloqueo del seccionador.');
        if (!S.off) return boom('No se puede bloquear con la palanca en ON: primero baje el seccionador.', 'bad');
        S.lock = true;
        card.classList.add('lx-locked');
        $('.lx-placed-lock').hidden = false;
        card.querySelector('[data-lx-item="lock"]').hidden = true;
        fx('lock');
        return good('<strong>Candado puesto.</strong> Solo usted tiene la llave. Cuelgue ahora <b>su tarjeta</b> en el candado.');
      }
      if (item === 'tag') {
        if (target !== 'hasp') return msg('warn', 'La tarjeta se cuelga del candado, en el seccionador.');
        if (!S.lock) return boom('La tarjeta sola no impide arrancar: va siempre acompañada del candado. Ponga primero el candado.', 'bad');
        S.tag = true;
        $('.lx-placed-tag').hidden = false;
        card.querySelector('[data-lx-item="tag"]').hidden = true;
        return good('<strong>Tarjeta colgada:</strong> todos saben quién bloqueó y por qué. Queda <b>energía neumática</b>: mantenga presionada la <b>válvula de purga</b>.');
      }
      if (item === 'meter') {
        if (target !== 'meter') return msg('warn', 'Ponga las puntas del multímetro en los <b>bornes de salida</b> del tablero.');
        if (!S.off) { meterRead.textContent = '440 V'; return boom('¡El multímetro marca 440 V! El tablero sigue energizado.', 'alarm'); }
        meterRead.textContent = '0 V';
        if (!S.lock) return boom('Marca 0 V, pero midió sin haberse bloqueado: alguien pudo subir la palanca mientras medía.', 'bad');
        S.measured = true;
        return good(`<strong>Multímetro: 0 V.</strong> ${S.purged ? 'Último paso: oprima el botón verde <b>I</b> para comprobar que <b>no arranca</b>.' : 'Falta purgar el aire con la válvula.'}`);
      }
    }
  };

  // Botones directos
  card.querySelectorAll('[data-lx]').forEach((b) => {
    const k = b.dataset.lx;
    if (k === 'valve') return;
    b.addEventListener('click', () => act[k]?.());
  });

  // Válvula: mantener presionado para purgar
  const valve = $('[data-lx="valve"]');
  let bleed = 0;
  const stopBleed = () => { clearInterval(bleed); bleed = 0; valve.classList.remove('open'); };
  valve.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (S.psi <= 0) return msg('warn', 'Ya está en 0 PSI.');
    if (!S.lock) { boom('Purgó sin estar bloqueado: si alguien rearranca el compresor, vuelve la presión. Bloquee primero.', 'bad'); }
    valve.classList.add('open');
    fx('click');
    bleed = setInterval(() => {
      setPsi(Math.max(0, S.psi - 4));
      if (S.psi <= 0) {
        stopBleed();
        if (S.lock) {
          S.purged = true;
          good(`<strong>0 PSI.</strong> Energía neumática liberada. ${S.measured ? 'Oprima <b>I</b> para comprobar.' : 'Ahora <b>arrastre el multímetro</b> a los bornes del tablero.'}`);
        }
      }
    }, 80);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => valve.addEventListener(ev, () => {
    if (bleed && S.psi > 0) msg('warn', `Soltó la válvula en ${Math.round(S.psi)} PSI. <b>Manténgala presionada</b> hasta llegar a 0.`);
    stopBleed();
  }));
  valve.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); valve.dispatchEvent(new PointerEvent('pointerdown')); setTimeout(() => valve.dispatchEvent(new PointerEvent('pointerup')), 2000); } });

  // Arrastrar elementos (o tocar elemento y luego destino)
  let selected = null;
  card.querySelectorAll('[data-lx-item]').forEach((it) => {
    it.addEventListener('click', () => {
      if (it.dataset.dragged) { delete it.dataset.dragged; return; }
      selected = selected === it ? null : it;
      card.querySelectorAll('[data-lx-item]').forEach((o) => o.classList.toggle('sel', o === selected));
      card.classList.toggle('lx-picking', !!selected);
      if (selected) msg('warn', 'Ahora toque el lugar donde lo va a poner.');
    });
    it.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const ghost = it.cloneNode(true);
      ghost.className = 'lx-ghost';
      let moved = false;
      const sx = e.clientX; const sy = e.clientY;
      const move = (ev) => {
        if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
        if (!moved) { moved = true; document.body.appendChild(ghost); card.classList.add('lx-picking'); }
        ev.preventDefault();
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
      };
      const up = (ev) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        if (!moved) return;
        ghost.remove();
        card.classList.remove('lx-picking');
        it.dataset.dragged = '1';
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        const drop = el?.closest('[data-lx-drop]');
        act.drop(it.dataset.lxItem, drop ? drop.dataset.lxDrop : null);
        setTimeout(() => delete it.dataset.dragged, 50);
      };
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
    });
  });
  card.querySelectorAll('[data-lx-drop]').forEach((d) => d.addEventListener('click', () => {
    if (!selected) return;
    const k = selected.dataset.lxItem;
    selected.classList.remove('sel');
    selected = null;
    card.classList.remove('lx-picking');
    act.drop(k, d.dataset.lxDrop);
  }));

  $('[data-lx-reset]').addEventListener('click', init);
  init();
}
