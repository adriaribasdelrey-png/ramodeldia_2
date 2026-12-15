// Entrada especial del ramo: solo cuando la página se abre con ?especial (al abrir la app el día del ramo).
// Pantalla con un corazón de píxeles → se deshace en cuadraditos → el ramo empieza → botón para ir a la mascota.
(() => {
  if (!new URLSearchParams(location.search).has('especial')) return;
  const DIA = (location.pathname.match(/(\d{4}-\d{2}-\d{2})\.html$/) || [])[1] || '';
  try { sessionStorage.setItem('ramo-especial-' + DIA, 'visto'); } catch (e) { /* sin almacenamiento */ }

  const css = document.createElement('style');
  css.textContent = `
  .esp-capa{position:fixed;inset:0;z-index:50;cursor:pointer;touch-action:manipulation}
  .esp-capa canvas,.esp-fx{position:absolute;inset:0;width:100%;height:100%}
  .esp-fx{position:fixed;z-index:40;pointer-events:none}
  .esp-texto{position:absolute;left:0;right:0;bottom:22%;text-align:center;color:#fff4e0;font:700 26px/1.25 "Pixelify Sans",system-ui,sans-serif;
    text-shadow:3px 3px 0 #2b2350;padding:0 24px;transition:opacity .4s}
  .esp-texto small{display:block;margin-top:12px;font-size:15px;color:#ffb3cf;animation:esp-parpadeo 1.2s steps(2) infinite}
  @keyframes esp-parpadeo{50%{opacity:.25}}
  .esp-ir{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom));z-index:45;transform:translate(-50%,20px);opacity:0;
    padding:14px 22px;border:3px solid #2b2350;background:#f2c94c;color:#2b2350;text-decoration:none;font:700 18px/1 "Pixelify Sans",system-ui,sans-serif;
    box-shadow:4px 4px 0 #2b2350;transition:opacity .5s,transform .5s;white-space:nowrap}
  .esp-ir.on{opacity:1;transform:translate(-50%,0)}
  .esp-ir:active{transform:translate(calc(-50% + 3px),3px);box-shadow:1px 1px 0 #2b2350}
  @media (prefers-reduced-motion: reduce){.esp-texto small{animation:none}}`;
  document.head.append(css);

  const capa = document.createElement('div'); capa.className = 'esp-capa'; capa.setAttribute('role', 'button'); capa.setAttribute('aria-label', 'Abrir tu ramo');
  const cv = document.createElement('canvas'); capa.append(cv);
  const texto = document.createElement('div'); texto.className = 'esp-texto'; texto.innerHTML = 'Hoy tengo algo para ti<small>toca para abrir</small>';
  capa.append(texto); document.body.append(capa);
  const fx = document.createElement('canvas'); fx.className = 'esp-fx'; document.body.append(fx);
  const x = cv.getContext('2d'), xf = fx.getContext('2d');

  const CORAZON = ['011000110', '111101111', '111111111', '111111111', '011111110', '001111100', '000111000', '000010000'];
  let W = 0, H = 0, P = 8, celdas = [], estrellas = [], abriendo = 0, t0 = performance.now(), raf = 0, corazones = [];
  function medir() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.width = fx.width = Math.round(innerWidth * d); H = cv.height = fx.height = Math.round(innerHeight * d);
    P = Math.max(6, Math.round(W / 34));
    celdas = []; for (let j = 0; j < Math.ceil(H / P); j++) for (let i = 0; i < Math.ceil(W / P); i++) celdas.push([i, j, Math.random()]);
    estrellas = Array.from({ length: 50 }, () => [Math.floor(Math.random() * W / P), Math.floor(Math.random() * H / P), Math.random() * 6]);
  }
  medir(); addEventListener('resize', medir);

  function corazon(ctx, cx, cy, s, col, luz) {
    CORAZON.forEach((fila, j) => { for (let i = 0; i < 9; i++) if (fila[i] === '1') { ctx.fillStyle = (luz && i < 3 && j < 2) ? luz : col; ctx.fillRect(Math.round(cx + (i - 4.5) * s), Math.round(cy + (j - 4) * s), Math.ceil(s), Math.ceil(s)); } });
  }
  function abrir() {
    if (abriendo) return;
    abriendo = performance.now(); texto.style.opacity = '0';
    // Lluvia de corazones de píxeles que suben al abrir.
    corazones = Array.from({ length: 26 }, () => ({ x: Math.random() * W, y: H * (0.7 + Math.random() * 0.4), v: H * (0.12 + Math.random() * 0.18), s: P * (0.25 + Math.random() * 0.3), f: Math.random() * 6, c: ['#ff6aa8', '#e0287a', '#f2c94c', '#fff4e0'][Math.floor(Math.random() * 4)] }));
    // El ramo empieza justo ahora (el motor reinicia la animación con un toque).
    setTimeout(() => window.dispatchEvent(new PointerEvent('pointerdown')), 650);
    setTimeout(() => ir.classList.add('on'), 11000);
  }
  capa.addEventListener('click', abrir);
  setTimeout(abrir, 4500);

  function cuadro(now) {
    const t = (now - t0) / 1000;
    x.clearRect(0, 0, W, H);
    const k = abriendo ? Math.min(1, (now - abriendo) / 1300) : 0;
    // Fondo de cuadraditos que se van deshaciendo en orden aleatorio.
    x.fillStyle = '#2b2350';
    for (const [i, j, r] of celdas) if (r >= k) x.fillRect(i * P, j * P, P + 1, P + 1);
    if (k < 1) {
      for (const [i, j, f] of estrellas) { const a = Math.sin(t * 3 + f); if (a > 0.2 && Math.random() > k) { x.fillStyle = a > 0.8 ? '#fff4e0' : '#8f78b8'; x.fillRect(i * P + P * 0.3, j * P + P * 0.3, P * 0.4, P * 0.4); } }
      const latido = 1 + 0.08 * Math.max(0, Math.sin(t * 6)) * (Math.sin(t * 3) > 0 ? 1 : 0.4);
      const s = P * 1.1 * latido * (1 + k * 1.5);
      x.globalAlpha = 1 - k;
      corazon(x, W / 2 + s * 0.5, H * 0.42, s, '#e0287a', '#ff6aa8');
      x.globalAlpha = 1;
    }
    // Corazones flotando sobre el ramo.
    xf.clearRect(0, 0, W, H);
    if (abriendo) {
      const ta = (now - abriendo) / 1000;
      for (const c of corazones) { const y = c.y - c.v * ta; if (y < -P || ta > 5) continue; xf.globalAlpha = Math.max(0, 1 - ta / 5); corazon(xf, c.x + Math.sin(ta * 2 + c.f) * P, y, c.s, c.c); }
      xf.globalAlpha = 1;
      if (k >= 1 && capa.isConnected) capa.remove();
      if (ta > 5.2) { fx.remove(); cancelAnimationFrame(raf); return; }
    }
    raf = requestAnimationFrame(cuadro);
  }
  raf = requestAnimationFrame(cuadro);

  const ir = document.createElement('a'); ir.className = 'esp-ir'; ir.href = '../mascota/'; ir.textContent = 'Ir a tu mascota →';
  document.body.append(ir);
})();
