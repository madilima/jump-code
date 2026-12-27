// Pinta o cenário da primeira fase: ruínas numa floresta à noite, com ponte, lago e cachoeira.
//   node arte/fase1-1.mjs            grava as camadas em src/main/resources/cenario/1-1
//   node arte/fase1-1.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, aoLongo, casca, cipo, clamp, degrau, desenho, fbm, folha, folhaDeQuadros, H, hera, hex, iluminar, lamina, lerp, luma, mix,
  moita, musgo, noise, noise2, pisos, ramo, rampa, rand, rgba, Rng, rochas, salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { composite, createFrame, painterFor } from "./pixelfx/src/core/index.js";
import * as cachoeira from "./pixelfx/src/fx/water/waterfall.js";
import { filete, respingo } from "./encanto.mjs";
import { cascaDe, galhada, pintaGalhos } from "./mata.mjs";
import { ceuEmFaixas, disco, estrelado, feixes, ilha, laje, sombraDe } from "./pecas.mjs";

// cores tiradas das imagens de referência, da sombra para a luz
const NEVOA = rampa("#021216", "#04191f", "#06232a", "#082f35", "#0b3b40", "#0f484a", "#145754", "#1b6660", "#24776d", "#30897b", "#439c8a", "#5cb29a", "#80c9ac", "#a9dfbf", "#d2f2d0");
const FOLHA = rampa("#04181a", "#082722", "#0e3a2b", "#1b4d2f", "#2f6235", "#4a7a3a", "#6b9440", "#92ad48", "#b9c95a", "#dbe383");
const FOLHA_FRIA = rampa("#031417", "#06201f", "#0a2f2b", "#10423a", "#185649", "#236c59", "#33856a", "#4ea17c");
const PEDRA = rampa("#08191b", "#0f2a2b", "#1b3b3a", "#2d4c45", "#445c50", "#5d6d5c", "#777e68", "#929078", "#ada68b", "#c8bf9f", "#e2dab8");
const PEDRA_FRIA = rampa("#07191d", "#0d2a30", "#173c43", "#264f55", "#3b6366", "#527777", "#6c8b87", "#88a09a", "#a5b6ad");
const CASCA = rampa("#04090b", "#0a1213", "#141a18", "#212019", "#33291c", "#4a3520", "#664526", "#87592b", "#ae7632");
const AGUA = rampa("#032a30", "#04383d", "#06494c", "#085c5e", "#0a7173", "#0e8c8e", "#14b0b1", "#3ae0e1", "#a4fbf6", "#ffffff");
const FLOR = rampa("#06235a", "#0a3f94", "#0f62c4", "#1589e2", "#2fb0f4", "#74d6fb", "#c4f2fd");
const TERRA = rampa("#050f10", "#0a1a19", "#122521", "#1c3128", "#293d2d", "#3b4a33");

// ------------------------------------------------------------ 1. a mata ao longe
// Tudo que está longe é só névoa mais clara ou mais escura: um campo de tons, pintado no fim com uma rampa.
const CLARAO = [218, 62];
const V = new Float32Array(W * H);
const nevoa = (x, y, alvo, a) => {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x >= 0 && y >= 0 && x < W && y < H) V[y * W + x] = lerp(V[y * W + x], alvo, a);
};
const mancha = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);

for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    let v = 0.27 + 0.5 * mancha(x, y, CLARAO[0], CLARAO[1], 74, 84) + 0.2 * mancha(x, y, CLARAO[0], 150, 120, 110) + 0.2 * mancha(x, y, 384, 170, 70, 90);
    v -= 0.1 * smooth(190, 330, y);
    v += 0.07 * fbm(x / 30, y / 38, 3) + 0.035 * (rand(x >> 1, Math.floor(y / 3), 9) - 0.5) + 0.05 * noise2(x / 5, y / 7, 12);
    V[y * W + x] = v;
  }

// o castelo no topo da torre, meio apagado pela distância
const KX = CLARAO[0];
const CASTELO = [
  // [x, largura, topo, altura do telhado]
  [-42, 7, 128, 17], [-29, 11, 104, 25], [-14, 29, 88, 37], [19, 13, 97, 31], [37, 8, 121, 19],
];
function noCastelo(x, dy) {
  const dx = x - KX;
  for (const [x0, l, topo, telhado] of CASTELO) {
    if (dx >= x0 && dx < x0 + l && dy >= topo) return true;
    const meio = x0 + l / 2 - 0.5, abre = ((dy - (topo - telhado)) / telhado) * (l / 2 + 2.5);
    if (dy < topo && dy >= topo - telhado && Math.abs(dx - meio) <= abre) return true;
    if (dy === topo && dx >= x0 - 2 && dx < x0 + l + 2) return true;
  }
  if (dx > -42 && dx < 45 && dy >= 134 + (Math.floor(dx / 3) & 1) * 2) return true;
  return dy > 172 - 14 * Math.exp(-((dx / 40) ** 2)) + 3 * noise(dx / 7, 40);
}
for (let y = 0; y < 232; y++)
  for (let x = 120; x < 330; x++)
    if (noCastelo(x, y)) {
      const some = (1 - smooth(110, 214, y)) * smooth(92, 50, Math.abs(x - KX)), quina = noCastelo(x - 1, y) ? 0 : 0.05;
      nevoa(x, y, V[y * W + x] - 0.2 + quina - 0.03 * noise2(x / 3, y / 4, 41), some);
    }

function troncoLonge(cx, larg, alvo, forca, s, base = 330) {
  const lado = cx < CLARAO[0] ? 1 : -1;
  for (let y = 0; y < base; y++) {
    const c = cx + 5 * noise(y / 70, s) + 1.2 * noise(y / 12, s + 1), w = (larg / 2) * (1 + 0.55 * smooth(base - 90, base, y) ** 2 + 0.14 * noise(y / 9, s + 2));
    for (let x = Math.floor(c - w); x <= c + w; x++) {
      const u = (x - c) / w;
      nevoa(x, y, alvo + 0.05 * u * lado + 0.035 * noise2(x * 0.7, y / 15, s + 3) + (u * lado > 0.72 ? 0.07 : 0), forca);
    }
  }
}
// três profundidades: quanto mais perto, mais escuro
for (const [x, l, s] of [[58, 9, 1], [92, 7, 2], [131, 10, 3], [160, 6, 4], [172, 4, 5], [281, 5, 6], [268, 3, 60], [303, 9, 7], [346, 8, 8], [377, 6, 9], [404, 9, 10], [436, 7, 11]]) troncoLonge(x, l, 0.31, 0.62, s * 7 + 100);
for (const [x, l, s] of [[34, 15, 12], [112, 14, 13], [147, 9, 14], [292, 12, 15], [329, 15, 16], [424, 14, 17], [465, 18, 18]]) troncoLonge(x, l, 0.2, 0.8, s * 7 + 200);

