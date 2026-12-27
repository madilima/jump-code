// Pinta o cenário da fase 2-7: uma vila medieval de manhã, com um beco entre duas casas altas e uma torre de vigia.
//   node arte/fase2-7.mjs            grava as camadas em src/main/resources/cenario/2-7
//   node arte/fase2-7.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, cabo, clamp, degrau, desenho, fbm, folhaDeQuadros, H, hera, hex, iluminar, lerp, mapa, mix, moita, noise, noise2, nuvem, pisos,
  poligono, rampa, rand, rgba, salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { balao, ceuEmFaixas, cordilheira, laje, prancha, recorte, sombraDe } from "./pecas.mjs";

const CEU = rampa("#2f7fc4", "#3f92d2", "#54a6de", "#6fbae6", "#8fcdec", "#b2deef", "#d5ecec", "#f3f3df");
const NUVEM = rampa("#8fb6d8", "#aecbe4", "#cbdeee", "#e4eef4", "#f7faf6", "#ffffff");
const LONGE = rampa("#5b93b4", "#6fa5bd", "#87b8c4", "#a5cacb", "#c5dcd2");
const VIGA = rampa("#1c100e", "#321c16", "#4d2c1f", "#6b402a", "#8b5838", "#ac764b", "#cb9a68");
const REBOCO = rampa("#8c6f5c", "#ad8f72", "#ccb089", "#e4cda2", "#f3e2bb", "#fcf3d6");
const AZUL = rampa("#101c40", "#182b5e", "#22407f", "#2f58a0", "#4474bd", "#6595d4", "#95bce8");
const VERMELHA = rampa("#2c0a16", "#4c1220", "#74202a", "#9c3232", "#c04c3e", "#dd7051", "#f4a176");
const PEDRA = rampa("#1b1e2c", "#2c3142", "#424a5c", "#5d6676", "#7b8590", "#9ca5a8", "#bec4bf", "#e0e2d4");
const FRIA = rampa("#1e2036", "#31354f", "#494e69", "#656b84", "#858ca0", "#a8aebc", "#cdd1d6");
const FOLHA = rampa("#12281c", "#1c3d28", "#2b5834", "#417840", "#619a4f", "#8bbc64", "#bfdc8a");
const VIDRO = rampa("#1b2c4a", "#28476c", "#3c6c92", "#66a0bc", "#a8d6dc", "#ecfaf2");
const OURO = rampa("#7a4a1c", "#b87f2a", "#ecc04c", "#fff0a4");
const FLORES = ["#e2473c", "#f7c04a", "#f28ab0", "#ffffff"].map(hex);

const solido = mapa("2-7/1");

// ------------------------------------------------------------ 1. o céu, as nuvens e a vila ao longe
const ceu = new Tela(W, H).cada((x, y) => tom(CEU, degrau(clamp(0.1 + 0.8 * smooth(0, 330, y) + 0.05 * fbm(x / 80, y / 30, 901), 0, 0.999), 18, x, y)));
const nuvens = new Tela(W, H);
for (const [x, base, l, a, s] of [[70, 118, 190, 74, 1], [300, 92, 170, 60, 2], [440, 176, 170, 74, 3], [190, 214, 200, 66, 4], [30, 262, 150, 50, 5], [350, 268, 180, 54, 6]])
  nuvem((X, Y, k, q) => { const x = ((Math.floor(X) % W) + W) % W, y = Math.floor(Y), f = degrau(clamp(q / 0.3) * smooth(base + 1, base - 14, y), 6, x, y); if (f > (nuvens.ler(x, y) >>> 24) / 255) nuvens.px(x, y, rgba(tom(NUVEM, k + 0.1), f)); }, x, base, l, a, { n: 15, semente: 910 + s, claro: 0.74 });
