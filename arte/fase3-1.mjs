// Pinta o cenário da fase 3-1: uma gruta de tijolos e cristais, com fios d'água que caem de uma fenda no teto.
//   node arte/fase3-1.mjs            grava as camadas em src/main/resources/cenario/3-1
//   node arte/fase3-1.mjs previa.png grava também uma prévia

import {
  alvenaria, cipo, clamp, degrau, fbm, H, hex, iluminar, mapa, mix, noise, noise2, nuvem, pisos, rampa, rand, rochas, salvarCena, smooth, TAU, Tela,
  tom, W,
} from "./pincel.mjs";
import { bruma, coral, druza, filete, lasca, pendente, respingo, voluta } from "./encanto.mjs";
import { cheio } from "./escultura.mjs";
import { arcoDoPortal, riscaRunas } from "./mata.mjs";
import { estrelado, ilha } from "./pecas.mjs";

const CEU = rampa("#160b36", "#231048", "#36145e", "#4c1a76", "#64228a", "#7e2c9a", "#9c3cac", "#bc54bc");
const LONGE = rampa("#140f3c", "#1a1a50", "#1f2a62", "#254072", "#2e5a80");
const TIJOLO = rampa("#0c0620", "#170b34", "#24124a", "#331a62", "#46267c", "#5c3696", "#7a50b2");
const BEIRA = rampa("#1a1c5c", "#28388c", "#3a5ab8", "#5482dc", "#6fb0f0", "#92dcf8", "#dcfaff");
const CRISTAL = rampa("#5c1470", "#8e2090", "#c832a8", "#f452c0", "#ff86dc", "#ffbcf0", "#fff0fc");
const GRAMA = rampa("#0e3a52", "#14586a", "#1e8080", "#32aa92", "#5cd4a8", "#a0f4c8");
const AGUA = rampa("#2a50c0", "#3c78e4", "#5ca4fa", "#90ccff", "#c8ecff", "#ffffff");

const solido = mapa("3-1/1"), JORROS = [[112, 324, 8], [268, 288, 11]];

// ------------------------------------------------------------ 1. o fundo da gruta: bruma roxa, nuvens e morros azuis
const nevoa = bruma(CEU, 1401, { x: 90, y: 60, n: 18 });
const ceu = new Tela(W, H).cada((x, y) => nevoa(x, y, 0.16 + 0.42 * Math.exp(-(((x - 210) / 170) ** 2) - ((y - 110) / 120) ** 2) + 0.05 * fbm(x / 20, y / 14, 1402)));
for (const [x, base, l, a, s] of [[250, 190, 150, 74, 1], [320, 150, 130, 66, 2], [180, 232, 120, 50, 3], [60, 170, 90, 44, 4]])
  nuvem((X, Y, k, q) => { const f = degrau(0.7 * clamp(q / 0.5), 6, X, Y); if (rand(Math.floor(X), Math.floor(Y), 1403) < f + 0.2 && f > 0.1) ceu.px(X, Y, mix(ceu.ler(X, Y) || CEU[2], tom(CEU, 0.3 + 0.62 * k), f)); }, x, base, l, a, { n: 9, semente: 1404 + s });
for (let i = 0; i < 90; i++) ceu.px(rand(i, 1405) * W, rand(i, 1406) * 280, mix(CEU[6], hex("#ffd8ff"), rand(i, 1407)));
const morro = (base, sobe, k, s) => { for (let x = 0; x < W; x++) { const y0 = base - sobe * smooth(200, 480, x) - 26 * smooth(120, 0, x) + 9 * noise(x / 34, s) + 4 * noise(x / 9, s + 1); for (let y = Math.round(y0); y < H; y++) ceu.px(x, y, tom(LONGE, k + 0.22 * smooth(y0 + 5, y0, y) - 0.2 * smooth(y0, y0 + 90, y) + 0.07 * noise2(x / 6, y / 4, s + 2))); } };
morro(276, 74, 0.52, 1411); morro(300, 56, 0.34, 1414);
const volta = (k) => (x, y, c) => ceu.px(x, y, tom(GRAMA, c * k));
for (const [x, y, a, g, k] of [[322, 252, 40, 1.2, 0.5], [346, 244, 30, -1.1, 0.44], [376, 236, 46, 1.1, 0.5], [402, 232, 30, -1.2, 0.4], [150, 286, 34, 1.1, 0.42], [176, 290, 24, -1.1, 0.4], [448, 226, 34, -1.1, 0.42]]) voluta(volta(k), x, y, a, { gira: g, semente: x });

