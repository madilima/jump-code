// Pinta a sala secreta à direita da segunda fase: uma clareira com uma espada cravada na pedra.
//   node arte/fase1-2-direita.mjs            grava as camadas em src/main/resources/cenario/1-2-direita
//   node arte/fase1-2-direita.mjs previa.png grava também uma prévia

import {
  H, Rng, TAU, Tela, W, aduelas, alvenaria, casca, cipo, clamp, degrau, fbm, folha, folhaDeQuadros, hera, hex, iluminar, lamina, mapa,
  massa, mix, moita, musgo, noise, noise2, rampa, rand, rgba, rochas, salvarCena, smooth, tom,
} from "./pincel.mjs";

const LUZ = rampa("#0d3029", "#154033", "#1f533b", "#2f6a42", "#478748", "#6aa552", "#95c35f", "#c1dc74", "#e4ef94", "#f9fbc8");
const FOLHA = rampa("#03120f", "#071e19", "#0c2d23", "#143f2e", "#1f5438", "#306d41", "#478a4a", "#69a857", "#97c66c", "#c8e18c");
const TRONCO = rampa("#04110f", "#091c19", "#112a23", "#1a3b2d", "#284f38", "#3c6645", "#5a8356", "#86a86c");
const PEDRA = rampa("#081411", "#12231e", "#1e362d", "#2f4d3e", "#456750", "#5f8265", "#80a07c", "#a6be95", "#d0debb", "#f0f4d8");
const GRAMA = rampa("#0a2a1c", "#134027", "#1f5b30", "#357a39", "#579b42", "#83bb50", "#b3d866", "#ddf08c");
const ACO = rampa("#2c3b4a", "#51677a", "#86a0ae", "#bcd0d4", "#eef6f0");
const OURO = rampa("#5a3a1c", "#9c6b2a", "#d9a441", "#ffd976", "#fff4c0");

const solido = mapa("1-2-direita"), chao = massa(solido, { semente: 32, lado: 1.4, desce: 3, come: 2.5 });
const FOCO = [240, 150];

// ------------------------------------------------------------ 1. a luz e a mata ao longe
const fundo = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot((x - FOCO[0]) / 1.25, y - FOCO[1] + 30), v = 0.98 - 0.74 * smooth(20, 210, d) + 0.1 * fbm(x / 40, y / 30, 41) + 0.06 * noise2(x / 7, y / 6, 42);
  return tom(LUZ, degrau(clamp(v, 0, 0.999), 18, x, y));
});
// três filas de troncos: quanto mais perto, mais escuros
for (const [n, l, k, s, claro] of [[13, 7, 0.62, 51, 0.62], [9, 12, 0.36, 52, 0.36], [6, 20, 0.14, 53, 0.12]]) {
  const R = new Rng(s);
  for (let i = 0; i < n; i++) {
    const cx = ((i + R.range(0.15, 0.85)) / n) * W, larg = l * R.range(0.7, 1.3), torto = R.range(-0.05, 0.05), centro = Math.abs(cx - FOCO[0]) < 44 - larg;
    if (centro && s > 51) continue;
    for (let y = 0; y < 306; y++) {
      const c = cx + torto * (y - 150) + 3 * noise(y / 46, i + s), w = larg * (1 + 0.5 * smooth(240, 306, y) + 0.3 * smooth(70, 0, y));
      for (let x = Math.ceil(c - w / 2); x < c + w / 2; x++) {
        const u = (x - c) / w, lado = Math.sign(FOCO[0] - c) * u;
        fundo.px(x, y, mix(tom(TRONCO, k + 0.36 * lado + 0.1 * noise2(x / 2, y / 17, s)), tom(LUZ, 0.7), claro));
      }
    }
  }
}
// moitas do fundo, em volta do clarão
for (const [x, y, rx, ry, n, b, s] of [[60, 268, 90, 34, 60, 0.42, 61], [180, 282, 60, 20, 34, 0.56, 62], [310, 280, 70, 24, 40, 0.54, 63], [420, 266, 90, 40, 64, 0.4, 64]])
  moita((X, Y, k) => fundo.px(X, Y, mix(tom(FOLHA, k), tom(LUZ, 0.62), 0.3)), x, y, rx, ry, { n, semente: s, tufo: [6, 11], base: b });