const longe = new Tela(W, H), morro = (x) => 306 - 30 * Math.exp(-(((x - 306) / 70) ** 2)) + 8 * noise(x / 40, 921) + 14 * smooth(120, 0, x);
for (let x = 0; x < W; x++) for (let y = Math.round(morro(x)); y < H; y++) longe.px(x, y, tom(LONGE, clamp(0.3 + 0.5 * smooth(morro(x) + 60, morro(x), y) + 0.16 * noise2(x / 9, y / 4, 922))));
/** Uma casinha ao longe: oitão claro e telhado de duas águas. */
const casinha = (x, l, a, cor, s) => { const y = Math.round(morro(x)) + 4; for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) longe.px(x + u, y - v, mix(tom(REBOCO, u < l * 0.7 ? 0.8 : 0.5), LONGE[2], 0.36)); for (let v = 0; v < l * 0.6; v++) for (let u = Math.ceil(v * 0.86) - 2; u < l + 2 - v * 0.86; u++) longe.px(x + u, y - a - v, mix(tom(cor, u < l / 2 ? 0.74 : 0.5), LONGE[2], 0.3)); for (let u = 2; u < l - 2; u += 4) if (rand(u, s) < 0.7) longe.px(x + u, y - Math.round(a / 2), VIDRO[1]); };
for (let i = 0; i < 15; i++) casinha(Math.round(268 + rand(i, 923) * 88), 9 + 6 * rand(i, 924), 7 + 6 * rand(i, 925), i % 3 ? VERMELHA : AZUL, i);
for (let i = 0; i < 8; i++) casinha(Math.round(rand(i, 926) * 120), 9 + 6 * rand(i, 927), 7 + 5 * rand(i, 928), i % 2 ? VERMELHA : AZUL, i + 20);
for (let v = 0; v < 52; v++) for (let u = v < 24 ? -v / 5 : -5; u <= (v < 24 ? v / 5 : 5); u++) longe.px(312 + u, morro(312) - 50 + v, mix(v < 24 ? tom(AZUL, u < 0 ? 0.7 : 0.44) : tom(REBOCO, u < 1 ? 0.8 : 0.5), LONGE[2], 0.3));

// ------------------------------------------------------------ 2. peças das casas
/** Telhado visto de frente: fiadas de telhas arredondadas, cumeeira em cima e o beiral mais escuro. */
function telhas(t, [x0, y0, x1, y1], r, s) {
  for (let y = y0; y < y1; y++) for (let x = x0 - Math.round(4 * smooth(y1 - 14, y1, y)); x < x1 + Math.round(4 * smooth(y1 - 14, y1, y)); x++) {
    const f = Math.floor((y - y0 - 5) / 6), v = (y - y0 - 5) % 6, u = (((x + (f % 2) * 4) % 8) + 8) % 8, d = rand(Math.floor((x + (f % 2) * 4) / 8), f, s);
    t.px(x, y, y < y0 + 5 ? tom(VIGA, 0.84 - 0.13 * (y - y0) - ((x - x0) % 17 === 0 ? 0.3 : 0)) : tom(r, 0.5 + 0.2 * (d - 0.5) + (v === 0 ? -0.24 : v < 3 ? 0.16 : 0) - (u === 0 ? 0.16 : 0) - (v === 5 && (u < 2 || u > 6) ? 0.2 : 0) - 0.12 * smooth(y0, y1, y)));
  }
}
const janela = (t, x, y, l, a, s) => {
  for (let v = -2; v < a + 2; v++) for (let u = -2; u < l + 2; u++) t.px(x + u, y + v, u < 0 || v < 0 || u >= l || v >= a ? tom(VIGA, v < 0 || u < 0 ? 0.7 : 0.36) : u === l >> 1 || v === a >> 1 ? VIGA[2] : tom(VIDRO, clamp(0.3 + 0.5 * (((u + v) % 9) < 3 ? 1 : 0) * rand(s, 931) + 0.2 * smooth(a, 0, v))));
  for (let u = -4; u < l + 4; u++) for (let v = 0; v < 5; v++) t.px(x + u, y + a + 2 + v, tom(VIGA, (v === 0 ? 0.8 : 0.5) - 0.05 * v));
  moita((X, Y, k) => t.px(X, Y, tom(FOLHA, k)), x + l / 2, y + a + 1, l / 2 + 3, 3, { n: 12, semente: 940 + s, tufo: [1.6, 3] });
  for (let i = 0; i < 7; i++) t.px(x - 2 + rand(i, s, 1) * (l + 4), y + a - 2 + 4 * rand(i, s, 2), FLORES[Math.floor(4 * rand(i, s, 3))]);
};
/** Parede de enxaimel: reboco claro entre vigas, com escoras em xis nos vãos sem janela. */
function enxaimel(t, [x0, y0, x1, y1], vao, s, janelas) {
  const n = Math.round((x1 - x0) / vao), l = (x1 - x0) / n;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const u = (x - x0) % l, viga = u < 4 || x >= x1 - 4 || y < y0 + 5 || y >= y1 - 3;
    t.px(x, y, viga ? tom(VIGA, 0.62 - (u < 4 ? 0.07 * u : y < y0 + 5 ? 0.06 * (y - y0) : 0) + 0.08 * noise2(x / (y < y0 + 5 ? 9 : 2), y / (y < y0 + 5 ? 2 : 9), s)) : tom(REBOCO, 0.72 - 0.24 * smooth(y0 + 12, y0 + 4, y) + 0.1 * fbm(x / 9, y / 9, s + 1) - 0.12 * smooth(x0, x1, x)));
  }
  for (let i = 0; i < n; i++) {
    const a = x0 + i * l + 4, b = x0 + (i + 1) * l;
    if (janelas[i]) janela(t, Math.round((a + b) / 2) - 6, y0 + 12, 12, 15, s * 10 + i);
    else for (let y = y0 + 5; y < y1 - 3; y++) { const k = (y - y0 - 5) / (y1 - y0 - 8); for (const q of i % 2 ? [k] : [1 - k]) for (let u = 0; u < 4; u++) { const x = lerp(a, b - 4, q) + u; if (x < b) t.px(x, y, tom(VIGA, 0.6 - 0.08 * u)); } }
  }
}
const pau = (t, x0, y0, x1, y1, g) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) for (let u = 0; u < g; u++) t.px(lerp(x0, x1, i / n) + u, lerp(y0, y1, i / n), tom(VIGA, 0.6 - 0.1 * u)); };

