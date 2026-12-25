// Pinta o cenário da fase 2-6: um castelo de telhados curvos no alto das rochas, com cerejeiras e lanternas de papel.
//   node arte/fase2-6.mjs            grava as camadas em src/main/resources/cenario/2-6
//   node arte/fase2-6.mjs previa.png grava também uma prévia

import { H, TAU, Tela, W, cabo, clamp, degrau, fbm, folhaDeQuadros, hex, iluminar, lerp, mapa, mix, moita, noise, noise2, nuvem, rampa, rand, rgba, rochas, salvarCena, smooth, tom } from "./pincel.mjs";
import { cascaDe, galhada, pintaGalhos } from "./mata.mjs";

const CEU = rampa("#b8506e", "#cf5c70", "#e26c72", "#ee7f76", "#f6957e", "#fbac8a", "#fdc49b", "#fedab0", "#fff0cc");
const NUVEM = rampa("#c25a76", "#d96d7a", "#ec8480", "#f79f8a", "#fcbb9b", "#ffd9b8");
const LONGE = rampa("#8c4472", "#a3527a", "#ba6380", "#d07886", "#e4918e");
const TELHA = rampa("#150c1c", "#241430", "#371f46", "#4d2f5c", "#664372", "#845f8a", "#a985a4", "#d2b4c0");
const LACA = rampa("#2c0a18", "#521020", "#86192a", "#bd2c33", "#e25340", "#f98a5a", "#ffc08a");
const OURO = rampa("#5a2a1c", "#94501f", "#d08a2c", "#f7c04a", "#ffe58e", "#fffbd8");
const PAREDE = rampa("#2a1a30", "#4a2f44", "#74505c", "#a57a78", "#d2a896", "#f2d3b8");
const ROCHA = rampa("#10091a", "#1c1129", "#2c1b3a", "#40294c", "#5a3c5e", "#7c5672", "#a77a88", "#d3a6a2");
const FLOR = rampa("#6a2456", "#96356a", "#c04d80", "#e26d96", "#f796b2", "#ffc3d0", "#ffe8e8");
const CASCA = rampa("#140a16", "#241422", "#3a2130", "#56333f", "#784a50", "#9f6a66");

const solido = mapa("2-6"), SOL = [214, 128];

// ------------------------------------------------------------ 1. o sol enorme, as nuvens e os picos
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - SOL[0], y + 0.5 - SOL[1]);
  if (d < 62) return hex(noise2(x / 40, y / 3.4, 801) > 0.34 && y > SOL[1] ? "#ffdcae" : d > 60 ? "#ffe9bf" : "#fff6d8");
  return tom(CEU, degrau(clamp(0.06 + 0.72 * smooth(0, 330, y) + 0.26 * Math.exp(-(d - 62) / 60) + 0.07 * fbm(x / 60, y / 22, 802), 0, 0.999), 20, x, y));
});
const faixa = (lista, r) => { const t = new Tela(W, H); for (const [x, base, l, a, s] of lista) nuvem((X, Y, k, q) => { const x = ((Math.floor(X) % W) + W) % W, y = Math.round(base - (base - Y) * 0.6), f = degrau(clamp(q / 0.4) * smooth(base, base - 10, y), 6, x, y); if (f > (t.ler(x, y) >>> 24) / 255) t.px(x, y, rgba(tom(r, k + 0.1), f)); }, x, base, l, a, { n: 13, semente: s, claro: 0.7 }); return t; };
const nuvens = faixa([[50, 92, 180, 50, 811], [330, 70, 190, 46, 812], [452, 136, 170, 48, 813], [120, 178, 190, 40, 814], [300, 206, 210, 40, 815]], NUVEM);
const picos = new Tela(W, H);
for (const [n, y0, a, s, k0, f] of [[9, 300, 150, 821, 0.62, 0.55], [7, 330, 190, 822, 0.3, 0.3]])
  for (let i = 0; i < n; i++) {
    const cx = ((i + 0.2 + 0.6 * rand(i, s)) * W) / n, alto = a * (0.5 + 0.5 * rand(i, s, 1)), l = 16 + 16 * rand(i, s, 2);
    if (Math.abs(cx - SOL[0]) < 50 && s === 821) continue;
    for (let v = 0; v < alto; v++) { const k = v / alto, w = l * (0.3 + 0.7 * k ** 0.7) * (0.82 + 0.3 * noise(v / 7, s + i)); for (let u = Math.ceil(-w); u < w; u++) picos.px(cx + u, y0 - alto + v, mix(tom(LONGE, clamp(k0 - 0.16 * (u / w) + 0.2 * noise2(u / 5, v / 9, s + i))), hex("#f7a58c"), degrau(f * smooth(0.2, 1, k), 8, Math.round(cx + u), v))); }
    if (rand(i, s, 3) < 0.6) for (let j = 0; j < 3; j++) for (let v = 0; v < 5; v++) for (let u = -(4 + v * 1.4 - j); u <= 4 + v * 1.4 - j; u++) picos.px(cx + u, y0 - alto - 14 + j * 7 + v - (Math.abs(u) > 6 ? 1 : 0), tom(LONGE, k0 - 0.2)); // um pagode em cima do pico
  }
