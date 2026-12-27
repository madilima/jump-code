// Pinta a sala secreta à direita da fase 2-5: a cripta embaixo do cemitério, com fogo azul e um fantasma de guarda.
//   node arte/fase2-5-direita.mjs            grava as camadas em src/main/resources/cenario/2-5-direita
//   node arte/fase2-5-direita.mjs previa.png grava também uma prévia

import {
  H, TAU, Tela, W, alvenaria, cabo, clamp, degrau, folhaDeQuadros, hera, hex, iluminar, mapa, mix, musgo, noise2, nuvem, ogiva, rampa, rand, rgba, salvarCena,
  smooth, tom,
} from "./pincel.mjs";
import { contorno, elipse, esculpe, linha, membro } from "./escultura.mjs";

const PEDRA = rampa("#080a16", "#101426", "#1b2138", "#2a324c", "#3e4762", "#58627c", "#7a8498", "#a4aeb8", "#d2dad8");
const FRIA = rampa("#0c0a1c", "#17132e", "#251f44", "#38305c", "#504676", "#6e6492", "#968eb0", "#c4bed0");
const FOGO = rampa("#0c3a4e", "#127082", "#22aeb0", "#6ee8cc", "#d2fff0", "#ffffff");
const OURO = rampa("#33200f", "#66421a", "#a4742a", "#dcae48", "#fbe08c");
const OSSO = rampa("#3e3c4c", "#6c6a74", "#a09e9c", "#cecbbc", "#f2efdc");
const HERA = rampa("#0a1a1e", "#132c30", "#204644", "#346458", "#548870", "#88b492");

const solido = mapa("2-5-direita/1"), TOCHAS = [[78, 214], [226, 176], [340, 190], [452, 222]], LUZ = [226, 44];