// ------------------------------------------------------------ 3. atrás: a torre de vigia, os arcos embaixo da casa e o varal
const fundo = new Tela(W, H);
alvenaria(fundo, [32, 60, 88, H], () => true, { semente: 951, pedra: PEDRA, fria: FRIA, base: 0.56, alto: [9, 12], largo: [13, 20], luz: (x) => 0.18 - 0.4 * smooth(36, 88, x) });
for (const y of [92, 196]) { const f = vao(60, y + 7, 6, 7, y + 24); for (let v = y; v < y + 24; v++) for (let u = 52; u < 69; u++) if (f(u, v)) fundo.px(u, v, tom(VIDRO, u < 56 ? 0.05 : 0.2)); aduelas(fundo, 60, y + 7, 6, 7, 4, 7, { semente: 952 + y, pedra: PEDRA, base: 0.7, chave: false }); }
poligono(fundo, [[47, 128], [73, 128], [73, 172], [60, 182], [47, 172]], (x, y) => tom(AZUL, x < 49 || x > 71 || y < 131 ? 0.86 : 0.5 + 0.1 * Math.sin(x / 3)));
for (const [u, v] of [[0, 0], [-1, 1], [0, 1], [1, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2], [-1, 3], [0, 3], [1, 3], [-2, 4], [2, 4], [0, 4], [0, 5]]) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) fundo.px(59 + u * 2 + a, 143 + v * 2 + b, OURO[2]);
// embaixo da casa alta passam arcos de pedra
const arcos = [162, 222].map((cx) => vao(cx, 334, 22, 20, H));
alvenaria(fundo, [122, 298, 262, H], (x, y) => !arcos.some((f) => f(x, y)), { semente: 953, pedra: PEDRA, fria: FRIA, base: 0.4, luz: (x) => 0.1 * smooth(262, 122, x) });
for (const cx of [162, 222]) aduelas(fundo, cx, 334, 22, 20, 7, 9, { semente: 954 + cx, pedra: PEDRA, base: 0.52 });
for (const [y, a, b, s] of [[178, 264, 358, 1], [268, 264, 358, 2]]) { // o varal
  const Y = (x) => y + 34 * ((x - a) / (b - a)) * (1 - (x - a) / (b - a));
  for (let x = a; x < b; x++) fundo.px(x, Y(x), VIGA[1]);
  for (let i = 0; i < 5; i++) { const x = a + 8 + i * 17, l = 9 + 4 * rand(i, s), h = 11 + 8 * rand(i, s, 1), c = [REBOCO, VERMELHA, AZUL, REBOCO, FOLHA][(i + s) % 5]; for (let v = 0; v < h; v++) for (let u = 0; u < l; u++) if (!(i % 2 && v > h * 0.4 && Math.abs(u - l / 2) < 1)) fundo.px(x + u, Y(x + u) + v, tom(c, 0.72 - 0.16 * Math.sin(u / 1.8 + v / 6) - 0.12 * (v / h))); }
}
for (const [x0, y0, x1, y1] of [[326, 146, 358, 186], [340, 146, 358, 166], [302, 242, 358, 284], [328, 242, 358, 262], [298, 326, 264, 352]]) pau(fundo, x0, y0, x1, y1, 4);

