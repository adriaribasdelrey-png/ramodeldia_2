// Ramos que ya existen, en orden de fecha. Cada uno está en dias/<fecha>.html.
// fondo y colores [pétalo, centro, hoja] sirven para dibujar su miniatura en la galería «Ramos».
// Lo actualiza la tarea programada «Ramo del día» cada vez que prepara uno nuevo.
window.RAMOS = [
  { fecha: "2026-11-24", estilo: "Pixel art", fondo: "#0d0206", colores: ["#bc3848", "#f0cbbd", "#8f7150"] },
  { fecha: "2026-11-25", estilo: "Ilustración de tinta", fondo: "#f3ead8", colores: ["#c0603e", "#d9a441", "#8a9a7b"] },
  { fecha: "2026-11-26", estilo: "Realista", fondo: "#10182b", colores: ["#e8796b", "#fbe3d3", "#5c6b3a"] },
  { fecha: "2026-11-27", estilo: "Tipográfico", fondo: "#f5f1ea", colores: ["#2547c9", "#f2d230", "#141414"] },
  { fecha: "2026-11-28", estilo: "Acuarela", fondo: "#fbfaf7", colores: ["#a79bd0", "#e7b7c8", "#a8d5b9"] },
  { fecha: "2026-11-29", estilo: "Papel recortado", fondo: "#0f4c5c", colores: ["#f07c2c", "#ffc93c", "#1d8a5a"] },
  { fecha: "2026-11-30", estilo: "Línea fina", fondo: "#0b2a22", colores: ["#d4af37", "#c9ccd1", "#c9ccd1"] },
  { fecha: "2026-12-01", estilo: "Risografía", fondo: "#f4f0e6", colores: ["#ff48b0", "#ffe800", "#0078bf"] },
  { fecha: "2026-12-02", estilo: "Ilustración de tinta", fondo: "#eeeae0", colores: ["#b8324b", "#e3a857", "#2f6b5e"] },
  { fecha: "2026-12-03", estilo: "Realista", fondo: "#1c1714", colores: ["#8e1b2e", "#f3e6d0", "#6d8b80"] },
  { fecha: "2026-12-04", estilo: "Cómic", fondo: "#fff3d6", colores: ["#e8363d", "#ffcf2e", "#3fae5a"] },
  { fecha: "2026-12-05", estilo: "Acuarela", fondo: "#fdf8f1", colores: ["#f4a97f", "#f2cf7e", "#9cb59a"] },
  { fecha: "2026-12-06", estilo: "Papel recortado", fondo: "#3b2340", colores: ["#ff7a5c", "#e8b33a", "#4f7a5a"] },
  { fecha: "2026-12-07", estilo: "Línea fina", fondo: "#efe6d8", colores: ["#c8553d", "#e8a5a0", "#7d9a7e"] },
  { fecha: "2026-12-08", estilo: "Risografía", fondo: "#f6f1e7", colores: ["#ff7477", "#ffb511", "#00838a"] },
  { fecha: "2026-12-09", estilo: "Ilustración de tinta", fondo: "#f5ede6", colores: ["#7d3c6b", "#e8b4c0", "#6f8f94"] },
  { fecha: "2026-12-10", estilo: "Realista", fondo: "#18202e", colores: ["#f2a07b", "#fbf1e6", "#7f9c96"] },
  { fecha: "2026-12-11", estilo: "Tipográfico", fondo: "#f7f3ec", colores: ["#ec5f7e", "#f4cf62", "#4f8a68"] },
  { fecha: "2026-12-12", estilo: "Acuarela", fondo: "#fbf9f6", colores: ["#d04e73", "#5e3a6e", "#5f8f7b"] },
  { fecha: "2026-12-13", estilo: "Vidriera", fondo: "#15121f", colores: ["#c8243c", "#2456b8", "#f0a422"] },
  { fecha: "2026-12-14", estilo: "Línea fina", fondo: "#161a36", colores: ["#f29bb2", "#9fd3e6", "#8fc4a2"] },
  { fecha: "2026-12-15", estilo: "Risografía", fondo: "#f3eee2", colores: ["#f15060", "#3255a4", "#ffd23f"] },
  { fecha: "2026-12-16", estilo: "Pixel art", fondo: "#2b2350", colores: ["#e0287a", "#ff8a2a", "#4f8a3a"] },
  { fecha: "2026-12-17", estilo: "Realista", fondo: "#13201a", colores: ["#d9576b", "#f5c26b", "#9bb08a"] },
  { fecha: "2026-12-18", estilo: "Bola de nieve", fondo: "#2a1610", colores: ["#c21f32", "#f8f3ea", "#2f5e3e"] },
  { fecha: "2026-12-19", estilo: "Acuarela", fondo: "#fbf7ef", colores: ["#c7343c", "#f1d79c", "#6e9c7c"] },
  { fecha: "2026-12-20", estilo: "Papel recortado", fondo: "#d7e3e8", colores: ["#c8323f", "#e0a43a", "#2f5d50"] },
  { fecha: "2026-12-21", estilo: "Línea fina", fondo: "#0d241c", colores: ["#ff6f6f", "#f2cf73", "#9fd4a8"] },
  { fecha: "2026-12-22", estilo: "Risografía", fondo: "#f4efe3", colores: ["#e63a3f", "#ffc23a", "#1f7a52"] },
  { fecha: "2026-12-23", estilo: "Ilustración de tinta", fondo: "#f6f1e6", colores: ["#3f6e9c", "#f2c46d", "#7a9a5b"] },
  { fecha: "2026-12-24", estilo: "Nochebuena", fondo: "#2a1610", colores: ["#f6ecda", "#d22a2a", "#2f5e3e"] },
  { fecha: "2026-12-25", estilo: "Realista", fondo: "#1c0f14", colores: ["#b8142c", "#e9b949", "#6f9a74"] },
  { fecha: "2026-12-26", estilo: "Tipográfico", fondo: "#f5efe4", colores: ["#d9643a", "#e3a93b", "#6f9a7f"] }
];
window.DIAS = window.RAMOS.map((r) => r.fecha);