// ------------------------------------------------------------ 1. a parede do fundo, com nichos e uma claraboia
const fundo = new Tela(W, H), nichos = [[104, 226, 34, 62, 312], [226, 226, 0, 0, 0], [350, 236, 34, 62, 312]].filter(([, , m]) => m), abobada = (x) => 66 - 40 * Math.sqrt(Math.max(0, 1 - (((x + 10) % 122) / 61 - 1) ** 2));
alvenaria(fundo, [0, 0, W, 330], () => true, { semente: 1501, pedra: PEDRA, fria: FRIA, base: 0.3, alto: [13, 18], largo: [20, 36], luz: (x, y) => 0.14 * Math.exp(-Math.hypot(x - LUZ[0], y - 160) / 150) - 0.14 * smooth(60, 0, y) });
for (let x = 0; x < W; x++) for (let y = 0; y < abobada(x) + 7; y++) fundo.px(x, y, y > abobada(x) ? tom(PEDRA, 0.6 - 0.05 * (y - abobada(x)) + 0.06 * noise2(x / 6, y / 3, 1502)) : tom(FRIA, 0.12 + 0.12 * smooth(0, 60, y) + (Math.floor(y / 9) % 2 ? 0.03 : 0)));
const apagada = new Tela(W, H); // o que está nas prateleiras fica na sombra, para ninguém tentar subir nelas
for (const x of [51, 173, 295, 417]) { for (let y = 62; y < 316; y++) for (let u = -7; u <= 7; u++) fundo.px(x + u, y, tom(PEDRA, 0.5 - 0.3 * Math.abs(u / 7 + 0.3) + (y % 26 === 0 ? -0.16 : 0))); for (let v = 0; v < 9; v++) for (let u = -10 + v / 3; u <= 10 - v / 3; u++) fundo.px(x + u, 58 + v, tom(PEDRA, 0.74 - 0.05 * v - 0.012 * u)); for (let v = 0; v < 8; v++) for (let u = -10; u <= 10; u++) fundo.px(x + u, 305 + v, tom(PEDRA, 0.6 - 0.04 * v - 0.012 * u)); }
// a claraboia por onde entra o luar
for (let y = 20; y < 72; y++) for (let x = 200; x < 254; x++) { const d = Math.hypot(x + 0.5 - LUZ[0] - 1, y + 0.5 - LUZ[1]); if (d < 19) fundo.px(x, y, Math.abs(x - 227) < 1 || Math.abs(y - 44) < 1 ? PEDRA[1] : tom(PEDRA, 0.96 - 0.1 * (y < 44 ? 0 : 1))); else if (d < 25) fundo.px(x, y, tom(PEDRA, 0.6 - 0.014 * (x - 226 + y - 44) - (Math.round((Math.atan2(y - 44, x - 226) * 8) / Math.PI) === (Math.atan2(y - 44, x - 226) * 8) / Math.PI ? 0.3 : 0))); }
// nos nichos, cavaleiros de pedra apoiados nas espadas
for (const [cx, cy, m, a, b] of nichos) {
  const f = ogiva(cx, cy - 8, m, a, b);
  for (let y = cy - a - 10; y < b; y++) for (let x = cx - m - 6; x < cx + m + 6; x++) if (f(x, y)) fundo.px(x, y, tom(FRIA, 0.05 + 0.16 * smooth(b - 90, b, y) + 0.05 * noise2(x / 6, y / 6, 1503))); else if (f(x - 3 * Math.sign(x - cx), y + 4)) fundo.px(x, y, tom(PEDRA, 0.66 - 0.004 * (x - cx) - ((y + 2 * x) % 15 < 1 ? 0.24 : 0)));
  const e = (forma, o) => esculpe(fundo, forma, PEDRA, { base: 0.12, forca: 0.62, ...o });
  e(membro([cx - 6, 262, 6], [cx - 7, 304, 4.6])); e(membro([cx + 6, 262, 6], [cx + 7, 304, 4.6])); e(membro([cx, 236, 13], [cx, 262, 10]), { textura: (x, y) => (y % 9 === 0 ? -0.1 : 0) });
  for (const s of [-1, 1]) { e(elipse(cx + s * 14, 230, 6.4, 6)); e(membro([cx + s * 15, 232, 4.6], [cx + s * 13, 246, 4], [cx + s * 2, 254, 3.4])); }
  e(elipse(cx, 214, 8, 9.4)); for (let u = -5; u <= 5; u++) fundo.px(cx + u, 214, PEDRA[0]); for (let v = 0; v < 6; v++) fundo.px(cx, 215 + v, PEDRA[1]);
  for (let y = 250; y < 306; y++) for (let u = -1; u <= 1; u++) fundo.px(cx + u, y, tom(PEDRA, 0.8 - 0.2 * u)); for (let u = -8; u <= 8; u++) for (let v = 0; v < 2; v++) fundo.px(cx + u, 258 + v, tom(PEDRA, 0.84 - 0.2 * v));
  for (let v = 0; v < 8; v++) for (let u = -22; u <= 22; u++) fundo.px(cx + u, 304 + v, tom(PEDRA, v === 0 ? 0.7 : 0.4 - 0.02 * v));
}
// prateleiras com caveiras e urnas, e teias nos cantos
const caveira = (x, y, k = 0, t = fundo) => { for (let v = -4; v <= 5; v++) for (let u = -4; u <= 4; u++) { const d = v < 2 ? Math.hypot(u / 4.6, v / 4.6) : Math.abs(u) < 3 ? 0.8 : 2; if (d < 1) t.px(x + u, y + v, v === 5 && u % 2 ? OSSO[0] : tom(OSSO, 0.72 - 0.08 * u - 0.05 * v - k)); } for (const u of [-2, 2]) for (let v = 0; v < 2; v++) for (const g of [0, u < 0 ? 1 : -1]) t.px(x + u + g, y + v, PEDRA[0]); t.px(x, y + 3, PEDRA[0]); };
const urna = (x, y, s, t = fundo) => { for (let v = 0; v < 22; v++) { const l = v < 3 ? 5 : v < 6 ? 3 : 8 * Math.sin((Math.PI * (v - 3)) / 23) + 2; for (let u = -Math.round(l); u <= l; u++) t.px(x + u, y - 22 + v, tom(s % 2 ? FRIA : PEDRA, 0.66 - 0.3 * (u / l) + (v === 10 || v === 12 ? -0.2 : 0) + (v < 1 ? 0.2 : 0))); } };
for (const [x0, x1, y] of [[186, 262, 148], [306, 384, 128]]) { for (let v = 0; v < 6; v++) for (let x = x0; x < x1; x++) apagada.px(x, y + v, tom(PEDRA, v === 0 ? 0.6 : 0.4 - 0.05 * v)); for (let i = 0; i < 5; i++) { const x = x0 + 9 + i * 15; if ((i + x0) % 3) caveira(x, y - 6, 0.1, apagada); else urna(x, y, i, apagada); } }
apagada.cada((x, y, c) => void (c && fundo.px(x, y, mix(c, PEDRA[1], 0.5))));
for (const [x, s] of [[24, 1], [206, 2], [244, 3], [316, 4], [388, 5]]) urna(x, 312, s);
for (const [x, y] of [[32, 306], [398, 306], [324, 306], [216, 306]]) caveira(x + 6, y, 0);
for (const [cx, cy, d] of [[12, 66, 1], [468, 66, -1]]) { const p = (i, r) => [cx + d * r * Math.cos((i * Math.PI) / 10), cy + r * Math.sin((i * Math.PI) / 10)]; for (let i = 0; i <= 5; i++) cabo(fundo, cx, cy, ...p(i, 50), rgba(PEDRA[7], 0.55)); for (const r of [14, 26, 38, 48]) for (let i = 0; i < 5; i++) cabo(fundo, ...p(i, r), ...p(i + 1, r), rgba(PEDRA[7], 0.45), -2); }
// suportes das tochas
for (const [x, y] of TOCHAS) { for (let v = 0; v < 16; v++) for (let u = -2 - (v < 4 ? 2 : 0); u <= 2 + (v < 4 ? 2 : 0); u++) fundo.px(x + u, y + v, tom(OURO, 0.62 - 0.1 * u - 0.02 * v)); iluminar(fundo, x, y - 6, 74, hex("#2ec8c0"), 0.5, { base: 0.14 }); }
const luar = new Tela(W, H);
for (let y = 44; y < 312; y++) for (let x = 60; x < 300; x++) { const k = (y - 44) / 268, d = Math.abs(x - 226 + 66 * k) / (17 + 25 * k); if (d < 1) luar.px(x, y, rgba(PEDRA[8], degrau(0.24 * (1 - d ** 3) * (1 - 0.6 * k), 14, x, y))); }

