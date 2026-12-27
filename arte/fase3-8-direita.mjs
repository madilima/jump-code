// Pinta a sala secreta ao lado da fase 3-8: o miolo oco de uma pedra, forrado de ametistas.
//   node arte/fase3-8-direita.mjs            grava as camadas em src/main/resources/cenario/3-8-direita
//   node arte/fase3-8-direita.mjs previa.png grava também uma prévia

import { H, Rng, TAU, Tela, W, clamp, degrau, folhaDeQuadros, hex, iluminar, mapa, noise, noise2, rampa, rand, rgba, salvarCena, smooth, tom } from "./pincel.mjs";
import { cristal, druza, lasca } from "./encanto.mjs";

const FUNDO = rampa("#1c0a3a", "#2c1258", "#421c7a", "#5e2c9c", "#8044bc", "#a868d8", "#d09af0", "#f4d4ff");
const AMETISTA = rampa("#241048", "#3c1a70", "#582a98", "#7a44bc", "#a06cd8", "#c69cee", "#ead0fc", "#ffffff");
const AGATA = rampa("#0c1430", "#142450", "#1e3c78", "#2c5ca0", "#4884c0", "#84b8dc", "#c8e4f0", "#f4fcff");
const ROSA = rampa("#7a1c74", "#b43498", "#ec5cbc", "#ff94d8", "#ffd0f0", "#ffffff");

const solido = mapa("3-8-direita/1"), MEIO = [236, 176], R = new Rng(2701);
const beira = (a) => 1 + 0.05 * noise(a * 5, 2702) + 0.03 * noise(a * 13, 2703);
const longe = (x, y) => Math.hypot((x - MEIO[0]) / 226, (y - MEIO[1]) / 172) / beira(Math.atan2(y - MEIO[1], x - MEIO[0]));

// ------------------------------------------------------------ 1. o vazio do meio, cheio de luz, e as camadas de ágata em volta
const fundo = new Tela(W, H).cada((x, y) => {
  const d = longe(x, y), a = Math.atan2(y - MEIO[1], x - MEIO[0]);
  if (d < 0.86) return tom(FUNDO, degrau(clamp(0.9 - 0.82 * d ** 0.8 + 0.05 * noise2(x / 13, y / 11, 2704), 0, 0.94), 18, x, y));
  const onda = (d - 0.86) * 60 + 1.6 * noise(a * 7, 2705) + 0.8 * noise2(x / 20, y / 20, 2706), i = Math.floor(onda);
  return tom(AGATA, clamp([0.96, 0.66, 0.4, 0.74, 0.3, 0.52, 0.2, 0.36, 0.14, 0.26][Math.min(9, Math.max(0, i))] + (onda - i < 0.2 ? 0.12 : 0), 0, 0.999));
});
// as ametistas, da fileira de trás para a da frente, todas voltadas para o meio
for (const [q, n, comp, larg, k] of [[0.95, 74, [30, 62], [9, 15], -0.3], [1.0, 66, [34, 66], [11, 18], -0.14], [1.05, 58, [28, 58], [12, 20], 0.02]])
  for (let i = 0; i < n; i++) { const a = (TAU * (i + 0.7 * R.next())) / n, x = MEIO[0] + Math.cos(a) * 226 * q, y = MEIO[1] + Math.sin(a) * 172 * q; lasca(fundo, x, y, Math.atan2(MEIO[1] - y, (MEIO[0] - x) * 0.9) + R.range(-0.34, 0.34), R.range(...comp), R.range(...larg), AMETISTA, k + R.range(-0.08, 0.08)); }

