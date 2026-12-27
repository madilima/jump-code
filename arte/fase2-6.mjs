// Pinta o cenário da fase 2-6: um castelo de telhados curvos no alto das rochas, com cerejeiras e lanternas de papel.
//   node arte/fase2-6.mjs            grava as camadas em src/main/resources/cenario/2-6
//   node arte/fase2-6.mjs previa.png grava também uma prévia

import {
  cabo, clamp, degrau, fbm, folhaDeQuadros, H, hex, iluminar, lerp, mapa, mix, moita, musgo, noise, noise2, nuvem, pisos, rampa, rand, rgba, rochas,
  salvarCena, smooth, TAU, Tela, tom, W,
} from "./pincel.mjs";
import { achata, espelho } from "./encanto.mjs";
import { cascaDe, galhada, pintaGalhos } from "./mata.mjs";
import { ceuEmFaixas, cordilheira, disco, prancha, recorte, sombraDe } from "./pecas.mjs";

const CEU = rampa("#b8506e", "#cf5c70", "#e26c72", "#ee7f76", "#f6957e", "#fbac8a", "#fdc49b", "#fedab0", "#fff0cc");
const NUVEM = rampa("#c25a76", "#d96d7a", "#ec8480", "#f79f8a", "#fcbb9b", "#ffd9b8");
const LONGE = rampa("#8c4472", "#a3527a", "#ba6380", "#d07886", "#e4918e");
const TELHA = rampa("#150c1c", "#241430", "#371f46", "#4d2f5c", "#664372", "#845f8a", "#a985a4", "#d2b4c0");
const LACA = rampa("#2c0a18", "#521020", "#86192a", "#bd2c33", "#e25340", "#f98a5a", "#ffc08a");
const OURO = rampa("#5a2a1c", "#94501f", "#d08a2c", "#f7c04a", "#ffe58e", "#fffbd8");
const PAREDE = rampa("#2a1a30", "#4a2f44", "#74505c", "#a57a78", "#d2a896", "#f2d3b8");
const ROCHA = rampa("#10091a", "#1c1129", "#2c1b3a", "#40294c", "#5a3c5e", "#7c5672", "#a77a88", "#d3a6a2");
const FLOR = rampa("#6a2456", "#96356a", "#c04d80", "#e26d96", "#f796b2", "#ffc3d0", "#ffe8e8");
const CASCA = rampa("#140a16", "#241422", "#3a2130", "#56333f", "#784a50", "#9f6a66");

const solido = mapa("2-6/2"), SOL = [214, 128];

// ------------------------------------------------------------ 1. o sol enorme, as nuvens e os picos
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - SOL[0], y + 0.5 - SOL[1]);
  if (d < 62) return hex(noise2(x / 40, y / 3.4, 801) > 0.34 && y > SOL[1] ? "#ffdcae" : d > 60 ? "#ffe9bf" : "#fff6d8");
  return tom(CEU, degrau(clamp(0.06 + 0.72 * smooth(0, 330, y) + 0.26 * Math.exp(-(d - 62) / 60) + 0.07 * fbm(x / 60, y / 22, 802), 0, 0.999), 20, x, y));
});
const faixa = (lista, r) => { const t = new Tela(W, H); for (const [x, base, l, a, s] of lista) nuvem((X, Y, k, q) => { const x = ((Math.floor(X) % W) + W) % W, y = Math.round(base - (base - Y) * 0.6), f = degrau(clamp(q / 0.4) * smooth(base, base - 10, y), 6, x, y); if (f > (t.ler(x, y) >>> 24) / 255) t.px(x, y, rgba(tom(r, k + 0.1), f)); }, x, base, l, a, { n: 13, semente: s, claro: 0.7 }); return t; };
const nuvens = faixa([[50, 92, 180, 50, 811], [330, 70, 190, 46, 812], [452, 136, 170, 48, 813], [120, 178, 190, 40, 814], [300, 206, 210, 40, 815]], NUVEM);
const picos = new Tela(W, H);
for (const [n, y0, a, s, k0, f] of [[9, 300, 150, 821, 0.62, 0.55], [7, 330, 190, 822, 0.3, 0.3]])
  for (let i = 0; i < n; i++) {
    const cx = ((i + 0.2 + 0.6 * rand(i, s)) * W) / n, alto = a * (0.5 + 0.5 * rand(i, s, 1)), l = 16 + 16 * rand(i, s, 2);
    if (Math.abs(cx - SOL[0]) < 50 && s === 821) continue;
    for (let v = 0; v < alto; v++) { const k = v / alto, w = l * (0.3 + 0.7 * k ** 0.7) * (0.82 + 0.3 * noise(v / 7, s + i)); for (let u = Math.ceil(-w); u < w; u++) picos.px(cx + u, y0 - alto + v, mix(tom(LONGE, clamp(k0 - 0.16 * (u / w) + 0.2 * noise2(u / 5, v / 9, s + i))), hex("#f7a58c"), degrau(f * smooth(0.2, 1, k), 8, Math.round(cx + u), v))); }
    if (rand(i, s, 3) < 0.6) for (let j = 0; j < 3; j++) for (let v = 0; v < 5; v++) for (let u = -(4 + v * 1.4 - j); u <= 4 + v * 1.4 - j; u++) picos.px(cx + u, y0 - alto - 14 + j * 7 + v - (Math.abs(u) > 6 ? 1 : 0), tom(LONGE, k0 - 0.2)); // um pagode em cima do pico
  }
