// Pinta o cenário da fase 5-2: os telhados em volta do fliperama, com uma carpa de luz que nada por cima da cidade.
//   node arte/fase5-2.mjs            grava as camadas em src/main/resources/cenario/5-2
//   node arte/fase5-2.mjs previa.png grava também uma prévia

import { cabo, clamp, degrau, folhaDeQuadros, H, hex, mix, noise2, pisos, rampa, rgba, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { ceuEmFaixas, disco, estrelado } from "./pecas.mjs";
import { soltas } from "./gelo.mjs";
import { AMBAR, carro, chapa, CIANO, glifo, horizonte, letreiro, LIMA, luminoso, MAGENTA, METAL, predio } from "./neon.mjs";

const CEU = rampa("#040818", "#08122e", "#0d2046", "#13355e", "#1c5074", "#2f7086", "#62989a", "#a8ccb4"), PAREDE = rampa("#050a18", "#0a142a", "#132340", "#1f365a", "#305078", "#4a7298", "#7ca4c0");

/** Coisas de telhado: caixa de ar, prato de antena e caixa d'água. */
const ar = (t, x, y, s) => { for (let v = 0; v < 15; v++) for (let u = 0; u < 22; u++) t.px(x + u, y - 15 + v, tom(METAL, clamp((u < 1 || v < 2 ? 0.8 : 0.5) - 0.012 * u, 0, 0.999))); for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const d = Math.hypot(u, v), a = Math.atan2(v, u) + s; if (d < 5.6) t.px(x + 8 + u, y - 7 + v, d > 4.6 ? METAL[5] : Math.floor((a / TAU) * 6 + 12) % 2 ? METAL[1] : METAL[3]); } for (let v = 3; v < 13; v += 2) for (let u = 16; u < 20; u++) t.px(x + u, y - 15 + v, METAL[1]); };
const prato = (t, x, y, l = 1) => { for (let v = 0; v < 13; v++) t.px(x, y - v, METAL[4]); for (let a = -1.3; a < 1.3; a += 0.04) for (let r = 0; r < 3; r++) t.px(x + l * (4 - (11 - r) * Math.cos(a) * 0.6), y - 18 + (11 - r) * Math.sin(a), tom(METAL, 0.9 - 0.2 * r)); cabo(t, x, y - 18, x + l * 11, y - 22, METAL[6]); t.px(x + l * 11, y - 22, hex("#ff4a5c")); };
const caixa = (t, x, y) => { for (const u of [-13, -1, 11]) for (let v = 0; v < 18; v++) for (let w = 0; w < 2; w++) t.px(x + u + w, y - 18 + v, PAREDE[4]); for (let v = 0; v < 30; v++) for (let u = -16; u < 16; u++) t.px(x + u, y - 48 + v, tom(PAREDE, clamp(0.8 - 0.017 * (u + 16) - (u % 5 === 0 ? 0.12 : 0) - (v === 6 || v === 22 ? 0.24 : 0), 0, 0.999))); for (let v = 0; v < 10; v++) for (let u = -17 + v * 1.7; u < 17 - v * 1.7; u++) t.px(x + u, y - 49 - v, tom(PAREDE, 0.76 - 0.016 * u)); };

// ------------------------------------------------------------ 1. a cidade vista de cima
const ceu = ceuEmFaixas(new Tela(W, H), CEU, { y1: 330, semente: 50301, ruido: 0.06, clarao: [250, 300, 210, 0.3] }); estrelado(ceu, 70, ["#ffffff", "#a8faf6"], { semente: 50302, y1: 130 });
horizonte(ceu, H, { semente: 50311, alto: [90, 250], larg: [14, 30], some: [CEU[5], 0.62], acesas: 0.22 }); horizonte(ceu, H, { semente: 50312, alto: [60, 190], larg: [22, 44], some: [CEU[3], 0.34], acesas: 0.3, janela: [3, 3], passo: [6, 8] });

