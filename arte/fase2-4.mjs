// Pinta o cenário da fase 2-4: as ruínas de um templo dentro do pântano, com um píer e o sol pálido na névoa.
//   node arte/fase2-4.mjs            grava as camadas em src/main/resources/cenario/2-4
//   node arte/fase2-4.mjs previa.png grava também uma prévia

import {
  H, Rng, TAU, Tela, W, aduelas, alvenaria, cipo, clamp, degrau, fbm, folhaDeQuadros, hera, hex, iluminar, luma, mapa, massa, mix, moita, musgo, noise, noise2,
  rampa, rand, rgba, salvarCena, smooth, tom, vao,
} from "./pincel.mjs";
import { cascaDe, fileira, galhada, mato, pintaGalhos, poda } from "./mata.mjs";

const AR = rampa("#2c3418", "#3c451f", "#4f5a28", "#667134", "#7f8942", "#9aa253", "#b5b968", "#cfcd80", "#e6e09d", "#f8f3c4");
const PEDRA = rampa("#0f120b", "#1a1f12", "#282f1b", "#394227", "#4d5834", "#667244", "#849058", "#a7b074", "#cdd198", "#ecebc2");
const FRIA = rampa("#0d130f", "#18211a", "#263329", "#36483a", "#4a614d", "#658064", "#88a283", "#b3c7a8");
const CASCA = rampa("#0b0b07", "#14150c", "#202213", "#2f321c", "#424627", "#5a5e35", "#787b48", "#9ea062");
const MADEIRA = rampa("#100d08", "#1e180e", "#302717", "#473a22", "#625131", "#806c44", "#a48d5e", "#c9b382");
const FOLHA = rampa("#0e160b", "#182512", "#26391a", "#385326", "#517334", "#729648", "#9dbb62", "#cbdc86");
const AGUA = rampa("#1c2415", "#29341c", "#3a4826", "#4f5f32", "#687842", "#859355", "#a9b06c", "#d2cf8c", "#f3ecb8");

const solido = mapa("2-4"), SOL = [112, 104], AGUA_Y = 318;

// ------------------------------------------------------------ 1. a névoa dourada e a mata alagada
const claro = (x, y) => clamp(0.3 + 0.36 * smooth(330, 90, y) + 0.36 * Math.exp(-Math.hypot(x - SOL[0], y - SOL[1]) / 105) + 0.1 * fbm(x / 60, y / 30, 601));
const ceu = new Tela(W, H).cada((x, y) => (Math.hypot(x + 0.5 - SOL[0], y + 0.5 - SOL[1]) < 27 ? tom(AR, 0.97) : tom(AR, degrau(claro(x, y), 20, x, y))));
const mata = new Tela(W, H), nevoa = (k) => (u, v, x, y) => tom(AR, degrau(clamp(claro(x, y) - k - 0.02 * u, 0, 0.999), 18, x, y));
fileira(mata, nevoa(0.07), { semente: 61, n: 15, base: AGUA_Y, raio: [4, 8], comp: [100, 160], nivel: 4 });
for (let i = 0; i < 34; i++) moita((x, y) => mata.px(x, y, nevoa(0.13)(0, 0, Math.floor(x), Math.floor(y))), rand(i, 602) * W, AGUA_Y - 8 - 24 * rand(i, 603), 24 + 20 * rand(i, 604), 14 + 12 * rand(i, 605), { n: 24, semente: 610 + i });
fileira(mata, nevoa(0.21), { semente: 62, n: 7, base: AGUA_Y + 4, raio: [9, 13], comp: [110, 160], nivel: 4 });

