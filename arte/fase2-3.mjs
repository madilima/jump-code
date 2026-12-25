// Pinta o cenário da fase 2-3: uma mata azul ao luar, pegando fogo por baixo, com a teia da aranha no alto.
//   node arte/fase2-3.mjs            grava as camadas em src/main/resources/cenario/2-3
//   node arte/fase2-3.mjs previa.png grava também uma prévia

import { H, TAU, Tela, W, cabo, clamp, degrau, fbm, folhaDeQuadros, hex, iluminar, lerp, mapa, mix, noise, noise2, rampa, rand, rgba, salvarCena, smooth, tom } from "./pincel.mjs";
import { cascaDe, fileira, galhada, mato, pintaGalhos, toco, tora } from "./mata.mjs";

const AR = rampa("#0f1c33", "#152842", "#1d3753", "#274a67", "#345f7c", "#457892", "#5c93a9", "#7db0c0", "#a5cdd4", "#d3ebe6");
const FOGO = rampa("#4a1412", "#8a2a14", "#c84c18", "#f07a1e", "#ffa832", "#ffd55c", "#fff4b8");
const CASCA = rampa("#05040b", "#0b0913", "#13111f", "#1d1b2e", "#2b283f", "#3e3952", "#585068", "#7d7085", "#ab9aa6");
const MIOLO = rampa("#2a1a1c", "#51302a", "#864f38", "#bf7d4d", "#e8b272", "#ffe0a6");
const SEDA = rampa("#5d7690", "#8ba6b8", "#bcd2da", "#e6f3f3", "#ffffff");

const solido = mapa("2-3"), LUA = [404, 58];

// ------------------------------------------------------------ 1. o luar e as árvores na fumaça
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - LUA[0], y + 0.5 - LUA[1]);
  if (d < 21) return tom(AR, degrau(0.99 - (noise2(x / 6, y / 6, 501) > 0.2 ? 0.1 : 0) - 0.05 * (d > 18), 12, x, y));
  return tom(AR, degrau(clamp(0.2 + 0.3 * smooth(330, 60, y) + 0.4 * Math.exp(-(d - 21) / 46) + 0.12 * fbm(x / 46, y / 34, 502) + 0.05 * noise(x / 10, 503), 0, 0.999), 20, x, y));
});
/** O clarão do fogo sobe do chão e tinge as árvores. */
const brasa = (c, x, y, f = 1) => mix(c, tom(FOGO, 0.3 + 0.4 * smooth(270, 360, y)), degrau(f * 0.8 * smooth(236, 366, y + 14 * noise(x / 26, 504)), 9, x, y));
const mata = new Tela(W, H), nevoa = (k, f) => (u, v, x, y) => brasa(tom(AR, degrau(clamp(k + 0.1 * smooth(300, 60, y) - 0.04 * u, 0, 0.999), 18, x, y)), x, y, f);
fileira(mata, nevoa(0.34, 0.9), { semente: 51, n: 13, base: 338, raio: [5, 9], comp: [90, 140], nivel: 4, pula: (x) => Math.abs(x - LUA[0]) < 26 });
fileira(mata, nevoa(0.2, 0.8), { semente: 52, n: 8, base: 350, raio: [9, 14], comp: [90, 140], nivel: 5, pula: (x) => Math.abs(x - LUA[0]) < 40 });

