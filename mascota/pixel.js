/* Pixel art de «Tu mascota»: paleta, sprites, primitivas, mascota pixelada y escenas.
   Todo se pinta en un lienzo pequeño (125 px de ancho) que luego se amplía sin suavizar. */

const PAL = {
  k: '#5b3a24', K: '#2a1a14', w: '#fffaf0', r: '#c8323c', R: '#7a1f2e', p: '#f4b6c2', P: '#e2557a',
  o: '#f08a3c', O: '#c4621f', y: '#f6c544', Y: '#d59f2c', g: '#7fa66a', G: '#5d8a48', l: '#9cc77a',
  b: '#7cc0e8', B: '#2f6a92', v: '#b9a6e0', V: '#7d68b0', m: '#b07d4f', M: '#8a5a3a', n: '#c49466',
  c: '#f6efe2', C: '#efe3cf', u: '#b8902a', e: '#a7adb6', E: '#6d6f78', t: '#e2474b',
};
const LN = PAL.k;

/* ---------- Sprites (un carácter = un píxel; '.' = transparente) ---------- */
const SPR = {
corazon: `
.kkk.kkk.
krrrkrrrk
krwrrrrrk
krrrrrrrk
.krrrrrk.
..krrrk..
...krk...
....k....`,
hambre: `
....kkkk..
...koooook
..koowoook
..kooooook
..kooooOk.
.kkOOOOk..
kwkkkkk...
kwwk......
.kwk......
..k.......`,
sed: `
...kk...
...kk...
..kbbk..
..kbbk..
.kbbbbk.
kbwbbbbk
kbwbbbbk
kbbbbbBk
.kbbbBk.
..kkkk..`,
sueno: `
..kkkk....
.kvvvk....
kvvvk.....
kvvk......
kvvk......
kvvk.....k
kvvvk...kk
.kvvvkkkvk
..kvvvvvk.
...kkkkk..`,
feliz: `
..kkkkkk..
.kyyyyyyk.
kyyyyyyyyk
kyykyykyyk
kyyyyyyyyk
kpyyyyyypk
kykyyyykyk
kyykkkkyyk
.kyyyyyyk.
..kkkkkk..`,
candado: `
..kkkk..
.kk..kk.
.k....k.
kkkkkkkk
kuyyyyuk
kuyykyuk
kuyykyuk
kuyyyyuk
kkkkkkkk`,
casa: `
.....kk.....
....kRRk....
...kRRRRk...
..kRRRRRRk..
.kRRRRRRRRk.
kkkkkkkkkkkk
.kcccccccck.
.kcbbcckkck.
.kcbbcckuck.
.kcccccckck.
.kkkkkkkkkk.`,
cocina: `
...k..k..k..
..k..k..k...
...k..k..k..
............
.kkkkkkkkkk.
kkeeeeeeeekk
.keeeeeeeek.
.keweeeeeek.
.keeeeeeeek.
..kkkkkkkk..`,
granja: `
.kk....kk...
kllk..kggk..
klllkkgggk..
.klllkggk...
..kkkGkk....
.....GG.....
.....GG.....
kkkkkkkkkkkk
kMMMMMMMMMMk
kMnMMMnMMMMk
.kkkkkkkkkk.`,
mercado: `
kkkkkkkkkkkk
krwrwrwrwrwk
krwrwrwrwrwk
.kkkkkkkkkk.
.k.......k..
.k.ot.yr.k..
.kkkkkkkkk..
.kmmmmmmmk..
.kmmmmmmmk..
.kkkkkkkkk..`,
juegos: `
..kkkkkkkk..
.kcccccccck.
kcckcccccrck
kckkkcccrcrk
kcckccccccrk
kcccckkcccck
.kcck..kcck.
..kk....kk..`,
luz: `
..kkkk..
.kyyyyk.
kyywyyyk
kywyyyyk
kyyyyyyk
.kyyyyk.
..kuuk..
..kkkk..
..kuuk..
...kk...`,
ropa: `
.kk....kk.
kRRkkkkRRk
kRRRRRRRRk
.kkRRRRkk.
..kRRRRk..
..kRwRRk..
..kRRRRk..
..kkkkkk..`,
regalo: `
..kk..kk..
.kRRkkRRk.
..kkRRkk..
kkkkRRkkkk
krrrRRrrrk
kkkkRRkkkk
.krrRRrrk.
.krrRRrrk.
.kkkkkkkk.`,
estrella: `
....k....
...kyk...
kkkkyykkk
kyyyyyyyk
.kyyyyyk.
..kyyyk..
.kyykyyk.
.kyk.kyk.
.kk...kk.`,
reloj: `
..kkkk..
.kwwwwk.
kwwkwwwk
kwwkwwwk
kwwkkkwk
kwwwwwwk
.kwwwwk.
..kkkk..`,
zeta: `
kkkk
..k.
.k..
kkkk`,
nube: `
..kkk.....
.keeekkk..
keeeeeeek.
keeeeeeeek
.kkkkkkkk.
..b..b..b.
.b..b..b..`,
piedra: `
..kkkk..
.keeeek.
keEeeeek
keeeeEek
keEeeeek
.kEeeek.
..kkkk..`,
zanahoria: `
....g.g...
...gglg...
....gg....
...kkkk...
..koooook.
..koowok..
...kooOk..
...kook...
....kok...
....kk....`,
fresa: `
...g.g.g..
..kgggggk.
.krrrrrrrk
.krwryrrrk
.krrrrryrk
..kryrrrk.
...krrrk..
....kk....`,
maiz: `
.....kk.....
....kyyk....
...kyYyyk...
...kyyYyk...
..gkYyyyk...
.ggkyyYykg..
.ggkyYyykgg.
..gkyyyykgg.
...gkyyk.g..
....gkkgg...
.....gg.....`,
tomate: `
....Gg....
..kkGGkk..
.kttggttk.
kttwttttk.
kttwtttttk
ktttttttOk
.kttttttk.
..kkkkkk..`,
calabaza: `
.....Gk....
....kGk....
..kkkGkkk..
.koOooOook.
koOwoOooOok
koOooOooOok
koOooOooOok
.koOooOook.
..kkkkkkk..`,
girasol: `
...kyyk...
..kyyyyk..
.kyyMMyyk.
kyyMKMMyyk
kyyMMKMyyk
.kyyMMyyk.
..kyyyyk..
...kyyk...
....GG.l..
....GGll..
....GG....`,
arandanos: `
....g.....
..kkGkk...
.kvvkVVk..
kvwvVkVVk.
kvvvVkkkkk
.kVVkkvwvk
..kkkkvvvk
.....kVVk.
......kk..`,
sandia: `
kkkkkkkkkkkk
krrrrrrrrrrk
krrKrrrKrrrk
.krrrrKrrrk.
.kwrrrrrrwk.
..kllllllk..
...kGGGGk...
....kkkk....`,
uva: `
.....Gg.
....kGk.
..kkkkkk
.kVvkVvk
.kvvkvvk
..kkVvkk
..kVvkvk
..kvvkVk
...kkVvk
....kvk.
.....k..`,
pascua: `
....kk....
...krrk...
kk.krrk.kk
krrkrrkrrk
.krrrrrrk.
..kryyrk..
.krrrrrrk.
krrkrrkrrk
kk.kGGk.kk
....GG....`,
galleta: `
..kkkkkk..
.knnnnnnk.
knnMnnnMnk
knnnnnnnnk
knMnnnMnnk
knnnnnnnnk
.knnnMnnk.
..kkkkkk..`,
pan: `
..kkkkkk..
.kmmmmmmk.
kmnmmnmmnk
kmmnmmnmmk
kmmmmmmmmk
kMMMMMMMMk
.kkkkkkkk.`,
sopa: `
...k.k.k..
..k.k.k...
..........
kkkkkkkkkk
kooooooook
kcccccccck
.kcccccck.
..kcccck..
...kkkk...`,
turron: `
.kkkkkkkkkk.
kwwwwwwwwwwk
kwnMwnwMnwwk
kwwnwwMwwnwk
knnnnnnnnnnk
.kkkkkkkkkk.`,
agua: `
k......k
k......k
kbbbbbbk
kbwbbbbk
kbwbbbbk
kbbbbbbk
.kbbbbk.
.kkkkkk.`,
leche: `
...kk...
..kwwk..
..kkkk..
.kwwwwk.
kwwwwwwk
kwbbbbwk
kwbwbbwk
kwbbbbwk
kwwwwwwk
.kkkkkk.`,
zumo: `
......k.
.....k..
.kkkkkkk
.kooookk
.kowoook
.kowoook
.kooookk
.kooooOk
.kkkkkkk`,
chocolate: `
..k.k.....
.k.k......
kkkkkkk...
kMMMMMkkk.
kwcRccck.k
kcRcccck.k
kccccccckk
.kccccck..
..kkkkk...`,
};

