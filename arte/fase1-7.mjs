// Pinta o cenário da sétima fase: uma ponte de corda partida entre dois penhascos, no fim do crepúsculo.
//   node arte/fase1-7.mjs            grava as camadas em src/main/resources/cenario/1-7
//   node arte/fase1-7.mjs previa.png grava também uma prévia

import {
  cabo, clamp, degrau, fbm, folhaDeQuadros, H, hex, iluminar, lamina, lerp, mapa, massa, mix, musgo, noise, noise2, nuvem, pinheiro, pisos, rampa,
  rand, rgba, Rng, rochas, salvarCena, smooth, Tela, tom, W,
} from "./pincel.mjs";
import { ceuEmFaixas, cordilheira, disco, estrelado, marDeNuvens, prancha, recorte, sombraDe } from "./pecas.mjs";

const CEU = rampa("#1f3c67", "#264775", "#2e507e", "#385c8d", "#45689a", "#5872a0", "#73779f", "#95799a", "#b87d93", "#d6858f", "#ec9490", "#f9ab96", "#fec7a0", "#ffe2b2");
const ROSA = rampa("#7d6c96", "#a87392", "#d07f90", "#ef9693", "#fbb59c", "#ffd3ac");
const LONGE = rampa("#3f4a78", "#4d5584", "#5f618f", "#786c96", "#9a7898", "#c98895");
const NEVOA = rampa("#24456b", "#31557d", "#416690", "#5478a1", "#6b8ab0", "#8799bb", "#a9aac6", "#cdb9c8");
const PINHO = rampa("#050f1e", "#0a1a2e", "#11263f", "#1a3552", "#264767", "#365b7c");
const ROCHA = rampa("#02060f", "#070f1e", "#0c192c", "#13253d", "#1b3250", "#264364", "#345779", "#476c8d", "#6484a2", "#8ba0b8");
const MADEIRA = rampa("#0a070c", "#18121a", "#2a2023", "#3f2f2d", "#59423a", "#765a4b", "#957560", "#b6957b", "#d8bb9d");
const CORDA = rampa("#1b1419", "#3b2c2b", "#614b3e", "#8f7256", "#c0a077");
const CAPIM = rampa("#06141d", "#0c242e", "#143a42", "#205457", "#36756e", "#5a9a86", "#92c4a0");
const FOGO = rampa("#a34a1e", "#dc7f2c", "#f9b448", "#ffdf83", "#fff6cf");

const solido = mapa("1-7/1"), chao = massa(solido, { semente: 27, lado: 1.6, desce: 3, come: 2.5 });
const SOL = [252, 214];
const madeira = (x, y) => (y >= 144 && y < 156 && x >= 60 && x < 408) || (y >= 84 && y < 108 && x >= 228 && x < 288);

// ------------------------------------------------------------ 1. o céu, o sol e as montanhas
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - SOL[0], (y + 0.5 - SOL[1]) * 1.15), a = Math.atan2(SOL[1] - y, x - SOL[0]);
  if (d < 17) return hex(d < 14 ? "#fff3cf" : "#ffe6b4");
  let v = 0.02 + 0.84 * smooth(40, 222, y) ** 1.7 + 0.3 * Math.exp(-d / 46) + 0.03 * fbm(x / 60, y / 9, 31);
  if (a > 0 && a < Math.PI) v += 0.07 * smooth(0.25, 0.6, noise(a * 5.2, 32)) * smooth(150, 30, d) * smooth(14, 30, d); // raios de sol
  return tom(CEU, degrau(clamp(v, 0, 0.999), 26, x, y));
});
const estrelas = new Tela(W, 120);
for (let i = 0; i < 46; i++) estrelas.px(rand(i, 41) * W, rand(i, 42) ** 1.5 * 112, rgba(hex("#dbe4f6"), 0.35 + 0.5 * rand(i, 43)));

