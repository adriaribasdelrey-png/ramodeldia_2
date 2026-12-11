/* Minijuegos (1.9). Cada tipo tiene:
   ini(J, t)              prepara la partida
   paso(J, t, dt, c)      mueve y dibuja un fotograma (lienzo de 125 × 190 unidades)
   toque(J, x, y)         el jugador toca en (x, y), en unidades
   mover(J, x)            (opcional) arrastrar el dedo
   tecla(J, k)            (opcional) teclado
   J.st guarda los datos de la partida que miden los retos (RETOS en datos.js).
   Si J.limite existe, la partida es por tiempo; si no, por vidas (J.vidas). */
const _mezclar = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const _sumar = (J, k, n = 1) => (J.st[k] = (J.st[k] || 0) + n);
const _max = (J, k, v) => (J.st[k] = Math.max(J.st[k] || 0, v));
function _texto(c, txt, x, y, tam = 7, col = '#fffaf1', alin = 'center', sombra = null) {
  c.font = `600 ${tam}px Fredoka, Nunito, sans-serif`; c.textAlign = alin; c.textBaseline = 'middle';
  if (sombra) { c.fillStyle = sombra; c.fillText(txt, x + 0.4, y + 0.5); }
  c.fillStyle = col; c.fillText(txt, x, y);
}
function _elipse(c, x, y, rx, ry, col, ln) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = col; c.fill();
  if (ln) { c.lineWidth = 0.5; c.strokeStyle = ln; c.stroke(); }
}
function _pino(c, x, y, s = 1) {
  R(c, x - 0.7 * s, y + 7 * s, 1.4 * s, 3 * s, PAL.M);
  triangulo(c, x - 6 * s, y + 8 * s, x, y - 1 * s, x + 6 * s, y + 8 * s, PAL.G);
  triangulo(c, x - 4.5 * s, y + 3 * s, x, y - 6 * s, x + 4.5 * s, y + 3 * s, PAL.g);
  linea(c, [[x - 2.5 * s, y - 2 * s], [x, y - 5.5 * s], [x + 2.5 * s, y - 2 * s]], PAL.w, 1);
}
// casita con tejado nevado y ventana (para los mapas)
function _casita(c, x, base, w, h, col, techo, luz) {
  caja(c, x, base - h, w, h, col);
  triangulo(c, x - 2, base - h + 0.5, x + w / 2, base - h - w * 0.45, x + w + 2, base - h + 0.5, techo);
  linea(c, [[x - 1, base - h - 0.4], [x + w / 2, base - h - w * 0.45 + 0.8], [x + w + 1, base - h - 0.4]], PAL.w, 1.1);
  caja(c, x + w * 0.2, base - h * 0.72, w * 0.26, h * 0.3, luz ? '#ffd76e' : '#6d6f8a');
  caja(c, x + w * 0.58, base - h * 0.5, w * 0.24, h * 0.5, PAL.M);
}
// imagen de un sprite a otro tamaño (suave)
function _ico(c, nombre, cx, cy, esc = 1) {
  const s = sprite(nombre), w = s.width * esc, h = s.height * esc;
  c.imageSmoothingEnabled = true; c.drawImage(sprite8(nombre), cx - w / 2, cy - h / 2, w, h);
}
function _sacudir(J, t) { return t - J.golpe < 300 ? (((t / 40) | 0) % 2 ? 2 : -2) : 0; }
// rótulo grande que aparece un momento en el centro
function _rotulo(c, J, t) {
  if (!J.rot || t - J.rot.t > 1400) return;
  const e = (t - J.rot.t) / 1400, a = e < 0.15 ? e / 0.15 : e > 0.75 ? (1 - e) / 0.25 : 1;
  c.globalAlpha = a;
  forma(c, 14, 78, 97, 20, 8); c.fillStyle = 'rgba(42,26,20,.72)'; c.fill();
  _texto(c, J.rot.txt, 62.5, 88.5, 8.5, '#ffe9a8');
  c.globalAlpha = 1;
}
const _decir = (J, txt) => (J.rot = { txt, t: performance.now() });