// ------------------------------------------------------------ 4. o que é sólido
const blocos = new Tela(W, H);
// a casa alta: telhado azul com mansardas, dois andares de enxaimel e um de pedra
telhas(blocos, [120, 72, 264, 126], AZUL, 961);
for (const cx of [156, 228]) {
  poligono(blocos, [[cx - 16, 108], [cx, 88], [cx + 16, 108]], (x, y) => tom(AZUL, x < cx ? 0.86 : 0.4));
  for (let y = 100; y < 122; y++) for (let x = cx - 10; x < cx + 10; x++) if (y > 92 + Math.abs(x - cx) * 1.2) blocos.px(x, y, tom(REBOCO, 0.7));
  janela(blocos, cx - 5, 102, 10, 12, 962 + cx);
}
enxaimel(blocos, [120, 126, 264, 184], 24, 963, [1, 0, 1, 1, 0, 1]);
enxaimel(blocos, [120, 184, 264, 242], 24, 964, [0, 1, 1, 1, 1, 0]);
alvenaria(blocos, [120, 242, 264, 300], () => true, { semente: 965, pedra: PEDRA, fria: FRIA, base: 0.56, luz: (x, y) => 0.1 * smooth(264, 120, x) - 0.2 * smooth(280, 300, y) });
for (const x of [142, 186, 230]) janela(blocos, x - 6, 256, 13, 16, 966 + x);
for (let x = 118; x < 266; x++) for (const [y, k] of [[126, 0.3], [127, 0.2], [184, 0.86], [185, 0.6], [242, 0.86], [243, 0.6], [298, 0.4], [299, 0.2]]) blocos.px(x, y, tom(VIGA, k));
// a casa da direita: telhado vermelho, uma porta de loja e toldo
telhas(blocos, [360, 156, W, 204], VERMELHA, 971);
enxaimel(blocos, [360, 204, W, 262], 24, 972, [0, 1, 0, 1, 1]);
enxaimel(blocos, [360, 262, W, 318], 24, 973, [1, 0, 1, 0, 1]);
alvenaria(blocos, [360, 318, W, H], () => true, { semente: 974, pedra: PEDRA, fria: FRIA, base: 0.5, luz: (x) => 0.1 * smooth(W, 360, x) });
for (let x = 360; x < W; x++) for (const [y, k] of [[204, 0.3], [205, 0.2], [262, 0.86], [263, 0.6], [318, 0.86], [319, 0.6]]) blocos.px(x, y, tom(VIGA, k));
/** Sacada de tábuas com grade e vasos. */
const sacada = (x0, x1, y, s) => { for (let x = x0; x < x1; x++) for (let v = 0; v < 24; v++) if (v < 22 || (x - x0) % 18 < 5 || x > x1 - 5) blocos.px(x, y + v, tom(VIGA, v < 8 ? 0.9 - 0.04 * v - ((x - x0) % 9 === 8 ? 0.36 : 0) + 0.06 * noise2(x / 2, v / 4, s) : v < 22 ? 0.52 - 0.022 * (v - 8) - (v === 8 || v === 15 ? 0.22 : 0) : 0.2)); };
sacada(264, 300, 300, 981); sacada(300, 360, 216, 982);
// a guarita na quina da casa: pedra clara e um filete em cima
alvenaria(blocos, [324, 120, 360, 144], () => true, { semente: 983, pedra: PEDRA, fria: FRIA, base: 0.62, alto: [8, 9], largo: [10, 15], luz: (x, y) => (y < 124 ? 0.16 : 0) - 0.1 * smooth(330, 360, x) });
for (let x = 321; x < 360; x++) for (const [y, k] of [[120, 0.94], [121, 0.8], [122, 0.6], [123, 0.3]]) blocos.px(x, y, tom(PEDRA, k));
// o alto da torre de vigia, com ameias baixas que não atrapalham o passo
alvenaria(blocos, [24, 36, 96, 60], () => true, { semente: 984, pedra: PEDRA, fria: FRIA, base: 0.62, alto: [8, 9], largo: [12, 18], luz: (x) => 0.14 - 0.3 * smooth(30, 96, x) });
for (let x = 22; x < 98; x++) for (const [y, k] of [[36, 0.96], [37, 0.84], [38, 0.6], [39, 0.3], [56, 0.3], [57, 0.6], [58, 0.4]]) blocos.px(x, y, tom(PEDRA, k - 0.2 * smooth(40, 96, x)));
for (let x = 26; x < 96; x += 14) for (let v = 0; v < 7; v++) for (let u = 0; u < 5; u++) fundo.px(x + u, 60 + v, tom(PEDRA, 0.5 - 0.06 * v));
hera(blocos, [360, 206, 398, H], (x, y) => 0.55 * smooth(394, 362, x + 9 * noise(y / 13, 985)) * smooth(210, 250, y), FOLHA, { semente: 986, base: 0.46 });
hera(blocos, [120, 200, 150, 300], (x, y) => 0.5 * smooth(146, 122, x + 9 * noise(y / 13, 987)), FOLHA, { semente: 988, base: 0.46 });
iluminar(blocos, 40, 60, 420, hex("#fff0c0"), 0.24, { base: 0.1 });
for (const [x, y] of [[270, 300], [290, 300], [308, 216], [346, 216]]) moita((X, Y, k) => fundo.px(X, Y, tom(FOLHA, k)), x, y - 5, 5, 5, { n: 12, semente: 990 + x, tufo: [2, 3] });

