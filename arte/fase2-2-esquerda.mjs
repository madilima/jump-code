// Pinta a sala secreta à esquerda da fase 2-2: o oco de uma árvore velha, onde uma coruja guarda os livros da floresta.
//   node arte/fase2-2-esquerda.mjs            grava as camadas em src/main/resources/cenario/2-2-esquerda
//   node arte/fase2-2-esquerda.mjs previa.png grava também uma prévia

import { H, Tela, W, cabo, clamp, degrau, fbm, folhaDeQuadros, hex, iluminar, lerp, mapa, massa, mix, musgo, noise, noise2, poligono, rampa, rand, rgba, salvarCena, smooth, tom } from "./pincel.mjs";
import { contorno, elipse, esculpe, linha, membro } from "./escultura.mjs";
import { cascaDe, galhada, pintaGalhos } from "./mata.mjs";

const OCO = rampa("#0e0809", "#1a100e", "#291913", "#3c251a", "#543522", "#70492c", "#93643b", "#bb8a50", "#e2b974");
const LUAR = rampa("#0c3038", "#12504f", "#1c7a70", "#36a890", "#72d6b4", "#c2f6dc");
const MADEIRA = rampa("#150c0b", "#281812", "#40281a", "#5c3b24", "#7c5231", "#a07044", "#c89a62", "#ecc88e");
const COGUMELO = rampa("#140c30", "#241650", "#3c2478", "#5c389c", "#8456ba", "#b080d4", "#dcb4ec", "#fbeafe");
const PE = rampa("#3a3050", "#5c5074", "#867a9c", "#b2a8c2", "#dcd4e2", "#fbf6fa");
const MUSGO = rampa("#0c1c18", "#143028", "#204a38", "#346a48", "#54905a", "#86b872", "#c4e09a");
const LUME = rampa("#7a3418", "#c46a24", "#f2a43c", "#ffd46c", "#fff3bc", "#fffdf2");
const CAPAS = [rampa("#3a1018", "#6e1e28", "#a83a38", "#d8705a"), rampa("#10243e", "#1e4468", "#346e96", "#6aa6c4"), rampa("#12301e", "#22563a", "#3c8258", "#7ab886"), rampa("#3a2408", "#6e4a14", "#a87a28", "#deb45a"), rampa("#2a1440", "#4a2a6a", "#74509a", "#a888c8")];

const solido = mapa("2-2-esquerda/1"), VELA = [186, 268], JANELA = [392, 78];

// ------------------------------------------------------------ 1. a madeira por dentro, com os nós e uma janela para a mata
const NOS = [[300, 60, 30], [196, 96, 20], [330, 214, 24], [30, 60, 22]];
const fundo = new Tela(W, H).cada((x, y) => {
  let fio = x + 9 * noise(y / 46, 1401) + 3 * noise(y / 13, 1402), k = 0.3;
  for (const [a, b, r] of NOS) { const d = Math.hypot(x - a, (y - b) * 0.62), f = Math.exp(-((d / r) ** 2)); fio = lerp(fio, a + d * 1.6, f); k -= 0.16 * Math.exp(-((d / (r * 0.3)) ** 2)); }
  const risca = noise2(fio / 2.6, y / 70, 1403);
  return tom(OCO, degrau(clamp(k + 0.1 * noise2(fio / 9, y / 90, 1404) + (risca < -0.26 ? -0.12 : risca > 0.3 ? 0.07 : 0) - 0.2 * smooth(190, 240, Math.abs(x - 240)) - 0.1 * smooth(60, 0, y), 0, 0.999), 24, x, y));
});
for (let y = 24; y < 134; y++) for (let x = 334; x < 450; x++) {
  const a = Math.atan2(y - JANELA[1], x - JANELA[0]), d = Math.hypot(x - JANELA[0], y - JANELA[1]) / (40 + 4 * Math.sin(3 * a + 1) + 2 * Math.sin(7 * a));
  if (d < 0.84) fundo.px(x, y, tom(LUAR, degrau(clamp(0.44 + 0.5 * Math.exp(-Math.hypot(x - 382, y - 66) / 26) + 0.14 * fbm(x / 14, y / 14, 1405), 0, 0.999), 14, x, y)));
  else if (d < 1.14) fundo.px(x, y, tom(OCO, 0.5 - 0.34 * Math.cos(a - 0.9) * (d - 0.4) + (Math.round(d * 30) % 3 === 0 ? -0.12 : 0)));
}
{ const mata = new Tela(W, H); pintaGalhos(mata, [...galhada(372, 140, -1.4, 50, 5, { semente: 1406, nivel: 4 }), ...galhada(414, 140, -1.8, 44, 4, { semente: 1407, nivel: 4 })], () => LUAR[0]); for (let y = 30; y < 126; y++) for (let x = 340; x < 446; x++) { const a = Math.atan2(y - JANELA[1], x - JANELA[0]); if (mata.ler(x, y) && Math.hypot(x - JANELA[0], y - JANELA[1]) < 0.84 * (40 + 4 * Math.sin(3 * a + 1) + 2 * Math.sin(7 * a))) fundo.px(x, y, mix(LUAR[0], LUAR[1], 0.4)); } }