// ------------------------------------------------------------ 2. atrás: a fachada do fliperama e os letreiros
const fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso(), placa = (x, y, l, a, cor, s, o) => L.poe(cor, letreiro(fundo, x, y, l, a, cor, s, o));
predio(fundo, [0, 112, 74, H], { r: PAREDE, semente: 50321, claro: 0.4, janela: [8, 9], passo: [16, 20], acesas: 0.3 }); for (let x = 0; x < 78; x++) for (let v = 0; v < 6; v++) fundo.px(x, 108 + v, tom(PAREDE, 0.94 - 0.12 * v));
for (let y = 186; y < 240; y++) for (let x = 0; x < 46; x++) fundo.px(x, y, x > 43 || y < 189 ? MAGENTA[x > 44 || y < 187 ? 5 : 3] : mix(hex("#12041c"), hex("#ff4cb0"), degrau(clamp(0.7 * smooth(44, 0, x) + 0.2 * noise2(x / 5, y / 5, 50322)), 7, x, y))); L.poe(MAGENTA, [18, 214, 54]);
placa(0, 158, 72, 24, MAGENTA, 50331, { e: 2 }); { const I = ["..#.....#..", "...#...#...", "#...###...#", ".#.#####.#.", "..###.###..", "#####.#####", "..###.###..", ".#.##.##.#.", "#...###...#"]; for (const [x, y, c] of [[20, 126, CIANO], [48, 130, LIMA]]) I.forEach((l, v) => [...l].forEach((p, u) => { if (p === "#") for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (c === CIANO || (a === 0 && b === 0)) fundo.px(x + u * (c === CIANO ? 2 : 1) + a, y + v * (c === CIANO ? 2 : 1) + b, c[5]); })); L.poe(CIANO, [31, 134, 26]); } // o invasor
for (const [x0, x1, y0, s] of [[128, 176, 232, 1], [182, 236, 214, 2]]) predio(ceu, [x0, y0, x1, H], { r: PAREDE, semente: 50323 + s, claro: 0.3, janela: [5, 6], passo: [10, 13], acesas: 0.3, some: [CEU[3], 0.2] });
caixa(fundo, 154, 288); ar(fundo, 196, 288, 0.4); prato(fundo, 232, 288, -1); ar(fundo, 360, 204, 1); ar(fundo, 386, 204, 2); caixa(fundo, 440, 204); prato(fundo, 470, 204, -1);
for (const x of [262, 338]) for (let y = 90; y < H; y++) for (let u = 0; u < 3; u++) fundo.px(x + u, y, tom(METAL, 0.6 - 0.16 * u)); placa(262, 96, 80, 40, AMBAR, 50332, { e: 3 }); placa(286, 214, 26, 96, LIMA, 50333, { emPe: true, e: 2 });

