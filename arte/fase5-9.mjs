// Pinta o cenário da fase 5-9: a nuvem de verdade: servidores em cima das nuvens e, no alto, o templo de quem vira gente em pedra.
//   node arte/fase5-9.mjs            grava as camadas em src/main/resources/cenario/5-9
//   node arte/fase5-9.mjs previa.png grava também uma prévia

import { clamp, degrau, folhaDeQuadros, H, hex, mix, noise2, nuvem, pisos, rampa, rand, rgba, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { ceuEmFaixas, disco, estrelado, marDeNuvens } from "./pecas.mjs";
import { nevasca, soltas } from "./gelo.mjs";
import { AMBAR, CIANO, CORES, estante, glifo, LIMA, luminoso, MAGENTA } from "./neon.mjs";

const CEU = rampa("#3c4690", "#5c5cb0", "#8274c8", "#aa8cd8", "#d2a8e0", "#f2c4da", "#ffe0d0", "#fff4e0"), NUVEM = rampa("#8a86c8", "#aa9cd8", "#ccb4e6", "#e6cdf0", "#f8e2f0", "#fff4f4", "#ffffff"), ACO = rampa("#2a2c5c", "#40447c", "#5c629c", "#8088bc", "#a8b0d8", "#d0d6ee", "#f4f6ff");
const MARMORE = rampa("#5a5488", "#7c74a4", "#a094c0", "#c2b6d8", "#dfd4ec", "#f4ecf8", "#ffffff"), PEDRA = rampa("#4a4a78", "#686892", "#8888ac", "#a8a8c6", "#c8c8de", "#e4e4f2");

/** Um bolo de nuvem, que serve de chão para as coisas. */
const bolo = (t, cx, base, l, a, s, k = 0) => nuvem((X, Y, q, f) => { const g = degrau(clamp(f / 0.36), 5, X, Y); if (g > 0) { const c = mix(tom(NUVEM, clamp(0.1 + 0.9 * q, 0, 0.999)), CEU[4], k); t.px(X, Y, g >= 1 ? c : t.ler(X, Y) ? mix(t.ler(X, Y), c, g) : rgba(c, g)); } }, cx, base, l, a, { n: 13, semente: s });
/** Um servidor claro em cima da nuvem, com cabos que descem. */
const servidor = (t, x, y, l, a, s, k = 0) => { const tela = new Tela(W, H); estante(tela, [x, y - a, x + l, y], { metal: ACO, semente: s, claro: 0.62, gaveta: 11 }); for (let u = 0; u < l; u++) for (let v = 0; v < 3; v++) tela.px(x + u, y - a + v, ACO[6 - v]); tela.cada((X, Y, c) => { if (c) t.px(X, Y, k ? mix(c, CEU[4], k) : c); }); };

// ------------------------------------------------------------ 1. o céu claro, com nuvens e servidores ao longe
const ceu = ceuEmFaixas(new Tela(W, H), CEU, { y1: 330, semente: 51201, clarao: [120, 270, 200, 0.24], ruido: 0.05 }); estrelado(ceu, 40, ["#ffffff"], { semente: 51202, y1: 90 }); disco(ceu, 120, 236, 34, rampa("#ffd8b8", "#ffe8cc", "#fff8e8", "#ffffff"), { semente: 51203, halo: 3.4, forca: 0.4, manchas: 0 });
for (const [x, y, l, a, s] of [[300, 210, 20, 34, 1], [324, 210, 20, 48, 2], [420, 250, 22, 40, 3], [40, 196, 18, 30, 4]]) servidor(ceu, x, y, l, a, 51210 + s, 0.5); for (const [cx, y, l, a, s, k] of [[322, 222, 150, 34, 1, 0.4], [430, 262, 150, 32, 2, 0.34], [48, 208, 110, 26, 3, 0.4], [190, 120, 150, 24, 4, 0.5], [400, 90, 170, 26, 5, 0.5]]) bolo(ceu, cx, y, l, a, 51220 + s, k);
marDeNuvens(ceu, NUVEM, [[300, 30, 0.34], [330, 36, 0.52], [356, 38, 0.72]], 51231);

// ------------------------------------------------------------ 2. e 3. as plataformas: estantes deitadas em cima de nuvens
const fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso();
const degrauDeNuvem = (b, f, p, i, M) => { const cor = [MAGENTA, CIANO, AMBAR][i % 3], m = (p.x0 + p.x1) / 2; bolo(f, m, p.base + 14, (p.x1 - p.x0) * 1.7, 24, 51240 + i); for (let k = 0; k < 3; k++) { const x = p.x0 + 6 + k * ((p.x1 - p.x0 - 12) / 2); for (let v = 0; v < 26 + 20 * rand(i, k, 51241); v++) f.px(x + 2 * Math.sin(v / 7 + k), p.base + 8 + v, tom(CORES[(i + k) % 4], 0.5)); } for (let y = p.y; y < p.base; y++) for (let x = p.x0; x < p.x1; x++) { const v = y - p.y, u = x - p.x0, l = p.x1 - p.x0; b.px(x, y, v < 3 ? cor[[6, 4, 3][v]] : u < 1 || u > l - 2 || v > p.base - p.y - 2 ? ACO[0] : u > 5 && u < l * 0.6 && v > 7 && v < 18 ? ACO[v % 3 ? 1 : 3] : tom(ACO, clamp(0.76 - 0.02 * v - (v === 3 ? 0.4 : 0), 0, 0.999))); } for (let k = 0; k < 4; k++) { b.px(p.x1 - 6 - k * 4, p.y + 11, CORES[(k + i) % 4][4]); b.px(p.x1 - 6 - k * 4, p.y + 15, CORES[(k + i + 2) % 4][3]); } M.poe(cor, [m, p.y + 2, 30]); };
soltas("5-9/1").forEach((p, i) => degrauDeNuvem(blocos, fundo, p, i, L));
/** A seta de mandar e de receber, que sobe e desce: dois quadros. */
const seta = (cor, vira) => folhaDeQuadros(2, 2, [0, 0, 20, 24], (i) => { const t = new Tela(20, 24); for (let v = 0; v < 20; v++) { const y = vira ? 21 - v : 2 + v, m = v < 9 ? v * 0.95 : 3; for (let u = -m; u <= m; u++) t.px(10 + u, y, rgba(Math.abs(u) > m - 1.4 || v > 18 ? cor[4] : cor[i ? 5 : 3], 0.86)); } return t; });
/** Um satélite de brinquedo. */
/** Um satélite, com as asas de painel solar inclinadas, a antena para baixo e a luz de aviso. */
const satelite = folhaDeQuadros(2, 2, [0, 0, 62, 40], (i) => {
  const t = new Tela(62, 40), CELULA = rampa("#0e1c5a", "#1c3a9a", "#3666d6", "#86b8ff"), p = (u, v, c) => t.px(u, v + Math.round((31 - u) * 0.24), c);
  for (let u = 2; u < 60; u++) for (let v = 0; v < 2; v++) p(u, 19 + v, ACO[v ? 1 : 4]); // a haste que segura as asas
  for (const x0 of [0, 41]) for (let v = 14; v < 26; v++) for (let u = 0; u < 21; u++) p(x0 + u, v, u % 5 === 0 || v === 14 || v === 25 ? ACO[0] : tom(CELULA, clamp(0.3 + 0.5 * smooth(5, 0, Math.abs(((u + v) % 21) - 8)))));
  for (let v = 12; v < 28; v++) for (let u = 0; u < 12; u++) p(25 + u, v, v === 12 || u === 0 ? ACO[6] : tom(ACO, clamp(0.86 - 0.05 * u - (v % 5 === 0 ? 0.2 : 0), 0, 0.999)));
  for (let v = 0; v < 5; v++) for (let u = -v - 1; u <= v + 1; u++) p(31 + u, 33 - v, ACO[u < 0 ? 6 : 4]); // a antena
  for (let v = 28; v < 30; v++) p(31, v, ACO[1]);
  for (let v = 8; v < 12; v++) p(31, v, ACO[2]);
  p(31, 7, i ? hex("#ff4a5c") : ACO[2]);
  return t;
});
salvarCena("5-9/1", "A Nuvem", { ceu, fundo, blocos, sobe: seta(MAGENTA, false), desce: seta(CIANO, true), satelite, vento: nevasca(51251, { n: 90, forca: 0.6, comp: [14, 40], cai: 0.04 }) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "satelite", quadros: 2, porSegundo: 1, em: [[-60, 60, 0]], voo: { x: 600, y: -30, dura: 30, pausa: 4, balanco: 3 } }, { tipo: "quadros", arquivo: "sobe", quadros: 2, porSegundo: 3, em: [[330, 300, 0], [60, 330, 3]], voo: { x: 0, y: -330, dura: 8, pausa: 1, balanco: 2 } },
    { tipo: "quadros", arquivo: "desce", quadros: 2, porSegundo: 3, em: [[190, -30, 0], [450, -30, 4]], voo: { x: 0, y: 330, dura: 9, pausa: 1, balanco: 2 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas(0.3),
  ],
  frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 11, em: [[0, 0, 0]] }],
});

