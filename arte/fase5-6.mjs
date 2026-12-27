// Pinta o cenário da fase 5-6: um rio de dados que corre para trás, debaixo de uma lua que nunca termina de carregar.
//   node arte/fase5-6.mjs            grava as camadas em src/main/resources/cenario/5-6
//   node arte/fase5-6.mjs previa.png grava também uma prévia

import { clamp, degrau, folhaDeQuadros, H, mix, noise, noise2, pisos, rampa, rand, rgba, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { linha } from "./escultura.mjs";
import { ceuEmFaixas, estrelado } from "./pecas.mjs";
import { nevasca, soltas } from "./gelo.mjs";
import { AMBAR, chapa, CIANO, CORES, digitos, glifo, LIMA, luminoso, MAGENTA } from "./neon.mjs";

const NOITE = rampa("#070618", "#0c0c30", "#121a4c", "#182e6c", "#1e4c8c", "#2a78a8", "#54b0c0", "#a8e4d8"), VIDRO = rampa("#0a0a24", "#141640", "#22285e", "#34407e", "#4c62a2", "#7490c8", "#b0c8ec");

/** Um cubo de dados em três faces, com as arestas acesas. */
const cubo = (t, x, y, l, cor, k = 0) => { const a = l * 0.5, p = (X, Y, c) => t.px(X, Y, k ? mix(c, NOITE[3], k) : c); for (let v = -l; v <= l; v++) for (let u = -l; u <= l; u++) { const topo = Math.abs(u) / l + Math.abs(v + a) / a <= 1, lado = !topo && Math.abs(u) <= l && v >= -a - Math.abs(u) * 0.5 && v + a >= a - Math.abs(u) * 0.5 && v <= l - Math.abs(u) * 0.5; if (!topo && !lado) continue; const beira = topo ? Math.abs(u) / l + Math.abs(v + a) / a > 0.9 : Math.abs(u) < 0.8 || Math.abs(u) > l - 1.2 || v > l - Math.abs(u) * 0.5 - 1.4; p(x + u, y + v, beira ? cor[4] : tom(cor, topo ? 0.52 : u < 0 ? 0.34 : 0.2)); } };
/** A correnteza: fileiras de glifos e riscos que andam para a esquerda, em seis quadros. */
const correnteza = (y0, semente) => folhaDeQuadros(6, 2, [0, y0, W, H - y0], (i) => { const t = new Tela(W, H); for (let y = y0; y < H; y++) { const q = (y - y0) / (H - y0), passo = 60 + 60 * q, anda = (i / 6) * passo; for (let x = 0; x < W; x++) { const X = x + anda, k = 0.3 + 0.24 * noise((((X % passo) + passo) % passo) / (5 + 8 * q), Math.floor(y / (2 + 2 * q)) + semente) + 0.2 * q * noise2(x / 60, y / 9, semente) + 0.16 * Math.exp(-(((x - 326) / (30 + 60 * q)) ** 2)); t.px(x, y, y < y0 + 2 ? CIANO[6 - (y - y0)] : tom(CIANO, clamp(degrau(k, 12, x, y), 0.02, 0.86))); } } for (let j = 0; j < 46; j++) { const q = rand(j, semente, 1), y = y0 + 6 + q * (H - y0 - 14), x = ((rand(j, semente) * 600 - (i / 6) * 60 * (1 + Math.round(q)) + 1200) % 600) - 40; glifo((X, Y) => t.px(X, Y, CIANO[q > 0.5 ? 6 : 5]), Math.round(x), Math.round(y), semente + j); } return t; });

// ------------------------------------------------------------ 1. o céu, as cachoeiras de números ao longe e as margens
const RIO = 306, ceu = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 310, semente: 50801, clarao: [326, 250, 190, 0.3] }); estrelado(ceu, 90, ["#ffffff", "#a8faf6"], { semente: 50802, y1: 180 });
for (const [y, a, s, k] of [[262, 70, 1, 0.62], [290, 50, 2, 0.3]]) for (let x = -10; x < W; x += 13) { const h = a * (0.3 + 0.9 * rand(x, 50803 + s) ** 1.4), l = 13; for (let Y = Math.round(y - h); Y < RIO; Y++) for (let u = 0; u < l; u++) ceu.px(x + u, Y, mix(Y < y - h + 1.5 ? CIANO[4] : tom(VIDRO, clamp((u < 2 ? 0.7 : u > 8 ? 0.2 : 0.4) - 0.1 * ((Y - y + h) % 9 < 1), 0, 0.999)), NOITE[4], k)); }
for (const [x, y, l, c, k] of [[80, 210, 13, 0, 0.4], [396, 176, 10, 2, 0.5], [180, 246, 9, 3, 0.5], [450, 238, 15, 1, 0.3], [24, 150, 8, 1, 0.56]]) cubo(ceu, x, y, l, CORES[c], k);

