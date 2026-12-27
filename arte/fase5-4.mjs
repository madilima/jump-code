// Pinta o cenário da fase 5-4: o corredor dos servidores: estantes até sumir de vista, luzinhas que piscam e cabos de toda cor.
//   node arte/fase5-4.mjs            grava as camadas em src/main/resources/cenario/5-4
//   node arte/fase5-4.mjs previa.png grava também uma prévia

import { cabo, clamp, degrau, folhaDeQuadros, H, hex, lerp, mix, rampa, rand, salvarCena, smooth, Tela, tom, W } from "./pincel.mjs";
import { soltas } from "./gelo.mjs";
import { AMBAR, chapa, CIANO, CORES, estante, LIMA, luminoso, MAGENTA, METAL } from "./neon.mjs";

const AZUL = rampa("#04061a", "#080d30", "#0e184c", "#16276c", "#223c90", "#345ab4", "#5484d8", "#90b8f4", "#d8ecff");

// ------------------------------------------------------------ 1. o corredor em perspectiva: paredes de estantes, chão de grade e teto de luz
const PONTO = [240, 150], ceu = new Tela(W, H).cada((x, y) => {
  const u = (x - PONTO[0]) / 240, v = (y - PONTO[1]) / 190, parede = Math.abs(u) / 0.94 > Math.abs(v) / 0.98, z = parede ? 0.94 / Math.max(0.02, Math.abs(u)) : 0.98 / Math.max(0.02, Math.abs(v)), perto = clamp(1 / z), brilho = 0.62 * Math.exp(-((z - 9) ** 2) / 40) * (z > 5 ? 1 : 0) + 0.7 * smooth(0.14, 0, Math.hypot(u, v));
  if (parede) { const q = (z * 2.4) % 1, linha = v * z * 15, r = ((linha % 1) + 1) % 1, i = Math.floor(z * 2.4), j = Math.floor(linha), coluna = Math.floor(q * 9), led = q > 0.1 && q < 0.9 && r > 0.3 && r < 0.72 && rand(i * 31 + coluna, j, 50601 + (u > 0 ? 7 : 0)) < 0.34 && perto > 0.1; return led ? mix(tom(CORES[Math.floor(rand(i + coluna, j, 50602) * 4)], 0.74), AZUL[4], 1 - smooth(0, 0.6, perto)) : tom(AZUL, clamp(degrau(0.2 + 0.16 * perto - (q < 0.06 ? 0.2 : q < 0.1 ? -0.1 : 0) - (r < 0.12 ? 0.07 : 0) + brilho, 24, x, y), 0, 0.999)); }
  const X = u * z * 6, g = ((X % 1) + 1) % 1, h = (z * 3) % 1, borda = g < 0.05 || h < 0.07; if (v < 0) return tom(AZUL, clamp(degrau(0.12 + 0.1 * perto + (Math.abs(Math.abs(X) - 2) < 0.5 && h > 0.2 ? 0.72 : 0) + brilho, 24, x, y), 0, 0.999)); return tom(AZUL, clamp(degrau(0.26 + (borda ? 0.16 : 0) + 0.3 * Math.exp(-((Math.abs(X) - 2) ** 2) * 3) + brilho, 24, x, y), 0, 0.999));
});

// ------------------------------------------------------------ 2. atrás: os cabos do teto e as caixas de luz
const fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso();
for (let i = 0; i < 9; i++) cabo(fundo, 10 + 52 * i, -4, 60 + 50 * i + 40 * rand(i, 50611), -4, tom(CORES[i % 4], 0.5), 40 + 40 * rand(i, 50612)); for (const [x0, y0, x1, y1, c, g] of [[-6, 60, 132, 156, 0, 40], [-6, 74, 126, 158, 1, 44], [140, 158, 336, 206, 2, 34], [148, 158, 344, 206, 3, 40], [366, 206, 490, 150, 1, 30], [360, 208, 490, 170, 0, 30]]) { cabo(fundo, x0, y0, x1, y1, tom(CORES[c], 0.52), g); cabo(fundo, x0, y0 + 1, x1, y1 + 1, tom(CORES[c], 0.28), g); }

