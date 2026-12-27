// Pinta o cenário da oitava fase: um porto acima das nuvens ao pôr do sol, com um navio e uma torre de pedra.
//   node arte/fase1-8.mjs            grava as camadas em src/main/resources/cenario/1-8
//   node arte/fase1-8.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, cabo, clamp, degrau, fbm, folhaDeQuadros, H, hera, hex, iluminar, lerp, mapa, massa, noise, noise2, nuvem, pisos, poligono,
  rampa, rand, relevo, rgba, Rng, salvarCena, smooth, TAU, Tela, tom, W,
} from "./pincel.mjs";
import { ceuEmFaixas, estrelado, marDeNuvens, prancha, sombraDe } from "./pecas.mjs";

const CEU = rampa("#3b0745", "#460e52", "#571060", "#6d1366", "#87186a", "#a01f69", "#b92761", "#d13056", "#e63a4d", "#f34b4e", "#fa6455", "#fb7f62", "#fc9f78", "#fdc49a");
const NUVEM = rampa("#6a1364", "#851765", "#9f1e66", "#b92763", "#cf3059", "#e33d50", "#f45551", "#fb7560", "#fd9b7a");
const ESPUMA = rampa("#5a1657", "#7b1d60", "#9e2763", "#bf375f", "#dc4d5c", "#f16a61", "#fa8f74", "#fdb793", "#fedcb8");
const PEDRA = rampa("#15020c", "#230a18", "#331628", "#46263a", "#5a3a4b", "#70505d", "#886a72", "#a3888b", "#c1aaa6", "#dfcdc0");
const FRIA = rampa("#170a1c", "#271730", "#392541", "#4c3752", "#614c65", "#786479", "#90808f", "#aa9ea8", "#c6bfc2", "#dfdbd6");
const TELHA = rampa("#2c0312", "#4a0c26", "#6e173a", "#93224d", "#b63361", "#d24f75", "#e8829a", "#f6b9c0");
const CASCO = rampa("#1c0510", "#310c1c", "#4a182a", "#64283a", "#7f3b48", "#9a5458", "#b8736c", "#d59a87", "#efc5a8");
const VELA = rampa("#5a3f47", "#7a5f62", "#9a7f7a", "#b99d90", "#d5bca8", "#ecd9c0", "#faeedb");
const MATA = rampa("#1d0f24", "#2c1e34", "#3a3040", "#47464a", "#5c5f5c", "#7a7f72", "#9ea38c");
const FOGO = rampa("#a8481f", "#e07f30", "#fbb44c", "#ffde86", "#fff7d4");

const solido = mapa("1-8/1"), chao = massa(solido, { semente: 28, lado: 0, desce: 0, come: 0 });
const SOL = [196, 250];

// ------------------------------------------------------------ 1. céu, sol e nuvens
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - SOL[0], y + 0.5 - SOL[1]);
  if (d < 34) return tom(rampa("#ffd9a6", "#ffe6bd", "#fff1d2"), degrau(clamp(1 - (y - SOL[1] + 34) / 60), 3, x, y));
  const v = 0.03 + 0.8 * smooth(-20, 262, y) ** 1.15 + 0.24 * Math.exp(-(d - 34) / 40) + 0.1 * fbm(x / 80, y / 22, 31);
  return tom(CEU, degrau(clamp(v, 0, 0.999), 22, x, y));
});
/** Faixa de nuvens que emenda nas pontas; cada uma escurece com a altura em que está. */
const faixa = (alto, lista, r, { claro = 0.66, some = 0, tinta = 0 } = {}) => {
  const t = new Tela(W, alto);
  for (const [x, base, larg, h, n, s] of lista)
    nuvem((X, Y, k, a) => {
      const f = some ? degrau(clamp(a / some), 6, Math.floor(X), Math.floor(Y)) : 1, x = ((Math.floor(X) % W) + W) % W;
      if (f > 0.05) t.px(x, Y, rgba(tom(r, k - tinta * smooth(210, 0, base)), Math.max(f, (t.ler(x, Y) >>> 24) / 255)));
    }, x, base, larg, h, { n, semente: s, claro });
  return t;
};
const alta = faixa(150, [[60, 62, 150, 30, 13, 41], [250, 44, 120, 22, 11, 42], [420, 70, 150, 34, 13, 43], [150, 116, 150, 32, 13, 44], [340, 126, 170, 38, 14, 45]], NUVEM, { claro: 0.72, some: 0.4, tinta: 0.34 });
const baixa = faixa(250, [[40, 190, 190, 48, 15, 51], [210, 176, 150, 34, 13, 52], [330, 206, 160, 40, 14, 53], [120, 232, 170, 36, 14, 54], [452, 226, 150, 40, 13, 55]], NUVEM, { claro: 0.82, some: 0.45, tinta: 0.16 });

