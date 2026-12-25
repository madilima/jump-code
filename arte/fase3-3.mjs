// Pinta o cenário da fase 3-3: o salão de um trono vazio, com a serpente de luz que morde a própria cauda.
//   node arte/fase3-3.mjs            grava as camadas em src/main/resources/cenario/3-3
//   node arte/fase3-3.mjs previa.png grava também uma prévia

import {
  H, TAU, Tela, W, aduelas, alvenaria, cabo, clamp, degrau, fbm, folhaDeQuadros, hex, iluminar, mapa, massa, noise, noise2, rampa, rand, rochas,
  salvarCena, smooth, tom, vao,
} from "./pincel.mjs";
import { elipse, esculpe, membro } from "./escultura.mjs";

const TREVA = rampa("#04080d", "#071119", "#0a1b24", "#0e2830", "#14383e", "#1b4c4e", "#26665f", "#3a8674");
const PEDRA = rampa("#050b10", "#0a171d", "#10262c", "#183a3e", "#235350", "#347166", "#549682", "#86c0a4", "#c8ecd0");
const LUME = rampa("#1c6a62", "#36a08c", "#6cd4b4", "#b0f4d4", "#ecfff2");

const solido = mapa("3-3"), ANEL = [394, 122, 45, 76], PISO = 228;

// ------------------------------------------------------------ 1. a escuridão do salão, com cortinas e janelas cegas
const perto = (x, y) => Math.exp(-(((x - ANEL[0]) / 130) ** 2) - ((y - ANEL[1]) / 110) ** 2);
const ceu = new Tela(W, H).cada((x, y) => {
  const prega = 0.05 * Math.sin(x / 9 + 1.4 * noise(x / 40, 1801)) * smooth(240, 40, y), k = 0.12 + 0.6 * perto(x, y) + 0.24 * Math.exp(-(((x - 96) / 60) ** 2) - ((y - 190) / 60) ** 2) + prega + 0.08 * fbm(x / 60, y / 50, 1802) - 0.1 * smooth(260, 340, y);
  return tom(TREVA, degrau(clamp(k, 0, 0.94), 18, x, y));
});
for (const x of [44, 132, 220, 308]) { const f = vao(x, 74, 17, 24, 176); for (let y = 46; y < 176; y++) for (let u = x - 20; u < x + 20; u++) if (f(u, y)) { const beira = !(f(u - 2, y) && f(u + 2, y) && f(u, y - 2) && f(u, y + 1)); ceu.tinge(u, y, hex(beira ? "#2c6e66" : "#04080d"), beira ? 0.5 : 0.42); } }

