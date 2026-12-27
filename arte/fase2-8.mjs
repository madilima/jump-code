// Pinta o cenário da fase 2-8: a colina dos corvos ao pôr do sol, com ninhos enormes nos galhos de três árvores secas.
//   node arte/fase2-8.mjs            grava as camadas em src/main/resources/cenario/2-8
//   node arte/fase2-8.mjs previa.png grava também uma prévia

import {
  clamp, degrau, desenho, fbm, folhaDeQuadros, H, hex, iluminar, lerp, mix, noise, noise2, nuvem, pisos, poligono, rampa, rand, salvarCena, smooth,
  Tela, tom, W,
} from "./pincel.mjs";
import { cascaDe, fileira, galhada, mato, ninho, pintaGalhos, poda } from "./mata.mjs";
import { ceuEmFaixas, disco } from "./pecas.mjs";

const CEU = rampa("#8a3a12", "#a94a14", "#c65d17", "#dd741c", "#ee8b24", "#f8a432", "#fdbd48", "#ffd467", "#ffe794");
const CASCA = rampa("#070508", "#100a0c", "#1b1111", "#2a1915", "#40251b", "#5f3922", "#8a572d", "#c08440");
const GRAVETO = rampa("#0f0808", "#1f110e", "#341d14", "#50301c", "#744726", "#9c6632", "#c88f48", "#f0c274");
const CORVO = rampa("#07060d", "#131020", "#241f38", "#3d3858", "#6a6488");

const SOL = [330, 244];

// ------------------------------------------------------------ 1. o sol baixo, as árvores na poeira e a colina
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - SOL[0], y + 0.5 - SOL[1]);
  if (d < 55) return hex(d > 53 ? "#ffe45e" : noise2(x / 34, y / 2.6, 1001) > 0.42 && y > SOL[1] - 30 ? "#ffd95a" : "#fff2a2");
  return tom(CEU, degrau(clamp(0.2 + 0.36 * smooth(0, 300, y) + 0.42 * Math.exp(-(d - 55) / 74) + 0.12 * fbm(x / 52, y / 20, 1002), 0, 0.999), 20, x, y));
});
const colina = (x) => 330 - 26 * Math.exp(-(((x - 322) / 90) ** 2)) + 5 * noise(x / 34, 1003);
const mata = new Tela(W, H), poeira = (k) => (u, v, x, y) => mix(tom(CEU, degrau(clamp(0.52 - k + 0.3 * Math.exp(-Math.hypot(x - SOL[0], y - SOL[1]) / 130) - 0.03 * u, 0, 0.999), 18, x, y)), hex("#5a2410"), k * 0.7);
fileira(mata, poeira(0.12), { semente: 81, n: 13, base: 330, raio: [4, 8], comp: [90, 140], nivel: 4, pula: (x) => Math.abs(x - SOL[0]) < 48 });
fileira(mata, poeira(0.34), { semente: 82, n: 6, base: 340, raio: [8, 12], comp: [90, 130], nivel: 5, pula: (x) => Math.abs(x - SOL[0]) < 74 });
for (let x = 0; x < W; x++) for (let y = Math.round(colina(x)); y < H; y++) mata.px(x, y, mix(hex("#4a1d10"), hex("#1c0c0c"), degrau(smooth(colina(x), 356, y), 7, x, y)));
mato(mata, 0, W, (x) => colina(x) + 1, 10, () => hex("#4a1d10"), { semente: 1004, falha: 0.35 });
// a cerca torta e o espantalho, na frente do sol
const VULTO = hex("#2a100e");
for (let i = 0; i < 9; i++) { const x = 236 + i * 24, torto = 3 * (rand(i, 1005) - 0.5); for (let v = 0; v < 15; v++) for (let u = 0; u < 3; u++) mata.px(x + u + torto * (v / 15), colina(x) + 2 - v, VULTO); if (i < 8 && i !== 5) for (let u = 0; u < 24; u++) for (const q of [6, 11]) mata.px(x + u, lerp(colina(x), colina(x + 24), u / 24) + 2 - q + 1.5 * Math.sin(i * 2 + q), VULTO); }
const ex = 334, ey = colina(334);
for (let v = 0; v < 50; v++) for (let u = 0; u < 3; u++) mata.px(ex + u, ey - v, VULTO);
for (let u = -21; u <= 23; u++) for (let v = 0; v < 3; v++) mata.px(ex + u, ey - 37 + v + 0.06 * u, VULTO);
poligono(mata, [[ex - 17, ey - 38], [ex + 20, ey - 37], [ex + 19, ey - 28], [ex + 9, ey - 30], [ex + 11, ey - 12], [ex + 5, ey - 16], [ex + 1, ey - 10], [ex - 4, ey - 15], [ex - 9, ey - 9], [ex - 6, ey - 30], [ex - 15, ey - 26]], VULTO);
for (let v = -6; v <= 6; v++) for (let u = -5; u <= 5; u++) if (Math.hypot(u / 5, v / 6) < 1) mata.px(ex + 1 + u, ey - 45 + v, VULTO);
poligono(mata, [[ex - 11, ey - 48], [ex + 13, ey - 51], [ex + 13, ey - 49], [ex - 11, ey - 46]], VULTO); poligono(mata, [[ex - 5, ey - 49], [ex - 1, ey - 63], [ex + 7, ey - 51]], VULTO);
for (const [u, v] of [[-2, -46], [3, -46]]) mata.px(ex + 1 + u, ey + v, hex("#fff2a2"));

