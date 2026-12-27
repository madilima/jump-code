// Pinta o cenário da fase 2-5: um cemitério antigo na névoa, com túmulos, estátuas e a escada que desce para a cripta.
//   node arte/fase2-5.mjs            grava as camadas em src/main/resources/cenario/2-5
//   node arte/fase2-5.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, clamp, degrau, desenho, fbm, folhaDeQuadros, H, hera, hex, iluminar, mapa, massa, mix, musgo, noise, noise2, nuvem, pisos,
  poligono, rampa, rand, rgba, rochas, salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { cascaDe, fileira, galhada, mato, pintaGalhos, poda } from "./mata.mjs";
import { ceuEmFaixas, disco, laje, sino, sombraDe } from "./pecas.mjs";

const AR = rampa("#4a6470", "#5a7880", "#6d8d90", "#83a3a0", "#9bb8b0", "#b4ccc0", "#cbdfd0", "#e0eee0", "#f2f8ee");
const ROXA = rampa("#0c0812", "#180f1f", "#26182e", "#37233e", "#4a324f", "#614660", "#7e6276", "#a2889a");
const LAJE = rampa("#0f111a", "#1b1f2b", "#2a303e", "#3d4553", "#535e6a", "#6d7a83", "#8c9a9d", "#aebab6", "#d2dbd0");
const FRIA = rampa("#12101d", "#211d30", "#332d45", "#48405c", "#605774", "#7e758d", "#a29aac", "#c9c2cc");
const RELVA = rampa("#0e161a", "#182628", "#253a38", "#365249", "#4e6f5c", "#6f9172", "#98b48c", "#c6d6ae");

const solido = mapa("2-5/1");

// ------------------------------------------------------------ 1. a claridade da manhã e as árvores que se apagam nela
const claro = (x, y) => clamp(0.34 + 0.56 * Math.exp(-(((x - 236) / 170) ** 2) - ((y - 120) / 130) ** 2) + 0.14 * fbm(x / 70, y / 26, 701) - 0.12 * smooth(250, 350, y));
const ceu = new Tela(W, H).cada((x, y) => tom(AR, degrau(claro(x, y), 20, x, y)));
const mata = new Tela(W, H), nevoa = (k) => (u, v, x, y) => tom(AR, degrau(clamp(claro(x, y) - k + 0.12 * smooth(230, 330, y) - 0.02 * u, 0, 0.999), 16, x, y));
fileira(mata, nevoa(0.12), { semente: 71, n: 12, base: 300, raio: [5, 9], comp: [100, 150], nivel: 4 });
for (let x = 0; x < W; x++) for (let y = Math.round(286 + 7 * noise(x / 30, 702)); y < H; y++) mata.px(x, y, nevoa(0.15)(0, 0, x, y));
/** Uma lápide ao longe: cruz, arco ou obelisco. */
const lapide = (t, x, y, a, tipo, cor) => {
  for (let v = 0; v < a; v++) for (let u = -a; u <= a; u++) {
    const l = tipo === 0 ? (v > a * 0.24 && v < a * 0.42 ? a * 0.34 : a * 0.11) : tipo === 1 ? a * 0.3 * Math.sqrt(1 - Math.max(0, 1 - v / (a * 0.3)) ** 2) : a * (0.05 + 0.13 * (v / a)) + (v > a * 0.86 ? 3 : 0);
    if (Math.abs(u) <= l) t.px(x + u, y - a + v, cor(u / (l + 0.01), v / a, x + u, y - a + v));
  }
};
for (let i = 0; i < 20; i++) lapide(mata, rand(i, 703) * W, 300 + 14 * rand(i, 704), 14 + 14 * rand(i, 705), i % 3, (u, v, x, y) => nevoa(0.24)(u, v, Math.floor(x), Math.floor(y)));
fileira(mata, nevoa(0.27), { semente: 72, n: 6, base: 326, raio: [10, 14], comp: [110, 150], nivel: 5, pula: (x) => x > 180 && x < 300 });

