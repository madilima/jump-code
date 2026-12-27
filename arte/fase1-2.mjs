// Pinta o cenário da segunda fase: uma estufa em ruínas, tomada por uma árvore, com a mata verde-limão lá fora.
//   node arte/fase1-2.mjs            grava as camadas em src/main/resources/cenario/1-2
//   node arte/fase1-2.mjs previa.png grava também uma prévia

import {
  alvenaria, aoLongo, casca, cipo, clamp, degrau, fbm, folhaDeQuadros, H, hera, hex, iluminar, lamina, lerp, mapa, massa, mix, moita, musgo, noise,
  noise2, pisos, rampa, rand, relevo, rgba, Rng, salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { elos, feixes, laje, prancha, sombraDe, vinheta } from "./pecas.mjs";

const LIMA = rampa("#2f6a3a", "#488043", "#65a645", "#77b755", "#8acb60", "#9cdc6b", "#a9f279", "#b8f993", "#cdfcae");
const PAREDE = rampa("#010f0b", "#021811", "#042219", "#062c22", "#08362c", "#0a4035", "#0d4b3e", "#125848", "#1a6754", "#267a61");
const LENHO = rampa("#021513", "#031f1e", "#042a2b", "#053537", "#074143", "#0a4e4d", "#0f5c56", "#176c5f", "#23806b", "#3a9a78");
const BREU = rampa("#000805", "#000d08", "#00140b", "#011a10", "#022217", "#04301f", "#0a4129");
const LAJE = rampa("#0b2c1d", "#14452a", "#275f39", "#437a49", "#6a9a5a", "#93b873", "#bdd592");
const FOLHA = rampa("#021f19", "#043329", "#074a3a", "#0a6150", "#0f7864", "#189076", "#2fae84", "#62cf93", "#a5eda4");
const MUSGO = rampa("#0a2c16", "#14451c", "#236326", "#3a8430", "#5ca83c", "#86cb4b", "#b4ea66", "#dcfb95");

const solido = mapa("1-2/1"), chao = massa(solido, { semente: 21, desce: 3, come: 3 });

// ------------------------------------------------------------ 1. a mata do lado de fora
// Troncos chapados, um atrás do outro: quanto mais perto, mais escuros.
const R = new Rng(31), troncos = [];
for (const [n, tomDe, tomAte, l0, l1] of [[26, 0.86, 0.95, 5, 13], [22, 0.5, 0.58, 4, 10], [15, 0.3, 0.38, 4, 11], [6, 0.12, 0.18, 4, 8]])
  for (let i = 0; i < n; i++) troncos.push({ x: ((i + R.range(0, 1)) / n) * 520 - 20, torto: R.range(-0.16, 0.16), l: R.range(l0, l1), t: R.range(tomDe, tomAte) });
const mata = (x, y) => {
  let t = 0.68;
  for (const k of troncos) if (Math.abs(x - k.x - k.torto * (y - 190) - 1.5 * noise(y / 40, k.x)) < k.l / 2) t = k.t;
  return tom(LIMA, t + 0.2 * smooth(262, 330, y) + 0.06 * noise2(x / 30, y / 40, 33));
};

// ------------------------------------------------------------ 2. a parede e as janelas
const JANELAS = [
  // [centro, topo do retângulo, meia largura, altura do arco, base]
  [68, 88, 41, 40, 214], [186, 84, 40, 42, 214], [70, 236, 42, 2, 326], [384, 162, 47, 48, 336], [470, 170, 22, 30, 300],
];
const janelas = JANELAS.map((j) => vao(...j)), naJanela = (x, y) => janelas.some((j) => j(x, y));
const perto = (x, y) => Math.max(...JANELAS.map(([cx, cy, rx, , yb]) => Math.exp(-(((x - cx) / (rx + 26)) ** 4) - (((y - (cy + yb) / 2) / ((yb - cy) / 2 + 44)) ** 4))));
const luzParede = (x, y) => -0.34 + 0.34 * perto(x, y) - 0.2 * smooth(300, 360, y) - 0.12 * smooth(60, 0, y) + 0.1 * fbm(x / 40, y / 40, 41);
const fundo = new Tela(W, H);
alvenaria(fundo, [0, 0, W, H], () => true, { semente: 42, pedra: PAREDE, fria: PAREDE, base: 0.56, alto: [9, 13], largo: [15, 30], junta: 0.42, luz: luzParede });
// moldura das janelas: um filete claro do lado de dentro e sombra na quina
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (naJanela(x, y)) fundo.px(x, y, mata(x, y));
    else if (naJanela(x - 3, y) || naJanela(x + 3, y) || naJanela(x, y + 3)) fundo.px(x, y, tom(PAREDE, 0.72 + 0.1 * noise2(x / 3, y / 3, 43) - (naJanela(x + 1, y) || naJanela(x - 1, y) || naJanela(x, y + 1) ? 0.4 : 0)));
    else if (naJanela(x, y - 3)) fundo.px(x, y, tom(PAREDE, 0.66));
  }
