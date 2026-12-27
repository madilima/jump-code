// Pinta a sala secreta ao lado da fase 3-2: o fundo do lago, com um baú aberto entre as colunas afundadas.
//   node arte/fase3-2-direita.mjs            grava as camadas em src/main/resources/cenario/3-2-direita
//   node arte/fase3-2-direita.mjs previa.png grava também uma prévia

import {
  H, TAU, Tela, W, clamp, degrau, desenho, fbm, folhaDeQuadros, hex, iluminar, lamina, mapa, massa, mix, noise, noise2, rampa, rand, rgba, rochas, salvarCena,
  smooth, tom,
} from "./pincel.mjs";
import { assombracao } from "./encanto.mjs";
import { mato } from "./mata.mjs";

const AGUA = rampa("#062a26", "#0a3a32", "#0e4e40", "#13664e", "#1a835c", "#24a669", "#34cc78", "#5cee92", "#b0ffc4");
const PEDRA = rampa("#04120f", "#08201b", "#0e3029", "#17463a", "#245f4d", "#377d64", "#55a081", "#86c8a6");
const TERRA = rampa("#020705", "#05100b", "#0a1c12", "#122e1a", "#1d4726", "#2c6833");
const OURO = rampa("#4a3410", "#8a6418", "#cc9a2c", "#f4cc50", "#fff0a0");

const solido = mapa("3-2-direita/1"), LUZ = 214;

// ------------------------------------------------------------ 1. a água, com a luz que desce em feixes
const feixe = (x, y) => { const u = x - LUZ - (y - 20) * 0.16; let k = 0; for (const [c, l, f] of [[-96, 15, 0.5], [-40, 26, 0.9], [22, 18, 0.7], [78, 30, 0.8], [140, 14, 0.4]]) k = Math.max(k, f * smooth(l * (0.7 + y / 420), l * 0.3, Math.abs(u - c * (0.5 + y / 380)))); return k * smooth(330, 60, y); };
const fundoDaAgua = new Tela(W, H).cada((x, y) => tom(AGUA, degrau(clamp(0.2 + 0.34 * Math.exp(-(((x - LUZ) / 170) ** 2) - ((y - 60) / 190) ** 2) + 0.26 * feixe(x, y) + 0.24 * Math.exp(-(((x - 236) / 90) ** 2) - ((y - 330) / 70) ** 2) + 0.07 * fbm(x / 50, y / 40, 1701), 0, 0.88), 20, x, y)));

// ------------------------------------------------------------ 2. atrás: colunas partidas, um arco e um rosto de pedra
const fundo = new Tela(W, H), longe = (c, y, k) => mix(c, tom(AGUA, 0.34 + 0.2 * smooth(300, 40, y)), k);
const coluna = (x, l, y0, y1, k, s) => { for (let y = y0; y < y1; y++) for (let u = -l; u < l; u++) { const q = u / l, dente = y < y0 + 7 * (0.5 + 0.5 * noise((x + u) / 4, s)); if (dente) continue; const e = (Math.abs(u) % 7 < 1.4 ? -0.16 : 0) + ((y - y0) % 46 < 2 ? -0.2 : 0); fundo.px(x + u, y, longe(tom(PEDRA, clamp(0.6 - 0.34 * q + e + 0.07 * noise2((x + u) / 3, y / 4, s), 0, 0.999)), y, k)); } };
coluna(96, 15, 96, H, 0.42, 1711); coluna(158, 13, 176, H, 0.56, 1712); coluna(330, 15, 40, H, 0.46, 1713); coluna(404, 19, 118, H, 0.3, 1714); coluna(42, 17, 20, H, 0.36, 1715);
for (const [x, y, l] of [[330, 40, 24], [42, 20, 26], [404, 118, 27]]) for (let v = 0; v < 14; v++) for (let u = -l + (v > 6 ? v - 6 : 0); u < l - (v > 6 ? v - 6 : 0); u++) fundo.px(x + u, y - 8 + v, longe(tom(PEDRA, 0.76 - 0.03 * v - 0.2 * (u / l)), y, 0.3));
// o rosto: testa, nariz, olhos fechados e a boca coberta de lodo
for (let y = 130; y < 300; y++) for (let x = 200; x < 292; x++) {
  const u = (x - 246) / 44, v = (y - 214) / 84, d = u * u + v * v; if (d > 1 + 0.05 * noise(Math.atan2(v, u) * 5, 1721)) continue;
  const nariz = Math.abs(u) < 0.13 + 0.05 * v && v > -0.34 && v < 0.24, sobra = Math.abs(v + 0.3 + 0.16 * Math.cos(u * 4)) < 0.05 && Math.abs(u) > 0.14, olho = Math.abs(v + 0.12 - 0.1 * Math.cos((Math.abs(u) - 0.42) * 7)) < 0.028 && Math.abs(Math.abs(u) - 0.42) < 0.22, boca = Math.abs(v - 0.46 - 0.05 * Math.cos(u * 5)) < 0.035 && Math.abs(u) < 0.34;
  const k = 0.56 + 0.3 * Math.sqrt(Math.max(0, 1 - d)) - 0.2 * u - 0.14 * v + (nariz ? 0.12 - 0.5 * u : 0) - (sobra ? 0.2 : 0) - (olho ? 0.34 : 0) - (boca ? 0.32 : 0) - (Math.abs(v + 0.12) < 0.12 && Math.abs(Math.abs(u) - 0.42) < 0.24 ? 0.08 : 0) + 0.07 * noise2(x / 5, y / 5, 1722) - (noise2(x / 9 + y / 22, y / 30, 1723) > 0.5 ? 0.16 : 0);
  fundo.px(x, y, longe(tom(PEDRA, clamp(k, 0, 0.999)), y, 0.5));
}
mato(fundo, 60, 470, () => H, 74, (k, x, y) => longe(tom(PEDRA, 0.3 + 0.3 * k), y, 0.4), { semente: 1724, falha: 0.72, inclina: 0.22, tufo: 26 });