// folhagem distante: a copa em cima e os arbustos embaixo
const naNevoa = (forca, desl, ganho = 0.42) => (x, y, t) => nevoa(x, y, desl + t * ganho, forca);
const RL = new Rng(77);
for (let i = 0; i < 40; i++) {
  const x = RL.range(-20, 500), d = Math.abs(x - CLARAO[0]), alt = 6 + 0.12 * d + RL.range(-6, 10);
  if (d > 46) moita(naNevoa(0.8, 0.02), x, alt * 0.4, RL.range(16, 30), alt * 0.7, { n: 16, semente: 300 + i, tufo: [4, 9], base: 0.4, forca: -0.16, volume: 0.12 });
}
for (let i = 0; i < 26; i++) moita(naNevoa(0.7, 0.1), RL.range(-10, 490), RL.range(262, 290), RL.range(16, 30), RL.range(10, 18), { n: 16, semente: 400 + i, tufo: [5, 10], base: 0.36, forca: 0.16, volume: 0.16 });
for (let i = 0; i < 26; i++) moita(naNevoa(0.9, 0.02), RL.range(-10, 490), RL.range(296, 322), RL.range(18, 34), RL.range(10, 18), { n: 18, semente: 500 + i, tufo: [5, 9], base: 0.36, forca: 0.2, volume: 0.2 });

const fundo = new Tela(W, H).cada((x, y) => tom(NEVOA, V[y * W + x]));
// janelas acesas
for (const [x, y] of [[-1, 102], [-1, 103], [5, 116], [-8, 122], [-24, 118], [25, 111], [25, 112], [40, 131], [1, 146], [-14, 150], [22, 148]]) fundo.px(KX + x, y, hex("#f4d769"));

// ------------------------------------------------------------ 2. ruínas e rochedo, ainda atrás de tudo
const longe = new Tela(W, H);
// [x inicial, x final, topo, vão: centro x, y, raios, semente]
for (const [x0, x1, topo, cx, cy, rx, ry, s] of [[34, 88, 236, 61, 268, 17, 18, 21], [92, 150, 204, 121, 244, 19, 22, 31]]) {
  const furo = vao(cx, cy, rx, ry, 400), alto = (x) => topo + Math.round(3 * noise(x / 6, s) + 7 * Math.max(0, noise(x / 15, s + 1)));
  const parede = (x, y) => x >= x0 && x < x1 && y >= alto(x) && !furo(x, y), luz = (x, y) => 0.1 - 0.2 * smooth(topo, 326, y);
  alvenaria(longe, [x0, topo - 4, x1, 330], parede, { semente: s, pedra: PEDRA, fria: PEDRA_FRIA, base: 0.42, alto: [6, 8], largo: [7, 14], luz });
  aduelas(longe, cx, cy, rx, ry, 7, 11, { semente: s, pedra: PEDRA, base: 0.52, luz });
  hera(longe, [x0, topo - 6, x1, 330], (x, y) => 0.24 - (y - alto(x)) / 34 + 0.5 * smooth(300, 326, y), FOLHA, { semente: s + 3, base: 0.36 });
  for (let x = x0; x < x1; x++) longe.px(x, alto(x) - 1, tom(FOLHA, 0.55 + 0.2 * noise(x / 3, s)));
}
longe.cada((x, y, c) => (c ? mix(c, tom(NEVOA, V[y * W + x] + 0.05), 0.5) : undefined));

const QUEDAS = [
  // [centro, topo, meia largura, altura]
  [377, 140, 9, 62], [384, 203, 13, 35], [370, 239, 7, 40], [396, 239, 9, 33], [397, 273, 14, 28], [372, 280, 11, 21],
];
const DEGRAUS = [[377, 136, 96], [386, 204, 62], [385, 240, 78], [386, 273, 104]]; // [centro, topo, largura]
for (const [i, [cx, topo, larg]] of DEGRAUS.entries())
  for (let x = 318; x < 452; x++) {
    const alto = Math.round(topo + 3 * noise(x / 7, 60 + i) - (i ? 0 : 14) * smooth(14, 44, Math.abs(x - cx)));
    for (let y = alto; y < 306; y++) {
      if (Math.abs(x - cx) > larg / 2 + 5 * noise(y / 7, 70 + i) + (y - topo) * 0.35 + (i ? 0 : 30)) continue;
      const fenda = Math.abs(noise2(x / 6 + 0.3 * noise(y / 9, 75), y / 34, 76 + i)), perto = Math.exp(-(((x - cx) / 26) ** 2));
      let k = 0.24 + 0.16 * perto + 0.1 * noise2(x / 2.6, y / 13, 77 + i) + 0.08 * noise2(x / 9, y / 8, 78 + i) - 0.12 * smooth(alto, alto + 60, y);
      if (y < alto + 2) k += 0.24;
      else if (y < alto + 4) k += 0.1;
      if (fenda < 0.07) k -= 0.13;
      longe.px(x, y, tom(NEVOA, k));
    }
  }
const RV = new Rng(91), verde = (t, r, desl = 0) => (x, y, k) => t.px(x, y, tom(r, k + desl));
for (const [x, y, rx, ry, n] of [
  [334, 132, 18, 15, 16], [432, 128, 20, 16, 18], [350, 146, 12, 9, 9], [418, 145, 12, 9, 9], [334, 172, 13, 16, 13], [434, 170, 14, 16, 13],
  [338, 200, 14, 11, 11], [430, 198, 16, 12, 13], [353, 204, 7, 5, 5], [416, 205, 7, 5, 5], [330, 224, 9, 12, 9], [438, 222, 10, 12, 9],
  [336, 244, 13, 10, 10], [434, 244, 14, 10, 11], [349, 247, 6, 4, 4], [421, 248, 7, 5, 5], [333, 280, 12, 15, 13], [438, 280, 12, 15, 13], [348, 278, 8, 6, 5], [425, 279, 8, 6, 5],
])
  moita(verde(longe, FOLHA_FRIA, 0.04), x, y, rx, ry, { n, semente: RV.int(0, 9999), tufo: [3, 6], base: 0.4, forca: 0.2, volume: 0.32 });