// ------------------------------------------------------------ 5. fumaça das chaminés, a flâmula e os pombos
for (const [x, y] of [[186, 48], [430, 132]]) alvenaria(fundo, [x, y, x + 16, y + 26], () => true, { semente: 992 + x, pedra: PEDRA, fria: FRIA, base: 0.6, alto: [6, 7], largo: [7, 10], luz: (X) => 0.1 - 0.2 * smooth(x, x + 16, X) });
const fumaca = folhaDeQuadros(8, 8, [0, 0, 40, 60], (i) => { const t = new Tela(40, 60); for (let k = 0; k < 6; k++) { const q = (k + i / 8) / 6, r = 3 + 7 * q, cx = 14 + 13 * q + 3 * Math.sin(q * 8), cy = 58 - 52 * q; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.hypot(x, y) < r) t.px(cx + x, cy + y, rgba(tom(NUVEM, 0.7 - (0.3 * (x + y)) / r / 2), degrau(0.75 * (1 - q), 6, Math.round(cx + x), Math.round(cy + y)))); } return t; });
const flamula = folhaDeQuadros(8, 8, [0, 0, 40, 34], (i) => { const t = new Tela(40, 34); for (let y = 0; y < 34; y++) for (let u = 0; u < 2; u++) t.px(u, y, tom(VIGA, 0.7 - 0.3 * u)); for (let x = 2; x < 38; x++) { const o = 2.4 * Math.sin(x / 5 - (TAU * i) / 8) * (x / 38), l = 7 * (1 - (x - 2) / 40); for (let v = -l; v < l; v++) t.px(x, 9 + o + v, tom(AZUL, 0.66 + 0.24 * Math.cos(x / 5 - (TAU * i) / 8) - 0.1 * (v / l))); } return t; });
const pombo = folhaDeQuadros(4, 4, [0, 0, 13, 9], (i) => { const t = new Tela(13, 9), a = [-3, -1, 2, 0][i]; for (let u = 0; u < 5; u++) for (const s of [-1, 1]) t.px(6 + s * (u + 1), 4 + Math.round((a * u) / 4), NUVEM[4 - (u >> 1)]); for (const [u, v] of [[6, 4], [6, 5], [7, 4], [5, 5]]) t.px(u, v, NUVEM[5]); return t; });

