// Pinta o cenário da fase 3-7: lanternas de papel que sobem de um lago tão parado que o céu continua embaixo dele.
//   node arte/fase3-7.mjs            grava as camadas em src/main/resources/cenario/3-7
//   node arte/fase3-7.mjs previa.png grava também uma prévia

import {
  clamp, degrau, desenho, fbm, folhaDeQuadros, H, hex, iluminar, mapa, mix, noise, noise2, nuvem, pisos, rampa, rand, rgba, salvarCena, smooth, TAU,
  Tela, tom, W,
} from "./pincel.mjs";
import { espelho, lanterna } from "./encanto.mjs";
import { disco, estrelado } from "./pecas.mjs";

const CEU = rampa("#2f3584", "#3a4698", "#4a5cae", "#6478c4", "#8292d4", "#a2a4de", "#c0b0e4");
const ROXO = rampa("#241a50", "#2e2262", "#3b2c74", "#4b3888", "#5f479a", "#7a5cae", "#9a78c2", "#c49ad6", "#ecc0e4");
const FAIXA = rampa("#7a5cae", "#b07cc6", "#e09cd4", "#f8bcdc", "#ffdcec");
const PAPEL = rampa("#a85cb8", "#d070c4", "#ee88c0", "#fba4a8", "#ffbc88", "#ffd274", "#ffe884", "#fff8b8");
const AGUA = rampa("#1d1748", "#261d58", "#31266a", "#40327e", "#564498", "#7a62b4");

const solido = mapa("3-7/1"), LAGO = 236;

// ------------------------------------------------------------ 1. o entardecer: azul em cima, roxo embaixo, com riscos cor-de-rosa
const ceu = new Tela(W, H).cada((x, y) => (y < 120 ? tom(CEU, degrau(clamp(0.1 + 0.66 * smooth(20, 170, y) + 0.24 * Math.exp(-(((x - 226) / 130) ** 2)) * smooth(0, 120, y) + 0.05 * fbm(x / 90, y / 40, 2401), 0, 0.999), 16, x, y)) : tom(ROXO, degrau(clamp(0.92 - 0.0068 * (y - 100) + 0.06 * fbm(x / 90, y / 14, 2402), 0, 0.999), 18, x, y))));
for (let y = 120; y < 150; y++) for (let x = 0; x < W; x++) if (degrau(0.9 * smooth(150, 118, y), 9, x, y) > 0.5) ceu.px(x, y, CEU[6]);
for (let i = 0; i < 40; i++) ceu.px(rand(i, 2405) * W, rand(i, 2406) * 90, mix(CEU[4], hex("#ffffff"), rand(i, 2407)));
const faixa = (y0, x0, x1, a, s) => { for (let x = x0; x < x1; x++) { const q = Math.sin((Math.PI * (x - x0)) / (x1 - x0)) ** 0.6, c = y0 + 3 * noise(x / 46, s) + 1.6 * noise(x / 14, s + 1), h = a * q * (0.6 + 0.6 * Math.abs(noise(x / 23, s + 2))); for (let v = -h; v <= h * 0.6; v++) ceu.px(x, c + v, tom(FAIXA, clamp(0.4 + 0.4 * (v / h) + 0.3 * q, 0, 0.999))); } };
faixa(186, -30, 210, 6, 2411); faixa(178, 240, 500, 8, 2412); faixa(206, 60, 330, 4, 2413); faixa(212, 300, 510, 5, 2414); faixa(224, -20, 180, 3, 2415);
const nuvemRoxa = (x, base, l, a, s, r, claro) => nuvem((X, Y, k, q) => { const f = degrau(clamp(q * 5), 4, X, Y); if (f > 0) ceu.px(X, Y, mix(ceu.ler(X, Y) || r[2], tom(r, degrau(clamp(k + 0.07 * noise2(X / 7, Y / 5, s), 0, 0.96), r.length, X, Y) + 0.01), f)); }, x, base, l, a, { n: Math.round(l / 17), semente: s, claro });
nuvemRoxa(54, 182, 250, 118, 2421, ROXO, 0.5); nuvemRoxa(408, 170, 330, 176, 2422, ROXO, 0.4); nuvemRoxa(300, 140, 150, 70, 2423, ROXO, 0.46); nuvemRoxa(170, 208, 110, 30, 2424, ROXO, 0.56); nuvemRoxa(330, 206, 120, 24, 2425, ROXO, 0.6);
// as ilhas ao longe, na linha da água
for (const [x, l, a, s] of [[124, 74, 52, 2431], [176, 44, 34, 2432], [30, 60, 20, 2433], [420, 90, 26, 2434]]) nuvem((X, Y, k) => ceu.px(X, Y, tom(ROXO, degrau(clamp(k * 0.44, 0, 0.96), ROXO.length, X, Y) + 0.01)), x, LAGO, l, a, { n: 9, semente: s, claro: 0.56 });
for (let x = 0; x < W; x++) for (let v = 0; v < 6; v++) ceu.tinge(x, LAGO - 1 - v, FAIXA[2], degrau(0.5 - 0.08 * v, 5, x, LAGO - v));

