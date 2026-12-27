// Pinta o cenário da quinta fase: penhascos e ilhas no céu, com um moinho, sobre um vale de montanhas azuis.
//   node arte/fase1-5.mjs            grava as camadas em src/main/resources/cenario/1-5
//   node arte/fase1-5.mjs previa.png grava também uma prévia

import {
  alvenaria, aoLongo, cabo, casca, cipo, clamp, degrau, folhaDeQuadros, H, hex, lerp, mapa, massa, mix, moita, musgo, noise, noise2, nuvem, pisos,
  poligono, rampa, rand, relevo, rgba, Rng, rochas, salvarCena, smooth, TAU, Tela, tom, W,
} from "./pincel.mjs";
import { composite, createFrame, painterFor } from "./pixelfx/src/core/index.js";
import * as cachoeira from "./pixelfx/src/fx/water/waterfall.js";
import { filete, pendente } from "./encanto.mjs";
import { balao, ceuEmFaixas, cordilheira, ilha, marDeNuvens, recorte, sombraDe } from "./pecas.mjs";

const CEU = rampa("#5aa7e4", "#63b0ea", "#6db8ee", "#78c1f2", "#86caf5", "#97d3f7", "#a9dcf8", "#bde5f9", "#d2eefb");
const NUVEM = rampa("#8fc3e8", "#a9d3f0", "#c4e3f6", "#dcf0fb", "#f0f9fe", "#ffffff");
const LONGE = rampa("#5b98cb", "#66a4d4", "#72b0dc", "#80bbe3", "#91c7e9");
const MEIO = rampa("#3a6ca2", "#427aae", "#4c88ba", "#5897c4", "#68a7cf", "#7cb7d8");
const PERTO = rampa("#25406f", "#2b4c7e", "#32598c", "#3b6899", "#4778a4", "#5589ae");
const MATA = rampa("#2a5272", "#33647f", "#3f7789", "#4f8b92", "#639f99", "#7bb3a1");
const ROCHA = rampa("#1d1a2c", "#2a212c", "#3a2b30", "#4c3834", "#624741", "#7b5b4a", "#967459", "#b5936b", "#d2b685");
const CINZA = rampa("#20233a", "#30313f", "#454956", "#5e6167", "#7b7c78", "#98978a", "#b6b3a1", "#d2cfba");
const VAO = rampa("#191b33", "#1f223c", "#262944", "#2e304b", "#383952", "#45435a");
const GRAMA = rampa("#1d3f35", "#2a5838", "#387038", "#51873c", "#6d9f41", "#87b647", "#a5d24d", "#c8ea72");
const COPA = rampa("#1c2f3c", "#234646", "#2d5a4d", "#3a6d4d", "#4d804b", "#66934a", "#83a94e", "#a3c25a", "#c6db76");
const TRONCO = rampa("#1f1826", "#33242a", "#4a332f", "#654736", "#836041", "#a37d52", "#c39e6c");
const CAL = rampa("#5d5058", "#83705f", "#ab9474", "#cfb98f", "#e9d9b0", "#faf1d3");
const TELHA = rampa("#3f1c2c", "#602934", "#863a3a", "#ad5241", "#cd7350", "#e69a6c");

const solido = mapa("1-5/1"), chao = massa(solido, { semente: 25, lado: 2.2, desce: 4, come: 3.5 });
const PISOS = [[0, 120, 300], [192, 240, 228], [336, 480, 156], [228, 276, 84], [0, 84, 36]];

