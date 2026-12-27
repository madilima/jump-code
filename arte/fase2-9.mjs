// Pinta o cenário da fase 2-9: um farol no meio do mar, numa noite de lua cheia, ao lado das ruínas de um aqueduto.
//   node arte/fase2-9.mjs            grava as camadas em src/main/resources/cenario/2-9
//   node arte/fase2-9.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, cabo, clamp, curva, degrau, fbm, folhaDeQuadros, H, hera, hex, iluminar, lerp, luma, mapa, massa, mix, musgo, noise, noise2,
  nuvem, pinheiro, pisos, poligono, rampa, rand, rgba, rochas, salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { esculpe, membro } from "./escultura.mjs";
import { ceuEmFaixas, disco, estrelado, ilha } from "./pecas.mjs";

const NOITE = rampa("#0b1033", "#121945", "#1a2558", "#24346c", "#324883", "#46639c", "#6486b8", "#8fb0d4", "#c2d9ec");
const NUVEM = rampa("#1a2456", "#24336c", "#334a86", "#4a669f", "#6b8abc", "#98b4d8", "#cfe0f0");
const PEDRA = rampa("#0b0f26", "#151c3a", "#222c50", "#333f68", "#4a5882", "#66769c", "#8a9ab8", "#b4c2d4", "#e2eaf0");
const CAL = rampa("#1c2650", "#2f3c6a", "#4a5a88", "#6e80a8", "#97a8c6", "#c0cfe0", "#e6eef4");
const FAIXA = rampa("#140c30", "#24123e", "#3c1a4c", "#5c2858", "#803c66", "#a65a78");
const MADEIRA = rampa("#0a0a1e", "#14132e", "#232040", "#373054", "#50466a", "#706484", "#9a8ea6");
const LUME = rampa("#7a3a24", "#c4702c", "#f2a63c", "#ffd468", "#fff2b4", "#fffdf0");
const MUSGO = rampa("#0a1628", "#12243a", "#1c364c", "#2a4c5e", "#3e6874", "#5c8a8c");
const AGUA = rampa("#0a0e2c", "#10173e", "#182250", "#223064", "#30467e", "#46629a", "#6c8cba", "#a4c0dc", "#e8f2fa");

const solido = mapa("2-9/2"), LUA = [280, 92], LAMPADA = [162, 64], MAR = 318;

