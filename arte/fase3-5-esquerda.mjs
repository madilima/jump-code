// Pinta a sala secreta ao lado da fase 3-5: a botica escondida no oco de uma árvore da mata.
//   node arte/fase3-5-esquerda.mjs            grava as camadas em src/main/resources/cenario/3-5-esquerda
//   node arte/fase3-5-esquerda.mjs previa.png grava também uma prévia

import {
  H, Rng, TAU, Tela, W, cabo, cipo, clamp, degrau, desenho, folha, folhaDeQuadros, hex, iluminar, mapa, mix, noise, noise2, rampa, rand, rgba, salvarCena, smooth, tom,
} from "./pincel.mjs";
import { chama, velas } from "./encanto.mjs";

const TRONCO = rampa("#12070c", "#1e0c13", "#2e141a", "#421f22", "#5a2f2a", "#754434", "#946046");
const TABUA = rampa("#1c0b0e", "#33161a", "#4e2622", "#6e3a2a", "#925436", "#b87646", "#dca064", "#f6cc8c");
const FERRO = rampa("#0a0810", "#15121e", "#242030", "#383246", "#565064", "#827c90");
const ERVA = rampa("#1c2a1a", "#2c4424", "#44642e", "#64883c", "#92b050", "#c4d874");
const CERA = rampa("#6a4a3a", "#a87c54", "#dcb47c", "#f8dcaa", "#fff4d4");
const COR = { roxo: "#a45cf0", verde: "#4cd87c", azul: "#4c9cf4", rosa: "#f06ab4", ouro: "#f4c04c", rubro: "#e8484c", agua: "#48d8d0" };

const solido = mapa("3-5-esquerda/1"), PISO = 324, rng = new Rng(2201);

// ------------------------------------------------------------ 1. o oco: a madeira viva da árvore, em anéis
const fundo = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot((x - 226) / 250, (y - 190) / 210), veio = noise2((x + 9 * noise(y / 40, 2202)) / 4.2, y / 44, 2203), sulco = Math.abs(noise2((x + 7 * noise(y / 31, 2204)) / 11, y / 90, 2205));
  return tom(TRONCO, clamp(0.56 - 0.36 * d + 0.14 * veio - (sulco < 0.05 ? 0.22 : sulco < 0.1 ? 0.06 : 0), 0, 0.999));
});
// um nó da madeira que virou janela, com a mata do lado de fora
for (let y = 60; y < 136; y++) for (let x = 170; x < 262; x++) { const a = Math.atan2(y - 98, x - 216), d = Math.hypot((x - 216) / 34, (y - 98) / 26) + 0.05 * noise(a * 3, 2206); if (d < 0.8) fundo.px(x, y, mix(tom(rampa("#1a1f3a", "#313d62", "#566892", "#9ab2d0"), clamp(0.8 - 0.5 * d + 0.12 * noise2(x / 2, y / 30, 2207), 0, 0.999)), hex("#c03a6c"), y > 106 ? degrau(0.8 * smooth(104, 122, y), 6, x, y) : 0)); else if (d < 1.1) fundo.px(x, y, tom(TABUA, clamp(1.6 - 1.1 * d + 0.12 * noise(a * 9, 2208) - (y > 98 ? 0.1 : 0), 0, 0.999))); }
for (const [x, l] of [[204, 3], [226, 2]]) for (let y = 76; y < 120; y++) for (let u = 0; u < l; u++) fundo.px(x + u + 2 * noise(y / 9, x), y, hex("#120a1a"));