// ------------------------------------------------------------ 3. o que é sólido: a soleira, os dois telhados e as chapas
const telhadoDe = (t, x0, x1, y, s, cor, M) => { predio(t, [x0, y, x1, H], { r: PAREDE, semente: s, claro: 0.5, janela: [9, 11], passo: [17, 20], acesas: 0.4, luz: (x) => 0.1 * smooth(x0 + 12, x0, x) }); for (let x = x0; x < x1; x++) for (let v = 0; v < 9; v++) t.px(x, y + v, v < 3 ? cor[[6, 5, 3][v]] : tom(PAREDE, 0.94 - 0.1 * v)); M.poe(cor, [(x0 + x1) / 2, y + 2, 70]); };
telhadoDe(blocos, 120, 240, 288, 50341, CIANO, L); telhadoDe(blocos, 348, W, 204, 50342, AMBAR, L); const ehSoleira = (p) => p.x0 === 0 && p.y === 240; L.poe(MAGENTA, chapa(blocos, fundo, pisos("5-2/1").find(ehSoleira), { cor: MAGENTA, semente: 50343 }));
soltas("5-2/1").filter((p) => !ehSoleira(p)).forEach((p, i) => { const cor = [LIMA, CIANO, MAGENTA, AMBAR][i % 4]; L.poe(cor, chapa(blocos, fundo, p, { cor, semente: 50350 + i })); }); L.banha(fundo, blocos);
/** A carpa de luz: o corpo ondula em oito quadros e as linhas da imagem passam por ela. */
const carpa = folhaDeQuadros(8, 4, [0, 0, 150, 64], (i) => {
  const t = new Tela(150, 64), g = (TAU * i) / 8, eixo = (u) => 32 + 7 * Math.sin(u / 21 - g) * (0.25 + u / 130), p = (x, y, k, a = 0.62) => t.px(x, y, rgba(tom(k > 1 ? MAGENTA : CIANO, clamp(k > 1 ? k - 1 : k, 0, 0.999)), (Math.round(y) + i) % 3 ? a : a * 0.45));
  for (let u = 8; u < 112; u++) { const m = 14 * Math.sin(Math.PI * Math.min(1, (u - 6) / 112) ** 0.62) + 1; for (let v = -m; v <= m; v++) { const e = 1 - Math.abs(v) / m, mancha = noise2(u / 13, v / 8, 50361) > 0.24, escama = (Math.round(u + (Math.round(v / 3) % 2) * 3) % 6 === 0) && u > 30; p(u, eixo(u) + v, (mancha ? 1.4 : 0.44) + 0.4 * (1 - e) + (escama ? 0.2 : 0) + (e < 0.12 ? 0.3 : 0), e < 0.14 ? 0.95 : 0.62); } }
  for (let k = -13; k <= 13; k++) for (let c = 0; c < 34 - Math.abs(Math.abs(k) - 9) * 1.4; c++) p(110 + c, eixo(110 + c) + k * (0.24 + c / 32), 0.5 + 0.3 * (c / 34) + (k % 3 === 0 ? 0.24 : 0), 0.6 - 0.012 * c); // o rabo
  for (const [u0, s] of [[34, 1], [40, -1], [72, 1]]) for (let c = 0; c < 17; c++) for (let w = 0; w < 9 - c * 0.3; w++) p(u0 + w + c * 0.7, eixo(u0) + s * (12 + c * 0.8 + 1.6 * Math.sin(g + u0)), 1.5 + 0.3 * (w % 3 === 0), 0.5); // as nadadeiras
  for (const s of [-1, 1]) { t.px(17, eixo(17) + s * 5, CIANO[6]); t.px(18, eixo(17) + s * 5, CIANO[6]); for (let c = 0; c < 9; c++) p(8 - c * 0.6, eixo(8) + s * (3 + c * 0.7), 0.8, 0.8); } return t;
});
salvarCena("5-2/1", "Telhados do Fliperama", { ceu, carpa, fundo, blocos, taxi: carro(AMBAR) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "taxi", quadros: 2, porSegundo: 9, em: [[490, 176, 0]], voo: { x: -540, y: 10, dura: 16, pausa: 5, balanco: 1 } }, { tipo: "quadros", arquivo: "carpa", quadros: 8, colunas: 4, porSegundo: 7, soma: true, em: [[130, 16, 0]], voo: { x: -44, y: 10, dura: 18, pausa: 0, balanco: 5 } },
    { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas(),
  ],
  frente: [{ tipo: "particulas", soma: true, n: 34, semente: 521, area: [-10, 0, 500, 360], vx: 3, vy: -8, balanco: [9, 5], tamanho: [1, 2], cores: ["4ee8ec", "ff6cc0", "a8faf6"], pisca: 2.4, halo: 5, forca: 0.7 }],
});