/** Uma faixa de nuvens que emenda nas pontas. some é quanto da altura, a partir da base, desaparece aos poucos. */
const faixa = (alto, lista, r, { claro = 0.68, some = 0, achata = 1 } = {}) => {
  const t = new Tela(W, alto);
  for (const [x, base, larg, h, n, s] of lista)
    nuvem((X, Y, k, a) => {
      const f = some ? degrau(clamp(a / some), 7, Math.floor(X), Math.floor(Y)) : 1, x = ((Math.floor(X) % W) + W) % W, y = Math.round(base - (base - Y) * achata);
      if (f > 0.05) t.px(x, y, rgba(tom(r, k), Math.max(f, (t.ler(x, y) >>> 24) / 255)));
    }, x, base, larg, h, { n, semente: s, claro });
  return t;
};
const nuvens = faixa(200, [[84, 180, 170, 32, 12, 51], [190, 160, 90, 20, 8, 52], [352, 172, 150, 34, 11, 53], [446, 192, 120, 26, 9, 54], [250, 194, 110, 20, 8, 55], [16, 152, 80, 18, 7, 56], [300, 140, 70, 15, 6, 57]], ROSA, { claro: 0.72, achata: 0.42 });

const serras = new Tela(W, H), crista = (x, s) => 1 - 2.1 * Math.abs(noise(x, s));
/** Uma serra: a face virada para o sol pega rosa, e a névoa do vale engole o pé. */
function serra(r, base, alto, larg, s, { sol = 0.4, nevoa = [240, 300], pinhos = 0, perfil = () => 0 } = {}) {
  const topo = (x) => base + perfil(x) - alto * (0.66 * crista(x / larg, s) + 0.28 * crista(x / (larg * 0.36), s + 1)) - 2 * noise(x / 4, s + 2);
  for (let x = 0; x < W; x++) {
    const y0 = Math.round(topo(x)), lado = Math.sign(SOL[0] - x) * (topo(x + 4) - topo(x - 4)), claro = clamp(lado / 7, -1, 1);
    for (let y = Math.max(0, y0); y < H; y++) {
      const d = y - y0, k = 0.42 + sol * 0.6 * claro * smooth(46, 4, d) + 0.16 * noise2((x + d * 0.6) / 9, d / 12, s + 3);
      serras.px(x, y, mix(tom(r, k), tom(NEVOA, 0.5 + 0.4 * smooth(300, 225, y)), degrau(smooth(...nevoa, y), 9, x, y)));
    }
  }
  for (let i = 0; i < pinhos; i++) {
    const x = Math.round(rand(i, s, 5) * W), y = Math.round(topo(x) + 4 + 22 * rand(i, s, 6)), alt = 12 + 13 * rand(i, s, 7);
    pinheiro((X, Y, k) => serras.px(X, Y, mix(tom(PINHO, k + 0.12), tom(NEVOA, 0.6), degrau(0.2 + 0.8 * smooth(...nevoa, Y), 9, X, Y))), x, y, alt, alt * 0.5, i + s, { lado: x < SOL[0] ? 1 : -1 });
  }
}
serra(LONGE, 226, 30, 46, 61, { sol: 0.6, nevoa: [214, 252], perfil: (x) => 14 * Math.exp(-(((x - SOL[0]) / 60) ** 2)) });
serras.cada((x, y, c) => {
  const f = degrau(smooth(232, 250, y), 6, x, y), n = tom(NEVOA, degrau(0.94 - 0.5 * smooth(236, 330, y), 12, x, y));
  return c ? mix(c, n, f) : f > 0 ? rgba(n, f) : 0;
});
for (const [x, base, larg, h, n, s] of [[70, 268, 210, 34, 14, 71], [250, 262, 200, 26, 13, 72], [430, 268, 190, 34, 13, 73]]) nuvem((X, Y, k, a) => serras.px(X, Y, mix(serras.ler(X, Y), tom(NEVOA, k), degrau(clamp(a * 2), 6, Math.floor(X), Math.floor(Y)))), x, base, larg, h, { n, semente: s, claro: 0.78 });
serra(rampa("#182f4c", "#1f3a5a", "#294868", "#3a567a", "#55628a", "#856d8d"), 272, 52, 58, 81, { sol: 0.5, nevoa: [262, 318], pinhos: 46, perfil: (x) => 34 * Math.exp(-(((x - 262) / 74) ** 2)) });
const nevoa = faixa(H, [[30, 330, 180, 42, 13, 91], [160, 338, 160, 34, 12, 92], [292, 330, 180, 40, 13, 93], [420, 338, 170, 36, 12, 94]], rampa("#24456b", "#2e527a", "#3b608a", "#4c7099", "#6283a9", "#7f95b8"), { claro: 0.62, some: 0.55 });