/** Um frasco: forma 0 redondo, 1 alto, 2 triangular, 3 jarro com ervas. Devolve a largura que ocupa. */
const frasco = (t, x, y, forma, cor) => {
  const c = hex(cor), e = mix(c, hex("#1a0a1e"), 0.45), b = mix(c, hex("#ffffff"), 0.6), v = hex("#c8d4e8"), k = hex("#b07a4a");
  const D = [["...kk...", "...vv...", "..vccv..", ".vcccbv.", ".vccccv.", ".veeecv.", "..veev.."], [".kk.", ".vv.", "vccv", "vcbv", "vccv", "vccv", "vecv", "veev"], ["...kk...", "...vv...", "...vv...", "..vccv..", "..vcbv..", ".vccccv.", "vceecccv", "vvvvvvvv"], [".kkkkk.", ".vvvvv.", "vcbcccv", "vccecbv", "vecccev", "vcceccv", "vvvvvvv"]][forma];
  desenho(t, D, { k, v, c, e, b }, x, y - D.length);
  return D[0].length;
};
/** Um livro em pé. */
const livro = (t, x, y, a, l, cor) => { for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) t.px(x + u, y - 1 - v, v === a - 3 || v === 2 ? mix(hex(cor), hex("#ffe0a0"), 0.6) : mix(hex(cor), hex("#0a0410"), u === l - 1 ? 0.5 : u === 0 ? 0.08 : 0.24)); };
/** Uma prateleira cheia, de x0 a x1, com o que couber em cima. */
const prateleira = (t, x0, x1, y) => {
  for (let x = x0; x < x1; x++) for (let v = 0; v < 5; v++) t.px(x, y + v, tom(TABUA, v === 0 ? 0.8 : 0.5 - 0.09 * v + 0.05 * noise(x / 5, y)));
  for (const x of [x0 + 5, x1 - 8]) for (let v = 0; v < 8; v++) for (let u = 0; u < 3; u++) t.px(x + u, y + 5 + v, tom(TABUA, 0.34 - 0.03 * v));
  for (let x = x0 + 3; x < x1 - 9; ) { const q = rng.next(), cs = Object.values(COR); if (q < 0.66) x += frasco(t, x, y, rng.int(0, 3), cs[rng.int(0, cs.length - 1)]) + rng.int(1, 4); else { for (let n = rng.int(2, 4); n > 0 && x < x1 - 6; n--) { const l = rng.int(3, 5); livro(t, x, y, rng.int(11, 16), l, ["#7a2c3c", "#2c5a6a", "#5a3a7a", "#8a6a2c", "#3a6a44"][rng.int(0, 4)]); x += l; } x += rng.int(2, 5); } }
};
prateleira(fundo, 34, 120, 196); prateleira(fundo, 30, 126, 238); prateleira(fundo, 30, 130, 280);
prateleira(fundo, 284, 378, 96); prateleira(fundo, 290, 384, 140); prateleira(fundo, 296, 384, 184);
// maços de ervas pendurados num varal
cabo(fundo, 24, 22, 398, 16, TABUA[2], 9);
for (let i = 0; i < 13; i++) { const x = 40 + i * 27, y = 24 + 26 * Math.sin((Math.PI * (x - 24)) / 374) * 0.7, r = i % 4 === 3 ? rampa("#4a1c2e", "#7a2c48", "#b04a68", "#e08098") : ERVA; for (let k = 0; k < 7; k++) { const a = Math.PI / 2 + (k - 3) * 0.17; for (let d = 0; d < 17 + 6 * rand(i, k, 2211); d++) fundo.px(x + Math.cos(a) * d, y + 4 + Math.sin(a) * d, tom(r, 0.3 + 0.03 * d)); for (let d = 8; d < 20; d += 4) folha((X, Y, q) => fundo.px(X, Y, tom(r, clamp(q, 0, 0.999))), x + Math.cos(a) * d, y + 4 + Math.sin(a) * d, a + (d % 8 ? 0.7 : -0.7), 5, 3, 0.6); } for (let u = -2; u <= 2; u++) fundo.px(x + u, y + 5, TABUA[6]); }