// ------------------------------------------------------------ 2. atrás: colunas, correntes, o trono e as costelas de quem não foi embora
const fundo = new Tela(W, H);
const coluna = (x, l, y0, y1, s, base) => {
  for (let y = y0; y < y1; y++) for (let u = -l; u < l; u++) { const q = u / l; fundo.px(x + u, y, tom(PEDRA, clamp(base - 0.26 * q * Math.sign(ANEL[0] - x) * -1 - 0.14 * q * q + (Math.abs(u) % 6 < 1 ? -0.1 : 0) + ((y - y0) % 38 < 1 ? -0.16 : 0) + 0.06 * noise2((x + u) / 3, y / 5, s) + 0.18 * perto(x, y), 0, 0.999))); }
  for (const [y, h] of [[y0, 10], [y1 - 10, 10]]) for (let v = 0; v < h; v++) for (let u = -l - 5 + Math.abs(v - (y === y0 ? 0 : h)) * 0.4; u < l + 5 - Math.abs(v - (y === y0 ? 0 : h)) * 0.4; u++) fundo.px(x + u, y + v, tom(PEDRA, clamp(base + 0.16 - 0.03 * v - 0.12 * (u / l), 0, 0.999)));
};
coluna(178, 11, 0, PISO, 1811, 0.3); coluna(268, 11, 0, PISO, 1812, 0.32); coluna(30, 13, 176, H, 1813, 0.3); coluna(196, 14, 264, H, 1814, 0.26); coluna(300, 14, 264, H, 1815, 0.26); coluna(404, 14, 264, H, 1816, 0.26);
for (const [a, b, s] of [[196, 300, 1], [300, 404, 2]]) aduelas(fundo, (a + b) / 2, 316, 38, 34, 9, 9, { semente: 1817 + s, pedra: PEDRA, base: 0.36 });
const muro = (x, y) => x > 446 + 12 * noise(y / 21, 1818) + 6 * noise(y / 7, 1819) && y < PISO; // a parede de rocha à direita
rochas(fundo, [430, 0, W, PISO], muro, { semente: 1820, pedra: PEDRA, tam: [13, 13], base: 0.26, luz: (x, y) => (muro(x - 2, y) ? 0 : 0.3) + 0.14 * perto(x, y) });
const corrente = (x0, y0, x1, y1, folga) => { let i = 0; cabo(fundo, x0, y0, x1, y1, () => tom(PEDRA, i++ % 4 < 2 ? 0.46 : 0.16), folga); };
corrente(182, 0, 262, 0, 44); corrente(272, 0, 336, 0, 30); corrente(60, 0, 168, 0, 34); corrente(258, 60, 258, 96, 0); corrente(318, 60, 318, 84, 0);
for (const x of [250, 326]) corrente(x, 0, x, 36, 0); for (const x of [128, 160]) corrente(x, 0, x, 96, 0);
// o estrado, o trono de espaldar pontudo e os degraus
const bloco = (x0, x1, y0, y1, k) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = y - y0, junta = (x - x0 + (Math.floor(v / 11) % 2) * 9) % 19 === 0 || v % 11 === 10; fundo.px(x, y, tom(PEDRA, clamp(k + (v < 2 ? 0.26 : 0) - 0.012 * v + (junta ? -0.2 : 0) + 0.12 * smooth(x0 + 4, x0, x) - 0.2 * smooth(x1 - 8, x1, x) + 0.07 * noise2(x / 3, y / 3, 1821), 0, 0.999))); } };
for (let y = 46; y < 172; y++) for (let x = 354; x < 392; x++) { const u = (x + 0.5 - 373) / 19, topo = 46 + 26 * Math.abs(u) ** 1.2; if (y < topo) continue; const beira = Math.abs(u) > 0.8 || y < topo + 4; fundo.px(x, y, tom(PEDRA, clamp((beira ? 0.42 : 0.15) + 0.2 * smooth(0.6, 1, u) + 0.08 * noise2(x / 3, y / 4, 1822) - (!beira && Math.abs(noise2(x / 5, y / 9, 1823)) < 0.05 ? 0.1 : 0), 0, 0.999))); }
bloco(340, 404, 172, 196, 0.4); bloco(346, 398, 196, 210, 0.3); bloco(318, 420, 210, 219, 0.4); bloco(300, 436, 219, PISO, 0.44);
for (const [x, y, l] of [[336, 166, 14], [392, 166, 14]]) bloco(x, x + l, y, y + 34, 0.46);
for (let i = 0; i < 7; i++) bloco(204 + i * 6, 286 - i * 5, PISO - 5 - i * 5, PISO - i * 5, 0.4 + 0.02 * i); // a escada do altar
bloco(230, 262, 180, 194, 0.48); for (let i = 0; i < 6; i++) { fundo.px(234 + i * 4, 185, LUME[2]); fundo.px(234 + i * 4 + (i % 2), 186, LUME[1]); fundo.px(235 + i * 4, 188, LUME[2]); }
bloco(224, 268, 174, 180, 0.56);
for (const [x, a, d] of [[196, 40, 1], [208, 30, 1], [284, 46, -1], [296, 34, -1], [304, 24, -1]]) esculpe(fundo, membro([x, PISO + 2, 3.4], [x - d * 5, PISO - a * 0.5, 2.6], [x + d * 1, PISO - a * 0.86, 1.8], [x + d * 9, PISO - a, 0.6]), PEDRA, { base: 0.3 + 0.1 * (d < 0), luz: [0.6, -0.5, 0.6] });
esculpe(fundo, elipse(176 + 8, PISO - 6, 9, 7), PEDRA, { base: 0.34, luz: [0.6, -0.5, 0.6] }); for (const u of [3, 8]) for (let v = 0; v < 3; v++) for (let w = 0; w < 3; w++) fundo.px(180 + u + w, PISO - 8 + v, PEDRA[0]);