// ------------------------------------------------------------ 3. o que é sólido: duas estantes de verdade e as chapas
for (const [x0, y0, x1, cor, s] of [[108, 156, 156, CIANO, 1], [324, 204, 372, MAGENTA, 2]]) { estante(blocos, [x0, y0, x1, H], { semente: 50620 + s, claro: 0.36 }); for (let x = x0; x < x1; x++) for (let v = 0; v < 5; v++) blocos.px(x, y0 + v, v < 3 ? cor[[6, 5, 3][v]] : METAL[v - 2]); for (const x of [x0, x1 - 1]) for (let y = y0 + 3; y < H; y++) blocos.px(x, y, METAL[5]); L.poe(cor, [(x0 + x1) / 2, y0 + 2, 60]); }
soltas("5-4/1").forEach((p, i) => { const cor = [AMBAR, LIMA, CIANO, MAGENTA][i % 4]; L.poe(cor, chapa(blocos, fundo, p, { cor, semente: 50630 + i })); }); L.banha(fundo, blocos);
/** As luzinhas que acendem e apagam por cima das estantes: quatro quadros. */
const pisca = (areas, semente) => folhaDeQuadros(4, 2, [0, 0, W, H], (i) => { const t = new Tela(W, H); areas.forEach(([x0, y0, x1, y1, n], a) => { for (let j = 0; j < n; j++) { if (rand(j, i, semente + a) < 0.5) continue; const x = lerp(x0, x1, rand(j, semente, a, 1)), y = lerp(y0, y1, rand(j, semente, a, 2)), c = CORES[Math.floor(rand(j, semente, a, 3) * 4)]; t.px(x, y, c[6]); t.px(x + 1, y, c[4]); } }); return t; });
const LEDS = pisca([[0, 0, 150, H, 60], [330, 0, W, H, 60], [140, 162, 152, H, 26], [356, 210, 368, H, 20]], 50641);
/** O robô da manutenção, que corre de lá para cá: dois quadros. */
const robo = folhaDeQuadros(2, 2, [0, 0, 26, 26], (i) => { const t = new Tela(26, 26); for (let v = 0; v < 13; v++) for (let u = 0; u < 20; u++) if (Math.min(u, 19 - u) + Math.min(v, 12 - v) > 1) t.px(3 + u, 8 + v, u > 3 && u < 16 && v > 2 && v < 9 ? AZUL[0] : tom(METAL, clamp(0.86 - 0.02 * u - 0.03 * v, 0, 0.999))); for (const x of [9, 15]) for (let v = 0; v < (i ? 1 : 3); v++) for (let u = 0; u < 2; u++) t.px(x + u, 12 + v + (i ? 1 : 0), CIANO[6]); for (let v = 0; v < 6; v++) t.px(13, 2 + v, METAL[5]); t.px(13, 1, hex("#ff4a5c")); t.px(12, 1, hex("#ff4a5c")); for (const x of [6, 13, 20]) for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (Math.abs(u) + Math.abs(v) < 4) t.px(x + u, 23 + v, METAL[(u + v + i) % 2 ? 2 : 4]); return t; });
salvarCena("5-4/1", "Corredor dos Servidores", { ceu, robo, fundo, blocos, leds: LEDS }, {
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "robo", quadros: 2, porSegundo: 3, em: [[190, 262, 0]], voo: { x: 104, y: 0, dura: 9, pausa: 2, balanco: 0 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "quadros", arquivo: "leds", quadros: 4, colunas: 2, porSegundo: 3, em: [[0, 0, 0]] }, ...L.camadas()],
  frente: [{ tipo: "particulas", n: 26, semente: 541, area: [0, 0, 480, 360], vx: 2, vy: -6, balanco: [8, 5], tamanho: [1, 1], cores: ["90b8f4", "d8ecff"], pisca: 3, halo: 4, forca: 0.6 }],
});