// ------------------------------------------------------------ 1. céu, nuvens e montanhas, cada um na sua camada
const ceu = new Tela(W, H).cada((x, y) => tom(CEU, degrau(clamp(0.02 + 0.98 * smooth(-60, 262, y) + 0.05 * noise2(x / 60, y / 14, 31), 0, 0.999), 18, x, y)));
const faixa = (alto, lista) => {
  const t = new Tela(W, alto), pinta = (x, y, k) => t.px(((Math.floor(x) % W) + W) % W, y, tom(NUVEM, k));
  for (const [x, base, larg, h, n, s] of lista) nuvem(pinta, x, base, larg, h, { n, semente: s, claro: 0.72 });
  return t;
};
const nuvensAltas = faixa(240, [[60, 40, 92, 26, 9, 41], [196, 24, 60, 11, 7, 42], [330, 58, 116, 34, 11, 43], [452, 30, 60, 12, 7, 44], [140, 128, 96, 26, 10, 45], [286, 146, 88, 22, 9, 46], [400, 122, 70, 17, 8, 47], [30, 158, 86, 20, 8, 48]]);
const nuvensBaixas = faixa(330, [[40, 306, 120, 32, 11, 51], [170, 292, 74, 15, 8, 52], [262, 312, 130, 36, 12, 53], [404, 300, 110, 26, 10, 54]]);
const mar = faixa(H, [[20, 372, 130, 40, 11, 61], [118, 374, 120, 32, 10, 62], [214, 372, 140, 44, 12, 63], [318, 374, 124, 34, 10, 64], [420, 372, 136, 42, 12, 65]]);

const crista = (x, s) => 1 - 2.1 * Math.abs(noise(x, s)); // picos agudos
const montes = new Tela(W, H);
/** Uma fileira de montanhas: faces claras viradas para a esquerda, escurecendo e depois sumindo na névoa do vale. */
function serra(r, base, alto, vale, larg, s, ponta, mata) {
  for (let x = 0; x < W; x++) {
    const abre = Math.exp(-(((x - 214) / vale[0]) ** 2)) * vale[1], topo = Math.round(base + abre - alto * (0.66 * lerp(0.5 + noise(x / larg, s), crista(x / larg, s), ponta) + 0.26 * lerp(noise(x / (larg * 0.4), s + 1), crista(x / (larg * 0.37), s + 1), ponta)) - 3 * noise(x / 5, s + 2) - (mata ? 2.4 * Math.abs(Math.sin(x / 2.7 + 2 * noise(x / 9, s))) : 0));
    for (let y = Math.max(0, topo); y < H; y++) {
      const d = y - topo, face = noise2((x + d * 0.7) / 15, (d + 6 * noise(x / 13, s + 3)) / 21, s + 4) + 0.5 * noise2((x + d * 0.5) / 6, d / 8, s + 5);
      let k = 0.64 + 0.22 * face - 0.42 * smooth(0, 130, d);
      if (mata) k += 0.3 * noise2(x / 3, y / 2.2, s + 6) + 0.12 * noise2(x / 21, y / 13, s + 7);
      const nevoa = degrau(0.74 * smooth(250, 366, y), 8, x, y), c = mata && noise2(x / 26, y / 17, s + 8) + 0.5 * noise2(x / 4, y / 3, s + 9) > 0.05 - 0.4 * smooth(40, 0, d) ? tom(MATA, k + 0.12) : tom(r, k);
      montes.px(x, y, mix(c, hex("#a9d6f0"), nevoa));
    }
  }
}
serra(LONGE, 196, 60, [92, 34], 46, 71, 0.8, false);
serra(MEIO, 226, 84, [90, 66], 52, 81, 0.45, false);
serra(PERTO, 262, 104, [100, 104], 60, 91, 0.12, true);

// ------------------------------------------------------------ 2. atrás do jogador: a raiz dos penhascos, árvores e casas
const fundo = new Tela(W, H), sombra = new Tela(W, H);
for (const p of [
  [[350, 176], [480, 176], [480, 360], [456, 360], [444, 322], [430, 292], [406, 250], [382, 218], [360, 196]],
  [[0, 80], [78, 58], [70, 88], [56, 110], [46, 134], [30, 152], [18, 182], [0, 206]],
  [[0, 330], [112, 322], [98, 342], [84, 360], [0, 360]],
  [[196, 238], [236, 238], [228, 262], [222, 276], [214, 288], [209, 270], [204, 262]],
  [[232, 94], [272, 94], [264, 118], [257, 130], [251, 142], [246, 126], [240, 116]],
]) poligono(sombra, p, 1);
rochas(fundo, [0, 0, W, H], (x, y) => sombra.ler(x + 2 * noise(y / 5, 101), y), { semente: 102, pedra: VAO, tam: [15, 12], base: 0.56, luz: (x, y) => -0.1 * noise2(x / 40, y / 40, 103) });
// a boca de uma gruta atrás da cachoeira, com uma luz rosada no fim
const GRUTA = rampa("#140f26", "#231737", "#3d2148", "#6a3560", "#a85a80", "#e08fa6", "#ffc9cc");
for (let y = 284; y < 325; y++)
  for (let x = 446; x < W; x++) {
    const d = Math.hypot((x - 486) / (31 + 3 * noise(y / 5, 104)), (y - 326) / (37 + 3 * noise(x / 4, 105)));
    if (d < 1) fundo.px(x, y, tom(GRUTA, degrau(clamp(0.96 - 0.98 * Math.hypot((x - 484) / 27, (y - 312) / 30)), 9, x, y)));
    else if (d < 1.12) fundo.px(x, y, tom(VAO, y < 300 ? 0.9 : 0.1));
  }