fundo.colar(longe);

// ------------------------------------------------------------ 3. o que é sólido, na frente
const CHAO = 324, blocos = new Tela(W, H);

// o arco grande
const VAO_ARCO = vao(384, 156, 60, 60, 334), VAO_ARCO_TRAS = vao(376, 159, 58, 58, 400);
// manchas de umidade escorridas na pedra
const gasto = (x, y, s) => 0.32 * Math.min(0, fbm(x / 7, y / 34, s) + 0.1) + 0.05 * fbm(x / 22, y / 22, s + 1);
const luzArco = (x, y) => 0.1 * smooth(470, 290, x) - 0.24 * smooth(60, 330, y) + 0.07 + gasto(x, y, 101) - 0.14 * smooth(12, 0, y - 69) * (y >= 69 ? 1 : 0) - 0.12 * smooth(14, 0, y - 159) * (y >= 159 ? 1 : 0);
const noArco = (x, y) => x >= 288 && y >= 48 && y < 334 && !VAO_ARCO(x, y);
alvenaria(blocos, [288, 48, W, 334], noArco, { semente: 5, pedra: PEDRA, fria: PEDRA_FRIA, base: 0.47, alto: [9, 15], largo: [13, 30], luz: luzArco });
// a grossura da parede, vista por dentro do vão
alvenaria(blocos, [324, 96, 444, 334], (x, y) => VAO_ARCO(x, y) && !VAO_ARCO_TRAS(x, y), { semente: 6, pedra: PEDRA_FRIA, fria: PEDRA, base: 0.2, alto: [9, 12], largo: [12, 20], junta: 0.02 });
aduelas(blocos, 384, 156, 60, 60, 13, 17, { semente: 7, pedra: PEDRA, base: 0.62, luz: luzArco });
// cornija, capitéis e pés dos pilares: faixas salientes, claras em cima e escuras embaixo
function faixa(x0, x1, y, h, claro = 0.7) {
  for (let v = 0; v < h; v++)
    for (let x = x0; x < x1; x++) blocos.px(x, y + v, tom(PEDRA, (v === h - 1 ? 0.1 : claro - (0.32 * v) / h + (v === 0 ? 0.12 : 0)) + luzArco(x, y) + 0.07 * noise2(x / 4, v, 13) - ((x - x0) % 17 === 16 ? 0.3 : 0)));
  for (let x = x0; x < x1; x++) blocos.tinge(x, y + h, PEDRA[0], 0.5);
}
// cunhal: as pedras grandes e alternadas da quina
function cunhal(x, y0, y1, luz, s) {
  for (let y = y0, i = 0; y < y1; i++) {
    const l = i % 2 ? 9 : 15, h = 9 + Math.floor(rand(i, s) * 4), dt = 0.16 * (rand(i, s, 1) - 0.5);
    for (let v = 0; v < h && y + v < y1; v++)
      for (let u = 0; u < l; u++) {
        const X = x + u, k = 0.6 + dt + luz(X, y + v) + (v === 0 ? 0.13 : v === h - 2 ? -0.1 : 0) + (u === 0 ? 0.06 : 0) + 0.07 * noise2(X / 3, (y + v) / 3, s);
        blocos.px(X, y + v, tom(PEDRA, v === h - 1 || u === l - 1 ? 0.08 : k - (rand(X, y + v, s) < 0.05 ? 0.14 : 0)));
      }
    y += h;
  }
}
cunhal(288, 69, 150, luzArco, 111);
cunhal(288, 159, 312, luzArco, 112);
faixa(286, W, 62, 7);
for (const [a, b] of [[285, 327], [441, W]]) {
  faixa(a, b, 150, 5);
  faixa(a + 1, b - 1, 155, 4, 0.55);
  faixa(a, b, 312, 6);
  faixa(a - 1, b + 1, 318, 14, 0.56);
}

// a ponte
const VAO_PONTE = vao(228, 318, 48, 56, 334), VAO_PONTE_TRAS = vao(220, 321, 47, 55, 400);
const luzPonte = (x, y) => 0.07 - 0.2 * smooth(244, 330, y) + gasto(x, y, 102) - 0.12 * smooth(9, 0, y - 248) * (y >= 248 ? 1 : 0);
alvenaria(blocos, [156, 240, 288, 334], (x, y) => x >= 156 && x < 288 && y >= 240 && !VAO_PONTE(x, y), { semente: 15, pedra: PEDRA, fria: PEDRA_FRIA, base: 0.47, alto: [8, 11], largo: [11, 23], luz: luzPonte });
alvenaria(blocos, [180, 262, 276, 334], (x, y) => VAO_PONTE(x, y) && !VAO_PONTE_TRAS(x, y), { semente: 16, pedra: PEDRA_FRIA, fria: PEDRA, base: 0.18, alto: [7, 10], largo: [10, 16], junta: 0.02 });
aduelas(blocos, 228, 318, 48, 56, 9, 17, { semente: 17, pedra: PEDRA, base: 0.62, luz: luzPonte });
cunhal(156, 248, 330, luzPonte, 113);
faixa(154, 289, 241, 7, 0.68);

