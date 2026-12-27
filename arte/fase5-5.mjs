// Pinta o cenário da fase 5-5: o dissipador: um ventilador do tamanho de uma casa sopra o calor do processador para longe.
//   node arte/fase5-5.mjs            grava as camadas em src/main/resources/cenario/5-5
//   node arte/fase5-5.mjs previa.png grava também uma prévia

import { clamp, degrau, folhaDeQuadros, H, mix, noise2, pisos, rampa, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { fumaca, nevasca, soltas } from "./gelo.mjs";
import { AMBAR, cano, chapa, chip, CIANO, clarao, CORES, letreiro, LIMA, luminoso, MAGENTA, trilhas } from "./neon.mjs";

const BRASA = rampa("#0e0608", "#220c10", "#401618", "#6c261c", "#a44222", "#de7030", "#ffb04c", "#ffe49c"), ACO = rampa("#0c0a10", "#1a171f", "#2e2a34", "#48434e", "#6a646e", "#948c92", "#c4bab8", "#f0e6da"), COBRE = rampa("#2a0e0a", "#521e12", "#8a3a1c", "#c4642c", "#f0984c", "#ffcc88");

/** Lâminas finas de alumínio em pé, como as de um dissipador. */
const laminas = (t, x0, y0, x1, y1, k, luz = () => 0) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const u = (x - x0) % 6; t.px(x, y, tom(ACO, clamp((u < 1 ? 0.3 : u < 2 ? 0.86 : u < 4 ? 0.58 : 0.08) * k + luz(x, y), 0, 0.999))); } };

// ------------------------------------------------------------ 1. o fundo: lâminas de alumínio, canos de cobre e o calor que vem da direita
const ceu = new Tela(W, H); laminas(ceu, 0, 0, W, H, 0.44, (x, y) => 0.1 * smooth(240, 480, x) - 0.12 * smooth(150, 0, x)); ceu.cada((x, y, c) => mix(c, BRASA[4], degrau(0.5 * smooth(150, 480, x) * (0.6 + 0.4 * smooth(60, 330, y)), 12, x, y)));
for (const [y, g, s] of [[52, 9, 1], [104, 9, 2], [216, 9, 3], [268, 9, 4], [326, 9, 5]]) { cano(ceu, [[-10, y, g], [490, y, g]], { r: COBRE, semente: 50700 + s, claro: 0.42, junta: 88, luz: (x) => 0.26 * smooth(200, 470, x) - 0.1 }); for (let x = 0; x < W; x++) for (let v = 0; v < 5; v++) ceu.tinge(x, y + 10 + v, BRASA[0], 0.5 - 0.09 * v); }