// ------------------------------------------------------------ 2. atrás: penhascos ao longe, árvores, cordas e lanternas
const fundo = new Tela(W, H), LUZES = [];
const paredao = new Tela(W, H), beira = (y, s) => 8 * noise(y / 34, s) + 4 * noise(y / 9, s + 1);
rochas(paredao, [0, 0, W, H], (x, y) => x < 66 - 0.02 * y + beira(y, 101) - 26 * smooth(130, 60, y) || (y > 60 && x > 424 + 0.05 * (y - 60) + beira(y, 103) - 22 * smooth(110, 60, y)), { semente: 104, pedra: ROCHA, tam: [19, 17], base: 0.42 });
paredao.cada((x, y, c) => void (c && fundo.px(x, y, mix(c, hex("#2c5079"), 0.46 + 0.4 * smooth(200, 345, y)))));
const arvore = (x, y, alto, larg, s, lado, longe = 0) => pinheiro((X, Y, k) => fundo.px(X, Y, mix(tom(PINHO, k + 0.05), hex("#31557d"), longe)), x, y, alto, larg, s, { lado });
arvore(446, 40, 74, 34, 111, -1, 0.2);
arvore(470, 40, 58, 28, 112, -1);
arvore(410, 38, 46, 24, 113, -1);
arvore(18, 146, 78, 36, 114, 1, 0.24);
arvore(4, 146, 52, 28, 115, 1);
arvore(12, 302, 58, 30, 116, 1, 0.1);

/** Poste roliço, com a luz do lado do sol. */
function poste(t, x, y0, y1, l = 5) {
  for (let y = y0; y < y1; y++) for (let u = 0; u < l; u++) t.px(x + u, y, tom(MADEIRA, 0.62 - 0.12 * Math.abs(u - l * 0.62) - (y === y0 ? -0.2 : 0) + 0.12 * noise2(u / 1.2, y / 7, x) - (u === 0 ? 0.24 : 0)));
}
/** Corda torcida entre dois pontos, com a barriga de quem está frouxa. */
const corda = (t, x0, y0, x1, y1, folga = 0, grossa = true) => {
  if (grossa) cabo(t, x0, y0 + 1, x1, y1 + 1, tom(CORDA, 0.1), folga);
  cabo(t, x0, y0, x1, y1, (i) => tom(CORDA, i % 4 < 2 ? 0.86 : 0.5), folga);
};
/** Lanterna de ferro pendurada em (x, y). */
function lanterna(t, x, y) {
  const F = ["...f...", "..f.f..", "...f...", ".fffff.", "fffffff", ".fy.yf.", ".fywyf.", ".fwwwf.", ".fywyf.", ".fyyyf.", "fffffff", "..fff.."], C = { f: MADEIRA[1], y: FOGO[2], w: FOGO[4] };
  F.forEach((l, j) => [...l].forEach((ch, i) => ch !== "." && t.px(x - 3 + i, y + j, C[ch])));
  LUZES.push([x, y + 7, 46]);
}
// a ponte: postes, corrimão de corda e o que sobrou dela pendurado nas pontas
const VAOS = [[[16, 100], [64, 104], [100, 110], [138, 116]], [[330, 116], [366, 109], [402, 103], [452, 98]]];
for (const v of VAOS) {
  for (const [x, y] of v) poste(fundo, x, y - 4, 146, x === 64 || x === 402 ? 6 : 4);
  for (let i = 0; i + 1 < v.length; i++) {
    const [[x0, y0], [x1, y1]] = [v[i], v[i + 1]];
    corda(fundo, x0 + 2, y0, x1 + 2, y1, 7);
    corda(fundo, x0 + 2, y0 + 20, x1 + 2, y1 + 15, 4, false);
  }
}
for (const [x0, y0, x1, y1, f] of [[140, 116, 158, 196, -10], [140, 131, 149, 178, -5], [332, 116, 314, 188, -12], [332, 131, 322, 170, -5]]) corda(fundo, x0, y0, x1, y1, f, false);
// o elevador: cabos até a roldana, lá em cima
for (const x of [231, 284]) corda(fundo, x, 84, 258, 34);
corda(fundo, 258, 0, 258, 30);
for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (Math.hypot(x, y) < 4.6) fundo.px(258 + x, 30 + y, tom(MADEIRA, Math.hypot(x, y) < 1.5 ? 0.1 : 0.66 - 0.08 * (x + y)));
// poste com lanterna na beirada de cima
poste(fundo, 372, 2, 38, 5);
poste(fundo, 360, 2, 6, 14);
for (const [x, y] of [[67, 108], [405, 107], [363, 7], [258, 40]]) lanterna(fundo, x, y);

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), dentro = (x, y) => chao.acima(x, y) > 0 && !madeira(x, y);
rochas(blocos, [0, 0, W, H], dentro, {
  semente: 121, pedra: ROCHA, tam: [17, 13], base: 0.47,
  luz: (x, y) => 0.12 - 0.34 * smooth(8, 90, chao.acima(x, y)) - (chao.abaixo(x, y) < 4 ? 0.12 : 0) - 0.2 * smooth(280, 352, y) * (x > 190 && x < 240 ? 1 : 0),
});
// a quina virada para o sol pega um fio de rosa
for (let y = 100; y < 330; y++)
  for (let x = 0; x < W; x++) {
    if (!dentro(x, y)) continue;
    const lado = x < SOL[0] ? 1 : -1, f = !dentro(x + lado, y) ? 0.6 : !dentro(x + 2 * lado, y) ? 0.3 : 0;
    if (f) blocos.tinge(x, y, hex("#f0a09a"), f * smooth(330, 230, y));
  }