// ------------------------------------------------------------ 2. a torre de pedra
const fundo = new Tela(W, H), LUZES = [];
/** Sombreado de cilindro com a luz do sol vindo da esquerda. */
const redondo = (x, cx, m) => { const u = (x + 0.5 - cx) / m; return 0.2 - 0.36 * smooth(-0.55, 1, u) - 0.16 * smooth(-0.7, -1, u) + (u < -0.55 && u > -0.85 ? 0.1 : 0); };
function janela(t, x, y, w, h, acesa = true) {
  for (let v = -3; v < h + 2; v++)
    for (let u = -3; u < w + 3; u++) {
      const arco = (f) => (v < w / 2 ? Math.hypot(u + 0.5 - w / 2, v + 0.5 - w / 2) <= w / 2 + f : u >= -f && u < w + f);
      if (!arco(2.6)) continue;
      const cruz = w > 5 && (u === w >> 1 || v === Math.round(h * 0.45));
      t.px(x + u, y + v, v >= h ? tom(PEDRA, v === h ? 0.92 : 0.5) : !arco(0) ? tom(PEDRA, u < w / 2 ? 0.76 : 0.52) : cruz ? PEDRA[1] : acesa ? tom(FOGO, 0.86 - (0.62 * v) / h) : tom(CEU, 0.12 + 0.2 * (v / h)));
    }
  if (acesa) LUZES.push([x + (w >> 1), y + (h >> 1), 14 + 1.6 * h]);
}
/** Telhado de telhas em cone, com beiral. */
function cone(t, cx, meia, y, alto) {
  for (let v = 0; v < alto; v++) {
    const w = (meia * (v + 1)) / alto + 0.6 * (v / alto) ** 4, fiada = v % 4;
    for (let u = Math.ceil(-w); u <= w; u++) {
      const q = u / (w + 0.5), telha = (u + 400 + (Math.floor(v / 4) % 2) * 2) % 5 === 0;
      t.px(cx + u, y - alto + v, tom(TELHA, 0.66 - 0.42 * smooth(-0.4, 1, q) - (fiada === 3 ? 0.17 : 0) + (fiada === 0 ? 0.08 : 0) - (telha && fiada > 0 ? 0.1 : 0) + 0.05 * noise2(u / 2, v / 2, cx)));
    }
  }
  for (let v = 1; v < 9; v++) t.px(cx, y - alto - v, tom(TELHA, v > 6 ? 0.95 : 0.5));
}
/** Torreão redondo: parede, cornija com arquinhos e, por cima, telhado. */
function torreao(cx, meia, topo, base, { semente, telhado = 0, cornija = 8, luz = 0 }) {
  alvenaria(fundo, [cx - meia, topo, cx + meia, base], () => true, { semente, pedra: PEDRA, fria: FRIA, base: 0.5, alto: [5, 8], largo: [7, 14], junta: 0.12, luz: (x, y) => redondo(x, cx, meia) + luz + 0.07 * noise2(x / 15, y / 15, semente) - 0.22 * smooth(16, 0, y - topo) });
  const m = meia + 3;
  for (let v = 0; v < cornija; v++)
    for (let x = cx - m; x < cx + m; x++) {
      const p = (x - cx + 600) % 7, furo = v > 2 && v < 7 && p > 1 && p < 6;
      if (v > 6 && furo) continue;
      fundo.px(x, topo - 2 + v, tom(PEDRA, (furo ? 0.1 : v === 0 ? 0.86 : v === 1 ? 0.68 : 0.46) + redondo(x, cx, m) * (furo ? 0.3 : 1)));
    }
  if (telhado) cone(fundo, cx, m + 3, topo - 1, telhado);
}
// corpo do castelo, de trás para a frente
torreao(352, 13, 208, 330, { semente: 61, telhado: 26, luz: -0.04 });
torreao(448, 40, 36, H, { semente: 62, cornija: 9 });
alvenaria(fundo, [372, 196, W, H], () => true, { semente: 63, pedra: PEDRA, fria: FRIA, base: 0.46, alto: [6, 9], largo: [9, 17], junta: 0.12, luz: (x, y) => 0.12 * smooth(400, 372, x) - 0.1 + 0.08 * noise2(x / 22, y / 18, 64) - 0.2 * smooth(212, 204, y) });
for (let x = 370; x < W; x++) for (let v = 0; v < 11; v++) if (v > 5 || Math.floor((x - 370) / 7) % 2 === 0) fundo.px(x, 188 + v, tom(PEDRA, (v === 0 || v === 6 ? 0.86 : v > 8 ? 0.26 : 0.56) - 0.14 * smooth(372, 470, x)));
torreao(386, 14, 128, 214, { semente: 65, telhado: 30, luz: 0.02 });
cone(fundo, 448, 52, 36, 78);
janela(fundo, 436, 60, 13, 22);
janela(fundo, 420, 112, 8, 15, false);
janela(fundo, 452, 118, 10, 18);
janela(fundo, 382, 146, 7, 14);
janela(fundo, 348, 226, 7, 13);
janela(fundo, 402, 226, 8, 14);
janela(fundo, 442, 226, 8, 14, false);
// o portão, de onde saía a ponte
const portao = (x, y) => y < 330 && (y > 300 ? Math.abs(x + 0.5 - 408) < 13 : Math.hypot(x + 0.5 - 408, (y - 300) * 0.9) < 13);
aduelas(fundo, 408, 300, 13, 15, 6, 9, { semente: 66, pedra: PEDRA, base: 0.62 });
for (let y = 280; y < 330; y++) for (let x = 392; x < 424; x++) if (portao(x, y)) fundo.px(x, y, tom(PEDRA, 0.02 + ((x - 392) % 6 === 0 || y % 9 === 0 ? 0.12 : 0)));
hera(fundo, [372, 196, W, 330], (x, y) => 0.5 * smooth(430, 476, x) + 0.34 * smooth(250, 330, y) - 0.52, MATA, { semente: 67, base: 0.4 });
hera(fundo, [408, 40, W, 190], (x, y) => 0.7 * smooth(456, 480, x) - 0.5, MATA, { semente: 68, base: 0.36 });

