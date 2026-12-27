// Pinta o cenário da décima fase: o ninho da hidra, uma ruína que flutua sob um eclipse, com o arco do portal.
//   node arte/fase1-10.mjs            grava as camadas em src/main/resources/cenario/1-10
//   node arte/fase1-10.mjs previa.png grava também uma prévia

import {
  alvenaria, clamp, curva, degrau, fbm, folhaDeQuadros, H, hera, hex, mapa, massa, mix, noise, noise2, nuvem, pisos, rampa, rand, rgba, Rng, rochas,
  salvarCena, smooth, Tela, tom, W,
} from "./pincel.mjs";
import { pendente } from "./encanto.mjs";
import { arcoDoPortal, riscaRunas } from "./mata.mjs";
import { ceuEmFaixas, estrelado, ilha, marDeNuvens } from "./pecas.mjs";

const CEU = rampa("#0d0718", "#170a26", "#250e36", "#3a1346", "#551a52", "#74235a", "#97305c", "#b9455d", "#d5645f", "#e88a6c", "#f0a982", "#e6b295");
const SANGUE = rampa("#1f0b2c", "#35103c", "#54194a", "#7b2654", "#a53a59", "#cd5a5f", "#eb8668", "#fbb884", "#ffe0ae");
const PEDRA = rampa("#0a0614", "#140d22", "#211733", "#322446", "#46335a", "#5e476e", "#7b6083", "#9c7f98", "#c0a3ab", "#e2c7bf");
const FRIA = rampa("#0b0a1c", "#161530", "#242446", "#36375e", "#4d5078", "#6a6e94", "#8e92b0", "#b7b9cb");
const RUNA = rampa("#3a1d66", "#6a35b4", "#a463f0", "#d7a8ff", "#ffffff");
const CASCA_OVO = rampa("#16202e", "#22384a", "#2f5a66", "#458578", "#74b38a", "#b7dda0", "#f0f7c8");
const ERVA = rampa("#12101f", "#1f1b33", "#322747", "#4d3658", "#744a66", "#a2636f");

const solido = mapa("1-10/2"), chao = massa(solido, { semente: 210, lado: 1.4, desce: 3, come: 2 }), CX = 306, PISO = 204, SOL = [104, 92];

// ------------------------------------------------------------ 1. o céu e o eclipse
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - SOL[0], y + 0.5 - SOL[1]), a = Math.atan2(y - SOL[1], x - SOL[0]);
  if (d < 31) return hex(d > 29.4 ? "#2a0d2c" : "#0a0512");
  const coroa = 0.5 + 0.5 * noise(a * 3.4, 211) + 0.3 * noise(a * 9, 212);
  if (d < 34) return hex(d < 32.4 ? "#fff6dc" : "#ffc98a");
  let v = 0.04 + 0.92 * smooth(10, 372, y) ** 1.35 + 0.1 * fbm(x / 70, y / 24, 213);
  v += 0.62 * Math.exp(-(d - 34) / (9 + 15 * coroa)) + 0.16 * Math.exp(-(d - 34) / 70);
  return tom(CEU, degrau(clamp(v, 0, 0.999), 24, x, y));
});
for (let i = 0; i < 90; i++) {
  const x = rand(i, 214) * W, y = rand(i, 215) ** 1.6 * 170;
  if (Math.hypot(x - SOL[0], y - SOL[1]) > 62) ceu.tinge(x, y, hex("#f3d9ff"), (0.3 + 0.6 * rand(i, 216)) * smooth(180, 60, y));
}
// nuvens em espiral em volta da ruína, acesas pelo horizonte
const faixa = (lista, r, { claro, achata, some }) => {
  const t = new Tela(W, H);
  for (const [x, base, larg, h, n, s] of lista)
    nuvem((X, Y, k, a) => {
      const f = degrau(clamp(a / some) * smooth(base, base - 13, Y), 7, Math.floor(X), Math.floor(Y)), x = ((Math.floor(X) % W) + W) % W, y = Math.round(base - (base - Y) * achata);
      if (f > 0.05) t.px(x, y, rgba(tom(r, 1 - k), Math.max(f, (t.ler(x, y) >>> 24) / 255)));
    }, x, base, larg, h, { n, semente: s, claro });
  return t;
};
const longe = faixa([[60, 214, 190, 40, 13, 221], [220, 190, 150, 30, 10, 222], [400, 206, 200, 44, 13, 223], [330, 232, 170, 30, 11, 224], [140, 246, 180, 30, 11, 225], [460, 250, 130, 26, 9, 226]], SANGUE, { claro: 0.62, achata: 0.46, some: 0.4 });
const perto = faixa([[40, 344, 200, 60, 14, 231], [190, 356, 180, 50, 13, 232], [330, 346, 200, 62, 14, 233], [450, 358, 170, 50, 12, 234]], rampa("#2a1036", "#451644", "#6d2450", "#9a3a58", "#c65f60", "#e98e6d", "#fbbd8c"), { claro: 0.66, achata: 0.62, some: 0.45 });
// torres do castelo, lá embaixo, furando as nuvens
const torres = new Tela(W, H);
for (const [x, y, l, s] of [[34, 296, 13, 1], [62, 318, 9, 2], [396, 300, 12, 3], [430, 284, 15, 4], [456, 312, 9, 5], [230, 322, 10, 6]])
  for (let v = y; v < H; v++) for (let u = -l; u <= l; u++) {
    const ponta = v - y, meia = ponta < l * 2.2 ? (ponta / (l * 2.2)) * (l + 1) : l - 2;
    if (Math.abs(u) <= meia) torres.px(x + u, v, mix(tom(PEDRA, 0.24 + 0.22 * (u < 0 ? 1 : 0) + 0.05 * noise2(u / 2, v / 4, s)), hex("#a3405c"), degrau(0.25 + 0.7 * smooth(y, y + 60, v), 8, x + u, v)));
  }

