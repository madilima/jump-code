// Pinta o cenário da fase 2-1: uma floresta de pinheiros no fim da tarde, com o céu em fogo e um tronco caído.
//   node arte/fase2-1.mjs            grava as camadas em src/main/resources/cenario/2-1
//   node arte/fase2-1.mjs previa.png grava também uma prévia

import {
  H, Tela, W, cabo, clamp, degrau, fbm, folhaDeQuadros, hex, iluminar, mapa, massa, mix, musgo, noise, noise2, nuvem, rampa, rand,
  rgba, rochas, salvarCena, smooth, tom,
} from "./pincel.mjs";
import { arcoDoPortal, cascaDe, galhada, mato, pintaGalhos, riscaRunas, toco, tora, vultoDePinheiro } from "./mata.mjs";

const CEU = rampa("#46596c", "#565676", "#6c4a78", "#8a3f74", "#ae3a66", "#d04452", "#ea5a41", "#f87d3c", "#ffa646", "#ffd06a", "#ffeb9c");
const NUVEM = rampa("#5a3a68", "#7c3a6c", "#a63c66", "#d04a55", "#f06a48", "#ff9650", "#ffc773");
const CASCA = rampa("#07050c", "#0e0a16", "#181024", "#271730", "#3c2039", "#5c2c40", "#8a3c42", "#c25a45", "#f08a50");
const MIOLO = rampa("#3f1f22", "#6e3428", "#a65634", "#d98848", "#f7bc6e", "#ffe0a0");
const TERRA = rampa("#050409", "#0b0812", "#130d1b", "#1d1325", "#2b1a30", "#40233a");
const MATO = rampa("#0a0710", "#150d1c", "#26152a", "#43203a", "#7a3040", "#c2503f");
const PEDRA = rampa("#0a0812", "#15101f", "#231a30", "#352743", "#4b3a57", "#68526c", "#8b7083", "#b39298", "#dcbcae");
const ROCHA = rampa("#06040b", "#0e0916", "#191124", "#271a33", "#3a2643", "#533651", "#784a5c", "#a8685f");
const FRIA = rampa("#0c0b18", "#171629", "#26253e", "#393855", "#514f6e", "#716f8c", "#9997ad", "#c3bfcb");
const RUNA = rampa("#4a1f5e", "#8a3aa8", "#d070e8", "#ffc0ff");
const MUSGO = rampa("#150f1a", "#2a1a26", "#4a2a2e", "#7a4433", "#b8683c", "#eba055");

const solido = mapa("2-1"), CHAO = 324, SOL = [300, 262];

// ------------------------------------------------------------ 1. o céu em fogo e a mata longe
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot((x - SOL[0]) * 0.55, y - SOL[1]);
  return tom(CEU, degrau(clamp(0.03 + 0.66 * smooth(0, 268, y) ** 1.25 + 0.36 * Math.exp(-d / 62) + 0.06 * fbm(x / 60, y / 14, 301), 0, 0.999), 26, x, y));
});
for (const [x, base, larg, alt, n, s] of [[60, 74, 220, 40, 13, 1], [250, 52, 200, 34, 12, 2], [430, 86, 210, 42, 13, 3], [150, 128, 230, 32, 13, 4], [370, 140, 220, 34, 13, 5], [40, 176, 170, 26, 10, 6], [262, 188, 200, 24, 11, 7], [452, 196, 140, 24, 9, 8]])
  nuvem((X, Y, k, a) => {
    const y = Math.round(base - (base - Y) * 0.55), f = degrau(clamp(a / 0.5) * smooth(base + 2, base - 9, y), 6, Math.floor(X), y);
    if (f > 0) ceu.px(X, y, mix(ceu.ler(X, y), tom(NUVEM, 1.12 - k - 0.45 * smooth(190, 30, base)), f));
  }, x, base, larg, alt, { n, semente: 310 + s, claro: 0.62 });
const mata = new Tela(W, H);
/** Pinheiros ao longe, um pouco mais escuros a cada fileira. */
const pinhal = (n, base, [a, b], claro, escuro, s) => {
  for (let i = 0; i < n; i++) {
    const x = ((i + rand(i, s)) * W) / n, alto = a + (b - a) * rand(i, s, 1);
    vultoDePinheiro(mata, x, base + 6 * rand(i, s, 2), alto, alto * 0.2, (k, X, Y) => mix(hex(escuro), hex(claro), degrau(smooth(0.1, 1, k), 7, Math.floor(X), Y)), s * 50 + i);
  }
  for (let x = 0; x < W; x++) for (let y = Math.round(base - 4 + 4 * noise(x / 17, s)); y < H; y++) mata.px(x, y, mix(hex(claro), hex(escuro), degrau(smooth(base - 8, base + 46, y), 6, x, y)));
};
pinhal(44, 272, [34, 84], "#e8604a", "#a83a58", 321);
pinhal(26, 290, [70, 138], "#a03a5a", "#6a2b56", 322);
pinhal(12, 312, [120, 200], "#5c2752", "#341a40", 323);