// tábuas: cada uma com o seu comprimento e a sua cor, sobre duas cordas grossas
for (const [x0, x1] of [[60, 144], [324, 408]]) {
  for (let x = x0; x < x1; ) {
    const l = Math.min(x1 - x, 8 + Math.floor(3 * rand(x, 131))), dt = 0.16 * (rand(x, 132) - 0.5), cai = rand(x, 133) < 0.3 ? 1 : 0;
    for (let u = 0; u < l; u++)
      for (let v = 0; v < 9 + cai; v++) {
        const k = u === l - 1 ? 0.06 : (v === 0 ? 0.9 : v === 1 ? 0.74 : v > 6 ? 0.2 : 0.5 - 0.02 * v) + dt + 0.1 * noise2(u / 1.4, v / 4 + x, 134) - (u === 0 ? 0.08 : 0);
        blocos.px(x + u, 144 + v, tom(MADEIRA, k));
      }
    x += l;
  }
  for (let x = x0; x < x1; x++) for (let v = 0; v < 3; v++) blocos.px(x, 153 + v, tom(CORDA, v === 2 ? 0.05 : (x + v) % 4 < 2 ? 0.62 : 0.34));
  for (let x = x0 + 7; x < x1 - 3; x += 13) for (let v = 0, n = 4 + 10 * rand(x, 135); v < n; v++) blocos.px(x + (v > 5 ? 1 : 0), 156 + v, tom(CORDA, 0.5 - (0.35 * v) / n));
}
// a tábua que ficou presa por um lado só
for (const [x, y, dx] of [[146, 158, 0.35], [320, 160, -0.35]]) for (let v = 0; v < 19; v++) for (let u = 0; u < 4; u++) blocos.px(x + u + v * dx, y + v, tom(MADEIRA, 0.52 - 0.12 * u + 0.1 * noise2(u, v / 5, 136)));
// o estrado do elevador, travado em xis
for (let v = 0; v < 24; v++)
  for (let x = 228; x < 288; x++) {
    const u = x - 228, m = u % 30, xis = v > 8 && v < 20 && (Math.abs(m - (v - 8) * 2.6) < 2.2 || Math.abs(29 - m - (v - 8) * 2.6) < 2.2);
    const k = v < 8 ? (u % 10 === 9 ? 0.06 : v === 0 ? 0.94 : v === 1 ? 0.78 : v === 7 ? 0.16 : 0.54 + 0.1 * (rand(Math.floor(u / 10), 141) - 0.5)) : v > 19 ? (v === 20 ? 0.7 : v === 23 ? 0.14 : 0.42) : m < 3 || m > 27 ? 0.5 : xis ? 0.62 : 0.12;
    blocos.px(x, 84 + v, tom(MADEIRA, k + 0.07 * noise2(x / 5, v / 1.5, 142)));
  }