// a grade enferrujada, com pedaços faltando; na janela da direita, alguém abriu passagem
const rombo = (x, y) => x > 454 + 5 * noise(y / 4, 46) && y > 184 + 4 * noise(x / 3, 47) && y < 230;
JANELAS.forEach(([cx, cy, rx, ry, yb], j) => {
  const passo = 11, x0 = Math.round(cx - rx), y0 = Math.round(cy - ry);
  for (let y = y0; y < yb; y++)
    for (let x = x0; x <= cx + rx; x++) {
      if (!janelas[j](x, y)) continue;
      const u = x - x0, v = y - y0, gx = Math.floor(u / passo), gy = Math.floor(v / passo), meio = Math.abs((x - cx) / rx);
      const some = 0.4 + 0.42 * meio + 0.14 * smooth(0.45, 1, (y - y0) / (yb - y0));
      const barra = (u % passo === passo - 1 && rand(gx, Math.floor((v + 5) / passo), 50 + j) < some) || (v % passo === passo - 1 && rand(Math.floor((u + 5) / passo), gy, 60 + j) < some);
      if (barra && !rombo(x, y)) fundo.px(x, y, tom(PAREDE, 0.3 + 0.12 * noise2(x / 4, y / 4, 45)));
    }
});
for (const [x, y, dx, dy, n] of [[458, 182, 0.5, 1, 9], [469, 180, -0.35, 1, 12], [477, 182, 0.3, 1, 7], [450, 194, 1, 0.45, 8], [449, 206, 1, -0.3, 10], [451, 218, 1, 0.6, 7]])
  for (let k = 0; k < n; k++) fundo.px(x + dx * k + (k > n * 0.6 ? dx * 0.8 : 0), y + dy * k, tom(PAREDE, 0.34));
for (let y = 184; y < 229; y++) for (let x = 452; x < W; x++) if (naJanela(x, y)) fundo.tinge(x, y, hex("#f4ffb0"), degrau(0.75 * Math.exp(-(((x - 484) / 20) ** 2) - ((y - 208) / 20) ** 2), 6, x, y));
// o clarão que vaza pelas janelas
for (const [cx, cy, rx, , yb] of JANELAS) iluminar(fundo, cx, (cy + yb) / 2, rx * 2.5, hex("#6fe04e"), 0.4, { base: 0.18, pode: (x, y) => !naJanela(x, y) });

// ------------------------------------------------------------ 3. a árvore que atravessou o telhado
const redondo = (u) => 0.2 + 0.52 * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(0.04 + u * 0.92))), 0.9) * (1.12 - 0.72 * u);
const luzArvore = (x, y) => 0.1 * smooth(120, 330, y) * smooth(330, 210, x) - 0.12 * smooth(330, 460, x) - 0.12 * smooth(330, 360, y);
const madeira = (pontos, semente, escuro = 0) => casca(fundo, [0, 0, W, H], aoLongo(pontos), LENHO, { semente, claro: (u) => redondo(u) - escuro, luz: luzArvore });
madeira([[262, -14, 15], [258, 40, 19], [268, 96, 25], [292, 158, 34], [306, 200, 44]], 72, 0.05);
madeira([[352, -14, 13], [342, 34, 17], [336, 78, 24], [332, 120, 34]], 73, 0.03);
madeira([[520, 6, 74], [448, 40, 78], [384, 86, 84], [330, 146, 90], [290, 214, 96], [262, 286, 112], [246, 330, 150], [240, 372, 196]], 71);
for (const [ps, s] of [[[[196, 372, 12], [178, 346, 14], [206, 316, 18], [234, 288, 22]], 74], [[[330, 372, 14], [322, 344, 18], [302, 314, 20], [286, 280, 22]], 75]]) madeira(ps, s, 0.06);
// um brilho verde na casca, onde a luz de baixo bate
for (let y = 150; y < H; y++)
  for (let x = 170; x < 360; x++) {
    const f = degrau(0.5 * Math.exp(-(((x - 268) / 52) ** 2) - ((y - 276) / 62) ** 2), 7, x, y);
    if (f > 0 && !naJanela(x, y)) fundo.tinge(x, y, hex("#2f8a35"), f * 0.75);
  }