// ------------------------------------------------------------ 2. as três árvores que seguram os ninhos
const fundo = new Tela(W, H);
/** Um tronco que passa pelos pontos [x, y, raio], com pequenas voltas. */
const tronco = (pontos, s) => pontos.slice(1).flatMap(([x1, y1, r1], i) => {
  const [x0, y0, r0] = pontos[i], n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9)), p = (k) => [lerp(x0, x1, k) + (k > 0 && k < 1 ? 3 * noise(k * n * 0.6 + i * 7, s) : 0), lerp(y0, y1, k), lerp(r0, r1, k)];
  return Array.from({ length: n }, (_, j) => [...p(j / n), ...p((j + 1) / n)]);
});
const galho = (x, y, a, c, r, s, nivel = 3) => galhada(x, y, a, c, r, { semente: s, nivel, torto: 0.55 });
const arvore = (trechos, s, lado) => pintaGalhos(fundo, trechos, cascaDe(CASCA, { semente: s, lado, base: 0.2, forca: 0.3 }));
arvore([...tronco([[34, 384, 27], [44, 300, 20], [58, 220, 16], [76, 128, 11]], 1011), ...galho(50, 250, -2.5, 60, 9, 1012, 4), ...galho(62, 200, -0.7, 54, 7, 1013), ...galho(78, 124, -2.2, 56, 7, 1014, 4), ...galho(80, 124, -0.8, 50, 6, 1015, 4), ...galho(66, 170, -2.7, 44, 6, 1016)], 1017, 1);
arvore([...tronco([[236, 392, 29], [240, 320, 20], [250, 250, 16], [238, 180, 13], [222, 66, 8]], 1021), ...galho(248, 262, -0.4, 34, 7, 1022, 2), ...galho(246, 236, -2.6, 52, 7, 1023), ...galho(236, 150, -2.6, 58, 7, 1024, 4), ...galho(232, 128, -0.5, 46, 6, 1025, 3), ...galho(212, 62, -2.6, 40, 5, 1026), ...galho(236, 62, -0.7, 36, 5, 1027)], 1028, 1);
arvore(poda([...tronco([[462, 392, 30], [452, 320, 22], [430, 262, 17], [436, 200, 14], [420, 120, 11], [396, 60, 8]], 1031), ...galho(436, 210, -0.5, 46, 9, 1032, 3), ...galho(424, 136, -2.7, 52, 7, 1033, 4), ...galho(428, 160, -0.6, 58, 8, 1034, 3), ...galho(440, 290, -2.8, 40, 7, 1035, 3), ...galho(384, 56, -2.4, 44, 5, 1036, 3), ...galho(410, 56, -0.8, 52, 6, 1037, 4)], () => 1), 1038, -1);
// forquilhas que seguram cada ninho por baixo
for (const [x, y, l, s] of [[78, 132, 26, 1], [240, 324, 32, 2], [240, 192, 20, 3], [222, 72, 24, 4], [414, 264, 26, 5], [396, 60, 32, 6]])
  for (const d of [-1, 1]) arvore(tronco([[x + d * 3, y + 34, 6], [x + d * l * 0.7, y + 10, 4], [x + d * l, y - 6, 2]], 1040 + s), 1041 + s, d);

// ------------------------------------------------------------ 3. o que é sólido: os ninhos, e o galho partido que leva à direita
const blocos = new Tela(W, H);
for (const [caixa, s] of [[[204, 300, 276, 324], 1], [[384, 240, 444, 264], 2], [[216, 168, 264, 192], 3], [[48, 108, 108, 132], 4], [[192, 48, 252, 72], 5], [[360, 36, 432, 60], 6], [[444, 144, W, 168], 7]]) ninho(blocos, caixa, GRAVETO, 1050 + s);
// penas presas entre os gravetos, e um ou outro brilho do que os corvos roubaram
for (const [x, y, d] of [[212, 318, -1], [268, 316, 1], [392, 258, -1], [438, 256, 1], [258, 186, 1], [54, 126, -1], [102, 122, 1], [198, 66, -1], [368, 54, -1], [426, 52, 1], [450, 162, -1]]) for (let k = 0; k < 9; k++) for (let g = 0; g < (k > 2 && k < 7 ? 3 : 1); g++) blocos.px(x + d * k * 0.9, y + k * 0.8 + g - 1, tom(CORVO, 0.5 - 0.2 * g + (k === 0 ? 0.3 : 0)));
for (const [x, y] of [[236, 310], [404, 250], [84, 118], [236, 58], [388, 46], [468, 152]]) for (const [u, v, c] of [[0, 0, "#fff6c8"], [1, 0, "#f7c04a"], [0, 1, "#f7c04a"], [1, 1, "#a8641e"]]) blocos.px(x + u, y + v, hex(c));
for (const t of [fundo, blocos]) iluminar(t, SOL[0], SOL[1], 260, hex("#ff9a2e"), t === blocos ? 0.6 : 0.5, { base: 0.12 });