const nevoa = faixa([[40, 352, 220, 70, 816], [200, 356, 230, 60, 817], [360, 350, 230, 74, 818], [470, 358, 170, 60, 819]], rampa("#a24a74", "#c4627e", "#de7f88", "#f09c92", "#fbbda4"));

// ------------------------------------------------------------ 2. atrás: as torres, com um andar embaixo de cada telhado
const fundo = new Tela(W, H), LUZES = [];
rochas(fundo, [0, 0, W, H], (x, y) => (x < 74 - 34 * smooth(250, 190, y) + 6 * noise(y / 11, 831) && y > 236) || (x > 262 + 8 * noise(y / 12, 832) + 60 * smooth(200, 120, y) && x < 420 - 20 * smooth(140, 220, y) + 7 * noise(y / 9, 833) && y > 132 && y < 250 - 46 * Math.abs((x - 336) / 80) ** 2 + 16 * noise(x / 17, 834)), { semente: 835, pedra: ROCHA, tam: [18, 14], base: 0.4, luz: (x, y) => 0.16 * smooth(330, 260, x) - 0.12 * smooth(200, 300, y) });
/** Um andar: paredes claras entre colunas de laca, com janelas acesas. */
const andar = (x0, x1, y0, y1, s) => {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const u = (x - x0) % 16, col = u < 3 || x >= x1 - 3, viga = y - y0 < 4 || y1 - y <= 4;
    fundo.px(x, y, col ? tom(LACA, 0.56 - 0.1 * u) : viga ? tom(LACA, 0.34) : tom(PAREDE, 0.52 - 0.3 * smooth(y0 + 16, y0 + 2, y) + 0.025 * noise2(x / 9, y / 3, s)));
  }
  for (let x = x0 + 5; x + 9 < x1; x += 16) if (y1 - y0 > 18) { for (let v = 0; v < 13; v++) for (let u = 0; u < 9; u++) fundo.px(x + u, y0 + 8 + v, u === 0 || u === 8 || v === 0 || v === 12 || u === 4 || v === 6 ? TELHA[1] : tom(OURO, 0.86 - 0.02 * v)); if (rand(x, s) < 0.7) LUZES.push([x + 4, y0 + 14, 22]); }
};
andar(0, 48, 190, 240, 841); andar(132, 194, 262, 296, 842); andar(132, 194, 296, 330, 849); andar(132, 194, 330, H + 8, 850); andar(150, 186, 118, 146, 843); andar(150, 186, 146, 176, 846); andar(150, 186, 176, 206, 847); andar(150, 186, 206, 242, 848); andar(288, 384, 58, 96, 844); andar(288, 384, 96, 140, 845);
// a ponte: pilares de laca e corrimão
for (const x of [298, 328, 358]) for (let y = 322; y < H; y++) for (let u = -3; u <= 3; u++) fundo.px(x + u, y, tom(LACA, 0.5 - 0.06 * u - 0.2 * smooth(324, 350, y)));
for (let x = 286; x < 374; x++) for (const [y, k] of [[282, 0.7], [283, 0.5], [291, 0.44]]) fundo.px(x, y, tom(LACA, k));
for (let x = 288; x < 374; x += 14) for (let y = 278; y < 301; y++) for (let u = 0; u < 3; u++) fundo.px(x + u, y, tom(y < 281 ? OURO : LACA, 0.62 - 0.12 * u));
// cerejeiras
const cerejeira = (x, y, a, comp, r, s, flores) => {
  const g = galhada(x, y, a, comp, r, { semente: s, nivel: 4, torto: 0.5, abre: 0.7 });
  pintaGalhos(fundo, g, cascaDe(CASCA, { semente: s + 1, lado: -1, base: 0.36 }));
  g.filter(([, , q], i) => q < 1.6 && rand(i, s) < flores).forEach(([X, Y], i) => moita((u, v, k) => fundo.px(u, v, tom(FLOR, k)), X, Y, 8 + 5 * rand(i, s, 1), 6 + 3 * rand(i, s, 2), { n: 15, semente: s * 100 + i, tufo: [2, 4], base: 0.5 }));
};
cerejeira(404, 262, -1.8, 46, 6, 851, 0.4);
cerejeira(18, 330, -1.2, 56, 7, 853, 0.4);
cerejeira(446, 380, -1.75, 84, 9, 855, 0.36);
cerejeira(236, 238, -1.1, 30, 4, 857, 0.45);

