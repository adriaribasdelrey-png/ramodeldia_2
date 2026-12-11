/* Dibujo de la mascota (SVG): lo usan la personalización y el juego de cuidarla. */
/* ================= Datos ================= */
const INK = '#2a1a14';
const ESPECIES = {
  gato:    { n: 'Gato',    color: '#a7adb6', dibujo: 'rayas',   voz: '¡Miau!' },
  perro:   { n: 'Perro',   color: '#c98b55', dibujo: 'parche',  voz: '¡Guau!' },
  tigre:   { n: 'Tigre',   color: '#f28c28', dibujo: 'rayas',   voz: '¡Grrr!' },
  cabra:   { n: 'Cabra',   color: '#efe6d8', dibujo: 'liso',    voz: '¡Meee!' },
  caballo: { n: 'Caballo', color: '#9a6342', dibujo: 'liso',    voz: '¡Hiii!' },
  jirafa:  { n: 'Jirafa',  color: '#f3c25b', dibujo: 'manchas', voz: '¡Hmm!' },
  oveja:   { n: 'Oveja',   color: '#fbf7f0', dibujo: 'liso',    voz: '¡Beee!' },
};
const COLORES = ['#f28c28', '#f3c25b', '#c98b55', '#7a4e33', '#a7adb6', '#3d3a40', '#fbf7f0',
                 '#f4b6c2', '#c7b3e6', '#9cc9ea', '#a8dcc0', '#e8574e', '#efe6d8'];
const DIBUJOS = { liso: 'Liso', manchas: 'Manchas', rayas: 'Rayas', parche: 'Parche' };
const OJOS = { brillantes: 'Brillantes', redondos: 'Redondos', felices: 'Felices', dormilones: 'Dormilones', guino: 'Guiño' };
const COMPLEMENTOS = { ninguno: 'Nada', gorro: 'Gorro', bufanda: 'Bufanda', lazo: 'Lazo', astas: 'Astas', flores: 'Flores', gafas: 'Gafas' };