// ------------------------------------------------------------ 2. atrás: as árvores roxas, as estátuas e a cripta
const fundo = new Tela(W, H), casca = (s, lado, base = 0.34) => cascaDe(ROXA, { semente: s, lado, base, forca: 0.26 });
const perto = (x) => (x < W / 2 ? smooth(176, 96, x) : smooth(292, 356, x));
pintaGalhos(fundo, poda(galhada(18, 384, -1.5, 210, 30, { semente: 711, nivel: 4, torto: 0.2, abre: 0.6, raizes: 8 }), perto), casca(712, 1));
pintaGalhos(fundo, poda(galhada(400, 384, -1.44, 190, 27, { semente: 713, nivel: 4, torto: 0.24, abre: 0.6, raizes: 8 }), perto), casca(714, -1));
pintaGalhos(fundo, galhada(392, 118, -2.9, 62, 11, { semente: 715, nivel: 3, torto: 0.3 }), casca(716, -1));
const pedra = (t, box, forma, s, base = 0.5, longe = 0) => { const q = new Tela(W, H); alvenaria(q, box, forma, { semente: s, pedra: LAJE, fria: FRIA, base, alto: [12, 16], largo: [18, 30], luz: (x) => 0.12 * smooth(box[2], box[0], x) }); q.cada((x, y, c) => void (c && t.px(x, y, mix(c, tom(AR, claro(x, y)), longe)))); };
// o obelisco do meio, em pé sobre a névoa, e o pedestal do anjo
pedra(fundo, [170, 178, 214, H], (x, y) => Math.abs(x + 0.5 - 192) < 13 + 6 * smooth(180, 350, y), 721, 0.44, 0.22);
pedra(fundo, [46, 262, 98, H], (x, y) => Math.abs(x + 0.5 - 72) < 17 + 4 * smooth(262, 350, y), 722, 0.4, 0.2);
// o anjo de pedra, com uma asa partida, atrás do túmulo da esquerda
const asa = (pontos, s) => poligono(fundo, pontos, (x, y) => tom(LAJE, 0.5 - 0.05 * s + 0.16 * Math.sin((x - 72) * 0.5 * s + (y - 200) * 0.42) + 0.05 * noise2(x / 2, y / 2, 723)));
asa([[74, 208], [82, 190], [94, 172], [97, 188], [94, 206], [87, 224], [79, 234]], 1);
asa([[70, 208], [62, 193], [55, 190], [56, 197], [51, 200], [55, 214], [61, 226], [67, 234]], -1);
for (let v = 0; v < 46; v++) {
  const l = v < 9 ? 4.4 * Math.sqrt(1 - ((v - 4.5) / 4.8) ** 2) : v < 15 ? 4 + (v - 9) * 0.5 : 6.2 + 0.1 * (v - 15) + 0.6 * Math.sin(v / 3);
  for (let u = Math.ceil(-l); u < l; u++) fundo.px(72 + u, 194 + v, tom(LAJE, clamp(0.68 - (0.24 * u) / l - (v > 15 && (u + Math.round(v / 9) + 40) % 4 === 0 ? 0.22 : 0) - (v > 7 && v < 10 ? 0.24 : 0) + (v > 16 && v < 21 && Math.abs(u) < 3 ? 0.14 : 0))));
}
// a cripta: um arco baixo no barranco da direita, com grade aberta
rochas(fundo, [396, 214, W, H], (x, y) => y > 236 + 26 * smooth(452, 404, x) + 5 * noise(x / 9, 724) && x > 404 + 5 * noise(y / 9, 725), { semente: 726, pedra: LAJE, tam: [16, 12], base: 0.32 });
const porta = vao(456, 278, 22, 22, 312);
for (let y = 254; y < 312; y++) for (let x = 432; x < W; x++) if (porta(x, y)) fundo.px(x, y, mix(hex("#05060c"), hex("#2a2f4c"), degrau(0.8 * smooth(440, W, x) * smooth(256, 306, y), 6, x, y)));
aduelas(fundo, 456, 278, 22, 22, 8, 9, { semente: 727, pedra: LAJE, base: 0.56 });
for (const s of [-1, 1]) for (let y = 278; y < 312; y++) for (let u = 22; u < 30; u++) fundo.px(456 + s * u, y, tom(LAJE, (y % 11 === 0 ? 0.2 : 0.5) - 0.02 * (u - 22) * s));
for (let k = 0; k < 4; k++) for (let y = 264 + k * 2; y < 312; y++) fundo.px(436 + k * 4, y, tom(FRIA, 0.12));

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), viva = massa(solido, { semente: 731, lado: 1.6, desce: 3, come: 1.6 });
const madeira = (x, y) => (x >= 400 && y < 70) || (x >= 300 && x < 370 && y < 130);
rochas(blocos, [0, 0, W, H], (x, y) => viva.acima(x, y) > 0 && !madeira(x, y), { semente: 732, pedra: LAJE, tam: [22, 15], base: 0.5, luz: (x, y) => 0.1 - 0.2 * smooth(4, 24, viva.acima(x, y)) });
// tampos lisos, com a borda chanfrada
for (const [x0, x1, y] of [[165, 255, 300], [45, 99, 240], [165, 219, 156]]) for (let v = 0; v < 9; v++) for (let x = x0 + (v > 5 ? v - 5 : 0); x < x1 - (v > 5 ? v - 5 : 0); x++) blocos.px(x, y + v, tom(LAJE, (v === 0 ? 0.92 : v < 4 ? 0.72 : v === 4 ? 0.3 : 0.52) + 0.08 * noise2(x / 7, v / 2, 733 + y) - (rand(x, v, 734) < 0.02 ? 0.3 : 0)));
for (let i = 0; i < 9; i++) for (let u = 0; u < (i % 3 ? 5 : 3); u++) blocos.px(184 + i * 6 + u, 313, tom(LAJE, 0.16)); // nome apagado pelo tempo
for (let y = 0; y < 130; y++) for (let x = 300; x < W; x++) if (viva.acima(x, y) && madeira(x, y)) { const a = viva.acima(x, y), b = viva.abaixo(x, y), v = (a - b) / (a + b), risca = noise2(x / 15, (y + 3 * noise(x / 12, 735)) / 2, 736); blocos.px(x, y, tom(ROXA, 0.58 - 0.3 * v + (risca < -0.2 ? -0.15 : risca > 0.26 ? 0.1 : 0) + (a < 2 ? 0.16 : 0))); }
for (const [x, y, a, c, r, s] of [[314, 106, -2.6, 30, 3, 1], [330, 118, 2.2, 22, 2.4, 2], [424, 46, -2.8, 34, 3.4, 3], [440, 58, 2.0, 24, 2.4, 4]]) pintaGalhos(fundo, galhada(x, y, a, c, r, { semente: 740 + s, nivel: 3, torto: 0.6 }), casca(741, -1));
iluminar(blocos, 236, 120, 260, hex("#e6f4e4"), 0.4, { base: 0.1 });
for (const [x0, x1, y] of [[170, 250, 300], [48, 96, 240], [168, 216, 156], [420, W, 312], [312, 360, 96], [420, W, 36]]) musgo(blocos, x0, x1, () => y, RELVA, { semente: 750 + y, grosso: y > 290 ? 3 : 2, fios: 0.18, luz: () => 0.08 });
hera(blocos, [165, 160, 255, 322], (x, y) => (viva.acima(x, y) > 6 ? 0.34 * smooth(0.1, 0.6, noise(x / 13, 755)) : 0), RELVA, { semente: 756, base: 0.4 });