// raízes penduradas
const RR = new Rng(111);
for (let i = 0; i < 90; i++) {
  let x = RR.range(0, W), y = 0;
  const alvo = RR.pick([...PISOS]);
  x = RR.range(alvo[0] + 4, alvo[1] - 4);
  for (y = H - 2; y > alvo[2] && !(sombra.ler(x, y) || solido(x, y)); y--);
  if (y <= alvo[2] || y > H - 6) continue;
  let a = RR.range(-0.4, 0.4);
  for (let k = 0, n = RR.int(4, 16); k < n; k++) ((a += RR.range(-0.3, 0.3)), (x += Math.sin(a) * 0.7), fundo.px(x, y + k, tom(TRONCO, 0.34 - 0.015 * k)));
}
const pinta = (t, r, desl = 0) => (x, y, k) => t.px(x, y, tom(r, k + desl));
const madeira = (pontos, semente) => casca(fundo, [0, 0, W, H], aoLongo(pontos), TRONCO, { semente, claro: (u) => 0.74 - 0.62 * u, luz: () => 0 });
function arvore(x, y, alto, rx, ry, semente) {
  const g = Math.max(4, rx * 0.26);
  madeira([[x - g, y + 3, g * 0.7], [x - g * 0.4, y - 5, g * 0.8], [x - 1, y - alto * 0.5, g * 0.7]], semente + 1);
  madeira([[x + g, y + 3, g * 0.7], [x + g * 0.4, y - 5, g * 0.8], [x + 1, y - alto * 0.5, g * 0.7]], semente + 2);
  madeira([[x, y + 2, g * 1.3], [x, y - alto * 0.4, g], [x + 2, y - alto, g * 0.9]], semente);
  if (rx > 24) for (const l of [-1, 1]) madeira([[x, y - alto * 0.5, g * 0.6], [x + l * rx * 0.3, y - alto * 0.85, g * 0.5], [x + l * rx * 0.5, y - alto * 1.1, g * 0.3]], semente + 5 + l);
  const cy = y - alto - ry * 0.55;
  moita(pinta(fundo, COPA), x + 3, cy + 3, rx * 0.96, ry * 0.94, { n: 26, semente: semente + 8, tufo: [rx * 0.22, rx * 0.3], base: 0.14, forca: 0.1, volume: 0.12 });
  moita(pinta(fundo, COPA), x, cy, rx * 0.86, ry * 0.8, { n: Math.round(18 + rx / 2), semente: semente + 9, tufo: [rx * 0.2, rx * 0.3], base: 0.44, forca: 0.24, volume: 0.36 });
}
arvore(34, 301, 44, 46, 36, 121);
arvore(201, 229, 11, 11, 9, 141);
const arbusto = (x, y, rx, ry, s, r = COPA, desl = 0) => moita(pinta(fundo, r, desl), x, y - ry * 0.6, rx, ry * 0.7, { n: 12, semente: s, tufo: [ry * 0.36, ry * 0.56], base: 0.44, forca: 0.24, volume: 0.34 });
const OURO = rampa("#4a3a2c", "#7a5a2c", "#a87c2e", "#cf9f36", "#e8bf48", "#f7db74");
for (const [x, y, rx, ry, s, r] of [[78, 300, 12, 10, 151], [92, 301, 8, 6, 152], [104, 301, 9, 8, 153, OURO], [343, 157, 7, 6, 154], [416, 157, 9, 9, 155, OURO], [426, 157, 7, 6, 156], [476, 157, 9, 12, 158], [264, 85, 8, 8, 157], [232, 229, 6, 6, 158], [12, 37, 14, 12, 159], [28, 37, 9, 8, 160, OURO]]) arbusto(x, y, rx, ry, s, r);

