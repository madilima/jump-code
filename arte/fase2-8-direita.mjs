// Pinta a sala secreta à direita da fase 2-8: por dentro do maior dos ninhos, onde o rei dos corvos guarda o que brilha.
//   node arte/fase2-8-direita.mjs            grava as camadas em src/main/resources/cenario/2-8-direita
//   node arte/fase2-8-direita.mjs previa.png grava também uma prévia

import { H, TAU, Tela, W, clamp, degrau, fbm, folhaDeQuadros, hex, iluminar, lerp, mapa, mix, noise, noise2, poligono, rampa, rand, salvarCena, smooth, tom } from "./pincel.mjs";
import { contorno, elipse, esculpe, linha, membro } from "./escultura.mjs";
import { cascaDe, galhada, gravetos, ninho, pintaGalhos } from "./mata.mjs";

const CEU = rampa("#a94a14", "#c65d17", "#dd741c", "#ee8b24", "#f8a432", "#fdbd48", "#ffd467", "#ffe794");
const GRAVETO = rampa("#0f0808", "#1f110e", "#341d14", "#50301c", "#744726", "#9c6632", "#c88f48", "#f0c274");
const LONGE = rampa("#1a0e0e", "#2b1713", "#3f2319", "#583422", "#76492b", "#996335");
const CASCA = rampa("#070508", "#100a0c", "#1b1111", "#2a1915", "#40251b", "#5f3922", "#8a572d", "#c08440");
const OURO = rampa("#4a2412", "#7e4518", "#b87422", "#e8a834", "#ffd45c", "#fff0a8", "#fffbe6");
const PRATA = rampa("#23283c", "#434c64", "#6d7890", "#a0abba", "#d3dbdf", "#ffffff");
const CORVO = rampa("#06050c", "#0f0d1a", "#1b182c", "#2d2944", "#474264", "#6f6a90", "#a09cc0");
const JOIAS = [["#5a0f24", "#c42a42", "#ff8f8a"], ["#0f3a5a", "#2a86c4", "#a8e6ff"], ["#134a2c", "#2ea866", "#b4ffc4"], ["#3c1660", "#8a46c8", "#e6bcff"]].map((c) => c.map(hex));

const solido = mapa("2-8-direita/1"), SOL = [214, 40];

// ------------------------------------------------------------ 1. a boca do ninho, aberta para o fim da tarde
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - SOL[0], (y + 0.5 - SOL[1]) * 1.1);
  return d < 24 ? hex("#fff6c4") : tom(CEU, degrau(clamp(0.16 + 0.8 * Math.exp(-(d - 24) / 120) + 0.12 * fbm(x / 44, y / 16, 1101), 0, 0.999), 16, x, y));
});
const fora = new Tela(W, H);
pintaGalhos(fora, [...galhada(120, 190, -1.3, 90, 7, { semente: 1102, nivel: 4 }), ...galhada(330, 200, -1.9, 100, 8, { semente: 1103, nivel: 4 })], (u, v, x, y) => mix(tom(CEU, 0.1), CASCA[3], 0.5 + 0.2 * noise(x / 20, 1104)));

// ------------------------------------------------------------ 2. as paredes trançadas, com a luz passando pelas frestas
const parede = new Tela(W, H), boca = (x) => 34 + 122 * Math.max(0, 1 - ((x - 222) / 172) ** 2) ** 0.62 + 7 * noise(x / 9, 1105);
const dentro = (x, y) => y > boca(x) && !(x < 66 + 6 * noise(y / 7, 1106) && y > 92 + 5 * noise(x / 6, 1107) && y < 150);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dentro(x, y) && !(rand(x >> 1, y >> 1, 1108) < 0.035 * smooth(300, 160, y))) parede.px(x, y, tom(LONGE, 0.08 + 0.1 * noise2(x / 9, y / 5, 1109)));
gravetos(parede, 1500, LONGE, (i, k) => { const x = rand(i, 1110) * W, y = 20 + rand(i, 1111) * 330; return [x, y, 0.5 * ((x - 222) / 240) + (rand(i, 1112) - 0.5) * (rand(i, 1113) < 0.2 ? 2.8 : 0.9), 14 + 24 * rand(i, 1114), 0.14 + 0.24 * k + 0.32 * smooth(120, 0, y - boca(x)) - 0.12 * smooth(200, 330, y) + 0.2 * (rand(i, 1115) - 0.5)]; }, dentro);
iluminar(parede, SOL[0], 110, 250, hex("#ff9a2e"), 0.55, { base: 0.1 });

