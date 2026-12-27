// Pinta o cenário da fase 5-3: o metrô de baixo da cidade: um túnel de canos com um ventilador gigante e, em cima, a última estação.
//   node arte/fase5-3.mjs            grava as camadas em src/main/resources/cenario/5-3
//   node arte/fase5-3.mjs previa.png grava também uma prévia

import { alvenaria, cabo, clamp, degrau, folhaDeQuadros, H, hex, iluminar, mapa, mix, noise2, pisos, rampa, rand, rgba, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { filete } from "./encanto.mjs";
import { fumaca, soltas } from "./gelo.mjs";
import { AMBAR, cano, chapa, CIANO, letreiro, LIMA, luminoso, MAGENTA, METAL } from "./neon.mjs";

const BREU = rampa("#050a0e", "#0a151a", "#12232a", "#1c353c", "#2a4c52", "#40696c", "#66948f", "#a0c8b8"), FERRUGEM = rampa("#1a0c0a", "#34180f", "#5a2c18", "#864624", "#b46a34", "#dc9a58", "#f8d098");
const AZULEJO = rampa("#0a1c26", "#123240", "#1c4c5c", "#2c6c7a", "#489498", "#7cc0b8", "#c0e8d8");

// ------------------------------------------------------------ 1. a parede do túnel e a luz que vem de trás do ventilador
const CX = 240, CY = 172, RAIO = 92, ceu = new Tela(W, H); alvenaria(ceu, [0, 0, W, H], () => true, { semente: 50501, pedra: BREU, base: 0.3, alto: [9, 12], largo: [19, 27], luz: (x, y) => 0.24 * Math.exp(-(((Math.hypot(x - CX, y - CY) - RAIO) / 70) ** 2)) - 0.1 * smooth(240, H, y) });
for (let y = CY - RAIO - 13; y <= CY + RAIO + 13; y++) for (let x = CX - RAIO - 13; x <= CX + RAIO + 13; x++) { const d = Math.hypot(x - CX, y - CY), a = Math.atan2(y - CY, x - CX); if (d > RAIO + 12.4) continue; ceu.px(x, y, d > RAIO ? (d > RAIO + 11 || d < RAIO + 1.4 ? BREU[0] : tom(METAL, clamp(0.56 - 0.24 * Math.cos(a + 2.4) - ((a + 7) * 14 % 1 < 0.12 ? 0.3 : 0), 0, 0.999))) : tom(LIMA, degrau(clamp(0.72 - 0.62 * (d / RAIO) + 0.08 * noise2(x / 14, y / 14, 50502), 0, 0.8), 16, x, y))); }

// ------------------------------------------------------------ 2. atrás: os canos, as válvulas e o lodo que escorre
const fundo = new Tela(W, H), blocos = new Tela(W, H), cheio = mapa("5-3/1"), L = luminoso();
cano(fundo, [[74, -10, 10], [74, 96, 10], [104, 128, 10], [104, 370, 10]], { r: FERRUGEM, semente: 50511, claro: 0.44 }); cano(fundo, [[404, -10, 8], [404, 150, 8], [380, 176, 8], [380, 370, 8]], { r: BREU, semente: 50512, claro: 0.56 }); cano(fundo, [[424, -10, 5], [424, 370, 5]], { r: FERRUGEM, semente: 50513, claro: 0.4, junta: 60 }); cano(fundo, [[40, 318, 12], [440, 318, 12]], { r: BREU, semente: 50514, claro: 0.5, junta: 70 }); cano(fundo, [[40, 338, 7], [440, 338, 7]], { r: FERRUGEM, semente: 50515, claro: 0.46, junta: 52 }); cano(fundo, [[40, 26, 9], [440, 26, 9]], { r: BREU, semente: 50516, claro: 0.46, junta: 80 });
for (const [x, y, r] of [[104, 236, 12], [380, 262, 10], [200, 318, 9]]) { for (let a = 0; a < TAU; a += 0.03) for (const q of [r, r - 1, r - 2]) fundo.px(x + q * Math.cos(a), y + q * Math.sin(a), hex(q === r ? "#ff6a5c" : "#b82c34")); for (let k = 0; k < 5; k++) cabo(fundo, x, y, x + (r - 1) * Math.cos((k * TAU) / 5), y + (r - 1) * Math.sin((k * TAU) / 5), hex("#d8484a")); for (let v = -2; v < 3; v++) for (let u = -2; u < 3; u++) fundo.px(x + u, y + v, METAL[u + v < 0 ? 6 : 3]); }
for (const [x, y] of [[74, 60], [404, 90]]) { for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) { const d = Math.hypot(u, v); if (d < 8.4) fundo.px(x + u, y + v, d > 6.6 ? METAL[5] : Math.abs(u - v) < 1 && u > -1 ? hex("#d8484a") : hex("#e8f0dc")); } } // os manômetros
for (const x of [64, 416]) { for (let v = 0; v < 12; v++) for (let u = 0; u < 9; u++) fundo.px(x - 4 + u, 196 + v, u < 1 || u > 7 || v < 2 ? METAL[3] : LIMA[5]); L.poe(LIMA, [x, 202, 50]); } // luzes de serviço