const _spr = {};
/* ---------- Cocina: ingredientes y platos (plantillas recoloreadas: X = color, Z = detalle) ---------- */
const PLANTILLAS = {
  vaso: `
..kkkkkk..
.kwwwwwwk.
.kZXXXXXk.
.kXXXXZXk.
.kXXXXXXk.
..kXXXXk..
..kXZXXk..
...kkkk...`,
  bol: `
...ZXZXZ...
..XZXXXZX..
kkkkkkkkkkk
kwwwwwwwwwk
.kwwwwwwwk.
..kCCCCCk..
...kkkkk...`,
  porcion: `
......kkk.
...kkkZZZk
.kkZZZZZZk
kXXXXXXXXk
kwwwwwwwwk
kXXXXXXXXk
kkkkkkkkkk`,
  tarro: `
..kkkkk..
..kZZZk..
.kkkkkkk.
.kwXXXXk.
.kXwXXXk.
.kXXXXXk.
.kXXXXXk.
..kkkkk..`,
  pila: `
....kk....
...kZZk...
.kkkkkkkk.
kXXXXXXXXk
.kkkkkkkk.
kXXXXXXXXk
.kkkkkkkk.
kwwwwwwwwk
.kkkkkkkk.`,
  saco: `
..k...k..
...kkk...
..kXXXk..
.kXXXXXk.
kXXZZZXXk
kXXZXZXXk
kXXXXXXXk
.kkkkkkk.`,
};
const _rec = (pl, X, Z) => PLANTILLAS[pl].replace(/X/g, X).replace(/Z/g, Z);
Object.assign(SPR, {
  harina: _rec('saco', 'w', 'n'), azucar: _rec('saco', 'p', 'w'),
  huevo: `
..kkk..
.kwwwk.
kwwwwwk
kwwwwwk
kwwwwCk
.kCCCk.
..kkk..`,
  mantequilla: `
.kkkkkkk.
kyyyyyyYk
kyyyyyyYk
kYYYYYYYk
kwwwwwwwk
.kkkkkkk.`,
  cacao: `
...kk...
..kMMk..
.kMnMMk.
.kMnMMk.
.kMnMMk.
..kMMk..
...kk...`,
  tortitas: _rec('pila', 'y', 'o'), batido: _rec('vaso', 'p', 'P'), chocolatenav: _rec('vaso', 'M', 'w'),
  palomitas: _rec('bol', 'w', 'y'), pastel: _rec('porcion', 'o', 'w'), crema: _rec('bol', 'o', 'O'),
  tartamiel: _rec('porcion', 'y', 'Y'), sopasetas: _rec('bol', 'n', 'M'), miel: _rec('tarro', 'y', 'Y'),
  setas: `
.kkkkk..
kRRwRRk.
kRwRRwRk
.kkkkkkk
..kwwk..
..kwwk..
..kkkk..`,
  pueblo: `
...k......k...
..kRk....kBk..
.kRRRk..kBBBk.
kRRRRRkkBBBBBk
.kwwwk..kwwwk.
.kwkwk..kwkwk.
.kwkwk..kwkwk.
kkkkkkkkkkkkkk`,
  flores: `
.k.k.k..
kPkykrk.
.kPkrk..
..kgkk..
..kgk...
.kGgGk..
.kwwwk..
..kkk...`,
  postal: `
kkkkkkkkkk
kwwwwwkRRk
kwkkkwkRRk
kwwwwwkkkk
kwkkkwwwwk
kwwwwwwwwk
kkkkkkkkkk`,
  vela: `
...k...
..kyk..
..kok..
.kkkkk.
.krrrk.
.kRrrk.
.kRrrk.
.kkkkk.`,
  peluche: `
.kk...kk.
kmmk.kmmk
.kmmmmmk.
kmmkmkmmk
kmmmMmmmk
.kmmmmmk.
kmkmmmkmk
.kk.k.kk.`,
  farolillo: `
...kkk...
..kEEEk..
.kkkkkkk.
.kyyyyyk.
.kyowoyk.
.kyyyyyk.
.kkkkkkk.
..kEEEk..`,
  bolanieve: `
..kkkkk..
.kbbwbbk.
kbwbGbwbk
kbbGGGbbk
kbwbmbbwk
.kbbbbbk.
.kRRRRRk.
kkkkkkkkk`,
  cajamusica: `
kkkkkkkkkk
kRRRRRRRRk
kkkkkkkkkk
kRuRRRRuRk
kRRRuuRRRk
kRuRRRRuRk
kkkkkkkkkk`,
  // El bruno: moneda de oro con una B grabada y un brillo arriba a la izquierda
  bruno: `
...kkkkk...
.kkyyyyykk.
.kywuuuyyk.
kywyuyyuyYk
kyyyuyyuyYk
kyyyuuuyyYk
kyyyuyyuyYk
kyyyuyyuyYk
.kyyuuuyYk.
.kkYYYYYkk.
...kkkkk...`,
  libro: `
kkkkkkkkk.
kRRRRRRRkk
kRwwwwwRkw
kRRRRRRRkw
kRRuuuRRkw
kRRRRRRRkw
kRRRRRRRkw
kkkkkkkkkw
.wwwwwwwww`,
  colgante: `
k.......k
.k.....k.
..k...k..
...kkk...
..krkrk..
.krrrrrk.
..krrrk..
...krk...
....k....`,
  ensalada: _rec('bol', 'g', 't'), mermelada: _rec('tarro', 'V', 'r'),
});
function sprite(nombre) {
  if (_spr[nombre]) return _spr[nombre];
  const base = SPR[nombre] ? nombre : String(nombre).split('~')[0]; // 'pastel~2' = pastel de 2 estrellas
  const filas = (SPR[base] || SPR.piedra).trim().split('\n').map((s) => s.trim());
  const h = filas.length, w = Math.max(...filas.map((f) => f.length));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  filas.forEach((f, y) => { for (let x = 0; x < f.length; x++) { const col = PAL[f[x]]; if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); } } });
  return (_spr[nombre] = cv);
}
const _url = {};
// Scale2x: dobla el sprite redondeando las diagonales (píxel más definido). sprite4 lo hace dos veces.
const _spr2 = {}, _spr4 = {};
function sprite2(nombre) { return _spr2[nombre] || (_spr2[nombre] = escala2x(sprite(nombre))); }
function sprite4(nombre) { return _spr4[nombre] || (_spr4[nombre] = escala2x(sprite2(nombre))); }
const _spr8 = {};
function sprite8(nombre) { return _spr8[nombre] || (_spr8[nombre] = escala2x(sprite4(nombre))); }
function escala2x(a) {
  const w = a.width, h = a.height;
  const src = new Uint32Array(a.getContext('2d').getImageData(0, 0, w, h).data.buffer);
  const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2;
  const c = cv.getContext('2d'), im = c.createImageData(w * 2, h * 2), dst = new Uint32Array(im.data.buffer);
  const px = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = px(x, y), A = px(x, y - 1), B = px(x + 1, y), C = px(x - 1, y), D = px(x, y + 1);
    let e0 = P, e1 = P, e2 = P, e3 = P;
    if (C === A && C !== D && A !== B) e0 = A;
    if (A === B && A !== C && B !== D) e1 = B;
    if (D === C && D !== B && C !== A) e2 = C;
    if (B === D && B !== A && D !== C) e3 = D;
    const o = (y * 2) * (w * 2) + x * 2;
    dst[o] = e0; dst[o + 1] = e1; dst[o + w * 2] = e2; dst[o + w * 2 + 1] = e3;
  }
  c.putImageData(im, 0, 0);
  return cv;
}
function icono(nombre, esc = 3, clase = '') {
  const cv = sprite(nombre);
  const url = _url[nombre] || (_url[nombre] = sprite8(nombre).toDataURL());
  return `<img class="ico ${clase}" src="${url}" width="${cv.width * esc}" height="${cv.height * esc}" alt="">`;
}