// ------------------------------------------------------------ 2. atrás: o arco, colunas partidas e pedaços soltos
const fundo = new Tela(W, H);
const pedraLuz = (x, y) => 0.12 * smooth(130, 0, Math.hypot(x - SOL[0], y - SOL[1])) - 0.05;
// pedras que flutuam ao redor
for (const [x, y, rx, ry, s] of [[206, 116, 13, 7, 1], [184, 150, 7, 4, 2], [438, 96, 15, 8, 3], [462, 134, 8, 5, 4], [418, 144, 6, 4, 5], [40, 184, 10, 5, 6], [446, 226, 11, 6, 7], [150, 206, 6, 4, 8]])
  rochas(fundo, [x - rx - 3, y - 4, x + rx + 3, y + ry * 2.4], (X, Y) => { const u = (X - x) / rx, v = Y - y - 1.6 * noise(X / 4, 240 + s); return Math.abs(u) < 1 && v > -2 && v < ry * 2 * (1 - u * u) ** 0.7; }, { semente: 240 + s, pedra: PEDRA, tam: [7, 6], base: 0.4, luz: (X, Y) => 0.2 - 0.03 * (Y - y) });
const coluna = (x, topo, l) => {
  alvenaria(fundo, [x - l, topo - 4, x + l, PISO], (X, Y) => Y > topo + 3 * noise(X / 3, x) && Math.abs(X + 0.5 - x) < l - 1, { semente: 250 + x, pedra: PEDRA, fria: FRIA, base: 0.42, alto: [10, 13], largo: [l * 2, l * 2 + 1], luz: (X) => 0.2 * smooth(l, -l, X - x) - 0.12 });
  for (let v = 0; v < 6; v++) for (let u = -l - 1 + (v < 2 ? 1 : 0); u <= l + 1 - (v < 2 ? 1 : 0); u++) fundo.px(x + u, PISO - 6 + v, tom(PEDRA, (v === 0 ? 0.8 : 0.5) - 0.02 * u - 0.04 * v));
};
coluna(232, 150, 7);
coluna(383, 128, 7);
const RUNAS = arcoDoPortal(fundo, CX, PISO, { pedra: PEDRA, fria: FRIA, semente: 251 });
riscaRunas(RUNAS, (x, y) => fundo.px(x, y, RUNA[1]));
// ovos no canto da arena: o ninho
const ovo = (x, y, rx, ry, s, quebrado) => {
  for (let v = -ry; v <= ry; v++) for (let u = -rx; u <= rx; u++) {
    const larg = rx * Math.sqrt(1 - (v / ry) ** 2) * (1 - 0.18 * (-v / ry));
    if (Math.abs(u) > larg || (quebrado && v < -ry * 0.25 + 3 * ((((u + 40) % 5) / 5) * 2 - 1))) continue;
    const mancha = noise2((x + u) / 3.2, (y + v) / 3.2, s) > 0.22 ? -0.2 : 0;
    fundo.px(x + u, y + v, tom(CASCA_OVO, 0.62 - (0.34 * u) / rx - (0.26 * v) / ry + mancha));
  }
};
ovo(362, 195, 8, 10, 261);
ovo(349, 198, 6, 7, 262, true);
ovo(373, 199, 5, 6, 263);
for (let i = 0; i < 90; i++) { const x = 340 + 44 * rand(i, 264), y = PISO - 1 - 7 * rand(i, 265), a = 0.7 * (rand(i, 266) - 0.5); for (let k = 0; k < 9; k++) fundo.px(x + k * Math.cos(a), y + k * Math.sin(a), tom(PEDRA, 0.2 + 0.45 * rand(i, 267))); }

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), dentro = (x, y) => chao.acima(x, y) > 0 && !(x > 384 && y > 229);
rochas(blocos, [0, 0, W, H], dentro, { semente: 271, pedra: PEDRA, tam: [15, 11], base: 0.46, luz: (x, y) => 0.12 - 0.3 * smooth(8, 60, chao.acima(x, y)) + pedraLuz(x, y) - (chao.abaixo(x, y) < 4 ? 0.14 : 0) });
// lajes por cima, com uma faixa entalhada na arena
alvenaria(blocos, [0, 0, W, H], (x, y) => dentro(x, y) && chao.acima(x, y) <= 9, { semente: 272, pedra: PEDRA, fria: FRIA, base: 0.6, alto: [9, 10], largo: [17, 27], luz: (x, y) => (chao.acima(x, y) < 3 ? 0.18 : 0) + pedraLuz(x, y) });
for (let x = 216; x < 396; x++) {
  const m = (x - 216) % 14, liso = chao.acima(x, 216) > 9 && chao.acima(x, 226) > 9;
  if (liso) for (const [y, k] of [[215, 0.12], [216, 0.72], [225, 0.14]]) blocos.px(x, y, tom(PEDRA, k));
  if (liso && ((m > 2 && m < 11 && (m === 3 || m === 10)) || m === 6 || m === 7)) for (let y = 218 + (m === 6 || m === 7 ? 2 : 0); y < 223; y++) blocos.px(x, y, tom(PEDRA, 0.16));
}
// a beira de baixo da arena pega o fogo do horizonte
for (let y = 215; y < 270; y++) for (let x = 205; x < 410; x++) if (dentro(x, y) && chao.abaixo(x, y) < 6) blocos.tinge(x, y, hex("#f07a5e"), 0.5 - 0.08 * chao.abaixo(x, y));
for (const [x0, y0, x1, y1] of [[24, 252, 84, 276], [168, 312, 228, 336]]) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (dentro(x, y) && chao.abaixo(x, y) < 5) blocos.tinge(x, y, hex("#f07a5e"), 0.42 - 0.08 * chao.abaixo(x, y));
hera(blocos, [216, 206, 381, 262], (x, y) => (dentro(x, y) ? 0.5 * smooth(0.1, 0.6, noise(x / 22, 273)) * smooth(256, 214, y) : 0), ERVA, { semente: 274, base: 0.4 });