// a árvore: o tronco, a parte de cima (atrás) e o galho em que se pisa
const troncoDir = (y) => 23 + 1.4 * noise(y / 13, 3) + 4 * smooth(296, 326, y) ** 2;
const cilindro = (u) => 0.16 + 0.42 * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(0.1 + u * 0.8))), 1.2) * (0.35 + 0.75 * u);
const alem = new Tela(W, H);
casca(alem, [0, 0, 110, 170], (x, y) => {
  const dir = 30 + 26 * smooth(150, 0, y) + 2 * noise(y / 15, 51), esq = -26 + 34 * smooth(130, 0, y), u = (x - esq) / (dir - esq);
  return u >= 0 && u <= 1 ? [u, y, dir - esq] : undefined;
}, CASCA, { semente: 50, claro: (u) => cilindro(u) * 0.8 });
fundo.colar(alem);
casca(blocos, [0, 150, 60, CHAO + 4], (x, y) => {
  const esq = -16, dir = troncoDir(y), u = (x - esq) / (dir - esq);
  return u <= 1 ? [u, y, dir - esq] : undefined;
}, CASCA, { semente: 52, claro: cilindro });
const galhoFim = 143, galhoBaixo = (x) => 166 + 2.4 * noise(x / 13, 61) + 1.2 * noise(x / 5, 64) + 21 * (1 - smooth(19, 44, x)) - 11 * smooth(126, 140, x);
casca(blocos, [0, 144, 150, 200], (x, y) => {
  const topo = 144 + 6 * smooth(134, 146, x), baixo = galhoBaixo(x), u = (y - topo) / (baixo - topo);
  return u >= 0 && u <= 1 && x < galhoFim + 2.5 * noise(y / 3, 62) ? [u + 0.05 * noise(x / 11, 65), x, baixo - topo] : undefined;
}, CASCA, { semente: 63, claro: (u) => 0.66 - 0.56 * u });
for (const [nx, ny, nr] of [[58, 157, 4], [103, 158, 3]]) // nós da madeira
  for (let y = -nr; y <= nr; y++) for (let x = -nr - 2; x <= nr + 2; x++) {
    const d = Math.hypot(x / (nr + 2), y / nr);
    if (d <= 1) blocos.px(nx + x, ny + y, tom(CASCA, d > 0.75 ? 0.62 - 0.05 * y : d > 0.45 ? 0.16 : 0.4));
  }
for (const [x, y, dx, dy, n] of [[112, 165, 0.7, 1, 9], [134, 158, 1.1, 0.5, 13], [72, 166, -0.5, 1, 7]]) // gravetos
  for (let i = 0; i < n; i++) for (let k = 0; k < (i < n / 2 ? 2 : 1); k++) blocos.px(x + dx * i + k, y + dy * i, tom(CASCA, k ? 0.2 : 0.5));

// o chão: laje e grama em cima, terra e pedras embaixo
rochas(blocos, [0, CHAO, 190, H], (x, y) => y >= CHAO && x < 184 + 5 * noise(y / 5, 71) - (y - CHAO) * 0.1, { semente: 72, pedra: TERRA, tam: [17, 10], base: 0.5, luz: (x, y) => -0.25 * smooth(CHAO + 8, H, y) });
// musgo em tudo que dá para pisar: é o que diz ao jogador "aqui tem chão"
musgo(blocos, 286, W, 48, FOLHA, { semente: 81, grosso: 4.6, sobe: 1.9, fios: 0.14 });
musgo(blocos, 154, 289, 240, FOLHA, { semente: 82, grosso: 3, fios: 0.1 });
musgo(blocos, 0, galhoFim + 1, 144, FOLHA, { semente: 83, grosso: 3.4, fios: 0.05 });
for (let x = 24; x < 182; x++) if (blocos.ler(x, CHAO + 1) === 0 || noise(x / 5, 84) > -0.15) for (let v = -Math.round(1.2 + noise(x / 2, 85)); v < 3 + 2 * noise(x / 4, 86); v++) blocos.px(x, CHAO + v, tom(FOLHA, 0.84 - 0.13 * (v + 1) + 0.1 * (rand(x, v, 87) - 0.5)));

// hera: escorre das bordas e se junta em volta destes pontos
const quina = (x, y, cx, cy, rx, ry, f) => f * (1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2);
hera(blocos, [285, 52, W, 334], (x, y) => Math.max(0.22 - (y - 52) / 26, quina(x, y, 290, 56, 20, 46, 0.62), quina(x, y, 474, 62, 26, 58, 0.66), quina(x, y, 298, 176, 20, 24, 0.36), quina(x, y, 462, 180, 24, 28, 0.42), quina(x, y, 470, 250, 14, 30, 0.2), quina(x, y, 304, 330, 26, 26, 0.4), quina(x, y, 464, 330, 30, 30, 0.5), -0.42), FOLHA, { semente: 91, base: 0.35, luz: (x, y) => 0.7 * luzArco(x, y) });
hera(blocos, [153, 244, 289, 334], (x, y) => Math.max(0.12 - (y - 244) / 22, quina(x, y, 158, 252, 18, 28, 0.5), quina(x, y, 282, 250, 18, 26, 0.5), quina(x, y, 282, 330, 24, 24, 0.5), quina(x, y, 166, 330, 20, 18, 0.4), -0.44), FOLHA, { semente: 92, base: 0.34, luz: luzPonte });
// as lajes do caminho
const RC = new Rng(73);
for (let x = 36; x < 150; ) {
  const l = RC.int(14, 25), h = RC.int(5, 7), claro = RC.range(-0.07, 0.07);
  for (let v = 0; v < h; v++)
    for (let u = 0; u < l; u++) {
      const corte = v === 0 || v === h - 1 ? 2 : v === 1 || v === h - 2 ? 1 : 0;
      if (u < corte || u >= l - corte) continue;
      const k = v === h - 1 ? 0.12 : v < 2 ? 0.82 - 0.08 * v : 0.5 - 0.05 * v;
      blocos.px(x + u, CHAO - 1 + v, tom(PEDRA, k + claro + 0.08 * noise2((x + u) / 2.5, v / 1.5, 74) - (u === l - 1 - corte ? 0.15 : 0) - (rand(x + u, v, 75) < 0.06 ? 0.16 : 0)));
    }
  x += l + RC.int(3, 8);
}
hera(blocos, [0, 150, 26, 322], (x, y) => (y > 270 ? 0.5 * smooth(284, 324, y) - 0.2 : -0.3), FOLHA, { semente: 93, base: 0.36 });
for (const [x, y, n] of [[330, 100, 15], [346, 95, 34], [361, 96, 12], [402, 96, 20], [417, 98, 42], [430, 106, 18], [203, 268, 16], [213, 264, 9], [246, 265, 20], [258, 272, 12], [62, 168, 22], [72, 168, 11], [124, 166, 30], [131, 165, 14], [44, 172, 13]]) cipo(blocos, x, y, n, FOLHA, x * 3 + n, 0.42);