// ------------------------------------------------------------ 2. atrás: a moldura do ventilador e a escotilha
const VC = [62, 178], VR = 142, fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso();
for (let y = 0; y < H; y++) for (let x = 0; x < 236; x++) { const u = x - VC[0], v = y - VC[1], d = Math.hypot(u, v), q = Math.max(Math.abs(u) - 142, Math.abs(v) - 150) + 0.6 * Math.max(0, Math.abs(u) + Math.abs(v) - 262); if (q > 22 || d < VR) continue; const aro = d < VR + 11; fundo.px(x, y, aro ? (d < VR + 2 || d > VR + 9 ? ACO[0] : CORES[Math.floor((((Math.atan2(v, u) / TAU) * 8) % 4 + 4) % 4)][d > VR + 4 && d < VR + 7 ? 5 : 3]) : tom(ACO, clamp(0.34 - 0.0012 * (u + v) + (q > 20 ? 0.3 : q > 18 ? -0.16 : 0) + 0.05 * noise2(x / 9, y / 9, 50711), 0, 0.999))); }
for (const [x, y] of [[196, 34], [196, 322]]) for (let v = -7; v <= 7; v++) for (let u = -7; u <= 7; u++) if (Math.hypot(u, v) < 7.4) fundo.px(x + u, y + v, Math.abs(u) < 1.4 || Math.abs(v) < 1.4 ? ACO[0] : tom(ACO, clamp(0.76 - 0.05 * (u + v), 0, 0.999))); // parafusos
for (const a of [0.5, 1.6, 2.7]) for (let r = 24; r < VR; r += 0.5) for (let w = -2; w <= 2; w++) { const x = VC[0] + r * Math.cos(a) * (a > 2 ? 1 : 1) - w * Math.sin(a), y = VC[1] + r * Math.sin(a) + w * Math.cos(a); fundo.px(x, y, tom(ACO, clamp(0.46 - 0.1 * w, 0, 0.999))); } // braços do motor
for (let y = 96; y < 156; y++) for (let x = 432; x < W; x++) { const dentro = x > 442 && y > 105, faixa = !dentro && (x > 438 || y > 101); fundo.px(x, y, dentro ? mix(BRASA[0], AMBAR[4], degrau(clamp(0.8 * smooth(446, 486, x) * smooth(104, 150, y)), 7, x, y)) : faixa ? tom(AMBAR, (x + y) % 14 < 7 ? 0.08 : 0.66) : tom(ACO, 0.6)); } L.poe(AMBAR, [470, 132, 44]); // a escotilha
L.poe(LIMA, letreiro(fundo, 262, 24, 60, 24, LIMA, 50712, { e: 2 })); for (const x of [272, 310]) for (let y = 0; y < 24; y++) fundo.px(x, y, ACO[5]);

// ------------------------------------------------------------ 3. o que é sólido
soltas("5-5/1").forEach((p, i) => { const cor = [CIANO, AMBAR, MAGENTA, LIMA][i % 4]; L.poe(cor, chapa(blocos, fundo, p, { cor, metal: ACO, semente: 50720 + i })); }); L.banha(fundo, blocos);
/** O ventilador: sete pás, oito quadros. */
const pas = folhaDeQuadros(8, 4, [0, 0, 284, 284], (i) => new Tela(284, 284).cada((x, y) => { const u = x - 142, v = y - 142, d = Math.hypot(u, v); if (d > 141.4 || x < 142 - VC[0] - 2) return 0; if (d < 30) return d > 27 ? CIANO[4] : d < 9 ? CIANO[d < 6 ? 6 : 3] : tom(ACO, clamp(0.4 - 0.007 * (u + v), 0, 0.999)); const a = Math.atan2(v, u) - ((TAU / 7) * i) / 8 - d / 118, q = (((a / TAU) * 7) % 1 + 1) % 1; return q < 0.66 ? tom(ACO, clamp(0.16 + 0.3 * q + (q < 0.05 ? 0.36 : 0) + 0.06 * (d / 141), 0, 0.999)) : tom(ACO, 0.04); }));
salvarCena("5-5/1", "O Dissipador", { ceu, pas, fundo, blocos, vento: nevasca(50731, { n: 120, forca: 0.4, comp: [14, 44], cai: 0.02 }) }, {
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "pas", quadros: 8, colunas: 4, porSegundo: 16, em: [[VC[0] - 142, VC[1] - 142, 0]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas()],
  frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 12, em: [[0, 0, 0]] }, { tipo: "particulas", soma: true, n: 40, semente: 551, area: [160, 0, 330, 360], vx: 46, vy: -3, balanco: [6, 3], tamanho: [1, 2], cores: ["ffb04c", "ffe49c", "de7030"], pisca: 1.6, halo: 4, forca: 0.7 }],
});