// ------------------------------------------------------------ 4. o que brilha e o que se mexe
const runas = new Tela(W, H);
for (const [x, y] of RUNAS) for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const d = Math.hypot(u, v) / 5; if (d < 1) runas.px(x + u, y + v, rgba(RUNA[1], 0.34 * (1 - d))); }
riscaRunas(RUNAS, (x, y) => runas.px(x, y, RUNA[2]));
const coroa = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - SOL[0], y + 0.5 - SOL[1]), a = Math.atan2(y - SOL[1], x - SOL[0]);
  if (d < 33 || d > 96) return 0;
  const raio = smooth(0.1, 0.7, noise(a * 6.4, 281)) * smooth(96, 40, d) + 0.5 * Math.exp(-(d - 33) / 7);
  return rgba(hex("#ff9d6a"), degrau(0.5 * clamp(raio), 10, x, y));
});
// raios roxos entre as nuvens
const raio = folhaDeQuadros(6, 6, [0, 0, 60, 96], (i) => {
  const t = new Tela(60, 96), rng = new Rng(290 + (i >> 1));
  if (i > 3) return t;
  let x = 30;
  for (let y = 0; y < 96; y++) { x += rng.range(-1.7, 1.7) + (y % 17 === 0 ? rng.range(-7, 7) : 0); x = clamp(x, 6, 54); t.px(x, y, i % 2 ? RUNA[2] : hex("#ffffff")); t.px(x + 1, y, RUNA[2]); if (rng.next() < 0.03) for (let k = 0, q = x; k < 12 && y + k < 96; k++) t.px((q += rng.range(-2.5, 1.2)), y + k, RUNA[1]); }
  return t;
});
const frente = new Tela(W, H);
for (const [x, s] of [[0, 1], [150, 2], [330, 3], [470, 4]]) nuvem((X, Y, k, a) => Y > 318 && frente.px(X, Y, rgba(tom(SANGUE, 0.5 - 0.4 * k), degrau(clamp(a / 0.5) * 0.85, 6, Math.floor(X), Math.floor(Y)))), x, 372, 170, 46, { n: 10, semente: 295 + s });