// guindastes: lanças de madeira que saem da torre e seguram os estrados
const viga = (x0, y0, x1, y1, g = 5) => {
  const n = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / n, dy = (y1 - y0) / n;
  for (let i = 0; i <= n * 1.5; i++) for (let k = 0; k < g; k += 0.5) fundo.px(x0 + dx * i / 1.5 - dy * (k - g / 2), y0 + dy * i / 1.5 + dx * (k - g / 2), tom(CASCO, 0.68 - (0.5 * k) / g + 0.09 * noise2(i / 9, k, x0)));
};
const corrente = (x0, y0, x1, y1) => cabo(fundo, x0, y0, x1, y1, (i) => tom(PEDRA, i % 4 < 2 ? 0.62 : 0.2));
viga(224, 9, 424, 17, 6);
viga(300, 12, 400, 62, 4);
viga(296, 88, 412, 98, 6);
viga(338, 92, 404, 128, 4);
for (const [x0, x1, y, cx, cy] of [[195, 272, 36, 233, 10], [279, 332, 132, 305, 89]]) for (const x of [x0, x1]) corrente(x, y, cx, cy);
corrente(305, 89, 305, 70);

// ------------------------------------------------------------ 3. o navio, com a popa fora da tela
const navio = new Tela(W, H);
const mastro = (x, y0, y1, l) => { for (let y = y0; y < y1; y++) for (let u = 0; u < l; u++) navio.px(x + u, y, tom(CASCO, 0.66 - 0.4 * (u / l) + 0.1 * noise2(u, y / 8, x) - ((y - y0) % 26 < 2 ? 0.22 : 0))); };
/** Vela cheia de vento: gomos verticais, barriga e remendos. */
const vela = (x0, x1, y0, y1, s, vento = 8) => {
  for (let y = y0; y < y1; y++) {
    const v = (y - y0) / (y1 - y0), a = vento * Math.sin(Math.PI * v), e0 = x0 + 3 * Math.sin(Math.PI * v) + a * 0.5, e1 = x1 + a + 2 * Math.sin(v * 9 + s), rasgo = y1 - 5 * Math.abs(noise(e0 / 5, s));
    for (let x = Math.floor(e0); x < e1; x++) {
      const u = (x - e0) / (e1 - e0), g = (u * 5) % 1;
      if (y > rasgo - 7 * Math.max(0, noise(x / 6, s + 1))) continue;
      navio.px(x, y, tom(VELA, 0.72 - 0.42 * smooth(0.3, 1, u) + 0.13 * Math.sin(Math.PI * g) - (g < 0.1 ? 0.2 : 0) - 0.2 * smooth(0.75, 1, v) + 0.06 * noise2(x / 5, y / 5, s) - (v < 0.05 ? 0.2 : 0)));
    }
  }
};
mastro(28, 6, 256, 6);
mastro(117, 60, 256, 5);
vela(4, 66, 26, 82, 71, 9);
vela(2, 78, 92, 128, 72, 7);
vela(98, 146, 104, 150, 73, 8);
vela(94, 152, 158, 196, 74, 7);
for (const [x0, x1, y] of [[0, 70, 24], [0, 82, 90], [94, 150, 102], [90, 156, 156]]) for (let x = x0; x < x1; x++) for (let v = 0; v < 3; v++) navio.px(x, y + v, tom(CASCO, 0.72 - 0.2 * v));
// amarras e escadas de corda
const amarra = (x0, y0, x1, y1, f = 0) => cabo(navio, x0, y0, x1, y1, tom(CASCO, 0.2), f);
for (const [x0, y0, x1, y1] of [[31, 8, 119, 62], [31, 26, 0, 78], [119, 62, 190, 238], [119, 104, 176, 240], [31, 92, 72, 250], [31, 92, 84, 250], [119, 104, 100, 250], [119, 104, 138, 250]]) amarra(x0, y0, x1, y1);
for (let i = 1; i < 13; i++) { const u = i / 13; amarra(lerp(31, 72, u), lerp(92, 250, u), lerp(31, 84, u), lerp(92, 250, u)); }
// gurupés, a ponta da proa
for (let i = 0; i < 74; i++) for (let k = 0; k < 4; k++) navio.px(132 + i, 256 - i * 0.24 + k, tom(CASCO, 0.72 - 0.16 * k));
// castelo de popa: parede de tábuas com a porta da cabine, acesa por dentro
for (let y = 143; y < 252; y++)
  for (let x = 0; x < 49; x++) {
    const t = y % 9, k = 0.42 - (t === 8 ? 0.26 : 0) + (t === 0 ? 0.08 : 0) + 0.09 * noise2(x / 9, Math.floor(y / 9), 75) - 0.12 * smooth(30, 49, x) - ((x + 7 * Math.floor(y / 9)) % 23 === 0 ? 0.18 : 0);
    navio.px(x, y, x > 45 ? tom(CASCO, x === 48 ? 0.2 : 0.66) : tom(CASCO, k));
  }