// ------------------------------------------------------------ 2. o que é sólido
const blocos = new Tela(W, H);
for (let y = 0; y < PISO; y++) for (let x = 0; x < W; x++) if (solido(x, y) && (x < 12 || (x >= 468 && y < 72))) { const borda = x < 12 ? 11 - x : x - 468; blocos.px(x, y, tom(TRONCO, clamp(0.5 - 0.03 * borda + 0.16 * noise2(x / 3, y / 30, 2221) + (borda < 2 ? 0.16 : 0), 0, 0.999))); }
// o piso de tábuas largas
for (let y = PISO; y < H; y++) for (let x = 0; x < W; x++) { const v = y - PISO, f = Math.floor(v / 12), larg = 58, d = (x + f * 23) % larg, i = Math.floor((x + f * 23) / larg); blocos.px(x, y, tom(TABUA, clamp(0.56 - 0.1 * f + 0.1 * (rand(i, f, 2222) - 0.5) + (v % 12 === 0 ? 0.18 : v % 12 === 11 ? -0.3 : 0) - (d === 0 ? 0.3 : 0) + 0.08 * noise2(x / 14, y / 1.6, 2223) - (d === 4 || d === larg - 4 ? (v % 12 === 5 ? 0.3 : 0) : 0), 0, 0.999))); }
/** Tampo de madeira: claro em cima, com a beirada torneada. */
const tampo = (x0, x1, y0, y1, k = 0.6) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = y - y0, a = y1 - y0; blocos.px(x, y, tom(TABUA, clamp(k + (v === 0 ? 0.36 : v < 4 ? 0.16 : v === 4 ? -0.3 : -0.1 - 0.012 * v) + 0.09 * noise2(x / 12, y / 1.8, 2224 + x0) - (v === a - 1 ? 0.2 : 0) - (x === x0 || x === x1 - 1 ? 0.12 : 0), 0, 0.999))); } };
tampo(264, 336, 252, 276); for (const x of [272, 294, 316]) { for (let y = 258; y < 272; y++) for (let u = 0; u < 16; u++) { const b = y === 258 || y === 271 || u === 0 || u === 15; blocos.px(x + u - 2, y, tom(TABUA, b ? 0.2 : 0.56 + 0.08 * noise2(u / 5, y / 2, x))); } blocos.px(x + 5, 264, hex("#f6d27a")); blocos.px(x + 6, 264, hex("#f6d27a")); }
tampo(132, 192, 192, 216, 0.54); tampo(24, 96, 120, 144, 0.54);
for (const [x0, x1, y0] of [[132, 192, 192], [24, 96, 120]]) for (let x = x0 + 4; x < x1 - 4; x += 13) for (let v = 6; v < 20; v++) for (let u = 0; u < 9; u++) blocos.px(x + u, y0 + v, tom(TABUA, v === 6 || v === 19 || u === 0 || u === 8 ? 0.22 : 0.42));
// o armário de gavetinhas, que vai do chão até a entrada
for (let y = 120; y < PISO; y++) for (let x = 396; x < W; x++) {
  const v = y - 120, u = x - 396;
  if (v < 8) { blocos.px(x, y, tom(TABUA, v === 0 ? 0.96 : v < 3 ? 0.74 : v === 7 ? 0.12 : 0.5)); continue; }
  const gx = (u - 3) % 20, gy = (v - 8) % 17, b = u < 3 || gx === 0 || gy === 0 || gx === 19 || gy === 16, i = Math.floor((u - 3) / 20) * 31 + Math.floor((v - 8) / 17);
  blocos.px(x, y, tom(TABUA, clamp((b ? (gy === 0 || gx === 0 ? 0.2 : 0.14) : 0.46 + 0.12 * (rand(i, 2225) - 0.5) + (gy === 1 ? 0.14 : gx === 1 ? 0.06 : 0) + 0.07 * noise2(x / 7, y / 1.7, 2226)) - 0.0004 * v, 0, 0.999)));
}
for (let gy = 0; gy < 11; gy++) for (let gx = 0; gx < 4; gx++) { const x = 396 + 3 + gx * 20 + 7, y = 128 + gy * 17; if (y > 306) continue; for (let u = 0; u < 7; u++) for (let v = 0; v < 4; v++) blocos.px(x + u, y + 4 + v, hex(v === 3 ? "#a89468" : "#e8d8a8")); for (let u = 1; u < 6; u += 1 + ((gx + gy + u) % 2)) blocos.px(x + u, y + 5, hex("#6a4a3a")); for (const [u, v, c] of [[2, 11, "#f6d27a"], [3, 11, "#f6d27a"], [4, 11, "#a87a34"], [3, 12, "#a87a34"]]) blocos.px(x + u, y + v, hex(c)); }