salvarCena("1-10/2", "Ninho da Hidra", { ceu, longe, torres, perto, fundo, blocos, runas, coroa, raio, frente }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "coroa", soma: true, pulso: [0.45, 1, 5] },
    { tipo: "quadros", arquivo: "raio", quadros: 6, colunas: 6, porSegundo: 12, em: [[196, 96, 0]], voo: { x: 0, y: 0, dura: 0.5, pausa: 6 } },
    { tipo: "quadros", arquivo: "raio", quadros: 6, colunas: 6, porSegundo: 12, em: [[404, 88, 2]], voo: { x: 0, y: 0, dura: 0.5, pausa: 9 } },
    { tipo: "imagem", arquivo: "longe", corre: -3 },
    { tipo: "imagem", arquivo: "torres" },
    { tipo: "imagem", arquivo: "perto", corre: 5 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "runas", soma: true, pulso: [0.35, 1, 3] },
    { tipo: "luzes", cor: "a463f0", forca: 0.32, treme: 0.1, em: [[CX, 174, 70]] },
    { tipo: "imagem", arquivo: "blocos" },
  ],
  frente: [
    { tipo: "particulas", n: 34, semente: 4, area: [0, 60, 480, 300], vx: 5, vy: -14, balanco: [7, 0.5], tamanho: [1, 2], cores: ["ffb070", "ff7a5a", "d7a8ff"], pisca: 0.8, halo: 5, forca: 0.8, soma: true },
    { tipo: "imagem", arquivo: "frente", corre: 9 },
  ],
});