// ------------------------------------------------------------ 1. a lua, as nuvens e a costa distante
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - LUA[0], y + 0.5 - LUA[1]);
  if (d < 37) return tom(NOITE, degrau(0.97 - 0.13 * smooth(-0.05, 0.4, noise2(x / 13, y / 11, 1201)) - 0.05 * smooth(24, 37, d), 14, x, y));
  if (y < 250 && rand(x, y, 1202) < 0.0035) return rgba(NOITE[8], 0.35 + 0.65 * rand(x, y, 1203));
  return tom(NOITE, degrau(clamp(0.05 + 0.34 * smooth(0, 310, y) + 0.32 * Math.exp(-(d - 37) / 40) + 0.08 * fbm(x / 70, y / 30, 1204), 0, 0.999), 20, x, y));
});
ceu.cada((x, y, c) => (c >>> 24 < 255 ? mix(tom(NOITE, 0.05 + 0.3 * smooth(0, 310, y)), hex("#dcebf8"), (c >>> 24) / 255) : undefined));
const faixa = (lista) => { const t = new Tela(W, H); for (const [x, base, l, a, s] of lista) nuvem((X, Y, k, q) => { const x = ((Math.floor(X) % W) + W) % W, y = Math.floor(Y), f = degrau(clamp(q / 0.4) * smooth(base + 1, base - 16, y), 6, x, y), lua = 0.24 * Math.exp(-Math.hypot(x - LUA[0], y - LUA[1]) / 110); if (f > (t.ler(x, y) >>> 24) / 255) t.px(x, y, rgba(tom(NUVEM, k - 0.16 + lua), f)); }, x, base, l, a, { n: 15, semente: s, claro: 0.66 }); return t; };
const nuvens = faixa([[40, 206, 190, 70, 1211], [430, 196, 210, 96, 1212], [330, 236, 190, 60, 1213], [180, 246, 200, 54, 1214]]);
const longe = new Tela(W, H), costa = (x) => 300 - 34 * smooth(60, 0, x) - 40 * smooth(380, 470, x) + 6 * noise(x / 22, 1221);
for (let x = 0; x < W; x++) for (let y = Math.round(costa(x)); y < MAR; y++) longe.px(x, y, tom(NOITE, 0.22 + 0.08 * smooth(costa(x) + 5, costa(x), y) + 0.05 * noise2(x / 7, y / 4, 1222)));
for (let i = 0; i < 46; i++) { const x = rand(i, 1223) * W; if (x < 110 || x > 330) pinheiro((X, Y, k) => longe.px(X, Y, tom(NOITE, 0.14 + 0.2 * k)), x, Math.round(costa(x)) + 3, 12 + 16 * rand(i, 1224), 8 + 5 * rand(i, 1225), i, { lado: -1 }); }
// o aqueduto que ainda está de pé, lá longe, e uma casa com as janelas acesas
for (let x = 214; x < 420; x++) for (let y = 270; y < MAR; y++) { const u = ((x - 214) % 23) - 11.5, arco = y > 279 && Math.hypot(u / 8, Math.min(0, y - 288) / 9) < 1; if (!arco) longe.px(x, y, tom(NOITE, (y < 273 ? 0.46 : 0.3) - 0.004 * u + 0.05 * noise2(x / 3, y / 3, 1226))); }
for (const [x, y, l, a] of [[54, 240, 40, 44], [70, 222, 16, 40]]) for (let v = -Math.round(l * 0.5); v < a; v++) for (let u = -Math.round(l / 2 + (v < 0 ? v * 0.9 + 3 : 0)); u < l / 2 + (v < 0 ? v * 0.9 + 3 : 0); u++) longe.px(x + u, y + v, tom(NOITE, v < 0 ? 0.16 : 0.26 - 0.1 * (u / l)));
const JANELAS = [[42, 252], [54, 252], [66, 258], [69, 232], [42, 266], [56, 268]];
for (const [x, y] of JANELAS) for (let v = 0; v < 4; v++) for (let u = 0; u < 3; u++) longe.px(x + u, y + v, LUME[2 + (v < 2)]);

