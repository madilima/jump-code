// Pinta o cenário da fase 3-5: uma mata de troncos negros em que o chão e as plantas acendem em rosa.
//   node arte/fase3-5.mjs            grava as camadas em src/main/resources/cenario/3-5
//   node arte/fase3-5.mjs previa.png grava também uma prévia

import {
  cabo, clamp, degrau, fbm, folha, H, hex, iluminar, lamina, mapa, massa, mix, moita, musgo, noise, noise2, pisos, ramo, rampa, rand, rgba, rochas,
  salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { cascaDe, galhada, mato, pintaGalhos } from "./mata.mjs";
import { coral } from "./encanto.mjs";
import { disco } from "./pecas.mjs";

const AZUL = rampa("#10122a", "#181d38", "#22294a", "#2e3960", "#3f4e78", "#566892", "#728ab0", "#9ab2d0");
const NEGRO = rampa("#050208", "#0a0510", "#12081a", "#1c0d28", "#2a1338");
const UVA = rampa("#1a0a22", "#2b0f34", "#421647", "#5e1d58", "#7e2868", "#a03878");
const ROSA = rampa("#36102e", "#5e1944", "#8e2759", "#c03a6c", "#e8587c", "#fb8290", "#ffb4a6", "#ffe2cc");
const PEDRA = rampa("#0b0613", "#170b21", "#261434", "#3a1e4a", "#542e60", "#764479", "#a06a96");

const solido = mapa("3-5/1"), CLARO = [262, 92];

// ------------------------------------------------------------ 1. a neblina azul e os troncos que ela quase apaga
const claro = (x, y) => Math.exp(-(((x - CLARO[0]) / 104) ** 2) - ((y - CLARO[1]) / 128) ** 2);
const ceu = new Tela(W, H).cada((x, y) => tom(AZUL, degrau(clamp(0.12 + 0.72 * claro(x, y) + 0.07 * fbm(x / 60, y / 80, 2001) - 0.08 * smooth(230, 340, y), 0, 0.999), 20, x, y)));
const tronco = (x0, l, tomba, k, s) => { for (let y = 0; y < 336; y++) { const m = l * (0.8 + 0.3 * smooth(180, 330, y) + 0.12 * noise(y / 24, s)), c = x0 + tomba * (y - 180) + 2 * noise(y / 40, s + 1); for (let x = Math.ceil(c - m); x < c + m; x++) ceu.px(x, y, tom(AZUL, degrau(clamp(k + 0.34 * claro(x, y) - 0.1 * ((x - c) / m) + 0.05 * noise2(x / 3, y / 26, s + 2), 0, 0.999), 16, x, y))); } };
for (let i = 0; i < 17; i++) tronco(12 + i * 28 + 14 * rand(i, 2002), 3 + 4 * rand(i, 2003), 0.1 * (rand(i, 2004) - 0.5), 0.3, 2010 + i);
for (let i = 0; i < 9; i++) tronco(20 + i * 54 + 22 * rand(i, 2005), 6 + 6 * rand(i, 2006), 0.12 * (rand(i, 2007) - 0.5), 0.14, 2040 + i);
for (const [x, l, k] of [[214, 9, 0.7], [246, 6, 0.8], [288, 11, 0.7], [326, 6, 0.6]]) for (let y = 0; y < 250; y++) for (let u = -l; u < l; u++) { const X = x + u - (y - 90) * 0.12, f = k * claro(X, y) * smooth(l, l * 0.4, Math.abs(u)); if (f > 0.1) ceu.tinge(X, y, AZUL[7], degrau(0.36 * f, 6, Math.floor(X), y)); }

// ------------------------------------------------------------ 2. atrás: árvores negras, o barranco aceso e as moitas
const fundo = new Tela(W, H), chao = (x) => 326 + 7 * noise(x / 46, 2051) - 20 * smooth(150, 20, x) - 22 * smooth(330, 460, x) + 3 * noise(x / 9, 2052);
const lume = (x, y) => Math.exp(-(((x - 236) / 150) ** 2)) * smooth(210, 330, y); // a luz rosa que sobe do chão
const negro = (s, k = 0.42) => { const c = cascaDe(NEGRO, { semente: s, lado: 1, base: k, forca: 0.3 }); return (u, v, x, y, r) => { const cor = c(u, v, x, y, r); return u * (x < 236 ? 1 : -1) > 0.66 && r > 7 ? mix(cor, ROSA[4], 0.8 * lume(x, y)) : cor; }; };
for (const [x, a, c, r, s, n, ang] of [[128, 344, 210, 15, 2061, 3, -1.62], [420, 340, 200, 21, 2062, 3, -1.5], [310, 336, 190, 8, 2063, 3, -1.44], [176, 336, 170, 7, 2064, 3, -1.7], [60, 346, 230, 24, 2065, 3, -1.55]]) pintaGalhos(fundo, galhada(x, a, ang, c, r, { semente: s, nivel: n, raizes: 6, abre: 0.6, torto: 0.22 }), negro(s));
for (const [x, y, rx, ry, s, r] of [[36, 300, 56, 34, 1, NEGRO], [150, 312, 34, 18, 2, UVA], [330, 304, 40, 24, 3, UVA], [452, 292, 50, 40, 4, NEGRO], [390, 306, 44, 26, 5, UVA]]) moita((X, Y, k) => fundo.px(X, Y, mix(tom(r, k), ROSA[3], 0.3 * lume(X, Y))), x, y, rx, ry, { n: 40, semente: 2070 + s, tufo: [5, 9], luz: [x < 236 ? 0.8 : -0.8, 0.2] });
for (let x = 0; x < W; x++) for (let y = Math.round(chao(x)); y < H; y++) { const v = y - chao(x), k = 0.56 * Math.exp(-(((x - 236) / 130) ** 2)) + 0.12; fundo.px(x, y, tom(ROSA, degrau(clamp(k - 0.024 * v - (noise2(x / 13, y / 5, 2053) > 0.34 ? 0.2 : 0) + (v < 2 ? 0.2 : 0), 0, 0.9), 14, x, y))); }
// as plantas de luz do chão: raminhos, bolinhas em hastes e samambaias
const rosa = (t, k0 = 0) => (x, y, k) => t.px(x, y, tom(ROSA, clamp(k + k0, 0, 0.999)));
for (const [x, a, s, n] of [[98, 34, 1, 5], [274, 30, 2, 5], [318, 40, 3, 6], [372, 26, 4, 5], [206, 24, 5, 4]]) coral(rosa(fundo, 0.16), x, chao(x) + 3, a, { semente: 2080 + s, n, abre: 0.8, grosso: 1.1 });
for (let i = 0; i < 22; i++) { const x = 70 + 340 * rand(i, 2081), h = 10 + 22 * rand(i, 2082), d = 4 * (rand(i, 2083) - 0.5); for (let v = 0; v < h; v++) fundo.px(x + (d * v * v) / (h * h), chao(x) - v, ROSA[3]); for (let v = -2; v <= 2; v++) for (let u = -1; u <= 1; u++) if (Math.abs(u) + Math.abs(v) < 3) fundo.px(x + d + u, chao(x) - h + v, ROSA[v < 0 ? 6 : 5]); }
mato(fundo, 40, 440, chao, 16, (k, x) => tom(ROSA, 0.24 + 0.4 * Math.exp(-(((x - 236) / 130) ** 2)) + 0.2 * k), { semente: 2084, falha: 0.6 });
// cipós que ligam uma árvore à outra
for (const [a, b, c, d, f] of [[30, 0, 150, 0, 52], [96, 0, 170, 20, 36], [186, 0, 300, 0, 40], [214, 0, 330, 10, 66], [300, 0, 400, 0, 34], [360, 0, 470, 0, 60]]) for (const o of [0, 1]) cabo(fundo, a, b + o, c, d + o, NEGRO[o ? 1 : 3], f);
for (const [x, c] of [[44, 74], [150, 96], [178, 60], [298, 120], [334, 82], [408, 64]]) for (let v = 0; v < c; v++) { const X = x + 3 * Math.sin(v / 17 + x); fundo.px(X, v, NEGRO[2]); fundo.px(X + 1, v, NEGRO[0]); if (v % 11 === 7) for (const s of [-1, 1]) folha((p, q, k) => fundo.px(p, q, tom(NEGRO, k)), X, v, Math.PI / 2 + s * 0.8, 6, 3, 0.6); }

// ------------------------------------------------------------ 3. o que é sólido: pedras e galhos com musgo aceso por cima
const blocos = new Tela(W, H), viva = massa(solido, { semente: 2091, lado: 1.6, desce: 5, come: 2 }), dentro = (x, y) => viva.acima(x, y) > 0;
rochas(blocos, [0, 100, 270, H], dentro, { semente: 2092, pedra: PEDRA, tam: [17, 12], base: 0.5, luz: (x, y) => 0.24 * smooth(9, 0, viva.acima(x, y)) - 0.18 * smooth(8, 1, viva.abaixo(x, y)) });
const galho = (x0, x1, y0, y1, s) => { for (let x = x0; x < x1; x++) { const b = y1 - 1 + 3 * noise(x / 15, s) + 2 * noise(x / 5, s + 1); for (let y = y0; y < b; y++) { const v = (y - y0) / (b - y0), veio = Math.abs(noise2(x / 22, (y + 3 * noise(x / 13, s + 2)) / 2.4, s + 3)); blocos.px(x, y, tom(PEDRA, clamp(0.66 - 0.6 * v - (veio < 0.13 ? 0.16 : 0) + 0.06 * noise2(x / 3, y / 2, s + 4), 0, 0.999))); } } };
galho(372, 420, 108, 132, 2095); galho(432, W, 36, 60, 2096);
// de onde saem os galhos: o tronco grande da direita, e a ponta que continua, fina
pintaGalhos(fundo, galhada(376, 122, 3.3, 46, 6, { semente: 2097, nivel: 2, torto: 0.6 }), negro(2097)); pintaGalhos(fundo, galhada(436, 50, 3.4, 50, 6, { semente: 2098, nivel: 2, torto: 0.6 }), negro(2098));
const plantas = new Tela(W, H), POSTES = [];
for (const [x0, x1, y] of [[180, 264, 312], [48, 96, 228], [204, 240, 156], [372, 420, 108], [432, 480, 36], [0, 36, 120]]) {
  musgo(blocos, x0, x1, y, ROSA, { semente: 2100 + x0, grosso: 3, sobe: 0, fios: 0.16, luz: () => 0.06 });
  mato(plantas, x0 + 1, x1 - 1, () => y - 1, 9, (k) => tom(ROSA, 0.4 + 0.5 * k), { semente: 2110 + x0, falha: 0.6 });
  POSTES.push([(x0 + x1) / 2, y - 4, (x1 - x0) * 0.62]);
}
coral(rosa(plantas, 0.2), 57, 228, 24, { semente: 2121, n: 5, abre: 0.7, grosso: 1.1 }); coral(rosa(plantas, 0.2), 252, 312, 28, { semente: 2122, n: 5, abre: 0.7, grosso: 1.1 }); coral(rosa(plantas, 0.2), 411, 108, 20, { semente: 2123, n: 4, abre: 0.7, grosso: 1.1 });
ramo(rosa(plantas, 0.1), 188, 311, -1.9, 26, { semente: 2124, folhas: 7, tam: [5, 8], t: 0.5, queda: 0.3, haste: 0.4 }); ramo(rosa(plantas, 0.1), 470, 35, -1.8, 22, { semente: 2125, folhas: 6, tam: [5, 7], t: 0.5, queda: 0.3, haste: 0.4 });
// o oco da árvore da esquerda, de onde vem uma luz que não é da mata
const oco = vao(-2, 96, 40, 34, 120);
for (let y = 40; y < 122; y++) for (let x = 0; x < 62; x++) { const fora = Math.hypot((x + 2) / 58, (y - 98) / 56); if (fora < 1 && y < 121) fundo.px(x, y, tom(NEGRO, clamp(0.7 - 0.3 * fora + 0.2 * noise2(x / 3, y / 18, 2126), 0, 0.999))); if (oco(x, y)) fundo.px(x, y, mix(hex("#1a0a10"), hex("#ff9a3c"), degrau(0.62 * smooth(40, -6, x) * smooth(58, 120, y), 7, x, y))); }
for (const t of [blocos, fundo]) { iluminar(t, 0, 104, 74, hex("#ff9a3c"), 0.5, { base: 0.14 }); for (const [x, y, r] of POSTES) iluminar(t, x, y, r * 1.5, ROSA[4], 0.32, { base: 0.1 }); }

// ------------------------------------------------------------ 4. a moldura: samambaias e pedras negras bem na frente
const moldura = new Tela(W, H), pinta = (x, y, k) => moldura.px(x, y, tom(NEGRO, clamp(k * 0.7, 0, 0.7)));
for (const [x, y, s, n, c] of [[-6, H + 6, 1, 13, 66], [W + 8, H + 6, -1, 13, 70]]) for (let i = 0; i < n; i++) lamina(pinta, x, y - 4 * i * 0.4, -Math.PI / 2 + s * (0.1 + 1.25 * (i / n)), c * (0.7 + 0.4 * rand(i, 2131, n)), 8, s * 0.9, 0.3);
moita(pinta, W + 4, 236, 20, 44, { n: 34, semente: 2132, tufo: [5, 8] }); moita(pinta, -8, 20, 34, 26, { n: 34, semente: 2133, tufo: [6, 10] }); moita(pinta, 470, 0, 40, 12, { n: 30, semente: 2134, tufo: [5, 9] });
const neblina = new Tela(W, 90).cada((x, y) => { const f = degrau(clamp(0.5 * smooth(0, 60, y) + 0.4 * noise2(((x / W) * TAU + 9) * 1.7, y / 22, 2135) * smooth(4, 30, y) - 0.16), 6, x, y); return f > 0 ? rgba(ROSA[4], 0.26 * f) : 0; });

salvarCena("3-5/1", "Mata Carmesim", { ceu, fundo, blocos, plantas, moldura, neblina }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "particulas", n: 26, semente: 161, area: [60, 30, 360, 240], vx: 3, vy: 2, balanco: [12, 6], tamanho: [1, 2], cores: ["9ab2d0", "728ab0"], pisca: 5, forca: 0.7 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "e8587c", forca: 0.4, treme: 0.08, em: [[236, 330, 96], [120, 318, 50], [340, 320, 50]] },
    { tipo: "luzes", cor: "ff9a3c", forca: 0.5, treme: 0.24, em: [[4, 104, 40]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "plantas" },
    { tipo: "luzes", cor: "fb8290", forca: 0.32, treme: 0.1, em: POSTES },
  ],
  frente: [
    { tipo: "imagem", arquivo: "neblina", y: 270, corre: 5 },
    { tipo: "imagem", arquivo: "moldura" },
    { tipo: "particulas", n: 40, semente: 162, area: [20, 60, 440, 290], vx: 2, vy: -7, balanco: [10, 6], tamanho: [1, 2], cores: ["fb8290", "ffb4a6", "e8587c"], pisca: 3, halo: 6, forca: 0.9 },
  ],
});