// ============================================================ o primeiro andar: as colunas quebradas
{
  const P = pisos("1-10/1"), f = new Tela(W, H), b = new Tela(W, H), rubro = ceuEmFaixas(new Tela(W, H), CEU, { y1: 380, curva: 1.3, semente: 1301, clarao: [330, 300, 150, 0.24] });
  estrelado(rubro, 80, ["#e6b295", "#d7a8ff"], { semente: 1302, y1: 170 });
  // o esqueleto da avó da hidra, meio enterrado nas nuvens: costelas e um crânio de lado
  const osso = new Tela(W, H), viga = (pontos) => curva(pontos).forEach(([x, y, g]) => { for (let v = -g; v <= g; v += 0.5) for (let u = -g; u <= g; u += 0.5) if (u * u + v * v <= g * g) osso.px(x + u, y + v, tom(SANGUE, clamp(0.42 - 0.2 * ((u + v) / g) * 0.7 + 0.04 * noise2(x / 5, y / 5, 1303)))); });
  for (let i = 0; i < 9; i++) { const x = 128 + i * 29, a = 128 * Math.sin((Math.PI * (i + 1.6)) / 11.4); viga([[x, 306 - 30 * Math.sin(i / 2.4), 5], [x - 24, 306 - a * 0.7, 4.4], [x - 6, 306 - a, 3.4], [x + 22, 306 - a * 0.92, 2]]); }
  viga([[80, 300, 9], [180, 268, 10], [290, 272, 9], [380, 306, 7], [470, 340, 5]]);
  for (let y = -30; y < 40; y++) for (let x = -62; x < 50; x++) { const u = x / (x < 0 ? 62 : 48), v = y / (30 + 10 * u), boca = x < -8 && Math.abs(y - 12 + x * 0.06) < 3.4 + (x % 9 === 0 ? -3 : 0), olho = Math.hypot(x - 8, y + 6) < 8, nariz = Math.hypot(x + 46, y + 4) < 3; if (u * u + v * v < 1 && !boca) osso.px(78 + x, 262 + y, olho || nariz ? SANGUE[1] : tom(SANGUE, clamp(0.52 - 0.18 * v - 0.12 * u + 0.05 * noise2(x / 5, y / 5, 1304)))); }
  osso.cada((x, y, c) => void (c && f.px(x, y, mix(c, rubro.ler(x, y), 0.5 + 0.3 * smooth(200, 330, y)))));
  const morto = new Tela(W, H); marDeNuvens(morto, SANGUE, [[306, 34, -0.18], [332, 34, -0.04]], 1311);
  // colunas partidas que boiam, com pedaços soltos em volta
  const caco = (x, y, l, a, s) => rochas(f, [x - l, y - 2, x + l, y + a + 4], pendente(x - l / 2, x + l / 2, y, a, s), { semente: s, pedra: FRIA, tam: [8, 7], base: 0.42, luz: pedraLuz });
  for (const [x, topo, base, g] of [[170, 190, 300, 9], [286, 60, 210, 11], [404, 116, 330, 12], [30, 150, 290, 8], [450, 30, 120, 8]]) { for (let y = topo; y < base; y++) for (let u = -g; u < g; u++) { if (y < topo + 5 * noise(u / 3, x) + 4 || y > base - 6 - 5 * noise(u / 4, x + 1)) continue; const q = (u + g) / (2 * g), tambor = (y - topo) % 34 < 2; f.px(x + u, y, tom(FRIA, clamp(0.2 + 0.36 * Math.sin(Math.PI * clamp(q * 0.9 + 0.05)) * (0.6 + 0.6 * q) + ((u + g) % 4 === 0 ? -0.1 : 0) - (tambor ? 0.18 : 0) + 0.05 * noise2(u, y / 4, x)))); } caco(x, base + 6, g * 1.4, 12, x); }
  for (let i = 0; i < 26; i++) caco(rand(i, 1321) * W, 20 + rand(i, 1322) * 280, 3 + 8 * rand(i, 1323), 4 + 9 * rand(i, 1324), 1330 + i);
  P.forEach((p, i) => { ilha(b, f, p, { pedra: PEDRA, topo: ERVA, semente: 1341 + i * 5, ponta: 28, claro: 0.52, lamina: 4 }); if (p.x1 - p.x0 > 60) { const x = i % 2 ? p.x0 + 12 : p.x1 - 12, h = 20 + 14 * rand(i, 1351); for (let v = 0; v < h; v++) for (let u = -5; u < 5; u++) if (v < h - 4 - 3 * noise(u / 2, i)) f.px(x + u, p.y - v, tom(PEDRA, clamp(0.66 - 0.05 * (u + 5) + ((u + 5) % 3 === 0 ? -0.1 : 0) + (v < 4 ? 0.16 : 0)))); } });
  salvarCena("1-10/1", "Ninho da Hidra", { ceu: rubro, longe, fundo: f, morto, blocos: b, raio, frente }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "raio", quadros: 6, colunas: 6, porSegundo: 12, em: [[120, 60, 0]], voo: { x: 0, y: 0, dura: 0.5, pausa: 8 } },
      { tipo: "quadros", arquivo: "raio", quadros: 6, colunas: 6, porSegundo: 12, em: [[360, 40, 3]], voo: { x: 0, y: 0, dura: 0.5, pausa: 11 } },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "morto", corre: 4 }, { tipo: "imagem", arquivo: "blocos" },
      { tipo: "particulas", n: 34, semente: 104, area: [0, 60, 480, 300], vx: 5, vy: -14, balanco: [7, 0.5], tamanho: [1, 2], cores: ["ffb070", "ff7a5a", "d7a8ff"], pisca: 0.8, halo: 5, forca: 0.8, soma: true },
    ],
    frente: [],
  });
}
