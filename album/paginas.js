// Páginas del álbum, en orden. Cada página tiene un «tipo» y su propio diseño:
//   portada   { titulo, subtitulo }
//   fotos     { titulo, fotos: [{ archivo: 'fotos/01.jpg', pie, nota, fecha: '2026-06-14' }] }
//             1, 2 o 3 fotos (cambia la composición). Al tocar una foto se le da la vuelta y detrás sale «nota».
//   grande    { titulo, foto: { archivo, pie, nota, fecha }, texto }   (una foto grande con unas líneas)
//   cancion   { titulo, cancion, artista, nota, audio: 'canciones/x.mp3' o enlace: 'https://…' (Spotify, YouTube…) }
//   carta     { titulo, texto, firma }                (llega en un sobre cerrado con lacre)
//   entrada   { titulo, evento, lugar, fecha, nota }  (como una entrada de cine o concierto; se puede sellar)
//   rasca     { titulo, premio, pie }                 (rasca y gana)
//   sorpresa  { titulo, dentro: { …otra página… } }   (una caja de regalo que hay que abrir)
//   fin       { texto }
// Las fotos van en album/fotos/ y las canciones en album/canciones/. Mientras no estén, salen huecos de ejemplo.
window.PAGINAS = [
  { tipo: 'portada', titulo: 'Nuestro álbum', subtitulo: 'Recuerdos, canciones y alguna sorpresa' },
  { tipo: 'fotos', titulo: 'Donde empezó todo', fotos: [
    { archivo: '', pie: 'Aquí irá una foto', nota: 'Detrás de cada foto, lo que pasó ese día.' },
    { archivo: '', pie: 'Y aquí otra', nota: 'Toca otra vez para volver a verla.' },
  ] },
  { tipo: 'cancion', titulo: 'Nuestra canción', cancion: 'Título de la canción', artista: 'Artista', nota: 'La que suena en mi cabeza cuando pienso en ti.', enlace: '' },
  { tipo: 'sorpresa', titulo: 'Una sorpresa', dentro: { tipo: 'carta', titulo: 'Para ti', texto: 'Aquí irá una nota escondida, solo para cuando abras la caja.', firma: 'Con cariño' } },
  { tipo: 'grande', titulo: 'Un día bonito', foto: { archivo: '', pie: '', nota: 'Aquí irá el recuerdo de ese día.' }, texto: 'Aquí irá una foto grande y unas líneas sobre ese día.' },
  { tipo: 'rasca', titulo: 'Rasca y gana', premio: 'Un desayuno en la cama', pie: 'Canjeable cuando tú quieras.' },
  { tipo: 'entrada', titulo: 'Un plan que recordar', evento: 'Nombre del plan', lugar: 'Lugar', fecha: 'Fecha', nota: 'Admite 2' },
  { tipo: 'fotos', titulo: 'Pequeños momentos', fotos: [{ archivo: '' }, { archivo: '' }, { archivo: '' }] },
  { tipo: 'sorpresa', titulo: 'Otra sorpresa', dentro: { tipo: 'cancion', titulo: 'Escucha esto', cancion: 'Una canción sorpresa', artista: 'Artista', nota: 'Pónmela un día cualquiera.', enlace: '' } },
  { tipo: 'carta', titulo: 'Una carta', texto: 'Aquí irá una carta escrita a mano, con todo lo que nunca te digo.', firma: 'Con cariño' },
  { tipo: 'fin', texto: 'Continuará…' },
];
