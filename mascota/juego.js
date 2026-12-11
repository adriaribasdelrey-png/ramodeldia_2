/* «Tu mascota»: tiempo real, partida, acciones y pantallas.
   Necesita dibujo.js (dibujo SVG), pixel.js (pixel art) y datos.js (contenido). */

/* ===================== Hora (del servidor, como el calendario) ===================== */
const MIN = 60000;
let DESFASE = 0;
const ahora = () => Date.now() + DESFASE;
async function sincronizarHora() {
  try {
    const r = await fetch(location.href.split('#')[0], { method: 'HEAD', cache: 'no-store' });
    const d = r.headers.get('date'), s = d ? new Date(d).getTime() : NaN;
    if (!isNaN(s) && Math.abs(s - Date.now()) > 90 * 1000) DESFASE = s - Date.now();
  } catch (e) {}
}
const FMT_DIA = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' });
const FMT_HM = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const diaDe = (ms) => FMT_DIA.format(new Date(ms));
function horaMin() { const [h, m] = FMT_HM.format(new Date(ahora())).split(':').map(Number); return [h % 24, m]; }
const horaMadrid = () => horaMin()[0];
const minutosHastaMedianoche = () => { const [h, m] = horaMin(); return 24 * 60 - (h * 60 + m); };
const indiceDia = (dia) => { const [y, m, d] = dia.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(2026, 11, 1)) / 864e5); };
function rng(seed) { let s = (Math.abs(seed | 0) % 2147483646) + 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function fmtMin(m) {
  m = Math.max(0, Math.ceil(m));
  if (m < 60) return m + ' min';
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/* ===================== Partida ===================== */
const CLAVE_PARTIDA = 'mascota-partida';
let S = null;
let ENVIVO = true;
const COLA = [];

function estadoBase(pet) {
  const t = ahora();
  return {
    v: 1, versionVista: '', creada: t, pet,
    b: { hambre: 70, sed: 65, sueno: 90, feliz: 90 }, corazones: 100, xp: 0, nivel: 1,
    inv: { zanahoria: 3, galleta: 2, leche: 1, harina: 1, huevo: 1 },
    cocina: { fogon: null, horno: null }, recetas: ['tortitas'], xpCocina: 0,
    amigos: {}, tesoros: [], pareja: null, cria: null, historias: {},
    ropa: pet.complemento && pet.complemento !== 'ninguno' ? [pet.complemento] : [], mejoras: {},
    parcelas: Array.from({ length: 6 }, () => ({ c: null })),
    durmiendo: false, trabajo: null, puesto: {}, agua: { n: AGUA.cubos, t },
    vend: {}, dia: '', encargos: [], misiones: [], cont: {}, juegosHoy: 0, regalo: { ultimo: '', racha: 0 },
    t, vistos: {}, registro: [], sala: 'casa',
  };
}
function migrar(g) {
  // Aquí irán los cambios de futuras versiones (if (g.v < 2) { ...; g.v = 2; }).
  const base = estadoBase(g.pet);
  for (const k in base) if (g[k] === undefined) g[k] = base[k];
  while (g.parcelas.length < 6) g.parcelas.push({ c: null });
  return g;
}
function cargarPartida() {
  try { const g = JSON.parse(localStorage.getItem(CLAVE_PARTIDA) || 'null'); if (g && g.pet && ESPECIES[g.pet.especie]) return migrar(g); } catch (e) {}
  return null;
}
function guardar() { if (S) try { localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(S)); } catch (e) {} }
function registrar(txt) {
  if (ENVIVO) aviso(txt);
  else { S.registro.push(txt); if (S.registro.length > 10) S.registro.shift(); }
}

/* ===================== Tiempo real ===================== */
function simular(hasta) {
  let n = Math.floor((hasta - S.t) / MIN);
  if (n <= 0) return;
  if (n > 7 * 1440) { S.t = hasta - 7 * 1440 * MIN; n = 7 * 1440; }
  const antes = ENVIVO; ENVIVO = antes && n <= 2;
  for (let i = 0; i < n; i++) { S.t += MIN; minuto(S.t); }
  ENVIVO = antes;
}
function minuto(m) {
  const b = S.b, dorm = S.durmiendo, trab = !!S.trabajo;
  b.hambre -= BAJA.hambre * (dorm ? 0.5 : trab ? CANSANCIO.hambre : 1);
  b.sed -= BAJA.sed * (dorm ? 0.5 : trab ? CANSANCIO.sed : 1);
  if (dorm) b.sueno += DUERME_RECUPERA * (S.mejoras.cama ? 1.3 : 1);
  else b.sueno -= BAJA.sueno * (trab ? CANSANCIO.sueno : 1);
  let f = BAJA.feliz * (trab ? 1.5 : 1) * (dorm ? 0.5 : 1);
  if (Math.min(b.hambre, b.sed, b.sueno) < 25) f *= 2;
  b.feliz -= f;
  for (const k in b) b[k] = Math.max(0, Math.min(100, b[k]));
  if (dorm && b.sueno >= 100) { S.durmiendo = false; registrar(`${S.pet.nombre} se ha despertado descansada.`); }
  if (S.trabajo) minutoTrabajo(m);
  if (S.cria) {
    const cb = S.cria.b;
    cb.hambre = Math.max(0, cb.hambre - CRIA.baja.hambre);
    cb.feliz = Math.max(0, cb.feliz - CRIA.baja.feliz * (cb.hambre < 25 ? 2 : 1));
    // de adulta, cada hora recoge las cosechas que estén listas
    if (etapaCria() === 2 && Math.floor(m / MIN) % 60 === 0)
      for (let i = 0; i < nParcelas(); i++) if (S.parcelas[i].c && lista(S.parcelas[i], m)) { const C = cosechar(i, m); registrar(`${S.cria.cfg.nombre} ha recogido ${C.n.toLowerCase()} en la granja.`); }
  }
}

/* ===================== Niveles y contadores ===================== */
function ganarXP(n) {
  S.xp += n;
  while (S.nivel < NIVEL_MAX && S.xp >= XP_NIVEL[S.nivel + 1]) { S.nivel++; COLA.push(['nivel', S.nivel]); }
}
const contar = (k, n = 1) => { S.cont[k] = (S.cont[k] || 0) + n; };
const nParcelas = () => PARCELAS_NIVEL[S.nivel];
const disponibles = () => Object.keys(CULTIVOS).filter((id) => CULTIVOS[id].nv <= S.nivel);
function nivelDeParcela(i) { for (let n = 1; n <= NIVEL_MAX; n++) if (PARCELAS_NIVEL[n] > i) return n; return NIVEL_MAX; }

/* ===================== Granja ===================== */
const duracion = (p) => CULTIVOS[p.c].min * MIN * (p.r ? 0.75 : 1);
const lista = (p, m = ahora()) => !!p.c && m >= p.t + duracion(p);
const queda = (p, m = ahora()) => (p.t + duracion(p) - m) / MIN;
function fase(p, m = ahora()) { const k = (m - p.t) / duracion(p); return k >= 1 ? 3 : k < 0.12 ? 0 : k < 0.5 ? 1 : 2; }
function cosechar(i, m = ahora()) {
  const p = S.parcelas[i], C = CULTIVOS[p.c];
  S.inv[p.c] = (S.inv[p.c] || 0) + C.da;
  ganarXP(C.xp); contar('cosechar');
  S.parcelas[i] = { c: null };
  return C;
}

/* ===================== Mercado: precios del día ===================== */
const _fac = new Map();
function factor(id, di) {
  di = Math.max(0, di);
  const k = id + ':' + di;
  if (_fac.has(k)) return _fac.get(k);
  const r = rng(hash('precio-' + id));
  let f = 1;
  for (let d = 0; d <= di; d++) { f += (r() - 0.5) * 0.34 + (1 - f) * 0.2; f = Math.min(1.5, Math.max(0.6, f)); }
  _fac.set(k, f);
  return f;
}
const diaHoy = () => indiceDia(S.dia || diaDe(ahora()));
function estrellaDe(di) { const l = disponibles(); return l[hash('estrella' + di) % l.length]; }
function precioDia(id, di = diaHoy()) {
  if (esPlato(id)) { const b = baseDe(id); return RECETAS[b].precio * CALIDAD.precio[estDe(id)] * (1 + (factor(b, di) - 1) * 0.4); }
  return CULTIVOS[id].precio * factor(id, di) * (estrellaDe(di) === id ? 1.5 : 1);
}
/* ---------- Platos: en el inventario se guardan como 'pastel' (1★), 'pastel~2' o 'pastel~3' ---------- */
const baseDe = (id) => String(id).split('~')[0];
const estDe = (id) => +(String(id).split('~')[1] || 1);
const esPlato = (id) => !!RECETAS[baseDe(id)];
const claveP = (r, e) => e > 1 ? r + '~' + e : r;
function defDe(id) {
  if (!esPlato(id)) return CULTIVOS[id] || COMIDAS[id] || INGREDIENTES[id] || OBJETOS[id];
  const P = RECETAS[baseDe(id)], e = estDe(id), come = {};
  for (const k in P.come) come[k] = Math.round(P.come[k] * CALIDAD.come[e]);
  return { n: P.n, come, precio: P.precio, est: e };
}
const nombreDe = (id) => (defDe(id) || { n: id }).n;
const estrellas = (id) => esPlato(id) ? ' ' + '★'.repeat(estDe(id)) : '';
// Cuántos tienes de algo (los platos cuentan todas las calidades)
function cuenta(id) {
  if (!RECETAS[id]) return S.inv[id] || 0;
  return [1, 2, 3].reduce((t, e) => t + (S.inv[claveP(id, e)] || 0), 0);
}
function quitar(id, n) {
  const claves = RECETAS[id] ? [1, 2, 3].map((e) => claveP(id, e)) : [id];
  for (const k of claves) { const q = Math.min(n, S.inv[k] || 0); S.inv[k] = (S.inv[k] || 0) - q; n -= q; if (!S.inv[k]) delete S.inv[k]; }
}
const platosEn = (o) => Object.keys(o).filter(esPlato);
const nivelCocina = () => S.xpCocina >= XP_COCINA[3] ? 3 : S.xpCocina >= XP_COCINA[2] ? 2 : 1;
const tieneUt = (u) => u === 'fogon' || !!S.mejoras.horno;
const platoListo = (u) => { const c = S.cocina[u]; return !!c && ahora() >= c.t + RECETAS[c.r].min * MIN; };
const quedaPlato = (u) => { const c = S.cocina[u]; return c ? Math.max(0, Math.ceil((c.t + RECETAS[c.r].min * MIN - ahora()) / MIN)) : 0; };
const puedeCocinar = (r) => Object.entries(RECETAS[r].ing).every(([id, n]) => cuenta(id) >= n);
function vendidos(id, m = ahora()) {
  const v = S.vend[id];
  if (!v) return 0;
  const baja = Math.floor((m - v.t) / (20 * MIN));
  if (baja > 0) { v.n = Math.max(0, v.n - baja); v.t += baja * 20 * MIN; }
  if (!v.n) { delete S.vend[id]; return 0; }
  return v.n;
}
function marcarVenta(id, m = ahora()) { const n = vendidos(id, m); S.vend[id] = { n: n + 1, t: S.vend[id] ? S.vend[id].t : m }; }
const precioMercado = (id) => Math.max(1, Math.round(precioDia(id) * Math.max(0.6, 1 - 0.04 * vendidos(id))));
const precioPuesto = (id) => Math.max(1, Math.round(precioMercado(id) * 1.2 * (S.mejoras.cartel ? 1.1 : 1)));

/* ===================== Encargos, misiones y regalo ===================== */
function generarEncargos(dia) {
  const r = rng(hash('enc' + dia + '-' + S.nivel));
  const dispo = disponibles();
  const orden = VECINOS.map((v, i) => i).sort(() => r() - 0.5);
  const lista = [];
  for (let i = 0; i < ENCARGOS_DIA(S.nivel); i++) {
    const items = {};
    const tipos = 1 + Math.floor(r() * Math.min(3, dispo.length));
    for (let k = 0; k < tipos; k++) {
      const id = dispo[Math.floor(r() * dispo.length)], C = CULTIVOS[id];
      items[id] = (items[id] || 0) + Math.max(1, Math.round(C.da * (0.6 + r() * (0.8 + S.nivel * 0.12))));
    }
    let valor = 0, xp = 0;
    for (const id in items) { valor += CULTIVOS[id].precio * items[id]; xp += CULTIVOS[id].xp * items[id]; }
    lista.push({ v: orden[i % orden.length], items, premio: Math.round(valor * (1.6 + r() * 0.6)) + 5, xp: Math.round(xp * 0.5) + 6,
      frase: FRASES[Math.floor(r() * FRASES.length)], estado: 'abierto' });
  }
  // Desde el nivel 3, un vecino pide un plato cocinado (paga mucho más)
  const platos = Object.keys(RECETAS).filter((k) => RECETAS[k].nv <= S.nivel);
  if (S.nivel >= 3 && platos.length) {
    const id = platos[Math.floor(r() * platos.length)], n = r() < 0.3 ? 2 : 1;
    lista.push({ v: orden[lista.length % orden.length], items: { [id]: n }, premio: Math.round(RECETAS[id].precio * n * (1.7 + r() * 0.5)), xp: 14 * n,
      frase: FRASES[Math.floor(r() * FRASES.length)], estado: 'abierto' });
  }
  return lista;
}
function generarMisiones(dia) {
  const r = rng(hash('mis' + dia));
  return MISIONES.slice().sort(() => r() - 0.5).slice(0, 3).map((m) => ({ k: m.k, n: m.n, txt: m.txt, premio: m.premio, cobrada: false }));
}
function revisarDia() {
  const hoy = diaDe(ahora());
  if (S.dia === hoy) return;
  const habia = !!S.dia;
  S.dia = hoy;
  S.encargos = generarEncargos(hoy);
  S.misiones = generarMisiones(hoy);
  S.cont = {}; S.juegosHoy = 0;
  if (habia && S.pareja) {
    const P = S.pareja;
    if (indiceDia(hoy) - indiceDia(P.cita || P.desde) > PAREJA.olvido) P.amor = Math.max(0, P.amor - PAREJA.baja);
    if (P.juntos) {
      let n = 0;
      for (let i = 0; i < nParcelas(); i++) { const p = S.parcelas[i]; if (p.c && !p.r) { p.r = true; n++; } }
      if (n) registrar(`${nombreCorto(P.i)} ha regado ${n} ${n === 1 ? 'bancal' : 'bancales'} esta mañana.`);
    }
    if (P.criaPedida && !S.cria) { S.cria = crearCria(); P.criaPedida = ''; COLA.push(['nacimiento']); }
  }
  if (habia && S.cria && S.cria.nace !== hoy) {
    const C = S.cria, antes = etapaCria();
    if (C.b.hambre >= 30 && C.b.feliz >= 30) C.dias++;
    else registrar(`${C.cfg.nombre} no ha crecido hoy: necesita más biberones y juegos.`);
    if (etapaCria() > antes) registrar(`¡${C.cfg.nombre} ha crecido! Ahora es ${CRIA.etapas[etapaCria()][1].toLowerCase()}.`);
  }
  if (habia) for (const i in S.amigos) { const A = S.amigos[i]; if (A.p > 0 && indiceDia(hoy) - indiceDia(A.ult || hoy) > AMISTAD.olvido) A.p = Math.max(0, A.p - AMISTAD.baja); }
  if (habia) registrar('¡Nuevo día! Hay encargos nuevos en el tablón y los precios han cambiado.');
}
const aceptados = () => S.encargos.filter((e) => e.estado === 'aceptado').length;
const tieneItems = (items) => Object.keys(items).every((id) => cuenta(id) >= items[id]);
const regaloPendiente = () => S.regalo.ultimo !== S.dia;
const misionesCobrables = () => S.misiones.filter((m) => !m.cobrada && (S.cont[m.k] || 0) >= m.n).length;
function cubosAgua() {
  const a = S.agua, m = ahora();
  if (a.n >= AGUA.cubos) { a.t = m; return a.n; }
  const r = Math.floor((m - a.t) / (AGUA.recarga * MIN));
  if (r > 0) { a.n = Math.min(AGUA.cubos, a.n + r); a.t += r * AGUA.recarga * MIN; }
  return a.n;
}

/* ===================== Trabajo ===================== */
const puedeTrabajar = () => !S.durmiendo && Math.min(S.b.hambre, S.b.sed, S.b.sueno) >= 30;
function minutoTrabajo(m) {
  const T = S.trabajo, b = S.b;
  if (m >= T.fin) return terminarTrabajo('fin');
  if (Math.min(b.hambre, b.sed, b.sueno) < 15) return terminarTrabajo('cansada');
  T.mins++;
  if (T.mins % 30 === 0) ganarXP(4);
  const vel = S.mejoras.cesta ? 1.25 : 1;
  if (T.tipo === 'cosechar') {
    T.acum += vel;
    if (T.acum < 2) return;
    T.acum = 0;
    for (let i = 0; i < nParcelas(); i++) {
      const p = S.parcelas[i];
      if (!lista(p, m)) continue;
      const id = p.c, C = cosechar(i, m);
      T.hecho.cosechas++;
      if (S.corazones >= C.semilla) { S.corazones -= C.semilla; S.parcelas[i] = { c: id, t: m, r: false }; }
    }
  } else if (T.tipo === 'regar') {
    for (let i = 0; i < nParcelas(); i++) { const p = S.parcelas[i]; if (p.c && !p.r) { p.r = true; T.hecho.regados++; } }
  } else if (T.tipo === 'puesto') {
    T.acum += vel;
    while (T.acum >= 5) {
      T.acum -= 5;
      const id = Object.keys(S.puesto).find((k) => S.puesto[k] > 0);
      if (!id) return terminarTrabajo('vacio');
      const pr = precioPuesto(id);
      if (!--S.puesto[id]) delete S.puesto[id];
      S.corazones += pr; marcarVenta(id, m); contar('vender');
      T.hecho.ventas++; T.hecho.cora += pr;
    }
  }
}
function empezarTrabajo(tipo, min) {
  const m = ahora();
  S.trabajo = { tipo, ini: m, fin: m + min * MIN, mins: 0, acum: 0, hecho: { cosechas: 0, ventas: 0, cora: 0, regados: 0 } };
  contar('trabajar');
  if (tipo === 'regar') for (let i = 0; i < nParcelas(); i++) { const p = S.parcelas[i]; if (p.c && !p.r) { p.r = true; S.trabajo.hecho.regados++; } }
}
function terminarTrabajo(motivo) {
  const T = S.trabajo; S.trabajo = null;
  const que = { fin: 'ha terminado su turno', cansada: 'estaba agotada y ha vuelto a casa', vacio: 'ha vendido todo lo del puesto', manual: 'ha dejado de trabajar' }[motivo];
  const res = [];
  if (T.hecho.cosechas) res.push(`${T.hecho.cosechas} cosechas`);
  if (T.hecho.ventas) res.push(`${T.hecho.ventas} ventas (+${T.hecho.cora} brunos)`);
  if (T.hecho.regados) res.push(`${T.hecho.regados} bancales regados`);
  registrar(`${S.pet.nombre} ${que}${res.length ? ': ' + res.join(', ') : ''}.`);
}

/* ===================== Interfaz: elementos ===================== */
const $ = (id) => document.getElementById(id);
const app = $('app'), escena = $('escena'), lienzo = $('lienzo'), capa = $('capa'), acciones = $('acciones');
const ctx = lienzo.getContext('2d');
const SALAS = { casa: 'Casa', cocina: 'Cocina', granja: 'Granja', mercado: 'Mercado', pueblo: 'Pueblo', juegos: 'Juegos' };
const HMIN = { casa: 110, cocina: 100, granja: 158, mercado: 56, pueblo: 118, juegos: 100 };
let KESC = 2, sala = 'casa', W = 125, H = 160, ESC = 3, zonas = [], ancla = null, salto = 0, parpadeoHasta = 0;
const efectos = [];

function medir() {
  const r = escena.getBoundingClientRect(), alto = Math.max(60, r.height - 14); // los 14 px de abajo quedan bajo el panel
  let s = r.width / 125, h = Math.floor(alto / s);
  if (h < HMIN[sala]) { h = HMIN[sala]; s = alto / h; }
  h = Math.min(h, 260);
  W = 125; H = h; ESC = s;
  // lienzo a la resolución real de la pantalla (hasta 3 píxeles reales por píxel de CSS)
  KESC = s * Math.min(3, window.devicePixelRatio || 1);
  lienzo.width = Math.round(W * KESC); lienzo.height = Math.round(H * KESC);
  for (const el of [lienzo, capa]) { el.style.width = W * s + 'px'; el.style.height = H * s + 'px'; }
  ctx.imageSmoothingEnabled = false;
}

/* ---------- Escena ---------- */
let ultimo = 0;
function bucle(t) {
  requestAnimationFrame(bucle);
  if (t - ultimo < 80 || !S) return;
  ultimo = t;
  pintarEscena(t);
}
function pintarEscena(t) {
  const c = ctx;
  PXK = KESC; c.setTransform(KESC, 0, 0, KESC, 0, 0); c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, W, H);
  const I = { t, luz: luzDeHora(horaMadrid()) };
  if (sala === 'granja') {
    const m = ahora(), n = nParcelas();
    I.parcelas = S.parcelas.map((p, i) => i >= n ? { estado: 'bloq' } : !p.c ? { estado: 'vacia' } : { estado: lista(p, m) ? 'lista' : 'crece', cultivo: p.c, fase: fase(p, m), regado: p.r });
    I.puestoIds = Object.keys(S.puesto).filter((k) => S.puesto[k] > 0).slice(0, 3);
    I.trabajando = !!S.trabajo;
  }
  if (sala === 'casa') I.apagada = S.durmiendo;
  if (sala === 'pueblo') I.vecinos = enPlaza();
  const res = ESCENAS[sala](c, W, H, I);
  zonas = res.zonas; ancla = null;
  const m = res.mascota;
  if (m && sala === 'casa') {
    if (S.pareja && S.pareja.juntos) {
      const sp = spriteMascota(VECINOS[S.pareja.i], 44 * PET_RES, { cerrados: S.durmiendo });
      if (sp) { const x = Math.min(W - 20, m.x + 40); dibMascota(c, sp, x, m.y, t + 500, 0, !S.durmiendo); zonas.push({ k: 'pareja', x: x - 8, y: m.y - sp.height / PET_RES, w: 30, h: sp.height / PET_RES }); }
    }
    if (S.cria) {
      const a = CRIA.etapas[etapaCria()][2], sp = spriteMascota(S.cria.cfg, a * PET_RES, { cerrados: S.durmiendo });
      if (sp) { const x = Math.max(a / 2 - 4, m.x - 38); dibMascota(c, sp, x, m.y, t + 250, 0, !S.durmiendo); zonas.push({ k: 'cria', x: x - a / 2, y: m.y - sp.height / PET_RES, w: a / 2 + 6, h: sp.height / PET_RES }); }
    }
  }
  if (m && (sala === 'granja' || !S.trabajo)) {
    const cerr = S.durmiendo || t < parpadeoHasta;
    const spr = spriteMascota(S.pet, m.ancho * PET_RES, { cerrados: cerr }) || spriteMascota(S.pet, m.ancho * PET_RES);
    let sal = 0;
    if (salto) { const k = (t - salto) / 420; if (k >= 1) salto = 0; else sal = Math.round(Math.sin(k * Math.PI) * 10 * m.ancho / 56); }
    dibMascota(c, spr, m.x, m.y, t, sal, !S.durmiendo);
    const w = spr ? spr.width / PET_RES : m.ancho, h = spr ? spr.height / PET_RES : m.ancho;
    ancla = { x: m.x, y: m.y, w, h };
    zonas.push({ k: 'mascota', x: m.x - w / 2, y: m.y - h, w, h });
    if (S.durmiendo) { const f = ((t / 450) | 0) % 3; dib(c, 'zeta', m.x + w / 3 + f, m.y - h - f * 3); }
    else if (S.b.feliz < 25 || Math.min(S.b.hambre, S.b.sed, S.b.sueno) < 15) dib(c, 'nube', m.x - 5, m.y - h - 10 + (((t / 600) | 0) % 2));
  }
  for (let i = efectos.length - 1; i >= 0; i--) {
    const e = efectos[i], k = (t - e.t0) / e.dur;
    if (k >= 1) { efectos.splice(i, 1); continue; }
    if (k < 0) continue;
    const x = e.x + (e.tx - e.x) * k, y = e.y + (e.ty - e.y) * k - Math.sin(k * Math.PI) * 14;
    const s = sprite(e.spr); dib(c, e.spr, x - s.width / 2, y - s.height / 2);
  }
}
function lanzarComida(id) {
  if (!ancla) return;
  const t0 = performance.now();
  efectos.push({ spr: id, x: W / 2, y: H + 6, tx: ancla.x, ty: ancla.y - ancla.h * 0.45, t0, dur: 520 });
  setTimeout(() => { salto = performance.now(); flotar('¡Ñam!', ancla.x, ancla.y - ancla.h); }, 520);
}

