// Pinta a sala secreta à esquerda da oitava fase: a cabine do capitão, dentro do navio.
//   node arte/fase1-8-esquerda.mjs            grava as camadas em src/main/resources/cenario/1-8-esquerda
//   node arte/fase1-8-esquerda.mjs previa.png grava também uma prévia

import {
  H, Rng, TAU, Tela, W, cabo, clamp, degrau, desenho, fbm, folhaDeQuadros, hex, iluminar, lerp, mapa, mix, noise, noise2, nuvem,
  poligono, rampa, rand, rgba, salvarCena, smooth, tom,
} from "./pincel.mjs";

const CEU = rampa("#571060", "#87186a", "#b92761", "#e63a4d", "#fa6455", "#fc9f78", "#fdc49a");
const NUVEM = rampa("#9e2763", "#dc4d5c", "#fa8f74", "#fdb793", "#fedcb8");
const PAREDE = rampa("#10040a", "#1d0a12", "#2c121b", "#3d1c25", "#51292e", "#673839", "#7f4a45", "#9c6252", "#bd8166");
const PISO = rampa("#1c0a0c", "#321614", "#4c251c", "#6a3726", "#8a4d32", "#aa6841", "#c98853", "#e4ad72", "#f8d59c");
const FERRO = rampa("#0d0a10", "#1c1820", "#302a34", "#4a434e", "#6b6470", "#968f98");
const CORDA = rampa("#3b2418", "#6b4729", "#a37a45", "#d3ab6b", "#f1d79c");
const OURO = rampa("#5a2f14", "#a0601f", "#e0a030", "#ffd55e", "#fff5c2");
const PANO = rampa("#2a1430", "#472049", "#6b2f5b", "#8f4468", "#b5647b");
const PAPEL = rampa("#7a5a3c", "#b08c5e", "#d9bb86", "#f1ddb0", "#fdf2d4");

const solido = mapa("1-8-esquerda");
const PINO = [[60, 30, 116, 122]]; // o janelão: x, y, largura, altura

// ------------------------------------------------------------ 1. o céu pelo janelão
const ceu = new Tela(W, 170).cada((x, y) => {
  const d = Math.hypot(x - 128, y - 128), v = 0.1 + 0.7 * smooth(10, 150, y) + 0.3 * Math.exp(-Math.max(0, d - 18) / 30);
  return d < 18 ? hex("#fff1d2") : tom(CEU, degrau(clamp(v, 0, 0.999), 14, x, y));
});
const nuvens = new Tela(W, 170);
for (const [x, base, l, h, n, s] of [[40, 90, 120, 26, 10, 1], [170, 76, 110, 24, 9, 2], [300, 96, 130, 28, 10, 3], [420, 82, 110, 24, 9, 4], [90, 170, 170, 34, 12, 5], [250, 172, 170, 38, 12, 6], [410, 170, 160, 34, 12, 7]])
  nuvem((X, Y, k) => nuvens.px(((Math.floor(X) % W) + W) % W, Y, tom(NUVEM, k)), x, base, l, h, { n, semente: s, claro: 0.7 });

// ------------------------------------------------------------ 2. a cabine: tábuas, cavernas do casco e o janelão
const fundo = new Tela(W, H), LUZES = [], [[JX, JY, JL, JA]] = PINO;
/** Um caixilho em arco baixo, com vidraças em losango. Devolve 1 no vidro, 2 no chumbo e 3 na moldura. */
const vidraca = (x, y) => {
  const u = x - JX, v = y - JY, topo = 14 * (1 - Math.sqrt(Math.max(0, 1 - ((u - JL / 2) / (JL / 2)) ** 2)));
  if (u < -6 || u >= JL + 6 || v < topo - 6 || v >= JA + 6) return 0;
  if (u < 0 || u >= JL || v < topo || v >= JA) return 3;
  if (u % 39 < 3 && u > 3 && u < JL - 3) return 3;
  if (v > 58 && v < 62) return 3;
  return (u + v) % 13 === 0 || (((u - v) % 13) + 13) % 13 === 0 ? 2 : 1;
};
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const j = vidraca(x, y);
    if (j === 1) continue;
    if (j === 2) { fundo.px(x, y, rgba(FERRO[1], 0.8)); continue; }
    if (j === 3) { fundo.px(x, y, tom(PISO, 0.5 + (vidraca(x, y - 1) !== 3 ? 0.24 : 0) + (vidraca(x - 1, y) !== 3 ? 0.12 : 0) - (vidraca(x, y + 1) !== 3 || vidraca(x + 1, y) !== 3 ? 0.24 : 0))); continue; }
    const t = Math.floor(y / 13), v = y % 13, veio = noise2(x / 22, y / 1.8 + t * 5, 11), emenda = (x + t * 53) % 97;
    const janela = 0.24 * Math.exp(-(((x - 118) / 130) ** 2) - ((y - 170) / 110) ** 2);
    fundo.px(x, y, tom(PAREDE, 0.34 + janela + 0.1 * veio + 0.08 * (rand(t, Math.floor((x + t * 53) / 97), 12) - 0.5) - (v === 12 ? 0.2 : 0) + (v === 0 ? 0.08 : 0) - (emenda === 0 ? 0.18 : 0) - ((emenda === 4 || emenda === 93) && (v === 3 || v === 9) ? 0.16 : 0)));
  }
