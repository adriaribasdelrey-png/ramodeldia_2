/* Datos de «Tu mascota». Para una actualización: sube VERSION, añade una entrada en NOVEDADES
   y añade aquí cultivos, comidas, ropa o vecinos nuevos. Las partidas guardadas se conservan. */

const VERSION = '1.4.0';
const NOVEDADES = [
  { v: '1.4.0', titulo: 'Pareja y familia', puntos: [
    'Con 8 corazones de amistad y el colgante de corazón (Joyería), puedes declararte a un vecino.',
    'Si acepta, sois pareja: salid de cita (paseo, cena o patinaje) para que crezca el amor.',
    'Compra la casa grande (Mercado › Mejoras) para vivir juntos: tu pareja riega la granja cada mañana.',
    'Con mucho amor podéis tener una cría que mezcla rasgos de los dos.',
    'La cría crece en días reales: bebé, pequeña y adulta. Dale biberón y juega con ella.',
    'De adulta ayuda en la granja: recoge sola las cosechas que estén listas.',
  ] },
  { v: '1.3.0', titulo: 'El pueblo', puntos: [
    'Nueva sala: el Pueblo. Por la mañana y la tarde hay vecinos en la plaza; de noche duermen.',
    'Haz amigos: habla con ellos cada día, jugad juntos, cumple sus encargos y hazles regalos.',
    'Cada vecino tiene un regalo favorito, cosas que le gustan, algo que odia y su cumpleaños.',
    'Al subir la amistad (3, 6 y 9 corazones) te harán regalos. Los mejores amigos te dan su tesoro.',
    'Bazar (regalos baratos) y Joyería (objetos caros que cambian cada semana).',
    'Trueque: cambia tus cosechas por huevos, miel, setas y más. Con más amistad, mejor trato.',
    'Dos recetas nuevas con miel y setas.',
  ] },
  { v: '1.2.0', titulo: 'La cocina', puntos: [
    'Cocina recetas en el fogón y en el horno (Mercado › Mejoras) con lo que cultivas e ingredientes del colmado.',
    'Cada plato sale con 1, 2 o 3 estrellas según tu nivel de cocinera: con 3 estrellas vale el doble.',
    'Descubre recetas experimentando o cómpralas en Mercado › Recetas.',
    'Los platos se comen, se venden (en el mercado o en el puesto) o se guardan.',
    'Nueva economía: los juegos dan muy poco (1 corazón cada 10 puntos, máximo 10 al día).',
  ] },
  { v: '1.1.0', titulo: 'Gráficos nuevos', puntos: ['Pixel art con el doble de detalle y letra más fácil de leer.'] },
  { v: '1.0.0', titulo: '¡Bienvenida a la granja!', puntos: [
    'Cuida a tu mascota: hambre, sed, sueño y felicidad en tiempo real.',
    'Planta, cosecha y vende. Los precios del mercado cambian cada día.',
    'Encargos de los vecinos: acéptalos por la mañana y entrégalos antes de las 00:00.',
    'Pon a tu mascota a trabajar en la granja (se cansa más).',
    'Misiones diarias, regalo por entrar cada día y el minijuego «Lluvia de comida».',
  ] },
];

/* ---------- Niveles ---------- */
const NIVEL_MAX = 10;
const XP_NIVEL = [0, 0, 40, 100, 180, 290, 430, 600, 800, 1040, 1320]; // experiencia total para llegar a cada nivel
const PARCELAS_NIVEL = [0, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6];            // bancales que se pueden usar en cada nivel
const ENCARGOS_ACEPTABLES = (nv) => 1 + Math.floor(nv / 4);          // encargos aceptados a la vez: 1, 2 (nv 4) o 3 (nv 8)
const ENCARGOS_DIA = (nv) => 3 + (nv >= 5 ? 1 : 0) + (nv >= 8 ? 1 : 0);

