// Pinta o cenário da fase 5-7: um pôr do sol feito de linhas, com palmeiras, montanhas de arame e um carro que nunca chega.
//   node arte/fase5-7.mjs            grava as camadas em src/main/resources/cenario/5-7
//   node arte/fase5-7.mjs previa.png grava também uma prévia

import {
  cabo, clamp, curva, degrau, folhaDeQuadros, H, hera, hex, mix, noise, noise2, rampa, rand, rgba, salvarCena, smooth, TAU, Tela, tom, W,
} from "./pincel.mjs";
import { ceuEmFaixas, estrelado } from "./pecas.mjs";
import { soltas } from "./gelo.mjs";
import { AMBAR, chapa, CIANO, grade, LIMA, luminoso, MAGENTA, METAL } from "./neon.mjs";

const TARDE = rampa("#120828", "#260c48", "#4a1470", "#80208a", "#c23a90", "#fa6480", "#ff9e6a", "#ffdc84"), MARMORE = rampa("#1c1040", "#34205e", "#583a84", "#8860ac", "#b890cc", "#e4c4e4", "#fff0f8");
const HORIZONTE = 252;

/** O sol listrado: claro em cima, rosa embaixo, com cortes cada vez mais grossos. */
const sol = (t, cx, cy, raio, ate = H) => { for (let v = -raio; v <= raio; v++) for (let u = -raio; u <= raio; u++) { const y = cy + v, q = (v + raio) / (2 * raio), d = Math.hypot(u, v); if (y >= ate) continue; if (d > raio) continue; const corte = q > 0.42 && ((q - 0.42) * 11) % 1 < 0.14 + 0.5 * (q - 0.42); if (!corte) t.px(cx + u, y, tom(TARDE, degrau(clamp(0.99 - 0.52 * q, 0, 0.999), 22, u + 200, v + 200))); } };
/** Montanhas de arame: a encosta escura, as cristas acesas e as linhas de nível. */
const arame = (t, picos, base, cor, k) => { const alt = (x) => { let y = base; for (let i = 0; i < picos.length - 1; i++) { const [a, b] = picos[i], [c, d] = picos[i + 1]; if (x >= a && x <= c) y = b + ((d - b) * (x - a)) / (c - a); } return y; }; for (let x = 0; x < t.w; x++) { const y0 = alt(x); for (let y = Math.round(y0); y < base; y++) t.px(x, y, tom(TARDE, clamp(0.03 + 0.2 * ((y - y0) / Math.max(20, base - y0)), 0, 0.999))); } for (const [i, [px, py]] of picos.entries()) { for (const [j, s] of [[i - 1, -1], [i + 1, 1]]) if (picos[j]) cabo(t, px, py, picos[j][0], picos[j][1], cor[Math.round(4 * k)]); if (py < base - 8) for (let g = -3; g <= 3; g++) cabo(t, px, py, px + g * (base - py) * 0.34, base, mix(cor[3], TARDE[1], 1 - 0.8 * k)); } for (let n = 1; n < 8; n++) for (let x = 0; x < t.w; x++) { const y0 = alt(x), y = base - ((base - 20) * n) / 26 - 0.26 * (base - y0) * (n / 8); if (y > y0 + 2 && y < base) t.px(x, y, mix(cor[3], TARDE[1], 1 - 0.6 * k)); } };
/** Uma palmeira em silhueta, com a beira acesa do lado do sol. */
const palmeira = (t, x, base, alto, torto, s, lado) => { const topo = [x + torto, base - alto]; for (const [px, py, g] of curva([[x, base, 4.6], [x + torto * 0.2, base - alto * 0.5, 3.4], [...topo, 2.6]])) { for (let u = -g; u <= g; u += 0.5) t.px(px + u, py, u * lado > g - 1.4 ? MAGENTA[4] : Math.round(py) % 7 === 0 ? TARDE[2] : TARDE[0]); } for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (i - 5) * 0.42 + 0.14 * noise(i, s), c = alto * (0.4 + 0.1 * rand(i, s)); let [px, py] = topo; for (let q = 0; q < c; q++) { const ang = a + (Math.cos(a) >= 0 ? 1 : -1) * 0.95 * (q / c) ** 1.5; px += Math.cos(ang); py += Math.sin(ang); const f = 6.5 * Math.sin(Math.PI * Math.min(1, (q + 3) / c)) ** 0.8; for (let v = 0; v < f; v++) if ((q + v) % 3 !== 2) t.px(px, py + v, v < 1 && Math.sin(a) < 0.2 ? MAGENTA[i % 2 ? 4 : 3] : TARDE[0]); } } for (const [u, v] of [[-3, 2], [2, 3], [0, 5]]) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.hypot(a, b) < 2.4) t.px(topo[0] + u + a, topo[1] + v + b, TARDE[1]); };