// ------------------------------------------------------------ 2. atrás: as paredes escuras, as raízes do teto e as pedras que pendem das ilhas
const fundo = new Tela(W, H), parede = (x, y) => {
  const l = 30 + 26 * smooth(120, 60, y) + 10 * noise(y / 16, 1421), d = W - 34 - 34 * smooth(150, 70, y) + 10 * noise(y / 15, 1422), c = 22 + 24 * smooth(330, 420, x) + 10 * smooth(120, 60, x) + 5 * noise(x / 13, 1423);
  return x < l || x > d || y < c;
};
alvenaria(fundo, [0, 0, W, H], parede, { semente: 1424, pedra: TIJOLO, fria: TIJOLO, base: 0.3, alto: [7, 8], largo: [11, 15], luz: (x, y) => (parede(x + 4, y) && parede(x - 4, y) && parede(x, y + 4) ? -0.1 : 0.06) });
fundo.cada((x, y, c) => (c && !(parede(x + 1, y) && parede(x - 1, y) && parede(x, y + 1)) ? tom(BEIRA, 0.24) : undefined));
for (const [x, y, n, s] of [[146, 24, 40, 1], [164, 22, 26, 2], [222, 20, 54, 3], [286, 24, 34, 4], [304, 24, 62, 5], [340, 34, 44, 6], [372, 44, 30, 7], [70, 40, 44, 8], [84, 34, 30, 9], [408, 62, 40, 10]]) cipo(fundo, x, y, n, GRAMA, 1430 + s, 0.34);
const pedra = (d, caixa, s, base) => rochas(fundo, caixa, d, { semente: s, pedra: TIJOLO, tam: [16, 13], base, luz: (x, y) => (d(x - 1, y) ? 0 : 0.22) + (d(x + 1, y) ? 0 : 0.05) });
pedra(pendente(300, 336, 176, 46, 1441, -0.05), [294, 176, 342, 236], 1442, 0.52);
pedra(pendente(120, 180, 164, 48, 1443, 0.08), [114, 164, 186, 224], 1444, 0.52);
pedra(pendente(216, 252, 70, 32, 1445), [210, 70, 258, 110], 1446, 0.5);
// ilhotas longe demais para alcançar
for (const [x, y, l, a, s] of [[216, 236, 26, 34, 1], [372, 118, 34, 40, 2], [44, 226, 20, 26, 3]]) { const d = pendente(x, x + l, y, a, 1450 + s); rochas(fundo, [x - 4, y, x + l + 4, y + a + 6], d, { semente: 1455 + s, pedra: LONGE, tam: [9, 8], base: 0.5 }); for (let u = x - 1; u <= x + l; u++) for (let v = 0; v < 3 + rand(u, s) * 2; v++) fundo.px(u, y - 1 + v, tom(GRAMA, 0.36 - 0.06 * v)); }

// ------------------------------------------------------------ 3. o que é sólido: tijolos com a beira de pedra azul
const blocos = new Tela(W, H);
alvenaria(blocos, [0, 0, W, H], solido, { semente: 1461, pedra: TIJOLO, fria: TIJOLO, base: 0.5, alto: [7, 8], largo: [11, 15], luz: (x, y) => -0.26 * smooth(336, 360, y) });
// a beira: lajotas arredondadas em cima e nos lados, mais claras do lado de fora
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (!solido(x, y)) continue;
  let c = 0, e = 0, d = 0;
  while (c < 9 && y - c > 0 && solido(x, y - c)) c++;
  while (e < 6 && x - e >= 0 && solido(x - e, y)) e++;
  while (d < 6 && x + d < W && solido(x + d, y)) d++;
  const lado = Math.min(x - e < 0 ? 9 : e, x + d >= W ? 9 : d), topo = c < 9 && y - c > 0;
  if (!topo && lado > 5) continue;
  const f = topo ? c : lado, em = topo ? x + 7 : y + 3, i = Math.floor(em / 15), u = ((em % 15) + 15) % 15, fim = topo ? 8 : 5;
  if (u === 14 || f === fim || (f >= fim - 1 && (u === 0 || u === 13))) blocos.px(x, y, TIJOLO[0]);
  else blocos.px(x, y, tom(BEIRA, clamp(0.8 - 0.075 * f * (topo ? 1 : 1.5) - (u === 13 ? 0.12 : 0) + (f <= 1 ? 0.14 : 0) + 0.1 * (rand(i, topo ? 1 : 2, 1462) - 0.5) + 0.06 * noise2(x / 3, y / 2, 1463), 0, 0.999)));
}
// grama nas três ilhas
for (const [x0, x1, y] of [[300, 336, 144], [120, 180, 132], [216, 252, 48]]) for (let x = x0; x < x1; x++) { const n = 3 + 3 * rand(x, y, 1464) + 2 * noise(x / 4, y), sobe = rand(x, y, 1465) < 0.5 ? 1 : 0; for (let v = -sobe; v < n; v++) blocos.px(x, y + v, tom(GRAMA, clamp(0.94 - 0.13 * (v + 1) - (rand(x, v, 1466) < 0.2 ? 0.14 : 0), 0, 0.999))); }
const runas = arcoDoPortal(fundo, 54, 324, { pedra: rampa("#120a2a", "#20143f", "#322358", "#483674", "#645092", "#8a78b4", "#b8a8d6"), fria: TIJOLO, semente: 1467, luz: 1 }), brilho = new Tela(W, H);
riscaRunas(runas, (x, y) => brilho.px(x, y, CRISTAL[5]));