// ------------------------------------------------------------ 3. o que é sólido: os telhados
const blocos = new Tela(W, H);
/** Um telhado curvo: cumeeira reta em cima, telhas em canudo, e as pontas do beiral viradas para cima. */
const telhado = ([x0, y0, x1, y1], { esquerda = true, direita = true, s }) => {
  const cx = (x0 + x1) / 2, l = (x1 - x0) / 2, a = y1 - y0;
  for (let y = y0 - 3; y < y1 + 3; y++)
    for (let x = x0 - 5; x < x1 + 5; x++) {
      if ((!esquerda && x < x0) || (!direita && x >= x1)) continue;
      const lado = x < cx ? esquerda : direita, u = Math.abs(x + 0.5 - cx) / l, vira = lado ? 5 * smooth(0.8, 1.08, u) ** 1.5 : 0, v = (y + vira - y0) / a;
      const topo = lado ? 0.1 + 0.34 * smooth(0.93, 1.06, u) : 0;
      if (v < 0 || v > 1.02 || (v < topo && u > 0.95) || u > 1.08) continue;
      const m = (((x - cx) / (0.86 + 0.16 * v)) % 6 + 6) % 6, beiral = v > 0.78;
      const k = v < 0.24 ? 0.86 - 1.3 * v : beiral ? (m < 3.4 ? 0.62 : 0.24) : 0.36 + 0.3 * (m < 1.4 ? 1 : m < 3 ? 0.4 : -0.3) + 0.16 * v - (Math.floor(v * 13 + (m < 3 ? 0 : 0.5)) % 4 === 0 ? 0.14 : 0);
      blocos.px(x, y, beiral && v < 0.86 ? tom(OURO, 0.5 - 0.2 * (m > 3)) : tom(TELHA, k + 0.1 * (x < cx ? 1 : -1) * smooth(0, 1, u) + 0.05 * noise2(x / 5, y / 4, s)));
    }
  for (const [tem, d] of [[esquerda, -1], [direita, 1]]) if (tem) { const px = d < 0 ? x0 + 4 : x1 - 5; for (const [u, v] of [[0, -1], [0, -2], [d, -3], [2 * d, -4], [d, -2], [0, -3]]) blocos.px(px + u, y0 + v + 1, tom(OURO, 0.7)); }
};
telhado([0, 168, 60, 192], { esquerda: false, s: 861 });
telhado([120, 240, 204, 264], { s: 862 });
telhado([144, 96, 192, 120], { s: 863 });
telhado([276, 36, 396, 60], { s: 864 });
for (let x = 288; x < 372; x++) { const i = Math.floor((x - 288) / 7), u = (x - 288) % 7; for (let v = 0; v < 24; v++) if (v < 22 || x % 28 < 8 || x < 294 || x > 365) blocos.px(x, 300 + v, tom(LACA, v < 9 ? (u === 6 ? 0.12 : 0.72 - 0.03 * v + 0.12 * (rand(i, 865) - 0.5) + (v === 0 ? 0.16 : 0)) : v < 22 ? (v === 15 ? 0.66 : 0.42 - 0.022 * (v - 9)) : 0.22)); }
iluminar(blocos, SOL[0], SOL[1], 250, hex("#ffb98a"), 0.5, { base: 0.12 });