// ------------------------------------------------------------ 2. atrás: a casa da lâmpada, o guindaste, as pernas do cais e os pilares do aqueduto
const fundo = new Tela(W, H);
rochas(fundo, [60, 290, 262, H], (x, y) => y > 334 - 30 * Math.exp(-(((x - 160) / 62) ** 2)) + 6 * noise(x / 8, 1231), { semente: 1232, pedra: PEDRA, tam: [15, 10], base: 0.24 });
// a lâmpada atrás dos vidros, a cúpula e a grade da varanda
for (let y = 34; y < 96; y++) for (let x = 134; x < 190; x++) { const u = (x - 134) % 14, ferro = u < 2 || x > 187 || y < 37 || y > 86 || y === 62; const d = Math.hypot((x + 0.5 - LAMPADA[0]) / 1.2, y + 0.5 - LAMPADA[1]); fundo.px(x, y, ferro ? tom(MADEIRA, 0.2 + 0.3 * Math.exp(-d / 18)) : tom(LUME, degrau(clamp(1.02 - d / 40), 10, x, y))); }
for (let y = 8; y < 36; y++) { const v = (36 - y) / 28, l = 34 * Math.sqrt(Math.max(0, 1 - v * v * 0.98)); for (let x = Math.ceil(162 - l); x < 162 + l; x++) { const u = (x - 162) / l; fundo.px(x, y, tom(FAIXA, 0.66 - 0.4 * u - 0.2 * (1 - v) + (Math.abs((u * 3.2) % 1) < 0.12 ? -0.16 : 0))); } }
for (let y = -4; y < 10; y++) for (let u = -1; u <= 1; u++) fundo.px(162 + u, y, tom(PEDRA, 0.7 - 0.2 * u)); for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u, v) < 3.5) fundo.px(162 + u, 6 + v, tom(PEDRA, 0.8 - 0.1 * (u + v) / 2));
for (let x = 98; x < 227; x++) for (const y of [80, 81, 88]) fundo.px(x, y, tom(MADEIRA, y === 80 ? 0.8 : 0.46)); for (let x = 98; x < 227; x += 9) for (let y = 78; y < 96; y++) for (let u = 0; u < 2; u++) fundo.px(x + u, y, tom(MADEIRA, 0.6 - 0.2 * u));
// o guindaste que segura a carga
const viga = (x0, y0, x1, y1, g) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) for (let v = 0; v < g; v++) fundo.px(lerp(x0, x1, i / n), lerp(y0, y1, i / n) + v, tom(MADEIRA, 0.7 - 0.11 * v)); };
viga(200, 160, 262, 130, 4); viga(200, 126, 286, 126, 5);
cabo(fundo, 270, 130, 244, 169, MADEIRA[5]); cabo(fundo, 270, 130, 296, 169, MADEIRA[5]); cabo(fundo, 270, 130, 270, 169, MADEIRA[4]);
for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) if (Math.hypot(u, v) < 4.4) fundo.px(270 + u, 132 + v, tom(MADEIRA, Math.hypot(u, v) < 1.5 ? 0.1 : 0.7 - 0.05 * (u + v)));
for (const x of [258, 286, 314]) for (let y = 322; y < H; y++) for (let u = -3; u <= 3; u++) fundo.px(x + u, y, tom(MADEIRA, 0.5 - 0.06 * u - 0.2 * smooth(326, 352, y)));
const pilar = (x0, x1, y0, s, k) => alvenaria(fundo, [x0, y0, x1, H], () => true, { semente: s, pedra: PEDRA, fria: PEDRA, base: 0.34, alto: [12, 16], largo: [16, 26], luz: (x, y) => 0.16 * smooth(x0 + 12, x0, x) - 0.12 * smooth(x1 - 14, x1, x) - k * smooth(300, 340, y) });
pilar(344, 388, 58, 1241, 0.1); pilar(414, 450, 250, 1242, 0.1);
for (const [x, y, d, l] of [[344, 60, -1, 20], [388, 60, 1, 20], [414, 252, -1, 6], [450, 252, 1, 6]]) for (let v = 0; v < l * 1.5; v++) for (let u = 0; u < l * (1 - Math.sqrt(1 - (1 - v / (l * 1.5)) ** 2) * 1) + 0 * v; u++) fundo.px(x + d * u - (d < 0 ? 1 : 0), y + v, tom(PEDRA, d < 0 ? 0.5 : 0.24));
for (const y of [138, 236]) for (let x = 340; x < 392; x++) for (let v = 0; v < 7; v++) fundo.px(x, y + v, tom(PEDRA, (v === 0 ? 0.66 : v === 6 ? 0.1 : 0.42) - 0.003 * (x - 340)));
hera(fundo, [340, 60, 392, 320], (x, y) => 0.4 * smooth(0.2, 0.7, noise2(x / 20, y / 44, 1243)) * smooth(320, 260, y), MUSGO, { semente: 1244, base: 0.4 });

// ------------------------------------------------------------ 3. o mar, com o caminho da lua
const mar = new Tela(W, H);
for (let y = MAR; y < H; y++) for (let x = 0; x < W; x++) {
  const d = y - MAR, X = clamp(Math.round(x + 3 * noise2(x / 15, y / 2, 1251)), 0, W - 1), c = longe.ler(X, MAR - 1 - Math.round(d * 1.5)) || ceu.ler(X, MAR - 60 - d * 3);
  const lua = Math.exp(-(((x - LUA[0]) / (12 + d * 1.3)) ** 2)) * smooth(-0.15, 0.45, noise2(x / 8, y / 1.3, 1252)), farol = 0.4 * Math.exp(-(((x - 162) / 40) ** 2)) * smooth(0, 0.5, noise2(x / 7, y / 1.3, 1253));
  mar.px(x, y, mix(tom(AGUA, clamp(0.1 + 0.5 * luma(c) + 0.62 * lua + (noise2(x / 22, y / 1.5, 1254) > 0.32 ? 0.08 : 0) - 0.003 * d, 0, 0.999)), LUME[2], farol));
}