for (const x of [229, 257, 285]) for (const v of [3, 21]) blocos.px(x, 84 + v, tom(FOGO, 0.1));
// capim nas pedras, e tufos maiores nas beiradas
const RG = new Rng(151);
for (let x = 0; x < W; x++)
  for (let y = 1; y < H; y++) {
    if (!solido(x, y) || solido(x, y - 1) || madeira(x, y)) continue;
    const n = Math.round(2.4 + 1.6 * noise(x / 6, 152) + noise(x / 2.2, 153));
    for (let v = 0; v < n; v++) blocos.px(x, y + v, tom(CAPIM, 0.74 - (0.6 * v) / n + 0.1 * noise(x / 3, 154)));
    if (RG.chance(0.3)) for (let v = 1, h = RG.int(2, 4); v < h; v++) blocos.px(x, y - v, tom(CAPIM, 0.46 + 0.12 * v));
  }
const tufo = (t, x, y, s, comp = 13) => {
  const R = new Rng(s);
  for (let i = 0; i < 9; i++) lamina((X, Y, k) => t.px(X, Y, tom(CAPIM, k)), x + R.range(-2, 2), y, -Math.PI / 2 + (i - 4) * 0.3 + R.range(-0.1, 0.1), R.range(0.7, 1) * comp, 1.7, (i - 4) * 0.22, 0.34 + 0.05 * (i % 3));
};
for (const [x, y, s, c] of [[88, 301, 1, 13], [30, 301, 2, 11], [48, 145, 3, 11], [198, 229, 4, 11], [226, 229, 9, 8], [440, 145, 5, 12], [474, 145, 6, 11], [388, 37, 7, 11], [430, 37, 8, 9]]) tufo(fundo, x, y, 160 + s, c);
for (const [x, y, s, c] of [[84, 322, 1, 10], [58, 198, 2, 10], [410, 196, 3, 10]]) tufo(blocos, x, y, 170 + s, c);
tufo(fundo, 364, 70, 174, 9); // pendurado no vão, onde o mapa é vazio
for (const [x, y, r] of LUZES) {
  iluminar(blocos, x, y + 6, r * 1.3, hex("#ffa347"), 0.62, { base: 0.24 });
  iluminar(fundo, x, y, r * 1.1, hex("#ff9a3c"), 0.42, { base: 0.16 });
}

// ------------------------------------------------------------ 4. o que se mexe
const mar = faixa(H, [[40, 372, 190, 40, 13, 181], [190, 376, 170, 46, 13, 182], [330, 372, 180, 38, 13, 183], [452, 376, 150, 42, 12, 184]], rampa("#1c3a5e", "#26486d", "#33597f", "#446b92", "#597ea6", "#7592b8"), { claro: 0.6 });
const ave = folhaDeQuadros(4, 4, [0, 0, 9, 6], (i) => {
  const t = new Tela(9, 6), a = [-2, 0, 2, 0][i];
  for (const l of [-1, 1]) cabo(t, 4, 3, 4 + 4 * l, 3 + a, hex("#2a3560"), a ? -0.6 : -1);
  return t;
});
const BANDO = [[0, 0], [11, 5], [-12, 6], [23, 11], [-22, 13], [35, 18]].map(([x, y], i) => [-60 + x, 176 + y, +(i * 0.17).toFixed(2)]);