for (let y = 209; y < 252; y++)
  for (let x = 0; x < 26; x++) {
    const batente = (x > 13 && x < 17) || (y < 213 && x < 17), folha = x >= 17 && y > 212;
    if (y < 213 && x >= 17) continue;
    if (batente) navio.px(x, y, tom(CASCO, 0.82 - (x === 16 || y === 212 ? 0.36 : 0) - (y > 212 ? 0.05 * (x - 14) : 0)));
    else if (folha) navio.px(x, y, tom(CASCO, 0.56 - 0.03 * (x - 17) - ((x - 17) % 4 === 3 ? 0.2 : 0) + (y === 213 || x === 17 ? 0.16 : 0) - (x === 25 ? 0.3 : 0) - ([221, 222, 243, 244].includes(y) ? 0.3 : 0)));
    else {
      const barril = y > 238 && x > 3 && x < 12, prateleira = y > 221 && y < 224 && x < 9;
      navio.px(x, y, barril ? tom(CASCO, 0.42 + (y === 239 || y === 246 ? 0.2 : 0) - 0.03 * (x - 4)) : prateleira ? tom(CASCO, 0.3) : tom(FOGO, degrau(clamp(0.2 + 0.46 * smooth(15, 0, x) + 0.24 * Math.exp(-(((y - 230) / 12) ** 2))), 7, x, y)));
    }
  }
navio.px(18, 233, hex("#ffd37a"));
navio.px(18, 234, hex("#c9803a"));
for (const [x, y] of [[22, 166], [35, 166]]) for (let v = 0; v < 13; v++) for (let u = 0; u < 9; u++) navio.px(x + u, y + v, u === 0 || v === 0 || u === 8 || v === 12 ? tom(CASCO, 0.8) : u === 4 || v === 6 ? CASCO[1] : tom(FOGO, 0.76 - 0.04 * v));
LUZES.push([4, 232, 42], [31, 172, 26]);
// amurada, atrás do jogador
for (let x = 49; x < 140; x++) for (let v = 0; v < 13; v++) if (v < 3 || (x - 49) % 9 < 3) navio.px(x, 239 + v, tom(CASCO, v === 0 ? 0.84 : v < 3 ? 0.56 : 0.48 - 0.12 * ((x - 49) % 9)));
fundo.colar(navio);
for (const [x, y, r] of LUZES) iluminar(fundo, x, y, r * 1.4, hex("#ff9a48"), 0.44, { base: 0.18 });