// ------------------------------------------------------------ 3. o tesouro: montes de moedas com o que os corvos acharam bonito
const fundo = new Tela(W, H);
const joia = (t, x, y, c, l = 3) => { for (let v = -l; v <= l; v++) for (let u = -l + Math.abs(v); u <= l - Math.abs(v); u++) t.px(x + u, y + v, c[u + v < -l / 2 ? 2 : u + v > l / 2 ? 0 : 1]); t.px(x - 1, y - 1, PRATA[5]); };
const monte = (t, x0, x1, alto, s) => {
  const topo = (x) => 325 - alto * Math.sin((Math.PI * (x - x0)) / (x1 - x0)) ** 0.8 + 2 * noise(x / 6, s);
  for (let x = x0; x < x1; x++) for (let y = Math.round(topo(x)); y < 326; y++) t.px(x, y, tom(OURO, 0.16 + 0.1 * noise2(x / 5, y / 3, s)));
  const n = Math.round((x1 - x0) * alto * 0.085);
  for (let i = 0; i < n; i++) { const x = x0 + 4 + rand(i, s) * (x1 - x0 - 8), y = lerp(topo(x) + 1, 324, rand(i, s, 1)), k = 0.42 + 0.3 * smooth(30, 0, y - topo(x)) + 0.24 * (rand(i, s, 2) - 0.5); for (let v = -1; v <= 2; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u / 3.4, v < 1 ? v / 1.5 : (v - 1) / 1.5) < 1) t.px(x + u, y + v, tom(OURO, v > 0 ? k - 0.26 : u === -1 && v === 0 ? k + 0.24 : k)); }
  for (let i = 0; i < n / 16; i++) { const x = x0 + 8 + rand(i, s, 3) * (x1 - x0 - 16); joia(t, x, topo(x) + 3 + 14 * rand(i, s, 4), JOIAS[i % 4], 2 + (i % 2)); }
  return topo;
};
const esquerda = monte(fundo, 6, 124, 46, 1121), meio = monte(fundo, 108, 236, 58, 1122), direita = monte(fundo, 250, 474, 70, 1123);
// um espelho, uma chave, um relógio de bolso, colheres e uma coroa pequena
for (let v = -21; v <= 21; v++) for (let u = -15; u <= 15; u++) { const d = Math.hypot(u / 15, v / 21); if (d < 1) fundo.px(64 + u, 268 + v, d > 0.76 ? tom(OURO, 0.62 - 0.26 * (u / 15) - 0.2 * (v / 21)) : tom(PRATA, 0.5 + 0.3 * (((u + v + 60) % 17) < 5 ? 1 : 0) - 0.01 * v)); }
for (let v = 0; v < 14; v++) for (let u = -2; u <= 2; u++) fundo.px(64 + u, 289 + v, tom(OURO, 0.6 - 0.1 * u));
const chave = (x, y, d) => { for (let k = 0; k < 30; k++) for (let g = 0; g < 3; g++) fundo.px(x + d * k * 0.8, y - k * 0.6 + g, tom(PRATA, 0.8 - 0.2 * g)); for (let a = 0; a < TAU; a += 0.1) for (const r of [5, 6, 7]) fundo.px(x + d * 27 + r * Math.cos(a), y - 19 + r * Math.sin(a), tom(PRATA, 0.62 - 0.2 * Math.sin(a + 0.6))); for (const k of [2, 6]) for (let g = 0; g < 6; g++) fundo.px(x + d * k, y + g, PRATA[3]); };
chave(286, 280, 1); chave(440, 268, -1);
for (let v = -13; v <= 13; v++) for (let u = -13; u <= 13; u++) { const d = Math.hypot(u, v); if (d < 13.4) fundo.px(352 + u, 246 + v, d > 10.6 ? tom(OURO, 0.66 - 0.02 * (u + v)) : (Math.abs(u) < 1 && v < 1 && v > -8) || (Math.abs(v - u * 0.5) < 0.8 && u > 0 && u < 7) ? hex("#2b1713") : d > 8 && Math.round((Math.atan2(v, u) * 12) / TAU) * (TAU / 12) - Math.atan2(v, u) < 0.09 && Math.round((Math.atan2(v, u) * 12) / TAU) * (TAU / 12) - Math.atan2(v, u) > -0.09 ? hex("#584028") : tom(PRATA, 0.9)); }
for (let v = 0; v < 8; v++) for (let u = -2; u <= 2; u++) if (Math.abs(u) === 2 || v < 2) fundo.px(352 + u, 226 + v, OURO[3]);
for (const [x, y, a] of [[160, 262, -1.2], [30, 292, -1.9], [402, 252, -1.1], [262, 300, -2]]) { for (let k = 0; k < 20; k++) for (let g = 0; g < 2; g++) fundo.px(x + k * Math.cos(a) + g, y + k * Math.sin(a), tom(PRATA, 0.7 - 0.3 * g)); for (let v = -5; v <= 5; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u / 3.4, v / 5) < 1) fundo.px(x + 24 * Math.cos(a) + u, y + 24 * Math.sin(a) + v, tom(PRATA, 0.8 - 0.1 * u)); }