/* ---------- Capa de etiquetas sobre la escena ---------- */
function flotar(txt, x, y, cls = '') {
  const f = document.createElement('div');
  f.className = 'flota ' + cls; f.innerHTML = txt;
  f.style.left = x * ESC + 'px'; f.style.top = y * ESC + 'px';
  capa.append(f); setTimeout(() => f.remove(), 1300);
}
function pintarCapa() {
  for (const el of [...capa.querySelectorAll('.etq')]) el.remove();
  const etq = (x, y, html, cls = '') => { const d = document.createElement('div'); d.className = 'etq ' + cls; d.innerHTML = html; d.style.left = x * ESC + 'px'; d.style.top = y * ESC + 'px'; capa.append(d); };
  const m = ahora();
  if (sala === 'granja') {
    const n = nParcelas();
    for (const z of zonas) {
      if (z.k === 'parcela') {
        const p = S.parcelas[z.i], cx = z.x + z.w / 2;
        if (z.i >= n) etq(cx, z.y + 18, `Nivel ${nivelDeParcela(z.i)}`, 'gris');
        else if (!p.c) etq(cx, z.y + 15, '+ Plantar', 'plantar');
        else if (lista(p, m)) etq(cx, z.y + 2, '¡Lista!', 'lista');
        else etq(cx, z.y + 2, fmtMin(queda(p, m)), 'tiempo');
      } else if (z.k === 'tablon') {
        const abiertos = S.encargos.filter((e) => e.estado !== 'entregado').length;
        etq(z.x + z.w / 2, z.y - 2, `Encargos${abiertos ? ' · ' + abiertos : ''}`, 'oro');
      } else if (z.k === 'puesto') {
        const nn = Object.values(S.puesto).reduce((a, b) => a + b, 0);
        etq(z.x + z.w / 2 + 2, z.y + 41, nn ? `Puesto · ${nn}` : 'Puesto', 'puesto');
      }
    }
    if (S.trabajo) etq(24, H - 50, `${esc(TRABAJOS[S.trabajo.tipo].n)} · ${fmtMin((S.trabajo.fin - m) / MIN)}`, 'trabajo');
  } else if (S.trabajo && sala !== 'mercado') {
    etq(W / 2, H * 0.55, `${esc(S.pet.nombre)} está trabajando en la granja<br><small>quedan ${fmtMin((S.trabajo.fin - m) / MIN)}</small>`, 'aviso-escena');
  }
  if (sala === 'casa' && S.durmiendo) etq(W / 2, 10, 'Durmiendo… · sueño ' + Math.round(S.b.sueno) + '%', 'oro');
  if (sala === 'pueblo') for (const z of zonas) {
    if (z.k === 'bazar' || z.k === 'joyeria') etq(z.x + z.w / 2, z.y - 3, z.k === 'bazar' ? 'Bazar' : 'Joyería', 'oro');
    else if (z.k === 'vecino') etq(z.x + z.w / 2, z.y - 3, esc(VECINOS[z.i].n.split(' ')[0]) + (amigo(z.i).hablo === S.dia ? '' : ' !'), 'puesto');
  }
  if (sala === 'pueblo' && !enPlaza().length) etq(W / 2, 18, 'Es de noche: los vecinos duermen', 'oro');
  if (sala === 'cocina') for (const z of zonas) if (z.k === 'agua') etq(z.x + z.w / 2, z.y - 2, `Agua ${cubosAgua()}/${AGUA.cubos}`, 'agua');
}

/* ---------- Barra de arriba y menú ---------- */
function pintarHUD() {
  const ini = XP_NIVEL[S.nivel], fin = XP_NIVEL[Math.min(NIVEL_MAX, S.nivel + 1)];
  const prog = S.nivel >= NIVEL_MAX ? 1 : (S.xp - ini) / (fin - ini);
  $('nivel').style.setProperty('--p', Math.round(prog * 100) + '%');
  $('nivelN').textContent = S.nivel;
  $('hNombre').textContent = S.pet.nombre;
  $('hSala').textContent = S.nivel >= NIVEL_MAX ? 'Nivel máximo' : `${S.xp - ini}/${fin - ini} xp`;
  $('hCora').innerHTML = icono('bruno', 2) + `<b>${S.corazones.toLocaleString('es-ES')}</b>`; // S.corazones = brunos (nombre antiguo, se mantiene por las partidas guardadas)
  $('hCora').title = `${S.corazones} ${S.corazones === 1 ? 'bruno' : 'brunos'}`;
  const B = [['hambre', 'Hambre'], ['sed', 'Sed'], ['sueno', 'Sueño'], ['feliz', 'Felicidad']];
  $('barras').innerHTML = B.map(([k, n]) => {
    const v = Math.round(S.b[k]), seg = Math.ceil(v / 10);
    return `<div class="barra${v < 25 ? ' baja' : ''}" title="${n}: ${v}%">${icono(k, 2)}<div class="med ${k}"><i style="width:${v}%"></i></div></div>`;
  }).join('');
  for (const a of document.querySelectorAll('#menu button')) {
    const k = a.dataset.sala;
    a.classList.toggle('act', k === sala);
    const aviso = (k === 'casa' && (regaloPendiente() || misionesCobrables())) || (k === 'granja' && (S.encargos.some((e) => e.estado === 'aceptado' && tieneItems(e.items)) || S.parcelas.some((p, i) => i < nParcelas() && lista(p))));
    a.classList.toggle('punto', !!aviso);
  }
}

/* ---------- Paneles de cada sala ---------- */
let pesPueblo = 'vecinos', pesMercado = 'vender', selTrabajo = 'cosechar', selTurno = 60;
const btn = (a, txt, extra = '', cls = '') => `<button class="btn ${cls}" data-a="${a}" ${extra}>${txt}</button>`;
function consejo(k, txt) {
  if (S.vistos[k]) return '';
  return `<div class="consejo">${txt}<button class="x" data-a="visto" data-k="${k}" aria-label="Cerrar">×</button></div>`;
}
const valoresComida = (come) => Object.entries(come).map(([k, v]) => `${icono(k, 1)}+${v}`).join(' ');