// ------------------------------------------------------------ 4. o que é sólido
const blocos = new Tela(W, H), viva = massa((x, y) => solido(x, y) && x > 312, { semente: 1261, lado: 1.4, desce: 3, come: 1.6 });
// a torre, caiada em faixas; a luz da lua vem da direita
const faixas = (y) => Math.floor((y - 120) / 34) % 2 === 1;
for (const [r, qual, s] of [[CAL, false, 1262], [FAIXA, true, 1263]]) alvenaria(blocos, [120, 120, 204, H], (x, y) => faixas(y + 2 * noise(x / 9, 1264)) === qual, { semente: s, pedra: r, fria: r, base: qual ? 0.5 : 0.56, alto: [8, 11], largo: [13, 20], junta: 0.07, luz: (x, y) => 0.24 * smooth(146, 198, x) - 0.24 * smooth(140, 120, x) - 0.2 * smooth(134, 120, y) - 0.12 * smooth(300, 350, y) });
for (const [x, y] of [[176, 150], [148, 214], [176, 276]]) { const f = vao(x, y + 7, 6, 7, y + 22); for (let v = y; v < y + 22; v++) for (let u = x - 7; u < x + 7; u++) if (f(u, v)) blocos.px(u, v, u === x || v === y + 12 ? MADEIRA[2] : tom(LUME, 0.72 - 0.02 * (v - y))); aduelas(blocos, x, y + 7, 6, 7, 4, 7, { semente: 1265 + y, pedra: CAL, base: 0.7, chave: false }); for (let u = -10; u <= 10; u++) for (let v = 0; v < 3; v++) blocos.px(x + u, y + 22 + v, tom(CAL, 0.8 - 0.24 * v)); }
// a varanda da lâmpada
for (let y = 96; y < 120; y++) for (let x = 96; x < 228; x++) { const v = y - 96, dente = v > 14 && (x - 96) % 22 > 13; if (v > 20 && (x < 100 || x > 223)) continue; blocos.px(x, y, dente && v > 16 ? tom(PEDRA, 0.1) : tom(CAL, (v === 0 ? 0.96 : v < 5 ? 0.74 : v === 5 ? 0.3 : v < 13 ? 0.56 : v === 13 ? 0.26 : 0.42) + 0.14 * smooth(130, 220, x) - 0.12 + 0.05 * noise2(x / 9, y / 3, 1266))); }
// o cais e a carga suspensa: tábuas
const tabuas = (x0, x1, y, s) => { for (let x = x0; x < x1; x++) { const i = Math.floor((x - x0) / 9), u = (x - x0) % 9; for (let v = 0; v < 24; v++) if (v < 11 || (v < 22 && x > x0 && x < x1 - 1) || (x - x0) % 28 > 19) blocos.px(x, y + v, tom(MADEIRA, v < 11 ? (u === 8 ? 0.1 : 0.72 - 0.03 * v + 0.14 * (rand(i, s) - 0.5) + 0.08 * noise2(u / 2, v / 5 + i, s) + (v === 0 ? 0.2 : 0)) : v < 22 ? 0.46 - 0.024 * (v - 11) - (v === 11 ? 0.22 : 0) : 0.2)); } };
tabuas(252, 324, 300, 1271); tabuas(240, 300, 168, 1272);
// o alto dos dois pilares
alvenaria(blocos, [320, 30, W, 270], (x, y) => viva.acima(x, y) > 0, { semente: 1273, pedra: PEDRA, fria: PEDRA, base: 0.56, alto: [10, 13], largo: [15, 24], luz: (x, y) => (viva.acima(x, y) < 3 ? 0.22 : 0) - 0.12 * smooth(8, 24, viva.acima(x, y)) + 0.08 * smooth(400, 324, x) });
for (const [x0, x1, y] of [[326, 406, 36], [410, 454, 228]]) musgo(blocos, x0, x1, () => y, MUSGO, { semente: 1274 + y, grosso: 2.6, fios: 0.24, luz: () => 0.14 });
iluminar(blocos, LUA[0], LUA[1], 210, hex("#bcd6f2"), 0.36, { base: 0.12 });
iluminar(blocos, LAMPADA[0], LAMPADA[1], 90, hex("#ffc45a"), 0.6, { base: 0.16 });
for (const [x, y] of [[258, 292], [316, 292]]) { for (let v = 0; v < 9; v++) for (let u = -3; u <= 3; u++) fundo.px(x + u, y - 1 + v, tom(MADEIRA, 0.62 - 0.08 * u - (v === 3 ? 0.2 : 0))); }