// ------------------------------------------------------------ 2. e 3. as pedras de atravessar: chapas em cima de cubos
const fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso(); soltas("5-6/1").forEach((p, i) => { const cor = [CIANO, MAGENTA, LIMA, AMBAR][i % 4], m = (p.x0 + p.x1) / 2; L.poe(cor, chapa(blocos, fundo, p, { cor, metal: VIDRO, semente: 50810 + i, cabos: 1 })); cubo(fundo, m, p.base + 9, 11, cor, 0.1); cubo(fundo, m + 12, p.base + 24, 5, cor, 0.2); }); L.banha(fundo, blocos);
/** A lua que carrega: doze pontos em roda, e a luz passa de um para o outro. */
const carregando = folhaDeQuadros(12, 6, [0, 0, 104, 104], (i) => { const t = new Tela(104, 104); for (let j = 0; j < 12; j++) { const a = (j / 12) * TAU - TAU / 4, k = ((i - j + 12) % 12) / 12, x = 52 + 38 * Math.cos(a), y = 52 + 38 * Math.sin(a), r = 7.4 - 3 * k; for (let v = -12; v <= 12; v++) for (let u = -12; u <= 12; u++) { const d = Math.hypot(u, v); if (d < r) t.px(x + u, y + v, tom(CIANO, clamp(0.99 - 0.62 * k - 0.02 * (u + v), 0, 0.999))); else if (d < r + 5 && !t.ler(Math.round(x + u), Math.round(y + v))) t.px(x + u, y + v, rgba(CIANO[4], 0.2 * (1 - k))); } } return t; });
const chuvisco = [...Array(9)].map((_, i) => [18 + 54 * i + 20 * rand(i, 50821), -110, i * 1.7]);
salvarCena("5-6/1", "Rio de Dados", { ceu, carregando, rio: correnteza(RIO, 50822), numeros: digitos(CIANO, 50823), fundo, blocos, vento: nevasca(50824, { n: 60, lado: -1, forca: 0.3, comp: [14, 40], cai: 0.03 }) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "carregando", quadros: 12, colunas: 6, porSegundo: 9, em: [[274, 46, 0]] }, { tipo: "quadros", arquivo: "numeros", quadros: 4, porSegundo: 6, soma: true, em: chuvisco, voo: { x: 0, y: 480, dura: 11, pausa: 0, balanco: 0 } },
    { tipo: "quadros", arquivo: "rio", quadros: 6, colunas: 2, porSegundo: 9, em: [[0, RIO, 0]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas(),
  ],
  frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 10, em: [[0, 0, 0]] }],
});

