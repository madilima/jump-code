// Pinta o cenário da fase 5-10: o núcleo de tudo: um reator que gira e, no alto, uma rachadura por onde se vê a manhã.
//   node arte/fase5-10.mjs            grava as camadas em src/main/resources/cenario/5-10
//   node arte/fase5-10.mjs previa.png grava também uma prévia

import { clamp, degrau, folhaDeQuadros, H, hex, iluminar, noise, noise2, pisos, rampa, rand, rgba, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { ceuEmFaixas, cordilheira, disco, feixes, marDeNuvens, recorte } from "./pecas.mjs";
import { nevasca, soltas } from "./gelo.mjs";
import { AMBAR, cano, chapa, CIANO, CORES, glifo, letreiro, LIMA, luminoso, MAGENTA } from "./neon.mjs";

const ALERTA = rampa("#0a0408", "#1e060e", "#3e0a18", "#701022", "#b41c30", "#f04040", "#ff8a5c", "#ffd8a0"), CASCO = rampa("#0a0810", "#17131f", "#282232", "#3e354a", "#5a4e68", "#7e7090", "#aca0bc", "#dcd4e8"), PANE = rampa("#081050", "#0c1c84", "#1430bc", "#2450e4", "#5c88ff", "#b0ccff", "#f0f6ff"), MANHA = rampa("#5a6cb8", "#8c90d0", "#c4a8d4", "#f4bcb8", "#ffd4a0", "#ffecc0", "#fffaea");
const CX = 240;

/** Uma parede do núcleo: gomos de chapa com costuras acesas. */
const casco = (t, x0, x1, y0, y1, dentro, s) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const u = dentro > 0 ? x1 - 1 - x : x - x0, v = (y - y0) % 45; t.px(x, y, u < 3 ? ALERTA[[7, 6, 5][u]] : u === 3 ? CASCO[0] : tom(CASCO, clamp(0.44 - 0.006 * u + (v === 0 ? -0.26 : v === 1 ? 0.24 : 0) + (v > 18 && v < 27 && u > 8 && u < 26 ? (v % 3 ? -0.2 : 0.06) : 0) + 0.06 * noise2(x / 5, y / 8, s), 0, 0.999))); } };

// ------------------------------------------------------------ 1. o poço do reator: anéis até o fundo e a coluna de energia
const ceu = new Tela(W, H).cada((x, y) => { const u = Math.abs(x - CX) / 204, z = 1 / Math.max(0.12, u), gomo = (y / (26 * u + 8) + z * 0.6) % 1, k = 0.05 + 0.4 * Math.exp(-((u / 0.34) ** 2)) + (gomo < 0.12 ? -0.05 : 0) + (Math.abs((x - CX) % 34) < 1.4 ? 0.05 : 0) + 0.04 * noise2(x / 10, y / 14, 51301); return tom(ALERTA, clamp(degrau(k, 26, x, y), 0, 0.8)); });
for (const [y, rx, s] of [[54, 128, 1], [150, 150, 2], [252, 140, 3], [336, 122, 4]]) for (let a = 0; a < TAU; a += 0.003) for (let v = 0; v < 15; v++) { const tras = Math.sin(a) < 0; if (!tras) continue; const x = CX + rx * Math.cos(a), Y = y + rx * 0.2 * Math.sin(a) + v; ceu.px(x, Y, tom(CASCO, clamp((v < 2 ? 0.66 : v > 12 ? 0.1 : 0.32) - 0.12 * Math.cos(a) + ((a * 20) % 1 < 0.1 ? 0.16 : 0), 0, 0.999))); }
const energia = folhaDeQuadros(6, 6, [0, 0, 80, H], (i) => new Tela(80, H).cada((x, y) => { const c = 40 + 5 * Math.sin(y / 23 + (TAU * i) / 6) + 3 * Math.sin(y / 9 - (TAU * i) / 3), d = Math.abs(x - c), m = 9 + 3 * noise2(y / 14 + i * 3, 0.5, 51302); return d < m * 0.5 ? hex("#fffaf0") : d < m ? ALERTA[7] : d < m + 4 ? rgba(ALERTA[6], 0.8) : d < 38 ? rgba(ALERTA[5], degrau(0.42 * (1 - (d - m) / (38 - m)), 6, x, y)) : 0; }));
const aneis = new Tela(W, H); for (const [y, rx] of [[54, 128], [150, 150], [252, 140], [336, 122]]) for (let a = 0; a < Math.PI; a += 0.003) for (let v = 0; v < 15; v++) { const x = CX + rx * Math.cos(a), Y = y + rx * 0.2 * Math.sin(a) + v; aneis.px(x, Y, v > 5 && v < 9 && (a * 9) % 1 < 0.7 ? ALERTA[(a * 9) % 1 < 0.1 ? 7 : 5] : tom(CASCO, clamp((v < 2 ? 0.86 : v > 12 ? 0.12 : 0.44) - 0.16 * Math.cos(a), 0, 0.999))); }