// medalhão de pedra na parede
for (let y = -24; y <= 24; y++)
  for (let x = -24; x <= 24; x++) {
    const d = Math.hypot(x, y), a = Math.atan2(y, x);
    if (d > 21) continue;
    const sulco = Math.abs(((d / 4.6 + 1.5 * Math.abs(Math.cos(a))) % 1) - 0.5), k = d > 19 ? 0.34 : d > 17 ? 0.74 : d < 4 ? 0.8 : 0.5 + (sulco < 0.16 ? -0.2 : 0.04);
    if (!naJanela(130 + x, 60 + y)) fundo.px(130 + x, 60 + y, tom(PAREDE, k - 0.012 * (x + y)));
  }
// trepadeiras descendo pela parede
hera(fundo, [0, 0, W, 330], (x, y) => (naJanela(x, y) ? -9 : Math.max(-1.4, 0.42 - Math.abs(x - 127 - 5 * noise(y / 24, 81)) / 8 - y / 700, 0.4 - Math.abs(x - 4) / 9, 0.46 - Math.abs(x - 330 - 6 * noise(y / 26, 82)) / 7 - Math.abs(y - 230) / 150)), FOLHA, { semente: 83, base: 0.3, tufo: [1.6, 3], densa: 9 });

// ------------------------------------------------------------ 4. as plantas da estufa
const pinta = (t, r, desl = 0) => (x, y, k) => t.px(x, y, tom(r, k + desl));
const RP = new Rng(91);
// a folhagem grande, na passarela da esquerda
for (const [a, c, l, dobra, t] of [[-2.5, 48, 15, -1.5, 0.28], [-0.62, 50, 15, 1.5, 0.26], [-2.05, 52, 17, -1.25, 0.4], [-1.06, 54, 17, 1.3, 0.38], [-1.78, 44, 16, -0.7, 0.5], [-1.34, 46, 16, 0.8, 0.52]]) {
  lamina(pinta(fundo, FOLHA), 60, 205, a, c, l, dobra, t);
  lamina(pinta(fundo, FOLHA), 60, 205, a, c * 0.94, 1.2, dobra, t + 0.22);
}
// o vaso de pedra e a babosa, na laje
const VX = 140, VY = 300;
for (let i = 0; i < 9; i++) lamina(pinta(fundo, FOLHA, -0.06), VX + 17 + RP.range(-9, 9), VY - 28, -Math.PI / 2 + (i - 4) * 0.24, RP.range(15, 24), 4.4, (i - 4) * 0.42 + RP.range(-0.3, 0.3), 0.26 + 0.03 * (i % 3));
for (let v = 0; v < 30; v++)
  for (let u = 0; u < 34; u++) {
    const boca = v < 6, x = VX + u, y = VY - 30 + v;
    if (!boca && (u < 2 || u > 31)) continue;
    const racha = Math.abs(u - 21 - 4 * noise(v / 5, 92)) < 0.7 && v > 7 && v < 25;
    fundo.px(x, y, tom(LAJE, (boca ? 0.72 : 0.5) - 0.011 * u + (v === 0 ? 0.16 : v === 5 || v === 6 ? -0.26 : 0) + 0.1 * noise2(x / 5, y / 4, 93) - (racha ? 0.28 : 0) - 0.006 * v));
  }