// ============================================================ o segundo andar: a sala do oráculo
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), arena = { ...pisos("5-6/2").find((p) => p.x1 - p.x0 > 200), base: 204 }, sala = new Tela(W, H).cada((x, y) => { const u = (x % 40) / 40, coluna = u < 0.24; return tom(NOITE, clamp(degrau(0.16 + 0.3 * Math.exp(-(((x - 150) / 170) ** 2) - (((y - 90) / 120) ** 2)) + (coluna ? 0.09 - 0.3 * (u - 0.1) : 0) + 0.04 * noise2(x / 9, y / 40, 50831), 26, x, y), 0, 0.999)); });
  // a rede: seis camadas de neurônios e os fios entre elas
  const CAMADAS = [4, 6, 7, 6, 4, 2], no = (c, i) => [28 + c * 80, 84 + (i - (CAMADAS[c] - 1) / 2) * (c === 5 ? 50 : 21)], acesa = new Tela(W, H), linha = (t, a, z, cor, k) => { const n = Math.hypot(z[0] - a[0], z[1] - a[1]); for (let s = 0; s < n; s++) t.tinge(a[0] + ((z[0] - a[0]) * s) / n, a[1] + ((z[1] - a[1]) * s) / n, cor, k); };
  CAMADAS.forEach((n, c) => { if (c === CAMADAS.length - 1) return; for (let i = 0; i < n; i++) for (let j = 0; j < CAMADAS[c + 1]; j++) { const k = rand(c, i, j, 50832); linha(sala, no(c, i), no(c + 1, j), k < 0.5 ? CIANO[3] : MAGENTA[3], 0.14 + 0.4 * k * k); if (k > 0.8) { const a = no(c, i), z = no(c + 1, j), m = Math.hypot(z[0] - a[0], z[1] - a[1]); for (let s = 0; s < m; s++) acesa.px(a[0] + ((z[0] - a[0]) * s) / m, a[1] + ((z[1] - a[1]) * s) / m, rgba(CIANO[5], 0.8)); } } });
  CAMADAS.forEach((n, c) => { for (let i = 0; i < n; i++) { const [x, y] = no(c, i), cor = CORES[(c + i) % 4]; for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) { const d = Math.hypot(u, v); if (d < 5.4) sala.px(x + u, y + v, d > 4 ? cor[5] : tom(cor, clamp(0.56 - 0.05 * (u + v), 0, 0.999))); else if (d < 8.4) sala.tinge(x + u, y + v, cor[4], 0.3); if (d < 4) acesa.px(x + u, y + v, rgba(cor[6], 0.7)); } } });
  for (const x of [64, 176, 268]) { for (let y = 204; y < H; y++) for (let u = 0; u < 22; u++) f.px(x + u, y, tom(VIDRO, clamp(0.5 + 0.2 * Math.cos((u - 6) / 6) - 0.3 - 0.1 * smooth(204, H, y) + (y % 58 < 3 ? 0.3 : 0), 0, 0.999))); }
  for (let y = arena.y; y < arena.base; y++) for (let x = 0; x < arena.x1; x++) { const v = y - arena.y; if (x > arena.x1 - 4 && v > 32) continue; b.px(x, y, v < 3 ? CIANO[[6, 5, 3][v]] : v < 5 ? VIDRO[0] : tom(VIDRO, clamp(0.6 - 0.012 * v - (x % 50 === 0 || v === 20 ? 0.24 : 0) + 0.05 * noise2(x / 6, y / 4, 50833), 0, 0.999))); } for (let i = 0; i < 41; i++) glifo((x, y) => b.px(x, y, rand(i, 50834) < 0.3 ? MAGENTA[4] : CIANO[3]), 6 + i * 7, arena.y + 10, 50835 + i); for (const x of [40, 130, 220]) M.poe(CIANO, [x, arena.y + 2, 60]);
  for (let y = 156; y < H; y++) for (let x = 444; x < W; x++) { const v = y - 156, u = x - 444; b.px(x, y, v < 3 ? MAGENTA[[6, 5, 3][v]] : u < 2 ? MAGENTA[4] : tom(VIDRO, clamp(0.5 - 0.004 * u - (v % 36 === 5 ? 0.26 : 0) + 0.05 * noise2(x / 6, y / 8, 50836), 0, 0.999))); } for (let j = 0; j < 20; j++) glifo((x, y) => b.px(x, y, rand(j, 50837) < 0.3 ? AMBAR[4] : VIDRO[4]), 459, 170 + j * 9, 50838 + j); M.poe(MAGENTA, [462, 158, 40]);
  soltas("5-6/2").forEach((p, i) => { const cor = [LIMA, AMBAR, MAGENTA, CIANO][i % 4]; M.poe(cor, chapa(b, f, p, { cor, metal: VIDRO, semente: 50840 + i, cabos: 1 })); }); M.banha(f, b);
  salvarCena("5-6/2", "Rio de Dados", { ceu: sala, acesa, numeros: digitos(CIANO, 50851), fundo: f, blocos: b }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "acesa", soma: true, pulso: [0, 0.9, 2.4] }, { tipo: "quadros", arquivo: "numeros", quadros: 4, porSegundo: 6, soma: true, em: [[26, 90, 0], [120, 90, 4], [160, 90, 7], [240, 90, 2], [330, 90, 5.4], [410, 90, 8.6]], voo: { x: 0, y: 290, dura: 10, pausa: 0, balanco: 0 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas()],
    frente: [{ tipo: "particulas", soma: true, n: 34, semente: 562, area: [0, 0, 440, 360], vx: 2, vy: -9, balanco: [8, 5], tamanho: [1, 2], cores: ["4ee8ec", "ff6cc0", "a8faf6"], pisca: 2.2, halo: 5, forca: 0.7 }],
  });
}