// ------------------------------------------------------------ 2. as lanternas em que se pisa
const blocos = new Tela(W, H), LUZES = [];
/** Uma lanterna de topo reto, para se ficar de pé: o aro de bambu em cima, o papel aceso e a boca clara embaixo. */
const degrauDePapel = (x0, x1, y0, y1, s) => {
  const a = y1 - y0, cx = (x0 + x1) / 2, m = (x1 - x0) / 2;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const u = (x + 0.5 - cx) / m, v = (y - y0) / (a - 1), dobra = Math.abs(((x - x0) % 12) - 6) < 0.6;
    if (v > 0.9 && Math.abs(u) > 1.02 - (v - 0.9) * 0.8) continue;
    if (y < y0 + 4) { blocos.px(x, y, tom(PAPEL, y === y0 ? 0.999 : 0.24 - 0.06 * (y - y0) + 0.1 * (1 - Math.abs(u)))); continue; }
    blocos.px(x, y, tom(PAPEL, clamp(0.06 + 0.84 * v ** 1.25 - 0.18 * u * u - (dobra ? 0.09 : 0) + 0.04 * noise2(x / 5, y / 5, s) + (y > y1 - 3 ? 0.16 : 0) + (Math.abs(u) > 0.94 ? 0.1 : 0), 0, 0.999)));
  }
  const e = hex("#ffe8f4"), [ex, ey] = [cx + m * 0.24, y0 + a * 0.42]; for (let d = -5; d <= 5; d++) { const g = Math.max(0, 1.7 - Math.abs(d) * 0.42); for (let w = -g; w <= g; w++) { blocos.px(ex + d, ey + w, e); blocos.px(ex + w, ey + d, e); } }
  LUZES.push([cx, y1 - 8, m * 2.5]);
};
for (const [a, b, c, d, s] of [[288, 336, 300, 336, 1], [168, 204, 240, 276, 2], [288, 324, 168, 204, 3], [396, 432, 108, 144, 4], [264, 312, 60, 96, 5], [108, 156, 36, 72, 6]]) degrauDePapel(a, b, c, d, 2440 + s);

// ------------------------------------------------------------ 3. as lanternas ao longe, e o lago que repete tudo
const longe = new Tela(W, H), PEQ = [[42, 176, 13, 15, 0.05], [84, 196, 9, 11, -0.06], [226, 158, 14, 17, 0.08], [352, 92, 16, 20, -0.06], [214, 22, 13, 16, 0.08], [388, 26, 17, 21, 0.1], [350, 208, 9, 11, 0.04], [462, 184, 12, 15, -0.06], [66, 92, 10, 12, 0.08], [240, 214, 7, 8, 0], [24, 220, 7, 8, 0]];
for (const [x, y, l, a, i] of PEQ) lanterna(longe, x, y, l, a, PAPEL, { inclina: i, semente: x });
for (const t of [ceu]) for (const [x, y, r] of LUZES) iluminar(t, x, y, r * 1.5, hex("#ffb088"), 0.36, { base: 0.14 });
for (const [x, y, l] of PEQ) iluminar(ceu, x, y + 6, l * 3, hex("#ffb088"), 0.34, { base: 0.14 });
const lago = new Tela(W, H), tudo = new Tela(W, H).colar(ceu).colar(longe).colar(blocos);
espelho(lago, LAGO, H, (x, y) => tudo.ler(x, y), AGUA, { semente: 2451, forca: 0.72, treme: 2 });
for (let i = 0; i < 90; i++) { const x = rand(i, 2452) * W, y = LAGO + 3 + rand(i, 2453) ** 1.4 * 118, l = (4 + 26 * rand(i, 2454)) * (0.4 + (y - LAGO) / 120); for (let u = 0; u < l; u++) lago.tinge(x + u, y, i % 3 ? FAIXA[3] : CEU[6], 0.36 * Math.sin((Math.PI * u) / l)); }
for (let x = 0; x < W; x++) lago.px(x, LAGO, tom(FAIXA, 0.5 + 0.3 * noise(x / 17, 2455)));
// onde a lanterna de baixo toca a água, os anéis se abrem
for (const [cx, cy, r] of [[312, 340, 40], [186, 338, 22]]) for (const q of [1, 0.66]) for (let a = 0; a < TAU; a += 0.012) lago.tinge(cx + r * q * Math.cos(a), cy + r * 0.2 * q * Math.sin(a), PAPEL[4], 0.5);