// ------------------------------------------------------------ 3. as coisas de quem mora aqui
const coisas = new Tela(W, H);
for (const x of [138, 184]) { cabo(fundo, x, 0, x, 192, TABUA[5]); cabo(fundo, x + 1, 0, x + 1, 192, TABUA[2]); }
for (const x of [268, 328]) for (let y = 276; y < PISO; y++) for (let u = 0; u < 5; u++) fundo.px(x + u, y, tom(TABUA, 0.5 - 0.08 * u));
for (let y = 144; y < 172; y++) for (const x of [30, 86]) for (let u = 0; u < 4; u++) if (y - 144 < 28 - u * 2) fundo.px(x + u, y, tom(TABUA, 0.36 - 0.05 * u));
// o caldeirão, sobre a lenha acesa
const CALD = [196, 300];
for (let y = 280; y < 319; y++) for (let x = CALD[0] - 28; x <= CALD[0] + 28; x++) { const u = (x - CALD[0]) / 27, v = (y - 296) / 22, d = u * u + v * v; if (d < 1 && y > 281) coisas.px(x, y, tom(FERRO, clamp(0.62 - 0.4 * u - 0.36 * v + 0.05 * noise2(x / 3, y / 3, 2231), 0, 0.999))); }
for (let u = -25; u <= 25; u++) for (let v = 0; v < 4; v++) coisas.px(CALD[0] + u, 280 + v, tom(FERRO, 0.9 - 0.16 * v - 0.006 * u)); for (let u = -21; u <= 21; u++) for (let v = 0; v < 2; v++) coisas.px(CALD[0] + u, 281 + v, hex(v ? "#2a8a4c" : "#7cf09c"));
for (const s of [-1, 1]) for (let v = 0; v < 8; v++) for (let u = 0; u < 3; u++) coisas.px(CALD[0] + s * 17 + u, 316 + v, FERRO[1]);
for (let i = 0; i < 7; i++) for (let u = 0; u < 15; u++) coisas.px(CALD[0] - 18 + i * 3.4 + u * 0.7, 323 - (i % 3) - (u % 5 === 0 ? 1 : 0), tom(TABUA, 0.3 + 0.05 * (i % 4)));
cabo(coisas, CALD[0] + 8, 281, CALD[0] + 24, 254, TABUA[6]); cabo(coisas, CALD[0] + 9, 281, CALD[0] + 25, 254, TABUA[3]);
// na bancada: balança, pilão, uma receita e o gato preto, que finge que não viu ninguém
frasco(coisas, 268, 252, 0, COR.rosa); frasco(coisas, 326, 252, 1, COR.azul);
desenho(coisas, ["...ggggggg...", "...g..g..g...", "..ggg.g.ggg..", ".ggggggggggg.", "......g......", "......g......", "....ggggg...."], { g: hex("#e0b04c") }, 280, 245);
desenho(coisas, ["......pp", ".....pp.", "mmmmpmmm", "mnnnnnnm", ".mnnnnm.", ".mnnnnm.", "..mmmm.."], { p: hex("#d8c8b0"), m: hex("#b8a890"), n: hex("#8a7a68") }, 298, 245);
livro(coisas, 34, 120, 13, 4, "#7a2c3c"); livro(coisas, 38, 120, 15, 5, "#2c5a6a"); livro(coisas, 43, 120, 11, 4, "#8a6a2c"); frasco(coisas, 80, 120, 2, COR.ouro);
frasco(coisas, 136, 192, 2, COR.verde); frasco(coisas, 147, 192, 1, COR.rubro); frasco(coisas, 176, 192, 0, COR.agua); livro(coisas, 160, 192, 12, 4, "#5a3a7a"); livro(coisas, 164, 192, 14, 4, "#3a6a44");
const CHAMAS = [...velas(coisas, 66, 120, [9, 6], CERA), ...velas(coisas, 406, 120, [10, 6], CERA), ...velas(coisas, 310, 252, [8], CERA)];
// barris, sacos e uma abóbora
for (const [x, l, a] of [[352, 17, 40], [378, 14, 30]]) for (let v = 0; v < a; v++) { const m = l * (0.8 + 0.2 * Math.sin((Math.PI * v) / a)); for (let u = Math.ceil(-m); u < m; u++) { const aro = v === 5 || v === 6 || v === a - 7 || v === a - 6; coisas.px(x + u, PISO - a + v, aro ? tom(FERRO, 0.8 - 0.3 * (u / m)) : tom(TABUA, clamp(0.5 - 0.26 * (u / m) + (Math.floor(u / 5 + 20) % 2 ? 0.06 : 0) - (Math.abs(u) % 6 === 0 ? 0.14 : 0) + (v < 2 ? 0.2 : 0), 0, 0.999))); } }
for (let y = 300; y < PISO; y++) for (let x = 40; x < 76; x++) { const u = (x - 58) / 18, v = (y - 314) / 13; if (u * u + v * v < 1) coisas.px(x, y, tom(rampa("#6a2410", "#a8401c", "#e06a24", "#f8a03c", "#ffd070"), clamp(0.6 - 0.3 * u - 0.3 * v - (Math.abs(Math.sin(u * 5.4)) < 0.16 ? 0.2 : 0), 0, 0.999))); } for (let v = 0; v < 6; v++) coisas.px(57 + (v >> 1), 301 - v, ERVA[3]);
for (const [x, c] of [[20, 60], [30, 34], [388, 48], [376, 26], [150, 30]]) cipo(coisas, x, 0, c, ERVA, 2240 + x, 0.5);
const FOGOS = [[CALD[0], 322, 74, "ff8a3c"], [70, 106, 54, "ffc46a"], [410, 104, 60, "ffc46a"], [312, 240, 52, "ffc46a"], [CALD[0], 278, 50, "6cf09c"]];
for (const t of [fundo, blocos, coisas]) { for (const [x, y, r, c] of FOGOS) iluminar(t, x, y, r * 1.9, hex("#" + c), 0.62, { base: 0.18 }); iluminar(t, 216, 100, 90, hex("#8aa0d8"), 0.3, { base: 0.1 }); }
for (let i = 0; i < 34; i++) { const x = 18 + rand(i, 2241) * 440, y = PISO - 1 - (i % 2); if (Math.abs(x - 196) > 30) coisas.px(x, y, tom(ERVA, 0.4 + 0.5 * rand(i, 2242))); }