// a casa de telhado vermelho, na escala do cavaleiro
const viga = (x, y, w, h, k = 0.34) => {
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) fundo.px(x + u, y + v, tom(TRONCO, k + (u === 0 || v === 0 ? 0.14 : 0) - (u === w - 1 && w > 1 ? 0.1 : 0) + 0.06 * noise2((x + u) / 5, (y + v) / 5, 161)));
};
const janela = (x, y, w, h) => {
  viga(x - 2, y - 2, w + 4, h + 4, 0.46);
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) fundo.px(x + u, y + v, tom(PERTO, 0.16 + (0.5 * (h - v)) / h + (u + v < w * 0.7 ? 0.2 : 0)));
  viga(x + (w >> 1), y, 1, h, 0.4);
  viga(x, y + (h >> 1), w, 1, 0.4);
};
const porta = (x, y, w, h) => relevo(fundo, [x, y, x + w, y + h], (X, Y) => {
  const u = X + 0.5 - x - w / 2, v = Y - y;
  if (Math.abs(u) > w / 2 || v < 0 || v >= h || (v < w / 2 && Math.hypot(u, v - w / 2) > w / 2 + 0.3)) return undefined;
  return u > w * 0.2 && u < w * 0.34 && v > h * 0.5 && v < h * 0.5 + 2 ? 0.95 : 0.46 - ((X - x) % 3 === 0 ? 0.16 : 0);
}, TRONCO);
const CASA = [352, 408, 122]; // esquerda, direita e alto da parede
relevo(fundo, [388, 84, 399, 110], (x, y) => (x >= (y < 88 ? 388 : 389) && x < (y < 88 ? 399 : 398) && y >= 84 ? 0.56 - ((y % 4 === 0) !== ((x + (Math.floor(y / 4) % 2) * 3) % 5 === 0) ? 0.18 : 0) : undefined), CINZA);
for (let y = CASA[2]; y < 156; y++) for (let x = CASA[0]; x < CASA[1]; x++) fundo.px(x, y, tom(CAL, 0.92 - (0.42 * (x - CASA[0])) / (CASA[1] - CASA[0]) + 0.09 * noise2(x / 4, y / 3, 162) - (y - CASA[2] < 7 ? 0.34 : 0)));
alvenaria(fundo, [CASA[0], 149, CASA[1], 156], () => true, { semente: 163, pedra: CINZA, fria: CINZA, base: 0.62, alto: [3, 4], largo: [5, 9], junta: 0.2 });
for (const [x, y, w, h] of [[352, 122, 3, 34], [405, 122, 3, 34], [377, 122, 2, 34], [352, 137, 56, 2]]) viga(x, y, w, h);
for (let i = 0; i < 12; i++) for (const e of [0, 1]) (fundo.px(355 + i * 0.9 + e, 137 - i, tom(TRONCO, 0.4 - 0.14 * e)), fundo.px(404 - i * 0.9 - e, 137 - i, tom(TRONCO, 0.3)));
porta(361, 130, 13, 26);
janela(386, 128, 12, 12);
poligono(fundo, [[344, 127], [358, 97], [402, 97], [416, 127]], (x, y) => tom(TELHA, 0.76 - (0.3 * (x - 344)) / 72 + (y % 6 === 0 ? -0.24 : y % 6 === 1 ? 0.08 : 0) + ((x + (Math.floor(y / 6) % 2) * 4) % 8 === 0 && y % 6 > 1 ? -0.15 : 0) + (y < 99 ? 0.16 : 0) + 0.1 * noise2(x / 6, y / 4, 164)));
for (let x = 345; x < 415; x++) for (const e of [0, 1]) fundo.px(x, 126 + e, tom(TELHA, e ? 0.08 : 0.3));
// o moinho; as pás ficam numa camada à parte, que gira
const MX = 447, MY = 60, meiaTorre = (y) => lerp(12, 20, (y - 56) / 100);
alvenaria(fundo, [424, 126, 471, 156], (x, y) => Math.abs(x + 0.5 - MX) < meiaTorre(y), { semente: 171, pedra: CINZA, fria: CINZA, base: 0.62, alto: [5, 7], largo: [6, 11], junta: 0.2, luz: (x) => 0.12 - 0.016 * (x - MX + 12) });
for (let y = 56; y < 126; y++)
  for (let x = 424; x < 471; x++) {
    const u = (x + 0.5 - MX) / meiaTorre(y), reboco = noise2(x / 7, y / 6, 173) > 0.56;
    if (Math.abs(u) < 1) fundo.px(x, y, y > 122 || (y > 86 && y < 90) ? tom(TRONCO, 0.46 - 0.24 * u - (y === 125 || y === 89 ? 0.2 : 0)) : reboco ? tom(CINZA, 0.62 - 0.3 * u - (y % 5 === 0 ? 0.16 : 0)) : tom(CAL, 0.74 - 0.42 * u + 0.1 * noise2(x / 5, y / 6, 172) - (y < 66 ? 0.28 : 0)));
  }