// plantinhas ao longo da laje e no pé da parede
for (const [x0, x1, y, n, desl] of [[178, 250, 301, 26, 0.02], [4, 104, 205, 12, -0.08], [330, 470, 345, 46, -0.22], [0, 122, 338, 40, -0.2]])
  for (let i = 0; i < n; i++) lamina(pinta(fundo, FOLHA, desl), RP.range(x0, x1), y + 1, -Math.PI / 2 + RP.range(-0.9, 0.9), RP.range(8, 17), RP.range(2.4, 4), RP.range(0.5, 1.4) * RP.sign(), RP.range(0.22, 0.46));
// flores e cogumelos
for (const [x, y, c] of [[206, 293, "#c86a5a"], [212, 289, "#e08a64"], [219, 293, "#b8544f"], [236, 294, "#e08a64"], [243, 291, "#c86a5a"], [96, 199, "#d9e88a"], [22, 200, "#d9e88a"]]) {
  for (let v = 1; v < 9 && y + v < 301; v++) fundo.px(x, y + v, tom(MUSGO, 0.45));
  for (const [dx, dy, k] of [[-2, 0, 0], [-1, -1, 0.25], [0, -2, 0.3], [1, -1, 0.1], [2, 0, 0], [0, 0, 0], [-1, 0, 0.1], [1, 0, 0], [0, -1, 0.2]]) fundo.px(x + dx, y + dy, mix(hex(c), hex("#fff2c0"), k));
}

// ------------------------------------------------------------ 5. o que é sólido: breu embaixo e laje iluminada em cima
const blocos = new Tela(W, H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const a = chao.acima(x, y), b = chao.abaixo(x, y);
    if (!a) continue;
    const peca = Math.floor((x + 5 * (y > 180 ? 1 : 0)) / 13), junta = (x + 5 * (y > 180 ? 1 : 0)) % 13 === 0;
    if (a <= 5 && a < 90) blocos.px(x, y, tom(LAJE, [0.86, 0.66, 0.46, 0.34, 0.12][a - 1] + 0.12 * (rand(peca, 7, 101) - 0.5) + 0.07 * noise2(x / 3, y, 102) - (junta ? 0.4 : 0)));
    else blocos.px(x, y, tom(BREU, 0.4 + 0.2 * fbm(x / 26, y / 26, 103) + 0.14 * (rand(x, y, 104) - 0.5) + (a < 9 ? 0.16 : 0) + (b < 3 ? 0.1 : 0)));
  }
// raízes e fiapos pendurados na parte de baixo
const RR = new Rng(111);
for (let x = 0; x < W; x += 2)
  for (let y = 1; y < H - 1; y++) {
    if (chao.abaixo(x, y) !== 1 || rand(x, y, 112) > 0.34) continue;
    let px = x, n = RR.int(3, 15), ang = RR.range(-0.5, 0.5);
    for (let i = 1; i < n; i++) {
      ang += RR.range(-0.35, 0.35);
      px += Math.sin(ang) * 0.7;
      if (!solido(px, y + i)) blocos.px(px, y + i, tom(BREU, 0.42 + 0.02 * i));
    }
  }
// o galho: um peitoril quebrado, com musgo; o cesto: ferro trançado, pendurado do teto
for (let y = 96; y < 122; y++)
  for (let x = 274; x < 314; x++) {
    const v = y - 96, corte = v > 13 ? ((v - 13) / 9) ** 2 * 8 : 0;
    if (x < 275 + corte || x > 312 - corte || v > 23) continue;
    const trama = ((x + v) % 6 < 2) !== ((x - v + 600) % 6 < 2);
    blocos.px(x, y, v < 3 ? tom(LAJE, 0.8 - 0.14 * v) : tom(LAJE, (trama ? 0.34 : 0.12) + 0.2 * (1 - Math.abs(x - 290) / 24) - 0.01 * v));
  }