let PANEL_ABIERTO = false;
function pintarAcciones() {
  app.className = 'sala-' + sala + (PANEL_ABIERTO ? ' abierto' : '');
  let h = `<button class="asa" data-a="plegar" aria-label="${PANEL_ABIERTO ? 'Bajar el panel' : 'Subir el panel'}"></button>`;
  if (sala === 'casa') {
    h += consejo('casa', `Toca a ${esc(S.pet.nombre)} para darle mimos. Si tiene sueño, apaga la luz.`);
    h += `<div class="fila barra-herr">${btn('luz', icono('luz', 2) + (S.durmiendo ? 'Encender' : 'Apagar luz'), S.trabajo ? 'disabled' : '')}
      ${btn('ropa', icono('ropa', 2) + 'Ropa', '', 'sec')}
      ${btn('misiones', icono('regalo', 2) + 'Misiones' + (regaloPendiente() || misionesCobrables() ? '<i class="badge">!</i>' : ''), '', 'sec')}`;
    // Diario: la web de siempre (ramo del día, calendario y álbum)
    let fam = '';
    if (S.pareja) {
      const ojo = (S.cria && Math.min(S.cria.b.hambre, S.cria.b.feliz) < 30) || (!S.cria && !S.pareja.criaPedida && !faltaParaCria().length);
      fam = btn('familia', icono('corazon', 2) + 'Familia' + (ojo ? '<i class="badge">!</i>' : ''), '', 'sec');
    }
    h += `<a class="btn sec diario" href="../diario.html">${icono('libro', 2)}Diario</a>${fam}</div>`;
  } else if (sala === 'cocina') {
    h += consejo('cocina', 'Toca la comida para dársela. En «Cocinar» preparas recetas que alimentan más y se venden caras.');
    const est = ['fogon', 'horno'].filter(tieneUt).map((u) => {
      const c = S.cocina[u];
      const txt = !c ? 'libre' : platoListo(u) ? '¡listo!' : fmtMin(quedaPlato(u));
      return `<small class="ut${c && platoListo(u) ? ' listo' : ''}">${c ? icono(c.r, 1) : ''}${UTENSILIOS[u]}: ${txt}</small>`;
    }).join('');
    const hayListo = ['fogon', 'horno'].some(platoListo);
    h += `<div class="fila">${btn('cocinarHoja', icono('tortitas', 2) + 'Cocinar' + (hayListo ? '<i class="badge">!</i>' : ''))}<div class="estado-ut">${est}</div></div>`;
    const cosas = [];
    cosas.push(`<button class="item" data-a="agua">${icono('agua', 3)}<span>Agua</span><small>${cubosAgua()}/${AGUA.cubos}</small><em>${icono('sed', 1)}+${AGUA.sed}</em></button>`);
    for (const id of [...Object.keys(CULTIVOS), ...Object.keys(COMIDAS)]) {
      const def = CULTIVOS[id] || COMIDAS[id];
      if (!def.come || !(S.inv[id] > 0)) continue;
      cosas.push(`<button class="item" data-a="comer" data-id="${id}">${icono(id, 3)}<span>${esc(def.n)}</span><small>×${S.inv[id]}</small><em>${valoresComida(def.come)}</em></button>`);
    }
    for (const id of platosEn(S.inv)) {
      const def = defDe(id);
      cosas.unshift(`<button class="item plato" data-a="comer" data-id="${id}">${icono(baseDe(id), 3)}<span>${esc(def.n)}</span><small>×${S.inv[id]} ${'★'.repeat(def.est)}</small><em>${valoresComida(def.come)}</em></button>`);
    }
    cosas.unshift(cosas.splice(cosas.findIndex((c) => c.includes('data-a="agua"')), 1)[0]);
    h += `<div class="nevera">${cosas.join('')}</div>`;
    if (cosas.length < 3) h += '<p class="nota">¿Se acaba la comida? Cultívala en la granja o cómprala en el mercado.</p>';
  } else if (sala === 'granja') {
    h += consejo('granja', 'Toca un bancal para plantar. Cuando ponga «¡Lista!», tócalo para cosechar.');
    const listos = S.parcelas.some((p, i) => i < nParcelas() && lista(p));
    h += `<div class="fila">${btn('trabajo', icono('granja', 2) + (S.trabajo ? 'Trabajando…' : 'Trabajo'))}
      ${btn('encargos', icono('regalo', 2) + 'Encargos', '', 'sec')}
      ${listos ? btn('cosecharTodo', 'Cosechar todo', '', 'sec') : btn('puesto', icono('mercado', 2) + 'Puesto', '', 'sec')}</div>`;
  } else if (sala === 'mercado') {
    h += `<div class="pestanas">${[['vender', 'Vender'], ['tienda', 'Tienda'], ['recetas', 'Recetas'], ['mejoras', 'Mejoras']].map(([k, n]) => `<button class="pes${pesMercado === k ? ' act' : ''}" data-a="pes" data-k="${k}">${n}</button>`).join('')}</div>`;
    h += '<div class="lista">' + ({ vender: listaVender, tienda: listaTienda, recetas: listaRecetas, mejoras: listaMejoras }[pesMercado] || listaVender)() + '</div>';
  } else if (sala === 'pueblo') {
    h += consejo('pueblo', 'Toca a un vecino de la plaza o elígelo en la lista. Habla con ellos cada día y hazles regalos para ser amigos.');
    h += `<div class="pestanas">${[['vecinos', 'Vecinos'], ['bazar', 'Bazar'], ['joyeria', 'Joyería'], ['trueque', 'Trueque']].map(([k, n]) => `<button class="pes${pesPueblo === k ? ' act' : ''}" data-a="pesP" data-k="${k}">${n}</button>`).join('')}</div>`;
    h += '<div class="lista">' + ({ vecinos: listaVecinos, bazar: () => listaTiendaObj('bazar'), joyeria: () => listaTiendaObj('joyeria'), trueque: listaTrueque }[pesPueblo] || listaVecinos)() + '</div>';
  } else if (sala === 'juegos') {
    h += `<p class="nota">Hoy has ganado ${S.juegosHoy}/${TOPE_JUEGOS} ${icono('bruno', 1)} jugando. 1 ${icono('bruno', 1)} cada ${PUNTOS_CORAZON} puntos: jugar es para que esté feliz, no para hacerse rica. Los puntos hacen avanzar la historia de cada juego y cada reto cumplido da +${PREMIO_RETO} brunos.</p>`;
    for (const [id, G] of Object.entries(JUEGOS)) {
      const H = historiaDe(id), I = infoHistoria(id), nR = (RETOS[id] || []).length;
      h += `<div class="tarjeta juego${I && !I.faltaFin ? ' completa' : ''}"><div class="j-cab"><div class="ico-j">${G.ico.map((k) => icono(k, 3)).join('')}</div><div><b>${esc(G.n)}</b><p>${esc(G.txt)}</p></div></div>
        <div class="pgs">${bloqueProgreso(id)}</div>${H.partidas ? `<small class="nota">Mejor partida: ${H.mejor} pts · ${H.partidas} jugadas</small>` : ''}
        <div class="fila">${btn('jugar', 'Jugar', `data-j="${id}"`)}${G.historia || nR ? btn('historia', G.historia ? 'Historia y retos' : 'Retos', `data-j="${id}"`, 'sec') : ''}</div></div>`;

    }
  }
  acciones.innerHTML = h;
  pintarRetratos(acciones);
}
function listaVender() {
  const di = diaHoy(), est = estrellaDe(di);
  let h = `<p class="nota">Los precios cambian cada día a las 00:00. Si vendes mucho de lo mismo, baja un poco (se recupera solo). ${icono('estrella', 1)} Hoy se paga mejor: <b>${esc(CULTIVOS[est].n)}</b>.</p>`;
  for (const id of disponibles()) {
    const C = CULTIVOS[id], pr = precioMercado(id), tengo = S.inv[id] || 0;
    const hoy = factor(id, di), ayer = factor(id, di - 1);
    const fl = hoy > ayer + 0.02 ? '<i class="sube">▲</i>' : hoy < ayer - 0.02 ? '<i class="baja">▼</i>' : '<i>=</i>';
    const hist = [];
    for (let d = di - 6; d <= di; d++) hist.push(factor(id, d));
    const spark = hist.map((f, i) => `<i style="height:${Math.round((f - 0.5) * 18)}px"${i === 6 ? ' class="hoy"' : ''}></i>`).join('');
    h += `<div class="fila-lista">${icono(id, 3)}<div class="txt"><b>${esc(C.n)}${id === est ? ' ' + icono('estrella', 1) : ''}</b><small>tienes ${tengo}</small></div>
      <div class="spark" title="Últimos 7 días">${spark}</div><div class="precio">${pr}${icono('bruno', 1)}${fl}</div>
      <div class="btns">${btn('vender', '1', `data-id="${id}" data-n="1"${tengo ? '' : ' disabled'}`, 'mini')}${btn('vender', 'Todo', `data-id="${id}" data-n="${tengo}"${tengo ? '' : ' disabled'}`, 'mini sec')}</div></div>`;
  }
  const pl = platosEn(S.inv);
  if (pl.length) h += '<p class="nota">Platos cocinados (cuantas más estrellas, más valen):</p>';
  for (const id of pl) {
    const tengo = S.inv[id], pr = precioMercado(id);
    h += `<div class="fila-lista">${icono(baseDe(id), 3)}<div class="txt"><b>${esc(nombreDe(id))}${estrellas(id)}</b><small>tienes ${tengo}</small></div><div class="precio">${pr}${icono('bruno', 1)}</div>
      <div class="btns">${btn('vender', '1', `data-id="${id}" data-n="1"`, 'mini')}${btn('vender', 'Todo', `data-id="${id}" data-n="${tengo}"`, 'mini sec')}</div></div>`;
  }
  const prox = Object.keys(CULTIVOS).find((id) => CULTIVOS[id].nv > S.nivel);
  if (prox) h += `<p class="nota">${icono('candado', 1)} ${esc(CULTIVOS[prox].n)} se desbloquea en el nivel ${CULTIVOS[prox].nv}.</p>`;
  return h;
}
function listaRecetas() {
  let h = '<p class="nota">Las recetas se quedan en tu libro para siempre. También puedes descubrirlas gratis experimentando en la cocina.</p>';
  for (const [id, P] of Object.entries(RECETAS)) {
    if (!P.libro) continue;
    const tengo = S.recetas.includes(id), bloq = P.nv > S.nivel;
    const ing = Object.entries(P.ing).map(([i, n]) => icono(i, 1) + n).join(' ');
    h += `<div class="fila-lista">${icono(id, 3)}<div class="txt"><b>${esc(P.n)}</b><small>${ing} · ${UTENSILIOS[P.ut].toLowerCase()} · vale ~${P.precio}${icono('bruno', 1)}</small></div><div class="precio">${P.libro}${icono('bruno', 1)}</div>
      <div class="btns">${tengo ? '<span class="ok">✓ Tuya</span>' : bloq ? `<span class="cand">${icono('candado', 1)} Nv ${P.nv}</span>` : btn('comprarReceta', 'Comprar', `data-id="${id}"${S.corazones >= P.libro ? '' : ' disabled'}`, 'mini')}</div></div>`;
  }
  return h;
}
function listaTienda() {
  let h = '<p class="nota">Ingredientes para cocinar (no se comen solos):</p>';
  for (const [id, F] of Object.entries(INGREDIENTES)) {
    if (F.tienda === false) continue;
    const bloq = F.nv > S.nivel;
    h += `<div class="fila-lista">${icono(id, 3)}<div class="txt"><b>${esc(F.n)}</b><small>tienes ${S.inv[id] || 0}</small></div><div class="precio">${F.precio}${icono('bruno', 1)}</div>
      <div class="btns">${bloq ? `<span class="cand">${icono('candado', 1)} Nv ${F.nv}</span>` : btn('comprar', 'Comprar', `data-id="${id}"${S.corazones >= F.precio ? '' : ' disabled'}`, 'mini')}</div></div>`;
  }
  h += '<p class="nota">Comida lista para comer:</p>';
  for (const [id, F] of Object.entries(COMIDAS)) {
    const bloq = F.nv > S.nivel;
    h += `<div class="fila-lista">${icono(id, 3)}<div class="txt"><b>${esc(F.n)}</b><small>${valoresComida(F.come)}</small></div><div class="precio">${F.precio}${icono('bruno', 1)}</div>
      <div class="btns">${bloq ? `<span class="cand">${icono('candado', 1)} Nv ${F.nv}</span>` : btn('comprar', 'Comprar', `data-id="${id}"${S.corazones >= F.precio ? '' : ' disabled'}`, 'mini')}</div></div>`;
  }
  return h;
}
function listaMejoras() {
  let h = '';
  for (const [id, M] of Object.entries(MEJORAS)) {
    const tengo = S.mejoras[id], bloq = M.nv > S.nivel;
    h += `<div class="fila-lista">${icono(M.ico, 3)}<div class="txt"><b>${esc(M.n)}</b><small>${esc(M.txt)}</small></div><div class="precio">${M.precio}${icono('bruno', 1)}</div>
      <div class="btns">${tengo ? '<span class="ok">✓ Tuya</span>' : bloq ? `<span class="cand">${icono('candado', 1)} Nv ${M.nv}</span>` : btn('mejora', 'Comprar', `data-id="${id}"${S.corazones >= M.precio ? '' : ' disabled'}`, 'mini')}</div></div>`;
  }
  return h + `<p class="nota">La ropa para ${esc(S.pet.nombre)} está en Casa › Ropa.</p>`;
}

/* ---------- Hojas (ventanas que suben desde abajo) ---------- */
const hoja = $('hoja'), hTitulo = $('hTitulo'), hCuerpo = $('hCuerpo');
let HOJA = null, HOJA_VIVA = false;
function abrirHoja(titulo, construir, viva = false) {
  hTitulo.textContent = titulo; HOJA = construir; HOJA_VIVA = viva;
  hoja.hidden = false; hCuerpo.scrollTop = 0; refrescarHoja();
}
function refrescarHoja() {
  if (hoja.hidden || !HOJA) return;
  const sc = hCuerpo.scrollTop; hCuerpo.innerHTML = HOJA(); hCuerpo.scrollTop = sc;
  pintarRetratos(hCuerpo);
}
function cerrarHoja() { hoja.hidden = true; HOJA = null; procesarCola(); }
$('hCerrar').addEventListener('click', cerrarHoja);
hoja.addEventListener('click', (e) => { if (e.target === hoja) cerrarHoja(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !hoja.hidden) cerrarHoja(); });

function retrato(cfg, ancho, vb) { return `<canvas class="retrato" data-cfg="${esc(JSON.stringify(cfg))}" data-ancho="${ancho}" data-vb="${vb || ''}" width="1" height="1"></canvas>`; }
const vbCabeza = (especie) => especie === 'jirafa' ? '30 -26 180 160' : '30 2 180 160';
function pintarRetratos(raiz) {
  for (const cv of raiz.querySelectorAll('canvas.retrato')) {
    const cfg = JSON.parse(cv.dataset.cfg), o = cv.dataset.vb ? { vb: cv.dataset.vb } : {};
    const visto = cv.getBoundingClientRect().width * Math.min(3, window.devicePixelRatio || 1);
    const a = visto > 8 ? Math.min(240, Math.round(visto)) : +cv.dataset.ancho;
    const poner = (s) => { if (!s || !cv.isConnected) return; cv.width = s.width; cv.height = s.height; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(s, 0, 0); };
    const s = spriteMascota(cfg, a, o);
    if (s) poner(s); else spriteMascotaAsync(cfg, a, o).then(poner);
  }
}