// ============================================================ o segundo andar: entre as aletas, em cima da placa quente
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), placa = new Tela(W, H).cada((x, y) => tom(BRASA, clamp(degrau(0.14 + 0.34 * smooth(120, H, y) + 0.05 * noise2(x / 12, y / 12, 50741), 24, x, y), 0, 0.999))); trilhas(placa, 46, BRASA, { semente: 50742, k: 0.5, comp: [60, 200] });
  for (const [x0, y0, x1, y1, s] of [[66, 34, 154, 92, 1], [222, 66, 286, 116, 2], [180, 142, 226, 176, 3]]) chip(placa, x0, y0, x1, y1, { semente: 50743 + s, metal: ACO, cor: AMBAR });
  for (const [x, y, r] of [[190, 28, 9], [212, 28, 9], [40, 120, 8], [58, 120, 8], [300, 40, 9]]) { for (let v = 0; v < 24; v++) for (let u = -r; u <= r; u++) placa.px(x + u, y + v, v < 4 ? ACO[6 - (v > 1 ? 1 : 0)] : tom(COBRE, clamp(0.56 - 0.034 * u - (u > r * 0.4 && u < r * 0.7 ? 0.24 : 0), 0, 0.999))); } // capacitores
  // três pentes de memória com a beira acesa em todas as cores
  for (const [i, x] of [[0, 378], [1, 408], [2, 438]]) { for (let y = 40; y < H; y++) for (let u = 0; u < 20; u++) placa.px(x + u, y, y < 52 ? 0 : u < 2 || y < 56 ? ACO[4] : (y % 52 > 12 && y % 52 < 44 && u > 4 && u < 17) ? ACO[1] : tom(ACO, 0.3)); for (let y = 40; y < H; y++) for (let u = -3; u < 0; u++) placa.px(x + u, y, CORES[Math.floor(((y / 46 + i * 0.7) % 4 + 4) % 4)][[3, 5, 4][u + 3]]); for (let u = -3; u < 20; u++) for (let v = 0; v < 12; v++) placa.px(x + u, 40 + v, v < 3 ? CORES[i][[6, 5, 4][v]] : ACO[3]); }
  const aletas = pisos("5-5/2").filter((p) => p.base >= H || p.base - p.y > 60); for (const y of [286, 326]) cano(f, [[-10, y, 11], [372, y, 11]], { r: COBRE, semente: 50751 + y, claro: 0.5, junta: 74, luz: () => 0.06 });
  aletas.forEach((p, i) => { const x0 = Math.max(p.x0, [24, 120, 216, 312][i] ?? p.x0); laminas(b, p.x0, p.y, p.x1, H, 0.92, (x, y) => -0.1 * smooth(p.y, H, y)); for (let x = p.x0; x < p.x1; x++) for (let v = 0; v < 7; v++) b.px(x, p.y + v, v < 3 ? AMBAR[[6, 5, 3][v]] : tom(ACO, 0.76 - 0.1 * v)); M.poe(AMBAR, [(p.x0 + p.x1) / 2, p.y + 2, 46]); }); b.cada((x, y, c) => (c ? mix(c, BRASA[5], degrau(0.62 * smooth(220, H, y), 10, x, y)) : 0));
  soltas("5-5/2").forEach((p, i) => { const cor = [LIMA, CIANO, MAGENTA][i % 3]; M.poe(cor, chapa(b, f, p, { cor, metal: ACO, semente: 50760 + i })); }); clarao(f, BRASA[6], 230, H + 40, 0.5); M.banha(f, b);
  salvarCena("5-5/2", "O Dissipador", { placa, fundo: f, blocos: b, calor: fumaca("#ffb878", 50771, { larg: 60, alto: 150 }) }, {
    atras: [{ tipo: "imagem", arquivo: "placa" }, { tipo: "quadros", arquivo: "calor", quadros: 6, porSegundo: 7, em: [[60, 180, 0], [156, 190, 0.4], [250, 196, 0.2]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas()],
    frente: [{ tipo: "particulas", soma: true, n: 50, semente: 552, area: [0, 40, 480, 330], vx: 5, vy: -30, balanco: [8, 3], tamanho: [1, 2], cores: ["ffb04c", "ffe49c", "de7030"], pisca: 1.6, halo: 5, forca: 0.8 }],
  });
}