for (const [x0, y0, x1, y1] of [[277, 95, 293, 52], [310, 95, 294, 52], [293, 52, 293, 0]]) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) blocos.px(lerp(x0, x1, i / n), lerp(y0, y1, i / n), tom(LAJE, i % 3 ? 0.5 : 0.1));
}
moita(pinta(blocos, FOLHA, 0.04), 276, 101, 4, 6, { n: 6, semente: 121, tufo: [2, 3.6], base: 0.4 });
moita(pinta(blocos, FOLHA, 0.02), 312, 103, 4, 7, { n: 6, semente: 122, tufo: [2, 3.6], base: 0.36 });
for (const [x, y, n] of [[277, 106, 24], [283, 118, 12], [303, 118, 17], [312, 108, 30], [172, 143, 13], [186, 143, 22], [215, 143, 16], [226, 143, 9], [96, 226, 16], [103, 226, 27], [364, 60, 14], [248, 324, 15], [140, 324, 12]]) cipo(blocos, x, y, n, FOLHA, x + n, 0.5);
// musgo nas bordas em que se pisa
for (let x = 0; x < W; x++)
  for (let y = 1; y < H; y++)
    if (chao.acima(x, y) === 1) {
      const n = noise(x / 6, 131 + (y >> 4)) + 0.5 * noise(x / 2, 132);
      if (n > -0.05) for (let v = -Math.round(0.6 + n); v < 1 + 2.4 * n; v++) blocos.px(x, y + v, tom(MUSGO, 0.86 - 0.16 * (v + 1) + 0.12 * (rand(x, v, 133) - 0.5)));
    }

// ------------------------------------------------------------ 6. o que passa na frente
const frente = new Tela(W, H), RF = new Rng(141);
for (const [x0, x1, y, n] of [[2, 106, 204, 24], [134, 250, 300, 26], [170, 226, 132, 12], [278, 310, 96, 7], [362, 478, 36, 24]])
  for (let i = 0; i < n; i++) {
    const x = Math.floor(RF.range(x0, x1)), h = RF.int(2, 5), d = RF.pick([-1, 0, 1]);
    for (let v = 0; v < h; v++) frente.px(x + (v > 1 ? d : 0), y - v, tom(MUSGO, 0.42 + 0.12 * v));
  }

// ------------------------------------------------------------ 7. o que se mexe
// vasos pendurados na passarela de cima, balançando de leve
const VASO = [36, 56], FASES = 16;
const vasos = folhaDeQuadros(FASES, FASES, [0, 0, ...VASO], (i) => {
  const t = new Tela(...VASO), ang = 0.1 * Math.sin((TAU * i) / FASES), px = 18 + 26 * Math.sin(ang), py = 26 * Math.cos(ang);
  for (let k = 0; k < 24; k++) t.px(lerp(18, px, k / 24), lerp(0, py, k / 24), tom(BREU, k % 3 ? 0.95 : 0.3));
  for (let y = 0; y < 13; y++)
    for (let x = -9; x <= 9; x++) if (Math.hypot(x, y * 0.8) < 9.4) t.px(px + x, py + 4 + y, tom(LAJE, 0.36 - 0.02 * x - 0.02 * y + (y === 0 ? 0.2 : 0) + ((x + y) % 4 === 0 ? -0.12 : 0)));
  moita(pinta(t, FOLHA, 0.06), px, py + 2, 8, 3.4, { n: 9, semente: 151, tufo: [2, 3.6], base: 0.44 });
  for (const [dx, n] of [[-8, 12], [-3, 20], [5, 15], [9, 9]]) cipo(t, Math.round(px + dx), Math.round(py + 7), n, FOLHA, 160 + dx, 0.5);
  return t;
});
// feixes que entram pelas janelas; o jogo soma isto por cima e faz respirar
const raios = new Tela(W, H).cada((x, y) => {
  let f = 0;
  for (const [cx, cy, l, k] of [[40, 90, 17, 0.8], [84, 96, 12, 0.6], [160, 90, 14, 0.7], [205, 92, 18, 0.9], [352, 170, 20, 0.75], [404, 176, 24, 0.9]]) {
    const d = y - cy, c = cx + d * 0.62;
    if (d > 0) f += k * Math.max(0, 1 - ((x - c) / (l + d * 0.1)) ** 2) * smooth(230, 40, d);
  }
  const v = degrau(f * (0.8 + 0.2 * noise((x - y * 0.62) / 5, 171)), 6, x, y);
  return v > 0 ? rgba(hex("#b8ff8a"), Math.min(0.2, v * 0.15)) : 0;
});