salvarCena("1-7/1", "Ponte do Crepúsculo", { ceu, estrelas, nuvens, ave, serras, nevoa, fundo, blocos, mar }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "estrelas", pulso: [0.45, 1, 5] },
    { tipo: "imagem", arquivo: "nuvens", corre: -2 },
    { tipo: "quadros", arquivo: "ave", quadros: 4, porSegundo: 6, em: BANDO, voo: { x: 620, y: -50, dura: 26, pausa: 9, balanco: 3 } },
    { tipo: "imagem", arquivo: "serras" },
    { tipo: "imagem", arquivo: "nevoa", corre: 4 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "luzes", cor: "ffa03c", forca: 0.42, treme: 0.16, em: LUZES },
    { tipo: "imagem", arquivo: "mar", corre: -7 },
    { tipo: "particulas", soma: true, n: 22, semente: 7, area: [0, 236, 480, 110], vx: 3, vy: -2, balanco: [14, 9], tamanho: [1, 1], cores: ["ffd27a", "ffb35a", "ffe9b0"], pisca: 6, halo: 6, forca: 0.8 },
  ],
  frente: [],
});

// ============================================================ o segundo andar: a ponte de cima
{
  const P = pisos("1-7/2"), [rochedo, ultimo] = P, f = new Tela(W, H), b = new Tela(W, H), noite = ceuEmFaixas(new Tela(W, H), [hex("#0b1530"), hex("#101d3e"), hex("#16294f"), ...CEU.slice(0, 9)], { y1: 420, curva: 1.25, semente: 1001 });
  estrelado(noite, 210, ["#ffffff", "#cfe0ff", "#ffe2b2"], { semente: 1002, y1: 250, grandes: 0.1 });
  for (let i = 0; i < 900; i++) { const u = rand(i, 1003) * 560 - 40, d = 26 * (rand(i, 1004) + rand(i, 1005) - 1), x = u, y = 200 - u * 0.34 + d; noite.px(x, y, mix(noite.ler(x, y), hex("#a9b8e8"), 0.12 + 0.34 * rand(i, 1006) * (1 - Math.abs(d) / 26))); }
  disco(noite, 330, 74, 15, rampa("#8fa4d0", "#c4d2ee", "#e8eefc", "#ffffff"), { semente: 1007, halo: 3.4, forca: 0.4, manchas: 0.12 });
  for (let y = 58; y < 92; y++) for (let x = 312; x < 350; x++) if (Math.hypot(x - 337, y - 70) < 14 && Math.hypot(x + 0.5 - 330, y + 0.5 - 74) < 15.4) noite.px(x, y, mix(hex("#16294f"), hex("#8fa4d0"), 0.16)); // lua crescente
  cordilheira(f, recorte(306, 70, 1011, 50), LONGE, { semente: 1012, nevoa: 0.8, fundo: 60 }); marDeNuvens(f, NEVOA, [[330, 26, -0.1], [350, 20, 0.02]], 1013);
  // os dois paredões e a ponte antiga que os liga, partida
  const paredao = (x, y) => x < 58 + 11 * noise(y / 26, 1021) + 5 * noise(y / 8, 1022) + 26 * smooth(180, H, y) - 60 * smooth(40, 0, y), outro = (x, y) => x > 440 - 10 * noise(y / 24, 1023) - 5 * noise(y / 9, 1024) - 24 * smooth(210, H, y);
  rochas(f, [0, 0, 130, H], (x, y) => paredao(x, y) && y > 40, { semente: 1025, pedra: ROCHA, tam: [18, 15], base: 0.44, luz: (x, y) => 0.12 * smooth(20, 70, x) - 0.14 * smooth(200, H, y) }); rochas(f, [390, 0, W, H], outro, { semente: 1026, pedra: ROCHA, tam: [18, 15], base: 0.42, luz: (x, y) => 0.16 * smooth(462, 436, x) - 0.12 * smooth(220, H, y) });
  const arcoDaPonte = (u) => 236 + 46 * 4 * u * (1 - u) * 0.5; for (let i = 0; i < 26; i++) { const u = i / 25; if (u > 0.46 && u < 0.62) continue; const x = lerp(76, 428, u), y = arcoDaPonte(u) + (u > 0.4 && u < 0.7 ? 6 * Math.abs(u - 0.54) * 10 : 0); for (let w = 0; w < 11; w++) for (let v = 0; v < 3; v++) f.px(x + w, y + v, tom(MADEIRA, 0.56 - 0.12 * v)); }
  for (const d of [0, -17]) for (const [u0, u1] of [[0, 0.46], [0.62, 1]]) for (let i = 0; i < 200; i++) { const u = lerp(u0, u1, i / 200); f.px(lerp(76, 432, u), arcoDaPonte(u) + d, tom(CORDA, 0.5)); if (d && i % 22 === 0) for (let v = 0; v < 17; v++) f.px(lerp(76, 432, u), arcoDaPonte(u) + d + v, tom(CORDA, 0.36)); }
  // onde se pisa: o alto do rochedo e pranchas penduradas do céu
  const n0 = LUZES.length; rochas(b, [0, rochedo.y, rochedo.x1, rochedo.base], (x, y) => x < rochedo.x1 - 1 + 1.5 * noise(y / 6, 1031), { semente: 1032, pedra: ROCHA, tam: [16, 13], base: 0.52, luz: (x, y) => 0.18 * smooth(26, 60, x) + 0.12 * smooth(rochedo.y + 10, rochedo.y, y) - 0.12 * smooth(90, 144, y) });
  musgo(b, 0, rochedo.x1, rochedo.y, CAPIM, { semente: 1033, grosso: 4, fios: 0.12 }); for (const [x, s] of [[8, 1034], [48, 1035], [30, 1036]]) tufo(f, x, rochedo.y + 1, s, 11);
  for (const [i, p] of P.entries()) if (i) { prancha(b, f, p, { madeira: MADEIRA, semente: 1041 + i, corda: CORDA }); sombraDe(f, p, 0.3); lanterna(b, i % 2 ? p.x1 - 8 : p.x0 + 10, p.base + 2); }
  for (const [x, a, l, s] of [[16, 60, 26, 1051], [36, 42, 20, 1052]]) arvore(x, rochedo.y + 2, a, l, s, 1); arvore(462, 150, 74, 30, 1053, -1); fundo.cada((x, y, c) => c && 0);
  for (const [x, a, l, s] of [[14, 58, 28, 1054], [38, 44, 22, 1055]]) pinheiro((X, Y, k) => f.px(X, Y, tom(PINHO, k + 0.05)), x, rochedo.y + 3, a, l, s, { lado: 1 });
  LUZES.slice(n0).forEach(([x, y, r]) => { iluminar(b, x, y, r, hex("#ffa03c"), 0.5); iluminar(f, x, y, r, hex("#ffa03c"), 0.3); });
  salvarCena("1-7/2", "Ponte do Crepúsculo", { ceu: noite, fundo: f, blocos: b, ave, mar, ponto: new Tela(1, 1).cada(() => hex("#ffffff")) }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "particulas", n: 26, semente: 90, area: [0, 0, 480, 210], tamanho: [1, 1], cores: ["ffffff", "cfe0ff"], pisca: 3, halo: 4, forca: 0.9 },
      { tipo: "quadros", arquivo: "ponto", quadros: 1, porSegundo: 1, em: [[90, 20, 4], [87, 19, 4], [84, 18, 4], [81, 17, 4]], voo: { x: 190, y: 66, dura: 0.8, pausa: 13 } },
      { tipo: "quadros", arquivo: "ave", quadros: 4, porSegundo: 6, em: BANDO.slice(0, 3), voo: { x: 620, y: -50, dura: 30, pausa: 12, balanco: 3 } },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffa03c", forca: 0.42, treme: 0.16, em: LUZES.slice(n0) },
      { tipo: "particulas", soma: true, n: 18, semente: 107, area: [0, 150, 480, 200], vx: 3, vy: -3, balanco: [14, 9], tamanho: [1, 1], cores: ["ffd27a", "ffb35a", "ffe9b0"], pisca: 6, halo: 6, forca: 0.8 },
    ],
    frente: [],
  });
}
