// Pinta o cenário da fase 2-3: uma mata azul ao luar, pegando fogo por baixo, com a teia da aranha no alto.
//   node arte/fase2-3.mjs            grava as camadas em src/main/resources/cenario/2-3
//   node arte/fase2-3.mjs previa.png grava também uma prévia

import {
  cabo, clamp, degrau, fbm, folhaDeQuadros, H, hex, iluminar, lerp, mapa, mix, noise, noise2, nuvem, pisos, rampa, rand, rgba, salvarCena, smooth,
  TAU, Tela, tom, W,
} from "./pincel.mjs";
import { cascaDe, fileira, galhada, mato, pintaGalhos, toco, tora } from "./mata.mjs";
import { ceuEmFaixas, sombraDe } from "./pecas.mjs";

const AR = rampa("#0f1c33", "#152842", "#1d3753", "#274a67", "#345f7c", "#457892", "#5c93a9", "#7db0c0", "#a5cdd4", "#d3ebe6");
const FOGO = rampa("#4a1412", "#8a2a14", "#c84c18", "#f07a1e", "#ffa832", "#ffd55c", "#fff4b8");
const CASCA = rampa("#05040b", "#0b0913", "#13111f", "#1d1b2e", "#2b283f", "#3e3952", "#585068", "#7d7085", "#ab9aa6");
const MIOLO = rampa("#2a1a1c", "#51302a", "#864f38", "#bf7d4d", "#e8b272", "#ffe0a6");
const SEDA = rampa("#5d7690", "#8ba6b8", "#bcd2da", "#e6f3f3", "#ffffff");

const solido = mapa("2-3/2"), LUA = [404, 58];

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