/* ---------- Primitivas ---------- */
// Se pinta en unidades (la escena mide 125 de ancho) sobre un lienzo a la resolución real de la pantalla.
// PXK = píxeles reales por unidad (lo pone el juego). Todo se ajusta a píxeles reales: bordes nítidos, sin difuminar.
let PXK = 2;
const PET_RES = 6; // píxeles del sprite de la mascota por unidad de escena (dibujo vectorial)
const m2 = (v) => Math.round(v * 2) / 2;
const snap = (v) => Math.round(v * PXK) / PXK;
/* Estilo ilustración (1.6): formas lisas con bordes suavizados, esquinas redondeadas, degradados y contornos finos. */
const TAU = Math.PI * 2;
const esHex = (c) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const claro = (c, t = 0.16) => esHex(c) ? mezcla(c, '#ffffff', t) : c;
const oscuro = (c, t = 0.1) => esHex(c) ? mezcla(c, '#000000', t) : c;
function F(c, x, y, w, h) { c.fillRect(x, y, w, h); }
function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function forma(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, Math.max(0, r)); else c.rect(x, y, w, h); }
function disco(c, cx, cy, r, col) { c.fillStyle = col; c.beginPath(); c.arc(cx, cy, r + 0.4, 0, TAU); c.fill(); }
// Caja con degradado de arriba (más claro) a abajo, esquinas redondeadas y contorno fino
function caja(c, x, y, w, h, col, ln = LN) {
  const r = Math.min(1.6, w / 3, h / 3);
  forma(c, x, y, w, h, r);
  if (esHex(col) && h > 2) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, claro(col, 0.14)); g.addColorStop(1, oscuro(col, 0.07)); c.fillStyle = g; }
  else c.fillStyle = col;
  c.fill();
  if (ln) { c.lineWidth = 0.55; c.strokeStyle = ln; c.stroke(); }
}
// Antes era una trama de puntos; ahora un velo suave del color
function trama(c, x, y, w, h, col) { c.globalAlpha = 0.42; R(c, x, y, w, h, col); c.globalAlpha = 1; }
// Triángulo (tejados, árboles) con relleno y contorno
function triangulo(c, x1, y1, x2, y2, x3, y3, col, ln = LN) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  c.fillStyle = col; c.fill(); if (ln) { c.lineWidth = 0.6; c.lineJoin = 'round'; c.strokeStyle = ln; c.stroke(); }
}
function linea(c, pts, col, ancho = 0.6) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = col; c.lineWidth = ancho; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
// Sprite suavizado dibujado a su tamaño en unidades (cx = centro, base = abajo)
function dib(c, nombre, x, y) { const s = sprite(nombre); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(sprite8(nombre), x, y, s.width, s.height); }
function dibC(c, nombre, cx, base) { const s = sprite(nombre); dib(c, nombre, cx - s.width / 2, base - s.height); }
function bandas(c, x, y, w, h, cols) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  cols.forEach((col, i) => g.addColorStop(cols.length > 1 ? i / (cols.length - 1) : 0, col));
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function centelleo(c, x, y, t, col = '#ffe08a') {
  if (((t / 280) | 0) % 2) { R(c, x, y - 1, 1, 3, col); R(c, x - 1, y, 3, 1, col); } else R(c, x, y, 1, 1, col);
}