const nevoa = faixa([[40, 352, 220, 70, 816], [200, 356, 230, 60, 817], [360, 350, 230, 74, 818], [470, 358, 170, 60, 819]], rampa("#a24a74", "#c4627e", "#de7f88", "#f09c92", "#fbbda4"));

// ------------------------------------------------------------ 2. atrás: as torres, com um andar embaixo de cada telhado
const fundo = new Tela(W, H), LUZES = [];
rochas(fundo, [0, 0, W, H], (x, y) => (x < 74 - 34 * smooth(250, 190, y) + 6 * noise(y / 11, 831) && y > 236) || (x > 262 + 8 * noise(y / 12, 832) + 60 * smooth(200, 120, y) && x < 420 - 20 * smooth(140, 220, y) + 7 * noise(y / 9, 833) && y > 132 && y < 250 - 46 * Math.abs((x - 336) / 80) ** 2 + 16 * noise(x / 17, 834)), { semente: 835, pedra: ROCHA, tam: [18, 14], base: 0.4, luz: (x, y) => 0.16 * smooth(330, 260, x) - 0.12 * smooth(200, 300, y) });
/** Um andar: paredes claras entre colunas de laca, com janelas acesas. */
const andar = (x0, x1, y0, y1, s) => {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const u = (x - x0) % 16, col = u < 3 || x >= x1 - 3, viga = y - y0 < 4 || y1 - y <= 4;
    fundo.px(x, y, col ? tom(LACA, 0.56 - 0.1 * u) : viga ? tom(LACA, 0.34) : tom(PAREDE, 0.52 - 0.3 * smooth(y0 + 16, y0 + 2, y) + 0.025 * noise2(x / 9, y / 3, s)));
  }
  for (let x = x0 + 5; x + 9 < x1; x += 16) if (y1 - y0 > 18) { for (let v = 0; v < 13; v++) for (let u = 0; u < 9; u++) fundo.px(x + u, y0 + 8 + v, u === 0 || u === 8 || v === 0 || v === 12 || u === 4 || v === 6 ? TELHA[1] : tom(OURO, 0.86 - 0.02 * v)); if (rand(x, s) < 0.7) LUZES.push([x + 4, y0 + 14, 22]); }
};
andar(0, 48, 190, 240, 841); andar(132, 194, 262, 296, 842); andar(132, 194, 296, 330, 849); andar(132, 194, 330, H + 8, 850); andar(150, 186, 118, 146, 843); andar(150, 186, 146, 176, 846); andar(150, 186, 176, 206, 847); andar(150, 186, 206, 242, 848); andar(288, 384, 58, 96, 844); andar(288, 384, 96, 140, 845);
// a ponte: pilares de laca e corrimão
for (const x of [298, 328, 358]) for (let y = 322; y < H; y++) for (let u = -3; u <= 3; u++) fundo.px(x + u, y, tom(LACA, 0.5 - 0.06 * u - 0.2 * smooth(324, 350, y)));
for (let x = 286; x < 374; x++) for (const [y, k] of [[282, 0.7], [283, 0.5], [291, 0.44]]) fundo.px(x, y, tom(LACA, k));
for (let x = 288; x < 374; x += 14) for (let y = 278; y < 301; y++) for (let u = 0; u < 3; u++) fundo.px(x + u, y, tom(y < 281 ? OURO : LACA, 0.62 - 0.12 * u));
// cerejeiras
const cerejeira = (x, y, a, comp, r, s, flores) => {
  const g = galhada(x, y, a, comp, r, { semente: s, nivel: 4, torto: 0.5, abre: 0.7 });
  pintaGalhos(fundo, g, cascaDe(CASCA, { semente: s + 1, lado: -1, base: 0.36 }));
  g.filter(([, , q], i) => q < 1.6 && rand(i, s) < flores).forEach(([X, Y], i) => moita((u, v, k) => fundo.px(u, v, tom(FLOR, k)), X, Y, 8 + 5 * rand(i, s, 1), 6 + 3 * rand(i, s, 2), { n: 15, semente: s * 100 + i, tufo: [2, 4], base: 0.5 }));
};
cerejeira(404, 262, -1.8, 46, 6, 851, 0.4);
cerejeira(18, 330, -1.2, 56, 7, 853, 0.4);
cerejeira(446, 380, -1.75, 84, 9, 855, 0.36);
cerejeira(236, 238, -1.1, 30, 4, 857, 0.45);