/* ---------- Cultivos ---------- */
// semilla y precio en corazones · min = minutos que tarda · da = unidades por cosecha · come = qué sube si se lo come
const CULTIVOS = {
  zanahoria: { n: 'Zanahoria', nv: 1, semilla: 4, min: 20, da: 3, precio: 3, xp: 3, come: { hambre: 12 }, color: '#f08a3c' },
  fresa: { n: 'Fresa', nv: 2, semilla: 8, min: 60, da: 4, precio: 4, xp: 5, come: { hambre: 6, feliz: 4 }, color: '#e2474b' },
  maiz: { n: 'Maíz', nv: 3, semilla: 12, min: 120, da: 3, precio: 9, xp: 8, come: { hambre: 18 }, color: '#f6c544' },
  tomate: { n: 'Tomate', nv: 4, semilla: 15, min: 180, da: 4, precio: 8, xp: 10, come: { hambre: 8, sed: 6 }, color: '#e2474b' },
  calabaza: { n: 'Calabaza', nv: 5, semilla: 25, min: 360, da: 2, precio: 30, xp: 16, come: { hambre: 30 }, grande: true, color: '#f08a3c' },
  girasol: { n: 'Girasol', nv: 6, semilla: 20, min: 240, da: 2, precio: 24, xp: 14, color: '#f6c544' },
  arandanos: { n: 'Arándanos', nv: 7, semilla: 30, min: 300, da: 5, precio: 12, xp: 18, come: { hambre: 6, feliz: 6 }, color: '#7d68b0' },
  sandia: { n: 'Sandía', nv: 8, semilla: 45, min: 480, da: 1, precio: 90, xp: 26, come: { hambre: 25, sed: 25 }, grande: true, color: '#e2474b' },
  uva: { n: 'Uvas', nv: 9, semilla: 35, min: 360, da: 4, precio: 22, xp: 30, come: { hambre: 8, sed: 8, feliz: 4 }, color: '#7d68b0' },
  pascua: { n: 'Flor de Pascua', nv: 10, semilla: 60, min: 720, da: 1, precio: 160, xp: 40, grande: true, color: '#c8323c' },
};

/* ---------- Tienda ---------- */
const COMIDAS = {
  galleta: { n: 'Galleta', precio: 4, nv: 1, come: { hambre: 8, feliz: 3 } },
  pan: { n: 'Pan', precio: 7, nv: 1, come: { hambre: 22 } },
  leche: { n: 'Leche', precio: 6, nv: 1, come: { sed: 30, hambre: 5 } },
  sopa: { n: 'Sopa', precio: 14, nv: 2, come: { hambre: 40 } },
  zumo: { n: 'Zumo', precio: 10, nv: 2, come: { sed: 35, feliz: 5 } },
  chocolate: { n: 'Chocolate caliente', precio: 14, nv: 3, come: { sed: 30, feliz: 10 } },
  turron: { n: 'Turrón', precio: 20, nv: 4, come: { hambre: 25, feliz: 15 } },
};
const AGUA = { sed: 25, cubos: 3, recarga: 90 }; // el pozo: 3 cubos gratis, se rellena 1 cada 90 min
const ROPA = { gorro: 40, bufanda: 40, lazo: 30, astas: 60, flores: 50, gafas: 70 };
const MEJORAS = {
  regadera: { n: 'Regadera', precio: 60, nv: 2, ico: 'sed', txt: 'Riega tú los bancales: crecen un 25 % más rápido.' },
  cama: { n: 'Cama mullida', precio: 120, nv: 3, ico: 'sueno', txt: 'Al dormir recupera el sueño un 30 % más rápido.' },
  cesta: { n: 'Cesta grande', precio: 150, nv: 4, ico: 'granja', txt: 'Trabajando cosecha y vende un 25 % más rápido.' },
  cartel: { n: 'Cartel del puesto', precio: 200, nv: 6, ico: 'mercado', txt: 'El puesto cobra un 10 % más.' },
  casagrande: { n: 'Casa grande', precio: 600, nv: 4, ico: 'casa', txt: 'Para vivir con tu pareja y formar una familia.' },
  horno: { n: 'Horno', precio: 150, nv: 3, ico: 'pastel', txt: 'Para pasteles y tartas: las recetas de horno.' },
};