// ------------------------------------------------------------ 2. atrás: o templo, com os pilares que entram na água
const fundo = new Tela(W, H), ar = (c, x, y, f) => mix(c, tom(AR, claro(x, y) - 0.1), f);
const pilar = (x, y0, l, s, longe = 0.24) => {
  const t = new Tela(W, H);
  alvenaria(t, [x - l, y0, x + l, AGUA_Y + 6], () => true, { semente: s, pedra: PEDRA, fria: FRIA, base: 0.4, alto: [11, 15], largo: [2 * l, 2 * l + 1], luz: (X) => 0.2 * smooth(l, -l, X - x) - 0.1 });
  for (let v = 0; v < 6; v++) for (let u = -l - 2; u <= l + 2; u++) t.px(x + u, y0 + v, tom(PEDRA, (v ? 0.5 : 0.76) - 0.012 * u));
  t.cada((X, Y, c) => void (c && fundo.px(X, Y, ar(c, X, Y, longe))));
};
/** Uma parede com arcos, mais longe, que dá corpo à ruína. */
const muro = new Tela(W, H), arcos = [212, 262, 312].map((cx) => vao(cx, 226, 17, 19, AGUA_Y)), altos = [174, 204].map((cx) => vao(cx, 122, 9, 11, 156));
alvenaria(muro, [150, 96, 346, AGUA_Y + 4], (x, y) => y > (x < 226 ? 98 : 178) + 7 * noise(x / 11, 621) && x > 156 + 6 * noise(y / 13, 622) && x < 338 + 5 * noise(y / 12, 623) && ![...arcos, ...altos].some((f) => f(x, y)), { semente: 624, pedra: PEDRA, fria: FRIA, base: 0.42, luz: (x) => 0.12 * smooth(340, 150, x) });
for (const cx of [212, 262, 312]) aduelas(muro, cx, 226, 17, 19, 7, 9, { semente: 625 + cx, pedra: PEDRA, base: 0.52 });
for (const cx of [174, 204]) aduelas(muro, cx, 122, 9, 11, 5, 7, { semente: 626 + cx, pedra: PEDRA, base: 0.52 });
hera(muro, [150, 96, 346, 318], (x, y) => (muro.ler(x, y) ? 0.36 * smooth(0.1, 0.7, noise2(x / 40, y / 46, 627)) : 0), FOLHA, { semente: 628, base: 0.3 });
muro.cada((x, y, c) => void (c && fundo.px(x, y, ar(c, x, y, 0.3 + 0.24 * smooth(240, 320, y)))));
for (const [x, y, l, s] of [[348, 60, 9, 631], [398, 60, 9, 632], [456, 252, 14, 633], [192, 180, 9, 634], [312, 180, 9, 635], [154, 96, 7, 636]]) pilar(x, y, l, s);
// as duas árvores dos cantos, com barbas-de-velho penduradas
const canto = (x) => (x < W / 2 ? smooth(128, 50, x) : smooth(392, 446, x));
for (const [x, a, s, l] of [[8, -1.54, 641, 1], [474, -1.62, 643, -1]]) {
  const g = galhada(x, 380, a, 240, 25, { semente: s, nivel: 3, torto: 0.16, abre: 0.5, raizes: 6 });
  pintaGalhos(fundo, poda(g, canto), cascaDe(CASCA, { semente: s + 1, lado: l, base: 0.24, forca: 0.24 }));
  for (let i = 0; i < 15; i++) { const X = Math.abs((x < W / 2 ? 0 : W) - 100 * rand(i, s) ** 1.4); cipo(fundo, X, -4, 24 + 74 * rand(i, s, 1) * (1 - rand(i, s) * 0.7), FOLHA, s * 100 + i, 0.3); }
}
// as pernas do píer, com a corda do corrimão
for (const x of [292, 322, 352, 378]) for (let y = 324; y < H; y++) for (let u = -3; u <= 3; u++) fundo.px(x + u, y, tom(MADEIRA, 0.4 - 0.05 * u - 0.2 * smooth(326, 356, y)));
for (const x of [292, 334, 378]) for (let y = 280; y < 301; y++) for (let u = -2; u <= 2; u++) fundo.px(x + u, y, tom(MADEIRA, (y === 280 ? 0.8 : 0.5) - 0.07 * u));
for (let x = 292; x < 378; x++) { const k = ((x - 292) % 42) / 42; fundo.px(x, 285 + 7 * 4 * k * (1 - k), MADEIRA[6]); }

// ------------------------------------------------------------ 3. a água: o reflexo do que está atrás, em faixas que tremem
const agua = new Tela(W, H);
for (let y = AGUA_Y; y < H; y++)
  for (let x = 0; x < W; x++) {
    const d = y - AGUA_Y, X = clamp(Math.round(x + 2.4 * noise2(x / 14, y / 2, 651) * (1 + d / 12)), 0, W - 1), Y = AGUA_Y - 1 - Math.round(d * 2.1), c = fundo.ler(X, Y) || mata.ler(X, Y) || ceu.ler(X, Y);
    const brilho = Math.exp(-(((x - SOL[0]) / (16 + d)) ** 2)) * smooth(-0.1, 0.5, noise2(x / 9, y / 1.4, 652)), onda = noise2(x / 24, y / 1.6, 653) > 0.3 ? 0.08 : 0;
    agua.px(x, y, tom(AGUA, clamp(0.06 + 0.66 * luma(c) + 0.46 * brilho + onda - 0.004 * d, 0, 0.999)));
  }
for (let i = 0; i < 40; i++) { const x = rand(i, 654) * W, y = AGUA_Y + 5 + 34 * rand(i, 655), l = 4 + 6 * rand(i, 656); for (let u = -l; u <= l; u++) for (let v = 0; v < 2; v++) if (v || Math.abs(u) < l - 1) agua.px(x + u, y + v, tom(FOLHA, (v ? 0.36 : 0.66) + 0.1 * rand(i, 657))); if (i % 7 === 0) for (const [u, v, k] of [[0, -2, 7], [-1, -1, 6], [1, -1, 6], [0, -1, 7]]) agua.px(x + u, y + v, hex(k === 7 ? "#fff2d8" : "#e8b8a0")); }