poligono(fundo, [[430, 62], [436, 47], [443, 39], [451, 39], [458, 47], [464, 62]], (x, y) => tom(TELHA, 0.84 - 0.02 * (x - 430) - (y % 5 === 0 ? 0.22 : 0) - ((x + (Math.floor(y / 5) % 2) * 3) % 7 === 0 ? 0.12 : 0) - (y > 59 ? 0.3 : 0)));
porta(439, 130, 15, 26);
janela(443, 101, 8, 10);
janela(444, 73, 6, 8);

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), dentro = (x, y) => chao.acima(x, y) > 0;
const fundura = (x, y) => 0.1 - 0.46 * smooth(14, 105, chao.acima(x, y) > 90 ? 40 : chao.acima(x, y)) - (chao.abaixo(x, y) < 4 ? 0.12 : 0) + (dentro(x - 2, y) ? 0 : 0.1);
rochas(blocos, [0, 0, W, H], dentro, { semente: 181, pedra: ROCHA, tam: [16, 12], base: 0.56, luz: fundura });
rochas(blocos, [0, 0, W, H], (x, y) => dentro(x, y) && noise2(x / 26, y / 22, 182) + 0.3 * noise2(x / 7, y / 7, 183) > 0.36, { semente: 181, pedra: CINZA, tam: [16, 12], base: 0.6, luz: fundura });
for (const [x0, x1, y] of PISOS) {
  for (let x = x0; x < x1; x++) for (let v = 6; v < 12; v++) blocos.tinge(x, y + v, ROCHA[1], 0.5 * (1 - (v - 6) / 6));
  musgo(blocos, x0 && x0 - 1, x1 < W ? x1 + 1 : W, y, GRAMA, { semente: 190 + x0, grosso: 6.4, sobe: 1.2, fios: 0.05 });
}
for (const [x, y, n] of [[8, 119, 22], [22, 119, 34], [40, 118, 15], [54, 84, 20], [78, 60, 13], [342, 180, 26], [352, 180, 12], [370, 204, 18], [414, 240, 24], [424, 240, 40], [440, 288, 17], [212, 264, 12], [222, 263, 20], [246, 120, 16], [258, 119, 9], [104, 324, 15], [114, 324, 24]]) cipo(blocos, x, y, n, COPA, x + n, 0.5);
// cordas com sininhos, como nas ilhas da referência
for (const [x, y, n] of [[347, 180, 40], [33, 119, 50], [238, 240, 22]]) {
  cabo(blocos, x, y, x, y + n, tom(COPA, 0.3));
  for (const [dx, dy, k] of [[0, 1, 0.9], [-1, 2, 0.9], [0, 2, 0.7], [1, 2, 0.5], [-1, 3, 0.7], [0, 3, 0.5], [1, 3, 0.3], [0, 4, 0.2]]) blocos.px(x + dx, y + n + dy, tom(OURO, k));
}