/* ---------- Cocina ---------- */
// Ingredientes del colmado (no se comen solos)
const INGREDIENTES = {
  harina: { n: 'Harina', precio: 3, nv: 1 },
  huevo: { n: 'Huevo', precio: 3, nv: 1 },
  azucar: { n: 'Azúcar', precio: 2, nv: 1 },
  mantequilla: { n: 'Mantequilla', precio: 4, nv: 2 },
  cacao: { n: 'Cacao', precio: 5, nv: 3 },
  miel: { n: 'Miel', precio: 6, nv: 1, tienda: false },   // solo por trueque o regalo
  setas: { n: 'Setas', precio: 5, nv: 1, tienda: false },
};
// ing = ingredientes · ut = fogón u horno · min = minutos · precio = valor con 1 estrella · libro = precio de la receta
const RECETAS = {
  tortitas: { n: 'Tortitas de zanahoria', ing: { zanahoria: 2, harina: 1, huevo: 1 }, ut: 'fogon', min: 15, precio: 20, come: { hambre: 35, feliz: 5 }, nv: 1, libro: 0 },
  batido: { n: 'Batido de fresa', ing: { fresa: 4, leche: 1 }, ut: 'fogon', min: 5, precio: 26, come: { sed: 40, feliz: 10 }, nv: 2, libro: 30 },
  chocolatenav: { n: 'Chocolate de Navidad', ing: { cacao: 1, leche: 1, azucar: 1 }, ut: 'fogon', min: 10, precio: 24, come: { sed: 35, feliz: 15 }, nv: 3, libro: 35 },
  palomitas: { n: 'Palomitas', ing: { maiz: 2, mantequilla: 1 }, ut: 'fogon', min: 10, precio: 30, come: { hambre: 20, feliz: 10 }, nv: 3, libro: 40 },
  pastel: { n: 'Pastel de zanahoria', ing: { zanahoria: 3, harina: 1, huevo: 1, azucar: 1 }, ut: 'horno', min: 60, precio: 34, come: { hambre: 40, feliz: 12 }, nv: 3, libro: 50 },
  crema: { n: 'Crema de calabaza', ing: { calabaza: 1, tomate: 2 }, ut: 'fogon', min: 40, precio: 72, come: { hambre: 60 }, nv: 5, libro: 60 },
  tarta: { n: 'Tarta de arándanos', ing: { arandanos: 4, harina: 1, azucar: 1, mantequilla: 1 }, ut: 'horno', min: 90, precio: 88, come: { hambre: 35, feliz: 20 }, nv: 7, libro: 90 },
  ensalada: { n: 'Ensalada de verano', ing: { tomate: 2, maiz: 1, sandia: 1 }, ut: 'fogon', min: 5, precio: 145, come: { hambre: 40, sed: 30 }, nv: 8, libro: 100 },
  tartamiel: { n: 'Tarta de miel', ing: { harina: 1, huevo: 1, miel: 1 }, ut: 'horno', min: 50, precio: 40, come: { hambre: 35, feliz: 15 }, nv: 2, libro: 0 },
  sopasetas: { n: 'Sopa de setas', ing: { setas: 2, leche: 1, mantequilla: 1 }, ut: 'fogon', min: 30, precio: 38, come: { hambre: 45, sed: 15 }, nv: 2, libro: 45 },
  mermelada: { n: 'Mermelada de uva', ing: { uva: 4, azucar: 2 }, ut: 'fogon', min: 60, precio: 120, come: { hambre: 10, feliz: 15 }, nv: 9, libro: 110 },
};
const UTENSILIOS = { fogon: 'Fogón', horno: 'Horno' };
const CALIDAD = { precio: [0, 1, 1.4, 2], come: [0, 1, 1.2, 1.4] };          // según estrellas (1, 2, 3)
const XP_COCINA = [0, 0, 15, 50];                                            // nivel de cocinera 1, 2 y 3
const PROB_ESTRELLAS = [null, [0.8, 0.2, 0], [0.4, 0.45, 0.15], [0.1, 0.5, 0.4]]; // por nivel de cocinera

/* ---------- Barras: cuánto bajan por minuto ---------- */
const BAJA = { hambre: 100 / (20 * 60), sed: 100 / (14 * 60), sueno: 100 / (18 * 60), feliz: 100 / (30 * 60) };
const DUERME_RECUPERA = 100 / (8 * 60);

/* ---------- Trabajo ---------- */
const TRABAJOS = {
  cosechar: { n: 'Cosechar', ico: 'granja', txt: 'Recoge lo que esté listo y vuelve a plantar lo mismo (paga la semilla).' },
  regar: { n: 'Regar', ico: 'sed', txt: 'Riega todos los bancales: crecen un 25 % más rápido.' },
  puesto: { n: 'Vender en el puesto', ico: 'mercado', txt: 'Vende lo que hayas dejado en el puesto, un 20 % más caro que en el mercado.' },
};
const TURNOS = [30, 60, 120, 240];
const CANSANCIO = { sueno: 3, hambre: 2, sed: 2 }; // multiplica lo que bajan mientras trabaja