// ------------------------------------------------------------ 5. o facho que dá voltas, o barco e uma visita debaixo d'água
const VOLTA = 20;
const facho = folhaDeQuadros(VOLTA, 5, [0, 0, W, 128], (i) => {
  const t = new Tela(W, 128), a = (TAU * i) / VOLTA, c = Math.cos(a), s = Math.sin(a), alcance = 330 * Math.abs(c), frente = clamp(s) ** 3;
  for (let y = 0; y < 128; y++) for (let x = 0; x < W; x++) {
    const d = (x + 0.5 - LAMPADA[0]) * Math.sign(c || 1), l = 7 + d * (0.1 + 0.07 * s), v = Math.abs(y + 0.5 - LAMPADA[1]) / l, r = Math.hypot(x + 0.5 - LAMPADA[0], y + 0.5 - LAMPADA[1]);
    const k = Math.max(d > 0 && d < alcance && v < 1 ? 0.5 * (1 - v ** 2) * (1 - d / alcance) ** 0.8 * (0.55 + 0.25 * s) : 0, frente * 0.6 * clamp(1 - r / 60) ** 1.4), f = degrau(k, 14, x, y);
    if (f > 0) t.px(x, y, rgba(LUME[4], f));
  }
  return t;
});
const barco = folhaDeQuadros(8, 8, [0, 0, 60, 34], (i) => {
  const t = new Tela(60, 34), dy = Math.round(1.4 * Math.sin((TAU * i) / 8)), inclina = 0.03 * Math.cos((TAU * i) / 8);
  for (let v = 0; v < 13; v++) { const l = 26 - v * 0.9 - (v > 8 ? (v - 8) * 2 : 0); for (let u = -Math.round(l); u < l; u++) t.px(30 + u, 16 + v + dy + u * inclina - 4 * (Math.abs(u) / 27) ** 3, tom(MADEIRA, v < 2 ? 0.86 : v % 4 === 1 ? 0.24 : 0.56 - 0.02 * v - 0.004 * u)); }
  for (let k = 0; k < 24; k++) t.px(38 + k * 0.7, 12 + dy + k * 0.5, MADEIRA[5]);
  for (let v = 0; v < 9; v++) for (let u = -3; u <= 3; u++) t.px(17 + u, 8 + v + dy, v === 0 || v === 8 || Math.abs(u) === 3 ? MADEIRA[1] : LUME[3 + (v < 5)]);
  return t;
});
const BRACO = rampa("#1a0c34", "#34164e", "#5a2768", "#8a4482", "#c07aa4", "#f0bcd0");
const braco = folhaDeQuadros(12, 6, [0, 0, 44, 48], (i) => {
  const t = new Tela(44, 48), k = Math.sin((Math.PI * (i + 0.5)) / 12), h = 40 * k, o = Math.sin(i * 0.9) * 5;
  if (k > 0.1) { esculpe(t, membro([20, 60, 6], [20 + o * 0.3, 50 - h * 0.5, 5], [22 + o, 48 - h, 3.2], [28 + o * 1.4, 46 - h * 1.05, 1.6]), BRACO, { base: 0.2 }); for (let j = 0; j < 5; j++) { const y = 46 - h * (0.12 + 0.17 * j); if (y < 46) t.px(23 + o * (0.3 + 0.14 * j) + 1, y, BRACO[5]); } }
  for (let u = -14; u <= 14; u++) if (rand(u, i, 1281) < 0.7) t.px(20 + u, 46 + (Math.abs(u) > 8 ? 0 : 1), rgba(AGUA[7], 0.8 * (1 - Math.abs(u) / 16)));
  return t;
});