salvarCena("2-3/2", "Mata em Brasas", { ceu, mata, fundo, blocos, chamas, cinza }, {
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

// ============================================================ o primeiro andar: a mata queimada
{
  const [alto, direita, tronco, meio, baixo] = pisos("2-3/1"), f = new Tela(W, H), b = new Tela(W, H), fumo = ceuEmFaixas(new Tela(W, H), [...AR.slice(0, 5), hex("#5a5068"), hex("#8a4a4a"), hex("#c8562e"), hex("#f08a2e")], { y1: 372, curva: 1.25, ruido: 0.12, semente: 1601 });
  for (const [cx, y, l, a, s] of [[120, 130, 240, 60, 1602], [350, 100, 260, 54, 1603], [250, 200, 260, 50, 1604]]) nuvem((X, Y, k, q) => { if (q > 0.06) fumo.px(X, Y, mix(fumo.ler(X, Y) || AR[2], mix(AR[1], FOGO[0], smooth(90, 210, Y)), 0.34 + 0.3 * k)); }, cx, y, l, a, { n: 15, semente: s });
  const vulto = (k) => (u, v, x, y) => mix(tom(CASCA, k), FOGO[2], degrau(0.5 * smooth(150, 340, y) * (0.6 + 0.4 * u), 6, x, y));
  fileira(f, vulto(0.44), { semente: 1611, n: 15, base: 350, raio: [4, 8], comp: [60, 100], nivel: 4 }); fileira(f, vulto(0.22), { semente: 1612, n: 9, base: 356, raio: [7, 13], comp: [80, 120], nivel: 5 });
  // o chão em brasa e os troncos que ainda ardem por dentro
  const chao2 = (x) => 330 + 8 * noise(x / 40, 1621) + 4 * noise(x / 11, 1622); for (let x = 0; x < W; x++) for (let y = Math.round(chao2(x)); y < H; y++) { const v = y - chao2(x), fenda = Math.abs(noise2(x / 9, y / 5, 1623)) < 0.09; f.px(x, y, fenda ? tom(FOGO, 0.5 + 0.3 * rand(x, y, 1624)) : tom(CASCA, clamp(0.3 - 0.012 * v + 0.1 * noise2(x / 5, y / 3, 1625)))); }
  const vivo = (s, base) => { const c = cascaDe(CASCA, { semente: s, lado: 1, base, forca: 0.24 }); return (u, v, x, y, r) => { const fenda = r > 5 && Math.abs(noise2(x / 5, y / 16, s + 3)) < 0.07; return fenda ? tom(FOGO, 0.4 + 0.4 * smooth(80, 330, y)) : mix(c(u, v, x, y, r), FOGO[2], degrau(0.3 * smooth(190, 340, y) * clamp(0.5 + u), 5, x, y)); }; };
  for (const [x, a, c, r, s, n] of [[46, -1.5, 120, 22, 1631, 6], [448, -1.66, 130, 24, 1632, 6], [330, -1.4, 100, 12, 1633, 5]]) pintaGalhos(f, galhada(x, H - 14, a, c, r, { semente: s, nivel: n, torto: 0.4, raizes: 4 }), vivo(s, 0.34));
  // onde se pisa: um tronco partido e em pé, tocos pendurados na fumaça e uma tora
  toco(b, [tronco.x0, tronco.y, tronco.x1, H], CASCA, MIOLO, { semente: 1641, lado: 1, base: 0.44, abre: 0, quebrado: 0 });
  for (const [p, s] of [[alto, 1642], [direita, 1643], [meio, 1644], [baixo, 1645]]) { tora(b, [p.x0, p.y, p.x1, p.base], CASCA, MIOLO, { semente: s, lado: 1 }); sombraDe(f, p, 0.4, 12, CASCA[0]); }
  for (const [p, x] of [[alto, 330], [direita, 440], [meio, 330], [baixo, 440]]) pintaGalhos(f, [[x, p.y + 40, 6, (p.x0 + p.x1) / 2, p.y + 16, 5]], vivo(x + p.y, 0.3));
  b.cada((x, y, c) => (c && Math.abs(noise2(x / 6, y / 14, 1651)) < 0.05 && y > 60 ? tom(FOGO, 0.36 + 0.4 * smooth(60, 330, y) + 0.1 * rand(x, y, 1652)) : c ? mix(c, FOGO[2], degrau(0.26 * smooth(200, 350, y), 5, x, y)) : 0));
  for (const [x, y, r] of [[192, 214, 54], [282, 210, 40], [402, 306, 60]]) { iluminar(f, x, y, r, hex("#ff7a2a"), 0.5, { base: 0.1 }); iluminar(b, x, y, r, hex("#ff7a2a"), 0.36, { base: 0.1 }); }
  salvarCena("2-3/1", "Mata em Brasas", { ceu: fumo, fundo: f, blocos: b, chamas, cinza }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" },
      { tipo: "quadros", arquivo: "chamas", quadros: 8, colunas: 4, porSegundo: 9, em: [[-30, 296, 0.2], [70, 300, 0.57], [230, 298, 0.1], [330, 300, 0.4]] },
      { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ff7a2a", forca: 0.4, treme: 0.3, em: [[60, 330, 90], [280, 336, 90], [420, 330, 90]] },
      { tipo: "particulas", soma: true, n: 50, semente: 147, area: [0, 0, 480, 350], vx: 6, vy: -30, balanco: [14, 6], tamanho: [1, 2], cores: ["ffa832", "f07a1e", "ffd55c"], pisca: 2.4, halo: 5, forca: 0.9 },
    ],
    frente: [{ tipo: "quadros", arquivo: "chamas", quadros: 8, colunas: 4, porSegundo: 10, em: [[-44, 330, 0.3], [130, 334, 0.8], [360, 332, 0.5]] }, { tipo: "particulas", soma: true, n: 10, semente: 190, area: [0, 0, 480, 360], vx: 9, vy: -44, balanco: [16, 8], tamanho: [1, 2], cores: ["ffd55c", "f07a1e"], pisca: 2, halo: 6, forca: 0.8 }],
  });
}