/* ---------- Misiones y regalos ---------- */
const MISIONES = [
  { k: 'comer', n: 3, txt: 'Dale de comer 3 veces', premio: 12 },
  { k: 'beber', n: 2, txt: 'Dale de beber 2 veces', premio: 10 },
  { k: 'cosechar', n: 3, txt: 'Cosecha 3 veces', premio: 15 },
  { k: 'vender', n: 5, txt: 'Vende 5 cosas', premio: 15 },
  { k: 'mimos', n: 5, txt: 'Dale 5 mimos', premio: 10 },
  { k: 'jugar', n: 1, txt: 'Juega una partida', premio: 12 },
  { k: 'encargo', n: 1, txt: 'Entrega un encargo', premio: 20 },
  { k: 'trabajar', n: 1, txt: 'Ponla a trabajar en la granja', premio: 15 },
  { k: 'cocinar', n: 1, txt: 'Cocina un plato', premio: 15 },
  { k: 'hablar', n: 2, txt: 'Habla con 2 vecinos del pueblo', premio: 10 },
  { k: 'regalar', n: 1, txt: 'Haz un regalo a un vecino', premio: 12 },
];
const REGALO_RACHA = [10, 15, 20, 25, 30, 40, 60];
const TOPE_JUEGOS = 10;   // corazones máximos al día jugando
const PUNTOS_CORAZON = 10; // puntos de minijuego por cada corazón

/* ---------- Vecinos (encargos) ---------- */
const VECINOS = [
  { n: 'Pepa la Oveja', especie: 'oveja', color: '#f4b6c2', dibujo: 'liso', ojos: 'felices', complemento: 'lazo' },
  { n: 'Bruno el Caballo', especie: 'caballo', color: '#7a4e33', dibujo: 'liso', ojos: 'redondos', complemento: 'bufanda' },
  { n: 'Doña Cabra', especie: 'cabra', color: '#efe6d8', dibujo: 'liso', ojos: 'dormilones', complemento: 'gafas' },
  { n: 'Tomás el Tigre', especie: 'tigre', color: '#f28c28', dibujo: 'rayas', ojos: 'brillantes', complemento: 'gorro' },
  { n: 'Lola la Jirafa', especie: 'jirafa', color: '#f3c25b', dibujo: 'manchas', ojos: 'brillantes', complemento: 'flores' },
  { n: 'Rufo el Perro', especie: 'perro', color: '#3d3a40', dibujo: 'parche', ojos: 'redondos', complemento: 'ninguno' },
  { n: 'Mimi la Gata', especie: 'gato', color: '#c7b3e6', dibujo: 'rayas', ojos: 'guino', complemento: 'lazo' },
];
const FRASES = [
  '¿Me lo traes hoy? Es para la cena de Navidad.',
  'Mi abuela va a hacer una receta secreta.',
  'Lo necesito para una merienda con amigos.',
  '¡Me han dicho que tu granja es la mejor!',
  'Hoy tengo visita y quiero quedar bien.',
  'Voy a preparar una sorpresa. ¡No se lo digas a nadie!',
];