// ------------------------------------------------------------ 2. ruínas, árvores de perto e a copa
const ruina = (x, y) => (y > 128 + 9 * noise(x / 6, 71) && x > 316 && x < 344) || (y > 170 + 7 * noise(x / 5, 72) && x > 410 && x < 438) || (y > 128 && y < 156 && x > 330 && x < 392 + 8 * noise(y / 4, 73) && Math.hypot((x - 377) / 34, (y - 172) / 36) > 1);
alvenaria(fundo, [300, 110, 450, 302], ruina, { semente: 74, pedra: PEDRA, fria: PEDRA, base: 0.4, alto: [7, 10], largo: [10, 17], junta: 0.12, luz: (x, y) => 0.16 * smooth(346, 316, x) + 0.1 * smooth(190, 130, y) - 0.16 * smooth(240, 300, y) });
aduelas(fundo, 377, 172, 33, 36, 9, 13, { semente: 75, pedra: PEDRA, base: 0.46, chave: false });
fundo.cada((x, y, c) => (x > 392 && x < 420 && y > 118 && y < 172 && Math.hypot((x - 377) / 42, (y - 172) / 45) <= 1.09 && Math.hypot((x - 377) / 33, (y - 172) / 36) >= 1 ? mix(tom(LUZ, 0.6), tom(FOLHA, 0.4), 0.5 + 0.3 * noise2(x / 3, y / 3, 76)) : undefined));
hera(fundo, [314, 112, 440, 300], (x, y) => 0.3 * smooth(200, 290, y) + (ruina(x, y) ? 0.1 : -2), FOLHA, { semente: 77, base: 0.46 });
const arvore = (cx, l, s, sol) => casca(fundo, [Math.floor(cx - l), 0, Math.ceil(cx + l), 306], (x, y) => {
  const w = l * (1 + 0.55 * smooth(230, 306, y) + 0.4 * smooth(80, 0, y)), u = (x - (cx + 5 * noise(y / 60, s) - w / 2)) / w;
  return u >= 0 && u <= 1 ? [u, y, w] : undefined;
}, TRONCO, { semente: s, claro: (u) => 0.12 + 0.44 * (sol > 0 ? smooth(0.45, 1, u) : smooth(0.55, 0, u)) });
arvore(108, 34, 81, 1);
arvore(440, 44, 82, -1);
const copa = (t, lista, r = FOLHA, soma = 0) => lista.forEach(([x, y, rx, ry, n, b, s]) => moita((X, Y, k) => t.px(X, Y, tom(r, k + soma + 0.34 * Math.exp(-(((X - FOCO[0]) / 70) ** 2)) * smooth(-10, 60, Y))), x, y, rx, ry, { n, semente: s, tufo: [6, 11], base: b, luz: [0, 0.9] }));
copa(fundo, [[70, 26, 120, 46, 110, 0.26, 91], [420, 22, 120, 50, 110, 0.26, 92], [240, 2, 110, 24, 50, 0.32, 93], [160, 34, 40, 26, 30, 0.34, 94], [330, 32, 44, 28, 30, 0.34, 95]]);
for (const [x, y, c, s] of [[52, 66, 70, 1], [86, 74, 46, 2], [136, 56, 58, 3], [352, 54, 66, 4], [398, 66, 44, 5], [456, 62, 90, 6]]) cipo(fundo, x, y, c, FOLHA, 100 + s, 0.5);

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), terra = (x, y) => y >= 300, dentro = (x, y) => chao.acima(x, y) > 0;
rochas(blocos, [0, 0, W, H], dentro, {
  semente: 111, pedra: PEDRA, tam: [15, 12], base: 0.4,
  luz: (x, y) => (terra(x, y) ? -0.3 * smooth(4, 40, chao.acima(x, y)) : -0.16 * smooth(16, 90, chao.acima(x, y))) + 0.2 * Math.exp(-(((x - FOCO[0]) / 60) ** 2)) - (chao.abaixo(x, y) < 4 ? 0.1 : 0) - (x < 12 || x >= 468 ? 0.16 : 0),
});
hera(blocos, [0, 0, 14, 190], () => 0.6, FOLHA, { semente: 112, base: 0.34 });
hera(blocos, [466, 0, 480, 300], () => 0.6, FOLHA, { semente: 113, base: 0.34 });
hera(blocos, [204, 200, 276, 300], (x, y) => 0.5 * smooth(236, 206, x) + 0.4 * smooth(250, 274, x) + 0.4 * smooth(250, 298, y) - 0.52, FOLHA, { semente: 114, base: 0.5, luz: (x, y) => 0.14 * smooth(240, 200, y) });
for (const [x0, x1, y, g] of [[0, 84, 228, 4], [12, 468, 300, 5], [204, 276, 192, 4]]) musgo(blocos, x0, x1, y, GRAMA, { semente: 120 + y, grosso: g, luz: (x) => -0.12 + 0.3 * Math.exp(-(((x - FOCO[0]) / 90) ** 2)) });
const RG = new Rng(131);
for (let i = 0; i < 120; i++) {
  const x = RG.int(14, 466), y = x < 84 && RG.chance(0.5) ? 229 : 301;
  if (y === 301 && x > 200 && x < 280) continue;
  lamina((X, Y, k) => (Y < y ? fundo : blocos).px(X, Y, tom(GRAMA, k + 0.2 * Math.exp(-(((x - FOCO[0]) / 90) ** 2)))), x, y, -Math.PI / 2 + RG.range(-0.5, 0.5), RG.range(4, 11), 1.3, RG.range(-0.5, 0.5), 0.36);
}
const flor = (x, y, c) => { for (const [u, v] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) fundo.px(x + u, y + v, hex(c)); fundo.px(x, y, hex("#fff2a8")); for (let v = 2; v < 5; v++) fundo.px(x, y + v, GRAMA[3]); };
for (let i = 0; i < 30; i++) { const x = 90 + Math.floor(rand(i, 141) * 370); if (x < 198 || x > 282) flor(x, 295 - Math.floor(3 * rand(i, 142)), ["#f7f3e0", "#f4b8c8", "#c9b8f0"][i % 3]); }