// ------------------------------------------------------------ 3. o que é sólido: as paredes de chapa e as plataformas
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!cheio(x, y) || (x >= 48 && x < 432)) continue; const u = x < 48 ? 47 - x : x - 432, v = y % 60, faixa = v > 45 && v < 55; blocos.px(x, y, u < 3 ? LIMA[[6, 5, 3][u]] : u < 5 ? METAL[0] : faixa ? tom(AMBAR, (x + y) % 16 < 8 ? 0.1 : 0.62) : tom(METAL, clamp(0.42 - 0.004 * u + (v === 0 ? -0.24 : v === 1 ? 0.2 : 0) + ((u === 9 || u === 40) && (v === 8 || v === 38) ? 0.34 : 0) + 0.07 * noise2(x / 6, y / 9, 50521), 0, 0.999))); }
for (const y of [40, 130, 220, 310]) for (const x of [48, 431]) L.poe(LIMA, [x, y, 44]);
soltas("5-3/1").forEach((p, i) => { const cor = [AMBAR, LIMA, CIANO][i % 3]; L.poe(cor, chapa(blocos, fundo, p, { cor, semente: 50530 + i })); }); L.banha(fundo, blocos); iluminar(fundo, CX, CY, 170, LIMA[3], 0.24, { base: 0.06 });
/** As pás do ventilador, que giram devagar na frente da luz: oito quadros valem um quinto de volta. */
const pas = folhaDeQuadros(8, 4, [0, 0, 184, 184], (i) => new Tela(184, 184).cada((x, y) => { const u = x - 92, v = y - 92, d = Math.hypot(u, v), a = Math.atan2(v, u) - ((TAU / 5) * i) / 8 + d / 90; if (d > 91) return 0; if (d < 17) return tom(METAL, clamp(0.56 - 0.016 * (u + v) - (d > 14 ? 0.3 : 0), 0, 0.999)); const q = (((a / TAU) * 5) % 1 + 1) % 1; return q < 0.52 && d > 15 ? tom(BREU, clamp(0.2 + 0.36 * q + 0.1 * (d / 91) + (q < 0.04 ? 0.3 : 0), 0, 0.999)) : 0; }));
salvarCena("5-3/1", "Linha do Fim", { ceu, pas, fundo, blocos, vapor: fumaca("#b8d8c8", 50541, { larg: 44, alto: 70 }), lodo: filete(5, 50, LIMA.slice(1, 6), 50542) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "pas", quadros: 8, colunas: 4, porSegundo: 10, em: [[CX - 92, CY - 92, 0]] }, { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "vapor", quadros: 6, porSegundo: 8, em: [[118, 250, 0], [336, 252, 0.4]] }, { tipo: "quadros", arquivo: "lodo", quadros: 6, porSegundo: 8, em: [[160, 36, 0], [318, 36, 0.4], [334, 344, 0.2]] }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas(),
  ],
  frente: [{ tipo: "particulas", soma: true, n: 30, semente: 531, area: [48, 0, 384, 360], vx: 2, vy: -9, balanco: [10, 4], tamanho: [1, 2], cores: ["64f07c", "b4ffb8", "ffbe48"], pisca: 2.2, halo: 5, forca: 0.6 }],
});