// ------------------------------------------------------------ 4. o que é sólido
const blocos = new Tela(W, H);
// o chão e as paredes: gravetos grossos, bem apertados
const cheio = (x, y) => solido(x, y) && (y >= 324 || x < 12 || x >= 468);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (cheio(x, y)) blocos.px(x, y, tom(GRAVETO, 0.1 + 0.08 * noise2(x / 5, y / 3, 1131)));
gravetos(blocos, 420, GRAVETO, (i, k) => { const x = rand(i, 1132) * W, y = 325 + 34 * rand(i, 1133); return [x, y, (rand(i, 1134) - 0.5) * 0.7, 12 + 22 * rand(i, 1135), 0.18 + 0.2 * k + 0.4 * smooth(352, 324, y) + 0.2 * (rand(i, 1136) - 0.5)]; }, (x, y) => y >= 324);
for (const lado of [0, 1]) gravetos(blocos, 190, GRAVETO, (i, k) => [lado ? 474 : 5, 330 * rand(i, 1137 + lado), (rand(i, 1139) - 0.5) * 1.5, 8 + 12 * rand(i, 1140), 0.2 + 0.36 * k + 0.2 * (rand(i, 1141) - 0.5)], (x, y) => (lado ? x > 465 : x < 15) && (lado || y < 97 || y > 166));
ninho(blocos, [0, 144, 60, 168], GRAVETO, 1142);
ninho(blocos, [360, 120, 444, 144], GRAVETO, 1143);
pintaGalhos(fundo, [[470, 190, 9, 430, 158, 6], [430, 158, 6, 402, 142, 4], [470, 176, 6, 446, 146, 4]], cascaDe(CASCA, { semente: 1144, lado: -1, base: 0.34 }));
// a arca roubada, em cima das moedas
for (let y = 252; y < 276; y++) for (let x = 132; x < 192; x++) { const u = (x - 132) % 15, tampa = y < 262; blocos.px(x, y, u < 3 || x > 188 || y === 262 || y === 263 || y > 273 ? tom(OURO, 0.7 - 0.12 * u - (y === 263 ? 0.24 : 0) - 0.006 * (x - 132)) : tom(GRAVETO, (tampa ? 0.66 - 0.03 * (y - 252) : 0.46 - 0.01 * (y - 264)) + 0.1 * noise2(x / 9, y / 1.6, 1145))); }
for (let x = 132; x < 192; x++) blocos.px(x, 252, tom(OURO, 0.86));
for (let v = 0; v < 8; v++) for (let u = -3; u <= 3; u++) blocos.px(162 + u, 260 + v, v > 3 && Math.abs(u) < 1 ? hex("#1f110e") : tom(OURO, 0.84 - 0.05 * v - 0.05 * u));
// a tabuleta de uma padaria, pendurada por duas correntes
for (const x of [246, 281]) for (let y = 0; y < 192; y++) if (y % 6 < 5) for (const u of y % 6 < 1 || y % 6 > 3 ? [0] : [-1, 1]) fundo.px(x + u, y, tom(PRATA, 0.5 - 0.16 * u));
for (let y = 192; y < 216; y++) for (let x = 240; x < 288; x++) { const beira = y < 195 || y > 212 || x < 243 || x > 284; blocos.px(x, y, tom(GRAVETO, (beira ? 0.8 : 0.5) - 0.006 * (x - 240) - (y > 212 ? 0.3 : 0) + 0.1 * noise2(x / 12, y / 1.7, 1146))); }
for (let a = 0; a < TAU; a += 0.03) for (const g of [0, 1, 2]) blocos.px(264 + (9 - g) * Math.cos(a) * (1 + 0.24 * Math.cos(2 * a)), 204 + (6.4 - g * 0.8) * Math.sin(a), tom(OURO, 0.62 + 0.1 * g - 0.2 * Math.sin(a)));
linha(blocos, [[258, 209], [268, 200]], OURO[3]); linha(blocos, [[270, 209], [260, 200]], OURO[4]);
iluminar(blocos, SOL[0], 90, 280, hex("#ffae48"), 0.5, { base: 0.12 });
iluminar(fundo, SOL[0], 90, 300, hex("#ffae48"), 0.35, { base: 0.12 });
fundo.cada((x, y, c) => (c && y > 200 ? mix(c, LONGE[0], 0.26) : undefined)); // o tesouro fica atrás de quem passa
for (let i = 0; i < 40; i++) { const x = 20 + rand(i, 1147) * 440, k = 0.4 + 0.4 * rand(i, 1148); if (x < 130 || x > 200) for (const [u, v] of [[-1, 0], [0, 0], [1, 0]]) blocos.px(x + u, 323 + v, tom(OURO, k - 0.1 * u)); }