// ------------------------------------------------------------ 4. os cristais, os corais e a luz que eles dão
const DRUZAS = [[426, 204, 46, 1], [138, 324, 34, 2], [134, 132, 28, 3], [324, 144, 20, 5], [364, 288, 30, 6]], flores = new Tela(W, H);
for (const [x, y, a, s] of DRUZAS) druza(flores, x, y, a, CRISTAL, 1470 + s, a > 30 ? 5 : 3);
const pinta = (t, r) => (x, y, k) => t.px(x, y, tom(r, clamp(k, 0, 0.999)));
for (const [x, y, a, s] of [[202, 324, 20, 1], [312, 288, 24, 2], [470, 288, 34, 3], [222, 324, 14, 4], [96, 324, 13, 5]]) coral(pinta(flores, CRISTAL.slice(0, 5)), x, y, a, { semente: 1480 + s, n: a > 22 ? 7 : 5 });
for (const [x, y, a, s] of [[172, 324, 16, 1], [240, 324, 12, 2], [338, 288, 14, 3], [394, 288, 12, 4]]) coral(pinta(flores, GRAMA), x, y, a, { semente: 1490 + s, n: 7, abre: 1.3, grosso: 1 });
for (const t of [fundo, blocos]) for (const [x, y, a] of DRUZAS) iluminar(t, x, y - a * 0.5, a * 2.6, hex("#ff70d8"), 0.62, { base: 0.18 });
for (const t of [fundo, blocos]) for (const [x, , l] of JORROS) for (let y = 40; y < H; y += 60) iluminar(t, x + l / 2, y, 44, hex("#5cb0ff"), 0.3, { base: 0.12 });

salvarCena("3-1/1", "Gruta dos Cristais", {
  ceu, fundo, jorro1: filete(8, 324, AGUA, 1501), jorro2: filete(11, 288, AGUA, 1502), blocos, flores, brilho, respingo: respingo(34, 16, ["#c8ecff", "#90ccff", "#ffffff"], 1503),
}, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "particulas", n: 26, semente: 111, area: [0, 40, 480, 260], vx: 3, vy: -4, balanco: [8, 5], tamanho: [1, 2], cores: ["ff9af0", "b8a0ff"], pisca: 4, halo: 5, forca: 0.8 },
    { tipo: "quadros", arquivo: "jorro1", quadros: 6, porSegundo: 12, em: [[JORROS[0][0], 0, 0]] },
    { tipo: "quadros", arquivo: "jorro2", quadros: 6, porSegundo: 12, em: [[JORROS[1][0], 0, 0.2]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "brilho", soma: true, pulso: [0.35, 1, 3] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "flores" },
    { tipo: "luzes", cor: "ff70d8", forca: 0.5, treme: 0.08, em: DRUZAS.map(([x, y, a]) => [x, y - a * 0.5, a * 1.5]) },
    { tipo: "quadros", arquivo: "respingo", quadros: 6, porSegundo: 12, em: [[JORROS[0][0] - 13, 309, 0], [JORROS[1][0] - 12, 273, 0.3]] },
  ],
  frente: [
    { tipo: "particulas", n: 30, semente: 112, area: [90, 60, 380, 250], vx: 0, vy: -9, balanco: [6, 3], tamanho: [1, 1], cores: ["ffbcf0", "ff86dc", "fff0fc"], pisca: 2.4, halo: 4, forca: 0.9 },
  ],
});