// ------------------------------------------------------------ 4. o que se mexe: a poção, a fumaça e o gato
const borbulha = folhaDeQuadros(6, 6, [0, 0, 44, 16], (i) => { const t = new Tela(44, 16); for (let b = 0; b < 7; b++) { const f = (i / 6 + rand(b, 2251)) % 1, x = 6 + 32 * rand(b, 2252), r = 1 + 2 * f; if (f < 0.8) for (let a = 0; a < TAU; a += 0.3) t.px(x + r * Math.cos(a), 13 - 7 * f + r * Math.sin(a), hex(a > 3.4 && a < 5 ? "#eafff0" : "#7cf09c")); } return t; });
const fogueira = folhaDeQuadros(6, 6, [0, 0, 40, 14], (i) => { const t = new Tela(40, 14); for (let u = 0; u < 40; u++) { const h = 13 * Math.sin((Math.PI * u) / 40) ** 0.7 * (0.55 + 0.45 * noise(u / 3.4 + i * 1.7, 2253)); for (let v = 0; v < h; v++) t.px(u, 13 - v, hex(v < h * 0.34 ? "#fff0a8" : v < h * 0.7 ? "#ffb03c" : "#f0602c")); } return t; });
const fumaca = folhaDeQuadros(8, 8, [0, 0, 60, 110], (i) => { const t = new Tela(60, 110); for (let y = 0; y < 110; y++) { const u = 1 - y / 110, c = 30 + 9 * Math.sin(y / 15 + (TAU * i) / 8) * u, m = 5 + 12 * u; for (let x = Math.ceil(c - m); x < c + m; x++) { const f = degrau(clamp((1 - Math.abs(x - c) / m) * (1 - u) * 0.8 + 0.3 * noise2(x / 6, y / 9 + i / 1.3, 2254) * (1 - u)), 5, x, y); if (f > 0) t.px(x, y, rgba(hex("#8cf0b0"), 0.42 * f)); } } return t; });
const GATO = { p: hex("#0c0812"), P: hex("#241a30"), a: hex("#ffd24a"), r: hex("#e88a9a") };
const gato = folhaDeQuadros(8, 8, [0, 0, 26, 24], (i) => {
  const t = new Tela(26, 24), pisca = i === 5, rabo = [0, 1, 2, 2, 1, 0, -1, -1][i];
  desenho(t, ["......p...p..........", "......pp.pp..........", ".....ppppppp.........", ".....pappapp.........", ".....pappapp.........", ".....ppprppp.........", "......ppppp..........", ".....ppppppp.........", "....pppppppPp........", "....pppppppPPp.......", "...ppppppppPPp.......", "...ppppppppPPp.......", "...pppppppppPp.......", "...ppppppppppp.......", "...pp.pp.ppppp......."].map((l) => (pisca ? l.replaceAll("a", "P") : l)), GATO, 2, 9);
  for (let k = 0; k < 9; k++) for (let o = 0; o < 2; o++) t.px(16 + k * 0.8 + (k > 5 ? rabo * 0.4 : 0), 22 - (k > 3 ? (k - 3) * 1.6 + rabo * 0.3 : 0) + o, GATO.p);
  return t;
});