// ------------------------------------------------------------ 4. capim e flores na frente
const frente = new Tela(W, H), RF = new Rng(201);
for (const [x0, x1, y] of PISOS)
  for (let i = 0; i < (x1 - x0) / 3.4; i++) {
    const x = Math.floor(RF.range(x0 + 1, x1 - 1)), h = RF.int(2, 5), d = RF.pick([-1, 0, 1]), flor = RF.chance(0.13);
    for (let v = 0; v < h; v++) frente.px(x + (v > 1 ? d : 0), y - 1 - v, tom(GRAMA, 0.5 + 0.1 * v));
    if (flor) for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) frente.px(x + d + dx, y - h - 1 + dy, dx || dy ? hex(RF.pick(["#ffffff", "#ffd9e6", "#ffe680"])) : hex("#f2b53a"));
  }

// ------------------------------------------------------------ 5. o que se mexe
const LADO = 104, GIRO = 28;
const pas = folhaDeQuadros(GIRO, 8, [0, 0, LADO, LADO], (i) => {
  const t = new Tela(LADO, LADO), a = (i / GIRO) * (TAU / 4), VELA = rampa("#2c2028", "#503a34", "#80624a", "#b39670", "#ddc99c", "#fbf3d6");
  relevo(t, [0, 0, LADO, LADO], (x, y) => {
    const dx = x + 0.5 - LADO / 2, dy = y + 0.5 - LADO / 2;
    if (Math.hypot(dx, dy) < 4) return 0.36;
    for (let k = 0; k < 4; k++) {
      const b = a + (k * TAU) / 4, v = dx * Math.cos(b) + dy * Math.sin(b), u = -dx * Math.sin(b) + dy * Math.cos(b);
      if (v < 0 || v > 50) continue;
      if (Math.abs(u) < 1.3) return 0.24;
      if (v > 12 && v < 49 && u > 0 && u < 12) return (v - 12) % 7.4 < 1 || Math.abs(u - 6.4) < 0.6 || u > 11 ? 0.42 : 0.88;
    }
    return undefined;
  }, VELA, { brilho: 0.1, sombra: 0.22 });
  return t;
});

const QUEDA = [381, 203, 5, 172], CORES = ["#2a5288", "#3a6ca6", "#4c88c2", "#64a5da", "#86c2ec", "#b0dcf8", "#dcf2fd", "#ffffff"];
const cascata = folhaDeQuadros(30, 10, [QUEDA[0] - 16, QUEDA[1], 32, H - QUEDA[1]], (i) => {
  const quadro = createFrame(W, H + 40), [cx, topo, meia, alt] = QUEDA, t = new Tela(W, H + 40);
  cachoeira.draw(painterFor(quadro).place(cx, topo + alt), (i / 30) * 2, { ...cachoeira.meta.options, palette: CORES, ledge: false, height: alt, width: meia, seed: 9 });
  quadro.light.fill(0);
  composite(quadro, new Uint8ClampedArray(t.d.buffer), null);
  return t;
});
// quedas d'água nas montanhas, lá longe
const fios = folhaDeQuadros(6, 6, [0, 0, 5, 64], (i) => new Tela(5, 64).cada((x, y) => {
  const larg = 0.4 + 1.8 * smooth(0, 60, y), d = Math.abs(x - 2);
  return d > larg ? 0 : rgba(hex((y * 2 + x * 5 - i * 4 + 240) % 24 < 9 ? "#ffffff" : "#bfe2f6"), 0.9 - 0.55 * smooth(36, 64, y));
}));
const AVE = [["b.....b", ".b...b.", "..bbb..", "...b..."], [".......", "bb...bb", "..bbb..", "...b..."], [".......", ".......", ".bbbbb.", "b..b..b"], [".......", "bb...bb", "..bbb..", "...b..."]];
const ave = folhaDeQuadros(4, 4, [0, 0, 9, 6], (i) => {
  const t = new Tela(9, 6);
  AVE[i].forEach((l, y) => [...l].forEach((c, x) => c === "b" && t.px(x + 1, y + 1, hex("#2c3d5e"))));
  return t;
});