const relva = new Tela(W, H);
mato(relva, 420, W, () => 313, 9, (k) => tom(RELVA, 0.2 + 0.6 * k), { semente: 761, falha: 0.4 });
const frente = new Tela(W, H);
for (let i = 0; i < 9; i++) lapide(frente, 20 + i * 56 + 26 * rand(i, 762), 366, 18 + 20 * rand(i, 763), Math.floor(3 * rand(i, 764)), (u, v) => tom(FRIA, 0.12 + 0.06 * (u < 0 ? 1 : 0) + 0.1 * (v < 0.1 ? 1 : 0)));
mato(frente, 0, W, () => H + 2, 22, (k) => tom(RELVA, 0.03 + 0.2 * k), { semente: 765, falha: 0.2 });
// bancos de névoa que passam por trás e pela frente
const banco = (lista, f) => { const t = new Tela(W, 130); for (const [x, base, l, a, s] of lista) nuvem((X, Y, k, q) => { const x = ((Math.floor(X) % W) + W) % W, y = Math.round(base - (base - Y) * 0.5), n = degrau(clamp(q / 0.7) * smooth(base, base - 16, y) * f, 7, x, y); if (n > (t.ler(x, y) >>> 24) / 255) t.px(x, y, rgba(tom(AR, 0.62 + 0.36 * k), n)); }, x, base, l, a, { n: 13, semente: s }); return t; };
const nevoaAtras = banco([[70, 112, 230, 70, 771], [240, 122, 240, 60, 772], [410, 110, 220, 74, 773]], 0.8), nevoaFrente = banco([[120, 124, 250, 60, 774], [370, 126, 240, 64, 775]], 0.55);