// ------------------------------------------------------------ 3. o que é sólido: os telhados
const blocos = new Tela(W, H);
/** Um telhado curvo: cumeeira reta em cima, telhas em canudo, e as pontas do beiral viradas para cima. */
const telhado = ([x0, y0, x1, y1], { esquerda = true, direita = true, s }) => {
  const cx = (x0 + x1) / 2, l = (x1 - x0) / 2, a = y1 - y0;
  for (let y = y0 - 3; y < y1 + 3; y++)
    for (let x = x0 - 5; x < x1 + 5; x++) {
      if ((!esquerda && x < x0) || (!direita && x >= x1)) continue;
      const lado = x < cx ? esquerda : direita, u = Math.abs(x + 0.5 - cx) / l, vira = lado ? 5 * smooth(0.8, 1.08, u) ** 1.5 : 0, v = (y + vira - y0) / a;
      const topo = lado ? 0.1 + 0.34 * smooth(0.93, 1.06, u) : 0;
      if (v < 0 || v > 1.02 || (v < topo && u > 0.95) || u > 1.08) continue;
      const m = (((x - cx) / (0.86 + 0.16 * v)) % 6 + 6) % 6, beiral = v > 0.78;
      const k = v < 0.24 ? 0.86 - 1.3 * v : beiral ? (m < 3.4 ? 0.62 : 0.24) : 0.36 + 0.3 * (m < 1.4 ? 1 : m < 3 ? 0.4 : -0.3) + 0.16 * v - (Math.floor(v * 13 + (m < 3 ? 0 : 0.5)) % 4 === 0 ? 0.14 : 0);
      blocos.px(x, y, beiral && v < 0.86 ? tom(OURO, 0.5 - 0.2 * (m > 3)) : tom(TELHA, k + 0.1 * (x < cx ? 1 : -1) * smooth(0, 1, u) + 0.05 * noise2(x / 5, y / 4, s)));
    }
  for (const [tem, d] of [[esquerda, -1], [direita, 1]]) if (tem) { const px = d < 0 ? x0 + 4 : x1 - 5; for (const [u, v] of [[0, -1], [0, -2], [d, -3], [2 * d, -4], [d, -2], [0, -3]]) blocos.px(px + u, y0 + v + 1, tom(OURO, 0.7)); }
};
telhado([0, 168, 60, 192], { esquerda: false, s: 861 });
telhado([120, 240, 204, 264], { s: 862 });
telhado([144, 96, 192, 120], { s: 863 });
telhado([276, 36, 396, 60], { s: 864 });
for (let x = 288; x < 372; x++) { const i = Math.floor((x - 288) / 7), u = (x - 288) % 7; for (let v = 0; v < 24; v++) if (v < 22 || x % 28 < 8 || x < 294 || x > 365) blocos.px(x, 300 + v, tom(LACA, v < 9 ? (u === 6 ? 0.12 : 0.72 - 0.03 * v + 0.12 * (rand(i, 865) - 0.5) + (v === 0 ? 0.16 : 0)) : v < 22 ? (v === 15 ? 0.66 : 0.42 - 0.022 * (v - 9)) : 0.22)); }
iluminar(blocos, SOL[0], SOL[1], 250, hex("#ffb98a"), 0.5, { base: 0.12 });