// ------------------------------------------------------------ 4. a cachoeira (pixelfx) e o lago
const QUADROS = 30, DURA = 2, LAGO = 300, MARGEM = 334;
const PALETA_QUEDA = ["#053f45", "#085a5e", "#0b7376", "#0e9094", "#1bb0b5", "#39d6da", "#a4f6f2", "#ffffff"];
/** Todas as quedas no instante t, em RGBA com transparência. */
function quedas(t) {
  const quadro = createFrame(W, H), p = painterFor(quadro);
  QUEDAS.forEach(([cx, topo, meia, alt], i) => {
    const um = createFrame(W, H), q = painterFor(um).place(cx, topo + alt);
    const o = { ...cachoeira.meta.options, palette: PALETA_QUEDA, ledge: false, height: alt, width: meia, seed: 5 + i * 3 };
    cachoeira.draw(q, (t + i * 0.37) % DURA, o);
    const ultima = i === QUEDAS.length - 1, folga = ultima ? 60 : 9;
    // só a primeira queda mostra o rio na borda; as outras nascem da espuma da anterior
    const y0 = i ? topo + 1 : topo - 7, y1 = topo + alt + (ultima ? 14 : 5), x0 = Math.floor(cx - meia - folga), x1 = cx + meia + folga;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const c = um.color[y * W + x], l = um.light[y * W + x];
        if (c) p.blendPx(x, y, c | 0xff000000, (c >>> 24) / 255);
        // o brilho some antes da borda do recorte, senão aparece uma caixa
        if (l) p.add(x, y, l, 0.5 * clamp(Math.min(x - x0, x1 - 1 - x, y - y0 + 4, y1 - 1 - y) / 8));
      }
  });
  return quadro;
}
const quadroDaQueda = (t) => {
  const tela = new Tela(W, H);
  composite(quedas(t), new Uint8ClampedArray(tela.d.buffer), null);
  return tela;
};
const parada = quadroDaQueda(0).cada((x, y, c) => (c >>> 24 > 90 ? (c | 0xff000000) >>> 0 : 0));

// o lago espelha o que está acima dele, quebrado em tracinhos horizontais
const cenaFundo = fundo.copia().colar(parada), cena = cenaFundo.copia().colar(blocos);
const ehPilar = (x) => (x >= 150 && x < 182) || (x >= 274 && x < 327) || x >= 441;
for (let y = LAGO; y < H; y++)
  for (let x = 176; x < W; x++) {
    const f = (y - LAGO) / (H - LAGO), balanco = Math.round((1 + 4 * f) * noise2(y / 1.7, x / 30, 120));
    const X = Math.floor((x + balanco) / 2) * 2, linha = ehPilar(X) && y >= MARGEM ? MARGEM : LAGO;
    const Y = linha - 1 - Math.round((y - linha) * 1.5 + 1.5 * noise2(x / 5, y / 2, 121));
    const visto = (linha === MARGEM ? cena : cenaFundo).ler(X, Y) || NEVOA[2];
    let c = mix(mix(visto, tom(AGUA, 0.08 + 0.7 * luma(visto)), 0.8), AGUA[2], 0.22 + 0.3 * f);
    const onda = noise2(x / 9, y / 1.15, 122);
    if (onda > 0.55) c = mix(c, AGUA[6], 0.3);
    else if (onda < -0.6) c = mix(c, AGUA[0], 0.45);
    if (y === LAGO && noise(x / 5, 123) > -0.35) c = mix(c, AGUA[7], 0.45);
    fundo.px(x, y, c);
  }