// ============================================================ o segundo andar: o templo e as estátuas
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), PISO = 168, arena = { ...pisos("5-9/2").find((p) => p.x1 - p.x0 > 200), base: 204 }, alto = ceuEmFaixas(new Tela(W, H), CEU, { y1: 420, curva: 1.1, semente: 51261, ruido: 0.05, clarao: [70, 330, 200, 0.24] }); estrelado(alto, 110, ["#ffffff", "#ffe0f0"], { semente: 51262, y1: 210, grandes: 0.1 });
  for (const [cx, y, l, a, s, k] of [[90, 130, 190, 30, 1, 0.5], [60, 300, 200, 34, 2, 0.34], [200, 350, 240, 40, 3, 0.2], [420, 330, 260, 60, 4, 0.1], [310, 296, 240, 60, 5, 0.14]]) bolo(alto, cx, y, l, a, 51270 + s, k);
  // o templo: frontão, friso de glifos e colunas com cobras de cabo
  const X0 = 196, X1 = 476, meio = (X0 + X1) / 2; for (let v = 0; v < 34; v++) { const m = 8 + (134 * v) / 33; for (let u = -m; u <= m; u++) f.px(meio + u, 8 + v, Math.abs(u) > m - 9 || v > 28 ? tom(MARMORE, clamp(0.9 - 0.2 * (u / m) - (v === 29 ? 0.4 : 0), 0, 0.999)) : tom(MARMORE, 0.34 + 0.06 * noise2(u / 7, v / 7, 51281))); } for (let a = 0; a < TAU; a += 0.05) for (const r of [8, 7]) f.px(meio + r * Math.cos(a), 28 + r * 0.7 * Math.sin(a), LIMA[3]); for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (Math.hypot(u, v) < 2.6) f.px(meio + u, 28 + v, LIMA[4]); M.poe(LIMA, [meio, 28, 34]);
  for (let y = 42; y < 60; y++) for (let x = X0; x < X1; x++) f.px(x, y, tom(MARMORE, clamp((y < 45 || y > 56 ? 0.94 : 0.62) - 0.0009 * (x - X0) - (y === 45 || y === 57 ? 0.3 : 0), 0, 0.999))); for (let i = 0; i < 30; i++) glifo((x, y) => f.px(x, y, MARMORE[1]), X0 + 14 + i * 9, 47, 51282 + i); for (let y = 60; y < PISO; y++) for (let x = X0 + 10; x < X1 - 6; x++) f.px(x, y, tom(CEU, clamp(degrau(0.05 + 0.24 * smooth(60, PISO, y) + 0.05 * noise2(x / 9, y / 9, 51283), 10, x, y), 0, 0.999)));
  for (const [i, x] of [[0, 204], [1, 256], [2, 308], [3, 360], [4, 412], [5, 456]]) { for (let y = 60; y < PISO; y++) { const v = y - 60, m = v < 8 || v > 100 ? 10 : 8; for (let u = -m; u < m; u++) f.px(x + 8 + u, y, tom(MARMORE, clamp(0.8 - 0.3 * (u / m) - 0.12 - (v >= 8 && v <= 100 ? 0.12 * (Math.cos(u * 1.7) > 0.3 ? 1 : 0) : 0) - (v === 8 || v === 101 ? 0.3 : 0), 0, 0.999))); } if (i % 2) for (let v = 0; v < 104; v++) { const u = 9 * Math.sin(v / 8 + i), frente = Math.cos(v / 8 + i) > 0, cor = CORES[(i + 1) % 4]; if (frente) for (let w = 0; w < 3; w++) f.px(x + 8 + u + w, 62 + v, cor[[5, 4, 2][w]]); } }
  // quem olhou nos olhos dela: três cavaleiros de pedra
  const ESTATUA = [".....pp......", "....pPPp.....", "...pPPPPp....", "...pPppPp....", "...pdddPp....", "...pPPPPp....", "....pPPp.....", "..ppPPPPpp...", ".pPPPPPPPPp..", ".pPpPPPPpPp..", ".pPpPPPPpPp..", ".pPpPPPPpPp..", "..ppPPPPpp...", "...pPPPPp....", "...pPppPp....", "...pPppPp....", "...pPppPp....", "...pPppPp....", "..ppPppPpp...", ".dddddddddd.."]; for (const [x, y, esp] of [[222, 144, false], [330, 144, true], [430, 144, false]]) ESTATUA.forEach((l, v) => [...l].forEach((c, u) => { if (c !== ".") f.px(x + (esp ? 12 - u : u), y + 4 + v, PEDRA[{ p: 2, P: 4, d: 0 }[c]]); }));
  for (let y = arena.y; y < arena.base; y++) for (let x = arena.x0; x < arena.x1; x++) { const v = y - arena.y, u = x - arena.x0; b.px(x, y, v < 3 ? LIMA[[6, 4, 3][v]] : tom(MARMORE, clamp((v < 12 ? 0.86 : v < 24 ? 0.7 : 0.56) - (v === 12 || v === 24 || u % 46 === 0 || v === 3 ? 0.3 : 0) - 0.0005 * u + (noise2(x / 12 + y / 20, y / 9, 51284) > 0.5 ? 0.1 : 0), 0, 0.999))); } for (const x of [230, 330, 430]) M.poe(LIMA, [x, arena.y + 2, 46]); for (const [cx, l, s] of [[250, 200, 1], [390, 230, 2]]) bolo(f, cx, 236, l, 46, 51285 + s);
  soltas("5-9/2").forEach((p, i) => degrauDeNuvem(b, f, p, i + 40, M));
  salvarCena("5-9/2", "A Nuvem", { ceu: alto, fundo: f, blocos: b, sobe: seta(MAGENTA, false), desce: seta(CIANO, true) }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "sobe", quadros: 2, porSegundo: 3, em: [[40, 340, 0], [120, 350, 5]], voo: { x: 0, y: -380, dura: 9, pausa: 1, balanco: 2 } }, { tipo: "quadros", arquivo: "desce", quadros: 2, porSegundo: 3, em: [[80, -30, 2]], voo: { x: 0, y: 380, dura: 10, pausa: 1, balanco: 2 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas(0.3)],
    frente: [{ tipo: "particulas", n: 40, semente: 592, area: [-10, -10, 500, 380], vx: 5, vy: -5, balanco: [10, 6], tamanho: [1, 2], cores: ["ffffff", "ffe0f0", "b4ffb8"], pisca: 3, halo: 4, forca: 0.6 }],
  });
}