// ------------------------------------------------------------ 4. lanternas que balançam, bandeirolas e pétalas
const lanterna = folhaDeQuadros(8, 8, [0, 0, 26, 40], (i) => {
  const t = new Tela(26, 40), a = 0.16 * Math.sin((TAU * i) / 8), X = (v) => 13 + Math.sin(a) * v;
  for (let v = 0; v < 13; v++) t.px(X(v), v, TELHA[1]);
  for (let v = 0; v < 15; v++) { const l = 6.4 * Math.sqrt(1 - ((v - 7) / 8.4) ** 2); for (let u = Math.ceil(-l); u < l; u++) t.px(X(13 + v) + u, 13 + v, v === 0 || v === 14 ? TELHA[1] : tom(LACA, 0.94 - 0.3 * Math.abs(u / l) - (v % 4 === 0 ? 0.14 : 0) - 0.012 * v)); }
  for (let v = 28; v < 37; v++) t.px(X(v), v, tom(OURO, 0.6 - 0.04 * (v - 28)));
  return t;
});
const POR = [[282, 58, 0], [374, 58, 1.1], [126, 262, 0.4], [180, 262, 1.7], [30, 190, 0.8], [146, 118, 2.2], [172, 118, 0.2]];
// o varal de lanternas pequenas entre a torre do meio e o telhado da raposa
for (let k = 0; k <= 1; k += 0.004) fundo.px(lerp(192, 278, k), lerp(102, 60, k) + 4 * 15 * k * (1 - k), TELHA[2]);
for (let i = 1; i < 6; i++) { const k = i / 6, x = Math.round(lerp(192, 278, k)), y = Math.round(lerp(102, 60, k) + 60 * k * (1 - k)); for (let v = 1; v < 8; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u, v - 4.5) < 3.7) fundo.px(x + u, y + v, tom(LACA, 0.94 - 0.1 * Math.abs(u))); LUZES.push([x, y + 5, 16]); }
cabo(fundo, 60, 186, 122, 246, TELHA[2], 12);
const petalas = new Tela(W, H);
for (let i = 0; i < 60; i++) { const x = rand(i, 871) * W, y = 340 + 20 * rand(i, 872); petalas.px(x, y, tom(FLOR, 0.5 + 0.5 * rand(i, 873))); }

salvarCena("2-6", "Castelo das Lanternas", { ceu, nuvens, picos, nevoa, fundo, blocos, lanterna, petalas }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "nuvens", corre: -2 },
    { tipo: "imagem", arquivo: "picos" },
    { tipo: "imagem", arquivo: "nevoa", corre: 4 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "ffb347", forca: 0.4, treme: 0.1, em: LUZES },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "lanterna", quadros: 8, colunas: 8, porSegundo: 5, em: POR.map(([x, y, f]) => [x - 13, y, f]) },
    { tipo: "luzes", cor: "ff7a4a", forca: 0.42, treme: 0.1, em: POR.map(([x, y]) => [x, y + 20, 34]) },
  ],
  frente: [
    { tipo: "particulas", n: 44, semente: 61, area: [0, 0, 480, 360], vx: -15, vy: 13, balanco: [12, 5], tamanho: [1, 2], cores: ["ffc3d0", "f796b2", "ffe8e8"] },
    { tipo: "imagem", arquivo: "petalas" },
  ],
});