// ============================================================ o segundo andar: dentro do geodo
{
  const P = pisos("3-1/2"), cheio = mapa("3-1/2"), f = new Tela(W, H), b = new Tela(W, H), meio = [246, 170], ar = bruma(CEU, 1511, { x: 70, y: 50, n: 18 });
  const longe2 = (x, y) => Math.hypot((x - meio[0]) / 1.1, y - meio[1]), geodo = new Tela(W, H).cada((x, y) => ar(x, y, 0.12 + 0.74 * Math.exp(-((longe2(x, y) / 116) ** 2)) + 0.05 * fbm(x / 20, y / 14, 1512)));
  estrelado(geodo, 60, [CEU[6], hex("#ffd8ff")], { semente: 1513, y1: H, grandes: 5 });
  // os cristais da casca crescem para o meio, em três voltas: a de trás é azul e quase some
  for (const [r, n, c, l, k, s, cor] of [[292, 44, 118, 24, -0.2, 1, LONGE], [276, 38, 84, 20, -0.42, 2, CRISTAL], [262, 34, 52, 15, -0.2, 3, CRISTAL]]) for (let i = 0; i < n; i++) { const a = (TAU * (i + 0.7 * rand(i, s, 1514))) / n; lasca(f, meio[0] + 1.02 * r * Math.cos(a), meio[1] + 0.8 * r * Math.sin(a), a + Math.PI + 0.34 * (rand(i, s, 1515) - 0.5), c * (0.66 + 0.7 * rand(i, s, 1516)), l * (0.7 + 0.5 * rand(i, s, 1517)), cor, k); }
  // as duas paredes sólidas, de tijolo com a beira azul e cristais novos
  alvenaria(b, [0, 0, W, H], (x, y) => cheio(x, y) && (x < 36 || x >= 444), { semente: 1521, pedra: TIJOLO, fria: TIJOLO, base: 0.46, alto: [7, 8], largo: [11, 15] });
  for (const [x0, s] of [[29, 1], [444, 2]]) for (let y = 0; y < H; y++) for (let u = 0; u < 7; u++) { const m = Math.floor((y + 3) / 15), q = (y + 3) % 15, fora = s === 1 ? 6 - u : u; b.px(x0 + u, y, q === 14 || fora === 6 ? TIJOLO[0] : tom(BEIRA, clamp(0.72 - 0.09 * fora - (q === 13 ? 0.12 : 0) + 0.1 * (rand(m, s, 1522) - 0.5), 0, 0.999))); }
  for (const [x, y, a, c, l] of [[36, 300, -0.5, 30, 10], [36, 306, 0.1, 20, 8], [36, 120, -0.3, 26, 9], [36, 126, 0.4, 18, 7], [444, 210, 3.5, 34, 11], [444, 218, 3, 22, 8], [444, 60, 3.4, 26, 9]]) lasca(f, x, y, a, c, l, CRISTAL, 0);
  P.forEach((p, i) => { const m = (p.x0 + p.x1) / 2, q = p.x1 - p.x0; for (const [u, a, c] of [[-0.3, 1.8, 22], [0.02, 1.56, 38], [0.32, 1.34, 24]]) lasca(f, m + u * q, p.base - 3, a, c * (0.8 + 0.4 * rand(i, 1523)), 11, CRISTAL, -0.1); ilha(b, f, p, { pedra: TIJOLO, topo: GRAMA, semente: 1531 + i, ponta: 0.01, claro: 0.1 }); });
  const NOVAS = [0, 2, 4].map((i) => [P[i].x1 - 10, P[i].y, [20, 24, 18][i / 2]]); for (const [x, y, a] of NOVAS) druza(f, x, y, a, CRISTAL, 1540 + y, 3);
  coral(pinta(f, GRAMA), P[1].x0 + 7, P[1].y, 14, { semente: 1541, n: 6, abre: 1.1, grosso: 1 }); coral(pinta(f, CRISTAL.slice(0, 5)), P[5].x0 + 8, P[5].y, 16, { semente: 1542, n: 5 });
  for (const t of [f, b]) { iluminar(t, meio[0], meio[1], 210, hex("#ff70d8"), 0.5, { base: 0.14 }); iluminar(t, 240, H + 10, 150, hex("#5cb0ff"), 0.4, { base: 0.12 }); }
  salvarCena("3-1/2", "Gruta dos Cristais", { ceu: geodo, fundo: f, blocos: b }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" },
      { tipo: "particulas", n: 30, semente: 113, area: [120, 60, 250, 230], vx: 4, vy: -5, balanco: [10, 6], tamanho: [1, 2], cores: ["ff9af0", "b8a0ff"], pisca: 4, halo: 5, forca: 0.8 },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "luzes", cor: "ff70d8", forca: 0.34, treme: 0.06, em: [[meio[0], meio[1], 130], ...NOVAS.map(([x, y, a]) => [x, y - a * 0.5, a * 1.6])] }, { tipo: "imagem", arquivo: "blocos" },
    ],
    frente: [{ tipo: "particulas", n: 26, semente: 114, area: [40, 20, 400, 330], vx: 0, vy: -9, balanco: [6, 3], tamanho: [1, 1], cores: ["ffbcf0", "ff86dc", "fff0fc"], pisca: 2.4, halo: 4, forca: 0.9 }],
  });
}
