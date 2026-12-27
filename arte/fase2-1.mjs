// Pinta o cenário da fase 2-1: uma floresta de pinheiros no fim da tarde, com o céu em fogo e um tronco caído.
//   node arte/fase2-1.mjs            grava as camadas em src/main/resources/cenario/2-1
//   node arte/fase2-1.mjs previa.png grava também uma prévia

import {
  cabo, casca as pintaCasca, clamp, degrau, fbm, folhaDeQuadros, H, hex, iluminar, lamina, mapa, massa, mix, musgo, noise, noise2, nuvem, pisos,
  rampa, rand, rgba, rochas, salvarCena, smooth, Tela, tom, vao, W,
} from "./pincel.mjs";
import { arcoDoPortal, cascaDe, galhada, mato, pintaGalhos, riscaRunas, toco, tora, vultoDePinheiro } from "./mata.mjs";
import { ceuEmFaixas, disco, prancha, sombraDe } from "./pecas.mjs";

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

const solido = mapa("2-1/1"), CHAO = 324, SOL = [300, 262];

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

salvarCena("2-1/1", "Floresta Rubra", { ceu, mata, fundo, runas, blocos, relva, perto, corvo }, {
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

// ============================================================ o segundo andar: as pontas dos pinheiros
{
  const [alto, casa, tabuas, galho, toras] = pisos("2-1/2"), f = new Tela(W, H), b = new Tela(W, H), arde = ceuEmFaixas(new Tela(W, H), CEU, { y1: 330, curva: 1.05, semente: 1401, clarao: [300, 300, 130, 0.3] });
  for (const [cx, y, l, a, s] of [[90, 110, 170, 26, 1402], [340, 80, 200, 30, 1403], [220, 176, 190, 22, 1404], [440, 190, 130, 24, 1405]]) nuvem((X, Y, k, q) => { if (q > 0.12) arde.px(X, Y, mix(arde.ler(X, Y) || CEU[4], tom(NUVEM, k), 0.75)); }, cx, y, l, a, { n: 12, semente: s, claro: 0.62 });
  disco(arde, 300, 292, 40, CEU.slice(6), { semente: 1406, halo: 2.6, forca: 0.6, manchas: 0 });
  // três fileiras de pontas de pinheiro, cada vez mais escuras
  for (const [n, base, a, r, k0, s] of [[26, 356, 90, 24, 0.4, 1411], [17, 368, 130, 32, 0.2, 1412], [11, 384, 176, 42, 0.04, 1413]]) for (let i = 0; i < n; i++) vultoDePinheiro(f, ((i + rand(i, s)) / n) * W, base, a * (0.7 + 0.5 * rand(i, s + 1)), r, (k, x, y) => mix(tom(CASCA, k0 + 0.16 * (1 - k)), CEU[5], 0.42 * k0 + 0.16 * smooth(300, 180, y) * (k0 > 0.1)), s + i);
  // os dois mastros vivos, com a casa na árvore pregada no do meio
  const tronco = (x, r, s, lado) => pintaCasca(f, [x - r - 8, 0, x + r + 9, H], (X, Y) => { const m = r * (0.8 + 0.3 * (Y / H)) + 1.6 * noise(Y / 11, s), u = (X - x - 3 * noise(Y / 80, s + 1)) / m; return Math.abs(u) < 1 ? [(u + 1) / 2, Y, m * 2] : undefined; }, CASCA, { semente: s, claro: (u) => 0.2 + 0.46 * smooth(lado > 0 ? 0.4 : 0.6, lado > 0 ? 1 : 0, u) });
  tronco(252, 17, 1421, 1); tronco(74, 13, 1422, 1); tronco(410, 14, 1423, -1);
  for (const [x, y, a, c, s] of [[262, 30, -0.4, 60, 1431], [240, 60, -2.7, 66, 1432], [84, 60, -0.5, 60, 1433], [66, 210, -2.6, 50, 1434], [400, 110, -2.7, 62, 1435], [418, 200, -0.4, 50, 1436], [262, 250, -0.3, 54, 1437]]) { const g = galhada(x, y, a, c, 4, { semente: s, nivel: 4 }); pintaGalhos(f, g, cascaDe(CASCA, { semente: s, lado: 1, base: 0.26 })); g.forEach(([, , , x1, y1], i) => { if (i % 3 === 0) for (let k = 0; k < 5; k++) lamina((X, Y, t) => f.px(X, Y, tom(CASCA, 0.16 + 0.26 * t)), x1, y1, 0.9 + k * 0.32, 9, 1.6, 0.2, 0.4); }); }
  const parede = [casa.x0 + 8, casa.y - 46, casa.x1 - 8, casa.y], porta = vao(casa.x0 + 24, casa.y - 20, 8, 9, casa.y), olho = (x, y) => Math.hypot(x - casa.x1 + 25, y - casa.y + 24) < 7;
  for (let y = parede[1]; y < parede[3]; y++) for (let x = parede[0]; x < parede[2]; x++) f.px(x, y, porta(x, y) ? tom(CASCA, 0.08) : olho(x, y) ? tom(MIOLO, Math.abs(x - casa.x1 + 25) < 1 || Math.abs(y - casa.y + 24) < 1 ? 0.1 : 0.9) : tom(MIOLO, clamp(0.26 + 0.1 * noise2(x / 2, y / 9, 1441) - ((x - parede[0]) % 8 === 0 ? 0.16 : 0) + 0.12 * smooth(parede[0], parede[2], x))));
  for (let v = 0; v < 26; v++) for (let u = -(16 + v * 1.1); u <= 16 + v * 1.1; u++) f.px((casa.x0 + casa.x1) / 2 + u, casa.y - 70 + v, tom(CASCA, clamp(0.34 + (v % 6 < 1 ? 0.3 : 0) - (v % 6 === 5 ? 0.14 : 0) + 0.1 * noise2(u / 3, v, 1442) + 0.12 * (u / 40))));
  for (let y = casa.base; y < galho.y; y++) for (const x of [casa.x0 + 14, casa.x0 + 26]) f.px(x, y, tom(MIOLO, 0.3)); for (let y = casa.base + 4; y < galho.y; y += 7) for (let x = casa.x0 + 14; x < casa.x0 + 27; x++) f.px(x, y, tom(MIOLO, 0.46));
  for (const [p, s] of [[casa, 1451], [tabuas, 1452]]) { prancha(b, f, p, { madeira: MIOLO.slice(0, 5), semente: s, luz: -0.04 }); sombraDe(f, p, 0.4, 12, CASCA[0]); }
  for (const [p, s, pontas] of [[alto, 1453, [true, true]], [galho, 1454, [true, true]], [toras, 1455, [true, true]]]) { tora(b, [p.x0, p.y, p.x1, p.base], CASCA, MIOLO, { semente: s, lado: 1, pontas }); musgo(b, p.x0 + 4, p.x1 - 4, p.y, MUSGO, { semente: s, grosso: 2, sobe: 0.8, fios: 0 }); }
  cabo(f, galho.x0 + 8, galho.y, 80, 150, tom(MIOLO, 0.3)); cabo(f, galho.x1 - 8, galho.y, 246, 160, tom(MIOLO, 0.3)); cabo(f, toras.x0 + 6, toras.y, 262, 230, tom(MIOLO, 0.3)); cabo(f, toras.x1 - 6, toras.y, 404, 220, tom(MIOLO, 0.3)); cabo(f, alto.x0 + 5, alto.y, 404, -10, tom(MIOLO, 0.3)); cabo(f, alto.x1 - 5, alto.y, 416, -10, tom(MIOLO, 0.3));
  iluminar(f, casa.x1 - 25, casa.y - 24, 50, hex("#ffb35a"), 0.6);
  salvarCena("2-1/2", "Floresta Rubra", { ceu: arde, fundo: f, blocos: b, corvo }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "corvo", quadros: 4, colunas: 4, porSegundo: 7, em: [[-20, 176, 6], [-34, 188, 6.4], [-48, 172, 6.9]], voo: { x: 530, y: -86, dura: 23, pausa: 6, balanco: 8 } },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "luzes", cor: "ffa04a", forca: 0.4, treme: 0.2, em: [[casa.x1 - 25, casa.y - 24, 42]] }, { tipo: "imagem", arquivo: "blocos" },
      { tipo: "particulas", n: 18, semente: 141, area: [0, 0, 480, 360], vx: -9, vy: 10, balanco: [16, 5], tamanho: [1, 2], cores: ["f08a50", "c25a45", "ffc773"] },
    ],
    frente: [{ tipo: "particulas", n: 6, semente: 170, area: [0, 0, 480, 360], vx: -14, vy: 16, balanco: [18, 6], tamanho: [2, 2], cores: ["f08a50", "8a3c42"] }],
  });
}