// cavernas: as costelas do navio, curvas em direção ao teto
for (const [cx, l] of [[22, 13], [206, 14], [318, 14], [440, 13]])
  for (let y = 0; y < 330; y++) {
    const c = cx + (cx < 240 ? -1 : 1) * 22 * smooth(90, 0, y) ** 1.6;
    for (let u = 0; u < l; u++) fundo.px(c - l / 2 + u, y, tom(PAREDE, 0.72 - 0.5 * (u / l) + (u === 0 ? 0.1 : 0) - (u === l - 1 ? 0.2 : 0) + 0.08 * noise2(u, y / 12, cx) - ((y - cx) % 60 === 0 && u > 2 && u < l - 3 ? 0.3 : 0)));
  }
// vigas do teto
for (let y = 0; y < 26; y++) for (let x = 0; x < W; x++) { const g = y > 13, m = x % 58; if (g && m > 13) continue; fundo.px(x, y, tom(PAREDE, y < 13 ? 0.5 - 0.03 * y + 0.08 * noise2(x / 18, y / 2, 13) : 0.6 - 0.04 * m - 0.02 * (y - 13))); }
// o mapa pregado na parede, com a rota tracejada até o xis
for (let y = 0; y < 52; y++) for (let x = 0; x < 72; x++) { const b = 1.6 * noise(y / 5, 14) + 1; if (x < b || x > 71 - b || y < 1.4 * noise(x / 5, 15) + 1 || y > 50 + noise(x / 4, 16)) continue; const terra = fbm(x / 13, y / 11, 17); fundo.px(334 + x, 40 + y, tom(PAPEL, 0.78 + 0.1 * noise2(x / 4, y / 4, 18) - (terra > 0.12 ? 0.22 : 0) - (Math.abs(terra - 0.12) < 0.03 ? 0.3 : 0) - (x === 36 || y === 26 ? 0.08 : 0))); }
for (let i = 0; i < 15; i += 2) fundo.px(344 + i * 3, 82 - i * 1.7 + 4 * Math.sin(i / 2.4), hex("#8c2434"));
desenho(fundo, ["x...x", ".x.x.", "..x..", ".x.x.", "x...x"], { x: hex("#a11f33") }, 387, 53);
for (const [x, y] of [[336, 42], [403, 42]]) fundo.px(x, y, OURO[2]);
// lanternas penduradas
const lanterna = (x, y0, y) => {
  for (let v = y0; v < y; v++) fundo.px(x, v, FERRO[v % 3 ? 1 : 3]);
  desenho(fundo, ["...ff....", "..f..f...", "..ffff...", ".fFFFFf..", "ffffffff.", ".FyyyyF..", ".fywwyF..", ".fywwyF..", ".fyoyoF..", "ffffffff.", ".FFFFFF.."], { f: hex("#c98a3c"), F: hex("#7a4a22"), y: OURO[3], w: OURO[4], o: OURO[2] }, x - 4, y);
  LUZES.push([x, y + 5, 62]);
};
lanterna(212, 24, 78);
lanterna(412, 24, 52);
lanterna(350, 156, 176);
// rede de dormir entre duas cavernas, com uma manta
for (let i = 0; i <= 84; i++) { const u = i / 84, y = 226 + 34 * 4 * u * (1 - u); for (let v = 0; v < 7 + 6 * Math.sin(Math.PI * u); v++) fundo.px(214 + i, y - v, tom(PANO, 0.72 - 0.05 * v + ((i + v) % 9 === 0 ? 0.14 : 0) - (v === 0 ? 0.3 : 0))); }
cabo(fundo, 207, 206, 216, 228, tom(CORDA, 0.7));
cabo(fundo, 298, 226, 316, 206, tom(CORDA, 0.7));
// barris, cordas e o baú aberto
const barril = (x, y, l = 30, a = 36) => {
  for (let v = 0; v < a; v++) {
    const w = (l / 2) * (0.8 + 0.2 * Math.sin((Math.PI * (v + 0.5)) / a));
    for (let u = Math.ceil(-w); u < w; u++) { const q = u / w, aro = [3, 4, 12, 13, a - 14, a - 13, a - 5, a - 4].includes(v); fundo.px(x + u, y - a + v, aro ? tom(FERRO, 0.62 - 0.4 * q) : tom(PISO, 0.56 - 0.34 * q - 0.14 * (Math.floor(((q + 1) * 7) % 7) === 0) + (v === 0 ? 0.3 : 0) - (Math.abs((((q + 1) * 3.5) % 1) - 0.5) > 0.42 ? 0.16 : 0))); }
  }
};
barril(158, 324);
barril(188, 324, 26, 30);
barril(320, 324, 28, 34);
for (let v = 0; v < 18; v++) for (let u = 0; u < 34; u++) { const tampa = v < 8, d = Math.hypot((u - 17) / 17, (v - 8) / 8) <= 1; if (tampa && !d) continue; const k = u < 3 || u > 30 || v === 8 || v === 17 ? tom(OURO, 0.62 - 0.012 * u) : tom(PISO, 0.44 - 0.01 * u - (v % 5 === 4 ? 0.16 : 0)); fundo.px(226 + u, 306 + v, k); }
for (let i = 0; i < 60; i++) { const u = 3 + 28 * rand(i, 21), h = 5 * Math.sin((Math.PI * (u - 2)) / 30) * rand(i, 22); fundo.px(226 + u, 313 - h, tom(OURO, 0.5 + 0.5 * rand(i, 23))); }
LUZES.push([243, 308, 26]);
for (let i = 0; i < 4; i++) for (let a = 0; a < TAU; a += 0.06) fundo.px(284 + (13 - i) * Math.cos(a), 318 - i * 3 + 4 * Math.sin(a), tom(CORDA, 0.6 + 0.3 * Math.sin(a * 9) - (Math.sin(a) < 0 ? 0.2 : 0)));
for (const [x, y, r] of [...LUZES, [118, 130, 150]]) iluminar(fundo, x, y, r * 1.3, hex(r === 150 ? "#ff7a5c" : "#ffab52"), r === 150 ? 0.4 : 0.5, { base: 0.2, pode: (X, Y) => vidraca(X, Y) !== 1 && vidraca(X, Y) !== 2 });

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H);
/** Tábuas deitadas, com o topo gasto e claro. */
const tabuas = (x0, y0, x1, y1, r, s, base = 0.42) => {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (!solido(x, y)) continue;
      const v = y - y0, f = Math.floor((v - 5) / 9), t = (v - 5) % 9, emenda = (x + f * 41 + s * 13) % 73;
      blocos.px(x, y, tom(r, v < 5 ? [0.98, 0.84, 0.68, 0.5, 0.14][v] - ((x + s) % 34 === 0 ? 0.3 : 0) + 0.05 * noise2(x / 9, v, s) : base - 0.004 * v + (t === 0 ? 0.1 : t === 8 ? -0.22 : 0) - (emenda === 0 ? 0.2 : 0) + 0.09 * noise2(x / 17, y / 1.6, s)));
    }
};
tabuas(0, 324, W, H, PISO, 31, 0.36);
tabuas(336, 252, W, 324, PISO, 32, 0.4);
tabuas(360, 132, W, 156, PISO, 33);
for (const [x0, x1, y0, y1] of [[0, 12, 0, 324], [468, 480, 0, 96], [468, 480, 156, 216]])
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) blocos.px(x, y, tom(PAREDE, 0.42 + (x0 ? 0.3 * smooth(474, 468, x) : 0.3 * smooth(6, 12, x)) + 0.09 * noise2(x / 3, y / 14, 34) - (y % 48 === 0 ? 0.24 : 0)));
// a escada do estrado, desenhada na frente dele
for (let y = 258; y < 324; y++) for (let x = 342; x < 366; x++) { const d = (y - 258) % 11; if (x < 345 || x > 362 || d < 4) blocos.px(x, y, tom(PISO, x < 345 || x > 362 ? 0.66 - 0.08 * ((x - 342) % 3) : 0.86 - 0.2 * d)); }
// a mesa pendurada por correntes, com a toalha
for (const x of [186, 246]) cabo(fundo, x, 168, x, 24, (i) => tom(FERRO, i % 4 < 2 ? 0.8 : 0.3));
for (let v = 0; v < 24; v++) for (let x = 180; x < 252; x++) { const u = x - 180, dobra = Math.sin(u / 2.6); if (v < 6) blocos.px(x, 168 + v, tom(PISO, [1, 0.88, 0.72, 0.56, 0.4, 0.12][v])); else if (v < 19 + 2 * dobra) blocos.px(x, 168 + v, tom(PANO, 0.56 + 0.2 * dobra - 0.014 * v)); else if (v < 22 + 2 * dobra) blocos.px(x, 168 + v, tom(OURO, 0.62 + 0.2 * dobra)); }
// caixotes empilhados
const caixote = (x0, y0, l, a, s) => {
  for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) { const b = u < 5 || u >= l - 5 || v < 5 || v >= a - 5, d = Math.abs(u / l - v / a) < 0.09, canto = (u < 3 || u >= l - 3) && (v < 3 || v >= a - 3); blocos.px(x0 + u, y0 + v, canto ? tom(FERRO, 0.7) : tom(PISO, (b ? 0.62 : d ? 0.56 : 0.34 - (u % 8 === 7 ? 0.16 : 0)) + (v === 0 ? 0.34 : u === 0 ? 0.12 : v === a - 1 || u === l - 1 ? -0.34 : 0) - (v === 5 || u === 5 ? 0.2 : 0) + 0.08 * noise2(u / 2, v / 8, s))); }
};
caixote(48, 240, 42, 42, 41);
caixote(90, 240, 42, 42, 42);
caixote(48, 282, 42, 42, 43);
caixote(90, 282, 42, 42, 44);
for (const [x, y, r] of LUZES) iluminar(blocos, x, y + 4, r * 1.3, hex("#ffab52"), 0.5, { base: 0.22 });
iluminar(blocos, 118, 150, 170, hex("#ff7a5c"), 0.34, { base: 0.2 });