salvarCena("2-5/1", "Cemitério na Névoa", { ceu, mata, fundo, blocos, relva, frente, nevoaAtras, nevoaFrente }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "mata" },
    { tipo: "imagem", arquivo: "nevoaAtras", y: 214, corre: 5 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "8fd8ff", forca: 0.34, treme: 0.14, em: [[462, 292, 44]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "relva" },
  ],
  frente: [
    { tipo: "particulas", n: 12, semente: 51, area: [20, 150, 440, 180], vx: 3, vy: -4, balanco: [16, 10], tamanho: [2, 2], cores: ["bfeaff"], pisca: 4, halo: 11, forca: 0.8, soma: true },
    { tipo: "imagem", arquivo: "frente" },
    { tipo: "imagem", arquivo: "nevoaFrente", y: 240, corre: 9 },
  ],
});

// ============================================================ o segundo andar: a torre da capela
{
  const P = pisos("2-5/2"), f = new Tela(W, H), b = new Tela(W, H), frio = ceuEmFaixas(new Tela(W, H), AR, { y1: 560, semente: 1801, ruido: 0.12, clarao: [300, 90, 130, 0.5] });
  disco(frio, 330, 84, 30, AR.slice(5), { semente: 1802, halo: 2.6, forca: 0.5, manchas: 0.18 });
  const vapor = (k) => (u, v, x, y) => mix(tom(ROXA, 0.36), tom(AR, 0.42), clamp(k + 0.14 * smooth(180, H, y)));
  fileira(frio, vapor(0.72), { semente: 1811, n: 10, base: 400, raio: [6, 11], comp: [80, 120], nivel: 5 });
  // a torre, com o vão do sino, a rosácea e o telhado de ardósia com a cruz
  const cx = 246, m = 62, sinoVao = vao(cx, 122, 30, 34, 178), roseta = (x, y) => Math.hypot(x - cx, y - 268) < 21, torre = new Tela(W, H);
  alvenaria(torre, [cx - m, 74, cx + m, H], (x, y) => !sinoVao(x, y) && !roseta(x, y), { semente: 1821, pedra: LAJE, fria: FRIA, base: 0.46, alto: [8, 11], largo: [13, 22], luz: (x, y) => 0.18 * smooth(cx - m, cx + m, x) - 0.12 * smooth(230, H, y) - 0.08 });
  aduelas(torre, cx, 122, 30, 34, 8, 13, { semente: 1822, pedra: LAJE, base: 0.62 }); for (let a = 0; a < TAU; a += 0.01) for (let d = 21; d < 27; d++) torre.px(cx + d * Math.cos(a), 268 + d * Math.sin(a), tom(LAJE, 0.74 - 0.08 * (d - 21) - 0.1 * Math.sin(a)));
  for (let y = 246; y < 291; y++) for (let x = cx - 22; x < cx + 23; x++) if (roseta(x, y)) { const a = Math.atan2(y - 268, x - cx), d = Math.hypot(x - cx, y - 268), q = Math.abs(((a / TAU) * 8 + 8) % 1 - 0.5); f.px(x, y, tom(AR, 0.2)); torre.px(x, y, d < 4 || q < 0.07 || Math.abs(d - 12) < 1 ? LAJE[2] : tom(AR, 0.44 + 0.3 * rand(Math.floor((a / TAU) * 8 + 8), d > 12 ? 1 : 0, 1823))); }
  for (const y of [70, 184, 226, 312]) for (let v = 0; v < 7; v++) for (let x = cx - m - 4; x < cx + m + 4; x++) torre.px(x, y + v, tom(LAJE, [0.94, 0.82, 0.72, 0.5, 0.3, 0.22, 0.14][v] - 0.1 * smooth(cx + 20, cx - m, x)));
  for (let v = 0; v < 74; v++) { const l = (m + 6) * (v / 74) ** 0.9; for (let u = Math.ceil(-l); u <= l; u++) torre.px(cx + u, v - 4, tom(FRIA, clamp(0.4 + 0.2 * (u / (l + 1)) - (v % 7 === 6 ? 0.16 : 0) - ((u + (Math.floor(v / 7) % 2) * 4 + 400) % 8 === 0 ? 0.1 : 0)))); }
  hera(torre, [cx - m, 80, cx + m, H], (x, y) => 0.6 * noise2(x / 24, y / 40, 1824) - 0.16 + 0.2 * smooth(cx + 10, cx - m, x), RELVA, { semente: 1825, base: 0.36 }); torre.cada((x, y, c) => void (c && f.px(x, y, mix(c, AR[2], 0.16 + 0.2 * smooth(220, H, y)))));
  for (const [x, y, a, c, r, s, lado] of [[8, 400, -1.3, 110, 22, 1831, 1], [476, 392, -1.85, 104, 20, 1832, -1]]) pintaGalhos(f, galhada(x, y, a, c, r, { semente: s, nivel: 6, torto: 0.6 }), cascaDe(ROXA, { semente: s, lado, base: 0.3 }));
  P.forEach((p, i) => { laje(b, f, p, { pedra: LAJE, fria: FRIA, semente: 1841 + i, claro: 0.54, luz: () => 0.05 }); sombraDe(f, p, 0.34, 14, ROXA[0]); musgo(b, p.x0, p.x1, p.y, RELVA, { semente: 1851 + i, grosso: 2.4, fios: 0.14 }); });
  // gárgulas nas quinas e corvos que descansam
  for (const [x, y, e] of [[cx - m - 16, 178, false], [cx + m + 1, 178, true]]) desenho(f, ["...aa...........", "..abbaa..aa.....", ".akbbbbaabba....", "abbbbbbbbbbba...", ".aabbbbbbbbbbaa.", "...aabb.abbbbbba", "....ab...ab.abba", "....a....a...aaa"], { a: LAJE[2], b: LAJE[5], k: AR[8] }, x, y, e);
  for (const [x, y, s] of [[P[1].x0 + 30, P[1].y, 1], [P[4].x0 + 12, P[4].y, 2]]) desenho(f, ["..kk....", ".kkkk...", "ykkkkk..", "..kkkkk.", "..kkkkkk", "...kkk.k", "...k.k.."], { k: ROXA[1], y: LAJE[6] }, x, y - 7, s === 2);
  const bruma2 = (y0, k, s) => new Tela(W, 130).cada((x, y) => { const q = degrau(clamp(k * smooth(0, 70, y) * (0.6 + 0.8 * noise2(((x / W) * TAU + 9) * 1.6, y / 24, s))), 7, x, y); return q > 0 ? rgba(AR[7], q) : 0; });
  salvarCena("2-5/2", "Cemitério na Névoa", { ceu: frio, fundo: f, blocos: b, nevoaAtras: bruma2(0, 0.7, 1861), nevoaFrente: bruma2(0, 0.6, 1862), sino: folhaDeQuadros(16, 8, [0, 0, 80, 76], (i) => { const t = new Tela(80, 76); sino(t, 40, 6, 21, 42, LAJE, 0.24 * Math.sin((TAU * i) / 16)); return t; }) }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "sino", quadros: 16, colunas: 8, porSegundo: 7, em: [[cx - 40, 92, 0]] },
      { tipo: "imagem", arquivo: "nevoaAtras", y: 236, corre: 5 }, { tipo: "imagem", arquivo: "blocos" },
      { tipo: "particulas", n: 14, semente: 149, area: [0, 0, 480, 360], vx: 8, vy: 7, balanco: [16, 5], tamanho: [1, 2], cores: ["614660", "4a324f", "98b48c"] },
    ],
    frente: [{ tipo: "imagem", arquivo: "nevoaFrente", y: 262, corre: 9 }],
  });
}