// ------------------------------------------------------------ 4. lanternas que balançam, bandeirolas e pétalas
const lanterna = folhaDeQuadros(8, 8, [0, 0, 26, 40], (i) => {
  const t = new Tela(26, 40), a = 0.16 * Math.sin((TAU * i) / 8), X = (v) => 13 + Math.sin(a) * v;
  for (let v = 0; v < 13; v++) t.px(X(v), v, TELHA[1]);
  for (let v = 0; v < 15; v++) { const l = 6.4 * Math.sqrt(1 - ((v - 7) / 8.4) ** 2); for (let u = Math.ceil(-l); u < l; u++) t.px(X(13 + v) + u, 13 + v, v === 0 || v === 14 ? TELHA[1] : tom(LACA, 0.94 - 0.3 * Math.abs(u / l) - (v % 4 === 0 ? 0.14 : 0) - 0.012 * v)); }
  for (let v = 28; v < 37; v++) t.px(X(v), v, tom(OURO, 0.6 - 0.04 * (v - 28)));
  return t;
});
const POR = [[282, 58, 0], [374, 58, 1.1], [126, 262, 0.4], [180, 262, 1.7], [30, 190, 0.8], [146, 118, 2.2], [172, 118, 0.2]];
// o varal de lanternas pequenas entre a torre do meio e o telhado da raposa
for (let k = 0; k <= 1; k += 0.004) fundo.px(lerp(192, 278, k), lerp(102, 60, k) + 4 * 15 * k * (1 - k), TELHA[2]);
for (let i = 1; i < 6; i++) { const k = i / 6, x = Math.round(lerp(192, 278, k)), y = Math.round(lerp(102, 60, k) + 60 * k * (1 - k)); for (let v = 1; v < 8; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u, v - 4.5) < 3.7) fundo.px(x + u, y + v, tom(LACA, 0.94 - 0.1 * Math.abs(u))); LUZES.push([x, y + 5, 16]); }
cabo(fundo, 60, 186, 122, 246, TELHA[2], 12);
const petalas = new Tela(W, H);
for (let i = 0; i < 60; i++) { const x = rand(i, 871) * W, y = 340 + 20 * rand(i, 872); petalas.px(x, y, tom(FLOR, 0.5 + 0.5 * rand(i, 873))); }

salvarCena("2-6/2", "Castelo das Lanternas", { ceu, nuvens, picos, nevoa, fundo, blocos, lanterna, petalas }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "nuvens", corre: -2 },
    { tipo: "imagem", arquivo: "picos" },
    { tipo: "imagem", arquivo: "nevoa", corre: 4 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "ffb347", forca: 0.4, treme: 0.1, em: LUZES },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "lanterna", quadros: 8, colunas: 8, porSegundo: 5, em: POR.map(([x, y, f]) => [x - 13, y, f]) },
    { tipo: "luzes", cor: "ff7a4a", forca: 0.42, treme: 0.1, em: POR.map(([x, y]) => [x, y + 20, 34]) },
  ],
  frente: [
    { tipo: "particulas", n: 44, semente: 61, area: [0, 0, 480, 360], vx: -15, vy: 13, balanco: [12, 5], tamanho: [1, 2], cores: ["ffc3d0", "f796b2", "ffe8e8"] },
    { tipo: "imagem", arquivo: "petalas" },
  ],
});