// ------------------------------------------------------------ 2. a estante até o alto, a poltrona, a mesa e o cogumelo
const livros = (x0, x1, y1, alto, s) => {
  for (let x = x0, i = 0; x < x1 - 3; i++) {
    const l = 3 + Math.floor(4 * rand(i, s)), h = Math.round(alto * (0.66 + 0.3 * rand(i, s, 1))), c = CAPAS[Math.floor(5 * rand(i, s, 2))], tomba = rand(i, s, 3) < 0.1 ? 0.25 : 0;
    if (rand(i, s, 4) < 0.08) { x += l + 2; continue; }
    for (let v = 0; v < h; v++) for (let u = 0; u < l && x + u < x1; u++) fundo.px(x + u + tomba * v, y1 - 1 - v, tom(c, 0.62 - (u === l - 1 ? 0.34 : 0) + (u === 0 ? 0.16 : 0) + (v === h - 1 ? 0.2 : 0) + (v === Math.round(h * 0.7) || v === Math.round(h * 0.7) - 2 ? 0.34 : 0)));
    x += l + (tomba ? 5 : 0);
  }
};
for (let y = 130; y < 312; y++) for (let x = 62; x < 130; x++) fundo.px(x, y, tom(MADEIRA, x < 66 || x > 125 ? 0.5 - 0.07 * (x < 66 ? x - 62 : x - 126) : 0.1));
for (let i = 0; i < 6; i++) { const y = 160 + i * 30; livros(67, 125, y, 26, 1411 + i); for (let v = 0; v < 4; v++) for (let x = 64; x < 128; x++) fundo.px(x, y + v, tom(MADEIRA, 0.66 - 0.14 * v)); }
for (let y = 200; y < 312; y++) for (let x = 14; x < 58; x++) if (y > 206 - 5 * noise(x / 8, 1417)) { // livros empilhados no canto
  const f = Math.floor((312 - y) / 7), v = (312 - y) % 7, d = 5 * (rand(f, 1418) - 0.5), l = 17 + 5 * rand(f, 1419); if (y > 228 && Math.abs(x - 36 - d) < l) fundo.px(x, y, v === 0 ? OCO[0] : Math.abs(x - 36 - d) > l - 2 || v === 6 || v === 1 ? tom(CAPAS[f % 5], 0.7 - 0.06 * v) : tom(PE, 0.62 + 0.1 * (v % 2)));
}
// a mesinha com a vela e um livro aberto, e a poltrona
for (let y = 280; y < 312; y++) for (let u = -3; u <= 3; u++) fundo.px(186 + u + (y > 304 ? u * (y - 304) * 0.4 : 0), y, tom(MADEIRA, 0.5 - 0.07 * u));
for (let v = 0; v < 6; v++) for (let u = -24; u <= 24; u++) if (v < 3 || Math.abs(u) < 21) fundo.px(186 + u, 275 + v, tom(MADEIRA, 0.84 - 0.12 * v));
for (let v = 0; v < 11; v++) for (let u = -2; u <= 2; u++) fundo.px(186 + u, 264 + v, tom(PE, 0.9 - 0.12 * (u + 2) + (v < 2 ? 0.1 : 0)));
for (const s of [-1, 1]) for (let u = 0; u < 11; u++) for (let v = 0; v < 3; v++) fundo.px(203 + s * u, 272 + v - (u < 8 ? 1 : 0) - (u > 1 && u < 7 ? 1 : 0), v === 2 ? CAPAS[0][1] : tom(PE, 0.86 - (u < 1 ? 0.3 : 0)));
const estofo = (x, y, k) => tom(CAPAS[0], k + 0.08 * noise2(x / 3, y / 3, 1420));
esculpe(fundo, membro([150, 262, 11], [146, 296, 12]), CAPAS[0], { base: 0.1, forca: 0.8 }); esculpe(fundo, membro([146, 294, 9], [166, 294, 9]), CAPAS[0], { base: 0.2, forca: 0.8 });
for (let v = 0; v < 9; v++) for (const x of [140, 168]) for (let u = 0; u < 3; u++) fundo.px(x + u, 303 + v, MADEIRA[4 - u]); for (const [x, y] of [[147, 262], [152, 272], [146, 280]]) fundo.px(x, y, estofo(x, y, 0.05));
// o pé do cogumelo, com as lamelas acesas embaixo do chapéu
for (let y = 190; y < 312; y++) { const k = (y - 190) / 122, l = 9 + 5 * k ** 2 + 1.2 * noise(y / 9, 1421), cx = 264 + 4 * Math.sin(k * 2.6); for (let u = Math.ceil(-l); u < l; u++) fundo.px(cx + u, y, tom(PE, 0.62 - 0.36 * (u / l) + 0.1 * noise2((cx + u) / 1.8, y / 13, 1422) - 0.24 * smooth(204, 192, y))); }
for (let v = 0; v < 9; v++) { const l = 34 - v * 3; for (let u = -l; u <= l; u++) fundo.px(264 + u, 190 + v, u % 3 === 0 ? COGUMELO[2] : tom(COGUMELO, 0.94 - 0.06 * v)); }
for (const [x, a, s] of [[226, 24, 1], [298, 34, 2], [312, 18, 3], [344, 26, 4], [22, 20, 5]]) { for (let v = 0; v < a; v++) for (let u = -2; u <= 2; u++) fundo.px(x + u + 1.5 * Math.sin(v / 7 + s), 311 - v, tom(PE, 0.6 - 0.12 * u)); esculpe(fundo, { caixa: [x - 11, 306 - a - 9, x + 12, 308 - a], em: (X, Y) => (Y < 307 - a ? elipse(x + 1.5 * Math.sin(a / 7 + s), 307 - a, 10, 9).em(X, Y) : null) }, COGUMELO, { base: 0.2, forca: 0.8 }); }
// raízes que descem do teto, com potes de vaga-lumes pendurados
for (const [x, a, c, r, s] of [[60, 1.4, 60, 9, 1], [160, 1.7, 66, 8, 2], [236, 1.5, 44, 7, 3], [310, 1.6, 54, 8, 4], [452, 1.8, 70, 10, 5]]) pintaGalhos(fundo, galhada(x, -10, a, c, r, { semente: 1430 + s, nivel: 3, torto: 0.7 }), cascaDe(MADEIRA, { semente: 1436 + s, lado: 1, base: 0.26 }));
const POTES = [[170, 128], [222, 92], [318, 132], [350, 172], [36, 146]];
for (const [x, y] of POTES) { cabo(fundo, x, 0, x, y - 12, MADEIRA[1]); for (let v = 0; v < 19; v++) for (let u = -7; u <= 7; u++) { const b = Math.abs(u) === 7 || v === 18; if ((v < 2 || v > 17) && Math.abs(u) > 5) continue; fundo.px(x + u, y - 10 + v, v < 3 ? tom(MADEIRA, 0.8 - 0.05 * u) : b ? LUAR[4] : mix(fundo.ler(x + u, y - 10 + v), LUME[3], 0.3 + (u === -5 ? 0.3 : 0))); } for (let i = 0; i < 5; i++) fundo.px(x - 4 + 9 * rand(i, x), y - 5 + 11 * rand(i, y), LUME[5]); }
iluminar(fundo, ...VELA, 130, hex("#ffb04a"), 0.5, { base: 0.14 });
iluminar(fundo, JANELA[0], JANELA[1], 130, hex("#4ad0b0"), 0.34, { base: 0.1 });
const raios = new Tela(W, H);
for (let y = 60; y < 312; y++) for (let x = 60; x < 420; x++) { const k = (y - 60) / 252, c = 386 - 176 * k, d = Math.abs(x - c) / (30 + 28 * k); if (d < 1) raios.px(x, y, rgba(LUAR[4], degrau(0.2 * (1 - d ** 2) * (1 - 0.75 * k) * (0.6 + 0.5 * noise((x + 0.7 * y) / 9, 1441)), 16, x, y))); }

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), viva = massa((x, y) => solido(x, y) && !(x >= 48 && x < 312 && y < 200), { semente: 1451, lado: 1.6, desce: 3, come: 2 });
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const a = viva.acima(x, y); if (!a) continue;
  const parede = x < 14 || (x > 465 && y < 196), f = parede ? noise2(x / 2.4, y / 30, 1452) : noise2(x / 24, (y + 4 * noise(x / 20, 1453)) / 2.4, 1453);
  blocos.px(x, y, tom(MADEIRA, clamp((parede ? 0.3 : 0.5 - 0.24 * smooth(2, 30, a)) + (f < -0.22 ? -0.14 : f > 0.28 ? 0.1 : 0) + (a < 3 && !parede ? 0.18 : 0) + 0.05 * noise2(x / 2, y / 2, 1454), 0, 0.999)));
}
// a tampa da estante
for (let y = 108; y < 132; y++) for (let x = 60; x < 132; x++) { const v = y - 108; if (v > 19 && (x < 63 || x > 128)) continue; blocos.px(x, y, tom(MADEIRA, (v === 0 ? 0.98 : v < 5 ? 0.78 : v === 5 ? 0.26 : v < 17 ? 0.54 : v === 17 ? 0.2 : 0.44) + 0.08 * noise2(x / 11, v / 1.7, 1455) - 0.002 * (x - 60))); }
for (let x = 70; x < 124; x += 9) for (const [u, v] of [[0, 0], [1, 0], [2, 1], [3, 2], [2, 3], [1, 4], [0, 4], [-1, 3], [-1, 2]]) blocos.px(x + u, 116 + v, MADEIRA[1]);
// o chapéu do cogumelo: reto em cima, com pintas
for (let y = 168; y < 194; y++) for (let x = 226; x < 302; x++) { const u = (x + 0.5 - 264) / 38, v = (y + 0.5 - 168) / 25, topo = 0.05 + 0.22 * Math.abs(u) ** 7; if (v < topo || Math.abs(u) > 1 - 0.1 * v ** 3) continue; blocos.px(x, y, tom(COGUMELO, clamp(0.74 - 0.42 * v - 0.18 * u + (v < topo + 0.1 ? 0.2 : 0) + (v > 0.86 ? 0.3 : 0) + 0.04 * noise2(x / 5, y / 4, 1456), 0, 0.999))); }
for (const [x, y, a, b] of [[240, 177, 5, 3], [262, 173, 6, 2.6], [284, 179, 5, 3.4], [252, 186, 3, 2], [272, 186, 3.6, 2.4], [292, 172, 3, 1.8]]) for (let v = -b; v <= b; v++) for (let u = -a; u <= a; u++) if (Math.hypot(u / a, v / b) < 1) blocos.px(x + u, y + v, tom(COGUMELO, 0.96 - 0.06 * v));
for (const [x0, x1, y] of [[14, 372, 312], [374, W, 240]]) musgo(blocos, x0, x1, () => y, MUSGO, { semente: 1460 + y, grosso: 3, fios: 0.16, luz: () => 0.06 });
// um tapete redondo no chão
for (let v = 0; v < 5; v++) for (let x = 134 + v; x < 224 - v; x++) blocos.px(x, 312 + v, tom(CAPAS[0], (v === 0 ? 0.9 : v === 3 ? 0.2 : 0.56) + ((x >> 2) % 3 === 0 ? 0.2 : 0)));
iluminar(blocos, ...VELA, 120, hex("#ffb04a"), 0.5, { base: 0.14 });
iluminar(blocos, 440, 200, 90, hex("#4ad0b0"), 0.44, { base: 0.12 });