// ------------------------------------------------------------ 3. o que é sólido: barrancos com capim e uma laje caída
const blocos = new Tela(W, H), viva = massa(solido, { semente: 1731, lado: 2, desce: 4, come: 2 });
rochas(blocos, [0, 0, W, H], (x, y) => viva.acima(x, y) > 0, { semente: 1732, pedra: TERRA, tam: [15, 12], base: 0.34, luz: (x, y) => 0.4 * smooth(10, 0, viva.acima(x, y)) - 0.3 * smooth(8, 40, viva.acima(x, y)) - 0.24 * smooth(330, 360, y) });
rochas(blocos, [234, 232, 306, 272], (x, y) => viva.acima(x, y) > 0, { semente: 1733, pedra: PEDRA, tam: [22, 12], base: 0.6, luz: (x, y) => (viva.acima(x, y) < 3 ? 0.24 : 0) - 0.14 * smooth(6, 1, viva.abaixo(x, y)) });
for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const a = viva.acima(x, y); if (a > 0 && a < 5 && y > 20) blocos.px(x, y, tom(TERRA, clamp(0.98 - 0.12 * a - 0.2 * rand(x, y, 1734), 0, 0.999))); }
const plantas = new Tela(W, H), planta = (x, y, k) => plantas.px(x, y, tom(AGUA, clamp(k, 0, 0.999)));
for (const [x0, x1, y] of [[2, 70, 252], [74, 154, 300], [158, 206, 336], [266, 380, 336], [386, 466, 264]]) mato(plantas, x0, x1, () => y - 1, 15, (k) => tom(TERRA, 0.42 + 0.56 * k), { semente: 1740 + x0, falha: 0.36, tufo: 9 });
for (const [x, y, a, c] of [[82, 300, 44, 1], [92, 300, 58, 1.2], [104, 300, 36, 0.8], [392, 264, 52, 1], [404, 264, 40, -1], [452, 264, 66, 1.1], [350, 336, 50, -1], [362, 336, 70, 1], [374, 336, 44, 1.1], [180, 336, 38, -1], [28, 252, 34, 1]]) lamina(planta, x, y, -Math.PI / 2 - 0.1 * c, a, 4.4, 0.7 * c, 0.34);
for (let i = 0; i < 9; i++) { const x = 20 + 52 * i + 20 * rand(i, 1741), n = 20 + 46 * rand(i, 1742); for (let v = 0; v < n; v++) for (let u = 0; u < 2; u++) plantas.px(x + u + 3 * Math.sin(v / 9 + i), v, tom(AGUA, 0.1 + 0.18 * (v / n))); }