// ============================================================ o segundo andar: o telão e os drones
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), sinal = (x, y, l, a, cor, s, o) => M.poe(cor, letreiro(f, x, y, l, a, cor, s, o)), alto = ceuEmFaixas(new Tela(W, H), CEU, { y1: 430, curva: 1.1, semente: 50371, ruido: 0.06, clarao: [240, 380, 220, 0.3] }); estrelado(alto, 160, ["#ffffff", "#a8faf6"], { semente: 50372, y1: 270, grandes: 0.09 }); disco(alto, 70, 66, 30, rampa("#4a9aa0", "#8cd0c4", "#d0f4e0", "#ffffff"), { semente: 50373, halo: 3, forca: 0.34, manchas: 0.26 });
  horizonte(alto, H, { semente: 50381, alto: [60, 200], larg: [15, 32], some: [CEU[5], 0.6], acesas: 0.22 }); horizonte(alto, H, { semente: 50382, alto: [30, 120], larg: [24, 46], some: [CEU[3], 0.3], acesas: 0.3, janela: [3, 3], passo: [6, 8] });
  // o telão: o retrato de um cavaleiro que a cidade inteira procura
  const [X0, Y0, X1, Y1] = [196, 128, 372, 256]; for (let y = Y0 - 6; y < Y1 + 6; y++) for (let x = X0 - 6; x < X1 + 6; x++) { const d = Math.max(X0 - x, x - X1 + 1, Y0 - y, y - Y1 + 1); f.px(x, y, d > 0 ? (d === 3 ? MAGENTA[5] : tom(METAL, 0.42 - 0.05 * d)) : mix(MAGENTA[0], MAGENTA[3], degrau(clamp(0.2 + 0.5 * smooth(Y0, Y1, y) + 0.1 * noise2(x / 20, y / 6, 50391)), 8, x, y))); }
  const ELMO = ["......rrrr......", "....rrRRRRr.....", "...rRRRRRRRr....", "..rRR.mmmm.Rr...", "..rR.mMMMMm.r...", "..r.mMMwwMMm....", "....mMwwwMMm....", "....mMMMMMMm....", "....kkkkkkkk....", "....mkkMMkkm....", "....mMkMMkMm....", "....mMkMMkMm....", "....mMMkkMMm....", ".....mMMMMm.....", "....ccmMMmcc....", "...cccccccccc..."]; ELMO.forEach((l, v) => [...l].forEach((p, u) => { if (p === ".") return; const c = { r: hex("#a8203c"), R: hex("#ff5a5c"), m: METAL[4], M: METAL[6], w: METAL[7], k: METAL[0], c: CIANO[2] }[p]; for (let a = 0; a < 7; a++) for (let g = 0; g < 7; g++) f.px(X0 + 8 + u * 7 + g, Y0 + 9 + v * 7 + a, c); }));
  for (let j = 0; j < 5; j++) for (let i = 0; i < 4 - (j === 4 ? 2 : 0); i++) glifo((x, y) => f.px(x, y, j ? MAGENTA[5] : AMBAR[5]), X0 + 122 + i * 13, Y0 + 14 + j * 21, 50392 + i + j * 7, 2); for (let y = Y0; y < Y1; y += 3) for (let x = X0; x < X1; x++) f.tinge(x, y, MAGENTA[0], 0.36); M.poe(MAGENTA, [284, 192, 130]);
  for (const x of [206, 360]) for (let y = Y1 + 6; y < H; y++) for (let u = 0; u < 5; u++) if (u < 2 || u > 2) f.px(x + u, y, tom(METAL, 0.56 - 0.09 * u)); for (let k = 0; k < 5; k++) { cabo(f, 208, 262 + k * 24, 362, 286 + k * 24, METAL[3]); cabo(f, 362, 262 + k * 24, 208, 286 + k * 24, METAL[3]); }
  // o poste de ferro em que se sobe
  for (let y = 132; y < H; y++) for (let x = 156; x < 180; x++) { const u = x - 156, q = (y - 144) % 24, trave = Math.abs(u - q) < 1.6 || Math.abs(23 - u - q) < 1.6 || q < 2; b.px(x, y, u < 4 || u > 19 || y < 144 ? tom(METAL, clamp(0.74 - 0.018 * u, 0, 0.999)) : trave ? METAL[4] : METAL[1]); } for (let x = 156; x < 180; x++) for (let v = 0; v < 3; v++) b.px(x, 132 + v, CIANO[[6, 5, 3][v]]); M.poe(CIANO, [168, 134, 40]);
  sinal(4, 186, 24, 84, AMBAR, 50393, { emPe: true, e: 2 }); for (let y = 180; y < H; y++) for (let u = 0; u < 3; u++) f.px(28 + u, y, tom(METAL, 0.6 - 0.16 * u)); sinal(430, 120, 26, 128, LIMA, 50394, { emPe: true, e: 2 }); for (let y = 110; y < H; y++) for (let u = 0; u < 3; u++) f.px(457 + u, y, tom(METAL, 0.6 - 0.16 * u));
  soltas("5-2/2").filter((p) => p.x0 !== 156).forEach((p, i) => { const cor = [AMBAR, LIMA, CIANO, MAGENTA][i % 4]; M.poe(cor, chapa(b, f, p, { cor, semente: 50400 + i })); }); M.banha(f, b);
  /** Um drone de vigia: quatro quadros, com a luz de baixo varrendo. */
  const drone = folhaDeQuadros(4, 4, [0, 0, 42, 48], (i) => { const t = new Tela(42, 48), a = [-0.16, 0, 0.16, 0][i]; for (let v = 0; v < 34; v++) for (let u = -v * 0.36; u <= v * 0.36; u++) t.px(21 + u + a * v, 13 + v, rgba(CIANO[5], 0.3 * (1 - v / 34) * (v % 3 ? 1 : 0.6))); for (const s of [-1, 1]) { for (let u = 0; u < 13; u++) if ((u + i) % 3) t.px(21 + s * 13 - 6 + u, 3, METAL[6]); for (let v = 0; v < 4; v++) t.px(21 + s * 13, 4 + v, METAL[4]); for (let u = 0; u < 9; u++) t.px(21 + s * (5 + u), 8, METAL[5]); } for (let v = 0; v < 8; v++) for (let u = -6 + (v > 5 ? 2 : 0); u <= 6 - (v > 5 ? 2 : 0); u++) t.px(21 + u, 5 + v, tom(METAL, clamp(0.76 - 0.06 * v - 0.02 * u, 0, 0.999))); for (const [u, v] of [[0, 9], [1, 9], [0, 10], [1, 10]]) t.px(20 + u, v, i % 2 ? hex("#ff4a5c") : CIANO[6]); return t; });
  salvarCena("5-2/2", "Telhados do Fliperama", { ceu: alto, fundo: f, blocos: b, drone, carro: carro(MAGENTA) }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "carro", quadros: 2, porSegundo: 9, em: [[490, 86, 0]], voo: { x: -540, y: 16, dura: 14, pausa: 6, balanco: 1 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "drone", quadros: 4, porSegundo: 5, em: [[96, 60, 0]], voo: { x: 60, y: 20, dura: 12, pausa: 0, balanco: 5 } },
      { tipo: "quadros", arquivo: "drone", quadros: 4, porSegundo: 5, em: [[396, 40, 0.7]], voo: { x: -90, y: 14, dura: 15, pausa: 0, balanco: 4 } }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas(),
    ],
    frente: [{ tipo: "particulas", soma: true, n: 34, semente: 522, area: [-10, 0, 500, 360], vx: 3, vy: -8, balanco: [9, 5], tamanho: [1, 2], cores: ["4ee8ec", "ff6cc0", "a8faf6"], pisca: 2.4, halo: 5, forca: 0.7 }],
  });
}