// ------------------------------------------------------------ 4. os corvos: uns voam, outros só olham
const corvo = folhaDeQuadros(6, 6, [0, 0, 25, 19], (i) => {
  const t = new Tela(25, 19), a = [-7, -3, 2, 6, 3, -3][i];
  for (let u = 0; u < 10; u++) for (const s of [-1, 1]) { const y = 9 + (a * u) / 10 + (u > 5 ? (a > 0 ? -1 : 1) * (u - 5) * 0.5 : 0); for (let g = 0; g < 4 - u * 0.28; g++) t.px(12 + s * (2 + u), y + g - 1, tom(CORVO, 0.34 - 0.08 * g + (g < 1 ? 0.2 : 0))); }
  for (let u = -6; u <= 6; u++) for (let v = -2; v <= 2; v++) if (Math.hypot(u / 6.4, v / 2.5) < 1) t.px(12 + u, 10 + v, tom(CORVO, v < -1 ? 0.45 : 0.16));
  for (const [u, v] of [[-6, 0], [-7, 0], [-7, 1], [-8, 1]]) t.px(12 + u, 10 + v, CORVO[1]);
  for (const [u, v] of [[6, -1], [7, -1], [8, 0], [7, 0]]) t.px(12 + u, 10 + v, u > 6 ? hex("#d08a2c") : CORVO[2]);
  return t;
});
const POSE = ["....kkk.....", "...kbkkk....", "..ookkkkk...", "....kkmkkk..", "....kkmmkkk.", ".....kkmmkkk", "......kkkkkk", ".......p.pkk", "......pp.p.k"], VIRA = ["....kkk.....", "...kkbkk....", "...kkkkoo...", "....kkmkkk..", "....kkmmkkk.", ".....kkmmkkk", "......kkkkkk", ".......p.pkk", "......pp.p.k"];
const cores = { k: CORVO[1], m: CORVO[3], b: hex("#ffe794"), o: hex("#d08a2c"), p: hex("#6a3a1c") };
const pousado = folhaDeQuadros(8, 8, [0, 0, 12, 10], (i) => { const t = new Tela(12, 10); desenho(t, i === 5 || i === 6 ? VIRA : POSE, cores, 0, i === 3 ? 0 : 1); return t; });
const frente = new Tela(W, H);
mato(frente, 0, W, () => H + 2, 28, () => hex("#0c0608"), { semente: 1061, falha: 0.2, tufo: 21 });

salvarCena("2-8/1", "Colina dos Corvos", { ceu, mata, fundo, blocos, corvo, pousado, frente }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "luzes", cor: "ffb03a", forca: 0.4, treme: 0.03, em: [[...SOL, 150]] },
    { tipo: "quadros", arquivo: "corvo", quadros: 6, colunas: 6, porSegundo: 8, em: [[-30, 150, 0], [-52, 164, 0.4], [-44, 134, 0.9], [-74, 146, 1.3]], voo: { x: 560, y: -70, dura: 11, pausa: 7, balanco: 8 } },
    { tipo: "imagem", arquivo: "mata" },
    { tipo: "quadros", arquivo: "pousado", quadros: 8, colunas: 8, porSegundo: 1.6, em: [[312, Math.round(ey) - 48, 0], [350, Math.round(ey) - 45, 2.2]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
  ],
  frente: [
    { tipo: "quadros", arquivo: "corvo", quadros: 6, colunas: 6, porSegundo: 9, em: [[-30, 250, 5], [-60, 236, 5.5]], voo: { x: 560, y: -190, dura: 7, pausa: 14, balanco: 10 } },
    { tipo: "particulas", n: 26, semente: 81, area: [0, 0, 480, 360], vx: 13, vy: 9, balanco: [10, 5], tamanho: [1, 2], cores: ["f8a432", "c65d17", "ffe794"] },
    { tipo: "imagem", arquivo: "frente" },
  ],
});