const poeira = (n, semente) => ({ tipo: "particulas", soma: true, n, semente, area: [10, 20, 460, 330], vx: 2, vy: -5, balanco: [14, 6], tamanho: [1, 2], cores: ["c8ff8a", "8df06a", "e8ffc0"], pisca: 6, halo: 6, forca: 0.8 });
salvarCena("1-2/1", "Estufa Abandonada", { fundo, raios, blocos, vasos, frente }, {
  atras: [
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.55, 1, 11] },
    { tipo: "quadros", arquivo: "vasos", quadros: FASES, porSegundo: 5, em: [[348, 58, 0], [372, 58, 1.1], [410, 82, 2.3]] },
    { tipo: "imagem", arquivo: "blocos" },
    poeira(26, 0),
    { tipo: "particulas", soma: true, n: 5, semente: 80, area: [436, 184, 44, 42], vx: -5, vy: -2, balanco: [5, 5], tamanho: [1, 2], cores: ["fff6b0", "e8ffc0"], pisca: 3, halo: 6, forca: 0.9 },
  ],
  frente: [
    { tipo: "imagem", arquivo: "frente" },
    poeira(8, 30),
    { tipo: "particulas", n: 5, semente: 50, area: [0, -10, 480, 380], vx: -6, vy: 13, balanco: [16, 3], tamanho: [2, 2], cores: ["5ca83c", "86cb4b", "3a8430"] },
  ],
});