salvarCena("3-5-esquerda/1", "Botica do Oco", { fundo, blocos, coisas, borbulha, fogueira, fumaca, gato, chama: chama(["#ff8a2a", "#ffc24a", "#fff2b0"]) }, {
  pista: "Na mata, há uma árvore oca com a luz acesa. Alcance o galho do outro lado",
  atras: [
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "ffb45a", forca: 0.3, treme: 0.14, em: FOGOS.slice(0, 4).map(([x, y, r]) => [x, y, r]) },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "fogueira", quadros: 6, porSegundo: 9, em: [[CALD[0] - 20, 311, 0]] },
    { tipo: "imagem", arquivo: "coisas" },
    { tipo: "quadros", arquivo: "borbulha", quadros: 6, porSegundo: 7, em: [[CALD[0] - 22, 268, 0]] },
    { tipo: "quadros", arquivo: "fumaca", quadros: 8, porSegundo: 6, em: [[CALD[0] - 30, 168, 0]] },
    { tipo: "quadros", arquivo: "gato", quadros: 8, porSegundo: 3, em: [[440, 96, 0]] },
    { tipo: "quadros", arquivo: "chama", quadros: 4, porSegundo: 8, em: CHAMAS.map(([x, y], i) => [x - 2, y - 5, i * 0.3]) },
    { tipo: "luzes", cor: "6cf09c", forca: 0.5, treme: 0.16, em: [[CALD[0], 280, 40]] },
  ],
  frente: [{ tipo: "particulas", n: 26, semente: 171, area: [20, 40, 370, 270], vx: 2, vy: -3, balanco: [9, 6], tamanho: [1, 1], cores: ["ffd9a0", "ffb060"], pisca: 5, forca: 0.7 }],
});