// ------------------------------------------------------------ 4. o que é sólido
const blocos = new Tela(W, H);
// casco: tábuas compridas, com a proa recolhendo para baixo; a quilha, quase toda nas nuvens, já é fundo
for (let y = 252; y < 330; y++)
  for (let x = 0; x < 150; x++) {
    const v = y - 252, proa = v < 22 ? 146 - v * 0.2 : 141.4 - (v - 22) * 0.9 - (v - 22) ** 2 * 0.0035;
    if (x >= proa) continue;
    const t = (v - 5) % 8, prego = (x * 3 + Math.floor(v / 8) * 17) % 41 === 0 && t === 3, faixaClara = v > 15 && v < 22;
    const k = v < 5 ? [0.96, 0.8, 0.62, 0.4, 0.14][v] : (faixaClara ? 0.62 : 0.4) - (t === 7 ? 0.22 : 0) + (t === 0 ? 0.09 : 0) + 0.09 * noise2(x / 14, Math.floor(v / 8), 81) - 0.2 * smooth(20, 60, v) + 0.16 * smooth(proa - 16, proa - 3, x) - (x > proa - 2 ? 0.2 : 0) - (prego ? 0.2 : 0);
    (y < 324 ? blocos : fundo).px(x, y, tom(CASCO, k));
  }
for (const x of [26, 56, 86]) for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const d = Math.hypot(u, v); if (d < 5.6) blocos.px(x + u, 285 + v, d > 4 ? tom(CASCO, 0.84 - 0.05 * (u + v)) : tom(FOGO, 0.5 - 0.05 * v)); }
// estrados pendurados nos guindastes, o cesto da gávea e o teto da cabine
for (const [x0, x1, y0, alto] of [[192, 276, 36, 24], [276, 336, 132, 24], [96, 144, 84, 24], [0, 48, 132, 12]])
  for (let v = 0; v < alto; v++)
    for (let x = x0; x < x1; x++) {
      const u = x - x0, m = u % 28, xis = alto > 12 && v > 8 && v < 20 && (Math.abs(m - (v - 8) * 2.4) < 2.1 || Math.abs(27 - m - (v - 8) * 2.4) < 2.1), cesto = x0 === 96;
      let k = v < 7 ? (u % 11 === 10 ? 0.08 : v === 0 ? 0.97 : v === 1 ? 0.8 : v === 6 ? 0.18 : 0.56 + 0.12 * (rand(Math.floor(u / 11), x0) - 0.5)) : v >= alto - 4 ? (v === alto - 4 ? 0.74 : v === alto - 1 ? 0.14 : 0.44) : cesto ? (u % 6 < 4 ? 0.5 : 0.16) : m < 3 || m > 25 ? 0.54 : xis ? 0.66 : 0.12;
      blocos.px(x, y0 + v, tom(CASCO, k + 0.06 * noise2(x / 6, v / 1.6, 82) - 0.12 * smooth(0.4, 1, u / (x1 - x0))));
    }
// pedra: a varanda, a sacada do torreão e o que sobrou da ponte
for (const [x0, x1, y0, alto] of [[396, 480, 204, 24], [396, 444, 84, 24], [240, 336, 300, 24]])
  for (let v = 0; v < alto; v++)
    for (let x = x0; x < x1; x++) {
      const m = ((x - x0) % 12) - 5.5, luz = 0.16 * smooth(x0 + 40, x0, x) - 0.1;
      if (y0 !== 300 && v >= alto - 9) {
        const furo = Math.abs(m) < 3.4 && Math.hypot(m, Math.min(0, v - alto + 5)) < 3.6;
        blocos.px(x, y0 + v, tom(PEDRA, furo ? 0.05 : 0.4 + luz + (Math.abs(m) > 4.6 ? 0.12 : 0)));
        continue;
      }
      const f = Math.floor((v - 7) / 6), junta = v === 6 || (v > 6 && (v - 7) % 6 === 5) || (v > 6 && (x + f * 7) % 13 === 0);
      blocos.px(x, y0 + v, tom(rand(Math.floor((x + f * 7) / 13), f, y0) < 0.25 ? FRIA : PEDRA, v === 0 ? 0.98 : v === 1 ? 0.84 : (v < 6 ? 0.66 : 0.52) + luz - (junta ? 0.3 : 0) + 0.1 * noise2(x / 3, v / 2, 83)));
    }