salvarCena("1-5/1", "Penhascos no Céu", { ceu, nuvensAltas, montes, nuvensBaixas, mar, fundo, cascata, fios, pas, blocos, ave, frente }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "nuvensAltas", corre: -4 },
    { tipo: "quadros", arquivo: "ave", quadros: 4, porSegundo: 6, em: [[-20, 176, 2], [-34, 186, 2.3], [-30, 166, 2.6], [-20, 60, 17], [-32, 68, 17.4]], voo: { x: 540, y: -34, dura: 30, pausa: 6, balanco: 5 } },
    { tipo: "imagem", arquivo: "montes" },
    { tipo: "quadros", arquivo: "fios", quadros: 6, porSegundo: 9, em: [[93, 236, 0], [311, 243, 0.3]] },
    { tipo: "imagem", arquivo: "nuvensBaixas", corre: -7 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "pas", quadros: GIRO, colunas: 8, porSegundo: 8, em: [[MX - LADO / 2, MY - LADO / 2, 0]] },
    { tipo: "particulas", n: 7, semente: 9, area: [390, 52, 8, 32], vx: 1.5, vy: -7, balanco: [3, 0], tamanho: [2, 3], cores: ["eef6fb", "d6e8f4"] },
    { tipo: "quadros", arquivo: "cascata", quadros: 30, colunas: 10, porSegundo: 15, em: [[QUEDA[0] - 16, QUEDA[1], 0]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "particulas", n: 7, semente: 15, area: [396, 286, 84, 40], vx: -15, vy: 5, balanco: [5, 5], tamanho: [1, 2], cores: ["f9c6c6", "eda2b0", "ffe6de"] },
    { tipo: "imagem", arquivo: "mar", corre: -11 },
  ],
  frente: [
    { tipo: "imagem", arquivo: "frente" },
    { tipo: "particulas", n: 9, semente: 30, area: [0, 0, 480, 360], vx: 18, vy: 7, balanco: [12, 8], tamanho: [1, 2], cores: ["a3c25a", "e8bf48", "ffd9e6"] },
  ],
});