// ------------------------------------------------------------ 2. e 3. as paredes, os avisos e as chapas
const fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso(); casco(blocos, 0, 36, 0, H, 1, 51311); casco(blocos, 444, W, 0, H, -1, 51312); for (const [x, y, s] of [[46, 40, 1], [390, 120, 2], [46, 214, 3], [390, 292, 4]]) { L.poe(AMBAR, letreiro(fundo, x, y, 44, 20, AMBAR, 51320 + s)); }
soltas("5-10/1").forEach((p, i) => { const cor = [AMBAR, MAGENTA, CIANO][i % 3]; L.poe(cor, chapa(blocos, fundo, p, { cor, metal: CASCO, semente: 51330 + i })); }); L.banha(blocos); iluminar(blocos, CX, 180, 260, ALERTA[5], 0.3, { base: 0.08 });
salvarCena("5-10/1", "O Núcleo", { ceu, energia, aneis, fundo, blocos, vento: nevasca(51341, { n: 90, forca: 0.36, comp: [8, 26], cai: 0.03 }) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "energia", quadros: 6, porSegundo: 12, em: [[CX - 40, 0, 0]] }, { tipo: "imagem", arquivo: "aneis", pulso: [0.86, 1, 2] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas(),
    { tipo: "luzes", cor: "f04040", forca: 0.34, treme: 0.3, em: [[36, 60, 60], [444, 60, 60], [36, 240, 60], [444, 240, 60], [CX, 180, 150]] },
  ],
  frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 11, em: [[0, 0, 0]] }, { tipo: "particulas", soma: true, n: 50, semente: 5101, area: [40, 0, 400, 360], vx: 0, vy: -34, balanco: [8, 3], tamanho: [1, 2], cores: ["ffd8a0", "ff8a5c", "f04040"], pisca: 1.4, halo: 5, forca: 0.8 }],
});