/* ================= Colores ================= */
const aRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const aHex = (a) => '#' + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mezcla = (a, b, t) => { const A = aRGB(a), B = aRGB(b); return aHex(A.map((v, i) => v + (B[i] - v) * t)); };
const luz = (c) => { const [r, g, b] = aRGB(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
// Refleja un trazado de izquierda a derecha (el centro es x = 120).
const espejo = (d) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (m, x, y) => (240 - x) + ',' + y);

/* ================= Dibujo de la mascota (SVG) ================= */
function svgMascota(c, id, vb) {
  const E = c.especie, col = c.color;
  const oscuro = luz(col) < 0.33;
  const claro = mezcla(col, '#fffaf0', oscuro ? 0.35 : 0.6);
  const mancha = oscuro ? mezcla(col, '#ffffff', 0.3) : mezcla(col, INK, 0.42);
  const linea = mezcla(col, INK, oscuro ? 0.45 : 0.62);
  const sw = `stroke="${linea}" stroke-width="3" stroke-linejoin="round"`;
  const cara = E === 'oveja' ? (luz(col) > 0.5 ? mezcla(col, '#7d5a45', 0.35) : mezcla(col, '#fffaf0', 0.3)) : col;
  const casco = mezcla(col, INK, 0.55);
  const pata = E === 'oveja' ? cara : (E === 'caballo' || E === 'cabra' || E === 'jirafa') ? col : col;
  const tubo = (d, w, color) => `<path d="${d}" fill="none" stroke="${linea}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dos = (f) => f(false) + f(true);
  const dy = E === 'jirafa' ? -22 : 0;
  let s = `<svg viewBox="${vb || '0 -12 240 268'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`;
  s += `<defs><clipPath id="${id}h">${E === 'oveja' ? '<ellipse cx="120" cy="106" rx="40" ry="44"/>' : '<circle cx="120" cy="100" r="58"/>'}</clipPath>`;
  s += `<clipPath id="${id}b"><ellipse cx="120" cy="192" rx="50" ry="42"/></clipPath></defs>`;
  s += `<ellipse cx="120" cy="248" rx="62" ry="8" fill="rgba(58,42,36,.15)"/>`;
  s += '<g class="m-todo">';

  /* Cola */
  let cola = '';
  if (E === 'gato') cola = tubo('M162,212 C196,214 206,176 190,158', 8, col);
  else if (E === 'tigre') cola = tubo('M162,212 C200,216 212,168 192,150', 9, col) + `<circle cx="192" cy="150" r="5" fill="${mancha}"/>`;
  else if (E === 'perro') cola = tubo('M164,198 Q190,190 188,164', 9, col);
  else if (E === 'cabra') cola = `<ellipse cx="174" cy="176" rx="9" ry="7" fill="${claro}" ${sw}/>`;
  else if (E === 'caballo') cola = tubo('M164,196 C194,198 200,226 190,244', 12, mancha);
  else if (E === 'jirafa') cola = tubo('M166,200 Q188,212 186,234', 4, col) + `<ellipse cx="186" cy="240" rx="6" ry="9" fill="${mancha}" ${sw}/>`;
  else if (E === 'oveja') cola = `<circle cx="174" cy="204" r="11" fill="${col}" ${sw}/>`;
  s += `<g class="m-cola" style="transform-origin:160px 206px">${cola}</g>`;

  /* Cuello de la jirafa */
  if (E === 'jirafa') {
    s += `<rect x="101" y="88" width="38" height="84" rx="17" fill="${col}" ${sw}/>`;
    if (c.dibujo !== 'liso') s += `<circle cx="112" cy="114" r="6" fill="${mancha}"/><circle cx="129" cy="134" r="7" fill="${mancha}"/><circle cx="112" cy="152" r="5" fill="${mancha}"/>`;
  }

  /* Cuerpo */
  if (E === 'oveja') {
    for (let a = 0; a < 360; a += 30) {
      const r = a * Math.PI / 180;
      s += `<circle cx="${(120 + 47 * Math.cos(r)).toFixed(1)}" cy="${(192 + 36 * Math.sin(r)).toFixed(1)}" r="16" fill="${col}" ${sw}/>`;
    }
    s += `<ellipse cx="120" cy="192" rx="50" ry="40" fill="${col}"/>`;
  } else {
    s += `<ellipse cx="120" cy="192" rx="50" ry="42" fill="${col}" ${sw}/>`;
  }
  s += `<g clip-path="url(#${id}b)" fill="${mancha}">${patronCuerpo(c.dibujo)}</g>`;
  if (E !== 'oveja') s += `<ellipse cx="120" cy="203" rx="30" ry="25" fill="${claro}"/>`;
  // Brazos y patas
  s += dos((d) => {
    const x = d ? 162 : 78, g = d ? -22 : 22;
    return `<ellipse cx="${x}" cy="196" rx="11" ry="17" transform="rotate(${g} ${x} 196)" fill="${pata}" ${sw}/>`;
  });
  s += dos((d) => {
    const x = d ? 142 : 98;
    let p = `<ellipse cx="${x}" cy="234" rx="17" ry="10" fill="${pata}" ${sw}/>`;
    if (E === 'caballo' || E === 'cabra' || E === 'jirafa') p += `<path d="M${x - 15},236 Q${x},246 ${x + 15},236 Q${x + 14},243 ${x},244 Q${x - 14},243 ${x - 15},236 Z" fill="${casco}"/>`;
    return p;
  });

  /* Bufanda (va entre el cuerpo y la cabeza) */
  if (c.complemento === 'bufanda') {
    const x = E === 'jirafa' ? 92 : 72, w = E === 'jirafa' ? 56 : 96;
    s += `<rect x="${x}" y="148" width="${w}" height="21" rx="10.5" fill="#c8323c" stroke="#7d1b22" stroke-width="2.5"/>`;
    s += `<path d="M${x + w * 0.25},150 v17 M${x + w * 0.75},150 v17" stroke="#fffaf0" stroke-width="5"/>`;
    s += `<rect x="${x + w - 36}" y="160" width="19" height="38" rx="6" fill="#c8323c" stroke="#7d1b22" stroke-width="2.5" transform="rotate(-8 ${x + w - 26} 160)"/>`;
    s += `<path d="M${x + w - 33},176 h13 M${x + w - 32},186 h13" stroke="#fffaf0" stroke-width="4" transform="rotate(-8 ${x + w - 26} 160)"/>`;
  }

  /* ---------- Cabeza ---------- */
  s += `<g class="m-cabeza" transform="translate(0,${dy})">`;
  // Lo que va detrás de la cabeza
  if (E === 'gato') {
    s += dos((d) => { const f = d ? espejo : (x) => x; return `<path d="${f('M72,70 L74,22 L108,48 Z')}" fill="${col}" ${sw}/><path d="${f('M80,60 L81,36 L98,49 Z')}" fill="#f4b6c2"/>`; });
  } else if (E === 'tigre') {
    s += dos((d) => { const x = d ? 166 : 74; return `<circle cx="${x}" cy="54" r="17" fill="${col}" ${sw}/><circle cx="${x}" cy="56" r="9" fill="${mancha}"/>`; });
  } else if (E === 'cabra') {
    s += dos((d) => { const f = d ? espejo : (x) => x; return tubo(f('M102,50 C98,26 82,16 68,24'), 10, '#e3d3b0'); });
    s += dos((d) => { const x = d ? 182 : 58, g = d ? -18 : 18; return `<ellipse cx="${x}" cy="94" rx="22" ry="9" transform="rotate(${g} ${x} 94)" fill="${col}" ${sw}/>`; });
  } else if (E === 'caballo') {
    s += dos((d) => { const x = d ? 150 : 90, g = d ? 18 : -18; return `<ellipse cx="${x}" cy="50" rx="10" ry="21" transform="rotate(${g} ${x} 50)" fill="${col}" ${sw}/><ellipse cx="${x}" cy="53" rx="4.5" ry="12" transform="rotate(${g} ${x} 53)" fill="${claro}"/>`; });
  } else if (E === 'jirafa') {
    s += dos((d) => { const f = d ? espejo : (x) => x, k = d ? 142 : 98; return tubo(f('M106,50 L98,20'), 7, col) + `<circle cx="${k}" cy="17" r="7" fill="${mancha}" ${sw}/>`; });
    s += dos((d) => { const x = d ? 180 : 60, g = d ? -20 : 20; return `<ellipse cx="${x}" cy="86" rx="18" ry="8" transform="rotate(${g} ${x} 86)" fill="${col}" ${sw}/>`; });
  } else if (E === 'oveja') {
    s += dos((d) => { const x = d ? 186 : 54, g = d ? -15 : 15; return `<ellipse cx="${x}" cy="100" rx="19" ry="9" transform="rotate(${g} ${x} 100)" fill="${cara}" ${sw}/>`; });
    for (let a = 0; a < 360; a += 30) {
      const r = a * Math.PI / 180;
      s += `<circle cx="${(120 + 50 * Math.cos(r)).toFixed(1)}" cy="${(100 + 48 * Math.sin(r)).toFixed(1)}" r="17" fill="${col}" ${sw}/>`;
    }
    s += `<circle cx="120" cy="100" r="54" fill="${col}"/>`;
  }
  // La cabeza
  if (E === 'oveja') s += `<ellipse cx="120" cy="106" rx="40" ry="44" fill="${cara}" ${sw}/>`;
  else s += `<circle cx="120" cy="100" r="58" fill="${col}" ${sw}/>`;
  s += `<g clip-path="url(#${id}h)" fill="${E === 'oveja' ? mezcla(cara, INK, 0.35) : mancha}">${patronCabeza(c.dibujo)}</g>`;
  // Hocico
  if (E === 'caballo') s += `<ellipse cx="120" cy="126" rx="31" ry="23" fill="${claro}"/>`;
  else if (E !== 'oveja') s += `<ellipse cx="120" cy="121" rx="22" ry="15" fill="${claro}"/>`;
  // Mofletes
  s += `<ellipse cx="88" cy="120" rx="9" ry="6" fill="#f08a9a" opacity=".5"/><ellipse cx="152" cy="120" rx="9" ry="6" fill="#f08a9a" opacity=".5"/>`;
  // Ojos
  s += `<g class="m-ojos">${ojo(98, 94, c.ojos === 'guino' ? 'redondos' : c.ojos, oscuro)}${ojo(142, 94, c.ojos === 'guino' ? 'felices' : c.ojos, oscuro)}</g>`;
  // Nariz y boca
  const boca = (d) => `<path d="${d}" fill="none" stroke="${linea}" stroke-width="2.6" stroke-linecap="round"/>`;
  if (E === 'gato' || E === 'tigre') {
    s += `<path d="M113,111 Q120,108 127,111 Q122,119 120,119 Q118,119 113,111 Z" fill="#e88a9a"/>`;
    s += boca('M111,121 Q115.5,127 120,121 Q124.5,127 129,121 M120,119 V121');
    s += dos((d) => { const f = d ? espejo : (x) => x; return `<path d="${f('M100,118 L74,113 M100,123 L76,128')}" stroke="${linea}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`; });
  } else if (E === 'perro') {
    s += `<ellipse cx="120" cy="113" rx="9" ry="6" fill="${INK}"/><ellipse cx="117" cy="111" rx="3" ry="1.6" fill="#fff" opacity=".7"/>`;
    s += `<ellipse cx="120" cy="129" rx="5.5" ry="5" fill="#ec7d8e"/>` + boca('M110,122 Q115,128 120,123 Q125,128 130,122 M120,119 V123');
  } else if (E === 'caballo') {
    s += `<ellipse cx="109" cy="126" rx="4" ry="3" fill="${linea}"/><ellipse cx="131" cy="126" rx="4" ry="3" fill="${linea}"/>` + boca('M110,138 Q120,144 130,138');
  } else if (E === 'oveja') {
    s += `<path d="M114,116 Q120,113 126,116 Q122,122 120,122 Q118,122 114,116 Z" fill="${mezcla(cara, INK, 0.55)}"/>` + boca('M112,126 Q116,130 120,126 Q124,130 128,126 M120,122 V126');
  } else {
    s += `<ellipse cx="114" cy="117" rx="2.6" ry="2" fill="${linea}"/><ellipse cx="126" cy="117" rx="2.6" ry="2" fill="${linea}"/>` + boca('M112,126 Q120,132 128,126');
  }
  // Lo que va delante de la cara
  if (E === 'perro') {
    const oreja = oscuro ? mezcla(col, '#ffffff', 0.15) : mezcla(col, INK, 0.25);
    s += dos((d) => { const x = d ? 174 : 66, g = d ? -14 : 14; return `<ellipse cx="${x}" cy="102" rx="16" ry="31" transform="rotate(${g} ${x} 102)" fill="${oreja}" ${sw}/>`; });
  } else if (E === 'cabra') {
    s += `<path d="M110,150 Q120,182 130,150 Z" fill="${claro}" ${sw}/>`;
  } else if (E === 'caballo') {
    s += `<circle cx="106" cy="48" r="12" fill="${mancha}" ${sw}/><circle cx="134" cy="48" r="12" fill="${mancha}" ${sw}/><circle cx="120" cy="44" r="14" fill="${mancha}" ${sw}/><circle cx="114" cy="56" r="9" fill="${mancha}"/><circle cx="126" cy="56" r="9" fill="${mancha}"/>`;
  } else if (E === 'oveja') {
    s += `<circle cx="104" cy="62" r="14" fill="${col}" ${sw}/><circle cx="136" cy="62" r="14" fill="${col}" ${sw}/><circle cx="120" cy="56" r="16" fill="${col}" ${sw}/><circle cx="112" cy="66" r="10" fill="${col}"/><circle cx="128" cy="66" r="10" fill="${col}"/>`;
  }
  s += complemento(c.complemento, E);
  s += '</g></g></svg>';
  return s;
}

function patronCabeza(p) {
  if (p === 'manchas') return '<circle cx="80" cy="74" r="13"/><circle cx="152" cy="64" r="10"/><circle cx="163" cy="108" r="11"/><circle cx="100" cy="50" r="7"/><circle cx="72" cy="116" r="8"/>';
  if (p === 'rayas') {
    const lado = 'M58,84 L88,93 L58,102 Z M60,110 L86,114 L62,124 Z';
    return `<path d="M104,40 L114,40 L109,64 Z M116,38 L126,38 L121,70 Z M128,40 L138,40 L133,64 Z ${lado} ${espejo(lado)}"/>`;
  }
  if (p === 'parche') return '<ellipse cx="143" cy="92" rx="20" ry="18"/>';
  return '';
}
function patronCuerpo(p) {
  if (p === 'manchas') return '<circle cx="92" cy="176" r="11"/><circle cx="150" cy="198" r="13"/><circle cx="134" cy="164" r="7"/><circle cx="102" cy="218" r="8"/><circle cx="158" cy="224" r="6"/>';
  if (p === 'rayas') {
    const lado = 'M66,174 L96,181 L66,190 Z M68,202 L94,206 L70,218 Z';
    return `<path d="M108,150 L132,150 L120,166 Z ${lado} ${espejo(lado)}"/>`;
  }
  if (p === 'parche') return '<ellipse cx="150" cy="180" rx="18" ry="15"/>';
  return '';
}

function ojo(x, y, tipo, oscuro) {
  const blanco = oscuro ? `<circle cx="${x}" cy="${y}" r="${tipo === 'brillantes' ? 14 : 11}" fill="#fffaf0"/>` : '';
  const trazo = oscuro ? '#fff6ea' : INK;
  if (tipo === 'redondos') return `${blanco}<circle cx="${x}" cy="${y}" r="8" fill="${INK}"/><circle cx="${x - 2.5}" cy="${y - 3}" r="2.8" fill="#fff"/>`;
  if (tipo === 'brillantes') return `${blanco}<ellipse cx="${x}" cy="${y}" rx="9.5" ry="12" fill="${INK}"/><ellipse cx="${x}" cy="${y + 4}" rx="6.5" ry="5.5" fill="#6b5a9c" opacity=".85"/><circle cx="${x - 3}" cy="${y - 5}" r="3.6" fill="#fff"/><circle cx="${x + 3.2}" cy="${y + 4}" r="1.7" fill="#fff"/>`;
  if (tipo === 'felices') return `<path d="M${x - 8},${y + 3} Q${x},${y - 8} ${x + 8},${y + 3}" fill="none" stroke="${trazo}" stroke-width="3.6" stroke-linecap="round"/>`;
  if (tipo === 'dormilones') return `<path d="M${x - 9},${y} A9,9 0 0 0 ${x + 9},${y} Z" fill="${oscuro ? '#fff6ea' : INK}"/><path d="M${x - 10},${y} H${x + 10}" stroke="${trazo}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${x - 3}" cy="${y + 3}" r="1.8" fill="${oscuro ? INK : '#fff'}"/>`;
  if (tipo === 'cerrados') return `<path d="M${x - 9},${y} Q${x},${y + 7} ${x + 9},${y}" fill="none" stroke="${trazo}" stroke-width="4" stroke-linecap="round"/>`;
  return '';
}

function corazon(x, y, t) {
  return `M${x},${y + t * 0.9} C${x - t * 1.45},${y + t * 0.05} ${x - t * 0.95},${y - t * 0.95} ${x},${y - t * 0.35} C${x + t * 0.95},${y - t * 0.95} ${x + t * 1.45},${y + t * 0.05} ${x},${y + t * 0.9} Z`;
}

function complemento(k, E) {
  const tubo = (d, w, color, borde) => `<path d="${d}" fill="none" stroke="${borde}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (k === 'gorro') {
    return `<path d="M70,68 Q90,14 146,14 Q184,16 192,44 Q172,32 158,42 Q166,54 170,66 Z" fill="#c8323c" stroke="#7d1b22" stroke-width="2.5" stroke-linejoin="round"/>`
      + tubo('M66,72 Q120,30 174,72', 13, '#fffaf0', '#cdbfae') + `<circle cx="193" cy="46" r="10" fill="#fffaf0" stroke="#cdbfae" stroke-width="2.5"/>`;
  }
  if (k === 'lazo') {
    return `<path d="M154,52 L134,38 L136,64 Z M154,52 L174,38 L172,64 Z" fill="#e2557a" stroke="#9b1f3d" stroke-width="2.5" stroke-linejoin="round"/><circle cx="154" cy="52" r="6.5" fill="#f37c9a" stroke="#9b1f3d" stroke-width="2.5"/>`;
  }
  if (k === 'astas') {
    const a = 'M102,48 C98,32 92,22 82,12 M92,28 C84,28 76,24 70,18 M86,18 C88,12 90,8 94,2';
    return tubo(a, 6, '#9a6a44', '#5b3a24') + tubo(espejo(a), 6, '#9a6a44', '#5b3a24');
  }
  if (k === 'flores') {
    const cols = ['#f4b6c2', '#fffaf0', '#c7b3e6'];
    let s = '';
    for (let i = 0; i < 7; i++) {
      const a = (205 + i * 21.7) * Math.PI / 180, x = 120 + 55 * Math.cos(a), y = 100 + 55 * Math.sin(a);
      s += `<ellipse cx="${(x + 7 * Math.cos(a + 1.2)).toFixed(1)}" cy="${(y + 7 * Math.sin(a + 1.2)).toFixed(1)}" rx="6" ry="3" fill="#7fb07a" transform="rotate(${(a * 180 / Math.PI + 60).toFixed(0)} ${(x + 7 * Math.cos(a + 1.2)).toFixed(1)} ${(y + 7 * Math.sin(a + 1.2)).toFixed(1)})"/>`;
      for (let p = 0; p < 5; p++) {
        const b = p * 1.2566 + i;
        s += `<circle cx="${(x + 5.5 * Math.cos(b)).toFixed(1)}" cy="${(y + 5.5 * Math.sin(b)).toFixed(1)}" r="5" fill="${cols[i % 3]}" stroke="#b97f8c" stroke-width="1"/>`;
      }
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#f6c544"/>`;
    }
    return s;
  }
  if (k === 'gafas') {
    return `<path d="M64,88 L84,92 M176,88 L156,92 M111,91 Q120,85 129,91" fill="none" stroke="#9b1f3d" stroke-width="2.5" stroke-linecap="round"/>`
      + `<path d="${corazon(98, 96, 15)} ${corazon(142, 96, 15)}" fill="#e2557a" fill-opacity=".78" stroke="#9b1f3d" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<path d="M90,88 Q93,84 97,86 M134,88 Q137,84 141,86" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".8"/>`;
  }
  return '';
}