// o pilar da ponte, que some nas nuvens
alvenaria(fundo, [262, 322, 316, H], () => true, { semente: 90, pedra: PEDRA, fria: FRIA, base: 0.36, alto: [6, 8], largo: [9, 15], junta: 0.1, luz: (x) => 0.14 * smooth(280, 262, x) - 0.12 * smooth(290, 316, x) });
// degraus de tábua sobre a pedra da ponte, e as pontas quebradas do arco
for (let x = 240; x < 336; x++) for (let v = 0; v < 6; v++) { const u = (x - 240) % 12; blocos.px(x, 300 + v, tom(CASCO, u === 11 ? 0.06 : v === 0 ? 0.98 : v === 1 ? 0.8 : v === 5 ? 0.2 : 0.58 + 0.12 * (rand(Math.floor(x / 12), 84) - 0.5))); }
const RQ = new Rng(85);
for (let x = 246; x < 330; x += 5) { const n = Math.round(5 + 9 * Math.sin((Math.PI * (x - 246)) / 84) * RQ.next()); for (let v = 0; v < n; v++) for (let u = 0; u < 5; u++) if (rand(x + u, v, 86) < 1 - v / (n + 2)) fundo.px(x + u, 324 + v, tom(PEDRA, 0.4 - (0.3 * v) / n + 0.1 * noise2(u, v, 87))); }
hera(blocos, [396, 204, W, 228], (x, y) => 0.5 * smooth(430, 480, x) - 0.34, MATA, { semente: 88, base: 0.42 });
hera(blocos, [240, 304, 336, 326], (x, y) => 0.6 * smooth(286, 246, x) - 0.4, MATA, { semente: 89, base: 0.42 });
for (const [x, y, r] of LUZES) iluminar(blocos, x, y, r * 1.2, hex("#ff9a48"), 0.36, { base: 0.2 });
// um fio de sol na quina esquerda de cada peça
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (solido(x, y) && !solido(x - 1, y)) for (const [u, f] of [[0, 0.55], [1, 0.25]]) blocos.tinge(x + u, y, hex("#ff9a78"), f);

// ------------------------------------------------------------ 5. o que se mexe
const mar = faixa(H, [[40, 374, 200, 62, 14, 91], [170, 380, 170, 52, 13, 92], [300, 374, 190, 50, 14, 93], [428, 380, 170, 58, 13, 94]], ESPUMA, { claro: 0.66 });
const longe = faixa(H, [[70, 322, 220, 46, 15, 95], [230, 316, 190, 34, 14, 96], [400, 322, 210, 44, 15, 97]], rampa("#a3265f", "#c2355c", "#dc4a59", "#f0645e", "#fa8569", "#fdab84"), { claro: 0.76, some: 0.5 });
const flamula = folhaDeQuadros(8, 8, [0, 0, 26, 12], (i) => {
  const t = new Tela(26, 12);
  for (let x = 0; x < 25; x++) { const y = 3 + 1.8 * Math.sin((TAU * i) / 8 - x / 3.4) * (x / 25), h = 7 * (1 - x / 27); for (let v = 0; v < h; v++) t.px(x, y + v, tom(TELHA, 0.62 + 0.22 * Math.cos((TAU * i) / 8 - x / 3.4) - (0.24 * v) / h)); }
  return t;
});
const gaivota = folhaDeQuadros(6, 6, [0, 0, 13, 8], (i) => {
  const t = new Tela(13, 8), a = 3 * Math.sin((TAU * i) / 6);
  for (const l of [-1, 1]) { cabo(t, 6, 4, 6 + 3 * l, 4 - a * 0.6, hex("#ffe4cf")); cabo(t, 6 + 3 * l, 4 - a * 0.6, 6 + 6 * l, 4 - a * 0.2, hex("#f3b9b0")); }
  t.px(6, 4, hex("#ffffff"));
  return t;
});

salvarCena("1-8/1", "Porto das Nuvens", { ceu, alta, baixa, longe, fundo, blocos, mar, flamula, gaivota }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "alta", corre: -3 },
    { tipo: "imagem", arquivo: "baixa", corre: -5 },
    { tipo: "quadros", arquivo: "gaivota", quadros: 6, porSegundo: 8, em: [[-20, 196, 2], [-44, 208, 2.6], [-30, 224, 1.1]], voo: { x: 560, y: -90, dura: 21, pausa: 8, balanco: 5 } },
    { tipo: "imagem", arquivo: "longe", corre: -8 },
    { tipo: "quadros", arquivo: "flamula", quadros: 8, porSegundo: 10, em: [[34, 4, 0], [122, 58, 0.3]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "luzes", cor: "ff9a48", forca: 0.3, treme: 0.2, em: LUZES },
    { tipo: "imagem", arquivo: "mar", corre: -13 },
  ],
  frente: [],
});