// ------------------------------------------------------------ 4. o baú aberto, as moedas e quem toma conta dele
const BAU = { k: hex("#0a1a14"), m: hex("#5a4426"), M: hex("#7e6236"), d: hex("#3a2c1a"), f: hex("#5c8c7c"), F: hex("#8cc4a8"), o: OURO[3], O: OURO[2], b: OURO[4], e: hex("#143024") };
desenho(plantas, [
  "......kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.....", "....kkFFkmmmmmmmmmmmmmmmmmmmmmmmmmmkFFkk....", "...kFFfkMMMMMMMMMMMMMMMMMMMMMMMMMMMMkfFFk...", "..kFffkmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmkffFk..", "..kFfkddddddddddddddddddddddddddddddddkfFk..", "..kFfkMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMkfFk..", "..kFfkmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmkfFk..", "..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..", "..keeeeeeeeeeeoeeeeeeeoeeeeeeeeoeeeeeeeeek..", "..keeeoeeeooeobooeeeoobooeeeoeobooeeeoeeek..", "..keoobooobbooOooboobbOooboooboOOooobooeek..", ".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.", ".kFFfkMMMMMMMMMMMMMkFFFFkMMMMMMMMMMMMMkfFFk.", ".kFffkmmmmmmmmmmmmmkFkkFkmmmmmmmmmmmmmkffFk.", ".kFffkddddddddddddddkFkkFkdddddddddddddkffFk", ".kFffkMMMMMMMMMMMMMkFkkFkMMMMMMMMMMMMMkffFk.", ".kFffkmmmmmmmmmmmmmkFFFFkmmmmmmmmmmmmmkffFk.", ".kFffkddddddddddddddkkkkdddddddddddddddkffFk", ".kFFfkMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMkfFFk.", ".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.",
], BAU, 212, 317);
for (let i = 0; i < 34; i++) { const x = 190 + rand(i, 1751) * 94, y = 334 + rand(i, 1752) * 4; plantas.px(x, y, OURO[2 + (i % 3)]); plantas.px(x + 1, y, OURO[3]); }
iluminar(plantas, 234, 322, 46, OURO[4], 0.5, { base: 0.2 }); iluminar(blocos, 234, 322, 90, OURO[3], 0.4, { base: 0.1 });
iluminar(blocos, LUZ + 10, 40, 330, hex("#5cee92"), 0.3, { base: 0.08 });
const bolhas = folhaDeQuadros(1, 1, [0, 0, 9, 9], () => { const t = new Tela(9, 9); for (let a = 0; a < TAU; a += 0.1) t.px(4.5 + 3.6 * Math.cos(a), 4.5 + 3.6 * Math.sin(a), rgba(AGUA[8], 0.8)); t.px(3, 3, AGUA[8]); t.px(4, 2, AGUA[8]); return t; });
const veu = new Tela(W, H).cada((x, y) => rgba(AGUA[4], 0.14 + 0.1 * degrau(feixe(x, y), 6, x, y)));

salvarCena("3-2-direita/1", "Fundo do Lago", { agua: fundoDaAgua, fundo, blocos, plantas, bolhas, alma: assombracao(AGUA.slice(3), 1761), veu }, {
  pista: "Desça até a água, embaixo do aqueduto, e procure uma porta à direita",
  atras: [
    { tipo: "imagem", arquivo: "agua" },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "alma", quadros: 8, porSegundo: 5, em: [[300, 150, 0]], voo: { x: -190, y: 24, dura: 34, pausa: 6, balanco: 8 } },
    { tipo: "quadros", arquivo: "alma", quadros: 8, porSegundo: 5, em: [[104, 214, 9]], voo: { x: 60, y: -20, dura: 40, pausa: 3, balanco: 6 } },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "plantas" },
    { tipo: "luzes", cor: "f4cc50", forca: 0.45, treme: 0.1, em: [[234, 324, 42]] },
  ],
  frente: [
    { tipo: "imagem", arquivo: "veu", pulso: [0.7, 1, 6] },
    { tipo: "quadros", arquivo: "bolhas", quadros: 1, porSegundo: 1, em: [[120, 300, 0], [398, 260, 3.4], [258, 306, 5.1]], voo: { x: 8, y: -290, dura: 9, pausa: 2, balanco: 3 } },
    { tipo: "particulas", n: 46, semente: 131, area: [14, 10, 452, 330], vx: 1, vy: -8, balanco: [6, 3], tamanho: [1, 2], cores: ["5cee92", "b0ffc4", "34cc78"], pisca: 3, halo: 4, forca: 0.8 },
  ],
});