// ------------------------------------------------------------ 2. o que é sólido: ágata cortada, com a face de cima polida
const blocos = new Tela(W, H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (!solido(x, y)) continue;
  const cima = !solido(x, y - 1) || !solido(x, y - 2) || !solido(x, y - 3), lado = !solido(x - 1, y) || !solido(x + 1, y);
  let v = 0; while (y - v >= 0 && solido(x, y - v)) v++;
  if (x >= 468) v = x - 466; else if (x < 12 && y < 132) v = 14 - x;
  const onda = v / 4.4 + 1.1 * noise(x / 17, 2711) + 0.6 * noise2(x / 9, y / 9, 2712), i = Math.floor(onda), faixa = [0.9, 0.62, 0.36, 0.7, 0.3, 0.5, 0.2, 0.42, 0.16][((i % 9) + 9) % 9];
  blocos.px(x, y, cima ? AGATA[y > 0 && !solido(x, y - 1) ? 7 : 6] : tom(AGATA, clamp(faixa * (0.34 + 0.66 * smooth(110, 0, v)) + (onda - i < 0.24 ? 0.1 : 0) + (lado ? 0.2 : 0), 0, 0.999)));
}
for (const [x0, x1, y] of [[144, 192, 276], [264, 324, 216], [384, 456, 156]]) for (let i = 0; i < (x1 - x0) / 7; i++) lasca(fundo, x0 + 5 + i * 7, y - 6, Math.PI / 2 + (((i * 7) / (x1 - x0)) * 2 - 1) * -0.5 + R.range(-0.16, 0.16), R.range(20, 40), R.range(7, 11), AMETISTA, R.range(-0.1, 0.12));
const cristais = new Tela(W, H), CLAROES = [];
for (const [x, y, a, s] of [[34, 180, 38, 1], [96, 324, 44, 2], [214, 324, 34, 3], [352, 324, 58, 4], [432, 324, 40, 5], [152, 252, 20, 6], [312, 192, 26, 7], [396, 132, 28, 8], [292, 324, 26, 9]]) { druza(cristais, x, y, a, s % 2 ? AMETISTA : ROSA, 2720 + s); CLAROES.push([x, y - a * 0.4, a * 1.7]); }
for (let i = 0; i < 26; i++) { const x = 76 + rand(i, 2731) * 384, a = 5 + 9 * rand(i, 2732); cristal(cristais, x, 324, a, 4 + a * 0.2, i % 3 ? AMETISTA : ROSA, { inclina: 0.7 * (rand(i, 2733) - 0.5), semente: i }); }
for (const t of [blocos, cristais]) iluminar(t, ...MEIO, 260, hex("#e8b0ff"), 0.4, { base: 0.12 });

// ------------------------------------------------------------ 3. o coração da pedra, que roda no ar
const coracao = folhaDeQuadros(12, 12, [0, 0, 56, 92], (i) => {
  const t = new Tela(56, 92), f = i / 12;
  for (let y = 0; y < 92; y++) { const v = (y - 46) / 46, m = 25 * (v < -0.36 ? (v + 1) / 0.64 : v > 0.36 ? (1 - v) / 0.64 : 1); for (let x = Math.ceil(28 - m); x < 28 + m; x++) { const u = (x + 0.5 - 28) / m, a = (Math.asin(clamp(u, -1, 1)) / Math.PI + 0.5) * 3 + f, j = Math.floor(a), g = a - j; t.px(x, y, tom(ROSA, clamp(0.44 + 0.3 * ((j + 12) % 2) - 0.16 * v - 0.2 * Math.abs(u) + (g < 0.07 ? 0.3 : 0) + (Math.abs(v + 0.36) < 0.014 || Math.abs(v - 0.36) < 0.014 ? 0.26 : 0), 0, 0.999))); } }
  return t;
});
const raios = new Tela(W, H).cada((x, y) => { const dx = x - MEIO[0], dy = y - MEIO[1], d = Math.hypot(dx, dy), f = clamp(0.5 * Math.sin(Math.atan2(dy, dx) * 9) + 0.3 * noise(Math.atan2(dy, dx) * 6, 2741)) * smooth(210, 30, d), g = degrau(f, 6, x, y); return g > 0 ? rgba(hex("#ffd8ff"), 0.4 * g) : 0; });

salvarCena("3-8-direita/1", "Coração do Geodo", { fundo, raios, coracao, blocos, cristais }, {
  pista: "Uma das ilhas suspensas é oca. Repare no brilho que sai dela, à direita",
  atras: [
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.3, 1, 5] },
    { tipo: "luzes", cor: "ff94d8", forca: 0.6, treme: 0.06, em: [[MEIO[0], MEIO[1] - 60, 80]] },
    { tipo: "quadros", arquivo: "coracao", quadros: 12, porSegundo: 8, em: [[MEIO[0] - 28, MEIO[1] - 106, 0]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "cristais" },
    { tipo: "luzes", cor: "d09af0", forca: 0.34, treme: 0.1, em: CLAROES },
  ],
  frente: [{ tipo: "particulas", n: 50, semente: 211, area: [20, 20, 440, 310], vx: 1, vy: -5, balanco: [10, 7], tamanho: [1, 2], cores: ["ffffff", "ead0fc", "ff94d8"], pisca: 2.4, halo: 7, forca: 0.9 }],
});