// vitórias-régias e pedras na margem
const seco = new Set();
function folhaDagua(x, y, l, flor) {
  for (let v = -5; v <= 3; v++) for (let u = -l; u <= l; u++) seco.add((y + v) * W + x + u);
  for (let v = -2; v <= 2; v++)
    for (let u = -l; u <= l; u++) {
      const d = (u / l) ** 2 + (v / 2.3) ** 2;
      if (d > 1 || (v > 0 && Math.abs(u - l * 0.25) < v * 0.9)) continue;
      fundo.px(x + u, y + v, tom(FOLHA, 0.56 - 0.13 * v + 0.12 * noise(u / 2.5, x) - (d > 0.8 && v > 0 ? 0.2 : 0)));
    }
  for (let u = -l + 1; u <= l; u++) fundo.tinge(x + u, y + 3, AGUA[0], 0.6);
  if (flor) for (const [dx, dy, k] of [[0, -3, 5], [-1, -2, 4], [1, -2, 4], [0, -2, 6], [-2, -3, 3], [2, -3, 3], [0, -4, 4]]) fundo.px(x - 2 + dx, y + dy, FLOR[k]);
}
for (const [x, y, l, f] of [[207, 341, 8], [226, 349, 11, 1], [252, 343, 7], [262, 353, 9], [338, 344, 8], [352, 352, 11, 1], [420, 346, 9], [436, 354, 8], [196, 354, 7], [402, 355, 7], [290, 350, 6], [318, 355, 8]]) folhaDagua(x, y, l, f);
const RM = new Rng(131);
function pedra(cx, cy, rx, ry, r = PEDRA_FRIA, base = 0.36) {
  rochas(blocos, [cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2], (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + 0.25 * noise(x / 3, cx), { semente: cx, pedra: r, tam: [9, 7], base });
}
for (const [cx, cy, rx, ry] of [[186, 336, 13, 9], [272, 337, 9, 7], [328, 336, 9, 7], [440, 336, 9, 7]]) {
  pedra(cx, cy, rx, ry);
  moita(verde(blocos, FOLHA), cx - 2, cy - ry * 0.6, rx * 0.8, 4, { n: 9, semente: RM.int(0, 9999), tufo: [2.4, 4], base: 0.42, forca: 0.15, volume: 0.32 });
}
// pedras molhadas na beira de cada degrau da cachoeira
for (const [cx, cy, rx, ry] of [
  [360, 206, 8, 4], [399, 205, 7, 5], [356, 242, 8, 5], [413, 241, 8, 5], [355, 284, 8, 5], [418, 276, 7, 5],
  [351, 303, 8, 5], [366, 306, 5, 3], [388, 306, 6, 3], [420, 303, 8, 5],
])
  for (let v = -ry; v <= ry; v++)
    for (let u = -rx; u <= rx; u++) {
      const d = (u / rx) ** 2 + (v / ry) ** 2 + 0.22 * noise2(u / 3, v / 3, cx);
      if (d > 1) continue;
      const k = 0.4 - 0.3 * (v / ry) - 0.08 * (u / rx) + 0.1 * noise2(u / 2.4, v / 1.8, cx + 1);
      blocos.px(cx + u, cy + v, d > 0.72 && v < 0 ? AGUA[6] : tom(NEVOA, clamp(k, 0.14, 0.8)));
    }
for (const [x, y, n] of [[354, 200, 6], [404, 199, 6], [349, 237, 7], [419, 236, 7], [349, 279, 6], [424, 271, 6]]) moita(verde(blocos, FOLHA_FRIA, 0.06), x, y, 7, 4, { n, semente: RM.int(0, 9999), tufo: [2.6, 4.6], base: 0.42, forca: 0.2, volume: 0.32 });

// ------------------------------------------------------------ 5. copa, lanternas, plantas e flores
const escuro = (x, y, k) => fundo.px(x, y, tom(FOLHA_FRIA, k));
const RT = new Rng(141);
// galhos altos saindo do tronco, com folhas contra o clarão
for (const [x, y, a, n, s] of [[40, 46, -0.35, 74, 1], [48, 20, 0.12, 96, 2], [30, 84, -0.2, 48, 3]]) {
  let px = x, py = y, ang = a;
  for (let i = 0; i < n; i++) {
    const g = 4.5 * (1 - i / n) + 1;
    for (let k = -g / 2; k <= g / 2; k++) fundo.px(px, py + k, tom(CASCA, 0.12 + (k < 0 ? 0.12 : 0) + 0.06 * noise(i / 3, s)));
    ang += 0.05 * noise(i / 8, s + 150) + 0.002;
    px += Math.cos(ang);
    py += Math.sin(ang);
    if (i > 14 && i % 7 === 0) ramo(escuro, px, py, RT.range(0.6, 2.2), RT.range(9, 18), { semente: s * 100 + i, folhas: 7, tam: [5, 9], t: RT.range(0.16, 0.34), queda: 0.7, haste: 0.05 });
  }
}
for (const [x, y, a, n] of [[288, 0, 2.2, 22], [310, 0, 1.9, 26], [336, 0, 1.4, 20], [372, 0, 1.8, 24], [404, 0, 1.5, 20], [446, 0, 2, 26], [470, 0, 1.7, 30]]) ramo(escuro, x, y, a, n, { semente: x, folhas: 9, tam: [6, 10], t: 0.22, queda: 0.6, haste: 0.05 });

const LANTERNA = [
  ".....k.....", "....k.k....", ".....k.....", "...khhkk...", "..khbbbbk..", ".khbbbbbbk.", "khhkkkkkkkk", ".kyywkwyyk.", ".kywwkwwyk.", ".kywwkwwyk.",
  ".koywkwyok.", ".koyykyyok.", ".kroykyork.", "khhkkkkkkkk", ".kbbbbbbbk.", "..kkkkkkk..", "....kkk....",
];
const COR_LANTERNA = { k: hex("#17110f"), h: hex("#8a5f2c"), b: hex("#3a2a1c"), y: hex("#f9dc6c"), w: hex("#fffbe2"), o: hex("#f0a236"), r: hex("#c4661f") };
const LUZES = []; // [x, y, raio]: o jogo acende um halo em cada uma
function lanterna(t, x, y, corrente, raio) {
  for (let i = 1; i <= corrente; i++) t.px(x, y - i, tom(CASCA, i % 2 ? 0.3 : 0.62));
  desenho(t, LANTERNA, COR_LANTERNA, x - 5, y);
  LUZES.push([x, y + 10, raio]);
}
lanterna(fundo, 94, 180, 13, 62);
for (const x of [306, 462]) {
  for (let i = -5; i <= 5; i++) blocos.px(x + i, 183, COR_LANTERNA.k);
  for (let i = -4; i <= 4; i++) blocos.px(x + i, 182, COR_LANTERNA.h);
  lanterna(blocos, x, 186, 3, 56);
}

// chão da esquerda: samambaias e flores azuis, na frente do jogador só até a canela
const frente = new Tela(W, H), RF = new Rng(151);
const planta = (t, r) => (x, y, k) => t.px(x, y, tom(r, k));
for (let i = 0; i < 54; i++) {
  const x = RF.range(-6, 186), perto = i / 54;
  lamina(planta(blocos, perto < 0.5 ? FOLHA_FRIA : FOLHA), x, H + 3, -Math.PI / 2 + RF.range(-0.7, 0.7), RF.range(16, 32), RF.range(2.4, 4), RF.range(0.9, 1.7) * RF.sign(), 0.2 + 0.24 * perto);
}
function flor(t, x, y, q, s, haste) {
  for (let i = 0; i < haste; i++) t.px(x + Math.round(1.5 * Math.sin(i / 6 + s)) - Math.round(1.5 * Math.sin(s)), y + i, tom(FOLHA, 0.42 - i * 0.008));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + s;
    folha((X, Y, k) => t.px(X, Y, tom(FLOR, k)), x, y, a, q, q * 0.72, 0.52 + 0.1 * Math.sin(a * 3) - 0.14 * Math.sin(a), { nervura: 0.12, dobra: 0.1 });
  }
  for (const [dx, dy, c] of [[0, 0, "#fffbe2"], [1, 0, "#f9dc6c"], [0, 1, "#f9dc6c"], [1, 1, "#e0a93c"], [-1, 0, "#c4f2fd"], [0, -1, "#c4f2fd"]]) t.px(x + dx, y + dy, hex(c));
}
for (const [x, y, q, s] of [[17, 341, 7.5, 1], [38, 349, 7, 2.2], [55, 341, 5.5, 0.4], [6, 353, 6.5, 3], [120, 345, 6.5, 1.7], [137, 340, 5, 2.6], [150, 351, 6.5, 0.9], [86, 350, 5, 2]]) flor(blocos, x, y, q, s, H - y);
for (let i = 0; i < 20; i++)
  lamina(planta(blocos, i < 10 ? FOLHA_FRIA : FOLHA), RF.range(438, 486), H + 3, -Math.PI / 2 + RF.range(-0.7, 0.4), RF.range(14, 28), RF.range(2.4, 3.8), RF.range(0.9, 1.7) * RF.sign(), 0.2 + 0.012 * i);