// ------------------------------------------------------------ 4. a espada na pedra
const [EX, EY] = [234, 192];
for (let v = 0; v < 38; v++) for (let u = -2; u <= 2; u++) if (v < 36 || Math.abs(u) < 2) fundo.px(EX + u, EY - 34 + v, tom(ACO, u === 0 ? 0.5 : u < 0 ? 0.95 - 0.004 * v : 0.36));
for (let u = -9; u <= 9; u++) for (let v = 0; v < 3; v++) if (Math.abs(u) < 9 || v === 1) fundo.px(EX + u, EY - 37 + v + (Math.abs(u) > 6 ? 1 : 0), tom(OURO, 0.9 - 0.24 * v - 0.02 * u));
for (let v = 0; v < 9; v++) for (let u = -1; u <= 1; u++) fundo.px(EX + u, EY - 46 + v, v % 3 === 2 ? hex("#3a1420") : hex(u < 0 ? "#a8364a" : "#7a2438"));
for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (Math.hypot(u, v) < 2.6) fundo.px(EX + u, EY - 49 + v, tom(OURO, 0.7 - 0.12 * (u + v)));
iluminar(blocos, FOCO[0], 196, 86, hex("#f6ff9c"), 0.6, { base: 0.2 });

// ------------------------------------------------------------ 5. o que se mexe
const raios = new Tela(W, H).cada((x, y) => {
  const a = (x - 236) / (y + 46), f = smooth(0.4, 0.05, Math.abs(a)) * (0.6 + 0.4 * noise(a * 26, 151)) * (0.75 + 0.25 * noise(a * 70, 152)) * smooth(330, 150, y), v = degrau(clamp(f), 7, x, y);
  return v > 0 ? rgba(hex("#f4ffa8"), 0.42 * v) : 0;
});
const borboleta = folhaDeQuadros(4, 4, [0, 0, 9, 8], (i) => {
  const t = new Tela(9, 8), w = [4, 3, 1, 3][i], c = hex("#ffe58a"), e = hex("#f0a94c");
  for (const l of [-1, 1]) for (let k = 1; k <= w; k++) { for (let v = 0; v < 3; v++) t.px(4 + l * k, 2 + v - (k > 2 ? 1 : 0), v === 0 ? e : c); if (k < 3) t.px(4 + l * k, 5, e); }
  for (let v = 2; v < 6; v++) t.px(4, v, hex("#3a2a1c"));
  return t;
});
const brilho = folhaDeQuadros(12, 12, [0, 0, 9, 9], (i) => {
  const t = new Tela(9, 9), r = [0, 1, 2, 4, 2, 1][i] ?? 0;
  for (let k = -r; k <= r; k++) { const c = rgba(hex("#ffffff"), 1 - Math.abs(k) / (r + 1)); if (r) (t.px(4 + k, 4, c), t.px(4, 4 + k, c)); }
  return t;
});
const frente = new Tela(W, H);
copa(frente, [[22, 356, 60, 20, 26, 0.12, 161], [462, 350, 50, 28, 26, 0.12, 162]], FOLHA, -0.04);
for (let i = 0; i < 11; i++) folha((X, Y, k) => frente.px(X, Y, tom(FOLHA, k)), 4 + 7 * i, 362, -Math.PI / 2 + (i - 5) * 0.16, 26 + 10 * rand(i, 163), 7, 0.16);

salvarCena("1-2-direita", "Clareira da Espada", { fundo, raios, blocos, borboleta, brilho, frente }, {
  pista: "Na estufa, a janela quebrada da direita não dá para o lado de fora.",
  atras: [
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.6, 1, 9] },
    { tipo: "quadros", arquivo: "brilho", quadros: 12, porSegundo: 7, em: [[232, 160, 0], [226, 150, 0.9]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "borboleta", quadros: 4, porSegundo: 9, em: [[150, 250, 0], [330, 232, 1.4]], voo: { x: 60, y: -40, dura: 11, pausa: 0.01, balanco: 13 } },
    { tipo: "particulas", soma: true, n: 34, semente: 3, area: [90, 20, 300, 280], vx: 2, vy: 4, balanco: [12, 6], tamanho: [1, 2], cores: ["f9ffb8", "e8ff8c", "fff6c0"], pisca: 5, halo: 5, forca: 0.8 },
  ],
  frente: [
    { tipo: "imagem", arquivo: "frente" },
    { tipo: "particulas", n: 7, semente: 60, area: [0, -10, 480, 320], vx: 7, vy: 16, balanco: [16, 0], tamanho: [2, 2], cores: ["8cc255", "b9d96c", "5f9a48"] },
  ],
});