// ------------------------------------------------------------ 5. o rei dos corvos, que não tira os olhos do visitante
const rei = folhaDeQuadros(8, 8, [0, 0, 36, 40], (i) => {
  const t = new Tela(36, 40), respira = i % 4 === 1 || i % 4 === 2 ? 1 : 0, vira = i === 5 || i === 6;
  esculpe(t, membro([24, 26, 4], [32, 36, 2.4]), CORVO, { base: 0.1 });
  for (const x of [15, 20]) { linha(t, [[x, 33], [x, 38]], OURO[2]); linha(t, [[x - 2, 39], [x + 2, 39]], OURO[2]); }
  esculpe(t, elipse(18, 26 - respira * 0.5, 8.6, 9.5 + respira * 0.5, -0.35), CORVO, { base: 0.12, textura: (x, y) => ((x + 2 * y) % 7 < 1 ? 0.1 : 0) });
  esculpe(t, membro([20, 21, 4.4], [25, 31, 2.2]), CORVO, { base: 0.22, textura: (x, y) => (y % 4 === 0 ? -0.12 : 0) });
  const cx = vira ? 17 : 14, cy = 14 - respira;
  esculpe(t, elipse(cx, cy, 6.4, 6), CORVO, { base: 0.16 });
  if (vira) poligono(t, [[cx + 4, cy - 2], [cx + 13, cy + 2], [cx + 4, cy + 4]], (x, y) => tom(OURO, y > cy + 1 ? 0.34 : 0.62));
  else poligono(t, [[cx - 4, cy - 2], [cx - 13, cy + 2], [cx - 4, cy + 4]], (x, y) => tom(OURO, y > cy + 1 ? 0.34 : 0.62));
  const olho = cx + (vira ? 2 : -3);
  if (i === 3) linha(t, [[olho - 1, cy - 1], [olho + 1, cy - 1]], CORVO[5]);
  else for (const [u, v, c] of [[0, -2, 0], [1, -2, 0], [0, -1, 0], [1, -1, 1]]) t.px(olho + u, cy + v, c ? hex("#1f110e") : hex("#ffd45c"));
  contorno(t, hex("#050409"));
  for (let u = -5; u <= 5; u++) for (let v = 0; v < (u % 5 === 0 ? 7 : Math.abs(u) % 5 === 1 || Math.abs(u) % 5 === 4 ? 5 : 3); v++) t.px(cx + u, cy - 5 - v, tom(OURO, 0.8 - 0.05 * (u + 5) + (v === 0 ? -0.2 : 0)));
  t.px(cx, cy - 7, JOIAS[0][1]); t.px(cx - 4, cy - 6, JOIAS[1][1]); t.px(cx + 4, cy - 6, JOIAS[2][1]);
  return t;
});
const brilho = folhaDeQuadros(8, 8, [0, 0, 11, 11], (i) => { const t = new Tela(11, 11), l = [0, 1, 2, 4, 5, 3, 1, 0][i]; for (let k = -l; k <= l; k++) { t.px(5 + k, 5, PRATA[Math.abs(k) > 2 ? 4 : 5]); t.px(5, 5 + k, PRATA[Math.abs(k) > 2 ? 4 : 5]); } return t; });
const BRILHOS = [[40, 296], [100, 300], [148, 268], [196, 290], [300, 288], [330, 270], [390, 262], [430, 292], [62, 262], [352, 240], [186, 306], [276, 306]].map(([x, y], i) => [x - 5, y - 5, i * 1.37]);

salvarCena("2-8-direita/1", "Ninho dos Corvos", { ceu, fora, parede, fundo, blocos, rei, brilho }, {
  pista: "Na colina, um galho sai da tela. O que brilha acaba lá.",
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "fora" },
    { tipo: "imagem", arquivo: "parede" },
    { tipo: "luzes", cor: "ffb03a", forca: 0.3, treme: 0.04, em: [[222, 90, 170]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "rei", quadros: 8, colunas: 8, porSegundo: 2.4, em: [[408, 80, 0]] },
    { tipo: "quadros", arquivo: "brilho", quadros: 8, colunas: 8, porSegundo: 10, em: BRILHOS, voo: { x: 0, y: 0, dura: 0.8, pausa: 3.4 } },
  ],
  frente: [{ tipo: "particulas", n: 26, semente: 83, area: [40, 20, 400, 300], vx: 2, vy: 4, balanco: [12, 8], tamanho: [1, 1], cores: ["ffe794", "fdbd48"], pisca: 4, halo: 5, forca: 0.7, soma: true }],
});