for (const [x, y, q, s] of [[470, 338, 6.5, 0.7], [455, 347, 5.5, 2.1], [476, 352, 6, 1.4]]) flor(blocos, x, y, q, s, H - y);
// tufos de capim que passam na frente dos pés
for (const [x0, x1, y, n] of [[26, 154, CHAO, 46], [158, 286, 240, 30], [6, 138, 144, 26], [292, 474, 48, 44]])
  for (let i = 0; i < n; i++) {
    const x = Math.floor(RF.range(x0, x1)), h = RF.int(2, 4), d = RF.pick([-1, 0, 1]);
    for (let v = 0; v < h; v++) frente.px(x + (v > 1 ? d : 0), y - v + 1, tom(FOLHA, 0.5 + 0.14 * v));
  }

// ------------------------------------------------------------ 6. luz sobre o que foi pintado
const beira = (x, y) => VAO_ARCO(x - 7, y) || VAO_ARCO(x + 7, y) || VAO_ARCO(x, y + 7) || y > 306;
iluminar(blocos, 384, 215, 130, hex("#22bfc2"), 0.55, { pode: (x, y) => x > 316 && x < 452 && beira(x, y) });
for (const [x, y, raio] of LUZES) {
  iluminar(blocos, x, y, raio, hex("#ff9a3c"), 0.85, { base: 0.32 });
  iluminar(fundo, x, y, raio * 0.9, hex("#ff9a3c"), 0.3);
}

// ------------------------------------------------------------ 7. o que se mexe
const cascata = folhaDeQuadros(QUADROS, 6, [326, 130, 116, 186], (i) => quadroDaQueda((i / QUADROS) * DURA));

// brilhos que correm no lago, mais fortes embaixo da cachoeira
const lago = folhaDeQuadros(16, 4, [180, LAGO, 300, 60], (i) => {
  const t = new Tela(W, H), fase = i / 16;
  for (let y = LAGO + 1; y < H; y++)
    for (let x = 180; x < W; x++) {
      const perto = Math.exp(-(((x - 388) / (22 + (y - LAGO) * 0.25)) ** 2)) * (1 - 0.35 * ((y - LAGO) / 60));
      // o ruído anda em círculo, então o último quadro encaixa no primeiro
      const a = TAU * (fase + 0.13 * y), n = noise2(x / 6 + 0.9 * Math.cos(a), y * 0.9 + 0.7 * Math.sin(a), 201) + 0.4 * noise2(x / 2.5 + 0.8 * Math.sin(a), y * 1.1 - 0.7 * Math.cos(a), 202);
      const passa = 0.98 - 0.62 * perto;
      if (n > passa && !seco.has(y * W + x)) t.px(x, y, rgba(perto > 0.35 && n > passa + 0.3 ? AGUA[8] : perto > 0.2 ? AGUA[7] : AGUA[6], perto > 0.2 ? 0.8 : 0.4));
    }
  return t;
});

// feixes de luz descendo do clarão; o jogo soma isto por cima e faz respirar
const raios = new Tela(W, H).cada((x, y) => {
  const dx = x - 226, dy = y + 70, a = Math.atan2(dx, dy), longe1 = Math.hypot(dx, dy) / 420;
  let f = 0;
  for (const [c, l, k] of [[-0.44, 0.05, 0.6], [-0.27, 0.035, 0.8], [-0.1, 0.05, 0.75], [0.09, 0.03, 0.6], [0.2, 0.055, 0.9], [0.4, 0.04, 0.6]]) f += k * Math.max(0, 1 - ((a - c) / l) ** 2);
  f *= smooth(1.0, 0.25, longe1) * (0.75 + 0.25 * noise(a * 90, 211));
  const v = degrau(f, 6, x, y);
  return v > 0 ? rgba(hex("#a9dfbf"), Math.min(0.2, v * 0.17)) : 0;
});

const vagalumes = (n, semente) => ({ tipo: "particulas", soma: true, n, semente, area: [30, 60, 420, 250], balanco: [22, 15], tamanho: [1, 2], cores: ["c9f25a", "e6ff9a"], pisca: 4.5, halo: 9 });
salvarCena("1-1/1", "Floresta em Ruínas", { fundo, raios, lago, cascata, blocos, frente }, {
  atras: [
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.6, 1, 12] },
    { tipo: "quadros", arquivo: "lago", quadros: 16, colunas: 4, porSegundo: 8, em: [[180, LAGO, 0]] },
    { tipo: "quadros", arquivo: "cascata", quadros: QUADROS, colunas: 6, porSegundo: QUADROS / DURA, em: [[326, 130, 0]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "luzes", cor: "ff9d3d", forca: 0.36, em: LUZES },
    vagalumes(20, 0),
  ],
  frente: [{ tipo: "imagem", arquivo: "frente" }, vagalumes(6, 20)],
});