salvarCena("2-9/2", "Farol da Lua", { ceu, nuvens, longe, mar, fundo, blocos, facho, barco, braco }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "particulas", n: 26, semente: 91, area: [0, 0, 480, 190], vx: 0, vy: 0, balanco: [0, 0], tamanho: [1, 2], cores: ["cfe0f0", "ffffff"], pisca: 3 },
    { tipo: "imagem", arquivo: "nuvens", corre: 2 },
    { tipo: "imagem", arquivo: "longe" },
    { tipo: "luzes", cor: "ffb347", forca: 0.4, treme: 0.1, em: JANELAS.map(([x, y]) => [x + 1, y + 2, 11]) },
    { tipo: "imagem", arquivo: "mar" },
    { tipo: "quadros", arquivo: "braco", quadros: 12, colunas: 6, porSegundo: 5, em: [[64, 292, 1], [446, 298, 8]], voo: { x: 0, y: 0, dura: 2.4, pausa: 11 } },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "barco", quadros: 8, colunas: 8, porSegundo: 4, em: [[326, 304, 0]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "luzes", cor: "ffd468", forca: 0.55, treme: 0.05, em: [[...LAMPADA, 70], [176, 162, 26], [148, 226, 26], [176, 288, 26]] },
  ],
  frente: [
    { tipo: "quadros", arquivo: "facho", quadros: VOLTA, colunas: 5, porSegundo: 5, em: [[0, 0, 0]] },
    { tipo: "particulas", n: 14, semente: 92, area: [0, 316, 480, 44], vx: 2, vy: 0, balanco: [4, 1], tamanho: [1, 2], cores: ["cfe0f0", "98b4d8"], pisca: 2 },
  ],
});