// ------------------------------------------------------------ 4. o que se mexe: o gato do capitão, dormindo
const GATO = ["......................", ".............o...o....", "............ooo.ooo...", "............ooooooo...", ".....oooooooookooko...", "...ooooDooDoooooonoo..", "..ooooooDooDooowwwoo..", ".oooooooooooooooowoo..", ".ooDooooooooooooooo...", "ooooooooooowwoooowwo..", "oDooooooooooowwoooww..", ".oooooooooooooooooo..."];
const PELO = { o: hex("#e58a3c"), D: hex("#b8602a"), k: hex("#4a2416"), w: hex("#fdeccf"), n: hex("#d9667a") };
const gato = folhaDeQuadros(6, 6, [0, 0, 24, 14], (i) => {
  const t = new Tela(24, 14), sobe = i >= 1 && i <= 3;
  desenho(t, GATO.slice(0, 8), PELO, 1, sobe ? 1 : 2);
  desenho(t, GATO.slice(8), PELO, 1, 10);
  if (sobe) desenho(t, [GATO[8]], PELO, 1, 9);
  return t;
});
const zzz = folhaDeQuadros(12, 12, [0, 0, 12, 18], (i) => {
  const t = new Tela(12, 18);
  if (i < 9) desenho(t, i < 4 ? ["zzz", ".z.", "zzz"] : ["zzzz", "..z.", ".z..", "zzzz"], { z: rgba(hex("#fff0d8"), i < 7 ? 0.9 : 0.4) }, 1 + (i % 4 < 2 ? 0 : 1) + (i >> 2), 13 - i * 1.4);
  return t;
});

const poeira = { tipo: "particulas", soma: true, n: 24, semente: 5, area: [40, 40, 300, 270], vx: 2, vy: 2, balanco: [9, 6], tamanho: [1, 1], cores: ["ffd9a6", "ffb98a"], pisca: 6, forca: 0.6 };
salvarCena("1-8-esquerda", "Cabine do Capitão", { ceu, nuvens, fundo, blocos, gato, zzz }, {
  pista: "Quem embarca no navio pode bater à porta do capitão.",
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "nuvens", corre: -9 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "ffab52", forca: 0.3, treme: 0.2, em: LUZES },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "gato", quadros: 6, porSegundo: 2.4, em: [[96, 227, 0]] },
    { tipo: "quadros", arquivo: "zzz", quadros: 12, porSegundo: 4, em: [[118, 212, 0]] },
    poeira,
  ],
  frente: [],
});