function hojaPlantar(i) {
  return () => {
    let h = `<p class="nota">Bancal ${i + 1}. Elige qué plantar: la semilla se paga al plantar.</p>`;
    for (const [id, C] of Object.entries(CULTIVOS)) {
      const bloq = C.nv > S.nivel;
      h += `<div class="fila-lista${bloq ? ' off' : ''}">${icono(id, 3)}<div class="txt"><b>${esc(C.n)}</b><small>${fmtMin(C.min)} · da ${C.da} · vale ~${C.precio}${icono('bruno', 1)} c/u</small></div>
        <div class="precio">${C.semilla}${icono('bruno', 1)}</div><div class="btns">${bloq ? `<span class="cand">${icono('candado', 1)} Nv ${C.nv}</span>` : btn('plantar', 'Plantar', `data-i="${i}" data-id="${id}"${S.corazones >= C.semilla ? '' : ' disabled'}`, 'mini')}</div></div>`;
    }
    return h;
  };
}
function hojaParcela(i) {
  return () => {
    const p = S.parcelas[i];
    if (!p.c) { cerrarHoja(); return ''; }
    const C = CULTIVOS[p.c], tot = duracion(p) / MIN, q = queda(p);
    let h = `<div class="cabecera">${icono(p.c, 4)}<div><b>${esc(C.n)}</b><small>${q > 0 ? 'Lista en ' + fmtMin(q) : '¡Lista para cosechar!'}${p.r ? ' · regada' : ''}</small></div></div>`;
    h += `<div class="prog"><i style="width:${Math.min(100, (1 - q / tot) * 100)}%"></i></div>`;
    h += '<div class="fila">';
    if (q <= 0) h += btn('cosechar', 'Cosechar', `data-i="${i}"`);
    else if (!p.r) h += S.mejoras.regadera ? btn('regar', icono('sed', 2) + 'Regar (−25 %)', `data-i="${i}"`) : `<span class="nota">${icono('sed', 1)} Con la regadera (Mercado › Mejoras) o con el trabajo «Regar» crece más rápido.</span>`;
    h += '</div>' + `<div class="fila">${btn('arrancar', 'Arrancar la planta', `data-i="${i}"`, 'sec mini')}</div>`;
    return h;
  };
}
function hojaEncargos() {
  const max = ENCARGOS_ACEPTABLES(S.nivel), ac = aceptados();
  let h = `<p class="nota">Cada vecino te pide algo para hoy. Acepta los que quieras (hasta ${max} a la vez) y entrégalos antes de las 00:00: quedan ${fmtMin(minutosHastaMedianoche())}. Aceptados: ${ac}/${max}.</p>`;
  S.encargos.forEach((e, idx) => {
    const v = VECINOS[e.v];
    const items = Object.entries(e.items).map(([id, n]) => { const t = cuenta(id); return `<span class="req${t >= n ? ' ok' : ''}">${icono(id, 2)}${Math.min(t, n)}/${n}</span>`; }).join('');
    let accion;
    if (e.estado === 'entregado') accion = '<span class="ok">✓ Entregado</span>';
    else if (e.estado === 'aceptado') accion = btn('entregar', 'Entregar', `data-i="${idx}"${tieneItems(e.items) ? '' : ' disabled'}`, 'mini');
    else accion = btn('aceptar', 'Aceptar', `data-i="${idx}"${ac < max ? '' : ' disabled'}`, 'mini sec');
    h += `<div class="encargo ${e.estado}">${retrato(v, 88, vbCabeza(v.especie))}<div class="txt"><b>${esc(v.n)}</b><small>«${esc(e.frase)}»</small>
      <div class="reqs">${items}</div><small class="premio">Paga ${e.premio}${icono('bruno', 1)} · +${e.xp} xp</small></div><div class="btns">${accion}</div></div>`;
  });
  return h;
}
function hojaTrabajo() {
  const T = S.trabajo, m = ahora();
  if (T) {
    const tot = (T.fin - T.ini) / MIN, q = (T.fin - m) / MIN;
    return `<div class="cabecera">${icono(TRABAJOS[T.tipo].ico, 4)}<div><b>${esc(TRABAJOS[T.tipo].n)}</b><small>Quedan ${fmtMin(q)}</small></div></div>
      <div class="prog"><i style="width:${Math.min(100, (1 - q / tot) * 100)}%"></i></div>
      <p class="nota">Lleva ${T.hecho.cosechas} cosechas, ${T.hecho.ventas} ventas (+${T.hecho.cora}${icono('bruno', 1)}) y ${T.hecho.regados} bancales regados. Se cansa: sueño ×${CANSANCIO.sueno}, hambre y sed ×${CANSANCIO.hambre}.</p>
      <div class="fila">${btn('pararTrabajo', 'Terminar ya', '', 'sec')}</div>`;
  }
  let h = '<p class="nota">Mientras trabaja está en la granja y no puede jugar ni comer. Se cansa mucho más: <b>sueño ×3, hambre y sed ×2</b>. Si se agota, vuelve sola a casa.</p>';
  h += Object.entries(TRABAJOS).map(([k, J]) => `<button class="opcion${selTrabajo === k ? ' act' : ''}" data-a="selTrab" data-k="${k}">${icono(J.ico, 3)}<span><b>${esc(J.n)}</b><small>${esc(J.txt)}</small></span></button>`).join('');
  h += `<div class="turnos">${TURNOS.map((t) => `<button class="pes${selTurno === t ? ' act' : ''}" data-a="selTurno" data-k="${t}">${fmtMin(t)}</button>`).join('')}</div>`;
  let motivo = '';
  if (S.durmiendo) motivo = 'Está durmiendo.';
  else if (!puedeTrabajar()) motivo = 'Está demasiado cansada: necesita más de 30 en hambre, sed y sueño.';
  else if (selTrabajo === 'puesto' && !Object.keys(S.puesto).length) motivo = 'Primero deja cosas en el puesto.';
  h += motivo ? `<p class="nota aviso">${motivo}</p>` : '';
  h += `<div class="fila">${btn('empezarTrabajo', 'Empezar a trabajar', motivo ? 'disabled' : '')}${selTrabajo === 'puesto' ? btn('puesto', 'Ir al puesto', '', 'sec') : ''}</div>`;
  return h;
}
function hojaPuesto() {
  let h = `<p class="nota">Deja aquí lo que quieras vender. Cuando ${esc(S.pet.nombre)} trabaje en «Vender en el puesto», lo venderá poco a poco y un 20 % más caro que en el mercado.</p>`;
  const ids = [...Object.keys(CULTIVOS), ...new Set([...platosEn(S.inv), ...platosEn(S.puesto)])].filter((id) => (S.inv[id] || 0) + (S.puesto[id] || 0) > 0);
  if (!ids.length) h += '<p class="nota">No tienes nada cosechado todavía.</p>';
  for (const id of ids) {
    const en = S.puesto[id] || 0, tengo = S.inv[id] || 0;
    h += `<div class="fila-lista">${icono(baseDe(id), 3)}<div class="txt"><b>${esc(nombreDe(id))}${estrellas(id)}</b><small>en el puesto ${en} · en casa ${tengo}</small></div><div class="precio">${precioPuesto(id)}${icono('bruno', 1)}</div>
      <div class="btns">${btn('puestoMov', '−', `data-id="${id}" data-n="-1"${en ? '' : ' disabled'}`, 'mini sec')}${btn('puestoMov', '+', `data-id="${id}" data-n="1"${tengo ? '' : ' disabled'}`, 'mini sec')}${btn('puestoMov', 'Todo', `data-id="${id}" data-n="${tengo}"${tengo ? '' : ' disabled'}`, 'mini')}</div></div>`;
  }
  return h;
}
/* ===================== Pueblo: amistad, regalos, tiendas y trueque ===================== */
const amigo = (i) => S.amigos[i] || (S.amigos[i] = { p: 0, hablo: '', regalo: '', jugo: '', trueque: '', ult: S.dia, hitos: [], sabe: [] });
const corazonesDe = (i) => Math.floor(amigo(i).p / 10);
const nombreCorto = (i) => VECINOS[i].n.split(' ')[0];
const esPareja = (i) => !!S.pareja && S.pareja.i === i;
const etapaCria = () => { const d = S.cria ? S.cria.dias : 0; return d >= CRIA.etapas[2][0] ? 2 : d >= CRIA.etapas[1][0] ? 1 : 0; };
function crearCria() {
  const a = S.pet, b = VECINOS[S.pareja.i], uno = () => Math.random() < 0.5 ? a : b;
  const cfg = { especie: uno().especie, color: mezcla(a.color, b.color, 0.35 + Math.random() * 0.3), dibujo: uno().dibujo, ojos: uno().ojos, complemento: 'ninguno',
    nombre: CRIA.nombres[Math.floor(Math.random() * CRIA.nombres.length)] };
  return { cfg, nace: S.dia, dias: 0, b: { hambre: 80, feliz: 90 } };
}
function faltaParaCria() {
  const P = S.pareja; if (!P) return ['Tener pareja.'];
  const f = [];
  if (!P.juntos) f.push('Vivir juntos.');
  else if (indiceDia(S.dia) - indiceDia(P.juntos) < PAREJA.diasCria) f.push(`Llevar ${PAREJA.diasCria} días viviendo juntos.`);
  if (P.amor < PAREJA.amorCria) f.push(`Amor de ${PAREJA.amorCria} o más (ahora ${Math.round(P.amor)}).`);
  return f;
}
const rangoDe = (i) => esPareja(i) ? 'Pareja' : RANGOS.filter(([n]) => corazonesDe(i) >= n).pop()[1];
const esCumple = (i) => S.dia.slice(5) === GUSTOS[i].cumple;
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const fechaCumple = (i) => { const [m, d] = GUSTOS[i].cumple.split('-'); return `${+d} de ${MESES[+m - 1]}`; };
function enPlaza() {
  const h = horaMadrid(); if (h < 8 || h >= 22) return [];
  const r = rng(hash('plaza' + S.dia + (h < 14 ? 'm' : 't')));
  return VECINOS.map((v, i) => i).sort(() => r() - 0.5).slice(0, 3);
}
const dondeEsta = (i) => { const h = horaMadrid(); return h < 8 || h >= 22 ? 'duerme' : enPlaza().includes(i) ? 'plaza' : 'casa'; };
const DONDE = { plaza: 'En la plaza', casa: 'En su casa', duerme: 'Durmiendo' };
const corazoncitos = (i) => { const n = corazonesDe(i); return `<span class="cors" title="${n}/10">${'<i class="lleno"></i>'.repeat(n)}${'<i></i>'.repeat(10 - n)}</span>`; };
function subirAmistad(i, pts) {
  const A = amigo(i), antes = corazonesDe(i);
  A.p = Math.max(0, Math.min(100, A.p + pts)); A.ult = S.dia;
  const ya = corazonesDe(i);
  for (const hito of [3, 6, 9]) if (antes < hito && ya >= hito && !A.hitos.includes(hito)) { A.hitos.push(hito); regaloDeVecino(i, hito); }
  if (ya > antes) aviso(`${VECINOS[i].n}: ${ya} ${ya === 1 ? 'corazón' : 'corazones'} de amistad.`);
}
function regaloDeVecino(i, hito) {
  const V = VECINOS[i], G = GUSTOS[i];
  let ico, txt;
  if (hito === 3) {
    const r = Object.keys(RECETAS).find((k) => !S.recetas.includes(k) && RECETAS[k].nv <= S.nivel);
    if (r) { S.recetas.push(r); ico = r; txt = `Te enseña su receta: <b>${esc(RECETAS[r].n)}</b>. Ya está en tu libro.`; }
    else { const b = G.bienes[0]; S.inv[b] = (S.inv[b] || 0) + 4; ico = b; txt = `Te regala 4 × <b>${esc(nombreDe(b).toLowerCase())}</b>.`; }
  } else if (hito === 6) {
    const lista = Object.keys(OBJETOS).filter((k) => OBJETOS[k].tienda === 'joyeria' && k !== 'colgante');
    const o = lista[i % lista.length]; S.inv[o] = (S.inv[o] || 0) + 1; ico = o; txt = `Te regala algo muy especial: <b>${esc(OBJETOS[o].n)}</b>.`;
  } else {
    if (!S.tesoros.includes(G.tesoro)) S.tesoros.push(G.tesoro);
    ico = 'estrella'; txt = `Sois mejores amigos. Te da su tesoro: <b>${esc(TESOROS[G.tesoro])}</b>. Lo verás en tu colección.`;
  }
  COLA.push(['vecinoRegalo', { i, ico, txt }]);
}
function frasePara(i) {
  const G = GUSTOS[i], A = amigo(i);
  const pend = [...G.gusta.map((g) => ['gusta', g]), ['odia', G.odia[0]], ['cumple'], ...(corazonesDe(i) >= 2 ? [['fav', G.fav]] : [])].filter(([k, g]) => !A.sabe.includes(g || k));
  const r = rng(hash('charla' + S.dia + i))();
  if (!pend.length || r < 0.25) return CHARLA[Math.floor(r * 4 * CHARLA.length) % CHARLA.length];
  const [k, g] = pend[0]; A.sabe.push(g || k);
  const n = g && nombreDe(g).toLowerCase();
  return { gusta: `Me encanta ${n}. Si algún día te sobra…`, odia: `Puaj, ${n}… no lo soporto.`, cumple: `¡Mi cumpleaños es el ${fechaCumple(i)}! Ese día los regalos me hacen el doble de ilusión.`, fav: `¿Sabes lo que más me gusta del mundo? ¡${n}!` }[k];
}
const CHARLA = ['¡Qué frío hace hoy! Menos mal que hay chocolate.', '¿Has visto qué bonita está la plaza con la nieve?', 'Dicen que en el mercado hoy pagan bien algo…', 'Me encanta pasear por el pueblo por la tarde.', '¡Gracias por venir a verme!', 'Cuando quieras jugamos a algo.'];
const valorDe = (id) => (INGREDIENTES[id] || COMIDAS[id] || CULTIVOS[id]).precio;
function ofertaDe(i) {
  const r = rng(hash('trueque' + S.dia + i)), G = GUSTOS[i], dispo = disponibles();
  const da = G.bienes[Math.floor(r() * G.bienes.length)], nDa = 2 + Math.floor(r() * 2);
  const pide = dispo[Math.floor(r() * dispo.length)];
  const nPide = Math.max(1, Math.ceil(valorDe(da) * nDa * (1.25 - 0.04 * corazonesDe(i)) / CULTIVOS[pide].precio));
  return { da, nDa, pide, nPide };
}
function pagoPor(i, bien) {
  const mios = Object.keys(CULTIVOS).filter((k) => (S.inv[k] || 0) > 0).sort((a, b) => S.inv[b] * precioDia(b) - S.inv[a] * precioDia(a));
  if (!mios.length) return null;
  const c = mios[0], n = Math.max(1, Math.ceil(valorDe(bien) * (1.35 - 0.04 * corazonesDe(i)) / precioDia(c)));
  return { c, n, ok: S.inv[c] >= n };
}
function listaVecinos() {
  let h = '';
  VECINOS.forEach((v, i) => {
    const A = amigo(i), d = dondeEsta(i);
    h += `<button class="fila-lista vecino" data-a="vecino" data-i="${i}">${retrato(v, 88, vbCabeza(v.especie))}<div class="txt"><b>${esc(v.n)}${esCumple(i) ? ' ' + icono('regalo', 1) : ''}</b>${corazoncitos(i)}<small>${rangoDe(i)} · ${DONDE[d]}</small></div>${A.hablo !== S.dia && d !== 'duerme' ? '<i class="badge">!</i>' : ''}</button>`;
  });
  h += `<p class="nota">Tu colección de tesoros: <b>${S.tesoros.length}/${Object.keys(TESOROS).length}</b>${S.tesoros.length ? ' · ' + S.tesoros.map((t) => esc(TESOROS[t])).join(', ') : '. Llega a 9 corazones con un vecino para conseguir su tesoro.'}</p>`;
  return h;
}
function joyeriaSemana() {
  const sem = Math.floor(diaHoy() / 7), r = rng(hash('joyas' + sem));
  const l = Object.keys(OBJETOS).filter((k) => OBJETOS[k].tienda === 'joyeria' && k !== 'colgante').sort(() => r() - 0.5).slice(0, JOYERIA_SEMANA);
  return [...l, 'colgante'];
}
function listaTiendaObj(t) {
  const ids = t === 'bazar' ? Object.keys(OBJETOS).filter((k) => OBJETOS[k].tienda === 'bazar') : joyeriaSemana();
  let h = t === 'bazar' ? '<p class="nota">Regalos sencillos para tus vecinos. Fíjate en lo que le gusta a cada uno.</p>'
    : `<p class="nota">Objetos caros y especiales. Lo que se vende cambia cada semana (quedan ${7 - diaHoy() % 7} días).</p>`;
  for (const id of ids) {
    const O = OBJETOS[id];
    h += `<div class="fila-lista">${icono(id, 3)}<div class="txt"><b>${esc(O.n)}</b><small>${O.txt ? esc(O.txt) : 'tienes ' + (S.inv[id] || 0)}</small></div><div class="precio">${O.precio}${icono('bruno', 1)}</div>
      <div class="btns">${btn('comprarObj', 'Comprar', `data-id="${id}"${S.corazones >= O.precio ? '' : ' disabled'}`, 'mini')}</div></div>`;
  }
  return h;
}
function listaTrueque() {
  let h = '<p class="nota">Cada vecino despierto te ofrece un cambio al día. Así consigues lo que no cultivas. Cuanta más amistad, mejor trato.</p>';
  VECINOS.forEach((v, i) => {
    const o = ofertaDe(i), A = amigo(i), d = dondeEsta(i);
    const hecho = A.trueque === S.dia, ok = (S.inv[o.pide] || 0) >= o.nPide;
    h += `<div class="fila-lista">${retrato(v, 72, vbCabeza(v.especie))}<div class="txt"><b>${esc(v.n.split(' ')[0])}</b><small>Te da ${icono(o.da, 1)} ${o.nDa} ${esc(nombreDe(o.da).toLowerCase())} por ${icono(o.pide, 1)} ${o.nPide} ${esc(nombreDe(o.pide).toLowerCase())} (tienes ${S.inv[o.pide] || 0})</small></div>
      <div class="btns">${hecho ? '<span class="ok">✓ Hecho</span>' : d === 'duerme' ? '<span class="cand">Duerme</span>' : btn('trueque', 'Cambiar', `data-i="${i}"${ok ? '' : ' disabled'}`, 'mini')}</div></div>`;
  });
  return h;
}
function hojaVecino(i) {
  return () => {
    const v = VECINOS[i], G = GUSTOS[i], A = amigo(i), d = dondeEsta(i), dormido = d === 'duerme';
    const sabe = (g) => A.sabe.includes(g);
    const gusto = (g) => sabe(g) ? `${icono(baseDe(g), 1)} ${esc(nombreDe(g))}` : '???';
    let h = `<div class="cabecera vecino">${retrato(v, 120, vbCabeza(v.especie))}<div><b>${esc(v.n)}</b>${corazoncitos(i)}<small>${rangoDe(i)} · ${DONDE[d]} · vive en ${esc(G.vive)}</small></div></div>`;
    if (A.frase) h += `<p class="globo">«${esc(A.frase)}»</p>`;
    if (esCumple(i)) h += '<p class="nota aviso">¡Hoy es su cumpleaños! Los regalos valen el doble.</p>';
    h += `<p class="nota">Favorito: <b>${gusto(G.fav)}</b> · Le gusta: ${G.gusta.map(gusto).join(', ')} · No le gusta: ${gusto(G.odia[0])}${sabe('cumple') ? ' · Cumple: ' + fechaCumple(i) : ''}</p>`;
    h += bloquePareja(i, dormido);
    h += `<div class="fila">${btn('hablar', 'Hablar', `data-i="${i}"${dormido || A.hablo === S.dia ? ' disabled' : ''}`)}${btn('jugarCon', 'Jugar juntos', `data-i="${i}"${dormido || A.jugo === S.dia ? ' disabled' : ''}`, 'sec')}</div>`;
    if (dormido) h += '<p class="nota">Está durmiendo. Puedes dejarle un regalo en la puerta.</p>';
    h += '<h4 class="sub">Regalar</h4>';
    if (A.regalo === S.dia) h += '<p class="nota">Ya le has hecho un regalo hoy. ¡Vuelve mañana!</p>';
    else {
      const cosas = Object.keys(S.inv).filter((k) => S.inv[k] > 0);
      h += `<div class="chips">${cosas.map((k) => `<button class="chip" data-a="regalar" data-i="${i}" data-id="${k}">${icono(baseDe(k), 2)}${esc(nombreDe(k))}${estrellas(k)} ×${S.inv[k]}</button>`).join('') || '<small>No tienes nada para regalar.</small>'}</div>`;
    }
    if (!dormido) {
      h += '<h4 class="sub">Pedirle algo</h4>';
      for (const b of G.bienes) {
        const p = pagoPor(i, b);
        h += `<div class="fila-lista">${icono(b, 3)}<div class="txt"><b>1 ${esc(nombreDe(b).toLowerCase())}</b><small>${p ? `a cambio de ${icono(p.c, 1)} ${p.n} ${esc(nombreDe(p.c).toLowerCase())}` : 'Necesitas cosechas para cambiar'}</small></div>
          <div class="btns">${btn('pedir', 'Pedir', `data-i="${i}" data-id="${b}"${p && p.ok ? '' : ' disabled'}`, 'mini')}</div></div>`;
      }
    }
    return h;
  };
}
/* ===================== Pareja y familia ===================== */
const barra = (v, cls = '') => `<div class="prog ${cls}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`;
function bloquePareja(i, dormido) {
  const P = S.pareja;
  if (esPareja(i)) {
    let h = `<div class="tarjeta pareja"><b>${icono('corazon', 2)} Sois pareja</b><small>Amor ${Math.round(P.amor)}/100</small>${barra(P.amor, 'amor')}`;
    if (P.cita === S.dia) h += '<small>Hoy ya habéis tenido una cita.</small>';
    else h += '<div class="citas">' + Object.entries(CITAS).map(([k, C]) => btn('cita', `${esc(C.n)}<small>+${C.amor} amor${C.precio ? ' · ' + C.precio + ' brunos' : ' · gratis'}</small>`, `data-i="${i}" data-k="${k}"${dormido || S.corazones < C.precio ? ' disabled' : ''}`, 'sec')).join('') + '</div>';
    if (!P.juntos) {
      const falta = !S.mejoras.casagrande ? 'Necesitáis la casa grande (Mercado › Mejoras).' : P.amor < PAREJA.amorVivir ? `Necesitáis ${PAREJA.amorVivir} de amor para vivir juntos.` : '';
      h += falta ? `<small>${falta}</small>` : `<div class="fila">${btn('vivirJuntos', 'Vivir juntos', `data-i="${i}"`)}</div>`;
    } else h += `<small>Vivís juntos. Cada mañana riega la granja.${S.cria ? '' : ' Mira Casa › Familia.'}</small>`;
    return h + '</div>';
  }
  if (S.pareja) return '';
  if (corazonesDe(i) >= PAREJA.corazones && !dormido) {
    const tengo = (S.inv.colgante || 0) > 0;
    return `<div class="tarjeta pareja"><b>${icono('colgante', 2)} ¿Declararte?</b><small>${tengo ? 'Le darás el colgante de corazón.' : 'Necesitas el colgante de corazón (Pueblo › Joyería).'}</small><div class="fila">${btn('declararse', 'Declararme', `data-i="${i}"${tengo ? '' : ' disabled'}`)}</div></div>`;
  }
  if (corazonesDe(i) >= 6) return `<p class="nota">Con ${PAREJA.corazones} corazones y el colgante de corazón podrás declararte.</p>`;
  return '';
}
function hojaFamilia() {
  const P = S.pareja;
  if (!P) return '<p class="nota">Todavía no tienes pareja. Haz amistad con un vecino hasta 8 corazones y declárate con el colgante de corazón.</p>';
  const v = VECINOS[P.i];
  let h = `<button class="fila-lista vecino" data-a="vecino" data-i="${P.i}">${retrato(v, 88, vbCabeza(v.especie))}<div class="txt"><b>${esc(v.n)}</b><small>Tu pareja desde el ${fechaLarga(P.desde)} · amor ${Math.round(P.amor)}/100</small>${barra(P.amor, 'amor')}</div></button>`;
  h += `<p class="nota">${P.cita === S.dia ? 'Hoy ya habéis tenido una cita.' : 'Toca a tu pareja para salir de cita.'} Si pasan más de ${PAREJA.olvido} días sin cita, el amor baja.</p>`;
  h += '<h4 class="sub">Vuestra cría</h4>';
  const C = S.cria;
  if (C) {
    const e = etapaCria(), sig = CRIA.etapas[e + 1];
    h += `<div class="cabecera vecino">${retrato(C.cfg, 120)}<div><b>${esc(C.cfg.nombre)}</b><small>${CRIA.etapas[e][1]} · ${C.dias} ${C.dias === 1 ? 'día' : 'días'} creciendo${sig ? ` · será ${sig[1].toLowerCase()} a los ${sig[0]}` : ''}</small></div></div>`;
    h += `<div class="barras-cria"><span>${icono('hambre', 2)} Hambre</span>${barra(C.b.hambre)}<span>${icono('feliz', 2)} Felicidad</span>${barra(C.b.feliz)}</div>`;
    h += `<div class="fila">${btn('biberon', `${icono('leche', 2)}Biberón (${S.inv.leche || 0})`, S.inv.leche ? '' : 'disabled')}${btn('jugarCria', 'Jugar', '', 'sec')}</div>`;
    h += `<p class="nota">${e === 2 ? 'Ya es adulta: cada hora recoge sola las cosechas listas de la granja.' : 'Crece un día cada noche si tiene más de 30 en hambre y felicidad. El biberón gasta 1 leche.'}</p>`;
    h += `<div class="fila nombre-cria"><input id="nCria" maxlength="14" value="${esc(C.cfg.nombre)}" aria-label="Nombre de la cría">${btn('nombreCria', 'Cambiar nombre', '', 'sec')}</div>`;
  } else if (P.criaPedida) h += '<p class="nota">¡La cría llegará mañana por la mañana!</p>';
  else {
    const f = faltaParaCria();
    h += f.length ? `<p class="nota">Para tener una cría os falta:</p><ul class="desbloqueos">${f.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="nota">¡Estáis listos! La cría mezclará rasgos de los dos.</p><div class="fila">${btn('pedirCria', 'Tener una cría')}</div>`;
  }
  return h;
}
const fechaLarga = (d) => { const [, m, dd] = d.split('-'); return `${+dd} de ${MESES[+m - 1]}`; };
let selMezcla = [];
function hojaCocinar() {
  const nc = nivelCocina();
  let h = '<div class="utensilios">' + ['fogon', 'horno'].map((u) => {
    if (!tieneUt(u)) return `<div class="ut-caja off">${icono('candado', 2)}<b>${UTENSILIOS[u]}</b><small>Cómpralo en Mercado › Mejoras</small></div>`;
    const c = S.cocina[u];
    if (!c) return `<div class="ut-caja">${icono(u === 'horno' ? 'pastel' : 'tortitas', 3)}<b>${UTENSILIOS[u]}</b><small>Libre</small></div>`;
    const P = RECETAS[c.r], tot = P.min, q = quedaPlato(u);
    return `<div class="ut-caja act">${icono(c.r, 3)}<b>${esc(P.n)}</b>${platoListo(u) ? btn('recoger', 'Recoger', `data-k="${u}"`, 'mini') : `<small>Quedan ${fmtMin(q)}</small><div class="prog"><i style="width:${Math.min(100, (1 - q / tot) * 100)}%"></i></div>`}</div>`;
  }).join('') + '</div>';
  const sig = XP_COCINA[nc + 1];
  h += `<p class="nota">Cocinera nivel <b>${nc}</b>/3${sig ? ` · ${S.xpCocina}/${sig} platos para el siguiente` : ''}. Con más nivel salen platos de 2 y 3 ${icono('estrella', 1)}: valen hasta el doble.</p>`;
  h += '<h4 class="sub">Libro de recetas</h4>';
  for (const [id, P] of Object.entries(RECETAS)) {
    if (P.nv > S.nivel) continue;
    const ing = Object.entries(P.ing).map(([i, n]) => `<span class="req${cuenta(i) >= n ? ' ok' : ''}">${icono(i, 2)}${Math.min(cuenta(i), n)}/${n}</span>`).join('');
    if (!S.recetas.includes(id)) {
      const pista = Object.keys(P.ing);
      h += `<div class="fila-lista secreta"><div class="txt"><b>Receta secreta</b><small>Lleva ${pista.length} ingredientes. Uno es ${icono(pista[0], 1)} ${esc(nombreDe(pista[0]).toLowerCase())}.${P.libro ? ' O cómprala en Mercado › Recetas.' : ''}</small></div></div>`;
      continue;
    }
    let motivo = '';
    if (!tieneUt(P.ut)) motivo = 'Falta el horno';
    else if (S.cocina[P.ut]) motivo = 'Ocupado';
    h += `<div class="fila-lista receta">${icono(id, 3)}<div class="txt"><b>${esc(P.n)}</b><small>${UTENSILIOS[P.ut]} · ${fmtMin(P.min)} · vale ~${P.precio}${icono('bruno', 1)}</small><div class="reqs">${ing}</div></div>
      <div class="btns">${motivo ? `<span class="cand">${motivo}</span>` : btn('cocinar', 'Cocinar', `data-id="${id}"${puedeCocinar(id) ? '' : ' disabled'}`, 'mini')}</div></div>`;
  }
  const ingred = Object.keys(S.inv).filter((i) => S.inv[i] > 0 && (CULTIVOS[i] || INGREDIENTES[i] || i === 'leche'));
  h += `<h4 class="sub">Experimentar</h4><p class="nota">Elige de 2 a 4 ingredientes distintos. Si es una receta, la descubres y se cocina.</p>
    <div class="chips">${ingred.map((i) => `<button class="chip${selMezcla.includes(i) ? ' act' : ''}" data-a="mezclaSel" data-id="${i}">${icono(i, 2)}${esc(nombreDe(i))}</button>`).join('') || '<small>No tienes ingredientes.</small>'}</div>
    <div class="fila">${btn('mezclar', 'Mezclar', selMezcla.length < 2 ? 'disabled' : '')}</div>`;
  return h;
}
function hojaRopa() {
  const opciones = ['ninguno', ...Object.keys(ROPA)];
  return '<div class="rejilla">' + opciones.map((k) => {
    const tengo = k === 'ninguno' || S.ropa.includes(k), puesta = S.pet.complemento === k;
    const accion = puesta ? '<span class="ok">✓ Puesta</span>' : tengo ? btn('ponerRopa', 'Ponérsela', `data-k="${k}"`, 'mini') : btn('comprarRopa', `${ROPA[k]}${icono('bruno', 1)}`, `data-k="${k}"${S.corazones >= ROPA[k] ? '' : ' disabled'}`, 'mini sec');
    return `<div class="celda${puesta ? ' act' : ''}">${retrato(Object.assign({}, S.pet, { complemento: k }), 96)}<b>${esc(COMPLEMENTOS[k])}</b>${accion}</div>`;
  }).join('') + '</div>';
}
function hojaMisiones() {
  const racha = S.regalo.ultimo && indiceDia(S.regalo.ultimo) === indiceDia(S.dia) - 1 ? S.regalo.racha + 1 : 1;
  let h = `<div class="tarjeta regalo">${icono('regalo', 4)}<div><b>Regalo de hoy</b><small>${regaloPendiente() ? `Día ${racha} seguido: +${REGALO_RACHA[(racha - 1) % 7]}` : `Ya lo has recogido (racha de ${S.regalo.racha} días). Vuelve mañana:`} ${icono('bruno', 1)}</small></div>${regaloPendiente() ? btn('regalo', 'Recoger', '', 'mini') : ''}</div>`;
  h += '<p class="nota">Misiones de hoy (cambian a las 00:00):</p>';
  S.misiones.forEach((mi, i) => {
    const v = Math.min(mi.n, S.cont[mi.k] || 0);
    h += `<div class="fila-lista"><div class="txt"><b>${esc(mi.txt)}</b><div class="prog"><i style="width:${v / mi.n * 100}%"></i></div><small>${v}/${mi.n}</small></div><div class="precio">${mi.premio}${icono('bruno', 1)}</div>
      <div class="btns">${mi.cobrada ? '<span class="ok">✓</span>' : btn('mision', 'Cobrar', `data-i="${i}"${v >= mi.n ? '' : ' disabled'}`, 'mini')}</div></div>`;
  });
  return h;
}
function hojaNivel(n) {
  return () => {
    const cosas = [];
    for (const [id, C] of Object.entries(CULTIVOS)) if (C.nv === n) cosas.push(`${icono(id, 2)} Nuevo cultivo: <b>${esc(C.n)}</b>`);
    if (PARCELAS_NIVEL[n] > PARCELAS_NIVEL[n - 1]) cosas.push(`${icono('granja', 2)} Un bancal más: ya tienes <b>${PARCELAS_NIVEL[n]}</b>`);
    if (ENCARGOS_ACEPTABLES(n) > ENCARGOS_ACEPTABLES(n - 1)) cosas.push(`${icono('regalo', 2)} Puedes aceptar <b>${ENCARGOS_ACEPTABLES(n)}</b> encargos a la vez`);
    for (const [id, F] of Object.entries(COMIDAS)) if (F.nv === n) cosas.push(`${icono(id, 2)} En la tienda: <b>${esc(F.n)}</b>`);
    for (const [id, P] of Object.entries(RECETAS)) if (P.nv === n) cosas.push(`${icono(id, 2)} Receta nueva: <b>${esc(P.n)}</b>`);
    for (const [id, M] of Object.entries(MEJORAS)) if (M.nv === n) cosas.push(`${icono(M.ico, 2)} Mejora: <b>${esc(M.n)}</b>`);
    return `<div class="gran">${icono('estrella', 6)}<h3>¡Nivel ${n}!</h3></div><ul class="desbloqueos">${cosas.map((c) => `<li>${c}</li>`).join('')}</ul>
      ${n >= NIVEL_MAX ? '<p class="nota">Has llegado al nivel máximo… por ahora. ¡Atenta a las actualizaciones!</p>' : ''}`;
  };
}
function hojaNovedades() {
  return NOVEDADES.slice().reverse().map((nv) => `<div class="tarjeta"><b>Versión ${nv.v} · ${esc(nv.titulo)}</b><ul class="desbloqueos">${nv.puntos.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`).join('');
}
function hojaRegistro() {
  const h = '<ul class="desbloqueos">' + S.registro.map((r) => `<li>${esc(r)}</li>`).join('') + '</ul>';
  S.registro = [];
  return h;
}
function hojaAjustes() {
  return `<div class="fila col">${btn('novedades', 'Novedades')}<a class="btn sec" href="../diario.html">Ir al diario</a>${btn('reiniciar', 'Empezar de nuevo', '', 'sec peligro')}</div>
    <p class="nota">Versión ${VERSION}. La partida se guarda sola en este móvil y en este navegador.</p>
    <h4 class="sub">Pasar la partida a otro móvil</h4>
    <p class="nota">Copia tu código y pégalo en el otro móvil, en «Cargar una partida». También sirve como copia de seguridad: guárdalo en una nota.</p>
    <div class="fila col">${btn('copiarPartida', 'Copiar mi partida')}</div>
    <textarea id="codigoPartida" class="codigo" rows="3" placeholder="Pega aquí un código de partida" aria-label="Código de partida"></textarea>
    <div class="fila col">${btn('cargarPartida', 'Cargar una partida', '', 'sec')}</div>`;
}
/* ---------- Código de partida: la partida entera en texto, para llevarla a otro móvil ---------- */
const PREFIJO_CODIGO = 'MASCOTA1:';
const codigoDe = (g) => PREFIJO_CODIGO + btoa(unescape(encodeURIComponent(JSON.stringify(g))));
function partidaDeCodigo(txt) {
  try {
    const t = String(txt).replace(/\s+/g, '');
    if (!t.startsWith(PREFIJO_CODIGO)) return null;
    const g = JSON.parse(decodeURIComponent(escape(atob(t.slice(PREFIJO_CODIGO.length)))));
    return g && g.pet && ESPECIES[g.pet.especie] ? g : null;
  } catch (e) { return null; }
}
function procesarCola() {
  if (!hoja.hidden || !COLA.length) return;
  const [k, n] = COLA.shift();
  if (k === 'nivel') abrirHoja('¡Subes de nivel!', hojaNivel(n));
  else if (k === 'novedades') abrirHoja('Novedades', hojaNovedades);
  else if (k === 'nacimiento') abrirHoja('¡Ha nacido vuestra cría!', hojaFamilia);
  else if (k === 'vecinoRegalo') abrirHoja(`¡Regalo de ${VECINOS[n.i].n.split(' ')[0]}!`, () => `<div class="gran">${retrato(VECINOS[n.i], 120, vbCabeza(VECINOS[n.i].especie))}${icono(n.ico, 5)}</div><p class="nota centrada">${n.txt}</p>`);
  else if (k === 'registro') { if (S.registro.length) abrirHoja('Mientras no estabas', hojaRegistro); else procesarCola(); }
}