// ============================================================ o segundo andar: a selva de cabos
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), sala = new Tela(W, H).cada((x, y) => { const c = Math.floor(x / 34), u = x % 34, j = Math.floor(y / 12), v = y % 12; return tom(AZUL, clamp(degrau(0.16 + 0.24 * Math.exp(-(((x - 240) / 150) ** 2) - (((y - 200) / 130) ** 2)) + (u < 2 ? 0.1 : 0) - (v === 0 ? 0.06 : 0) + 0.04 * (rand(c, j, 50651) - 0.5), 24, x, y), 0, 0.999)); });
  for (let j = 0; j < 30; j++) for (let c = 0; c < 15; c++) for (let i = 0; i < 5; i++) if (rand(c, j, i, 50652) < 0.3) { const cor = tom(CORES[Math.floor(rand(c, j, i, 50653) * 4)], 0.66), k = 0.42; sala.px(c * 34 + 8 + i * 5, j * 12 + 6, mix(cor, AZUL[2], k)); sala.px(c * 34 + 9 + i * 5, j * 12 + 6, mix(cor, AZUL[1], k)); }
  // as calhas do teto e as cortinas de cabos que descem delas
  for (const [y, a] of [[30, 12], [150, 9], [286, 10]]) for (let x = 0; x < W; x++) for (let v = 0; v < a; v++) sala.px(x, y + v, tom(METAL, clamp(v < 2 ? 0.6 : (x % 14 < 9 && v > 2 && v < a - 2 ? 0.12 : 0.34) - 0.01 * v, 0, 0.999)));
  const feixe = (t, x, y0, y1, n, s, k) => { for (let i = 0; i < n; i++) { const cor = CORES[Math.floor(rand(i, s) * 4)], X = x + (i - n / 2) * 4.6, onda = 3 + 5 * rand(i, s, 1); for (let y = y0; y < y1 + 26 * rand(i, s, 2); y++) { const c = X + onda * Math.sin(y / (30 + 16 * rand(i, s, 3)) + i) * smooth(y0, y0 + 40, y); [0.6, 0.46, 0.28].forEach((q, u) => t.px(c + u, y, mix(tom(cor, q), AZUL[1], k))); } } };
  for (const [x, y0, y1, n, s] of [[60, 40, 190, 7, 1], [150, 40, 130, 5, 2], [330, 40, 170, 8, 3], [430, 40, 260, 6, 4], [240, 158, 300, 7, 5], [96, 158, 340, 6, 6]]) feixe(sala, x, y0, y1, n, 50660 + s, 0.5); for (const [x, y0, y1, n, s] of [[30, -4, 100, 5, 1], [206, -4, 60, 4, 2], [300, -4, 90, 5, 3], [456, -4, 150, 5, 4]]) feixe(f, x, y0, y1, n, 50670 + s, 0.16);
  for (let i = 0; i < 12; i++) { const y = 60 + 24 * i, c = CORES[i % 4]; cabo(f, -6, y, 486, y + 60 * (rand(i, 50681) - 0.5), mix(tom(c, 0.5), AZUL[1], 0.24), 40 + 60 * rand(i, 50682)); }
  soltas("5-4/2").forEach((p, i) => { const cor = [CIANO, MAGENTA, AMBAR, LIMA][i % 4]; M.poe(cor, chapa(b, f, p, { cor, semente: 50690 + i, cabos: 5 })); for (const x of [p.x0 + 5, p.x1 - 6]) for (let y = p.y - 200; y < p.y; y++) f.px(x, y, METAL[4]); }); M.banha(f, b);
  salvarCena("5-4/2", "Corredor dos Servidores", { ceu: sala, robo, fundo: f, blocos: b, leds: pisca([[0, 0, W, H, 150]], 50642) }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "leds", quadros: 4, colunas: 2, porSegundo: 3, em: [[0, 0, 0]] }, { tipo: "quadros", arquivo: "robo", quadros: 2, porSegundo: 3, em: [[60, 125, 0]], voo: { x: 330, y: 0, dura: 14, pausa: 2, balanco: 0 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas()],
    frente: [{ tipo: "particulas", n: 26, semente: 542, area: [0, 0, 480, 360], vx: 2, vy: -6, balanco: [8, 5], tamanho: [1, 1], cores: ["90b8f4", "d8ecff"], pisca: 3, halo: 4, forca: 0.6 }],
  });
}