// ============================================================ o segundo andar: os ninhos mais altos
{
  const P = pisos("2-8/2"), [alto, direita, meio, esquerda, baixo] = P, f = new Tela(W, H), b = new Tela(W, H), frente2 = new Tela(W, H), sol = [196, 168, 104];
  const brasa = ceuEmFaixas(new Tela(W, H), CEU, { y1: 460, semente: 2201, ruido: 0.08, clarao: [sol[0], sol[1], 170, 0.6] }); disco(brasa, sol[0], sol[1], sol[2], CEU.slice(5), { semente: 2202, halo: 1.6, forca: 0.5, manchas: 0.1 });
  for (const [cx, y, l, a, s] of [[90, 210, 240, 16, 2203], [330, 178, 260, 14, 2204], [220, 250, 300, 18, 2205], [420, 96, 180, 12, 2206]]) nuvem((X, Y, k, q) => { if (q > 0.1) brasa.px(X, Y, mix(brasa.ler(X, Y) || CEU[5], tom(CEU, 0.18 + 0.4 * k), 0.6)); }, cx, y, l, a, { n: 15, semente: s });
  const vapor = (k) => (u, v, x, y) => mix(tom(CEU, k), CEU[7], degrau(0.3 * Math.exp(-Math.hypot(x - sol[0], y - sol[1]) / 120), 7, x, y));
  fileira(f, vapor(0.24), { semente: 2211, n: 9, base: 410, raio: [6, 12], comp: [80, 120], nivel: 5 });
  const velha = (g, s, lado) => pintaGalhos(f, g, cascaDe(CASCA, { semente: s, lado, base: 0.2, forca: 0.3 }));
  velha(galhada(402, 400, -1.62, 120, 27, { semente: 2221, nivel: 6, torto: 0.45 }), 2222, -1); velha(galhada(60, 420, -1.4, 110, 20, { semente: 2223, nivel: 6, torto: 0.5 }), 2224, 1);
  // um galho grosso até embaixo de cada ninho
  for (const [pts, s] of [[[[392, 250, 13], [368, 140, 10], [348, 70, 7]], 2231], [[[402, 220, 13], [428, 150, 9], [438, 110, 6]], 2232], [[[394, 290, 12], [350, 236, 9], [302, 208, 7]], 2233], [[[62, 360, 12], [84, 310, 9], [112, 280, 7]], 2234], [[[396, 350, 12], [330, 340, 9], [262, 316, 7]], 2235]]) velha(pts.slice(1).map(([x1, y1, r1], i) => [...pts[i], x1, y1, r1]), s, -1);
  P.forEach((p, i) => { ninho(b, [p.x0, p.y, p.x1, p.base], GRAVETO, 2241 + i); });
  for (const [x, y, n] of [[p1(alto), alto.y, 2], [p1(meio), meio.y, 3], [p1(esquerda), esquerda.y, 2]]) for (let i = 0; i < n; i++) for (let v = -5; v <= 4; v++) for (let u = -4; u <= 4; u++) if ((u / 4) ** 2 + (v / (v < 0 ? 5.4 : 4)) ** 2 < 1) f.px(x + i * 8 + u, y - 3 + v, tom(CEU, clamp(0.9 - 0.06 * (u + 4) - 0.03 * (v + 5))));
  function p1(p) { return (p.x0 + p.x1) / 2 - 8; }
  for (const [x, y, e] of [[direita.x0 + 40, direita.y, true], [baixo.x0 + 6, baixo.y, false], [120, 252, false]]) desenho(f, ["..kk.......", ".kkkk......", "gkokkk.....", "..kkkkkk...", "..kkkkkkkk.", "...kkkkkkkk", "....kkk..kk", "....g.g...."], { k: CORVO[1], o: CEU[7], g: CORVO[3] }, x, y - 8, e);
  for (const [x, a, c, s] of [[-14, 0.2, 80, 2251], [496, 2.9, 70, 2252]]) pintaGalhos(frente2, galhada(x, x < 0 ? 26 : 330, a, c, 9, { semente: s, nivel: 5 }), () => CASCA[0]);
  salvarCena("2-8/2", "Colina dos Corvos", { ceu: brasa, fundo: f, blocos: b, corvo, frente: frente2 }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "corvo", quadros: 6, colunas: 6, porSegundo: 8, em: [[-30, 210, 3], [-52, 224, 3.4], [-44, 194, 3.9], [-74, 206, 4.3], [-90, 230, 4.9]], voo: { x: 580, y: -120, dura: 12, pausa: 6, balanco: 10 } },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" },
      { tipo: "particulas", n: 16, semente: 158, area: [0, 0, 480, 360], vx: 12, vy: 14, balanco: [18, 6], tamanho: [1, 2], cores: ["341d14", "ee8b24", "744726"] },
    ],
    frente: [{ tipo: "imagem", arquivo: "frente" }],
  });
}