// ------------------------------------------------------------ 2. atrás: troncos perto, o arco por onde se chega
const fundo = new Tela(W, H), casca = (s, lado, base = 0.3) => cascaDe(CASCA, { semente: s, lado, base, forca: 0.3 });
/** Pinheiro morto: um mastro reto com gravetos. */
const mastro = (x, base, alto, r, s, lado, escuro) => {
  const g = galhada(x, base, -Math.PI / 2 + 0.05 * (rand(s, 1) - 0.5), alto, r, { semente: s, nivel: 1, torto: 0.05, raizes: 6 });
  for (let i = 0; i < alto / 16; i++) { const y = base - alto * (0.25 + 0.72 * rand(i, s, 2)), d = rand(i, s, 3) < 0.5 ? -1 : 1; g.push(...galhada(x, y, d > 0 ? 0.3 * (rand(i, s, 4) - 0.2) : Math.PI - 0.3 * (rand(i, s, 4) - 0.2), 10 + 22 * rand(i, s, 5), 1.6, { semente: s * 10 + i, nivel: 1, torto: 0.6 })); }
  pintaGalhos(fundo, g, casca(s, lado, escuro));
};
mastro(118, 330, 340, 15, 331, 1, 0.24);
mastro(206, 330, 330, 7, 332, 1, 0.22);
mastro(372, 330, 330, 9, 333, -1, 0.2);
mastro(20, 330, 340, 12, 334, 1, 0.16);
// de onde sai o galho de cima, à direita
pintaGalhos(fundo, galhada(430, 42, Math.PI + 0.14, 60, 7, { semente: 335, nivel: 4, torto: 0.4 }), casca(336, -1, 0.26));
const RUNAS = arcoDoPortal(fundo, 54, CHAO, { pedra: PEDRA, fria: FRIA, semente: 341, escuro: ["#0c0714", "#2b1236"], luz: 1 });
riscaRunas(RUNAS, (x, y) => fundo.px(x, y, RUNA[1]));
musgo(fundo, 16, 92, () => CHAO - 72, MUSGO, { semente: 342, grosso: 2 });
// embaixo do tronco caído, a sombra entre as pedras
for (let y = 240; y < CHAO; y++) for (let x = 330; x < 412; x++) if (y > 246 + 34 * smooth(400, 330, x)) fundo.tinge(x, y, hex("#0a0610"), 0.5 * smooth(330, 380, x));

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), chao = massa((x, y) => solido(x, y) && y >= CHAO, { semente: 351, lado: 0, desce: 2, come: 1 });
for (let y = CHAO - 3; y < H; y++) for (let x = 0; x < W; x++) if (chao.acima(x, y)) blocos.px(x, y, tom(TERRA, 0.86 - 0.5 * smooth(0, 16, chao.acima(x, y)) - 0.25 * smooth(12, 36, chao.acima(x, y)) + 0.14 * noise2(x / 5, y / 3, 352) + (rand(x >> 1, y >> 1, 353) < 0.03 ? 0.2 : 0)));
// pedras que seguram o tronco
const pedras = massa((x, y) => solido(x, y) && x >= 408 && y >= 240 && y < CHAO, { semente: 354, lado: 2.4, desce: 0, come: 2 });
rochas(blocos, [400, 236, W, CHAO + 2], (x, y) => pedras.acima(x, y) > 0, { semente: 355, pedra: ROCHA, tam: [27, 20], base: 0.42, luz: (x, y) => 0.18 * smooth(440, 406, x) - 0.2 * smooth(250, 320, y) });
// a árvore grande da direita, o tronco caído, o toco e os galhos
const grande = cascaDe(CASCA, { semente: 361, lado: -1, base: 0.3, forca: 0.34 });
for (let y = 44; y < 206; y++) for (let x = 430 + Math.round(1.6 * noise(y / 12, 362)); x < W; x++) blocos.px(x, y, grande((x - 462) / 32, 0, x, y, 20));
tora(blocos, [252, 204, W, 240], CASCA, MIOLO, { semente: 363, pontas: [true, false], base: 0.4 });
toco(blocos, [144, 264, 192, CHAO], CASCA, MIOLO, { semente: 364, lado: 1, base: 0.34, abre: 7 });
tora(blocos, [120, 120, 192, 142], CASCA, MIOLO, { semente: 365, pontas: [false, true], base: 0.4 });
tora(blocos, [396, 36, W, 59], CASCA, MIOLO, { semente: 366, pontas: [true, false], base: 0.44 });
for (const [x, y, a, c, r, s] of [[300, 206, -1.9, 26, 3, 1], [352, 205, -1.3, 34, 3.4, 2], [276, 238, 2.0, 22, 2.6, 3], [326, 239, 1.5, 26, 3, 4], [150, 141, 1.3, 20, 2, 5], [176, 121, -1.1, 18, 2, 6], [418, 58, 1.8, 22, 2, 7]]) pintaGalhos(fundo, galhada(x, y, a, c, r, { semente: 370 + s, nivel: 2, torto: 0.6 }), casca(371, -1, 0.3));
// o jirau: tábuas penduradas por cordas
for (let x = 264; x < 324; x++) {
  const i = Math.floor((x - 264) / 10), u = (x - 264) % 10;
  for (let v = 0; v < 24; v++) {
    const viga = v >= 11 && v < 19, quina = v >= 19;
    if (quina && (x < 270 || x > 317)) continue;
    blocos.px(x, 72 + v, tom(CASCA, v < 11 ? (u === 9 ? 0.05 : 0.8 - 0.03 * v + 0.1 * (rand(i, 372) - 0.5) + 0.08 * noise2(u / 2, v / 7 + i, 373) + (v === 0 ? 0.2 : 0)) : viga ? 0.52 - 0.03 * (v - 11) + 0.06 * noise2(x / 9, v, 374) + (v === 11 ? -0.2 : 0) : 0.2 - 0.02 * (v - 19)));
  }
}
for (const [x0, x1] of [[267, 286], [320, 301]]) cabo(fundo, x0, 72, x1, 0, (i) => tom(MIOLO, i % 4 < 2 ? 0.44 : 0.22), 0);
musgo(blocos, 252, 432, () => 204, MUSGO, { semente: 381, grosso: 2.4, fios: 0.16, luz: (x) => 0.2 * smooth(420, 300, x) });
musgo(blocos, 122, 188, () => 120, MUSGO, { semente: 382, grosso: 2, fios: 0.1 });
musgo(blocos, 398, 478, () => 36, MUSGO, { semente: 383, grosso: 2, fios: 0.14 });
// a luz do sol pega nas quinas
iluminar(blocos, SOL[0], 250, 150, hex("#ff7a3c"), 0.5, { base: 0.1 });