// ------------------------------------------------------------ 2. o que é sólido
const blocos = new Tela(W, H), casca = (x, y) => solido(x, y) && (y >= 312 || x < 12 || x >= 468);
alvenaria(blocos, [0, 0, W, H], casca, { semente: 1511, pedra: PEDRA, fria: FRIA, base: 0.48, alto: [11, 15], largo: [22, 36], luz: (x, y) => (y >= 312 ? 0.12 * smooth(330, 312, y) - 0.2 * smooth(326, 356, y) : -0.06) });
for (let x = 0; x < W; x++) for (const [v, k] of [[0, 0.86], [1, 0.72], [2, 0.6], [3, 0.24]]) if (casca(x, 312)) blocos.px(x, 312 + v, tom(PEDRA, k + 0.08 * noise2(x / 8, v, 1512) - (x % 31 === 0 ? 0.3 : 0)));
// o sarcófago
for (let y = 264; y < 312; y++) for (let x = 120; x < 192; x++) {
  const v = y - 264, u = x - 120, tampa = v < 13, recuo = !tampa && v < 42 && (u < 3 || u > 68);
  if (recuo) { blocos.px(x, y, PEDRA[1]); continue; }
  const arco = !tampa && v > 17 && v < 41 && ((u - 6) % 15) < 11 && u > 5 && u < 66 && (v > 23 || Math.hypot(((u - 6) % 15) - 5, v - 23) < 5.6);
  blocos.px(x, y, tampa ? (v === 4 || v === 5 ? tom(OURO, 0.7 - 0.2 * (v - 4)) : tom(PEDRA, (v === 0 ? 0.98 : 0.74 - 0.03 * v) + 0.06 * noise2(x / 7, v / 2, 1513))) : arco ? tom(FRIA, 0.22 + 0.2 * (((u - 6) % 15) > 3 && ((u - 6) % 15) < 8 && v > 24 ? 1 : 0)) : tom(PEDRA, (v > 41 ? 0.62 : 0.52) - 0.002 * u - (v === 13 ? 0.34 : 0)));
}
// o monumento: um bloco alto com uma cruz e um nome que ninguém lê mais
alvenaria(blocos, [264, 204, 300, 312], () => true, { semente: 1514, pedra: PEDRA, fria: PEDRA, base: 0.56, alto: [26, 28], largo: [35, 36], luz: (x) => 0.16 * smooth(290, 266, x) - 0.06 });
for (let v = 0; v < 7; v++) for (let x = 261; x < 303; x++) blocos.px(x, 204 + v, tom(PEDRA, (v === 0 ? 0.98 : v < 5 ? 0.76 : 0.24) - 0.003 * (x - 261)));
for (let v = 0; v < 30; v++) for (let u = -10; u <= 10; u++) if (Math.abs(u) < 2 || (v > 7 && v < 12)) blocos.px(282 + u, 218 + v, tom(OURO, 0.74 - 0.03 * u - 0.012 * v));
for (let l = 0; l < 4; l++) for (let u = 0; u < 22 - l * 3; u++) if ((u * 7 + l * 5) % 11 > 2) blocos.px(271 + l + u, 258 + l * 7, PEDRA[2]);
for (let v = 0; v < 9; v++) for (let x = 262; x < 302; x++) if (v > 1 || (x > 263 && x < 300)) blocos.px(x, 303 + v, tom(PEDRA, v === 0 ? 0.8 : 0.5 - 0.02 * v));
// a tribuna do fantasma
for (let y = 132; y < 156; y++) for (let x = 396; x < 468; x++) { const v = y - 132, dente = v > 14 && (x - 396) % 12 > 7; blocos.px(x, y, dente ? PEDRA[1] : tom(PEDRA, (v === 0 ? 0.98 : v < 5 ? 0.78 : v === 5 ? 0.28 : v < 14 ? 0.56 : v === 14 ? 0.22 : 0.44) - 0.0016 * (x - 396) + 0.06 * noise2(x / 8, v / 3, 1515))); }
for (let v = 0; v < 26; v++) for (let u = 0; u < 40 * (1 - v / 26) ** 1.6; u++) fundo.px(467 - u, 156 + v, tom(PEDRA, 0.4 - 0.008 * v));
hera(blocos, [396, 134, 468, 158], (x) => 0.4 * smooth(420, 466, x) - 0.06, HERA, { semente: 1516, base: 0.4 });
for (const [x0, x1, y] of [[8, 116, 312], [306, 466, 312]]) musgo(blocos, x0, x1, () => y, HERA, { semente: 1520 + x0, grosso: 2, fios: 0.1 });
for (const [x, y] of TOCHAS) iluminar(blocos, x, y - 6, 100, hex("#2ec8c0"), 0.4, { base: 0.12 });
iluminar(blocos, 176, 250, 80, hex("#c8d8ea"), 0.4, { base: 0.12 });