// ------------------------------------------------------------ 2. atrás: os troncos queimados descem até o chão em brasa
const fundo = new Tela(W, H);
/** Casca com o lado de baixo aceso: rachaduras de brasa que somem para cima. */
const queimada = (s, base, y0, y1) => { const c = cascaDe(CASCA, { semente: s, lado: 1, base, forca: 0.22 }); return (u, v, x, y, r) => { const calor = smooth(y0, y1, y + 10 * noise(x / 9, s)), racha = Math.abs(noise2(x / 6, y / 13, s + 3)); return calor > 0.1 && racha < 0.075 * calor ? tom(FOGO, 0.3 + 0.5 * calor) : brasa(c(u, v, x, y, r), x, y, 0.6); }; };
pintaGalhos(fundo, galhada(36, 372, -1.5, 150, 24, { semente: 511, nivel: 5, torto: 0.35, raizes: 6 }), queimada(512, 0.2, 250, 340));
pintaGalhos(fundo, galhada(462, 372, -1.7, 140, 20, { semente: 513, nivel: 5, torto: 0.4, raizes: 6 }), queimada(514, 0.2, 250, 340));
for (const [x, y, r, s] of [[312, 286, 20, 1], [408, 226, 19, 2], [264, 154, 18, 3]]) {
  const pe = queimada(520 + s, 0.17, 230, 350);
  for (let v = y; v < H; v++) { const l = r * (1 + 0.5 * smooth(320, 366, v) ** 2) + 1.5 * noise(v / 9, 525 + s), cx = x + 3 * noise(v / 60, 528 + s); for (let u = Math.floor(cx - l); u <= cx + l; u++) fundo.px(u, v, pe((u + 0.5 - cx) / l, 0, u, v, 9)); }
}
for (const [x, y, a, c, r, s] of [[296, 262, 2.6, 30, 4, 1], [330, 276, -0.5, 26, 3, 2], [390, 214, -2.6, 34, 4, 3], [428, 200, -0.6, 30, 3, 4], [246, 140, 2.8, 26, 3, 5], [284, 128, -0.3, 30, 3, 6]]) pintaGalhos(fundo, galhada(x, y, a, c, r, { semente: 530 + s, nivel: 3, torto: 0.7 }), queimada(531, 0.26, 300, 360));
// o galho de onde a teia sai, com casulos pendurados
pintaGalhos(fundo, [...galhada(66, 40, -0.05, 170, 9, { semente: 541, nivel: 4, torto: 0.25 }), ...galhada(196, 52, -0.4, 70, 5, { semente: 542, nivel: 3, torto: 0.5 })], queimada(543, 0.24, 300, 360));
for (const [x, y, alto, s] of [[86, 96, 17, 1], [218, 92, 14, 2], [66, 132, 12, 3]]) {
  cabo(fundo, x, 40, x, y, SEDA[1]);
  for (let v = 0; v < alto; v++) { const l = 5.4 * Math.sin((Math.PI * (v + 1.5)) / (alto + 2)); for (let u = Math.ceil(-l); u < l; u++) fundo.px(x + u, y + v, tom(SEDA, 0.62 - 0.07 * u + 0.16 * Math.sin((v + 0.6 * u) * 1.5 + s))); }
}
// a teia: fios que irradiam e se ligam em espiral
const teia = (t, cx, cy, raio, fios, voltas, a0, a1, s) => {
  const q = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)], ang = (i) => lerp(a0, a1, i / fios) + 0.05 * (rand(i, s) - 0.5), alcance = (i) => raio * (0.8 + 0.25 * rand(i, s, 1));
  for (let i = 0; i <= fios; i++) cabo(t, cx, cy, ...q(ang(i), alcance(i)), rgba(SEDA[2], 0.75));
  for (let k = 1; k <= voltas; k++) for (let i = 0; i < fios; i++) cabo(t, ...q(ang(i), (alcance(i) * k) / (voltas + 0.6)), ...q(ang(i + 1), (alcance(i + 1) * k) / (voltas + 0.6)), rgba(SEDA[1], 0.7), -2.5);
};
teia(fundo, 150, 62, 86, 9, 6, 0.12, Math.PI - 0.12, 551);
teia(fundo, 0, 0, 74, 6, 6, 0.05, Math.PI / 2 - 0.05, 552);
teia(fundo, W, 0, 58, 5, 5, Math.PI / 2 + 0.1, Math.PI - 0.1, 553);

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H);
tora(blocos, [156, 300, 216, 324], CASCA, MIOLO, { semente: 561, base: 0.42 });
for (const [x0, y0, x1, y1, s] of [[288, 240, 336, 288, 1], [384, 168, 432, 228, 2], [240, 96, 288, 156, 3]]) toco(blocos, [x0, y0, x1, y1], CASCA, MIOLO, { semente: 565 + s, lado: 1, base: 0.4 });
// o covil: o galho grosso coberto de seda
tora(blocos, [96, 38, 204, 60], CASCA, MIOLO, { semente: 571, base: 0.4 });
for (let x = 92; x < 209; x++) {
  const alto = 5 + 3.4 * noise(x / 9, 572) + 2.4 * noise(x / 3.3, 573), pinga = rand(x, 574) < 0.16 ? 4 + 13 * rand(x, 575) : 0;
  for (let y = 0; y < alto + pinga; y++) blocos.px(x, 36 + y, y > alto ? rgba(SEDA[1], 0.75) : tom(SEDA, 0.95 - 0.09 * y + 0.16 * noise2(x / 3, y / 2, 576)));
}
for (let i = 0; i < 26; i++) { const x = 98 + rand(i, 577) * 100; cabo(blocos, x, 40, x + 14 * (rand(i, 578) - 0.5), 59, rgba(SEDA[1], 0.6)); }
blocos.cada((x, y, c) => (c && y > 60 && (x < 96 || x >= 204 || y > 78) && !solido(x, y) && y < 90 ? 0 : undefined));
// brasas nas rachaduras de baixo de cada tronco
const queima = [[156, 300, 216, 324], [288, 240, 336, 288], [384, 168, 432, 228], [240, 96, 288, 156]];
for (const [x0, y0, x1, y1] of queima) for (let y = y0 + 8; y < y1; y++) for (let x = x0; x < x1; x++) { const calor = smooth(y0 + 6, y1, y) * (0.4 + 0.6 * smooth(90, 320, y)), racha = Math.abs(noise2(x / 5, y / 8, 581)); if (racha < 0.09 * calor) blocos.px(x, y, tom(FOGO, 0.4 + 0.5 * calor)); }
iluminar(blocos, LUA[0], LUA[1], 260, hex("#7fc4d8"), 0.4, { base: 0.1 });
for (const [x, y] of [[186, 350], [312, 340], [408, 330]]) iluminar(blocos, x, y, 130, hex("#ff8a2a"), 0.7, { base: 0.1 });