// ============================================================ o segundo andar: a cúpula de vidro
{
  const P = pisos("1-2/2"), f = new Tela(W, H), b = new Tela(W, H), perto = new Tela(W, H), meia = (y) => 74 + 206 * Math.sqrt(clamp((y + 26) / 386)), ANEIS = [34, 104, 188, 286];
  // a cúpula: gomos de ferro que se abrem do alto, com a mata do outro lado do vidro
  const gomo = (x, y) => (x + 0.5 - 240) / meia(y), anel = (u, y) => y + 26 * u * u;
  f.cada((x, y) => {
    const u = gomo(x, y), v = anel(u, y);
    if (Math.abs(u) > 1) return PAREDE[1];
    const g = (u + 1) * 5, i = Math.floor(g), j = ANEIS.findIndex((a) => v < a), d = Math.min(g - i, i + 1 - g) * (meia(y) / 5), e = Math.min(...ANEIS.map((a) => Math.abs(v - a)));
    if (d < 1.9 || e < 2.2) return tom(PAREDE, 0.3 + (d < 0.7 || (e < 0.8 && v < y + 40) ? 0.4 : 0.12) - 0.2 * Math.abs(u));
    const q = rand(i, j, 501), quebra = q < 0.2 && noise2(x / 7, y / 7, 502 + i) > -0.15, suja = 0.14 * noise2(x / 12, y / 16, 503) + 0.16 * (rand(i, j, 504) - 0.5);
    const risco = Math.abs(((x + y * 0.6 + 40 * q) % 46) - 6) < 3 && q > 0.45 ? 0.16 : 0, c = mata(x, y);
    return quebra ? c : mix(c, tom(LIMA, clamp(0.3 + suja + risco)), 0.52);
  });
  const parede = (x, y) => Math.abs(gomo(x, y)) > 1;
  alvenaria(f, [0, 0, W, H], (x, y) => Math.abs(gomo(x, y)) > 1.02, { semente: 511, pedra: PAREDE, fria: PAREDE, base: 0.42, alto: [8, 11], largo: [14, 22], luz: (x, y) => 0.24 * smooth(1.3, 1.02, Math.abs(gomo(x, y))) - 0.14 * smooth(240, H, y) });
  hera(f, [0, 0, W, H], (x, y) => (parede(x, y) ? 0.1 : -0.42) + 0.5 * noise2(x / 34, y / 44, 512) + 0.3 * smooth(60, 0, y), FOLHA, { semente: 513, base: 0.36, tufo: [2.4, 5] });
  // a árvore atravessa o vidro e sai pelo alto
  const tronco = (pontos, s, escuro = 0) => casca(f, [0, 0, W, H], aoLongo(pontos), LENHO, { semente: s, claro: (u) => redondo(u) - escuro, luz: (x, y) => 0.08 * smooth(330, 200, x) - 0.1 * smooth(270, H, y) });
  tronco([[318, 150, 22], [350, 96, 16], [398, 66, 11], [452, 58, 6]], 521); tronco([[306, 190, 20], [262, 120, 14], [214, 96, 9], [186, 60, 6]], 522); tronco([[372, H + 10, 74], [336, 280, 58], [312, 190, 46], [318, 96, 34], [292, 30, 26], [300, -14, 22]], 523);
  tronco([[330, 268, 24], [276, 262, 15], [232, 286, 9], [210, 300, 5]], 524, 0.04);
  for (const [x, y, rx, ry, s] of [[300, 12, 74, 26, 531], [404, 54, 40, 18, 532], [452, 60, 30, 20, 533], [206, 70, 26, 14, 534], [356, 8, 60, 20, 535]]) moita(pinta(f, FOLHA, -0.06), x, y, rx, ry, { n: Math.round(rx * 1.1), semente: s, tufo: [5, 9] });
  // canteiros pendurados e duas lajes presas na parede
  P.forEach((p, i) => {
    const pedra = p.x0 < 60;
    if (pedra) laje(b, f, p, { pedra: LAJE, semente: 541 + i, claro: 0.42 }); else prancha(b, f, p, { madeira: LENHO.slice(1), semente: 541 + i, corda: LAJE.slice(0, 5), luz: 0.12 });
    sombraDe(f, p, 0.4); musgo(b, p.x0, p.x1, p.y, MUSGO, { semente: 551 + i, grosso: 2.6, fios: 0.2 });
    for (let k = 0; k < 7; k++) { const s = 560 + i * 9 + k; lamina(pinta(f, FOLHA, 0.06), p.x0 + 4 + (k / 6) * (p.x1 - p.x0 - 8), p.y + 1, -1.57 + 1.1 * (rand(s, 1) - 0.5), 12 + 15 * rand(s, 2), 3.4, 1.5 * (rand(s, 3) - 0.5), 0.36); }
    for (const x of [p.x0 + 3, p.x1 - 5]) cipo(b, x, p.base - 1, 12 + 20 * rand(i, x), MUSGO, i + x, 0.5);
  });
  for (const [x, y] of [[452, 128], [420, 220], [70, 236]]) { elos(f, x, 0, y, PAREDE.slice(3)); relevo(f, [x - 13, y, x + 14, y + 16], (X, Y) => (Math.abs(X - x) < 12 - (Y - y) * 0.4 ? 0.5 - (Y - y) * 0.02 : undefined), LAJE); for (let k = 0; k < 9; k++) lamina(pinta(f, FOLHA, 0.1), x - 8 + k * 2, y + 2, -1.57 + (k - 4) * 0.28, 15 + 6 * rand(k, x), 3, (k - 4) * 0.35, 0.4); }
  for (const [x, y, rx, ry, s] of [[0, 352, 60, 30, 571], [474, 346, 54, 36, 572], [-4, 14, 34, 30, 573]]) moita(pinta(perto, BREU, 0.1), x, y, rx, ry, { n: 40, semente: s, tufo: [6, 10] });
  for (let k = 0; k < 16; k++) lamina(pinta(perto, BREU, 0.2), [30, 452][k % 2] + 26 * (rand(k, 574) - 0.5), 346, -1.57 + 1.3 * (rand(k, 575) - 0.5), 24 + 26 * rand(k, 576), 4.6, 1.6 * (rand(k, 577) - 0.5), 0.3);
  vinheta(f, PAREDE[0], 0.5, [230, 150]);
  salvarCena("1-2/2", "Estufa Abandonada", { fundo: f, raios: feixes([250, -90], [[-0.62, 0.1, 0.8], [-0.36, 0.07, 1], [-0.1, 0.08, 0.7], [0.2, 0.09, 0.9], [0.5, 0.07, 0.8]], hex("#d8ffb0"), { alcance: 520, forca: 0.2, semente: 581 }), blocos: b, frente: perto }, {
    atras: [{ tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.5, 1, 12] }, { tipo: "imagem", arquivo: "blocos" }, poeira(26, 100)],
    frente: [{ tipo: "imagem", arquivo: "frente" }, poeira(8, 130), { tipo: "particulas", n: 7, semente: 150, area: [0, -10, 480, 380], vx: -6, vy: 13, balanco: [16, 3], tamanho: [2, 2], cores: ["5ca83c", "86cb4b", "3a8430"] }],
  });
}