const relva = new Tela(W, H);
mato(relva, 0, W, () => CHAO + 1, 15, (k) => tom(MATO, 0.1 + 0.7 * k), { semente: 391, falha: 0.35 });
const perto = new Tela(W, H);
mato(perto, 0, W, () => H + 2, 34, (k) => tom(MATO, 0.02 + 0.3 * k), { semente: 392, falha: 0.2, tufo: 21 });

// ------------------------------------------------------------ 4. o que se mexe
const corvo = folhaDeQuadros(4, 4, [0, 0, 13, 9], (i) => {
  const t = new Tela(13, 9), a = [-3, -1, 2, 0][i];
  for (let u = 0; u < 5; u++) for (const s of [-1, 1]) for (let k = 0; k < (u < 2 ? 2 : 1); k++) t.px(6 + s * (u + 1), 4 + Math.round((a * u) / 4) + k, CASCA[1]);
  for (const [u, v] of [[6, 4], [6, 5], [7, 4], [5, 5], [6, 3]]) t.px(u, v, CASCA[0]);
  return t;
});
const runas = new Tela(W, H);
riscaRunas(RUNAS, (x, y) => runas.px(x, y, rgba(RUNA[2], 0.8)));

salvarCena("2-1", "Floresta Rubra", { ceu, mata, fundo, runas, blocos, relva, perto, corvo }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "quadros", arquivo: "corvo", quadros: 4, colunas: 4, porSegundo: 7, em: [[-20, 96, 0], [-34, 108, 0.4], [-48, 92, 0.9], [-10, 150, 14]], voo: { x: 530, y: -46, dura: 21, pausa: 5, balanco: 5 } },
    { tipo: "imagem", arquivo: "mata" },
    { tipo: "luzes", cor: "ff8a3c", forca: 0.34, treme: 0.05, em: [[SOL[0], SOL[1], 130]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "runas", soma: true, pulso: [0.1, 0.8, 4] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "relva" },
  ],
  frente: [
    { tipo: "particulas", n: 26, semente: 9, area: [0, 0, 480, 330], vx: -11, vy: 9, balanco: [9, 4], tamanho: [1, 2], cores: ["ff9650", "d04a55", "ffc773"], pisca: 6 },
    { tipo: "imagem", arquivo: "perto" },
  ],
});