// ============================================================ o segundo andar: a nascente, na copa da mata
{
  const [alto, meio, beira, galho, arco] = pisos("1-1/2"), f = new Tela(W, H), b = new Tela(W, H), frente = new Tela(W, H);
  ceuEmFaixas(f, NEVOA.slice(1, 13), { y1: 470, ruido: 0.1, semente: 301, clarao: [150, 96, 96, 0.5] });
  estrelado(f, 90, ["#a9dfbf", "#d2f2d0"], { semente: 302, y1: 150 });
  disco(f, 150, 92, 33, NEVOA.slice(9), { semente: 303, halo: 2.8, forca: 0.55, manchas: 0.2 });
  // as copas ao longe, uma fileira na frente da outra, e a torre que sobra das ruínas
  const copas = (y, k, s, q) => { for (let i = 0; i < 15; i++) { const x = i * 35 + 20 * rand(i, s), a = 26 * rand(i, s + 1); moita((X, Y, t) => f.px(X, Y, tom(NEVOA, k + 0.2 * t)), x, y - a, 30, 22 + a * 0.4, { n: 30, semente: s + i * 7, tufo: [5, 9] }); } for (let y1 = y; y1 < H; y1++) for (let x = 0; x < W; x++) f.px(x, y1, mix(f.ler(x, y1) || NEVOA[3], tom(NEVOA, k + 0.04), q)); };
  copas(282, 0.36, 311, 0.7);
  const torreVelha = (x, y) => x >= 196 && x < 262 && y > 150 + 14 * noise(x / 9, 315) + (x > 236 ? 26 : 0) && !vao(218, 206, 7, 9, 232)(x, y) && !vao(243, 262, 7, 9, 288)(x, y), pedraLonge = new Tela(W, H);
  alvenaria(pedraLonge, [196, 130, 262, H], torreVelha, { semente: 316, pedra: PEDRA, fria: PEDRA_FRIA, base: 0.42, alto: [7, 9], largo: [10, 16], luz: (x) => 0.12 - 0.3 * smooth(200, 262, x) });
  hera(pedraLonge, [194, 130, 264, H], (x, y) => 0.5 * noise2(x / 16, y / 26, 317) - 0.1, FOLHA, { semente: 318, base: 0.34 });
  pedraLonge.cada((x, y, c) => void (c && f.px(x, y, mix(c, tom(NEVOA, 0.42), 0.5))));
  copas(330, 0.24, 321, 0.85);
  // o paredão da direita, de onde a água sai
  const parede = (x, y) => x > 330 + 16 * noise(y / 34, 331) + 6 * noise(y / 9, 332) - 26 * smooth(200, 340, y) + 30 * smooth(70, 0, y);
  rochas(f, [280, 0, W, H], parede, { semente: 333, pedra: PEDRA_FRIA, tam: [17, 14], base: 0.32, luz: (x, y) => (parede(x - 3, y) ? 0 : 0.26) - 0.14 * smooth(120, H, y) - 0.1 * smooth(420, W, x) });
  hera(f, [290, 0, W, H], (x, y) => 0.6 * noise2(x / 30, y / 40, 334) + 0.1 - 0.5 * Math.exp(-(((x - 384) / 26) ** 2)), FOLHA_FRIA, { semente: 335, base: 0.4 });
  for (let y = 60; y < H; y++) for (let x = 372; x < 397; x++) f.px(x, y, tom(NEVOA, 0.16 + 0.1 * noise2(x / 3, y / 16, 336))); // o leito escuro atrás da queda
  // a árvore velha da esquerda, com o galho que serve de caminho
  casca(f, [0, 0, 80, H], aoLongo([[22, H + 10, 62], [20, 250, 50], [26, 120, 44], [14, -10, 40]]), CASCA, { semente: 341, claro: (u) => 0.18 + 0.5 * smooth(0.3, 1, u), luz: (x, y) => -0.08 * smooth(200, H, y) });
  pintaGalhos(f, [...galhada(30, 116, -0.62, 46, 9, { semente: 342, nivel: 5 }), ...galhada(18, 40, -0.2, 50, 8, { semente: 343, nivel: 5 })], cascaDe(CASCA, { semente: 344, lado: 1, base: 0.4 }));
  casca(b, [30, 200, 176, 250], (x, y) => { const g = 26 + 2 * noise(x / 11, 345) - 5 * smooth(130, 158, x); return x < galho.x1 + 1.5 * noise(y / 3, 346) && x >= galho.x0 - 40 && y >= galho.y && y < galho.y + g ? [(y - galho.y) / g, x, g] : undefined; }, CASCA, { semente: 347, claro: (u) => 0.82 - 0.66 * u });
  for (let y = 0; y < H; y++) for (let x = 0; x < galho.x0; x++) if (b.ler(x, y)) { f.px(x, y, b.ler(x, y)); b.px(x, y, 0); }
  musgo(b, galho.x0, galho.x1, galho.y, FOLHA, { semente: 348, grosso: 4, fios: 0.12 });
  // as pedras: duas lajes caídas do arco e as beiras do paredão
  const claro = (x, y) => 0.1 - 0.16 * smooth(0, 24, y - 132);
  laje(b, f, meio, { pedra: PEDRA, fria: PEDRA_FRIA, semente: 351, luz: () => 0.04 }); laje(b, f, arco, { pedra: PEDRA, fria: PEDRA_FRIA, semente: 352, luz: () => -0.02 });
  for (const p of [meio, arco]) { musgo(b, p.x0, p.x1, p.y, FOLHA, { semente: p.y, grosso: 3, fios: 0.14 }); sombraDe(f, p, 0.35); hera(b, [p.x0, p.y + 6, p.x1, p.base], (x) => 0.3 - (x - p.x0) / 40, FOLHA, { semente: p.y + 1, base: 0.42 }); }
  for (const [p, s] of [[alto, 361], [beira, 362]]) ilha(b, f, p, { pedra: PEDRA_FRIA, topo: FOLHA, semente: s, ponta: 20, claro: 0.46 });
  // folhagem que emoldura a cena
  for (const [x, y, rx, ry, n, s] of [[14, 6, 62, 26, 70, 371], [96, -4, 50, 16, 40, 372], [4, 70, 26, 26, 30, 373], [470, 2, 46, 18, 40, 374], [476, 340, 40, 34, 46, 375], [2, 352, 46, 26, 44, 376]]) moita((x1, y1, k) => frente.px(x1, y1, tom(FOLHA_FRIA, k * 0.62)), x, y, rx, ry, { n, semente: s, tufo: [6, 10] });
  for (const [x, c, s] of [[60, 58, 381], [104, 30, 382], [432, 44, 383], [460, 70, 384]]) cipo(frente, x, 8, c, FOLHA_FRIA, s, 0.42);
  lanterna(f, 292, 78, 78, 46); iluminar(f, 292, 88, 60, hex("#ff9d3d"), 0.5);
  salvarCena("1-1/2", "Floresta em Ruínas", { fundo: f, raios: feixes([150, 60], [[-0.3, 0.07, 0.7], [0.06, 0.06, 0.8], [0.36, 0.08, 0.7], [0.72, 0.06, 0.5]], hex("#a9dfbf"), { forca: 0.16, semente: 391 }), jorro: filete(23, 302, AGUA.slice(4), 392), espuma: respingo(34, 12, ["#a4fbf6", "#ffffff"], 393), blocos: b, frente }, {
    atras: [
      { tipo: "imagem", arquivo: "fundo" },
      { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.55, 1, 11] },
      { tipo: "quadros", arquivo: "jorro", quadros: 6, porSegundo: 13, em: [[373, 58, 0]] },
      { tipo: "imagem", arquivo: "blocos" },
      { tipo: "quadros", arquivo: "espuma", quadros: 6, porSegundo: 11, em: [[367, 170, 0]] },
      { tipo: "luzes", cor: "ff9d3d", forca: 0.36, em: LUZES.slice(-1) },
      vagalumes(18, 60),
    ],
    frente: [{ tipo: "imagem", arquivo: "frente" }, vagalumes(6, 90)],
  });
}