// ============================================================ o primeiro andar: o portal sobre a água
{
  const [ultimo, segundo, penhasco, direita, primeiro] = pisos("2-6/1"), f = fundo, b = blocos, MAR = 300, n0 = LUZES.length;
  f.cada(() => 0); b.cada(() => 0); // as mesmas telas do andar de cima, limpas: telhados e cerejeiras são pintados nelas
  const tarde = ceuEmFaixas(new Tela(W, H), CEU, { y1: 330, semente: 2001, clarao: [262, 250, 130, 0.3] }); disco(tarde, 262, 232, 44, CEU.slice(5), { semente: 2002, halo: 2.4, forca: 0.5, manchas: 0 });
  cordilheira(f, recorte(262, 96, 2011, 64), LONGE, { semente: 2012, y1: MAR, nevoa: 0.75, fundo: 80 });
  for (const [x, a, l] of [[404, 74, 30], [150, 50, 22]]) for (let i = 0; i < 4; i++) { const y = MAR - 10 - (i * a) / 4, m = l * (1 - i * 0.17); for (let v = 0; v < 6; v++) for (let u = -m - (v > 3 ? 3 : 0); u <= m + (v > 3 ? 3 : 0); u++) f.px(x + u, y - a / 4 + v, mix(TELHA[3], LONGE[1], 0.6)); for (let v = 6; v < a / 4; v++) for (let u = -m * 0.7; u <= m * 0.7; u++) f.px(x + u, y - a / 4 + v, mix(LACA[3], LONGE[2], 0.62)); }
  // o portal vermelho, de pé dentro d'água
  const px = 262, larg = 66, topo = 158; for (const d of [-1, 1]) for (let y = topo; y < MAR + 16; y++) for (let u = -6; u < 6; u++) f.px(px + d * larg + u - d * (y - topo) * 0.05 * -1, y, tom(LACA, clamp(0.62 - 0.05 * (u + 6) + 0.05 * noise2(u, y / 7, 2021) + (y > MAR - 4 ? -0.3 : 0))));
  for (let y = topo + 30; y < topo + 40; y++) for (let x = px - larg - 16; x < px + larg + 16; x++) f.px(x, y, tom(LACA, 0.66 - 0.05 * (y - topo - 30)));
  for (let x = px - larg - 30; x <= px + larg + 30; x++) { const u = (x - px) / (larg + 30), sobe = 9 * u ** 4 + 3 * u * u; for (let v = 0; v < 17; v++) f.px(x, topo - sobe + v, v < 6 ? tom(TELHA, 0.66 - 0.09 * v) : tom(LACA, 0.72 - 0.05 * (v - 6))); }
  for (let y = topo + 16; y < topo + 31; y++) for (let x = px - 8; x < px + 9; x++) f.px(x, y, Math.abs(x - px) === 8 || y === topo + 16 || y === topo + 30 ? LACA[2] : tom(OURO, 0.62 + 0.1 * ((x + y) % 5 === 0)));
  // a costa: um penhasco com cerejeiras, a ponte curva e o cais
  rochas(b, [0, penhasco.y, penhasco.x1, H], (x, y) => x < penhasco.x1 - 1 + 2 * noise(y / 9, 2031), { semente: 2032, pedra: ROCHA, tam: [17, 14], base: 0.5, luz: (x, y) => 0.18 * smooth(70, 106, x) + 0.12 * smooth(200, 182, y) - 0.14 * smooth(240, H, y) }); musgo(b, 0, penhasco.x1, penhasco.y, FLOR.slice(0, 5), { semente: 2033, grosso: 3, fios: 0.05 });
  cerejeira(26, penhasco.y + 4, -1.3, 46, 9, 2041, 0.62); cerejeira(86, penhasco.y + 4, -1.9, 30, 6, 2042, 0.6); cerejeira(474, 210, -2.3, 60, 10, 2043, 0.55);
  rochas(f, [430, 190, W, H], (x, y) => x > 452 + 9 * noise(y / 17, 2034), { semente: 2035, pedra: ROCHA, tam: [15, 13], base: 0.4 });
  const madeiras = [[ultimo, 2051], [segundo, 2052], [direita, 2053], [primeiro, 2054]]; for (const [p, s] of madeiras) { prancha(b, f, p, { madeira: LACA, semente: s, corda: p === primeiro || p === direita ? undefined : OURO.slice(0, 4), ate: p === segundo ? 60 : -1 }); sombraDe(f, p, 0.3, 12, ROCHA[0]); }
  for (const x of [primeiro.x0 + 10, primeiro.x1 - 16]) for (let y = primeiro.base; y < H; y++) for (let u = 0; u < 6; u++) f.px(x + u, y, tom(LACA, 0.5 - 0.06 * u)); for (const x of [direita.x0 + 8, direita.x1 - 14]) for (let y = direita.base; y < 330; y++) for (let u = 0; u < 5; u++) f.px(x + u, y, tom(LACA, 0.44 - 0.06 * u));
  cabo(f, penhasco.x1, 130, 196, 176, TELHA[1], 16); cabo(f, 328, 176, 480, 120, TELHA[1], 18); const novas = [[132, 158, 0.2], [168, 172, 0.9], [360, 170, 0.5], [404, 166, 1.2], [446, 146, 0.1]];
  const tudo = achata(tarde, f), agua = new Tela(W, H); espelho(agua, MAR, H, (x, y) => tudo.ler(x, y), CEU.slice(0, 5), { semente: 2061, forca: 0.62, treme: 3.4 }); for (let x = 0; x < W; x++) agua.px(x, MAR, tom(CEU, 0.95)); for (let i = 0; i < 120; i++) { const x = rand(i, 2062) * W, y = MAR + 3 + rand(i, 2063) * 56, l = 4 + 14 * rand(i, 2064); for (let u = 0; u < l; u++) agua.px(x + u, y, mix(agua.ler(x + u, y) || CEU[4], CEU[8], 0.5)); }
  // os pés do portal continuam dentro d'água, cada vez mais apagados
  for (const d of [-1, 1]) for (let y = MAR; y < MAR + 16; y++) for (let u = -6; u < 6; u++) { const x = Math.round(px + d * larg + u + d * (y - topo) * 0.05); agua.px(x, y, mix(tom(LACA, clamp(0.5 - 0.05 * (u + 6))), agua.ler(x, y), 0.25 + (0.75 * (y - MAR)) / 16)); }
  salvarCena("2-6/1", "Castelo das Lanternas", { ceu: tarde, nuvens, fundo: f, agua, blocos: b, lanterna, petalas }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "nuvens", corre: -2 }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "agua" },
      { tipo: "quadros", arquivo: "lanterna", quadros: 8, colunas: 8, porSegundo: 5, em: novas.map(([x, y, a]) => [x - 13, y, a]) }, { tipo: "imagem", arquivo: "blocos" },
      { tipo: "luzes", cor: "ffb04a", forca: 0.36, treme: 0.14, em: novas.map(([x, y]) => [x, y + 14, 34]) },
      { tipo: "particulas", n: 26, semente: 156, area: [0, 0, 480, 330], vx: -11, vy: 13, balanco: [16, 5], tamanho: [1, 2], cores: ["f796b2", "ffc3d0", "ffe8e8"] },
    ],
    frente: [{ tipo: "particulas", n: 9, semente: 186, area: [0, 0, 480, 360], vx: -18, vy: 20, balanco: [18, 6], tamanho: [2, 2], cores: ["f796b2", "ffc3d0"] }],
  });
  void n0;
}