salvarCena("2-7/1", "Vila dos Telhados", { ceu, nuvens, longe, fundo, blocos, fumaca, flamula, pombo }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "nuvens", corre: 3 },
    { tipo: "imagem", arquivo: "longe" },
    { tipo: "quadros", arquivo: "pombo", quadros: 4, colunas: 4, porSegundo: 8, em: [[-20, 60, 0], [-36, 72, 0.5], [-30, 50, 1.1]], voo: { x: 530, y: 40, dura: 15, pausa: 9, balanco: 6 } },
    { tipo: "quadros", arquivo: "fumaca", quadros: 8, colunas: 8, porSegundo: 5, em: [[180, -10, 0], [424, 74, 0.9]] },
    { tipo: "quadros", arquivo: "flamula", quadros: 8, colunas: 8, porSegundo: 9, em: [[28, 2, 0]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
  ],
  frente: [{ tipo: "particulas", n: 16, semente: 71, area: [0, 0, 480, 360], vx: 9, vy: 3, balanco: [10, 8], tamanho: [1, 1], cores: ["ffffff", "fff0c0"], pisca: 4 }],
});

// ============================================================ o segundo andar: por cima das chaminés
{
  const [mirante, terraco, vizinho, cumeeira, varanda] = pisos("2-7/2"), f = new Tela(W, H), b = new Tela(W, H), azul = ceuEmFaixas(new Tela(W, H), CEU, { y1: 380, curva: 1.2, semente: 2101, clarao: [400, 60, 110, 0.35] });
  const altas = new Tela(W, H); for (const [cx, base, l, a, s] of [[90, 120, 130, 34, 2102], [300, 74, 110, 26, 2103], [430, 210, 170, 60, 2104], [220, 262, 220, 84, 2105]]) nuvem((x, y, k) => altas.px(((Math.floor(x) % W) + W) % W, y, tom(NUVEM, k)), cx, base, l, a, { n: 14, semente: s, claro: 0.78 });
  cordilheira(f, recorte(300, 40, 2111, 90), LONGE, { semente: 2112, nevoa: 0.8, fundo: 40 });
  // a cidade lá embaixo, em telhados pequenos
  for (let i = 0; i < 34; i++) { const x = (i * 97) % 500 - 14, y = 306 + ((i * 53) % 46), l = 22 + ((i * 31) % 20), r = i % 3 ? VERMELHA : AZUL, a = 12 + ((i * 17) % 10); for (let v = 0; v < 40; v++) for (let u = 0; u < l; u++) f.px(x + u, y + v, mix(tom(REBOCO, u < l * 0.7 ? 0.8 : 0.56), LONGE[2], 0.3)); for (let v = 0; v < a; v++) for (let u = -2 + Math.ceil((a - v) * 0.7); u < l + 2 - (a - v) * 0.7; u++) f.px(x + u, y - a + v, mix(tom(r, 0.62 - (v % 3 === 0 ? 0.16 : 0) - (0.2 * u) / l), LONGE[2], 0.26)); if (i % 2) for (const u of [5, l - 9]) for (let v = 0; v < 5; v++) for (let w = 0; w < 4; w++) f.px(x + u + w, y + 5 + v, VIDRO[2]); }
  // as duas casas altas: enxaimel, águas-furtadas e chaminés que seguram terraços
  enxaimel(f, [0, vizinho.base, 80, 250], 26, 2121, [1, 0, 1]); enxaimel(f, [0, 250, 80, H], 26, 2122, [0, 1, 1]); enxaimel(f, [246, cumeeira.base, 318, 290], 24, 2123, [1, 0, 1]); enxaimel(f, [246, 290, 318, H], 24, 2124, [0, 1, 0]);
  const chamine = (x, y, l, a) => { alvenaria(f, [x, y, x + l, y + a], () => true, { semente: x + y, pedra: VERMELHA, fria: PEDRA, base: 0.54, alto: [5, 6], largo: [8, 12], luz: (X) => 0.12 - (0.3 * (X - x)) / l }); for (let v = 0; v < 5; v++) for (let u = -2; u < l + 2; u++) f.px(x + u, y + v, tom(PEDRA, 0.86 - 0.14 * v)); };
  chamine(158, terraco.base, 32, 250); chamine(30, mirante.base, 42, 100); chamine(294, 172, 14, 34); chamine(64, 138, 13, 34);
  telhas(b, [vizinho.x0, vizinho.y, vizinho.x1, vizinho.base], VERMELHA, 2131); telhas(b, [cumeeira.x0, cumeeira.y, cumeeira.x1, cumeeira.base], AZUL, 2132);
  for (const [p, s] of [[mirante, 2133], [terraco, 2134]]) laje(b, f, p, { pedra: PEDRA, fria: FRIA, semente: s, claro: 0.6 }); prancha(b, f, varanda, { madeira: VIGA, semente: 2135 });
  for (const p of [mirante, terraco, varanda]) sombraDe(f, p, 0.28, 12, VIGA[0]);
  for (const [p, n] of [[mirante, 5], [varanda, 4], [terraco, 3]]) for (let i = 0; i < n; i++) { const x = p.x0 + 8 + (i / (n - 1)) * (p.x1 - p.x0 - 16); if (i === n >> 1) continue; for (let v = 0; v < 5; v++) for (let u = -4; u <= 4; u++) if (Math.abs(u) < 4 - v * 0.4) f.px(x + u, p.y - 5 + v, tom(VERMELHA, 0.66 - 0.05 * (u + 4))); moita((X, Y, k) => f.px(X, Y, tom(FOLHA, k)), x, p.y - 9, 5, 4, { n: 9, semente: p.x0 + i, tufo: [2, 3] }); for (let k = 0; k < 4; k++) f.px(x - 3 + 2 * k, p.y - 11 - (k % 2) * 2, [OURO[2], VERMELHA[5], hex("#ffd0dc")][i % 3]); }
  // varais entre as casas e o cata-vento no alto
  for (const [x0, y0, x1, y1, n, s] of [[80, 200, 246, 236, 7, 1], [318, 240, 480, 214, 7, 2], [190, 150, 330, 130, 5, 3]]) { cabo(f, x0, y0, x1, y1, VIGA[2], 10); for (let i = 1; i < n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) + 40 * u * (1 - u), r = [REBOCO.slice(2), AZUL.slice(3), VERMELHA.slice(3), OURO][(i + s) % 4], l = 10 + ((i * 7) % 5), a = 13 + ((i * 5) % 7); for (let v = 0; v < a; v++) for (let q = 0; q < l; q++) f.px(x - l / 2 + q, y + v + (q % 5 === 0 ? 0 : 0), tom(r, clamp(0.72 - 0.03 * q + 0.08 * Math.sin(q + v / 4)))); } }
  for (let v = 0; v < 30; v++) f.px(172, terraco.y - 1 - v, VIGA[1]); desenho(f, ["....kk......", "...kkkk..k..", "kkkkkkkkkkk.", "..kkkkkkkkkk", "...kkkkk.kk.", "....k.k....."], { k: VIGA[1] }, 166, terraco.y - 36);
  const voa = new Tela(66, 92); balao(voa, 33, 32, 30, [VERMELHA.slice(1), REBOCO, AZUL.slice(1)], VIGA); const pano = folhaDeQuadros(1, 1, [0, 0, 66, 92], () => voa);
  salvarCena("2-7/2", "Vila dos Telhados", { ceu: azul, nuvens: altas, fundo: f, blocos: b, balao: pano, pombo, fumaca }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "nuvens", corre: 3 },
      { tipo: "quadros", arquivo: "balao", quadros: 1, porSegundo: 1, em: [[486, 40, 30]], voo: { x: -560, y: 60, dura: 70, pausa: 8, balanco: 7 } },
      { tipo: "quadros", arquivo: "pombo", quadros: 4, colunas: 4, porSegundo: 8, em: [[-20, 90, 4], [-36, 102, 4.5], [-30, 80, 5.1]], voo: { x: 530, y: 30, dura: 16, pausa: 8, balanco: 6 } },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "fumaca", quadros: 8, colunas: 8, porSegundo: 5, em: [[290, 130, 0], [58, 96, 0.9]] }, { tipo: "imagem", arquivo: "blocos" },
    ],
    frente: [{ tipo: "particulas", n: 7, semente: 157, area: [0, 0, 480, 360], vx: 16, vy: 6, balanco: [14, 8], tamanho: [1, 2], cores: ["ffffff", "bfdc8a", "f4a176"] }],
  });
}