/* ===================== Pueblo (1.3) ===================== */
// Gustos de cada vecino, en el mismo orden que VECINOS.
// fav = regalo favorito · gusta = le gustan · odia = no le gusta · bienes = lo que ofrece en el trueque · cumple = mes-día · tesoro = regalo de mejor amigo
const GUSTOS = [
  { fav: 'batido', gusta: ['fresa', 'flores', 'galleta', 'postal'], odia: ['setas'], bienes: ['leche', 'huevo'], cumple: '12-20', tesoro: 'ovillo', vive: 'la casa rosa' },
  { fav: 'pastel', gusta: ['zanahoria', 'maiz', 'tortitas', 'vela'], odia: ['chocolate'], bienes: ['harina', 'huevo'], cumple: '01-08', tesoro: 'herradura', vive: 'el establo' },
  { fav: 'crema', gusta: ['calabaza', 'sopa', 'postal', 'setas'], odia: ['peluche'], bienes: ['leche', 'mantequilla'], cumple: '12-14', tesoro: 'libro', vive: 'la casa del monte' },
  { fav: 'palomitas', gusta: ['tomate', 'sandia', 'peluche', 'zumo'], odia: ['flores'], bienes: ['setas', 'miel'], cumple: '02-02', tesoro: 'trofeo', vive: 'la cabaña del bosque' },
  { fav: 'tarta', gusta: ['arandanos', 'girasol', 'flores', 'farolillo'], odia: ['maiz'], bienes: ['miel', 'cacao'], cumple: '12-28', tesoro: 'catalejo', vive: 'la torre' },
  { fav: 'sopasetas', gusta: ['pan', 'galleta', 'peluche', 'tortitas'], odia: ['uva'], bienes: ['setas', 'harina'], cumple: '01-15', tesoro: 'hueso', vive: 'la caseta azul' },
  { fav: 'chocolatenav', gusta: ['leche', 'turron', 'vela', 'bolanieve'], odia: ['zanahoria'], bienes: ['cacao', 'mantequilla'], cumple: '12-24', tesoro: 'cascabel', vive: 'el desván' },
];
// Puntos de amistad: 10 puntos = 1 corazón; máximo 100 (10 corazones)
const AMISTAD = { hablar: 3, jugar: 6, encargo: 10, fav: 20, gusta: 8, normal: 4, odia: -8, cumple: 2, olvido: 7, baja: 3 };
const RANGOS = [[0, 'Conocido'], [3, 'Amigo'], [6, 'Buen amigo'], [9, 'Mejor amigo']];
// Objetos para regalar. tienda: bazar (barato) o joyeria (caro, cambia cada semana)
const OBJETOS = {
  postal: { n: 'Postal', precio: 5, tienda: 'bazar' },
  flores: { n: 'Ramo de flores', precio: 8, tienda: 'bazar' },
  vela: { n: 'Vela de canela', precio: 12, tienda: 'bazar' },
  peluche: { n: 'Peluche', precio: 24, tienda: 'bazar' },
  farolillo: { n: 'Farolillo', precio: 160, tienda: 'joyeria' },
  bolanieve: { n: 'Bola de nieve', precio: 220, tienda: 'joyeria' },
  cajamusica: { n: 'Caja de música', precio: 280, tienda: 'joyeria' },
  reloj: { n: 'Reloj de bolsillo', precio: 340, tienda: 'joyeria' },
  colgante: { n: 'Colgante de corazón', precio: 450, tienda: 'joyeria', txt: 'Para declararte a tu pareja (llega en la próxima actualización).' },
};
// Tesoros: no se compran; te los da un vecino al llegar a 9 corazones (colección)
const TESOROS = {
  ovillo: 'Ovillo dorado', herradura: 'Herradura de la suerte', libro: 'Libro de cuentos', trofeo: 'Trofeo de carreras',
  catalejo: 'Catalejo de estrellas', hueso: 'Hueso de chocolate', cascabel: 'Cascabel de plata',
};
const JOYERIA_SEMANA = 3; // objetos de joyería a la vez (además del colgante)


/* ===================== Pareja y familia (1.4) ===================== */
const PAREJA = {
  corazones: 8,          // amistad mínima para declararse (y hace falta el colgante)
  amorVivir: 50,         // amor para vivir juntos (y la casa grande)
  amorCria: 70,          // amor para tener una cría
  diasCria: 2,           // días viviendo juntos antes de poder tener una cría
  olvido: 3, baja: 4,    // si pasan más de 3 días sin cita, el amor baja 4 al día
};
const CITAS = {
  paseo: { n: 'Paseo por la nieve', precio: 0, amor: 8, efecto: { feliz: 10, sueno: -5 } },
  patinaje: { n: 'Patinaje sobre hielo', precio: 20, amor: 12, efecto: { feliz: 20, sueno: -12 } },
  cena: { n: 'Cena a la luz de las velas', precio: 30, amor: 15, efecto: { feliz: 15, hambre: 30 } },
};
// La cría: etapas por días de vida (desde, nombre, tamaño en la casa)
const CRIA = {
  etapas: [[0, 'Bebé', 28], [3, 'Pequeña', 38], [7, 'Adulta', 48]],
  baja: { hambre: 100 / (16 * 60), feliz: 100 / (24 * 60) },
  biberon: 35,   // hambre que sube un biberón (gasta 1 leche)
  jugar: 25,     // felicidad al jugar con ella
  nombres: ['Copito', 'Bolita', 'Canela', 'Piñón', 'Nube', 'Chispa', 'Galleta', 'Trufa'],
};