// ------------------------------------------------------------ 1. o céu, o sol e as montanhas
const ceu = ceuEmFaixas(new Tela(W, H), TARDE, { y1: 262, semente: 50901, ruido: 0.03, curva: 0.95 }); estrelado(ceu, 130, ["#ffffff", "#ffb4e0", "#a8faf6"], { semente: 50902, y1: 150, grandes: 0.09 }); sol(ceu, 240, 190, 92, HORIZONTE);
for (const [y, l, x] of [[96, 90, 60], [112, 60, 110], [84, 110, 330], [128, 80, 370]]) for (let u = 0; u < l; u++) for (let v = 0; v < 2; v++) ceu.tinge(x + u, y + v, v ? MAGENTA[3] : MAGENTA[5], 0.7 * Math.sin((Math.PI * u) / l));
arame(ceu, [[0, 186], [26, 164], [58, 206], [92, 178], [130, 226], [168, 252], [312, 252], [346, 220], [378, 184], [408, 210], [446, 158], [480, 190]], HORIZONTE, CIANO, 0.9);

// ------------------------------------------------------------ 2. e 3. as palmeiras e as chapas
const fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso(); palmeira(fundo, 34, H + 6, 190, 26, 1, 1); palmeira(fundo, 78, H + 6, 124, -20, 2, 1); palmeira(fundo, 452, H + 6, 206, -28, 3, -1); palmeira(fundo, 404, H + 6, 110, 18, 4, -1);
soltas("5-7/1").forEach((p, i) => { const cor = [CIANO, MAGENTA, AMBAR][i % 3]; L.poe(cor, chapa(blocos, fundo, p, { cor, metal: MARMORE, semente: 50910 + i, claro: 0.3 })); }); L.banha(blocos);
/** O carro, visto de trás, na estrada: dois quadros. */
const traseira = folhaDeQuadros(2, 2, [0, 0, 64, 34], (i) => { const t = new Tela(64, 34); for (let v = 0; v < 24; v++) for (let u = -30; u <= 30; u++) { const m = v < 9 ? 17 + v * 0.9 : v < 20 ? 29 - (v > 17 ? 2 : 0) : 0; if (Math.abs(u) > m) continue; const vidro = v > 1 && v < 8 && Math.abs(u) < m - 3, farol = v > 11 && v < 15 && Math.abs(u) > 9 && Math.abs(u) < 27; t.px(32 + u, 5 + v, vidro ? tom(TARDE, 0.2 + 0.05 * v) : farol ? hex(v === 12 ? "#ffb0a0" : "#ff3c54") : v === 9 ? MAGENTA[4] : tom(METAL, clamp(0.34 - 0.012 * v - 0.004 * Math.abs(u), 0, 0.999))); } for (const s of [-1, 1]) for (let v = 0; v < 8; v++) for (let u = 0; u < 9; u++) t.px(32 + s * 23 - 4 + u, 24 + v, (v + i) % 3 ? METAL[0] : METAL[2]); for (let u = -6; u <= 6; u++) for (let v = 0; v < 4; v++) t.px(32 + u, 20 + v, Math.abs(u) > 5 || v === 0 ? AMBAR[3] : AMBAR[5]); return t; });
const risco = folhaDeQuadros(1, 1, [0, 0, 70, 22], () => { const t = new Tela(70, 22); for (let u = 0; u < 70; u++) for (let v = 0; v < 2; v++) t.px(69 - u, u * 0.28 + v, rgba(hex(v ? "#ff6cc0" : "#ffffff"), (1 - u / 70) ** 1.6 * (v ? 0.6 : 1))); return t; });
salvarCena("5-7/1", "Pôr do Sol Vetorial", { ceu, chao: grade(HORIZONTE, MAGENTA, TARDE.slice(0, 5)), traseira, risco, fundo, blocos }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "risco", quadros: 1, porSegundo: 1, em: [[-70, 90, 0], [80, 50, 5]], voo: { x: 620, y: -174, dura: 1.6, pausa: 9, balanco: 0 } }, { tipo: "quadros", arquivo: "chao", quadros: 6, colunas: 2, porSegundo: 10, em: [[0, HORIZONTE, 0]] },
    { tipo: "quadros", arquivo: "traseira", quadros: 2, porSegundo: 10, em: [[180, 296, 0]], voo: { x: 60, y: -6, dura: 7, pausa: 0, balanco: 1 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas(),
  ],
  frente: [{ tipo: "particulas", soma: true, n: 30, semente: 571, area: [-10, 0, 500, 360], vx: 3, vy: -7, balanco: [9, 5], tamanho: [1, 2], cores: ["ff6cc0", "ffbe48", "a8faf6"], pisca: 2.4, halo: 5, forca: 0.7 }],
});