/* ---------- Avisos ---------- */
function aviso(txt) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = txt;
  $('avisos').append(d); setTimeout(() => d.classList.add('fuera'), 2600); setTimeout(() => d.remove(), 3000);
}

/* ===================== Acciones ===================== */
function ocupada() {
  if (S.trabajo) { aviso(`${S.pet.nombre} está trabajando en la granja.`); return true; }
  if (S.durmiendo) { aviso('Está durmiendo. Enciende la luz para despertarla.'); return true; }
  return false;
}
function aplicar(come) { for (const [k, v] of Object.entries(come)) S.b[k] = Math.min(100, S.b[k] + v); }
const ACC = {
  visto(d) { S.vistos[d.k] = true; },
  luz() {
    if (S.trabajo) return aviso('Está trabajando en la granja.');
    S.durmiendo = !S.durmiendo;
    if (S.durmiendo) aviso(`Buenas noches, ${S.pet.nombre}.`);
  },
  ropa() { abrirHoja('Ropa', hojaRopa); },
  misiones() { abrirHoja('Misiones y regalo', hojaMisiones); },
  ajustes() { abrirHoja('Ajustes', hojaAjustes); },
  novedades() { abrirHoja('Novedades', hojaNovedades); },
  reiniciar() {
    if (!confirm('¿Seguro? Se borrará la mascota y toda la partida.')) return;
    if (!confirm('De verdad de la buena: no se puede deshacer. ¿Borrar?')) return;
    localStorage.removeItem(CLAVE_PARTIDA); location.reload();
  },
  comer(d) {
    if (ocupada()) return;
    const def = defDe(d.id);
    if (!def || !(S.inv[d.id] > 0) || !def.come) return;
    if (Object.keys(def.come).every((k) => S.b[k] >= 97)) return aviso('¡Ya no puede más!');
    S.inv[d.id]--; if (!S.inv[d.id]) delete S.inv[d.id];
    aplicar(def.come); ganarXP(1);
    contar((def.come.sed || 0) > (def.come.hambre || 0) ? 'beber' : 'comer');
    lanzarComida(baseDe(d.id));
  },
  agua() {
    if (ocupada()) return;
    if (cubosAgua() <= 0) return aviso(`El pozo se está rellenando: 1 cubo cada ${AGUA.recarga} min.`);
    if (S.b.sed >= 97) return aviso('No tiene sed.');
    S.agua.n--; if (S.agua.n === AGUA.cubos - 1) S.agua.t = ahora();
    S.b.sed = Math.min(100, S.b.sed + AGUA.sed); contar('beber'); lanzarComida('agua');
  },
  plantar(d) {
    const C = CULTIVOS[d.id], i = +d.i;
    if (S.corazones < C.semilla || S.parcelas[i].c) return;
    S.corazones -= C.semilla;
    S.parcelas[i] = { c: d.id, t: ahora(), r: false };
    cerrarHoja(); aviso(`Has plantado ${C.n.toLowerCase()}. Estará lista en ${fmtMin(C.min)}.`);
  },
  cosechar(d) { cosecharUI(+d.i); cerrarHoja(); },
  cosecharTodo() { for (let i = 0; i < nParcelas(); i++) if (lista(S.parcelas[i])) cosecharUI(i); },
  regar(d) { const p = S.parcelas[+d.i]; if (p.c && !p.r && S.mejoras.regadera) { p.r = true; aviso('¡Regado! Crecerá más rápido.'); } },
  arrancar(d) { if (confirm('¿Arrancar la planta? Perderás la semilla.')) { S.parcelas[+d.i] = { c: null }; cerrarHoja(); } },
  encargos() { abrirHoja('Encargos de hoy', hojaEncargos); },
  aceptar(d) { const e = S.encargos[+d.i]; if (e.estado === 'abierto' && aceptados() < ENCARGOS_ACEPTABLES(S.nivel)) { e.estado = 'aceptado'; aviso(`Aceptado. ${VECINOS[e.v].n} te espera hasta las 00:00.`); } },
  entregar(d) {
    const e = S.encargos[+d.i];
    if (e.estado !== 'aceptado' || !tieneItems(e.items)) return;
    for (const [id, n] of Object.entries(e.items)) quitar(id, n);
    subirAmistad(e.v, AMISTAD.encargo);
    e.estado = 'entregado'; S.corazones += e.premio; ganarXP(e.xp); S.b.feliz = Math.min(100, S.b.feliz + 5); contar('encargo');
    aviso(`¡Gracias! ${VECINOS[e.v].n} te paga ${e.premio} brunos.`);
  },
  trabajo() { abrirHoja('Trabajo en la granja', hojaTrabajo, true); },
  selTrab(d) { selTrabajo = d.k; },
  selTurno(d) { selTurno = +d.k; },
  empezarTrabajo() {
    if (S.trabajo || !puedeTrabajar()) return;
    if (selTrabajo === 'puesto' && !Object.keys(S.puesto).length) return;
    empezarTrabajo(selTrabajo, selTurno); cerrarHoja(); irA('granja');
    aviso(`${S.pet.nombre} se pone a trabajar ${fmtMin(selTurno)}.`);
  },
  pararTrabajo() { if (S.trabajo) terminarTrabajo('manual'); cerrarHoja(); },
  puesto() { abrirHoja('Puesto de venta', hojaPuesto); },
  puestoMov(d) {
    let n = +d.n;
    if (n > 0) n = Math.min(n, S.inv[d.id] || 0); else n = -Math.min(-n, S.puesto[d.id] || 0);
    S.inv[d.id] = (S.inv[d.id] || 0) - n; S.puesto[d.id] = (S.puesto[d.id] || 0) + n;
    if (!S.inv[d.id]) delete S.inv[d.id]; if (!S.puesto[d.id]) delete S.puesto[d.id];
  },
  pes(d) { pesMercado = d.k; },
  vender(d) {
    let n = Math.min(+d.n, S.inv[d.id] || 0), total = 0;
    for (let k = 0; k < n; k++) { const pr = precioMercado(d.id); total += pr; marcarVenta(d.id); contar('vender'); }
    S.inv[d.id] -= n; if (!S.inv[d.id]) delete S.inv[d.id];
    S.corazones += total;
    if (n) aviso(`Vendido: ${n} × ${nombreDe(d.id).toLowerCase()} por ${total} brunos.`);
  },
  comprar(d) { const F = COMIDAS[d.id] || INGREDIENTES[d.id]; if (S.corazones >= F.precio && F.nv <= S.nivel) { S.corazones -= F.precio; S.inv[d.id] = (S.inv[d.id] || 0) + 1; aviso(`Comprado: ${F.n.toLowerCase()}. Está en la cocina.`); } },
  comprarReceta(d) { const P = RECETAS[d.id]; if (!S.recetas.includes(d.id) && S.corazones >= P.libro && P.nv <= S.nivel) { S.corazones -= P.libro; S.recetas.push(d.id); aviso(`Receta nueva: ${P.n}. Está en Cocina › Cocinar.`); } },
  pesP(d) { pesPueblo = d.k; },
  vecino(d) { abrirHoja(VECINOS[+d.i].n, hojaVecino(+d.i)); },
  hablar(d) {
    const i = +d.i, A = amigo(i);
    if (dondeEsta(i) === 'duerme' || A.hablo === S.dia) return;
    A.hablo = S.dia; A.frase = frasePara(i); contar('hablar'); subirAmistad(i, AMISTAD.hablar);
    if (corazonesDe(i) >= 3 && rng(hash('regalito' + S.dia + i))() < 0.25) {
      const b = GUSTOS[i].bienes[S.dia.length % 2]; S.inv[b] = (S.inv[b] || 0) + 2;
      aviso(`${VECINOS[i].n.split(' ')[0]} te regala 2 × ${nombreDe(b).toLowerCase()}.`);
    }
  },
  jugarCon(d) {
    const i = +d.i;
    if (ocupada() || dondeEsta(i) === 'duerme' || amigo(i).jugo === S.dia) return;
    if (S.b.sueno < 10) return aviso('Tiene demasiado sueño para jugar.');
    cerrarHoja(); abrirMinijuego('lluvia', i);
  },
  regalar(d) {
    const i = +d.i, A = amigo(i), G = GUSTOS[i], b = baseDe(d.id);
    if (A.regalo === S.dia || !(S.inv[d.id] > 0)) return;
    S.inv[d.id]--; if (!S.inv[d.id]) delete S.inv[d.id];
    A.regalo = S.dia; contar('regalar');
    let pts, txt;
    if (b === G.fav) { pts = AMISTAD.fav; txt = '¡¡Es mi favorito!! ¡Gracias, gracias!'; }
    else if (G.gusta.includes(b)) { pts = AMISTAD.gusta; txt = '¡Me encanta! Muchas gracias.'; }
    else if (G.odia.includes(b)) { pts = AMISTAD.odia; txt = 'Ejem… gracias, supongo.'; }
    else { pts = AMISTAD.normal; txt = 'Qué detalle, gracias.'; }
    if (esPlato(d.id) && pts > 0) pts += estDe(d.id) - 1;
    if (esCumple(i) && pts > 0) pts *= AMISTAD.cumple;
    if (!A.sabe.includes(b) && (b === G.fav || G.gusta.includes(b) || G.odia.includes(b))) A.sabe.push(b);
    A.frase = txt; subirAmistad(i, pts);
  },
  trueque(d) {
    const i = +d.i, A = amigo(i), o = ofertaDe(i);
    if (A.trueque === S.dia || dondeEsta(i) === 'duerme' || (S.inv[o.pide] || 0) < o.nPide) return;
    S.inv[o.pide] -= o.nPide; if (!S.inv[o.pide]) delete S.inv[o.pide];
    S.inv[o.da] = (S.inv[o.da] || 0) + o.nDa; A.trueque = S.dia; subirAmistad(i, 1);
    aviso(`Trato hecho: tienes ${o.nDa} × ${nombreDe(o.da).toLowerCase()} más.`);
  },
  pedir(d) {
    const i = +d.i, p = pagoPor(i, d.id);
    if (!p || !p.ok || dondeEsta(i) === 'duerme') return;
    S.inv[p.c] -= p.n; if (!S.inv[p.c]) delete S.inv[p.c];
    S.inv[d.id] = (S.inv[d.id] || 0) + 1;
    aviso(`Te da 1 × ${nombreDe(d.id).toLowerCase()}.`);
  },
  comprarObj(d) { const O = OBJETOS[d.id]; if (S.corazones >= O.precio) { S.corazones -= O.precio; S.inv[d.id] = (S.inv[d.id] || 0) + 1; aviso(`Comprado: ${O.n.toLowerCase()}. Regálalo en el pueblo.`); } },
  async copiarPartida() {
    guardar();
    const cod = codigoDe(S), ta = document.getElementById('codigoPartida');
    if (ta) { ta.value = cod; }
    try { await navigator.clipboard.writeText(cod); aviso('Código copiado. Pégalo en el otro móvil.'); }
    catch (e) { if (ta) { ta.focus(); ta.select(); } aviso('Mantén pulsado el código para copiarlo.'); }
  },
  cargarPartida() {
    const ta = document.getElementById('codigoPartida'), g = partidaDeCodigo(ta && ta.value);
    if (!g) return aviso('Ese código no es válido. Cópialo entero.');
    if (!confirm(`¿Cargar la partida de ${g.pet.nombre || 'tu mascota'}? Se sustituirá la de este móvil.`)) return;
    ENVIVO = false; S = null;
    try { localStorage.setItem(CLAVE_PARTIDA, JSON.stringify(g)); } catch (e) { return aviso('No se ha podido guardar en este móvil.'); }
    location.reload();
  },
  familia() { abrirHoja('Familia', hojaFamilia); },
  declararse(d) {
    const i = +d.i;
    if (S.pareja || !(S.inv.colgante > 0) || corazonesDe(i) < PAREJA.corazones || dondeEsta(i) === 'duerme') return;
    S.inv.colgante--; if (!S.inv.colgante) delete S.inv.colgante;
    S.pareja = { i, desde: S.dia, amor: 20, cita: '', juntos: '', criaPedida: '' };
    amigo(i).frase = '¡Sí! ¡Claro que sí! Llevaba tiempo esperándolo…';
    salto = performance.now(); aviso(`¡${nombreCorto(i)} ha dicho que sí! Ahora sois pareja.`);
  },
  cita(d) {
    const i = +d.i, P = S.pareja, C = CITAS[d.k];
    if (!esPareja(i) || P.cita === S.dia || S.corazones < C.precio || ocupada() || dondeEsta(i) === 'duerme') return;
    S.corazones -= C.precio; P.cita = S.dia; P.amor = Math.min(100, P.amor + C.amor);
    for (const [k, v] of Object.entries(C.efecto)) S.b[k] = Math.max(0, Math.min(100, S.b[k] + v));
    subirAmistad(i, 2);
    amigo(i).frase = { paseo: 'Me encanta pasear contigo por la nieve.', patinaje: '¡Casi me caigo! Pero ha sido genial.', cena: 'La mejor cena de mi vida. Gracias.' }[d.k];
    aviso(`${C.n}: +${C.amor} de amor.`);
  },
  vivirJuntos(d) {
    const P = S.pareja;
    if (!esPareja(+d.i) || P.juntos || !S.mejoras.casagrande || P.amor < PAREJA.amorVivir) return;
    P.juntos = S.dia; amigo(P.i).frase = '¡Ya tengo las maletas hechas!';
    aviso(`${nombreCorto(P.i)} se muda a vuestra casa grande.`);
  },
  pedirCria() { if (S.pareja && !S.cria && !faltaParaCria().length) { S.pareja.criaPedida = S.dia; aviso('¡Qué ilusión! La cría llegará mañana.'); } },
  biberon() {
    const C = S.cria; if (!C || !(S.inv.leche > 0)) return;
    if (C.b.hambre >= 97) return aviso('No tiene hambre.');
    S.inv.leche--; if (!S.inv.leche) delete S.inv.leche;
    C.b.hambre = Math.min(100, C.b.hambre + CRIA.biberon); aviso(`${C.cfg.nombre} se toma el biberón.`);
  },
  jugarCria() {
    const C = S.cria; if (!C || ocupada()) return;
    C.b.feliz = Math.min(100, C.b.feliz + CRIA.jugar); S.b.feliz = Math.min(100, S.b.feliz + 8); S.b.sueno = Math.max(0, S.b.sueno - 3);
    aviso(`¡A ${C.cfg.nombre} le encanta jugar contigo!`);
  },
  nombreCria() { const el = document.getElementById('nCria'), n = el && el.value.trim().slice(0, 14); if (S.cria && n) { S.cria.cfg.nombre = n; aviso(`Se llama ${n}.`); } },
  cocinarHoja() { abrirHoja('Cocinar', hojaCocinar, true); },
  cocinar(d) {
    const P = RECETAS[d.id];
    if (!P || !S.recetas.includes(d.id) || !tieneUt(P.ut) || S.cocina[P.ut] || !puedeCocinar(d.id)) return;
    for (const [id, n] of Object.entries(P.ing)) quitar(id, n);
    const pr = PROB_ESTRELLAS[nivelCocina()], x = Math.random();
    const e = x < pr[0] ? 1 : x < pr[0] + pr[1] ? 2 : 3;
    S.cocina[P.ut] = { r: d.id, t: ahora(), e };
    contar('cocinar'); ganarXP(2);
    aviso(`${P.n} al ${UTENSILIOS[P.ut].toLowerCase()}: estará en ${fmtMin(P.min)}.`);
  },
  recoger(d) {
    if (!platoListo(d.k)) return;
    const c = S.cocina[d.k], P = RECETAS[c.r], antes = nivelCocina(), k = claveP(c.r, c.e);
    S.inv[k] = (S.inv[k] || 0) + 1; S.cocina[d.k] = null; S.xpCocina++;
    ganarXP(3 + Math.round(P.precio / 10));
    aviso(`¡${P.n} ${'★'.repeat(c.e)}! Está en la nevera.`);
    if (nivelCocina() > antes) aviso(`¡Nivel de cocinera ${nivelCocina()}! Saldrán platos con más estrellas.`);
  },
  mezclaSel(d) { const i = selMezcla.indexOf(d.id); if (i >= 0) selMezcla.splice(i, 1); else if (selMezcla.length < 4) selMezcla.push(d.id); },
  mezclar() {
    if (selMezcla.length < 2) return aviso('Elige al menos 2 ingredientes.');
    const sel = selMezcla.slice().sort().join();
    const id = Object.keys(RECETAS).find((k) => RECETAS[k].nv <= S.nivel && Object.keys(RECETAS[k].ing).sort().join() === sel);
    selMezcla = [];
    if (!id) return aviso('Esa mezcla no sale bien… Prueba otra (mira las pistas).');
    if (!S.recetas.includes(id)) { S.recetas.push(id); ganarXP(10); aviso(`¡Receta descubierta: ${RECETAS[id].n}!`); }
    const P = RECETAS[id];
    if (!tieneUt(P.ut)) aviso('Necesitas el horno para hacerla (Mercado › Mejoras).');
    else if (!puedeCocinar(id)) aviso('Apuntada en tu libro. Te faltan cantidades para hacerla ahora.');
    else if (S.cocina[P.ut]) aviso(`Apuntada. El ${UTENSILIOS[P.ut].toLowerCase()} está ocupado.`);
    else ACC.cocinar({ id });
  },
  mejora(d) { const M = MEJORAS[d.id]; if (!S.mejoras[d.id] && S.corazones >= M.precio && M.nv <= S.nivel) { S.corazones -= M.precio; S.mejoras[d.id] = true; aviso(`¡Nueva mejora: ${M.n}!`); } },
  ponerRopa(d) { S.pet.complemento = d.k; },
  comprarRopa(d) { const p = ROPA[d.k]; if (S.corazones >= p && !S.ropa.includes(d.k)) { S.corazones -= p; S.ropa.push(d.k); S.pet.complemento = d.k; } },
  mision(d) { const mi = S.misiones[+d.i]; if (!mi.cobrada && (S.cont[mi.k] || 0) >= mi.n) { mi.cobrada = true; S.corazones += mi.premio; ganarXP(5); aviso(`+${mi.premio} brunos`); } },
  regalo() {
    if (!regaloPendiente()) return;
    const seguido = S.regalo.ultimo && indiceDia(S.regalo.ultimo) === indiceDia(S.dia) - 1;
    S.regalo.racha = seguido ? S.regalo.racha + 1 : 1; S.regalo.ultimo = S.dia;
    const p = REGALO_RACHA[(S.regalo.racha - 1) % 7]; S.corazones += p; aviso(`¡Regalo! +${p} brunos`);
  },
  jugar(d) {
    if (ocupada()) return;
    if (S.b.sueno < 10) return aviso('Tiene demasiado sueño para jugar.');
    abrirMinijuego(JUEGOS[d.j] ? d.j : 'lluvia');
  },
  historia(d) { abrirHoja(JUEGOS[d.j].n, () => hojaHistoria(d.j)); },
  sala(d) { irA(d.sala); },
  plegar() { PANEL_ABIERTO = !PANEL_ABIERTO; app.classList.toggle('abierto', PANEL_ABIERTO); const a = acciones.querySelector('.asa'); if (a) a.setAttribute('aria-label', PANEL_ABIERTO ? 'Bajar el panel' : 'Subir el panel'); },
};
function cosecharUI(i) {
  const C = cosechar(i);
  const z = zonas.find((z) => z.k === 'parcela' && z.i === i);
  if (z) flotar(`+${C.da} ${icono(Object.keys(CULTIVOS).find((k) => CULTIVOS[k] === C), 2)}`, z.x + z.w / 2, z.y + 4);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled || !S) return;
  const f = ACC[b.dataset.a];
  if (!f) return;
  f(b.dataset);
  if (!S) return; // se está cargando otra partida
  refrescar(); guardar();
});