// ============================================================ o segundo andar: a copa carmesim
{
  const P = pisos("3-5/2"), antes = POSTES.length, lua = [214, 112]; for (const t of [fundo, blocos, plantas, moldura]) t.cada(() => 0);
  const alem = (x, y) => Math.exp(-(((x - lua[0]) / 150) ** 2) - ((y - lua[1]) / 130) ** 2);
  ceu.cada((x, y) => tom(AZUL, degrau(clamp(0.1 + 0.72 * alem(x, y) + 0.07 * fbm(x / 60, y / 80, 2201), 0, 0.999), 20, x, y))); disco(ceu, lua[0], lua[1], 50, rampa("#c0506c", "#e8788a", "#ffb0a4", "#ffe2cc"), { semente: 2202, halo: 2.2, forca: 0.42, manchas: 0.2 });
  for (const [x, y, a, c, r, s, n] of [[60, 380, -1.4, 130, 13, 1, 5], [430, 390, -1.8, 130, 13, 2, 5], [250, 400, -1.5, 90, 9, 3, 4]]) pintaGalhos(ceu, galhada(x, y, a, c, r, { semente: 2210 + s, nivel: n, abre: 0.6 }), (u, v, X, Y) => tom(AZUL, clamp(0.26 + 0.44 * alem(X, Y) - 0.06 * u, 0, 0.999)));
  // os troncos de perto, de onde saem os galhos em que se pisa
  for (const [x, y, a, c, r, s, n] of [[-14, 400, -1.42, 250, 26, 1, 4], [486, 410, -1.74, 260, 28, 2, 4], [244, 420, -1.6, 110, 14, 3, 2]]) pintaGalhos(fundo, galhada(x, y, a, c, r, { semente: 2220 + s, nivel: n, abre: 0.5, torto: 0.2 }), negro(2220 + s, 0.36));
  P.forEach((p, i) => { const m = (p.x0 + p.x1) / 2, s = m < 240 ? 1 : -1; pintaGalhos(fundo, galhada(m - s * 4, p.y + 12, s > 0 ? Math.PI - 0.2 : 0.2, 60 + 14 * rand(i, 2231), 7, { semente: 2232 + i, nivel: 2, torto: 0.5 }), negro(2232 + i, 0.36)); galho(p.x0, p.x1, p.y, p.base, 2240 + i); });
  // a folhagem: tufos escuros atrás, vermelhos na frente, mais claros do lado da lua
  const folhas = (t, r, k) => (x, y, c) => t.px(x, y, tom(r, clamp(k + 0.5 * c + 0.3 * alem(x, y), 0, 0.999)));
  for (const [x, y, rx, ry, s, r, k] of [[60, 10, 90, 44, 1, UVA, 0], [250, -8, 90, 30, 2, UVA, 0], [420, 14, 90, 60, 3, UVA, 0], [20, 130, 46, 40, 4, UVA, 0], [462, 236, 40, 50, 5, UVA, 0], [20, 250, 44, 50, 6, UVA, -0.05], [40, 22, 66, 26, 7, ROSA, 0.02], [446, 20, 60, 32, 8, ROSA, 0], [470, 110, 26, 30, 9, ROSA, 0], [6, 206, 26, 26, 10, ROSA, 0], [230, 352, 90, 26, 11, UVA, -0.05], [90, 350, 60, 22, 12, ROSA, -0.02], [400, 354, 70, 20, 13, ROSA, -0.04]]) moita(folhas(fundo, r, k), x, y, rx, ry, { n: Math.round((rx * ry) / 34), semente: 2250 + s, tufo: [5, 10] });
  P.forEach((p, i) => { musgo(blocos, p.x0, p.x1, p.y, ROSA, { semente: 2270 + i, grosso: 3, sobe: 0, fios: 0.16, luz: () => 0.06 }); mato(plantas, p.x0 + 1, p.x1 - 1, () => p.y - 1, 9, (k) => tom(ROSA, 0.4 + 0.5 * k), { semente: 2280 + i, falha: 0.6 }); POSTES.push([(p.x0 + p.x1) / 2, p.y - 4, (p.x1 - p.x0) * 0.7]); });
  coral(rosa(plantas, 0.2), P[0].x0 + 9, P[0].y, 22, { semente: 2291, n: 5, abre: 0.7, grosso: 1.1 }); coral(rosa(plantas, 0.2), P[3].x1 - 9, P[3].y, 24, { semente: 2292, n: 5, abre: 0.7, grosso: 1.1 }); coral(rosa(plantas, 0.2), P[5].x0 + 8, P[5].y, 20, { semente: 2293, n: 4, abre: 0.7, grosso: 1.1 });
  const NOVOS = POSTES.slice(antes); for (const t of [blocos, fundo]) for (const [x, y, r] of NOVOS) iluminar(t, x, y, r * 1.6, ROSA[4], 0.32, { base: 0.1 });
  moita(pinta, W + 6, 330, 40, 44, { n: 50, semente: 2295, tufo: [5, 9] }); moita(pinta, -8, 340, 40, 40, { n: 46, semente: 2296, tufo: [6, 10] }); moita(pinta, 330, -4, 60, 14, { n: 40, semente: 2297, tufo: [5, 9] });
  salvarCena("3-5/2", "Mata Carmesim", { ceu, fundo, blocos, plantas, moldura }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "particulas", n: 24, semente: 163, area: [60, 0, 360, 330], vx: 3, vy: 2, balanco: [12, 6], tamanho: [1, 2], cores: ["9ab2d0", "ffb4a6"], pisca: 5, forca: 0.7 },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "imagem", arquivo: "plantas" }, { tipo: "luzes", cor: "fb8290", forca: 0.32, treme: 0.1, em: NOVOS },
    ],
    frente: [{ tipo: "imagem", arquivo: "moldura" }, { tipo: "particulas", n: 34, semente: 164, area: [0, -10, 500, 380], vx: -10, vy: 13, balanco: [18, 6], tamanho: [1, 3], cores: ["e8587c", "c03a6c", "fb8290"], pisca: 0 }],
  });
}