// ============================================================ o segundo andar: entre as colunas, com o planeta de arame
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), alto = ceuEmFaixas(new Tela(W, H), TARDE, { y1: 470, curva: 1.25, semente: 50921, ruido: 0.03 }); estrelado(alto, 260, ["#ffffff", "#ffb4e0", "#a8faf6"], { semente: 50922, y1: H, grandes: 0.09 });
  // o planeta: meridianos e paralelos, com um anel
  const [CX, CY, R] = [240, 170, 96], anel = (de, ate, k) => { for (let a = de; a < ate; a += 0.004) for (const [q, c] of [[1.62, 5], [1.56, 4], [1.5, 3], [1.38, 4], [1.34, 3]]) { const x = R * q * Math.cos(a), y = R * q * 0.24 * Math.sin(a); alto.px(CX + x * 0.96 + y * 0.28, CY + y * 0.96 - x * 0.28, mix(AMBAR[c], TARDE[2], k)); } };
  anel(Math.PI, TAU, 0.4); for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const d = Math.hypot(u, v); if (d > R) continue; const z = Math.sqrt(R * R - d * d), lat = Math.asin(v / R), lon = Math.atan2(u, z) + 0.3, linha = Math.abs((((lat * 8) / Math.PI + 20) % 1) - 0.5) > 0.47 || Math.abs((((lon * 9) / Math.PI + 20) % 1) - 0.5) > 0.5 - (0.02 * R) / Math.max(12, z), k = clamp(0.56 - 0.4 * ((u + v) / (1.6 * R))); alto.px(CX + u, CY + v, d > R - 1.6 ? CIANO[5] : linha ? tom(CIANO, clamp(0.3 + 0.6 * k, 0, 0.999)) : tom(TARDE, clamp(degrau(0.06 + 0.44 * k, 16, u + 200, v + 200), 0, 0.999))); } anel(0, Math.PI, 0);
  for (const [x, y, r, cor, g] of [[108, 96, 20, MAGENTA, 0.3], [372, 268, 16, AMBAR, 1.2], [120, 290, 13, CIANO, 0.7]]) { const p = [0, 1, 2, 0].map((k) => [x + r * Math.cos(g + (k * TAU) / 3), y + r * Math.sin(g + (k * TAU) / 3)]); for (let k = 0; k < 3; k++) for (let w = 0; w < 2; w++) cabo(alto, p[k][0] + w, p[k][1], p[k + 1][0] + w, p[k + 1][1], cor[w ? 3 : 5]); }
  // duas colunas de mármore, com o topo aceso
  for (const x0 of [0, 432]) { for (let y = 60; y < H; y++) for (let u = 0; u < 48; u++) { const v = y - 60, capitel = v < 26, q = (u - 24) / 24, sulco = Math.cos(u * 1.05); if (v < 3) { b.px(x0 + u, y, CIANO[[6, 5, 3][v]]); continue; } b.px(x0 + u, y, capitel ? tom(MARMORE, clamp(0.84 - 0.24 * q * (x0 ? -1 : 1) - (v === 9 || v === 18 || v === 25 ? 0.34 : 0) + (v > 9 && v < 18 && u % 9 < 5 ? 0.12 : 0), 0, 0.999)) : tom(MARMORE, clamp(0.56 + 0.16 * sulco - 0.3 * q * (x0 ? -1 : 1) - (v % 74 === 60 ? 0.3 : 0) + (noise2((x0 + u) / 9 + y / 30, y / 12, 50923) > 0.56 ? 0.12 : 0) - 0.16 * smooth(200, H, y), 0, 0.999))); } M.poe(CIANO, [x0 + 24, 62, 50]); hera(b, [x0 + 4, 88, x0 + 44, 250], (x, y) => 0.5 - Math.abs(x - (x0 ? x0 + 12 : 34) - 5 * Math.sin(y / 17)) / 13 - (y - 88) / 330, LIMA.slice(0, 6), { semente: 50924 + x0, base: 0.4 }); }
  soltas("5-7/2").forEach((p, i) => { const cor = [AMBAR, MAGENTA, CIANO][i % 3]; M.poe(cor, chapa(b, f, p, { cor, metal: MARMORE, semente: 50930 + i, claro: 0.3 })); }); M.banha(b);
  salvarCena("5-7/2", "Pôr do Sol Vetorial", { ceu: alto, risco, fundo: f, blocos: b }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "risco", quadros: 1, porSegundo: 1, em: [[-70, 120, 0], [60, 60, 4], [200, 330, 7]], voo: { x: 620, y: -174, dura: 1.6, pausa: 8, balanco: 0 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas()],
    frente: [{ tipo: "particulas", soma: true, n: 34, semente: 572, area: [-10, 0, 500, 360], vx: 3, vy: -7, balanco: [9, 5], tamanho: [1, 2], cores: ["ff6cc0", "ffbe48", "a8faf6"], pisca: 2.4, halo: 5, forca: 0.7 }],
  });
}