// ============================================================ o segundo andar: as ilhas mais altas
{
  const P = pisos("1-5/2"), f = new Tela(W, H), b = new Tela(W, H), alem = ceuEmFaixas(new Tela(W, H), CEU, { y1: 390, curva: 1.15, semente: 801, clarao: [380, 70, 110, 0.5] });
  const nuvens = [new Tela(W, H), new Tela(W, H)], sopra = (t, r) => (x, y, k) => t.px(((Math.floor(x) % W) + W) % W, y, tom(r, k));
  for (const [cx, base, l, a, s] of [[70, 262, 200, 150, 811], [250, 300, 190, 96, 812], [420, 282, 220, 176, 813]]) nuvem(sopra(nuvens[0], NUVEM), cx, base, l, a, { n: 17, semente: s, claro: 0.74 });
  for (const [cx, base, l, a, s] of [[150, 74, 96, 22, 821], [330, 40, 70, 16, 822], [440, 150, 90, 20, 823], [30, 190, 80, 18, 824], [270, 212, 74, 16, 825]]) nuvem(sopra(nuvens[1], NUVEM), cx, base, l, a, { n: 9, semente: s, claro: 0.8 });
  cordilheira(f, recorte(322, 66, 831, 44), LONGE, { semente: 832, nevoa: 0.7, fundo: 46, neve: [NUVEM.slice(2), 12] });
  marDeNuvens(f, NUVEM, [[322, 26, -0.02], [342, 24, 0.08]], 841);
  // ilhas ao longe, com árvores, e o fio d'água que cai de uma delas
  for (const [x0, x1, y, a, s] of [[120, 164, 86, 34, 851], [418, 474, 196, 44, 852], [286, 318, 178, 26, 853], [4, 40, 60, 26, 854]]) {
    rochas(f, [x0, y, x1, y + a + 4], pendente(x0, x1, y, a, s), { semente: s, pedra: MEIO, tam: [8, 8], base: 0.6, luz: (x, Y) => 0.2 * smooth(x1, x0, x) - 0.3 * smooth(y, y + a, Y) });
    musgo(f, x0, x1, y, MATA, { semente: s + 1, grosso: 2.4, fios: 0 });
    for (let k = 0; k < 3; k++) { const x = lerp(x0 + 7, x1 - 7, rand(s, k)), h = 8 + 9 * rand(s, k, 2); for (let v = 0; v < h; v++) f.px(x, y - v, MATA[0]); moita(pinta(f, MATA, 0.1), x, y - h, 6, 5, { n: 9, semente: s + k, tufo: [2, 4] }); }
  }
  P.forEach((p, i) => {
    const s = 861 + i * 7, l = p.x1 - p.x0;
    ilha(b, f, p, { pedra: ROCHA, topo: GRAMA, semente: s, ponta: 26 + l * 0.42, claro: 0.56, lamina: 6 }); sombraDe(f, p, 0.18, 10, ROCHA[0]);
    const x = i % 2 ? p.x0 + 10 : p.x1 - 12, h = 18 + 12 * rand(s, 1);
    casca(f, [x - 8, p.y - h, x + 9, p.y + 3], aoLongo([[x, p.y + 3, 7], [x + 2, p.y - h * 0.6, 4], [x, p.y - h, 3]]), TRONCO, { semente: s, claro: (u) => 0.74 - 0.5 * u });
    moita(pinta(f, COPA), x, p.y - h - 6, 15, 12, { n: 26, semente: s + 2, tufo: [4, 6] });
    for (let k = 0; k < 3; k++) cipo(f, lerp(p.x0 + 6, p.x1 - 6, rand(s, k, 3)), p.base, 10 + 16 * rand(s, k, 4), GRAMA, s + k, 0.6);
  });
  const voa = new Tela(60, 84); balao(voa, 30, 29, 27, [TELHA, CAL], OURO); const longinho = new Tela(24, 34); balao(longinho, 12, 12, 11, [MEIO, NUVEM], MEIO);
  salvarCena("1-5/2", "Penhascos no Céu", { ceu: alem, nuvensLonge: nuvens[0], nuvensPerto: nuvens[1], balao: voa, balaozinho: longinho, fundo: f, blocos: b, ave, jorro: filete(7, 330, rampa("#6fb4e6", "#a9d8f6", "#dcf2fd", "#ffffff"), 871), mar: marDeNuvens2() }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "nuvensLonge", corre: -2 },
      { tipo: "quadros", arquivo: "balaozinho", quadros: 1, porSegundo: 1, em: [[396, 226, 9]], voo: { x: -90, y: -60, dura: 70, pausa: 0, balanco: 4 } },
      { tipo: "quadros", arquivo: "ave", quadros: 4, porSegundo: 6, em: [[-20, 236, 9], [-34, 246, 9.3], [-30, 226, 9.6]], voo: { x: 540, y: -74, dura: 28, pausa: 8, balanco: 5 } },
      { tipo: "imagem", arquivo: "nuvensPerto", corre: -7 }, { tipo: "imagem", arquivo: "fundo" },
      { tipo: "quadros", arquivo: "jorro", quadros: 6, porSegundo: 12, em: [[438, 200, 0]] },
      { tipo: "quadros", arquivo: "balao", quadros: 1, porSegundo: 1, em: [[-60, 236, 24]], voo: { x: 560, y: -150, dura: 64, pausa: 10, balanco: 7 } },
      { tipo: "imagem", arquivo: "blocos" }, { tipo: "imagem", arquivo: "mar", corre: -11 },
    ],
    frente: [{ tipo: "particulas", n: 9, semente: 130, area: [0, 0, 480, 360], vx: 18, vy: 7, balanco: [12, 8], tamanho: [1, 2], cores: ["a3c25a", "e8bf48", "ffffff"] }],
  });
  function marDeNuvens2() { const t = new Tela(W, H); for (let i = 0; i < 9; i++) nuvem(sopra(t, NUVEM), i * 54, 366, 100, 26 + 10 * rand(i, 881), { n: 8, semente: 882 + i, claro: 0.84 }); return t; }
}