// ------------------------------------------------------------ 4. a coruja, a chama e os vaga-lumes
const PENA = rampa("#1c100e", "#38221a", "#5c3a28", "#86593a", "#b28454", "#dab482", "#f6e2ba");
const coruja = folhaDeQuadros(8, 8, [0, 0, 30, 36], (i) => {
  const t = new Tela(30, 36), r = i % 4 === 1 || i % 4 === 2 ? 1 : 0, cx = 15 + (i === 6 ? 1 : 0), cy = 13 - r;
  for (const x of [11, 18]) linha(t, [[x - 1, 35], [x + 2, 35]], LUME[1]);
  esculpe(t, elipse(15, 24 - r * 0.5, 9.6, 11 + r * 0.5), PENA, { base: 0.16, forca: 0.6, textura: (x, y) => (Math.abs(x - 15) < 6 && y > 19 ? 0.24 : 0) + ((x + (y % 4 < 2 ? 0 : 2)) % 4 === 0 && y > 18 ? -0.16 : 0) });
  for (const s of [-1, 1]) esculpe(t, membro([15 + s * 8, 19, 3], [15 + s * 9, 30, 1.6]), PENA, { base: 0.06, forca: 0.5 });
  esculpe(t, elipse(cx, cy, 10.4, 8.4), PENA, { base: 0.22, forca: 0.6 });
  for (const s of [-1, 1]) poligono(t, [[cx + s * 9, cy - 3], [cx + s * 10, cy - 12], [cx + s * 3, cy - 6]], (x, y) => tom(PENA, 0.5 - 0.05 * (y - cy + 8)));
  for (const s of [-1, 1]) { for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const d = Math.hypot(u, v); if (d < 4.4) t.px(cx + s * 4.4 + u, cy + v, d > 3.4 ? LUME[2] : i === 3 ? (v === 0 ? PENA[0] : PENA[5]) : d < 1.7 ? PENA[0] : u === -1 && v === -2 ? LUME[5] : LUME[3]); } }
  poligono(t, [[cx - 2, cy + 2], [cx + 2, cy + 2], [cx, cy + 7]], () => LUME[2]);
  contorno(t, hex("#120a0a"));
  return t;
});
const chama = folhaDeQuadros(4, 4, [0, 0, 9, 12], (i) => { const t = new Tela(9, 12), o = [0, 1, 0, -1][i]; for (let v = 0; v < 10; v++) { const l = 2.6 * Math.sin((Math.PI * (v + 1.4)) / 12) + 0.4; for (let u = -Math.round(l); u <= l; u++) t.px(4 + u + (v > 5 ? o * (v - 5) * 0.3 : 0), 11 - v, tom(LUME, 0.98 - 0.07 * v - 0.12 * Math.abs(u))); } return t; });