// ------------------------------------------------------------ 3. o que é sólido: o piso de lajes, a beirada, a grelha e a viga
const blocos = new Tela(W, H), viva = massa(solido, { semente: 1831, lado: 1.2, desce: 2.4, come: 1.4 }), dentro = (x, y) => viva.acima(x, y) > 0;
for (let y = PISO; y < 266; y++) for (let x = 154; x < W; x++) {
  if (!dentro(x, y)) continue;
  const v = y - PISO, faixa = v < 13 ? 0 : v < 24 ? 1 : 2, larg = [34, 26, 30][faixa], u = (x + faixa * 13) % larg, i = Math.floor((x + faixa * 13) / larg), borda = u === 0 || v === 12 || v === 23;
  blocos.px(x, y, tom(PEDRA, clamp([0.56, 0.36, 0.26][faixa] + (v < 2 ? 0.3 : 0) + 0.1 * (rand(i, faixa, 1832) - 0.5) + (borda ? -0.26 : u === 1 ? 0.1 : 0) + 0.2 * Math.exp(-(((x - 380) / 90) ** 2)) + 0.07 * noise2(x / 4, y / 2, 1833) - 0.14 * smooth(166, 156, x), 0, 0.999)));
}
alvenaria(blocos, [0, 280, 130, 340], dentro, { semente: 1834, pedra: PEDRA, fria: PEDRA, base: 0.5, alto: [11, 12], largo: [20, 28], luz: (x, y) => (viva.acima(x, y) < 3 ? 0.3 : 0) });
alvenaria(blocos, [0, 150, 70, 186], dentro, { semente: 1835, pedra: PEDRA, fria: PEDRA, base: 0.5, alto: [11, 12], largo: [18, 26], luz: (x, y) => (viva.acima(x, y) < 3 ? 0.3 : 0) });
for (let y = 96; y < 120; y++) for (let x = 120; x < 168; x++) { const v = y - 96, u = (x - 120) % 12, aro = v < 5 || v > 18, barra = u > 3 && u < 8; if (!aro && !barra && (x < 122 || x > 165)) continue; blocos.px(x, y, tom(PEDRA, aro ? (v === 0 ? 0.96 : v < 5 ? 0.62 : v === 19 ? 0.5 : 0.3) : barra ? 0.62 - 0.1 * (u - 4) : 0.12)); }
alvenaria(blocos, [236, 30, 342, 64], dentro, { semente: 1836, pedra: PEDRA, fria: PEDRA, base: 0.54, alto: [11, 12], largo: [22, 30], luz: (x, y) => (viva.acima(x, y) < 3 ? 0.3 : 0) + 0.1 * smooth(270, 336, x) });
for (const t of [fundo, blocos]) { iluminar(t, ANEL[0], ANEL[1], 190, hex("#5ce0c0"), 0.62, { base: 0.1 }); iluminar(t, 94, 186, 80, hex("#5ce0c0"), 0.4, { base: 0.1 }); }