// ============================================================ o primeiro andar: as rochas e o naufrágio
{
  const [ultimo, segundo, terceiro, rochedo, primeiro] = pisos("2-9/1"), f = new Tela(W, H), b = new Tela(W, H), MAR = 296, lua = [180, 74];
  const noite = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 420, semente: 2301, clarao: [lua[0], lua[1], 120, 0.4] }); estrelado(noite, 120, ["#c2d9ec", "#ffffff"], { semente: 2302, y1: 230 }); disco(noite, lua[0], lua[1], 26, [...NOITE.slice(6), hex("#f2f8ff")], { semente: 2303, halo: 3, forca: 0.5 });
  for (const [cx, y, l, a, s] of [[330, 270, 220, 60, 2304], [60, 262, 180, 44, 2305], [450, 230, 150, 40, 2306]]) nuvem((X, Y, k) => noite.px(X, Y, mix(noite.ler(X, Y) || NOITE[2], tom(NUVEM, k), 0.7)), cx, y, l, a, { n: 14, semente: s });
  // o mar, com o caminho de luz da lua
  const agua = new Tela(W, H).cada((x, y) => { if (y < MAR) return 0; const v = y - MAR, onda = noise2(x / (9 + v * 0.3), y / 1.7, 2311), luz = Math.exp(-(((x - lua[0]) / (16 + v * 0.7)) ** 2)); return tom(AGUA, degrau(clamp(0.2 + 0.1 * smooth(60, 0, v) + 0.12 * onda + (onda > 0.1 ? 0.5 * luz : 0)), 18, x, y)); });
  // o casco de um navio partido, encalhado
  const casco = new Tela(W, H); poligono(casco, [[312, 330], [330, 268], [350, 262], [420, 262], [470, 226], [476, 236], [452, 330]], (x, y) => tom(MADEIRA, clamp(0.4 - 0.1 * smooth(270, 330, y) + 0.1 * noise2(x / 14, y / 1.6, 2321) - ((y + Math.round((x - 312) * 0.12)) % 8 === 0 ? 0.18 : 0))));
  for (let i = 0; i < 6; i++) curva([[346 + i * 17, 300, 2.6], [340 + i * 17, 272, 2.4], [352 + i * 17, 236 - 5 * (i % 2), 1.6]]).forEach(([x, y, g]) => { for (let u = -g; u <= g; u++) casco.px(x + u, y, tom(MADEIRA, 0.5 - 0.1 * u)); }); curva([[392, 262, 4], [404, 200, 3.4], [424, 150, 2.6]]).forEach(([x, y, g]) => { for (let u = -g; u <= g; u++) casco.px(x + u, y, tom(MADEIRA, 0.56 - 0.1 * u)); });
  for (let v = 0; v < 48; v++) for (let u = 0; u < 34 - v * 0.3; u++) if (noise2(u / 5, v / 5, 2322) < 0.3) casco.px(410 - v * 0.24 + u, 178 + v + Math.sin(u / 5) * 2, tom(CAL, clamp(0.42 - 0.01 * u + 0.1 * Math.sin(u / 3)))); cabo(casco, 424, 152, 474, 228, MADEIRA[1], 6); cabo(casco, 422, 156, 348, 262, MADEIRA[1], 6);
  f.colar(casco.cada((x, y, c) => (c ? mix(c, NOITE[2], 0.3) : 0)));
  // o rochedo com a gruta acesa por dentro, e pedras com espuma
  const gruta = (x, y) => y > 300 - 26 * Math.sqrt(clamp(1 - ((x - 170) / 36) ** 2)) && Math.abs(x - 170) < 36;
  rochas(b, [rochedo.x0, rochedo.y, rochedo.x1, H], (x, y) => x >= rochedo.x0 + 1 + 2 * noise(y / 8, 2331) && x < rochedo.x1 - 1 + 2 * noise(y / 9, 2332), { semente: 2333, pedra: PEDRA, tam: [18, 15], base: 0.42, luz: (x, y) => 0.2 * smooth(230, 100, x) + 0.16 * smooth(244, 228, y) - 0.14 * smooth(270, H, y) });
  for (let y = 270; y < H; y++) for (let x = 130; x < 210; x++) if (gruta(x, y)) b.px(x, y, tom(LUME, clamp(0.06 + 0.5 * Math.exp(-(((x - 178) / 18) ** 2) - ((y - 318) / 22) ** 2) + 0.05 * noise2(x / 4, y / 4, 2334)))); musgo(b, rochedo.x0, rochedo.x1, rochedo.y, MUSGO, { semente: 2335, grosso: 3, fios: 0.1 });
  for (const [x, y, l, a, s] of [[56, 300, 60, 60, 2341], [250, 326, 46, 34, 2342], [6, 330, 50, 30, 2343], [452, 322, 60, 38, 2344]]) rochas(f, [x - l / 2, y - 10, x + l / 2, H], (X, Y) => Y > y + a * ((X - x) / (l / 2)) ** 2 + 3 * noise(X / 5, s), { semente: s, pedra: PEDRA, tam: [12, 10], base: 0.34 });
  for (const [p, s, a] of [[ultimo, 2351, 30], [segundo, 2352, 28], [terceiro, 2353, 28], [primeiro, 2354, 18]]) { ilha(b, f, p, { pedra: PEDRA, topo: MUSGO, semente: s, ponta: a, claro: 0.5, lamina: 3 }); }
  const espuma2 = folhaDeQuadros(8, 4, [0, 0, 480, 34], (i) => { const t = new Tela(480, 34); for (const [x0, x1, y] of [[84, 250, 26], [22, 92, 25], [306, 470, 27], [252, 318, 27]]) for (let x = x0; x < x1; x++) { const h = 2 + 2.4 * Math.sin(x / 4 + (TAU * i) / 8) + 1.6 * noise(x / 3, 2361); for (let v = 0; v < h; v++) t.px(x, y - v + 1.5 * Math.sin(x / 13 + (TAU * i) / 8), rgba(AGUA[v < 1 ? 7 : 8], 0.8 - v * 0.14)); } return t; });
  const raso = new Tela(W, H).cada((x, y) => (y < 334 ? 0 : rgba(agua.ler(x, y), 0.72 + 0.28 * smooth(334, 352, y)))); // cobre o pé das pedras
  salvarCena("2-9/1", "Farol da Lua", { ceu: noite, nuvens, mar: agua, fundo: f, blocos: b, braco, raso, espuma: espuma2 }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "nuvens", corre: 2 }, { tipo: "imagem", arquivo: "mar" },
      { tipo: "quadros", arquivo: "braco", quadros: 12, colunas: 6, porSegundo: 5, em: [[60, 262, 3], [280, 268, 9]], voo: { x: 0, y: 0, dura: 2.4, pausa: 9 } },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" },
      { tipo: "luzes", cor: "ffb04a", forca: 0.4, treme: 0.2, em: [[176, 318, 46]] },
      { tipo: "particulas", soma: true, n: 14, semente: 159, area: [0, 280, 480, 70], vx: 4, vy: 0, balanco: [10, 4], tamanho: [1, 1], cores: ["a4c0dc", "e8f2fa"], pisca: 3, halo: 4, forca: 0.7 },
    ],
    frente: [{ tipo: "imagem", arquivo: "raso" }, { tipo: "quadros", arquivo: "espuma", quadros: 8, colunas: 4, porSegundo: 6, em: [[0, 310, 0]] }],
  });
}