// ============================================================ o segundo andar: a última estação
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), PISO = 168, arena = { ...pisos("5-3/2").find((p) => p.x1 - p.x0 > 200), base: 204 }, sala = new Tela(W, H);
  // a parede de azulejo, em arco, e a boca do túnel de onde o trem vem
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x % 12, v = y % 8, fila = Math.floor(y / 8), U = (x + (fila % 2) * 6) % 12, baixo = y > 204; sala.px(x, y, tom(baixo ? BREU : AZULEJO, clamp((v === 0 || U === 0 ? 0.16 : 0.4 + 0.1 * (rand(Math.floor((x + (fila % 2) * 6) / 12), fila, 50551) - 0.5) + (v === 1 ? 0.1 : 0)) - 0.2 * smooth(100, 0, y) - 0.24 * smooth(160, 420, Math.abs(x - 300)) - (baixo ? 0.1 + 0.1 * smooth(204, H, y) : 0), 0, 0.999))); }
  for (let x = 0; x < W; x++) for (let v = 0; v < 16; v++) sala.px(x, 122 + v, v < 2 || v > 13 ? AZULEJO[0] : tom(MAGENTA, 0.52 - 0.012 * v)); for (const [x, c] of [[196, 0], [250, 0], [304, 1], [358, 0]]) for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) if (Math.hypot(u, v) < 4.6) sala.px(x + u, 130 + v, Math.hypot(u, v) > 3 ? MAGENTA[0] : c ? AMBAR[5] : MAGENTA[6]); // o mapa da linha: falta uma estação
  const tunel = (x, y, g = 0) => { const u = (x - 452) / (58 + g), v = (PISO + 4 - y) / (104 + g); return v > 0 && Math.abs(u) < 1 && v < Math.sqrt(1 - u * u); }; for (let y = 40; y < PISO + 4; y++) for (let x = 380; x < W; x++) if (tunel(x, y, 9)) sala.px(x, y, tunel(x, y) ? mix(BREU[0], AMBAR[2], degrau(clamp(0.7 - Math.hypot(x - 452, (y - 128) * 1.1) / 64), 7, x, y)) : tom(METAL, clamp(0.6 - 0.002 * (x - 380) - (Math.floor(Math.atan2(y - 150, x - 452) * 9) % 2 ? 0.16 : 0), 0, 0.999)));
  for (const x of [66, 168, 270, 372]) for (let y = 0; y < (x < 180 ? H : PISO); y++) for (let u = 0; u < 17; u++) { const anel = y % 84 > 74; f.px(x + u, y, anel ? CIANO[[3, 5, 6, 5, 4][Math.min(4, Math.floor(u / 3.4))]] : tom(METAL, clamp(0.62 + 0.2 * Math.cos((u - 5) / 5) - 0.24 - 0.02 * u + (y % 84 < 2 ? 0.2 : 0), 0, 0.999))); } for (const x of [74, 176, 278, 380]) for (const y of [79, 163]) M.poe(CIANO, [x, y, 34]);
  M.poe(AMBAR, letreiro(f, 296, 34, 70, 26, AMBAR, 50561, { e: 2 })); for (const x of [306, 354]) for (let y = 0; y < 34; y++) f.px(x, y, METAL[4]); M.poe(CIANO, letreiro(f, 92, 60, 68, 40, CIANO, 50562, { e: 3 })); for (const x of [104, 148]) for (let y = 0; y < 60; y++) f.px(x, y, METAL[4]);
  for (const x of [206, 412]) { for (let y = 0; y < 15; y++) f.px(x, y, METAL[4]); for (let v = 0; v < 5; v++) for (let u = -20; u <= 20; u++) f.px(x + u, 15 + v, v < 2 ? METAL[4] : AMBAR[6]); M.poe(AMBAR, [x, 20, 60]); } // lâmpadas compridas
  for (const x0 of [200, 312]) { for (let u = 0; u < 40; u++) for (const [v, k] of [[0, 0.9], [1, 0.6], [2, 0.4], [-12, 0.8], [-11, 0.5], [-7, 0.8], [-6, 0.5]]) f.px(x0 + u, PISO - 12 + v, tom(FERRUGEM, k)); for (const u of [4, 34]) for (let v = 0; v < 24; v++) for (let w = 0; w < 2; w++) f.px(x0 + u + w, PISO - 24 + v, METAL[3 - w]); } // bancos
  // a plataforma do trem, com a faixa amarela, e o que a segura
  for (let y = arena.y; y < arena.base; y++) for (let x = arena.x0; x < arena.x1; x++) { const v = y - arena.y, u = x - arena.x0; b.px(x, y, v < 2 ? AZULEJO[6] : v < 7 ? tom(AMBAR, u % 6 < 4 && v > 2 && v < 6 ? 0.86 : 0.6) : tom(METAL, clamp(0.5 - 0.008 * v - (u % 40 === 0 || v === 7 ? 0.26 : 0) + 0.06 * noise2(x / 6, y / 4, 50563), 0, 0.999))); }
  for (const x of [204, 316, 428]) for (let y = arena.base; y < H; y++) for (let u = 0; u < 24; u++) f.px(x + u, y, tom(METAL, clamp(0.42 - 0.012 * u - 0.12 * smooth(204, H, y) - ((y - 204) % 48 < 2 ? 0.2 : 0), 0, 0.999))); cano(f, [[180, 226, 8], [490, 226, 8]], { r: FERRUGEM, semente: 50564, claro: 0.42 }); cano(f, [[180, 246, 5], [490, 246, 5]], { r: BREU, semente: 50565, claro: 0.5 }); for (const x of [262, 374]) M.poe(LIMA, letreiro(f, x, 276, 32, 20, LIMA, 50566 + x, { e: 1 }));
  for (let y = 228; y < H; y++) for (let x = 0; x < 48; x++) { const v = y - 228; b.px(x, y, v < 3 ? CIANO[[6, 5, 3][v]] : v < 14 ? tom(AMBAR, (x + y) % 16 < 8 ? 0.1 : 0.62) : tom(METAL, clamp(0.46 - 0.004 * x - (v % 40 === 15 ? 0.24 : 0) + 0.07 * noise2(x / 6, y / 9, 50567), 0, 0.999))); } M.poe(CIANO, [24, 230, 50]);
  soltas("5-3/2").forEach((p, i) => { const cor = [LIMA, AMBAR, MAGENTA][i % 3]; M.poe(cor, chapa(b, f, p, { cor, semente: 50570 + i })); }); M.banha(f, b);
  const farol = new Tela(W, H); for (let y = 108; y < 164; y++) for (let x = 410; x < W; x++) { const d = Math.min(Math.hypot(x - 440, y - 136), Math.hypot(x - 464, y - 136)); if (d < 26) farol.px(x, y, rgba(hex("#fff0b8"), d < 4 ? 1 : 0.5 * (1 - d / 26) ** 2)); }
  salvarCena("5-3/2", "Linha do Fim", { ceu: sala, farol, fundo: f, blocos: b }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "farol", soma: true, pulso: [0.1, 1, 5] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas()],
    frente: [{ tipo: "particulas", n: 26, semente: 532, area: [0, 0, 480, 360], vx: -5, vy: 2, balanco: [10, 5], tamanho: [1, 1], cores: ["a0c8b8", "ffe49c"], pisca: 3 }],
  });
}