// ------------------------------------------------------------ 4. a serpente de luz, o lampião e o pó
const serpente = folhaDeQuadros(8, 8, [0, 0, 116, 176], (i) => {
  const t = new Tela(116, 176), cx = 58, cy = 90, f = (TAU * i) / 8;
  for (let k = 0; k < 900; k++) {
    const u = k / 900, a = -1.2 + u * (TAU - 0.36), g = 2 + 5.4 * smooth(0, 0.5, u) - 0.6 * smooth(0.8, 1, u), pulsa = 0.86 + 0.14 * Math.sin(a * 9 - f), x = cx + ANEL[2] * Math.cos(a), y = cy + ANEL[3] * Math.sin(a), nx = Math.cos(a), ny = Math.sin(a) * 0.62;
    for (let d = -g; d <= g; d += 0.5) t.px(x + nx * d, y + ny * d, tom(LUME, clamp(pulsa - 0.2 * (Math.abs(d) / g) ** 3, 0, 0.999)));
    if (k % 18 < 3 && u > 0.12) for (let d = 0; d < 5.6 * (0.5 + u * 0.7); d += 0.5) t.px(x + nx * (g + d) - Math.sin(a) * -d * 0.7, y + ny * (g + d) + Math.cos(a) * -d * 0.7, LUME[3]);
  }
  // a cabeça, no alto, que alcança a cauda
  const [hx, hy] = [cx + 6, 13]; esculpe(t, elipse(hx, hy, 14, 8, 0.24), LUME, { base: 0.6, forca: 0.5 }); esculpe(t, membro([hx + 8, hy + 3, 6.4], [hx + 21, hy + 10, 4], [hx + 28, hy + 16, 2]), LUME, { base: 0.62, forca: 0.45 });
  esculpe(t, membro([hx + 6, hy + 8, 3.4], [hx + 18, hy + 18, 2.2], [hx + 23, hy + 23, 1]), LUME, { base: 0.5, forca: 0.45 });
  for (const [x, y] of [[-10, -8], [-4, -11], [3, -10]]) for (let d = 0; d < 9; d++) t.px(hx + x - d * 0.9, hy + y - d * 0.5 + 4, LUME[3 + (d < 4)]);
  for (let v = 0; v < 3; v++) for (let u = 0; u < 4 - v; u++) t.px(hx + 5 + u, hy - 1 + v, hex("#0a2a2a"));
  return t;
});
const lampiao = folhaDeQuadros(4, 4, [0, 0, 11, 20], (i) => { const t = new Tela(11, 20); for (let v = 0; v < 13; v++) { const m = 3.6 * Math.sin(Math.PI * ((v + 1) / 15) ** 0.8) * (0.9 + 0.1 * Math.sin(i * 1.6 + v)); for (let u = -m; u <= m; u += 0.5) t.px(5.5 + u + 0.8 * Math.sin(i * 1.57 + v / 3) * (1 - v / 13), 1 + v, tom(LUME, clamp(1 - 0.5 * Math.abs(u / (m + 0.1)) - 0.24 * (1 - v / 13), 0, 0.999))); } for (let v = 13; v < 20; v++) for (let u = -3 + (v > 15 ? 2 : 0); u <= 3 - (v > 15 ? 2 : 0); u++) t.px(5.5 + u, v, PEDRA[v === 13 ? 6 : 3]); return t; });
const LAMPIOES = [[90, 180], [92, 280], [246, 160]];

salvarCena("3-3", "Trono da Sombra", { ceu, serpente, fundo, blocos, lampiao }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "luzes", cor: "36c0a0", forca: 0.5, treme: 0.1, em: [[ANEL[0], ANEL[1], 128]] },
    { tipo: "quadros", arquivo: "serpente", quadros: 8, porSegundo: 7, em: [[ANEL[0] - 58, ANEL[1] - 90, 0]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "lampiao", quadros: 4, porSegundo: 7, em: LAMPIOES.map(([x, y], i) => [x - 5, y - 14, i * 0.2]) },
    { tipo: "luzes", cor: "6cd4b4", forca: 0.5, treme: 0.2, em: LAMPIOES.map(([x, y]) => [x, y - 6, 34]) },
  ],
  frente: [
    { tipo: "particulas", n: 44, semente: 141, area: [200, 40, 270, 190], vx: -3, vy: -6, balanco: [9, 6], tamanho: [1, 2], cores: ["6cd4b4", "b0f4d4", "36a08c"], pisca: 3, halo: 6, forca: 0.9 },
    { tipo: "particulas", n: 24, semente: 142, area: [0, 0, 480, 360], vx: 2, vy: 2, balanco: [10, 4], tamanho: [1, 1], cores: ["549682", "86c0a4"], pisca: 5, forca: 0.6 },
  ],
});