/* ---------- Toques en la escena ---------- */
let ultimoMimo = 0;
escena.addEventListener('click', (e) => {
  if (!S) return;
  const r = lienzo.getBoundingClientRect();
  const x = (e.clientX - r.left) / ESC, y = (e.clientY - r.top) / ESC;
  const z = [...zonas].reverse().find((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
  if (!z) return;
  if (z.k === 'mascota') {
    if (S.durmiendo) { aviso('Shhh… está durmiendo.'); return; }
    const t = performance.now();
    if (t - ultimoMimo < 600) return;
    ultimoMimo = t; salto = t;
    S.b.feliz = Math.min(100, S.b.feliz + 2); contar('mimos');
    if ((S.cont.mimos || 0) <= 10) ganarXP(1);
    flotar(icono('corazon', 2), z.x + z.w / 2 + (Math.random() * 16 - 8), z.y + 6, 'corazonflota');
    bocadillo(ESPECIES[S.pet.especie].voz, z.x + z.w * 0.8, z.y + 4);
  } else if (z.k === 'parcela') {
    if (z.i >= nParcelas()) { aviso(`Este bancal se abre en el nivel ${nivelDeParcela(z.i)}.`); return; }
    const p = S.parcelas[z.i];
    if (!p.c) abrirHoja('Plantar', hojaPlantar(z.i));
    else if (lista(p)) cosecharUI(z.i);
    else abrirHoja('Bancal ' + (z.i + 1), hojaParcela(z.i), true);
  } else if (z.k === 'tablon') ACC.encargos();
  else if (z.k === 'puesto') ACC.puesto();
  else if (z.k === 'cama') ACC.luz();
  else if (z.k === 'agua') ACC.agua();
  else if (z.k === 'nevera') aviso('Elige abajo qué darle.');
  else if (z.k === 'fogon') ACC.cocinarHoja();
  else if (z.k === 'vecino') ACC.vecino({ i: z.i });
  else if (z.k === 'pareja' || z.k === 'cria') ACC.familia();
  else if (z.k === 'bazar' || z.k === 'joyeria') { pesPueblo = z.k; }
  refrescar(); guardar();
});
function bocadillo(txt, x, y) {
  const b = document.createElement('div'); b.className = 'etq bocadillo'; b.textContent = txt;
  b.style.left = x * ESC + 'px'; b.style.top = y * ESC + 'px';
  capa.append(b); setTimeout(() => b.remove(), 1000);
}

/* ---------- Cambiar de sala ---------- */
function irA(k) {
  sala = k; S.sala = k;
  pintarAcciones();
  requestAnimationFrame(() => { medir(); pintarEscena(performance.now()); pintarCapa(); });
}
function refrescar() {
  pintarHUD(); pintarAcciones(); refrescarHoja();
  pintarEscena(performance.now()); pintarCapa(); procesarCola();
}
let nTic = 0;
function tic() {
  if (!S) return;
  simular(ahora()); revisarDia();
  pintarHUD(); pintarCapa();
  if (HOJA_VIVA) refrescarHoja();
  if (++nTic % 20 === 0 && sala !== 'mercado') pintarAcciones();
  if (nTic % 15 === 0) guardar();
  procesarCola();
}
addEventListener('resize', () => { if (S) { medir(); pintarCapa(); } });
// si el panel se sube o se baja, la escena cambia de tamaño
if (window.ResizeObserver) { let ultAlto = 0; new ResizeObserver(() => { const a = Math.round(escena.getBoundingClientRect().height); if (S && a !== ultAlto) { ultAlto = a; medir(); pintarCapa(); } }).observe(escena); }
document.addEventListener('visibilitychange', () => { if (!S) return; if (document.hidden) guardar(); else { ENVIVO = false; simular(ahora()); revisarDia(); ENVIVO = true; if (S.registro.length) COLA.push(['registro']); refrescar(); } });
setInterval(() => { parpadeoHasta = performance.now() + 150; }, 3300);

/* ===================== Minijuego: Lluvia de comida ===================== */
const mini = $('mini'), mCv = $('miniLienzo'), mCtx = mCv.getContext('2d');
let MJ = null;
// Motor de minijuegos: los juegos están en minijuegos.js (TIPOS)
const conNombre = (txt) => String(txt || '').split('{m}').join(S.pet.nombre);
function historiaDe(tipo) {
  S.historias = S.historias || {};
  const H = S.historias[tipo] || (S.historias[tipo] = { cap: 0, total: 0, hecha: false });
  H.retos = H.retos || 0; H.partidas = H.partidas || 0; H.mejor = H.mejor || 0;
  return H;
}
// Cuánto falta: siguiente capítulo y final de la historia (extra = puntos de la partida en curso)
function infoHistoria(tipo, extra = 0) {
  const G = JUEGOS[tipo];
  if (!G.historia) return null;
  const H = historiaDe(tipo), n = G.historia.length, tot = H.total + extra, fin = G.historia[n - 1][0];
  const k = G.historia.findIndex(([p]) => p > tot);
  const media = H.partidas ? Math.max(6, H.total / H.partidas) : 15;
  const faltaFin = Math.max(0, fin - tot);
  return { n, tot, fin, cap: k < 0 ? n : k, faltaSig: k < 0 ? 0 : G.historia[k][0] - tot, sigN: k < 0 ? n : k + 1, faltaFin, partidas: Math.ceil(faltaFin / media), pct: Math.min(1, tot / fin), base: Math.min(1, H.total / fin) };
}
const retoDe = (tipo) => (RETOS[tipo] || [])[historiaDe(tipo).retos] || null;
const valorReto = (J, k) => (k === 'puntos' ? J.puntos : J.st[k] || 0);
function textoFalta(I) {
  if (!I) return '';
  if (!I.faltaFin) return 'Historia completa';
  return `Faltan ${I.faltaSig} pts para el capítulo ${I.sigN} · ${I.faltaFin} para terminar (unas ${I.partidas} partida${I.partidas === 1 ? '' : 's'})`;
}
function bloqueProgreso(tipo, extra = 0) {
  const I = infoHistoria(tipo, extra), Rr = retoDe(tipo), H = historiaDe(tipo), nR = (RETOS[tipo] || []).length;
  let h = '';
  if (I) h += `<div class="pg"><div class="pg-cab"><span>Historia</span><b>${Math.round(I.pct * 100)}%</b></div><div class="prog doble"><i style="width:${I.base * 100}%"></i><i class="hoy" style="width:${(I.pct - I.base) * 100}%"></i></div><small>${textoFalta(I)}</small></div>`;
  h += `<div class="pg"><div class="pg-cab"><span>Retos</span><b>${H.retos}/${nR}</b></div>${Rr ? `<small>🎯 ${esc(Rr[2])} · +${PREMIO_RETO} brunos</small>` : '<small>✓ Todos los retos cumplidos</small>'}</div>`;
  return h;
}
function abrirMinijuego(tipo = 'lluvia', con = null) {
  mini.hidden = false; $('miniFin').hidden = true;
  const MW = 125, MH = 190;
  const r = mini.getBoundingClientRect(), s = Math.min((r.width - 16) / MW, (r.height - 128) / MH);
  const k = s * Math.min(3, window.devicePixelRatio || 1);
  mCv.width = Math.round(MW * k); mCv.height = Math.round(MH * k);
  mCv.style.width = MW * s + 'px'; mCv.style.height = MH * s + 'px';
  const ahoraT = performance.now();
  MJ = { tipo, con, MW, MH, s, k, puntos: 0, vidas: 3, vidasMax: 0, st: {}, t0: ahoraT, ult: ahoraT, fin: false, golpe: 0, empezado: false };
  TIPOS[tipo].ini(MJ, ahoraT);
  MJ.vidasMax = MJ.vidas;
  const G = JUEGOS[tipo], H = historiaDe(tipo);
  let intro = '';
  if (G.historia) { const i = Math.min(H.cap, G.historia.length - 1), cap = G.historia[i]; intro = `<small class="cap">Capítulo ${i + 1} de ${G.historia.length}</small><i class="cap-t">${esc(cap[1])}</i><span class="cuento">${esc(conNombre(cap[2]))}</span>`; }
  $('miniFin').hidden = false;
  $('miniFin').innerHTML = `<b>${esc(G.n)}</b>${intro}<p class="como">${esc(conNombre(G.como))}</p><div class="pgs">${bloqueProgreso(tipo)}</div>
    <div class="fila"><button class="btn" id="miniEmpezar">Empezar</button><button class="btn sec" id="miniSalir">Salir</button></div>`;
  $('miniEmpezar').onclick = () => { $('miniFin').hidden = true; MJ.empezado = true; MJ.ult = performance.now(); MJ.t0 = MJ.ult; MJ.st = {}; TIPOS[tipo].ini(MJ, MJ.ult); requestAnimationFrame(bucleMini); };
  $('miniSalir').onclick = () => { mini.hidden = true; MJ = null; refrescar(); };
  MJ.hud = ''; dibujarMini(ahoraT);
}
function puntoMini(e) { const r = mCv.getBoundingClientRect(); return [(e.clientX - r.left) / MJ.s, (e.clientY - r.top) / MJ.s]; }
mCv.addEventListener('pointerdown', (e) => { if (!MJ || MJ.fin || !MJ.empezado || (!MJ.limite && MJ.vidas <= 0)) return; e.preventDefault(); const [x, y] = puntoMini(e); TIPOS[MJ.tipo].toque(MJ, x, y); });
mCv.addEventListener('pointermove', (e) => { if (!MJ || MJ.fin || !MJ.empezado || !TIPOS[MJ.tipo].mover) return; TIPOS[MJ.tipo].mover(MJ, puntoMini(e)[0]); });
$('miniHud').addEventListener('click', (e) => { if (e.target.closest('#miniX') && MJ && MJ.empezado && !MJ.fin) terminarMini(); });
addEventListener('keydown', (e) => {
  if (!MJ || MJ.fin || !MJ.empezado || !TIPOS[MJ.tipo].tecla) return;
  if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  TIPOS[MJ.tipo].tecla(MJ, e.key);
});
// Marcador del juego: puntos, vidas o tiempo, historia y reto en curso (solo se repinta si cambia)
function hudMini(J, t) {
  const G = JUEGOS[J.tipo];
  let der;
  if (J.limite) { const sg = Math.max(0, Math.ceil((J.limite - t) / 1000)); der = `<span class="mh-t${sg <= 10 ? ' poco' : ''}">⏱ ${sg} s</span>`; }
  else der = `<span class="mh-v">${Array.from({ length: J.vidasMax }, (_, i) => i < J.vidas ? icono('corazon', 2) : `<span class="vacio">${icono('corazon', 2)}</span>`).join('')}</span>`;
  const I = infoHistoria(J.tipo, J.puntos), Rr = retoDe(J.tipo);
  let fila2 = '';
  if (I) fila2 += `<div class="mh-h"><div class="prog doble"><i style="width:${I.base * 100}%"></i><i class="hoy" style="width:${(I.pct - I.base) * 100}%"></i></div><small>${I.faltaFin ? `Capítulo ${I.sigN}: faltan ${I.faltaSig} pts` : 'Historia completa'}</small></div>`;
  if (Rr) { const v = Math.min(Rr[1], valorReto(J, Rr[0])), ok = v >= Rr[1]; fila2 += `<div class="mh-r${ok ? ' ok' : ''}">${ok ? '✓' : '🎯'} ${esc(Rr[2])} <b>${v}/${Rr[1]}</b></div>`; }
  const html = `<div class="mh-a"><button id="miniX" type="button" aria-label="Terminar la partida">✕</button><b class="mh-n">${esc(G.n)}</b><span class="mh-p">${icono('estrella', 2)}${J.puntos}</span>${der}</div>${fila2 ? `<div class="mh-b">${fila2}</div>` : ''}`;
  if (html !== J.hud) { J.hud = html; $('miniHud').innerHTML = html; }
}
function dibujarMini(t, dt = 0) {
  const J = MJ, c = mCtx;
  PXK = J.k; c.setTransform(J.k, 0, 0, J.k, 0, 0); c.imageSmoothingEnabled = true;
  c.clearRect(0, 0, J.MW, J.MH);
  TIPOS[J.tipo].paso(J, t, dt, c);
  hudMini(J, t);
}
function bucleMini(t) {
  if (!MJ || MJ.fin || !MJ.empezado) return;
  requestAnimationFrame(bucleMini);
  const J = MJ, dt = Math.min(50, t - J.ult); J.ult = t;
  dibujarMini(t, dt);
  if ((J.limite && t >= J.limite) || (!J.limite && J.vidas <= 0)) terminarMini();
}
function terminarMini() {
  const J = MJ; J.fin = true;
  const premio = Math.max(0, Math.min(Math.floor(J.puntos / PUNTOS_CORAZON), TOPE_JUEGOS - S.juegosHoy));
  S.corazones += premio; S.juegosHoy += premio;
  S.b.feliz = Math.min(100, S.b.feliz + 12); S.b.sueno = Math.max(0, S.b.sueno - 6); S.b.hambre = Math.max(0, S.b.hambre - 4);
  ganarXP(5); contar('jugar');
  if (J.con != null && amigo(J.con).jugo !== S.dia) { amigo(J.con).jugo = S.dia; subirAmistad(J.con, AMISTAD.jugar); aviso(`¡${VECINOS[J.con].n.split(' ')[0]} se lo ha pasado genial!`); }
  const H = historiaDe(J.tipo), record = J.puntos > H.mejor;
  H.partidas++; if (record) H.mejor = J.puntos;
  // retos: se cumplen en orden
  let retos = '';
  const lista = RETOS[J.tipo] || [];
  while (H.retos < lista.length) {
    const [k, meta, txt] = lista[H.retos];
    if (valorReto(J, k) < meta) break;
    H.retos++; S.corazones += PREMIO_RETO; ganarXP(10);
    retos += `<p class="reto-ok">✓ Reto cumplido: ${esc(txt)} · +${PREMIO_RETO} ${icono('bruno', 1)}</p>`;
  }
  const cuento = avanzarHistoria(J.tipo, J.puntos);
  guardar();
  $('miniFin').hidden = false;
  $('miniFin').innerHTML = `<b>¡Fin de la partida!</b><div class="resumen"><span><small>Puntos</small>${J.puntos}${record && H.partidas > 1 ? '<i>¡récord!</i>' : ''}</span><span><small>Brunos</small>+${premio}</span><span><small>Mejor</small>${H.mejor}</span></div>
    ${S.juegosHoy >= TOPE_JUEGOS ? '<small class="nota">Has llegado al máximo de brunos de hoy jugando (los retos sí pagan).</small>' : ''}${retos}${cuento}<div class="pgs">${bloqueProgreso(J.tipo)}</div>
    <div class="fila"><button class="btn" id="miniOtra">Otra vez</button><button class="btn sec" id="miniSalir">Salir</button></div>`;
  $('miniOtra').onclick = () => { if (S.b.sueno < 10) { aviso('Tiene demasiado sueño.'); return; } abrirMinijuego(J.tipo, J.con); };
  $('miniSalir').onclick = () => { mini.hidden = true; MJ = null; refrescar(); };
}
// Suma los puntos a la historia del juego y devuelve el HTML de los capítulos nuevos
function avanzarHistoria(tipo, puntos) {
  const G = JUEGOS[tipo];
  if (!G.historia) return '';
  const H = historiaDe(tipo);
  H.total += puntos;
  let h = '';
  while (H.cap + 1 < G.historia.length && H.total >= G.historia[H.cap + 1][0]) {
    const sig = G.historia[H.cap + 1], ultimo = H.cap + 2 === G.historia.length;
    if (ultimo && G.fechaFinal && S.dia.slice(5) < G.fechaFinal && S.dia.slice(5) > '06-30') {
      h += `<div class="cuento-fin"><small class="cap">Casi listo</small><span class="cuento">Los ensayos han terminado. El gran final será el ${+G.fechaFinal.slice(3)} de diciembre: vuelve a jugar ese día.</span></div>`;
      break;
    }
    H.cap++;
    h += `<div class="cuento-fin"><small class="cap">Nuevo capítulo · ${H.cap + 1} de ${G.historia.length}</small><i class="cap-t">${esc(sig[1])}</i><span class="cuento">${esc(conNombre(sig[2]))}</span></div>`;
    if (ultimo && !H.hecha) { H.hecha = true; h += `<p class="premio-h">${icono('regalo', 2)} ${esc(darPremioHistoria(G.premio))}</p>`; registrar(`Has terminado la historia «${G.n}».`); }
  }
  return h;
}
function darPremioHistoria(P) {
  if (P.obj) S.inv[P.obj] = (S.inv[P.obj] || 0) + 1;
  if (P.receta && !S.recetas.includes(P.receta)) S.recetas.push(P.receta);
  if (P.inv) for (const [k, n] of Object.entries(P.inv)) S.inv[k] = (S.inv[k] || 0) + n;
  if (P.tesoro && !S.tesoros.includes(P.tesoro)) S.tesoros.push(P.tesoro);
  if (P.amistad) for (const v of P.amistad) subirAmistad(v, 10);
  if (P.todos) VECINOS.forEach((_, v) => subirAmistad(v, P.todos));
  S.b.feliz = 100;
  return P.txt;
}
function hojaHistoria(tipo) {
  const G = JUEGOS[tipo], H = historiaDe(tipo);
  let h = `<div class="pgs">${bloqueProgreso(tipo)}</div>`;
  (G.historia || []).forEach((cap, i) => {
    if (i <= H.cap) h += `<div class="tarjeta"><small class="cap">Capítulo ${i + 1}</small><b>${esc(cap[1])}</b><p>${esc(conNombre(cap[2]))}</p></div>`;
    else h += `<div class="tarjeta off"><small class="cap">Capítulo ${i + 1}</small><b>???</b><p class="nota">Se abre al llegar a ${cap[0]} puntos en total (llevas ${H.total}: faltan ${Math.max(0, cap[0] - H.total)}).</p></div>`;
  });
  if (G.premio) h += `<p class="nota">${icono('regalo', 1)} Premio final: ${esc(G.premio.txt)}${H.hecha ? ' · ✓ Conseguido' : ''}.</p>`;
  h += `<h3 class="sub">Retos</h3>` + (RETOS[tipo] || []).map(([, meta, txt], i) => `<div class="fila-lista${i < H.retos ? ' hecho' : ''}"><div class="txt"><b>${i < H.retos ? '✓' : i === H.retos ? '🎯' : '·'} ${esc(txt)}</b><small>${i < H.retos ? 'Cumplido' : i === H.retos ? 'Reto actual · en una sola partida' : 'Se desbloquea al cumplir el anterior'}</small></div><div class="precio">+${PREMIO_RETO}${icono('bruno', 1)}</div></div>`).join('');
  return h;
}

/* ===================== Crear la mascota ===================== */
const NOMBRES = ['Turrón', 'Copito', 'Canela', 'Polvorón', 'Nube', 'Galleta', 'Mazapán', 'Bombón'];
const PASOS = [['animal', 'Animal'], ['color', 'Color'], ['dibujo', 'Dibujo'], ['ojos', 'Ojos'], ['complemento', 'Complemento'], ['nombre', 'Nombre']];
let cfgC = null, pasoC = 0;
function mostrarCrear() {
  let previo = null;
  try { previo = JSON.parse(localStorage.getItem('mascota-v1') || 'null'); } catch (e) {}
  cfgC = Object.assign({ especie: 'gato', color: ESPECIES.gato.color, dibujo: ESPECIES.gato.dibujo, ojos: 'brillantes', complemento: 'gorro', nombre: '' }, previo && ESPECIES[previo.especie] ? previo : {});
  delete cfgC.adoptada;
  app.hidden = true; $('crear').hidden = false;
  pintarCrear();
}
function pintarCrearMascota() {
  const cv = $('cPet'), cfg = Object.assign({}, cfgC);
  const ancho = Math.min(400, Math.round((cv.getBoundingClientRect().width || 186) * Math.min(3, window.devicePixelRatio || 1)));
  spriteMascotaAsync(cfg, ancho).then((s) => {
    if (!s || JSON.stringify(cfg) !== JSON.stringify(cfgC)) return;
    cv.width = s.width; cv.height = s.height;
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(s, 0, 0);
  });
  $('cChapa').textContent = cfgC.nombre || 'sin nombre';
  $('cChapa').classList.toggle('vacia', !cfgC.nombre);
}
function pintarCrear() {
  pintarCrearMascota();
  $('cPasos').innerHTML = PASOS.map(([k, t], i) => `<button class="pes${i === pasoC ? ' act' : ''}" data-c="paso" data-i="${i}">${t}</button>`).join('');
  const k = PASOS[pasoC][0];
  const op = (cambio, txt, act, extra) => `<button class="op${act ? ' act' : ''}" data-c="op" data-cambio="${esc(JSON.stringify(cambio))}">${retrato(Object.assign({}, cfgC, cambio, extra || {}), 88)}<span>${esc(txt)}</span></button>`;
  let h = '';
  if (k === 'animal') h = '<div class="ops">' + Object.entries(ESPECIES).map(([e, d]) => op({ especie: e, color: d.color, dibujo: d.dibujo }, d.n, cfgC.especie === e, { complemento: 'ninguno' })).join('') + '</div>';
  else if (k === 'color') h = '<div class="colores">' + COLORES.map((c) => `<button class="muestra${cfgC.color === c ? ' act' : ''}" style="background:${c}" data-c="op" data-cambio='{"color":"${c}"}' aria-label="Color"></button>`).join('') + `<label class="muestra otro"><input type="color" id="cOtro" value="${cfgC.color}" aria-label="Otro color"></label></div>`;
  else if (k === 'dibujo') h = '<div class="ops">' + Object.entries(DIBUJOS).map(([d, t]) => op({ dibujo: d }, t, cfgC.dibujo === d, { complemento: 'ninguno' })).join('') + '</div>';
  else if (k === 'ojos') h = '<div class="ops">' + Object.entries(OJOS).map(([o, t]) => op({ ojos: o }, t, cfgC.ojos === o, { complemento: 'ninguno' })).join('') + '</div>';
  else if (k === 'complemento') h = '<div class="ops">' + Object.entries(COMPLEMENTOS).map(([o, t]) => op({ complemento: o }, t, cfgC.complemento === o)).join('') + '</div>';
  else h = `<div class="nombre"><input id="cNombre" maxlength="12" placeholder="Escribe su nombre" autocomplete="off" value="${esc(cfgC.nombre)}"><div class="ideas">${NOMBRES.map((n) => `<button class="pes" data-c="nombre" data-n="${n}">${n}</button>`).join('')}</div></div>`;
  $('cOpciones').innerHTML = h;
  pintarRetratos($('cOpciones'));
  const act = $('cOpciones').querySelector('.ops .act');
  if (act) act.scrollIntoView({ block: 'nearest', inline: 'center' });
  $('cAtras').hidden = pasoC === 0;
  $('cSig').textContent = pasoC === PASOS.length - 1 ? '¡Adoptar!' : 'Siguiente';
  const inp = $('cNombre');
  if (inp) {
    inp.addEventListener('input', () => { cfgC.nombre = inp.value.trim(); pintarCrearMascota(); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { inp.blur(); siguienteC(); } });
  }
  const otro = $('cOtro');
  if (otro) { otro.addEventListener('input', () => { cfgC.color = otro.value; pintarCrearMascota(); }); otro.addEventListener('change', () => { cfgC.color = otro.value; pintarCrear(); }); }
}
function siguienteC() {
  if (pasoC < PASOS.length - 1) { pasoC++; pintarCrear(); return; }
  if (!cfgC.nombre) { const i = $('cNombre'); i.classList.remove('tiembla'); void i.offsetWidth; i.classList.add('tiembla'); i.focus(); return; }
  S = estadoBase(Object.assign({}, cfgC));
  S.t = ahora();
  guardar();
  arrancarJuego(true);
}
$('crear').addEventListener('click', (e) => {
  const b = e.target.closest('[data-c]');
  if (!b) return;
  const a = b.dataset.c;
  if (a === 'paso') pasoC = +b.dataset.i;
  else if (a === 'op') Object.assign(cfgC, JSON.parse(b.dataset.cambio));
  else if (a === 'nombre') cfgC.nombre = b.dataset.n;
  pintarCrear();
});
$('cSig').addEventListener('click', siguienteC);
$('cAtras').addEventListener('click', () => { pasoC = Math.max(0, pasoC - 1); pintarCrear(); });
$('cAzar').addEventListener('click', () => {
  const al = (a) => a[Math.floor(Math.random() * a.length)];
  cfgC.especie = al(Object.keys(ESPECIES));
  cfgC.color = Math.random() < 0.5 ? ESPECIES[cfgC.especie].color : al(COLORES);
  cfgC.dibujo = al(Object.keys(DIBUJOS)); cfgC.ojos = al(Object.keys(OJOS)); cfgC.complemento = al(Object.keys(COMPLEMENTOS));
  pintarCrear();
});

/* ===================== Arranque ===================== */
let arrancado = false;
function arrancarJuego(nueva) {
  $('crear').hidden = true; app.hidden = false;
  ENVIVO = false; simular(ahora()); revisarDia(); ENVIVO = true;
  if (S.versionVista !== VERSION) { COLA.unshift(['novedades']); S.versionVista = VERSION; }
  if (S.registro.length) COLA.push(['registro']);
  for (const a of [56 * PET_RES, 34 * PET_RES]) { spriteMascota(S.pet, a); spriteMascota(S.pet, a, { cerrados: true }); }
  $('menu').innerHTML = Object.entries(SALAS).map(([k, n]) => `<button data-a="sala" data-sala="${k}">${icono(k, 2)}<span>${n}</span></button>`).join('');
  irA(nueva ? 'casa' : (S.sala || 'casa'));
  pintarHUD();
  if (!arrancado) { arrancado = true; requestAnimationFrame(bucle); setInterval(tic, 1000); }
  setTimeout(procesarCola, 400);
  guardar();
}
$('bAjustes').addEventListener('click', () => { ACC.ajustes(); });
(async function iniciar() {
  await Promise.race([sincronizarHora(), new Promise((r) => setTimeout(r, 2500))]);
  S = cargarPartida();
  if (!S) mostrarCrear(); else arrancarJuego(false);
})();