// ------------------------------------------------------------ 4. o fogo: línguas em oito quadros, e o chão que brilha
const chamas = folhaDeQuadros(8, 4, [0, 0, 96, 76], (i) => {
  const t = new Tela(96, 76), f = (TAU * i) / 8;
  for (let x = 0; x < 96; x++) {
    const borda = Math.sin((Math.PI * (x + 0.5)) / 96) ** 0.55, a = (TAU * x) / 96;
    const alto = 62 * borda * clamp(0.42 + 0.24 * Math.sin(3 * a + f) + 0.17 * Math.sin(7 * a - 2 * f + 1) + 0.13 * Math.sin(13 * a + 3 * f + 2));
    for (let v = 0; v < alto; v++) { const k = v / alto; t.px(x, 75 - v, rgba(tom(FOGO, clamp(0.98 - 0.85 * k ** 0.8 + 0.12 * Math.sin(x / 2.3 + v / 3 - f)), 0), k > 0.7 && rand(x, v, i) < (k - 0.7) * 2.2 ? 0 : 1)); }
  }
  return t;
});
const cinza = new Tela(W, H);
mato(cinza, 0, W, () => H + 2, 26, (k) => tom(CASCA, 0.02 + 0.1 * k), { semente: 591, falha: 0.25, tufo: 19 });

salvarCena("2-3", "Mata em Brasas", { ceu, mata, fundo, blocos, chamas, cinza }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "mata" },
    { tipo: "quadros", arquivo: "chamas", quadros: 8, colunas: 4, porSegundo: 9, em: [[-30, 292, 0], [96, 296, 0.37], [196, 298, 0.7], [330, 294, 0.2]] },
    { tipo: "luzes", cor: "ff7a1e", forca: 0.36, treme: 0.16, em: [[20, 350, 120], [140, 356, 130], [250, 356, 130], [380, 350, 130]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "chamas", quadros: 8, colunas: 4, porSegundo: 10, em: [[30, 306, 0.5], [262, 308, 0.1], [400, 304, 0.62]] },
    { tipo: "imagem", arquivo: "blocos" },
  ],
  frente: [
    { tipo: "quadros", arquivo: "chamas", quadros: 8, colunas: 4, porSegundo: 11, em: [[-44, 326, 0.3], [116, 330, 0], [206, 332, 0.55], [346, 328, 0.8]] },
    { tipo: "imagem", arquivo: "cinza" },
    { tipo: "particulas", n: 46, semente: 31, area: [0, 0, 480, 350], vx: 8, vy: -26, balanco: [9, 2], tamanho: [1, 2], cores: ["ffa832", "f07a1e", "ffd55c"], pisca: 1, halo: 5, forca: 0.9, soma: true },
  ],
});