// ------------------------------------------------------------ 4. o gato na água, olhando as lanternas subirem
const PELO = { k: hex("#120e24"), K: hex("#241c40"), y: hex("#ffd45c"), p: hex("#120e24"), w: hex("#fff4c8") };
const GATO = ["..........k.....k...", ".........kkk...kkk..", ".........kkkkkkkkk..", "........kkkkkkkkkkk.", ".......kkkyyykkyyykk", "........kyywykyywyk.", "........kyppykyppyk.", ".......kkkyyykkyyykk", "........kkkkkkkkkkk.", ".....kkkkkkkkkkkkk..", "...kkkkkkkkkkkkkk...", "..kkkKKkkkkkkkkkk...", ".kkkKKkkkkkkkkkkk...", ".kkkkkkkkkkkkkkk....", ".kkkkkkkkkkkkkkk....", ".kkk.kkk..kkk.kk....", ".kkk.kkk..kkk.kk....", ".kk..kk...kk..kk...."];
const gato = folhaDeQuadros(8, 8, [0, 0, 34, 46], (i) => {
  const t = new Tela(34, 46), pisca = i === 6, r = [0, 1, 2, 3, 3, 2, 1, 0][i], l = pisca ? GATO.map((s, j) => (j === 5 ? s.replaceAll(/[ywp]/g, "K") : s.replaceAll(/[ywp]/g, "k"))) : GATO;
  desenho(t, l, PELO, 9, 6);
  for (let k = 0; k < 13; k++) for (let o = 0; o < 3; o++) t.px(10 - k * 0.5 - (k > 6 ? 0.2 * r : 0), 18 - k * 0.7 + (k > 8 ? r * 0.6 : 0) + o, PELO.k);
  for (let v = 0; v < 20; v++) for (let x = 0; x < 34; x++) { const c = t.ler(x, 23 - v); if (c) t.px(x + Math.round(0.8 * Math.sin(v * 1.1 + (TAU * i) / 8)), 24 + v, rgba(mix(c, AGUA[1], 0.2), 0.9 - 0.034 * v)); }
  return t;
});
const estrela = new Tela(15, 15); for (let d = -7; d <= 7; d++) { const g = Math.max(0, 2 - Math.abs(d) * 0.42); for (let w = -g; w <= g; w++) { estrela.px(7 + d, 7 + w, hex("#fff0fa")); estrela.px(7 + w, 7 + d, hex("#fff0fa")); } }
const voadora = (l, a, s) => folhaDeQuadros(4, 4, [0, 0, l + 6, a + 4], (i) => { const t = new Tela(l + 6, a + 4); lanterna(t, l / 2 + 3, 1, l, a, PAPEL, { inclina: 0.05 * Math.sin((TAU * i) / 4), chama: i % 2, semente: s }); return t; });

salvarCena("3-7/1", "Lago dos Balões", { ceu, lago, longe, balao: voadora(12, 15, 2461), balaozinho: voadora(7, 9, 2462), blocos, gato, estrela }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "lago" },
    { tipo: "quadros", arquivo: "balaozinho", quadros: 4, porSegundo: 3, em: [[70, 226, 0], [330, 226, 12], [232, 226, 21]], voo: { x: 26, y: -250, dura: 34, pausa: 4, balanco: 5 } },
    { tipo: "imagem", arquivo: "longe" },
    { tipo: "quadros", arquivo: "balao", quadros: 4, porSegundo: 3, em: [[372, 236, 6], [18, 230, 17]], voo: { x: -30, y: -270, dura: 27, pausa: 3, balanco: 6 } },
    { tipo: "quadros", arquivo: "gato", quadros: 8, porSegundo: 4, em: [[388, 288, 0]] },
    { tipo: "luzes", cor: "ffb870", forca: 0.4, treme: 0.1, em: LUZES },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "luzes", cor: "ffe884", forca: 0.4, treme: 0.14, em: LUZES.map(([x, y, r]) => [x, y + 4, r * 0.4]) },
  ],
  frente: [
    { tipo: "imagem", arquivo: "estrela", x: 330, y: 74, pulso: [0.1, 1, 4] }, { tipo: "imagem", arquivo: "estrela", x: 222, y: 126, pulso: [0.1, 1, 5.3] }, { tipo: "imagem", arquivo: "estrela", x: 96, y: 142, pulso: [0.1, 1, 6.1] },
    { tipo: "particulas", n: 34, semente: 191, area: [0, 20, 480, 320], vx: 3, vy: -6, balanco: [10, 6], tamanho: [1, 2], cores: ["ffd274", "fba4a8", "ffe8f4"], pisca: 4, halo: 5, forca: 0.8 },
  ],
});