const TIPOS = {
  /* ---------- Lluvia de comida: la granja ---------- */
  lluvia: {
    ini(J) {
      J.vidas = 3; J.x = J.obj = J.MW / 2; J.items = []; J.prox = 0;
      J.buenos = disponibles().filter((id) => CULTIVOS[id].come).concat(['galleta', 'pan']);
      spriteMascota(S.pet, 28 * PET_RES);
    },
    mover(J, x) { J.obj = Math.max(10, Math.min(J.MW - 10, x)); },
    toque(J, x) { this.mover(J, x); },
    tecla(J, k) { if (k === 'ArrowLeft') J.obj = Math.max(10, J.obj - 14); if (k === 'ArrowRight') J.obj = Math.min(J.MW - 10, J.obj + 14); },
    paso(J, t, dt, c) {
      J.x += (J.obj - J.x) * Math.min(1, dt / 60);
      if (t >= J.prox) {
        const r = Math.random(), malo = r < 0.22 + Math.min(0.16, J.puntos * 0.004), oro = !malo && r > 0.95;
        J.items.push({ x: 8 + Math.random() * (J.MW - 16), y: -10, v: 0.045 + Math.min(0.08, J.puntos * 0.0016) + Math.random() * 0.015, malo, oro, gira: Math.random() * 6, spr: malo ? 'piedra' : oro ? 'estrella' : J.buenos[(Math.random() * J.buenos.length) | 0] });
        J.prox = t + Math.max(260, 820 - J.puntos * 15);
      }
      const suelo = J.MH - 16;
      for (let i = J.items.length - 1; i >= 0; i--) {
        const it = J.items[i]; it.y += it.v * dt;
        if (it.y > suelo - 24 && it.y < suelo - 4 && Math.abs(it.x - J.x) < 12) {
          J.items.splice(i, 1);
          if (it.malo) { J.vidas--; J.golpe = t; _decir(J, '¡Ay, una piedra!'); }
          else if (it.oro) { J.puntos += 3; _sumar(J, 'estrellas'); _decir(J, '¡Estrella dorada! +3'); }
          else J.puntos++;
          continue;
        }
        if (it.y > J.MH + 10) J.items.splice(i, 1);
      }
      // granja de fondo
      const luz = luzDeHora(horaMadrid());
      bandas(c, 0, 0, J.MW, 120, CIELOS[luz]);
      colinas(c, J.MW, 120, luz);
      granero(c, 4, 122, true); arbol(c, 108, 124, t, true);
      for (let x = 0; x < J.MW; x += 9) { R(c, x + 3.5, 112, 1.6, 12, '#b07d4f'); }
      R(c, 0, 115, J.MW, 1.3, '#9a6a44'); R(c, 0, 119.5, J.MW, 1.3, '#9a6a44');
      bandas(c, 0, 122, J.MW, J.MH - 122, ['#dfe6c4', '#cfd9ae']);
      copos(c, J.MW, J.MH, t, 18);
      for (const it of J.items) {
        if (it.oro) { const g = c.createRadialGradient(it.x, it.y, 0, it.x, it.y, 9); g.addColorStop(0, 'rgba(255,224,138,.7)'); g.addColorStop(1, 'rgba(255,224,138,0)'); c.fillStyle = g; c.beginPath(); c.arc(it.x, it.y, 9, 0, TAU); c.fill(); }
        _ico(c, it.spr, it.x, it.y, 1.1);
      }
      const spr = spriteMascota(S.pet, 28 * PET_RES), x = J.x + _sacudir(J, t);
      if (spr) dibMascota(c, spr, x, suelo + 2, t, 0, true);
      // cesta
      caja(c, x - 9, suelo - 8, 18, 7, '#c9925a');
      for (let i = 1; i < 4; i++) R(c, x - 9 + i * 4.5, suelo - 8, 0.5, 7, '#9a6a44');
      _rotulo(c, J, t);
    },
  },

  /* ---------- El cartero de la nieve: ruta por el pueblo ---------- */
  cartero: {
    CX: [33, 62.5, 92], CASAS: 12,
    COLS: [['#e8c9a0', '#7a1f2e'], ['#cfe0ec', '#2f6a92'], ['#f3d6dc', '#a83246'], ['#e4ecd0', '#5d8a48'], ['#efe0c4', '#8a5a3a']],
    ini(J) { J.vidas = 3; J.carril = 1; J.x = 62.5; J.items = []; J.prox = 0; J.dist = 0; J.racha = 0; J.barrio = 1; spriteMascota(S.pet, 22 * PET_RES); },
    toque(J, x) { J.carril = Math.max(0, Math.min(2, J.carril + (x < J.MW / 2 ? -1 : 1))); },
    tecla(J, k) { if (k === 'ArrowLeft') J.carril = Math.max(0, J.carril - 1); if (k === 'ArrowRight') J.carril = Math.min(2, J.carril + 1); },
    paso(J, t, dt, c) {
      const CX = this.CX, v = 0.055 + Math.min(0.085, J.puntos * 0.0015), py = J.MH - 30, TRAMO = 60;
      const antes = Math.floor(J.dist / (TRAMO * this.CASAS));
      J.dist += v * dt; J.x += (CX[J.carril] - J.x) * Math.min(1, dt / 55);
      if (Math.floor(J.dist / (TRAMO * this.CASAS)) > antes) { J.barrio++; _sumar(J, 'barrios'); J.puntos += 3; _decir(J, '¡Barrio repartido! +3'); }
      if (t >= J.prox) {
        const r = Math.random();
        if (J.puntos >= 20 && r < 0.2) { const c0 = Math.random() < 0.5 ? 0 : 1; J.items.push({ tipo: 'tronco', cs: [c0, c0 + 1], y: -12 }); }
        else {
          const carriles = _mezclar([0, 1, 2]);
          J.items.push({ tipo: r < 0.62 ? 'carta' : 'monton', cs: [carriles[0]], y: -12 });
          if (J.puntos > 12 && Math.random() < 0.4) J.items.push({ tipo: 'monton', cs: [carriles[1]], y: -12 });
        }
        J.prox = t + Math.max(360, 900 - J.puntos * 12);
      }
      for (let i = J.items.length - 1; i >= 0; i--) {
        const it = J.items[i]; it.y += v * dt;
        if (it.cs.includes(J.carril) && it.y > py - 12 && it.y < py + 2) {
          J.items.splice(i, 1);
          if (it.tipo === 'carta') { J.puntos++; _sumar(J, 'cartas'); J.racha++; _max(J, 'racha', J.racha); }
          else { J.vidas--; J.golpe = t; J.racha = 0; _decir(J, it.tipo === 'tronco' ? '¡Un tronco!' : '¡Montón de nieve!'); }
          continue;
        }
        if (it.y > J.MH + 12) { if (it.tipo === 'carta') J.racha = 0; J.items.splice(i, 1); }
      }
      // --- mapa: calle del pueblo con casas a los lados ---
      bandas(c, 0, 0, J.MW, J.MH, ['#e3ecf3', '#f7f9fb']);
      R(c, 17, 0, 91, J.MH, '#eef3f7');
      for (let y = (J.dist % 30) - 30; y < J.MH; y += 30) { _elipse(c, 40, y + 8, 6, 1, 'rgba(185,199,211,.45)'); _elipse(c, 86, y + 22, 5, 0.9, 'rgba(185,199,211,.45)'); }
      c.globalAlpha = 0.8;
      for (let y = (J.dist % 18) - 18; y < J.MH; y += 18) { R(c, 47.4, y, 1.2, 9, '#c9d6e2'); R(c, 77.4, y, 1.2, 9, '#c9d6e2'); }
      c.globalAlpha = 1;
      R(c, 16, 0, 1.2, J.MH, '#c9d6e2'); R(c, 107.8, 0, 1.2, J.MH, '#c9d6e2');
      const n0 = Math.floor(J.dist / TRAMO);
      for (let k = n0 - 1; k <= n0 + 4; k++) {
        const y = J.dist - k * TRAMO + 40, izq = k % 2 === 0, [col, techo] = this.COLS[((k % 5) + 5) % 5];
        if (y < -40 || y > J.MH + 30) continue;
        if (izq) { _casita(c, -6, y, 20, 16, col, techo, true); R(c, 14, y - 7, 1, 7, PAL.M); caja(c, 12, y - 10, 5, 3.5, PAL.r); }
        else { _casita(c, 111, y, 20, 16, col, techo, true); R(c, 110, y - 7, 1, 7, PAL.M); caja(c, 108, y - 10, 5, 3.5, PAL.r); }
        _pino(c, izq ? 116 : 8, y - 24, 0.8);
      }
      copos(c, J.MW, J.MH, t, 14);
      for (const it of J.items) {
        if (it.tipo === 'carta') { const g = c.createRadialGradient(CX[it.cs[0]], it.y, 0, CX[it.cs[0]], it.y, 8); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(CX[it.cs[0]], it.y, 8, 0, TAU); c.fill(); _ico(c, 'postal', CX[it.cs[0]], it.y, 1.15); }
        else if (it.tipo === 'monton') { const x = CX[it.cs[0]]; _elipse(c, x, it.y + 2, 10, 4.5, '#ffffff', '#b9c7d3'); _elipse(c, x - 2, it.y - 0.5, 5, 3, '#ffffff'); _elipse(c, x + 4, it.y + 0.5, 3.5, 2.2, '#f4f8fb'); }
        else {
          const x0 = CX[it.cs[0]] - 12, x1 = CX[it.cs[1]] + 12;
          caja(c, x0, it.y - 3, x1 - x0, 6, '#8a5a3a'); _elipse(c, x0 + 1, it.y, 2, 3, '#c9925a', LN); _elipse(c, x1 - 1, it.y, 2, 3, '#c9925a', LN);
          linea(c, [[x0 + 6, it.y - 1], [x1 - 8, it.y - 1]], '#6b4a35', 0.5); R(c, x0 + 3, it.y - 4, x1 - x0 - 6, 1.2, PAL.w);
        }
      }
      const x = J.x + _sacudir(J, t), spr = spriteMascota(S.pet, 22 * PET_RES);
      if (spr) dibMascota(c, spr, x, py + 2, t, 0, false);
      caja(c, x - 11, py - 1, 22, 5, PAL.r); R(c, x - 10, py, 20, 1, '#e86a6f');
      linea(c, [[x - 12, py + 7], [x + 10, py + 7], [x + 13, py + 4]], PAL.M, 0.9);
      R(c, x - 8, py + 4, 1, 3, PAL.M); R(c, x + 7, py + 4, 1, 3, PAL.M);
      caja(c, x + 6, py - 6, 6, 5, '#c9925a'); // saca de cartas
      // minimapa de la ruta del barrio
      const f = (J.dist % (TRAMO * this.CASAS)) / (TRAMO * this.CASAS);
      forma(c, 22, 4, 81, 11, 5.5); c.fillStyle = 'rgba(42,26,20,.62)'; c.fill();
      _texto(c, 'Barrio ' + J.barrio, 26, 9.6, 5, '#ffe9a8', 'left');
      R(c, 50, 9.2, 49, 0.8, 'rgba(255,233,168,.5)');
      for (let i = 0; i <= this.CASAS; i++) disco(c, 50 + i * 49 / this.CASAS, 9.6, 1, i / this.CASAS <= f ? '#ffe08a' : 'rgba(255,255,255,.35)');
      disco(c, 50 + f * 49, 9.6, 1.9, PAL.r);
      _rotulo(c, J, t);
    },
  },

  /* ---------- La receta perdida: parejas en la mesa de la cocina ---------- */
  receta: {
    ING: ['harina', 'huevo', 'mantequilla', 'cacao', 'setas', 'fresa', 'zanahoria', 'calabaza', 'leche', 'tomate', 'uva', 'maiz', 'arandanos', 'chocolate'],
    mesa(J, t) {
      const ids = _mezclar(this.ING.slice()).slice(0, 8);
      J.cartas = _mezclar(ids.concat(ids)).map((id) => ({ id, arriba: false, hecha: false }));
      J.abiertas = []; J.espera = 0; J.vistazo = t + 1300; // se ven todas un momento para memorizar
    },
    pos(i) { return { x: 6 + (i % 4) * 29, y: 34 + ((i / 4) | 0) * 36, w: 25, h: 32 }; },
    ini(J, t) { J.limite = t + 50000; J.ronda = 0; J.nueva = 0; J.fallo = 0; this.mesa(J, t); },
    toque(J, x, y) {
      const t = performance.now();
      if (J.espera || J.nueva || t < J.vistazo) return;
      const i = J.cartas.findIndex((_, k) => { const p = this.pos(k); return x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h; });
      if (i < 0) return;
      const C = J.cartas[i];
      if (C.arriba || C.hecha) return;
      C.arriba = true; J.abiertas.push(i);
      if (J.abiertas.length === 2) {
        const [a, b] = J.abiertas.map((k) => J.cartas[k]);
        if (a.id === b.id) {
          a.hecha = b.hecha = true; J.abiertas = []; J.puntos += 2; _sumar(J, 'parejas');
          if (J.cartas.every((k) => k.hecha)) { J.puntos += 4; J.ronda++; _sumar(J, 'mesas'); J.limite += 10000; J.nueva = t + 800; _decir(J, '¡Página recuperada! +10 s'); }
        } else { J.espera = t + 650; J.limite -= 1500; J.fallo = t; }
      }
    },
    paso(J, t, dt, c) {
      if (J.espera && t >= J.espera) { for (const k of J.abiertas) J.cartas[k].arriba = false; J.abiertas = []; J.espera = 0; }
      if (J.nueva && t >= J.nueva) { J.nueva = 0; this.mesa(J, t); }
      // mesa de madera
      bandas(c, 0, 0, J.MW, J.MH, ['#c9925a', '#b07d4f']);
      for (let y = 6; y < J.MH; y += 12) { R(c, 0, y, J.MW, 0.6, 'rgba(91,58,36,.25)'); linea(c, [[(y * 37) % 110, y + 3], [(y * 37) % 110 + 12, y + 3.6]], 'rgba(91,58,36,.18)', 0.5); }
      // hoja del recetario
      c.save(); c.rotate(-0.015);
      forma(c, 6, 4, 113, 24, 3); c.fillStyle = '#fff8e8'; c.fill(); c.strokeStyle = 'rgba(91,58,36,.25)'; c.lineWidth = 0.5; c.stroke();
      for (let x = 10; x < 116; x += 6) disco(c, x, 4, 0.9, '#b07d4f');
      c.restore();
      _texto(c, 'Recetario de la abuela', 62.5, 11.5, 6, PAL.R);
      _texto(c, 'Página ' + (J.ronda + 1), 62.5, 20, 5, PAL.M);
      const resto = Math.max(0, J.limite - t), frac = Math.min(1, resto / 50000);
      forma(c, 22, 24, 81, 2.4, 1.2); c.fillStyle = 'rgba(91,58,36,.15)'; c.fill();
      if (frac > 0) { forma(c, 22, 24, 81 * frac, 2.4, 1.2); c.fillStyle = t - J.fallo < 400 || frac < 0.2 ? PAL.r : PAL.G; c.fill(); }
      const ver = t < J.vistazo;
      J.cartas.forEach((C, i) => {
        const p = this.pos(i);
        c.fillStyle = 'rgba(42,26,20,.25)'; forma(c, p.x + 0.8, p.y + 1.2, p.w, p.h, 2); c.fill();
        if (C.arriba || C.hecha || ver) {
          caja(c, p.x, p.y, p.w, p.h, C.hecha ? '#e7f2dc' : '#fffaf1');
          _ico(c, C.id, p.x + p.w / 2, p.y + p.h / 2, 1.35);
          if (C.hecha) _texto(c, '✓', p.x + p.w - 3.5, p.y + 3.5, 4.5, PAL.G);
        } else {
          caja(c, p.x, p.y, p.w, p.h, PAL.R);
          forma(c, p.x + 2.5, p.y + 2.5, p.w - 5, p.h - 5, 1.2); c.strokeStyle = 'rgba(255,233,168,.6)'; c.lineWidth = 0.5; c.stroke();
          _texto(c, '✿', p.x + p.w / 2, p.y + p.h / 2, 9, 'rgba(255,233,168,.85)');
        }
      });
      if (ver) _texto(c, '¡Memoriza!', 62.5, 182, 6.5, '#fff8e8', 'center', 'rgba(42,26,20,.5)');
      _rotulo(c, J, t);
    },
  },

  /* ---------- Faroles en la noche larga: calles del pueblo ---------- */
  faroles: {
    CALLES: ['Calle del Mercado', 'Calle de la Fuente', 'Plaza Mayor', 'Calle del Molino', 'Camino del Río', 'Calle de las Flores', 'Cuesta del Reloj'],
    ini(J) {
      J.vidas = 3; J.luces = 0; J.calle = 1; J.ancho = 0.26; J.vel = 0.0026; J.fase = 0; J.chispa = 0;
      J.zonaBase = 0.25 + Math.random() * 0.5; spriteMascota(S.pet, 20 * PET_RES);
    },
    zona(J, t) { return J.calle >= 3 ? Math.max(J.ancho / 2, Math.min(1 - J.ancho / 2, J.zonaBase + Math.sin(t / 650) * 0.17)) : J.zonaBase; },
    toque(J) {
      const t = performance.now(), p = (Math.sin(J.fase) + 1) / 2, d = Math.abs(p - this.zona(J, t));
      if (d < J.ancho / 2) {
        const perfecto = d < J.ancho / 6;
        J.puntos += perfecto ? 2 : 1; J.luces++; _sumar(J, 'luces'); if (perfecto) { _sumar(J, 'perfectos'); _decir(J, '¡Perfecto! +2'); }
        J.chispa = t;
        J.ancho = Math.max(0.07, J.ancho * 0.92); J.vel = Math.min(0.0075, J.vel * 1.06);
        J.zonaBase = 0.15 + Math.random() * 0.7;
        if (J.luces >= 5) { J.luces = 0; J.calle++; _sumar(J, 'calles'); J.puntos += 3; _decir(J, '¡Calle encendida! +3'); }
      } else { J.vidas--; J.golpe = t; _decir(J, 'Se apagó la llama'); }
    },
    tecla(J, k) { if (k === ' ' || k === 'Enter') this.toque(J); },
    paso(J, t, dt, c) {
      J.fase += J.vel * dt;
      const encendidos = J.luces;
      bandas(c, 0, 0, J.MW, 150, ['#141a38', '#2a2a58', '#4c4170']);
      const r = rngPx(7);
      for (let i = 0; i < 26; i++) disco(c, r() * J.MW, r() * 70, 0.25 + r() * 0.35, `rgba(255,250,240,${0.35 + 0.5 * Math.abs(Math.sin(t / 900 + i))})`);
      disco(c, 100, 20, 7, '#f6ecc8'); disco(c, 103, 18, 6.2, '#2a2a58');
      // casas de la calle: sus ventanas se encienden con los faroles
      const casas = [[0, 26, 40, '#3d3560', '#2a2448'], [24, 30, 50, '#4a4070', '#2e2850'], [52, 24, 36, '#3d3560', '#2a2448'], [74, 28, 46, '#4a4070', '#2e2850'], [100, 26, 40, '#3d3560', '#2a2448']];
      casas.forEach(([x, w, h, col, techo], i) => {
        R(c, x, 148 - h, w, h, col);
        triangulo(c, x - 1.5, 148 - h + 0.5, x + w / 2, 148 - h - 11, x + w + 1.5, 148 - h + 0.5, techo, null);
        linea(c, [[x - 0.5, 148 - h - 0.5], [x + w / 2, 148 - h - 10.2], [x + w + 0.5, 148 - h - 0.5]], '#e8eef5', 1);
        for (let f = 0; f < 2; f++) for (let k = 0; k < 2; k++) {
          const on = i < encendidos || (f + k + i) % 3 === 0 && i <= encendidos;
          forma(c, x + 4 + k * (w - 13), 148 - h + 8 + f * 13, 5, 6, 1); c.fillStyle = on ? '#ffd76e' : '#2a2448'; c.fill();
        }
      });
      // calle
      bandas(c, 0, 146, J.MW, 44, ['#e9eef3', '#d6dee6']);
      R(c, 0, 146, J.MW, 1.2, '#ffffff');
      for (let x = 4; x < J.MW; x += 12) _elipse(c, x, 158 + (x % 3), 4, 0.8, 'rgba(160,175,190,.35)');
      copos(c, J.MW, J.MH, t, 18);
      // faroles
      for (let i = 0; i < 5; i++) {
        const x = 12 + i * 21, on = i < encendidos;
        if (on) {
          const g = c.createRadialGradient(x, 110, 0, x, 110, 18);
          g.addColorStop(0, 'rgba(255,214,120,.6)'); g.addColorStop(1, 'rgba(255,214,120,0)');
          c.fillStyle = g; c.beginPath(); c.arc(x, 110, 18, 0, TAU); c.fill();
          _elipse(c, x, 147, 9, 1.6, 'rgba(255,214,120,.35)');
        }
        R(c, x - 0.8, 114, 1.6, 33, '#26223a'); R(c, x - 2.5, 145, 5, 2, '#26223a');
        caja(c, x - 3.5, 105, 7, 9, on ? '#ffd36b' : '#4d4866', '#26223a');
        if (on) disco(c, x, 109.5, 1.3 + Math.sin(t / 120 + i) * 0.3, '#fff3c0');
        triangulo(c, x - 4.5, 105.5, x, 101.5, x + 4.5, 105.5, '#26223a', null);
      }
      const spr = spriteMascota(S.pet, 20 * PET_RES);
      if (spr) dibMascota(c, spr, 116 + _sacudir(J, t), 168, t, 0, true);
      // cartel de la calle
      forma(c, 4, 4, 70, 12, 3); c.fillStyle = 'rgba(42,26,20,.62)'; c.fill();
      _texto(c, this.CALLES[(J.calle - 1) % this.CALLES.length], 8, 10.2, 5.5, '#ffe9a8', 'left');
      for (let i = 0; i < 5; i++) disco(c, 50 + i * 4.6, 10, 1.3, i < encendidos ? '#ffd36b' : 'rgba(255,255,255,.3)');
      // barra del mechero
      const p = (Math.sin(J.fase) + 1) / 2, z = this.zona(J, t);
      forma(c, 8, 172, 96, 11, 5.5); c.fillStyle = '#2a2448'; c.fill();
      forma(c, 8.6 + 94.8 * (z - J.ancho / 2), 172.8, 94.8 * J.ancho, 9.4, 4.7); c.fillStyle = PAL.y; c.fill();
      R(c, 8.6 + 94.8 * z - 0.3, 172.8, 0.6, 9.4, '#fff3c0');
      const fx = 8.6 + 94.8 * p;
      disco(c, fx, 177.5, 3.8, PAL.o); disco(c, fx, 176.8, 1.9, '#ffe08a');
      if (t - J.chispa < 300) for (let k = 0; k < 6; k++) disco(c, fx + Math.cos(k) * (t - J.chispa) / 30, 177 + Math.sin(k) * (t - J.chispa) / 40, 0.6, '#ffe08a');
      _rotulo(c, J, t);
    },
  },

  /* ---------- El huerto encantado: el huerto con sus surcos ---------- */
  huerto: {
    AG: [[25, 92], [62.5, 92], [100, 92], [25, 126], [62.5, 126], [100, 126], [25, 160], [62.5, 160], [100, 160]],
    ini(J) { J.vidas = 3; J.topos = []; J.prox = 0; J.puf = []; },
    toque(J, x, y) {
      const t = performance.now();
      for (let i = J.topos.length - 1; i >= 0; i--) {
        const T = J.topos[i], [hx, hy] = this.AG[T.h];
        if (Math.abs(x - hx) < 14 && y > hy - 22 && y < hy + 7) {
          J.topos.splice(i, 1);
          if (T.erizo) { J.vidas--; J.golpe = t; _sumar(J, 'erizos'); J.st.limpios = 0; _decir(J, '¡Pincha! Era un erizo'); J.puf.push({ x: hx, y: hy - 8, t, txt: '−1' }); return; }
          J.puntos += T.dorado ? 3 : 1; _sumar(J, 'topos'); if (T.dorado) _sumar(J, 'dorados');
          if (!J.st.erizos) J.st.limpios = J.st.topos;
          J.puf.push({ x: hx, y: hy - 8, t, dorado: T.dorado, txt: T.dorado ? '+3' : '+1' });
          return;
        }
      }
    },
    nuevo(J, t) {
      const libres = this.AG.map((_, i) => i).filter((i) => !J.topos.some((T) => T.h === i));
      if (!libres.length) return;
      const erizo = J.puntos >= 10 && Math.random() < 0.17;
      J.topos.push({ h: libres[(Math.random() * libres.length) | 0], t0: t, dur: Math.max(650, 1400 - J.puntos * 12), dorado: !erizo && Math.random() < 0.1, erizo });
    },
    paso(J, t, dt, c) {
      if (t >= J.prox) { this.nuevo(J, t); if (J.puntos >= 25 && Math.random() < 0.35) this.nuevo(J, t); J.prox = t + Math.max(320, 850 - J.puntos * 10); }
      for (let i = J.topos.length - 1; i >= 0; i--) {
        const T = J.topos[i];
        if (t - T.t0 > T.dur) { J.topos.splice(i, 1); if (!T.erizo) { J.vidas--; J.golpe = t; _decir(J, 'Se escapó un topo'); } }
      }
      const luz = luzDeHora(horaMadrid());
      bandas(c, 0, 0, J.MW, 58, CIELOS[luz]);
      colinas(c, J.MW, 58, luz);
      granero(c, 4, 60, true); arbol(c, 108, 62, t, true);
      // valla
      for (let x = 30; x < 98; x += 7) { caja(c, x, 50, 2.6, 12, '#c9925a'); }
      R(c, 28, 53, 72, 1.4, '#9a6a44'); R(c, 28, 58, 72, 1.4, '#9a6a44');
      // tierra con surcos
      bandas(c, 0, 62, J.MW, J.MH - 62, ['#a9c58a', '#94b676']);
      for (let fila = 0; fila < 3; fila++) {
        const y = 78 + fila * 34;
        forma(c, 4, y, 117, 22, 9); c.fillStyle = '#a97b52'; c.fill();
        for (let k = 0; k < 4; k++) R(c, 8, y + 4 + k * 4.5, 109, 0.6, 'rgba(91,58,36,.22)');
        for (const sx of [44, 81]) { linea(c, [[sx - 2, y + 9], [sx, y + 4], [sx + 2, y + 9]], PAL.G, 0.9); linea(c, [[sx, y + 9], [sx, y + 3]], PAL.g, 0.8); disco(c, sx, y + 10, 1.3, PAL.o); }
      }
      const sx = _sacudir(J, t);
      this.AG.forEach(([hx, hy], i) => {
        _elipse(c, hx + sx, hy + 1, 12, 4.6, '#8a5a3a');
        _elipse(c, hx + sx, hy, 9.5, 3.4, '#3f281d');
        const T = J.topos.find((k) => k.h === i);
        if (!T) return;
        const f = (t - T.t0) / T.dur, sube = Math.min(1, Math.sin(Math.min(1, f) * Math.PI) * 1.8), by = hy - sube * 12;
        c.save(); c.beginPath(); c.rect(hx - 14, hy - 30, 28, 30); c.clip();
        if (T.erizo) {
          for (let k = -3; k <= 3; k++) triangulo(c, hx + sx + k * 2.2 - 1.6, by + 2, hx + sx + k * 2.6, by - 5 + Math.abs(k) * 0.9, hx + sx + k * 2.2 + 1.6, by + 2, '#5b4a3e', null);
          _elipse(c, hx + sx, by + 4, 7, 7, '#6d5a4c', LN);
          _elipse(c, hx + sx, by + 6, 4, 3.4, '#f0dcc0');
          disco(c, hx - 1.6 + sx, by + 5, 0.7, LN); disco(c, hx + 1.6 + sx, by + 5, 0.7, LN); disco(c, hx + sx, by + 7, 0.8, LN);
        } else {
          const col = T.dorado ? '#e0b23c' : '#7a5a48';
          _elipse(c, hx + sx, by + 4, 7, 8, col, LN);
          _elipse(c, hx + sx, by + 5.5, 4.2, 3.6, T.dorado ? '#f3d27a' : '#a3826c');
          disco(c, hx - 2.5 + sx, by + 1, 0.9, LN); disco(c, hx + 2.5 + sx, by + 1, 0.9, LN);
          disco(c, hx - 2.2 + sx, by + 0.6, 0.3, '#fff'); disco(c, hx + 2.8 + sx, by + 0.6, 0.3, '#fff');
          _elipse(c, hx + sx, by + 3.6, 2, 1.4, PAL.p, LN);
          if (T.dorado) centelleo(c, hx + 6, by - 4, t);
        }
        c.restore();
        c.beginPath(); c.ellipse(hx + sx, hy, 9.5, 3.4, 0, 0, Math.PI); c.fillStyle = '#8a5a3a'; c.fill();
        // tiempo que le queda al topo
        if (!T.erizo) { const q = Math.max(0, 1 - f); forma(c, hx - 6, hy + 5, 12 * q, 1.2, 0.6); c.fillStyle = q < 0.3 ? PAL.r : 'rgba(255,250,240,.8)'; c.fill(); }
      });
      for (let i = J.puf.length - 1; i >= 0; i--) {
        const P = J.puf[i], e = (t - P.t) / 450;
        if (e > 1) { J.puf.splice(i, 1); continue; }
        c.globalAlpha = 1 - e;
        for (let k = 0; k < 6; k++) disco(c, P.x + Math.cos(k * 1.05) * 9 * e, P.y + Math.sin(k * 1.05) * 6 * e, 2 * (1 - e) + 0.5, P.dorado ? PAL.y : '#f3e6d0');
        _texto(c, P.txt, P.x, P.y - 8 - e * 6, 7, P.txt === '−1' ? PAL.r : P.dorado ? '#b8902a' : '#fffaf1', 'center', 'rgba(42,26,20,.4)');
        c.globalAlpha = 1;
      }
      _rotulo(c, J, t);
    },
  },

  /* ---------- El coro del 24: el escenario de la plaza ---------- */
  coro: {
    X: [30, 62.5, 95], LINEA: 146, COLS: ['#e2557a', '#f6c544', '#7cc0e8'], CANTAN: [1, 2, 6, 0, 5],
    ini(J) {
      J.vidas = 5; J.notas = []; J.prox = 0; J.combo = 0; J.flash = [0, 0, 0];
      const cap = (S.historias.coro || {}).cap || 0;
      J.cantores = this.CANTAN.slice(0, Math.min(5, 1 + cap));
      for (const v of J.cantores) spriteMascota(VECINOS[v], 18 * PET_RES);
      spriteMascota(S.pet, 22 * PET_RES);
    },
    toque(J, x) {
      const col = x < 46 ? 0 : x < 79 ? 1 : 2, t = performance.now();
      let mejor = -1, dm = 13;
      J.notas.forEach((N, i) => { const d = Math.abs(N.y - this.LINEA); if (N.c === col && d < dm) { dm = d; mejor = i; } });
      if (mejor >= 0) {
        J.notas.splice(mejor, 1); J.puntos += dm < 4.5 ? 2 : 1; J.combo++; _sumar(J, 'notas'); _max(J, 'combo', J.combo); J.flash[col] = t;
        if (J.combo > 0 && J.combo % 10 === 0) { J.puntos += 3; _decir(J, `¡${J.combo} seguidas! +3`); }
      } else J.combo = 0;
    },
    tecla(J, k) { const m = { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 1, ' ': 1, ArrowRight: 2 }; if (k in m) this.toque(J, this.X[m[k]]); },
    paso(J, t, dt, c) {
      const v = 0.055 + Math.min(0.06, J.puntos * 0.0008);
      if (t >= J.prox) {
        const a = (Math.random() * 3) | 0;
        J.notas.push({ c: a, y: 44 });
        if (J.puntos >= 20 && Math.random() < 0.25) J.notas.push({ c: (a + 1 + ((Math.random() * 2) | 0)) % 3, y: 44 });
        J.prox = t + Math.max(300, 720 - J.puntos * 6);
      }
      for (let i = J.notas.length - 1; i >= 0; i--) {
        const N = J.notas[i]; N.y += v * dt;
        if (N.y > this.LINEA + 14) { J.notas.splice(i, 1); J.vidas--; J.golpe = t; J.combo = 0; }
      }
      // escenario: fondo, focos, telón
      bandas(c, 0, 0, J.MW, J.MH, ['#3a0e18', '#5c1722', '#3a0e18']);
      for (const [x, k] of [[30, 0], [95, 1]]) {
        const a = 0.12 + 0.05 * Math.sin(t / 500 + k * 2);
        c.beginPath(); c.moveTo(x - 3, 0); c.lineTo(x + 3, 0); c.lineTo(x + 26, 160); c.lineTo(x - 26, 160); c.closePath();
        c.fillStyle = `rgba(255,236,170,${a})`; c.fill();
      }
      J.cantores.forEach((vi, i) => {
        const spr = spriteMascota(VECINOS[vi], 18 * PET_RES);
        const salto = ((t / 420 + i) | 0) % 2 ? 1 : 0;
        if (spr) dibMascota(c, spr, 18 + i * 22, 40, t, salto, false);
      });
      // telón a los lados
      for (const lado of [0, 1]) {
        const x0 = lado ? J.MW - 12 : 0;
        bandas(c, x0, 0, 12, 160, ['#9a2638', '#7a1f2e']);
        for (let k = 2; k < 12; k += 3.5) R(c, x0 + k, 0, 1.2, 160, 'rgba(0,0,0,.18)');
        caja(c, lado ? J.MW - 13 : 8, 70, 5, 3, '#b8902a');
      }
      bandas(c, 0, 0, J.MW, 7, ['#9a2638', '#7a1f2e']);
      for (let x = 0; x < J.MW; x += 4) disco(c, x + 2, 7.5, 1.1, '#d9b04a');
      this.X.forEach((x, i) => {
        c.globalAlpha = 0.12; forma(c, x - 11, 46, 22, 112, 6); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = 1;
        if (t - J.flash[i] < 220) disco(c, x, this.LINEA, 12, 'rgba(255,224,138,.55)');
        c.beginPath(); c.arc(x, this.LINEA, 7.5, 0, TAU); c.strokeStyle = PAL.y; c.lineWidth = 1; c.stroke();
        c.beginPath(); c.arc(x, this.LINEA, 4, 0, TAU); c.strokeStyle = 'rgba(246,197,68,.45)'; c.lineWidth = 0.6; c.stroke();
      });
      for (const N of J.notas) {
        const x = this.X[N.c], cerca = Math.abs(N.y - this.LINEA) < 13;
        if (cerca) disco(c, x, N.y, 7.5, 'rgba(255,255,255,.25)');
        disco(c, x, N.y, 6, LN); disco(c, x, N.y, 5.4, this.COLS[N.c]);
        _texto(c, '♪', x, N.y + 0.3, 8, '#fffaf1');
      }
      // tablas del escenario y candilejas
      bandas(c, 0, 160, J.MW, 30, ['#b07d4f', '#8a5a3a']); R(c, 0, 160, J.MW, 1, LN);
      for (let x = 0; x < J.MW; x += 14) R(c, x, 160, 0.6, 30, 'rgba(91,58,36,.5)');
      for (let x = 6; x < J.MW; x += 12) { disco(c, x, 161.5, 1.4, '#ffe08a'); }
      const spr = spriteMascota(S.pet, 22 * PET_RES);
      if (spr) dibMascota(c, spr, 62.5 + _sacudir(J, t), 188, t, 0, true);
      if (J.combo >= 3) _texto(c, `${J.combo} seguidas`, 117, 169, 6, '#ffe9a8', 'right', 'rgba(0,0,0,.4)');
      _rotulo(c, J, t);
    },
  },
};