// ------------------------------------------------------------ 3. o fogo azul, a névoa e o fantasma
const tocha = folhaDeQuadros(8, 8, [0, 0, 18, 26], (i) => { const t = new Tela(18, 26), f = (TAU * i) / 8; for (let v = 0; v < 24; v++) { const k = v / 24, l = 5.6 * Math.sin(Math.PI * (0.18 + 0.82 * k)) ** 0.8 * (1 - 0.3 * k), o = 2.4 * k * Math.sin(f + k * 5); for (let u = -Math.round(l); u <= l; u++) if (k < 0.7 || rand(u + 9, v, i) < (1 - k) * 2.6) t.px(9 + u + o, 25 - v, tom(FOGO, 0.96 - 0.62 * k - 0.32 * Math.abs(u / (l + 0.1)))); } return t; });
const nevoa = new Tela(W, 60);
for (const [x, l, s] of [[60, 190, 1], [200, 200, 2], [340, 190, 3], [450, 170, 4]]) nuvem((X, Y, k, q) => { const x = ((Math.floor(X) % W) + W) % W, y = Math.round(58 - (58 - Y) * 0.6), f = degrau(0.34 * clamp(q / 0.7), 7, x, y); if (f > (nevoa.ler(x, y) >>> 24) / 255) nevoa.px(x, y, rgba(tom(FOGO, 0.3 + 0.4 * k), f)); }, x, 58, l, 44, { n: 12, semente: 1530 + s });
const ALMA = rampa("#1a6a7c", "#2c98a0", "#5ecabc", "#a4ecd8", "#e0fff4", "#ffffff");
const fantasma = folhaDeQuadros(8, 8, [0, 0, 40, 46], (i) => {
  const t = new Tela(40, 46), f = (TAU * i) / 8, dy = 2 * Math.sin(f);
  esculpe(t, { caixa: [6, 8, 34, 46], em: (x, y) => { const v = (y - 12 - dy) / 30, l = v < 0 ? 0 : 7.4 + 3.4 * v + 1.4 * Math.sin(v * 7 - f) * v, fim = 0.8 + 0.2 * Math.sin(x * 0.9 + f); return v > 0 && v < fim && Math.abs(x - 19 - 2 * v * Math.sin(f * 1 + 1)) < l ? [(x - 19) / l, 0.1, 0.7] : null; } }, ALMA, { base: 0.2, forca: 0.7 });
  esculpe(t, elipse(19, 13 + dy, 7.6, 8), ALMA, { base: 0.26, forca: 0.7 });
  esculpe(t, membro([13, 24 + dy, 3], [5, 27 + dy, 2.4]), ALMA, { base: 0.3 });
  for (const s of [-1, 1]) for (let v = 0; v < (i === 4 ? 1 : 4); v++) for (let u = 0; u < 2; u++) t.px(18 + s * 3 + u, 11 + dy + v + (i === 4 ? 2 : 0), PEDRA[1]);
  for (let u = -1; u <= 1; u++) t.px(19 + u, 17 + dy, PEDRA[2]);
  contorno(t, rgba(ALMA[1], 0.9));
  t.cada((x, y, c) => (c ? rgba(c, (y > 30 + dy ? 0.8 - 0.05 * (y - 30 - dy) : 0.82) * ((c >>> 24) / 255)) : undefined));
  for (let v = 0; v < 9; v++) for (let u = -3; u <= 3; u++) t.px(4 + u + 1, 29 + dy + v, v === 0 || v === 8 || Math.abs(u) === 3 ? OURO[2] : FOGO[4 - (v > 5 ? 1 : 0)]);
  linha(t, [[5, 26 + Math.round(dy)], [5, 28 + Math.round(dy)]], OURO[3]);
  return t;
});
fundo.cada((x, y, c) => (casca(x, y) ? undefined : mix(c, PEDRA[0], 0.12)));