// ============================================================ o segundo andar: o céu cheio de lanternas
{
  const P = pisos("3-7/2"), antes = LUZES.length, lua = [330, 72]; for (const t of [blocos, longe]) t.cada(() => 0);
  ceu.cada((x, y) => tom(ROXO, degrau(clamp(0.03 + 0.5 * smooth(-40, 380, y) + 0.06 * fbm(x / 90, y / 30, 2501) + 0.26 * Math.exp(-(((x - lua[0]) / 120) ** 2) - ((y - lua[1]) / 90) ** 2), 0, 0.999), 18, x, y)));
  estrelado(ceu, 130, [ROXO[6], hex("#ffe8f4")], { semente: 2502, y1: 300, grandes: 7 }); disco(ceu, lua[0], lua[1], 34, FAIXA.slice(2), { semente: 2503, halo: 2.4, forca: 0.44, manchas: 0.16 });
  nuvemRoxa(80, 330, 270, 96, 2511, ROXO, 0.5); nuvemRoxa(400, 352, 300, 120, 2512, ROXO, 0.46); nuvemRoxa(236, 372, 260, 70, 2513, ROXO, 0.56); nuvemRoxa(50, 190, 150, 30, 2514, ROXO, 0.5); nuvemRoxa(440, 214, 130, 28, 2515, ROXO, 0.5);
  for (const [y, a, b, h, s] of [[250, -20, 200, 4, 1], [262, 260, 500, 5, 2], [120, 60, 230, 3, 3]]) faixa(y, a, b, h, 2520 + s);
  // três distâncias de lanternas: as mais longe são só pontos de luz
  const SOLTAS = []; for (let i = 0; i < 60; i++) { const x = rand(i, 2531) * W, y = 10 + rand(i, 2532) * 330, l = 2 + 2 * rand(i, 2533); for (let v = 0; v < l * 1.3; v++) for (let u = 0; u < l; u++) ceu.px(x + u, y + v, tom(PAPEL, clamp(0.4 + 0.5 * (v / l), 0, 0.999))); }
  for (let i = 0; i < 17; i++) { const l = 7 + 11 * rand(i, 2541) ** 1.6, x = 12 + ((i * 97) % 456), y = 14 + rand(i, 2542) * 300; if (P.some((p) => x > p.x0 - 24 && x < p.x1 + 24 && y > p.y - 44 && y < p.base + 8)) continue; SOLTAS.push([x, y, l, l * 1.22, 0.2 * (rand(i, 2543) - 0.5)]); }
  for (const [x, y, l, a, i] of SOLTAS) lanterna(longe, x, y, l, a, PAPEL, { inclina: i, semente: Math.round(x) });
  P.forEach((p, i) => degrauDePapel(p.x0, p.x1, p.y, p.base, 2551 + i));
  const NOVAS = LUZES.slice(antes); for (const [x, y, r] of NOVAS) iluminar(ceu, x, y, r * 1.5, hex("#ffb088"), 0.36, { base: 0.14 }); for (const [x, y, l] of SOLTAS) iluminar(ceu, x, y + 6, l * 3, hex("#ffb088"), 0.34, { base: 0.14 });
  salvarCena("3-7/2", "Lago dos Balões", { ceu, longe, balao: voadora(12, 15, 2561), balaozinho: voadora(7, 9, 2562), blocos, estrela }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "balaozinho", quadros: 4, porSegundo: 3, em: [[50, 350, 0], [170, 350, 9], [300, 350, 15], [430, 350, 26]], voo: { x: 24, y: -390, dura: 38, pausa: 0, balanco: 6 } },
      { tipo: "imagem", arquivo: "longe" }, { tipo: "quadros", arquivo: "balao", quadros: 4, porSegundo: 3, em: [[90, 360, 6], [330, 360, 17], [452, 360, 24]], voo: { x: -30, y: -400, dura: 30, pausa: 1, balanco: 7 } },
      { tipo: "luzes", cor: "ffb870", forca: 0.4, treme: 0.1, em: NOVAS }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffe884", forca: 0.4, treme: 0.14, em: NOVAS.map(([x, y, r]) => [x, y + 4, r * 0.4]) },
    ],
    frente: [
      { tipo: "imagem", arquivo: "estrela", x: 180, y: 34, pulso: [0.1, 1, 4] }, { tipo: "imagem", arquivo: "estrela", x: 60, y: 96, pulso: [0.1, 1, 5.3] }, { tipo: "imagem", arquivo: "estrela", x: 440, y: 40, pulso: [0.1, 1, 6.1] },
      { tipo: "particulas", n: 34, semente: 192, area: [0, 0, 480, 360], vx: 3, vy: -8, balanco: [10, 6], tamanho: [1, 2], cores: ["ffd274", "fba4a8", "ffe8f4"], pisca: 4, halo: 5, forca: 0.8 },
    ],
  });
}