// ============================================================ o segundo andar: a tela de pane e a rachadura que mostra a manhã
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), arena = { ...pisos("5-10/2").find((p) => p.x1 - p.x0 > 200), base: 228 }, sala = new Tela(W, H).cada((x, y) => { const gx = x % 40, gy = y % 40; return tom(CASCO, clamp(degrau(0.2 + 0.1 * Math.exp(-(((x - 230) / 170) ** 2) - (((y - 110) / 130) ** 2)) + (gx < 1 || gy < 1 ? -0.1 : gx < 2 || gy < 2 ? 0.05 : 0) + 0.05 * noise2(x / 9, y / 9, 51351) - 0.1 * smooth(236, H, y), 26, x, y), 0, 0.999)); });
  // a tela azul: uma carinha triste e linhas de erro
  const [X0, Y0, X1, Y1] = [60, 14, 356, 194]; for (let y = Y0 - 6; y < Y1 + 6; y++) for (let x = X0 - 6; x < X1 + 6; x++) { const d = Math.max(X0 - x, x - X1 + 1, Y0 - y, y - Y1 + 1); sala.px(x, y, d > 0 ? tom(CASCO, 0.5 - 0.06 * d) : tom(PANE, clamp(degrau(0.42 + 0.12 * smooth(Y1, Y0, y) + 0.05 * noise2(x / 24, y / 5, 51352) - (y % 3 === 0 ? 0.08 : 0), 14, x, y), 0, 0.999))); }
  const branco = PANE[6]; for (const y of [38, 62]) for (let v = 0; v < 11; v++) for (let u = 0; u < 11; u++) if (Math.hypot(u - 5, v - 5) < 5.8) sala.px(82 + u, y + v, branco); for (let a = -1.2; a <= 1.2; a += 0.015) for (let g = 0; g < 7; g++) sala.px(146 - (32 + g) * Math.cos(a), 56 + (32 + g) * Math.sin(a), branco); for (let j = 0; j < 8; j++) for (let i = 0; i < [24, 21, 17, 23, 26, 12, 19, 22][j]; i++) if (rand(i, j, 51353) > 0.14) glifo((x, y) => sala.px(x, y, j === 5 ? AMBAR[5] : PANE[5]), 76 + i * 7, 108 + j * 10, 51354 + i * 7 + j);
  // a rachadura na parede da direita: do outro lado é de manhã, e dá para ver a torre inteira lá embaixo
  const beira = (x, y) => (x - 384 - 13 * noise(y / 17, 51355) - 7 * noise(y / 5, 51356)); const fora = ceuEmFaixas(new Tela(W, H), MANHA, { y1: 280, semente: 51361, clarao: [446, 156, 90, 0.3] }); disco(fora, 452, 150, 18, rampa("#ffecc0", "#fffaea", "#ffffff"), { semente: 51362, halo: 4, forca: 0.5, manchas: 0 }); cordilheira(fora, recorte(196, 34, 51363, 40), MANHA, { semente: 51364, y1: H, nevoa: 0.5, fundo: 60 }); marDeNuvens(fora, rampa("#c4a8d4", "#f4bcb8", "#ffd4a0", "#ffecc0", "#fffaea"), [[214, 20, 0.5]], 51365);
  for (let y = 0; y < H; y++) for (let x = 370; x < W; x++) { const d = beira(x, y); if (y >= arena.base) continue; if (d > 5) sala.px(x, y, fora.ler(x, y)); else if (d > 0) sala.px(x, y, d > 3 ? MANHA[6] : MANHA[4]); else if (d > -16) sala.tinge(x, y, MANHA[5], degrau(0.44 * (1 + d / 16), 6, x, y)); }
  for (const [x, y, r, s] of [[372, 24, 6, 1], [366, 70, 5, 2], [376, 132, 7, 3], [360, 104, 3, 4], [368, 178, 5, 5]]) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (Math.abs(u) + Math.abs(v) * 1.2 < r + 2 * noise((u + v) / 3, 51367 + s)) sala.px(x + u, y + v, tom(CASCO, clamp(0.6 + 0.06 * u, 0, 0.999))); // cacos da parede no ar
  for (let i = 0; i < 9; i++) { const x = 6 + i * 6, a = 60 + 90 * rand(i, 51368); for (let y = 0; y < a; y++) f.px(x + 2.4 * Math.sin(y / 17 + i), y, tom(CORES[i % 4], 0.4)); }
  for (let y = arena.y; y < arena.base; y++) for (let x = arena.x0; x < arena.x1; x++) { const v = y - arena.y, u = x - arena.x0; b.px(x, y, v < 3 ? CIANO[[6, 5, 3][v]] : u < 1 || v > 22 ? CASCO[0] : tom(CASCO, clamp(0.62 - 0.014 * v - (u % 54 === 0 || v === 3 ? 0.3 : 0) + (v > 9 && v < 16 && u % 54 > 10 && u % 54 < 44 ? (u % 4 < 2 ? -0.2 : 0) : 0) + 0.05 * noise2(x / 6, y / 4, 51371) + 0.24 * smooth(400, 480, x) * (v < 9 ? 1 : 0), 0, 0.999))); } for (const x of [190, 280, 370]) M.poe(CIANO, [x, arena.y + 2, 54]);
  for (const x of [196, 300, 404]) { for (let y = arena.base; y < H; y++) for (let u = 0; u < 20; u++) f.px(x + u, y, tom(CASCO, clamp(0.5 + 0.2 * Math.cos((u - 6) / 6) - 0.3 - 0.1 * smooth(180, H, y) + (y % 58 < 3 ? 0.3 : 0), 0, 0.999))); } for (const [x0, y0, x1, y1, c] of [[-6, 256, 490, 276, 5], [-6, 312, 490, 298, 4]]) { cano(f, [[x0, y0, c + 3], [x1, y1, c + 3]], { r: CASCO, semente: 51372 + c, claro: 0.4 }); }
  soltas("5-10/2").forEach((p, i) => { const cor = [MAGENTA, AMBAR, LIMA][i % 3]; M.poe(cor, chapa(b, f, p, { cor, metal: CASCO, semente: 51380 + i })); }); M.banha(f, b); iluminar(b, 460, 150, 130, MANHA[4], 0.4, { base: 0.1 });
  const raio = feixes([470, 60], [[2.5, 0.2, 0.9], [2.86, 0.16, 0.7], [3.16, 0.12, 0.5]], MANHA[5], { alcance: 330, forca: 0.3, semente: 51373 });
  salvarCena("5-10/2", "O Núcleo", { sala, fundo: f, blocos: b, raio, vento: nevasca(51374, { n: 70, lado: -1, forca: 0.32, comp: [8, 26], cai: 0.03 }) }, {
    atras: [{ tipo: "imagem", arquivo: "sala" }, { tipo: "luzes", cor: "2450e4", forca: 0.5, treme: 0.3, em: [[208, 104, 170]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas(), { tipo: "imagem", arquivo: "raio", soma: true, pulso: [0.7, 1, 6] }],
    frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 9, em: [[0, 0, 0]] }, { tipo: "particulas", n: 40, semente: 5102, area: [-10, -10, 500, 380], vx: -6, vy: -5, balanco: [10, 6], tamanho: [1, 2], cores: ["ffecc0", "ffd4a0", "b0ccff"], pisca: 2.4, halo: 5, forca: 0.8 }],
  });
}