salvarCena("2-5-direita/1", "Cripta Esquecida", { fundo, luar, blocos, tocha, fantasma, nevoa }, {
  pista: "No cemitério, a porta de grades está só encostada. Desça.",
  atras: [
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "tocha", quadros: 8, colunas: 8, porSegundo: 9, em: TOCHAS.map(([x, y], i) => [x - 9, y - 24, i * 0.37]) },
    { tipo: "luzes", cor: "2ec8c0", forca: 0.5, treme: 0.18, em: TOCHAS.map(([x, y]) => [x, y - 10, 54]) },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "luzes", cor: "a4ecd8", forca: 0.34, treme: 0.08, em: [[414, 106, 44]] },
    { tipo: "quadros", arquivo: "fantasma", quadros: 8, colunas: 8, porSegundo: 5, em: [[394, 84, 0]] },
    { tipo: "imagem", arquivo: "luar", soma: true, pulso: [0.7, 1, 9] },
  ],
  frente: [
    { tipo: "imagem", arquivo: "nevoa", y: 262, corre: 6 },
    { tipo: "particulas", n: 26, semente: 53, area: [20, 60, 440, 250], vx: 1, vy: -4, balanco: [12, 8], tamanho: [1, 1], cores: ["6ee8cc", "d2fff0"], pisca: 4, halo: 6, forca: 0.8, soma: true },
  ],
});