// ============================================================ o segundo andar: o dirigível
{
  const [gavea, verga, cesto, gondola, cais] = pisos("1-8/2"), f = new Tela(W, H), b = new Tela(W, H), n0 = LUZES.length;
  const poente = ceuEmFaixas(new Tela(W, H), CEU, { y1: 372, curva: 1.05, semente: 1101, clarao: [60, 330, 110, 0.35] }); estrelado(poente, 70, ["#fdc49a", "#ffffff"], { semente: 1102, y1: 120 });
  const distante = new Tela(W, H); marDeNuvens(distante, NUVEM, [[286, 40, -0.12], [312, 40, 0.02]], 1111); marDeNuvens(distante, ESPUMA, [[338, 34, 0.06]], 1112);
  // o pano do dirigível, de gomos costurados, com lemes atrás
  const [cx, cy, rx, ry] = [184, 118, 142, 52];
  for (const [d, a] of [[-1, 1], [1, 1]]) poligono(f, [[cx - rx + 26, cy + d * 14], [cx - rx - 20, cy + d * 46], [cx - rx - 26, cy + d * 20], [cx - rx + 4, cy + d * 4]], (x, y) => tom(TELHA, 0.5 + 0.2 * noise2(x / 7, y / 3, 1121) - (d > 0 ? 0.16 : 0)));
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
    const p = x / rx, m = ry * Math.pow(Math.max(0, 1 - Math.abs(p) ** 2.3), 0.62), v = y / m; if (Math.abs(v) > 1) continue;
    const g = (Math.asin(clamp(v, -1, 1)) / Math.PI + 0.5) * 6, q = g - Math.floor(g), anel = Math.abs(((x + rx) % 36) - 18) < 0.8, listra = Math.floor(g) === 2 || Math.floor(g) === 3;
    f.px(cx + x, cy + y, tom(listra ? TELHA : VELA, clamp(0.66 - 0.36 * v - 0.1 * p + 0.1 * Math.sin(q * Math.PI) - (q < 0.08 ? 0.18 : 0) - (anel ? 0.12 : 0) + 0.05 * noise2(x / 9, y / 9, 1122), 0, 0.999)));
  }
  for (const x of [gondola.x0 + 4, gondola.x0 + 34, gondola.x1 - 34, gondola.x1 - 5]) for (const [u, k] of [[0, 0.5], [1, 0.2]]) cabo(f, x + u, gondola.y, lerp(cx, x, 1.5) + u, cy + ry * 0.82, tom(CASCO, k));
  for (let v = 0; v < 26; v++) for (let u = 0; u < 5; u++) f.px(gondola.x0 - 16 + u, gondola.y - 4 + v, tom(CASCO, 0.6 - u * 0.08)); cabo(f, gondola.x0, gondola.y + 8, gondola.x0 - 14, gondola.y + 8, tom(CASCO, 0.5));
  // a gôndola é o casco de um barco; o resto são cestos e vergas dos mastros
  relevo(b, [gondola.x0, gondola.y, gondola.x1, gondola.base], (x, y) => { const v = y - gondola.y, c = v > 15 ? (v - 15) * 0.8 : 0; if (x < gondola.x0 + c || x >= gondola.x1 - c) return undefined; return v < 5 ? [0.98, 0.86, 0.74, 0.5, 0.12][v] : 0.46 - 0.012 * v + 0.1 * noise2(x / 11, v / 1.3, 1131) - (v % 6 === 4 ? 0.18 : 0); }, CASCO, { brilho: 0.06, sombra: 0.14 });
  for (let i = 0; i < 5; i++) for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u, v) < 3.4) b.px(gondola.x0 + 14 + i * 17 + u, gondola.y + 11 + v, Math.hypot(u, v) > 2.4 ? tom(FOGO, 0.5) : tom(FOGO, 0.9 + 0.03 * v)); LUZES.push([gondola.x0 + 48, gondola.y + 12, 54]);
  const pau = (x, y0, y1, l) => { for (let y = y0; y < y1; y++) for (let u = 0; u < l; u++) f.px(x + u, y, tom(CASCO, 0.62 - 0.4 * (u / l) + 0.1 * noise2(u, y / 9, x))); };
  pau(302, 60, H, 8); pau(404, 0, H, 10); for (const [x, y, l] of [[262, 176, 92], [350, 92, 116]]) for (let u = 0; u < l; u++) for (let v = 0; v < 5; v++) f.px(x + u, y + v, tom(CASCO, 0.66 - 0.12 * v));
  const pano2 = (x0, x1, y0, y1, s) => { for (let y = y0; y < y1; y++) { const v = (y - y0) / (y1 - y0), a = 9 * Math.sin(Math.PI * v), e0 = x0 + a * 0.5, e1 = x1 + a; for (let x = Math.floor(e0); x < e1; x++) { const u = (x - e0) / (e1 - e0), g = (u * 5) % 1; if (y > y1 - 5 - 6 * Math.max(0, noise(x / 6, s))) continue; f.px(x, y, tom(VELA, clamp(0.72 - 0.42 * smooth(0.3, 1, u) + 0.13 * Math.sin(Math.PI * g) - (g < 0.1 ? 0.2 : 0) - 0.2 * smooth(0.75, 1, v) - (v < 0.05 ? 0.2 : 0)))); } } };
  pano2(266, 350, 181, 262, 1141); pano2(354, 462, 97, 176, 1142); pano2(362, 456, 240, 330, 1143);
  for (const [x0, y0, x1, y1] of [[306, 62, 262, 176], [306, 62, 352, 176], [408, 0, 352, 94], [408, 0, 466, 94], [306, 62, 406, 30], [408, 60, 480, 210], [306, 100, 230, 210]]) cabo(f, x0, y0, x1, y1, tom(CASCO, 0.2));
  for (const [p, s] of [[gavea, 1151], [verga, 1152], [cesto, 1153], [cais, 1154]]) { prancha(b, f, p, { madeira: CASCO, semente: s, luz: 0.04, corda: p === verga ? undefined : CASCO.slice(2, 7), ate: p.y - 30 }); sombraDe(f, p, 0.35, 12, CEU[0]); }
  alvenaria(f, [398, 318, W, H], (x, y) => x > 402 && y >= 330 - (Math.floor((x - 402) / 9) % 2) * 9, { semente: 1161, pedra: PEDRA, fria: FRIA, base: 0.5, alto: [7, 9], largo: [11, 17], luz: (x) => 0.12 - 0.3 * smooth(410, W, x) }); for (let x = 402; x < W; x++) for (let v = 0; v < 2; v++) f.px(x, 330 - (Math.floor((x - 402) / 9) % 2) * 9 + v, tom(PEDRA, 0.9 - 0.14 * v));
  LUZES.slice(n0).forEach(([x, y, r]) => { iluminar(b, x, y, r, hex("#ff9a48"), 0.5); iluminar(f, x, y, r, hex("#ff9a48"), 0.35); });
  salvarCena("1-8/2", "Porto das Nuvens", { ceu: poente, alta, distante, fundo: f, blocos: b, flamula, gaivota, helice: folhaDeQuadros(4, 4, [0, 0, 9, 44], (i) => new Tela(9, 44).cada((x, y) => { const a = [21, 15, 6, 15][i], d = Math.abs(y - 21.5); return d < a && Math.abs(x - 4) < 1 + 2.4 * (d / a) ? tom(CASCO, 0.8 - 0.3 * (d / a)) : d < 3 && Math.abs(x - 4) < 4 ? tom(CASCO, 0.95) : 0; })) }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "alta", corre: -3 }, { tipo: "imagem", arquivo: "distante", corre: -5 },
      { tipo: "quadros", arquivo: "gaivota", quadros: 6, porSegundo: 8, em: [[-20, 246, 5], [-44, 258, 5.6], [-30, 274, 4.1]], voo: { x: 560, y: -120, dura: 23, pausa: 7, balanco: 5 } },
      { tipo: "quadros", arquivo: "flamula", quadros: 8, porSegundo: 10, em: [[309, 48, 0.2]] }, { tipo: "imagem", arquivo: "fundo" },
      { tipo: "quadros", arquivo: "helice", quadros: 4, porSegundo: 16, em: [[gondola.x0 - 20, gondola.y - 13, 0]] },
      { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ff9a48", forca: 0.3, treme: 0.2, em: LUZES.slice(n0) },
    ],
    frente: [{ tipo: "particulas", n: 8, semente: 160, area: [0, 0, 480, 360], vx: -26, vy: 5, balanco: [10, 8], tamanho: [1, 2], cores: ["fdc49a", "fa8f74"] }],
  });
}