// ------------------------------------------------------------ 4. o que é sólido
const blocos = new Tela(W, H), viva = massa((x, y) => solido(x, y) && y < 290, { semente: 661, lado: 1.4, desce: 3, come: 1.6 });
alvenaria(blocos, [0, 0, W, 290], (x, y) => viva.acima(x, y) > 0, { semente: 662, pedra: PEDRA, fria: FRIA, base: 0.56, alto: [10, 13], largo: [16, 28], luz: (x, y) => (viva.acima(x, y) < 3 ? 0.2 : 0) - 0.12 * smooth(8, 24, viva.acima(x, y)) + 0.06 * smooth(330, 150, x) - (viva.abaixo(x, y) < 3 ? 0.16 : 0) });
for (const [x0, x1, y] of [[182, 322, 167], [146, 214, 83], [326, 418, 47], [434, 478, 239]]) for (let x = x0; x < x1; x++) if (viva.acima(x, y)) { const m = (x - x0) % 12; if (m < 7) for (let v = 0; v < 6; v++) if (m === 0 || m === 6 || v === 0 || v === 5 || (m === 3 && v === 2)) blocos.px(x, y + v - 1, tom(PEDRA, 0.2)); }
for (let x = 288; x < 384; x++) { // o píer
  const i = Math.floor((x - 288) / 8), u = (x - 288) % 8;
  for (let v = 0; v < 24; v++) if (v < 10 || (v < 22 && x > 289 && x < 383) || x % 30 > 21) blocos.px(x, 300 + v, tom(MADEIRA, v < 10 ? (u === 7 ? 0.06 : 0.66 - 0.03 * v + 0.14 * (rand(i, 663) - 0.5) + 0.08 * noise2(u / 2, v / 5 + i, 664) + (v === 0 ? 0.2 : 0)) : v < 22 ? 0.42 - 0.025 * (v - 10) - (v === 10 ? 0.2 : 0) : 0.2));
}
hera(blocos, [140, 30, W, 270], (x, y) => (viva.acima(x, y) > 0 ? 0.34 * smooth(0.15, 0.7, noise(x / 17 + y / 90, 665)) : 0), FOLHA, { semente: 666, base: 0.36 });
for (const [x0, x1, y] of [[180, 324, 156], [144, 216, 72], [324, 420, 36], [432, W, 228], [288, 384, 300]]) musgo(blocos, x0 + 1, x1 - 1, () => y, FOLHA, { semente: 670 + y, grosso: y === 300 ? 1.6 : 3.2, fios: 0.24, luz: () => 0.06 });
iluminar(blocos, SOL[0], SOL[1], 300, hex("#f3e58c"), 0.34, { base: 0.1 });
for (const [x, y, c, s] of [[190, 182, 30, 1], [236, 182, 44, 2], [300, 182, 26, 3], [152, 98, 34, 4], [208, 97, 22, 5], [332, 62, 40, 6], [372, 62, 28, 7], [412, 62, 46, 8], [440, 254, 30, 9]]) cipo(blocos, x, y - 3, c, FOLHA, 680 + s, 0.42);

const relva = new Tela(W, H);
for (const [x0, x1, s] of [[0, 96, 1], [404, W, 2]]) mato(relva, x0, x1, (x) => H + 2 - 10 * smooth(x0 ? 404 : 96, x0 ? 470 : 20, x), 52, (k) => tom(FOLHA, 0.04 + 0.3 * k), { semente: 690 + s, falha: 0.3, inclina: 0.3, tufo: 9 });
// círculos que se abrem na água
const gota = folhaDeQuadros(8, 8, [0, 0, 34, 10], (i) => { const t = new Tela(34, 10), r = 2 + i * 2; for (let a = 0; a < TAU; a += 0.05) t.px(16.5 + r * Math.cos(a), 4.5 + r * 0.26 * Math.sin(a), rgba(AGUA[8], 0.8 - i * 0.1)); return t; });
const rng = new Rng(691), em = Array.from({ length: 7 }, () => [Math.round(rng.range(90, 400)), Math.round(rng.range(326, 348)), rng.range(0, 6)]);

salvarCena("2-4", "Pântano das Ruínas", { ceu, mata, fundo, agua, blocos, relva, gota }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "mata" },
    { tipo: "luzes", cor: "fff0a8", forca: 0.3, treme: 0.03, em: [[...SOL, 120]] },
    { tipo: "imagem", arquivo: "agua" },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "gota", quadros: 8, colunas: 8, porSegundo: 8, em, voo: { x: 0, y: 0, dura: 1, pausa: 4 } },
    { tipo: "imagem", arquivo: "blocos" },
  ],
  frente: [
    { tipo: "particulas", n: 30, semente: 41, area: [0, 120, 480, 230], vx: 4, vy: -2, balanco: [14, 9], tamanho: [1, 2], cores: ["f8f3c4", "cbdc86"], pisca: 3, halo: 7, forca: 0.7, soma: true },
    { tipo: "imagem", arquivo: "relva" },
  ],
});