/* ---------- Luz según la hora de Madrid ---------- */
function luzDeHora(h) { return h >= 9 && h < 17 ? 'dia' : (h >= 17 && h < 19) || (h >= 7 && h < 9) ? 'tarde' : 'noche'; }
const CIELOS = {
  dia: ['#cfe3ec', '#dcebee', '#e9f0ea', '#f4efe2'],
  tarde: ['#f0b4a4', '#f6cbb6', '#f9dcc4', '#fbe9d7'],
  noche: ['#221b36', '#2c2443', '#382e50', '#463a5c'],
};
function cielo(c, W, h, luz, t) {
  bandas(c, 0, 0, W, h, CIELOS[luz]);
  if (luz === 'noche') {
    const r = rngPx(7);
    for (let i = 0; i < 22; i++) { const x = (r() * W) | 0, y = (r() * h * 0.8) | 0; R(c, x, y, 1, 1, ((t / 700 + i) | 0) % 5 ? '#fffaf0' : '#b9a6e0'); }
    disco(c, W - 22, 14, 5, '#fff4dc'); disco(c, W - 20, 12, 4, CIELOS.noche[0]);
  } else {
    disco(c, W - 24, h - 26, 8, luz === 'dia' ? '#fff8e6' : '#ffe9c4');
    trama(c, W - 33, h - 35, 19, 19, luz === 'dia' ? '#fffaf0' : '#fff1d8');
  }
}
function rngPx(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
function copos(c, W, H, t, n = 18, col = '#fffaf0') {
  const r = rngPx(31);
  for (let i = 0; i < n; i++) {
    const x0 = r() * W, v = 0.006 + r() * 0.01, off = r() * H;
    const y = (off + t * v) % H, x = (x0 + Math.sin(t / 900 + i) * 3 + W) % W;
    disco(c, x, y, 0.35 + (i % 3) * 0.12, col);
  }
}

/* ---------- Mascota pixelada (se dibuja el SVG en pequeño y se ajustan los colores) ---------- */
const _pet = new Map();
let _petN = 0;
function claveMascota(cfg, ancho, o) { return [cfg.especie, cfg.color, cfg.dibujo, cfg.ojos, cfg.complemento, ancho, o.cerrados ? 1 : 0, o.vb || ''].join('|'); }
function spriteMascota(cfg, ancho, o = {}) {
  const k = claveMascota(cfg, ancho, o);
  const hecho = _pet.get(k);
  if (hecho instanceof HTMLCanvasElement) return hecho;
  if (!hecho) _pet.set(k, crearSpriteMascota(cfg, ancho, o).then((cv) => { _pet.set(k, cv); return cv; }).catch(() => _pet.delete(k)));
  return null;
}
function spriteMascotaAsync(cfg, ancho, o = {}) {
  const s = spriteMascota(cfg, ancho, o);
  return s ? Promise.resolve(s) : _pet.get(claveMascota(cfg, ancho, o));
}
async function crearSpriteMascota(cfg, ancho, o) {
  const c2 = Object.assign({}, cfg, o.cerrados ? { ojos: 'cerrados' } : {});
  const vb = o.vb || '0 -12 240 268';
  const [, , vw, vh] = vb.split(' ').map(Number);
  let svg = svgMascota(c2, 'px' + (++_petN), vb);
  svg = svg.replace('<svg ', `<svg width="${vw}" height="${vh}" `)
    .replace(/<ellipse cx="120" cy="248"[^>]*\/>/, '')
    .replace(/ class="m-[a-z]+"/g, '')
    .replace(/stroke-width="(3|2\.6|3\.6|4)"/g, (m, v) => `stroke-width="${Math.max(+v, Math.round(240 / ancho * 1.25 * +v / 3))}"`);
  const paleta = [...new Set((svg.match(/#[0-9a-f]{6}/gi) || []).map((h) => h.toLowerCase()))].map(aRGB);
  paleta.push([255, 255, 255]);
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const h = Math.round(ancho * vh / vw);
  const cv = document.createElement('canvas'); cv.width = ancho + 2; cv.height = h + 2;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.drawImage(img, 1, 1, ancho, h);
  return cv; // 1.6: ilustración nítida, sin pixelar (el código de abajo era el pixelado anterior)
  const im = c.getImageData(0, 0, cv.width, cv.height), d = im.data;
  const opaco = new Uint8Array(cv.width * cv.height);
  for (let i = 0; i < opaco.length; i++) {
    const a = d[i * 4 + 3];
    if (a < 110) { d[i * 4 + 3] = 0; continue; }
    opaco[i] = 1;
    // deshacer la mezcla con el transparente y ajustar al color más cercano de la paleta
    const r = d[i * 4] * 255 / a, g = d[i * 4 + 1] * 255 / a, b = d[i * 4 + 2] * 255 / a;
    let mejor = paleta[0], dm = 1e9;
    for (const p of paleta) { const dd = (p[0] - r) ** 2 * 0.3 + (p[1] - g) ** 2 * 0.59 + (p[2] - b) ** 2 * 0.11; if (dd < dm) { dm = dd; mejor = p; } }
    d[i * 4] = mejor[0]; d[i * 4 + 1] = mejor[1]; d[i * 4 + 2] = mejor[2]; d[i * 4 + 3] = 255;
  }
  const ln = aRGB(mezcla(cfg.color, INK, luz(cfg.color) < 0.33 ? 0.3 : 0.62));
  const W2 = cv.width;
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < W2; x++) {
    const i = y * W2 + x;
    if (opaco[i]) continue;
    if ((x > 0 && opaco[i - 1]) || (x < W2 - 1 && opaco[i + 1]) || (y > 0 && opaco[i - W2]) || (y < cv.height - 1 && opaco[i + W2])) {
      d[i * 4] = ln[0]; d[i * 4 + 1] = ln[1]; d[i * 4 + 2] = ln[2]; d[i * 4 + 3] = 255;
    }
  }
  c.putImageData(im, 0, 0);
  return cv;
}
// Dibuja la mascota con los pies en (x, y). sal = salto en píxeles.
function dibMascota(c, cv, x, y, t, sal = 0, respira = true) {
  if (!cv) return;
  // el sprite tiene PET_RES píxeles por unidad: se dibuja a su tamaño en unidades, ajustado a píxeles reales
  const bob = respira && ((t / 520) | 0) % 2 ? 0.5 : 0;
  const w = cv.width / PET_RES, h = cv.height / PET_RES;
  const g = c.createRadialGradient(x, y - 0.6, 0, x, y - 0.6, w * 0.34);
  g.addColorStop(0, 'rgba(58,42,36,.30)'); g.addColorStop(1, 'rgba(58,42,36,0)');
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y - 0.6, w * 0.34, 2.2, 0, 0, TAU); c.fill();
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(cv, x - w / 2, y - h + bob - sal, w, h);
}

/* ---------- Plantas ---------- */
function planta(c, id, fase, px, by, t) {
  const C = CULTIVOS[id];
  if (fase === 0) { R(c, px - 2, by, 5, 1, '#6b4229'); R(c, px - 1, by - 1, 1, 1, '#e9d4a8'); R(c, px + 1, by - 1, 1, 1, '#e9d4a8'); return; }
  if (fase === 1) {
    R(c, px, by - 3, 1, 4, PAL.G); R(c, px - 2, by - 4, 2, 1, PAL.l); R(c, px - 1, by - 3, 1, 1, PAL.l);
    R(c, px + 1, by - 5, 2, 1, PAL.l); R(c, px + 1, by - 4, 1, 1, PAL.l); return;
  }
  if (fase === 2) {
    if (C.grande) { caja(c, px - 6, by - 4, 12, 4, PAL.g); R(c, px - 4, by - 4, 3, 1, PAL.l); R(c, px - 1, by - 3, 3, 2, C.color); }
    else { caja(c, px - 2, by - 7, 5, 7, PAL.g); R(c, px - 1, by - 6, 1, 4, PAL.l); R(c, px + 1, by - 3, 1, 1, C.color); }
    return;
  }
  dibC(c, id, px, by + 2);
}
function bancal(c, x, y, P, t) {
  caja(c, x, y + 3, 35, 18, '#7a5233');
  if (P.estado === 'bloq') {
    caja(c, x, y, 35, 18, '#a88a70');
    trama(c, x, y, 35, 18, '#efe8dc');
    dib(c, 'candado', x + 14, y + 4);
    return;
  }
  caja(c, x, y, 35, 18, P.regado ? '#6a4130' : '#8a5a3a');
  R(c, x, y, 35, 1, PAL.n);
  const sur = P.regado ? '#573324' : '#764a2f';
  R(c, x + 3, y + 6, 29, 1, sur); R(c, x + 3, y + 11, 29, 1, sur);
  if (P.estado === 'vacia') {
    for (let i = 0; i < 31; i += 3) { R(c, x + 2 + i, y + 2, 1, 1, '#e6c9a4'); R(c, x + 2 + i, y + 15, 1, 1, '#e6c9a4'); }
    for (let j = 0; j < 13; j += 3) { R(c, x + 2, y + 2 + j, 1, 1, '#e6c9a4'); R(c, x + 32, y + 2 + j, 1, 1, '#e6c9a4'); }
    return;
  }
  const C = CULTIVOS[P.cultivo];
  const xs = C.grande ? [x + 17] : [x + 7, x + 17, x + 27];
  for (const px of xs) planta(c, P.cultivo, P.fase, px, y + 14, t);
  if (P.regado) { R(c, x + 31, y - 2, 1, 1, PAL.b); R(c, x + 30, y - 1, 3, 2, PAL.b); }
  if (P.fase === 3) { centelleo(c, x + 3, y + 2, t); centelleo(c, x + 32, y + 9, t + 140); }
}

/* ---------- Edificios y decorado ---------- */
function granero(c, x, base, nieve) {
  // tejado a dos aguas
  triangulo(c, x - 3, base - 21, x + 13, base - 37, x + 29, base - 21, '#5c1722');
  if (nieve) linea(c, [[x - 2, base - 22], [x + 13, base - 36.4], [x + 28, base - 22]], PAL.w, 1.3);
  caja(c, x, base - 21, 26, 21, PAL.R);
  R(c, x, base - 15, 26, 1, '#9a3040');
  caja(c, x + 9, base - 11, 8, 11, '#f3e6d0');
  linea(c, [[x + 9.5, base - 10.5], [x + 16.5, base]], LN); linea(c, [[x + 16.5, base - 10.5], [x + 9.5, base]], LN);
  disco(c, x + 13, base - 26, 3, LN); disco(c, x + 13, base - 26, 2, '#f3e6d0');
}
function arbol(c, x, base, t, nieve) {
  caja(c, x - 2, base - 16, 4, 16, PAL.M);
  for (const [dx, dy, r] of [[-6, -20, 7], [6, -21, 7], [0, -28, 8]]) disco(c, x + dx, base + dy, r + 1, LN);
  disco(c, x - 6, base - 20, 7, '#6b9259'); disco(c, x + 6, base - 21, 7, '#6b9259'); disco(c, x, base - 28, 8, PAL.g);
  trama(c, x - 5, base - 33, 8, 4, PAL.l);
  if (nieve) { c.fillStyle = PAL.w; for (const [ex, ey, rx] of [[0, -35.5, 4], [-8, -26, 2.5], [10, -27, 2.5]]) { c.beginPath(); c.ellipse(x + ex, base + ey, rx, 1, 0, 0, TAU); c.fill(); } }
  const luces = ['#f6c544', '#e2557a', '#7cc0e8'];
  [[-8, -18], [-2, -24], [5, -17], [9, -24], [0, -31], [-5, -28]].forEach(([dx, dy], i) => disco(c, x + dx + 0.5, base + dy + 0.5, 0.5, luces[(i + ((t / 600) | 0)) % 3]));
}
function tablon(c, x, base) {
  caja(c, x + 3, base - 14, 2, 14, '#9a6a44'); caja(c, x + 21, base - 14, 2, 14, '#9a6a44');
  caja(c, x, base - 26, 26, 14, PAL.m);
  caja(c, x + 3, base - 24, 5, 7, PAL.w); caja(c, x + 10, base - 23, 5, 7, '#fff3d0'); caja(c, x + 18, base - 24, 5, 7, PAL.w);
  R(c, x + 5, base - 24, 1, 1, PAL.r); R(c, x + 12, base - 23, 1, 1, PAL.r); R(c, x + 20, base - 24, 1, 1, PAL.r);
}
function puesto(c, x, y, ids, t) {
  caja(c, x + 2, y + 6, 2, 30, '#9a6a44'); caja(c, x + 52, y + 6, 2, 30, '#9a6a44');
  caja(c, x - 2, y, 60, 4, PAL.R);
  for (let i = 0; i < 15; i++) { const col = i % 2 ? PAL.w : PAL.r; R(c, x - 2 + i * 4, y + 4, 4, 6, col); R(c, x - 1 + i * 4, y + 10, 2, 1, col); }
  R(c, x - 2, y + 4, 60, 1, LN);
  caja(c, x, y + 28, 56, 14, PAL.m); R(c, x + 1, y + 33, 54, 1, '#9a6a44'); R(c, x + 1, y + 38, 54, 1, '#9a6a44');
  for (let i = 0; i < 3; i++) {
    caja(c, x + 4 + i * 18, y + 22, 14, 6, PAL.n);
    const id = ids[i];
    if (id) dibC(c, id, x + 11 + i * 18, y + 26);
  }
}
function colinas(c, W, hz, luz) {
  const col = luz === 'noche' ? '#5a4d6a' : '#e6dccb', cima = luz === 'noche' ? '#cfc4dc' : PAL.w;
  const yDe = (x) => hz - 7 - 4 * Math.sin(x / 9) - 3 * Math.sin(x / 4.3 + 1);
  c.beginPath(); c.moveTo(0, hz + 2);
  for (let x = 0; x <= W; x += 0.5) c.lineTo(x, yDe(x));
  c.lineTo(W, hz + 2); c.closePath(); c.fillStyle = col; c.fill();
  c.beginPath(); for (let x = 0; x <= W; x += 0.5) (x ? c.lineTo(x, yDe(x)) : c.moveTo(x, yDe(x))); c.strokeStyle = cima; c.lineWidth = 0.9; c.stroke();
}
function prado(c, W, hz, B, luz) {
  const col = luz === 'noche' ? '#77846f' : luz === 'tarde' ? '#d8deb6' : '#dfe6c4';
  R(c, 0, hz, W, B - hz, col);
  trama(c, 0, hz, W, 2, luz === 'noche' ? '#5a4d6a' : '#e6dccb');
  const nv = luz === 'noche' ? '#c9cfd6' : PAL.w;
  c.fillStyle = nv; for (const [x, y, w] of [[4, 6, 18], [60, 3, 10], [96, 70, 14], [30, 108, 22], [2, 90, 10]]) { c.beginPath(); c.ellipse(x + w / 2, hz + y + 1, w / 2, 1.1, 0, 0, TAU); c.fill(); }
}

/* ---------- Escenas: devuelven zonas tocables y dónde va la mascota ---------- */
const ESCENAS = {
  granja(c, W, H, I) {
    const B = H, hz = B - 120, zonas = [];
    cielo(c, W, hz + 4, I.luz, I.t);
    colinas(c, W, hz, I.luz);
    prado(c, W, hz, B, I.luz);
    granero(c, 5, hz + 3, true);
    for (let x = 40; x <= 86; x += 6) caja(c, x, hz - 4, 2, 8, PAL.n);
    R(c, 38, hz - 2, 50, 1, PAL.m); R(c, 38, hz + 1, 50, 1, PAL.m);
    tablon(c, 49, hz + 4); zonas.push({ k: 'tablon', x: 46, y: hz - 24, w: 32, h: 28 });
    arbol(c, 108, hz + 4, I.t, true);
    const cols = [6, 45, 84], filas = [hz + 13, hz + 39];
    for (let i = 0; i < 6; i++) {
      const x = cols[i % 3], y = filas[(i / 3) | 0];
      bancal(c, x, y, I.parcelas[i], I.t);
      zonas.push({ k: 'parcela', i, x: x - 1, y: y - 6, w: 37, h: 29 });
    }
    puesto(c, 64, B - 48, I.puestoIds, I.t);
    zonas.push({ k: 'puesto', x: 62, y: B - 50, w: 60, h: 48 });
    if (I.trabajando) {
      caja(c, 42, B - 13, 12, 8, PAL.n); R(c, 43, B - 10, 10, 1, '#9a6a44');
      R(c, 44, B - 17, 1, 4, '#9a6a44'); R(c, 51, B - 17, 1, 4, '#9a6a44'); R(c, 44, B - 18, 8, 1, '#9a6a44');
      dib(c, 'zanahoria', 43, B - 23);
    }
    copos(c, W, H, I.t, 14);
    return { zonas, mascota: { x: 22, y: B - 6, ancho: 34 } };
  },

  casa(c, W, H, I) {
    const B = H, suelo = B - 26, zonas = [];
    R(c, 0, 0, W, suelo, PAL.c);
    for (let x = 4; x < W; x += 12) { R(c, x, 0, 3, suelo, PAL.C); trama(c, x + 6, 4, 1, suelo - 8, '#f0d9d2'); }
    R(c, 0, suelo - 12, W, 12, PAL.C); R(c, 0, suelo - 13, W, 2, PAL.n);
    // ventana
    const wy = Math.max(4, suelo - 66);
    caja(c, 12, wy, 34, 28, PAL.R);
    R(c, 14, wy + 2, 30, 24, CIELOS[I.luz][1]);
    trama(c, 14, wy + 14, 30, 12, CIELOS[I.luz][3]);
    if (I.luz === 'noche') { R(c, 36, wy + 5, 2, 2, '#fff4dc'); R(c, 20, wy + 8, 1, 1, PAL.w); R(c, 27, wy + 4, 1, 1, PAL.w); }
    for (let i = 0; i < 7; i++) R(c, 14 + ((i * 9 + I.t / 400) % 30), wy + 2 + ((i * 7 + I.t / 110) % 20), 1, 1, PAL.w);
    R(c, 14, wy + 22, 30, 4, PAL.w);
    R(c, 28, wy + 2, 2, 24, PAL.R); R(c, 14, wy + 13, 30, 1, PAL.R);
    caja(c, 9, wy - 2, 4, 32, PAL.r); caja(c, 45, wy - 2, 4, 32, PAL.r);
    R(c, 7, wy - 4, 44, 2, PAL.M);
    // cuadro con corazón
    caja(c, 94, wy + 4, 16, 13, PAL.u); R(c, 96, wy + 6, 12, 9, PAL.w); dib(c, 'corazon', 97, wy + 7);
    // suelo
    R(c, 0, suelo, W, B - suelo, PAL.m);
    for (let y = suelo + 5; y < B; y += 6) R(c, 0, y, W, 1, '#9a6a44');
    for (let y = suelo, f = 0; y < B; y += 6, f++) for (let x = (f % 2) * 14; x < W; x += 28) R(c, x, y, 1, 6, '#9a6a44');
    // alfombra
    caja(c, 38, suelo + 9, 50, 9, PAL.r); R(c, 41, suelo + 11, 44, 5, PAL.P); trama(c, 43, suelo + 12, 40, 3, PAL.r);
    // cama
    caja(c, 92, suelo - 20, 3, 22, '#9a6a44');
    caja(c, 95, suelo - 6, 28, 8, PAL.m);
    caja(c, 96, suelo - 10, 26, 4, PAL.w);
    caja(c, 104, suelo - 10, 18, 6, PAL.R); trama(c, 105, suelo - 9, 16, 4, PAL.r);
    caja(c, 97, suelo - 13, 6, 3, PAL.w);
    zonas.push({ k: 'cama', x: 90, y: suelo - 22, w: 35, h: 26 });
    // árbol de Navidad
    const ax = 18, ab = suelo + 8;
    caja(c, ax - 4, ab - 6, 8, 6, PAL.R);
    for (let i = 0; i < 3; i++) {
      const top = ab - 14 - i * 9, ancho = 20 - i * 5;
      triangulo(c, ax - ancho / 2 - 1, top + 9, ax, top - 0.5, ax + ancho / 2 + 1, top + 9, i === 2 ? PAL.g : PAL.G);
    }
    dib(c, 'estrella', ax - 4, ab - 44);
    const luces = ['#f6c544', '#e2557a', '#7cc0e8', '#fffaf0'];
    [[-5, -9], [4, -11], [-2, -17], [3, -21], [-4, -24], [1, -29], [-1, -33]].forEach(([dx, dy], i) => disco(c, ax + dx + 0.5, ab + dy + 0.5, 0.55, luces[(i + ((I.t / 500) | 0)) % 4]));
    if (I.apagada) {
      c.fillStyle = 'rgba(28,22,48,.62)'; c.fillRect(0, 0, W, B);
      R(c, 14, wy + 2, 30, 24, 'rgba(255,244,220,.10)');
    }
    return { zonas, mascota: { x: 63, y: suelo + 15, ancho: 56 } };
  },

  cocina(c, W, H, I) {
    const B = H, suelo = B - 22, zonas = [];
    for (let y = 0; y < suelo; y += 6) for (let x = 0; x < W; x += 6) R(c, x, y, 6, 6, ((x + y) / 6) % 2 ? PAL.w : PAL.C);
    for (let y = 5; y < suelo; y += 6) R(c, 0, y, W, 1, '#e8dcc6');
    // ventana
    const wy = Math.max(4, suelo - 62);
    caja(c, 46, wy, 30, 22, PAL.m); R(c, 48, wy + 2, 26, 18, CIELOS[I.luz][1]); trama(c, 48, wy + 11, 26, 9, CIELOS[I.luz][3]);
    R(c, 60, wy + 2, 2, 18, PAL.m); R(c, 48, wy + 10, 26, 1, PAL.m);
    // estante con tarros
    R(c, 4, suelo - 46, 32, 2, '#9a6a44');
    [[6, PAL.r], [14, PAL.y], [22, PAL.g], [29, PAL.P]].forEach(([x, col]) => { caja(c, x, suelo - 53, 5, 7, col); R(c, x, suelo - 54, 5, 1, PAL.n); });
    // encimera y fogón
    caja(c, 0, suelo - 17, 40, 17, PAL.m); R(c, 0, suelo - 19, 41, 3, PAL.c); R(c, 0, suelo - 20, 41, 1, LN);
    R(c, 4, suelo - 11, 14, 1, '#9a6a44'); R(c, 22, suelo - 11, 14, 1, '#9a6a44'); R(c, 19, suelo - 16, 1, 16, '#9a6a44');
    caja(c, 8, suelo - 27, 12, 7, PAL.e); R(c, 7, suelo - 28, 14, 1, PAL.E);
    zonas.push({ k: 'fogon', x: 0, y: suelo - 34, w: 40, h: 34 });
    for (let i = 0; i < 3; i++) { const fy = ((I.t / 160 + i * 5) % 14) | 0; R(c, 11 + i * 3 + (fy % 3 === 0 ? 1 : 0), suelo - 30 - fy, 1, 1, '#ffffff'); }
    // nevera
    caja(c, 98, suelo - 46, 24, 46, PAL.w); R(c, 98, suelo - 30, 24, 1, LN);
    R(c, 118, suelo - 42, 1, 8, PAL.e); R(c, 118, suelo - 26, 1, 12, PAL.e);
    dib(c, 'corazon', 102, suelo - 42);
    zonas.push({ k: 'nevera', x: 96, y: suelo - 48, w: 28, h: 48 });
    // cubo de agua del pozo
    caja(c, 84, suelo - 9, 9, 9, PAL.e); R(c, 85, suelo - 8, 7, 2, PAL.b); R(c, 84, suelo - 12, 9, 1, PAL.E);
    zonas.push({ k: 'agua', x: 80, y: suelo - 14, w: 16, h: 16 });
    // suelo
    for (let y = suelo; y < B; y += 5) for (let x = 0; x < W; x += 5) R(c, x, y, 5, 5, ((x + y) / 5) % 2 ? PAL.n : PAL.m);
    return { zonas, mascota: { x: 60, y: B - 5, ancho: 56 } };
  },

  mercado(c, W, H, I) {
    const B = H, zonas = [];
    cielo(c, W, B - 12, I.luz, I.t);
    R(c, 0, B - 14, W, 14, PAL.n); trama(c, 0, B - 14, W, 14, PAL.m);
    R(c, 0, B - 15, W, 1, LN);
    const gy = (x) => 6 + 3 * Math.sin(x / W * Math.PI);
    linea(c, Array.from({ length: 64 }, (_, i) => [i * W / 63, gy(i * W / 63)]), LN, 0.45);
    for (let x = 4; x < W; x += 8) disco(c, x, gy(x) + 1.6, 0.9, ['#f6c544', '#e2557a', '#7cc0e8'][((x / 8 + I.t / 600) | 0) % 3]);
    const toldos = [[PAL.r, PAL.w], [PAL.G, PAL.w], [PAL.u, PAL.w]];
    const prod = [['zanahoria', 'tomate', 'fresa'], ['calabaza', 'maiz', 'uva'], ['sandia', 'girasol', 'pascua']];
    for (let s = 0; s < 3; s++) {
      const x = 4 + s * 41, y = B - 44;
      caja(c, x + 1, y + 6, 2, 22, '#9a6a44'); caja(c, x + 30, y + 6, 2, 22, '#9a6a44');
      for (let i = 0; i < 9; i++) { R(c, x - 1 + i * 4, y, 4, 6, i % 2 ? toldos[s][1] : toldos[s][0]); R(c, x + i * 4, y + 6, 2, 1, i % 2 ? toldos[s][1] : toldos[s][0]); }
      R(c, x - 1, y - 1, 36, 1, LN);
      caja(c, x, y + 20, 33, 9, PAL.m);
      prod[s].forEach((id, j) => dibC(c, id, x + 6 + j * 10, y + 23));
    }
    copos(c, W, H, I.t, 10);
    return { zonas, mascota: null };
  },

  pueblo(c, W, H, I) {
    const B = H, suelo = B - 30, zonas = [];
    cielo(c, W, suelo, I.luz, I.t);
    colinas(c, W, suelo - 30, I.luz);
    const noche = I.luz === 'noche', luzVent = noche ? PAL.y : I.luz === 'tarde' ? '#f6d98a' : PAL.b;
    const casas = [[3, PAL.r, '#f3e6d0', 'bazar'], [45, PAL.B, '#fbe8b8', null], [87, PAL.V, '#efe0f2', 'joyeria']];
    for (const [x, techo, pared, tienda] of casas) {
      const base = suelo, w = 35, h = 24;
      caja(c, x, base - h, w, h, pared);
      triangulo(c, x - 2.5, base - h + 0.5, x + w / 2, base - h - 10, x + w + 2.5, base - h + 0.5, techo);
      linea(c, [[x - 1.5, base - h - 0.3], [x + w / 2, base - h - 9.2], [x + w + 1.5, base - h - 0.3]], PAL.w, 1.1);
      caja(c, x + 14, base - 12, 7, 12, PAL.M); R(c, x + 19, base - 6, 1, 1, PAL.y);
      caja(c, x + 4, base - 18, 7, 6, luzVent); R(c, x + 7.5, base - 18, 0.5, 6, LN);
      caja(c, x + 24, base - 18, 7, 6, luzVent); R(c, x + 27.5, base - 18, 0.5, 6, LN);
      if (tienda) {
        for (let k = 0; k < 7; k++) R(c, x + 1 + k * 5, base - 23, 5, 3, k % 2 ? PAL.w : techo);
        R(c, x + 1, base - 23, 34, 0.5, LN);
        zonas.push({ k: tienda, x, y: base - h - 9, w, h: h + 9 });
      }
    }
    // farolas
    for (const x of [41, 83]) { R(c, x, suelo - 22, 1, 22, LN); caja(c, x - 1.5, suelo - 26, 4, 4, noche || I.luz === 'tarde' ? PAL.y : PAL.e); }
    // suelo de adoquines
    R(c, 0, suelo, W, B - suelo, '#d6c6b0');
    for (let y = suelo + 1; y < B; y += 4) for (let x = ((y / 4) | 0) % 2 ? 0 : 3; x < W; x += 6) R(c, x, y, 5, 3, '#cbb89e');
    R(c, 0, suelo, W, 0.5, LN);
    // fuente
    const fx = 62, fy = suelo + 10;
    caja(c, fx - 14, fy - 4, 28, 6, PAL.e); R(c, fx - 13, fy - 4, 26, 1.5, noche ? '#4a7aa0' : PAL.b);
    caja(c, fx - 2, fy - 14, 4, 10, PAL.e); caja(c, fx - 6, fy - 16, 12, 2, PAL.e);
    for (let i = 0; i < 4; i++) { const k = ((I.t / 140 + i * 3) % 10) / 10; R(c, fx - 5 + i * 3 + k * (i < 2 ? -3 : 3), fy - 16 - Math.sin(k * Math.PI) * 4 + k * 10, 0.5, 1, PAL.b); }
    copos(c, W, suelo + 2, I.t, 12);
    // vecinos en la plaza
    const pos = [[36, B - 3], [90, B - 4], [112, B - 2]];
    (I.vecinos || []).forEach((vi, k) => {
      const [x, y] = pos[k], spr = spriteMascota(VECINOS[vi], 32 * PET_RES);
      if (!spr) return;
      dibMascota(c, spr, x, y, I.t + k * 337, 0, true);
      zonas.push({ k: 'vecino', i: vi, x: x - 16, y: y - spr.height / PET_RES, w: 32, h: spr.height / PET_RES });
    });
    return { zonas, mascota: { x: 14, y: B - 3, ancho: 38 } };
  },

  juegos(c, W, H, I) {
    const B = H, suelo = B - 24, zonas = [];
    R(c, 0, 0, W, suelo, '#ece4f4');
    for (let x = 0; x < W; x += 10) trama(c, x, 0, 4, suelo, '#e0d4ee');
    R(c, 0, suelo - 2, W, 2, PAL.n);
    // estantería
    const ey = Math.max(6, suelo - 58);
    caja(c, 8, ey, 30, 2, '#9a6a44'); caja(c, 8, ey + 18, 30, 2, '#9a6a44');
    caja(c, 10, ey - 8, 6, 8, PAL.r); caja(c, 18, ey - 6, 8, 6, PAL.b); disco(c, 31, ey - 4, 3, PAL.y);
    caja(c, 11, ey + 10, 10, 8, PAL.g); caja(c, 24, ey + 12, 10, 6, PAL.v);
    // cometa en la pared
    triangulo(c, 92.5, ey + 7.5, 100.5, ey - 0.5, 108.5, ey + 7.5, PAL.P); triangulo(c, 92.5, ey + 7.5, 100.5, ey + 16, 108.5, ey + 7.5, PAL.p);
    linea(c, [[100.5, ey + 16], [99, ey + 20], [101.5, ey + 23], [100, ey + 27]], LN, 0.5);
    // suelo
    R(c, 0, suelo, W, B - suelo, PAL.m);
    for (let y = suelo + 5; y < B; y += 6) R(c, 0, y, W, 1, '#9a6a44');
    // baúl de juguetes y pelota
    caja(c, 92, suelo - 12, 26, 14, PAL.R); R(c, 92, suelo - 8, 26, 1, PAL.u); R(c, 104, suelo - 9, 3, 3, PAL.u);
    disco(c, 20, suelo + 6, 6, LN); disco(c, 20, suelo + 6, 5, PAL.r); R(c, 15, suelo + 5, 11, 2, PAL.w); R(c, 17, suelo + 3, 2, 1, '#fff');
    return { zonas, mascota: { x: 62, y: suelo + 16, ancho: 56 } };
  },
};