salvarCena("2-2-esquerda/1", "Oco da Árvore", { fundo, raios, blocos, coruja, chama }, {
  pista: "No bosque, a árvore mais velha é oca. Quem mora lá lê muito.",
  atras: [
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "ffd46c", forca: 0.4, treme: 0.12, em: POTES.map(([x, y]) => [x, y, 30]) },
    { tipo: "luzes", cor: "b080d4", forca: 0.4, treme: 0.06, em: [[264, 196, 54], [226, 286, 20], [298, 274, 22], [344, 282, 22]] },
    { tipo: "quadros", arquivo: "chama", quadros: 4, colunas: 4, porSegundo: 7, em: [[182, 253, 0]] },
    { tipo: "luzes", cor: "ffa83c", forca: 0.55, treme: 0.18, em: [[...VELA.map((v, i) => v - i * 8), 70]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "coruja", quadros: 8, colunas: 8, porSegundo: 2.2, em: [[101, 72, 0]] },
    { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.6, 1, 8] },
  ],
  frente: [{ tipo: "particulas", n: 26, semente: 21, area: [30, 40, 420, 270], vx: 1, vy: -2, balanco: [14, 10], tamanho: [1, 2], cores: ["ffd46c", "c2f6dc", "dcb4ec"], pisca: 3, halo: 7, forca: 0.8, soma: true }],
});
