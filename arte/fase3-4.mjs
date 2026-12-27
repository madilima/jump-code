// Pinta o cenário da fase 3-4: um vale de cogumelos gigantes à beira de um lago, com a barraca de poções de um sábio.
//   node arte/fase3-4.mjs            grava as camadas em src/main/resources/cenario/3-4
//   node arte/fase3-4.mjs previa.png grava também uma prévia

import {
  aoLongo, casca, clamp, degrau, desenho, fbm, folhaDeQuadros, H, hex, iluminar, mix, moita, noise, noise2, pisos, rampa, rand, salvarCena, smooth,
  Tela, tom, W,
} from "./pincel.mjs";
import { achata, cogumelo, espelho, filete, voluta } from "./encanto.mjs";
import { mato } from "./mata.mjs";
import { estrelado } from "./pecas.mjs";

const CEU = rampa("#231a52", "#2c2266", "#382c7a", "#40408e", "#3f5a9a", "#3e76a2", "#4a92a8", "#64aeb0");
const COPA = rampa("#0b0a22", "#141236", "#1f1b4c", "#2d2766", "#403882", "#584ea0", "#7a70c0", "#a49ce0");
const PE = rampa("#0a0a20", "#131533", "#1d2348", "#2a3460", "#3c4a7c", "#566a9a", "#7c92b8");
const MADEIRA = rampa("#080a1c", "#10142c", "#1a203e", "#262f54", "#36426c", "#4c5a88", "#6a7aa6");
const LUZ = rampa("#0e5a8a", "#1a8cc0", "#34c4ec", "#8aecff", "#e6ffff");
const AGUA = rampa("#0e1034", "#161a48", "#20285e", "#2c3c78", "#3a5490", "#5478a8");

const LAGO = 336;

// ------------------------------------------------------------ 1. a noite azul e roxa, os feixes de luz e os cogumelos ao longe
const ceu = new Tela(W, H).cada((x, y) => tom(CEU, degrau(clamp(0.1 + 0.68 * Math.exp(-(((x - 226) / 190) ** 2) - ((y - 268) / 130) ** 2) + 0.12 * smooth(0, 300, y) + 0.08 * fbm(x / 70, y / 50, 1901) + 0.09 * smooth(0.55, 0.9, Math.sin((x + y * 0.62) / 31) * (0.6 + 0.4 * noise((x + y * 0.62) / 50, 1902))) * smooth(330, 60, y), 0, 0.999), 22, x, y)));
const vulto = (k, topo) => (x, y, c, parte) => { const f = clamp(k + 0.2 * smooth(LAGO, 90, y)), cor = tom(CEU, clamp(topo + 0.36 * Math.exp(-(((x - 226) / 170) ** 2)) + (parte === "copa" ? 0.1 * c : -0.03), 0, 0.999)); ceu.px(x, y, mix(cor, hex("#17143c"), 0.5 * f)); };
for (const [x, a, rx, ry, k, p, s, tr] of [[118, 236, 44, 26, 0.5, 5, 1, 10], [430, 250, 52, 28, 0.5, 5, 2, -12], [300, 226, 30, 20, 0.5, 4, 3, 8], [20, 190, 34, 20, 0.52, 4, 4, -6], [370, 150, 24, 15, 0.52, 3, 5, 5]]) cogumelo(vulto(0.3, 0.34), x, LAGO, a, [rx, ry], { pe: p, torto: tr, semente: 1910 + s, bico: 0.5 });
for (const [x, a, rx, ry, p, s, tr] of [[230, 168, 74, 40, 9, 1, 10], [66, 214, 46, 27, 6, 2, -14], [452, 196, 44, 26, 6, 3, 12]]) cogumelo(vulto(0.62, 0.26), x, LAGO, a, [rx, ry], { pe: p, torto: tr, semente: 1920 + s, bico: 0.55 });
for (const [x, a, g, i] of [[150, 40, 1.1, 0.1], [172, 28, -1.1, 0], [286, 34, 1.2, 0], [320, 48, -1.1, -0.1]]) voluta((X, Y) => ceu.px(X, Y, mix(ceu.ler(X, Y) || CEU[2], hex("#17143c"), 0.5)), x, LAGO, a, { gira: g, inclina: i, grosso: 1.8 });

// ------------------------------------------------------------ 2. atrás: os pés dos cogumelos, a ponte, a placa e a barraca
const fundo = new Tela(W, H), pe = (x, y, k, p) => p === "pe" && fundo.px(x, y, tom(PE, clamp(k, 0, 0.999)));
cogumelo(pe, 114, H, 172, [50, 20], { pe: 13, torto: -14, semente: 1931 }); cogumelo(pe, 258, H, 136, [18, 14], { pe: 8, torto: 10, semente: 1932 }); cogumelo(pe, 222, H, 244, [24, 14], { pe: 7, torto: -20, semente: 1933 });
for (let y = 300; y < LAGO + 4; y++) for (let x = 24; x < 104; x++) { const u = (x - 64) / 40, arco = 306 + 20 * u * u, v = y - arco; if (v >= 0 && v < 9) fundo.px(x, y, tom(MADEIRA, v < 2 ? 0.8 : (x % 7 === 0 ? 0.16 : 0.46) - 0.02 * v)); else if (v >= -9 && v < 0 && (x % 13 < 2 || (v > -9 && v < -6))) fundo.px(x, y, tom(MADEIRA, 0.6)); else if (v >= 9 && (Math.abs(Math.abs(u) - 0.55) < 0.05)) fundo.px(x, y, MADEIRA[2]); }
// a margem
const margem = (x) => LAGO - 5 + 3 * noise(x / 21, 1941) - 4 * smooth(270, 330, x);
for (let x = 250; x < W; x++) for (let y = Math.round(margem(x)); y < LAGO + 6; y++) fundo.px(x, y, tom(PE, clamp(0.5 - 0.06 * (y - margem(x)), 0, 0.999)));
for (let x = 0; x < 34; x++) for (let y = Math.round(margem(x) - 2); y < LAGO + 5; y++) fundo.px(x, y, tom(PE, clamp(0.5 - 0.06 * (y - margem(x)), 0, 0.999)));
mato(fundo, 250, W, margem, 8, (k) => tom(PE, 0.4 + 0.5 * k), { semente: 1942, falha: 0.4 }); mato(fundo, 0, 34, margem, 8, (k) => tom(PE, 0.4 + 0.5 * k), { semente: 1943, falha: 0.4 });
// a placa da poção, pendurada num galho torto
const POSTE = aoLongo([[306, 338, 5], [304, 300, 5], [307, 262, 4], [303, 232, 4]]); casca(fundo, [296, 226, 314, 340], POSTE, MADEIRA, { semente: 1944, claro: (u) => 0.7 - 0.4 * u });
for (let u = 0; u < 34; u++) for (let v = 0; v < 3; v++) fundo.px(280 + u, 238 + v + Math.round(1.5 * Math.sin(u / 7)), tom(MADEIRA, 0.7 - 0.16 * v));
for (const x of [283, 297]) for (let v = 0; v < 7; v++) fundo.px(x, 241 + v, MADEIRA[4]);
for (let y = 248; y < 268; y++) for (let x = 278; x < 303; x++) { const b = y < 250 || y > 265 || x < 280 || x > 300; if (rand(x, y, 1945) > 0.94 && b) continue; fundo.px(x, y, tom(MADEIRA, b ? 0.72 : 0.46 + 0.08 * noise2(x / 6, y / 1.5, 1946))); }
desenho(fundo, ["..aa..", "..aa..", ".a..a.", "a.bb.a", "abbbba", ".aaaa."], { a: LUZ[3], b: LUZ[2] }, 287, 254);
// os postes, a prateleira e as poções; o telhado é sólido
for (const x of [334, 432]) for (let y = 310; y < H; y++) for (let u = -3; u < 3; u++) fundo.px(x + u, y, tom(MADEIRA, 0.6 - 0.1 * (u + 3) + 0.06 * noise2(u, y / 5, x)));
for (let x = 337; x < 429; x++) for (let y = 312; y < H; y++) fundo.px(x, y, tom(MADEIRA, 0.1 + 0.05 * noise2(x / 5, y / 6, 1947)));
for (let x = 326; x < 442; x++) for (let v = 0; v < 5; v++) fundo.px(x, 353 + v, tom(MADEIRA, v === 0 ? 0.9 : 0.5 - 0.06 * v));
const frasco = (x, cor, forma) => desenho(fundo, forma ? ["..kk..", "..gg..", "..gg..", ".gccg.", "gcwccg", "gccccg", "gccccg", ".gggg."] : ["...kk...", "...gg...", "...gg...", "..gccg..", ".gcccwg.", ".gccccg.", "gcccccwg", "gccccccg", ".gggggg."], { k: hex("#c08a5a"), g: hex("#bcd4f0"), c: hex(cor), w: hex("#ffffff") }, x, 353 - (forma ? 8 : 9));
frasco(346, "#a45cf0"); frasco(364, "#4cc8a0", true); frasco(378, "#4c9cf4"); frasco(396, "#f06ab4", true); frasco(410, "#f4c04c");

// ------------------------------------------------------------ 3. o que é sólido: chapéus de topo chato, o telhado e o galho
const blocos = new Tela(W, H);
/** Um chapéu em que dá para ficar de pé: cheio no meio, com a aba arredondada, pintas claras em cima e lâminas embaixo. */
const chapeu = (x0, x1, y0, y1, s) => {
  const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, a = y1 - y0, pinta = Array.from({ length: Math.round(rx / 6) }, (_, i) => [x0 + 6 + rand(i, s) * (x1 - x0 - 12), y0 + 3 + rand(i, s, 1) * a * 0.34, 1.6 + 2.6 * rand(i, s, 2)]);
  for (let y = y0; y < y1 + 5; y++) for (let x = x0 - 3; x < x1 + 3; x++) {
    const u = (x + 0.5 - cx) / rx, v = (y - y0) / a, alto = 0.62 + 0.1 * u * u, canto = Math.max(0, Math.abs(u) - 1 + 7 / rx) * rx;
    if (v < alto) { if (Math.abs(u) > 1.02 || (v < 0.34 && canto > 7 * Math.sqrt(Math.max(0, 1 - (1 - v / 0.34) ** 2)) + 0.5)) continue; const p = pinta.some(([px, py, r]) => Math.hypot((x - px) / 1.3, y - py) < r); blocos.px(x, y, p ? tom(LUZ, 0.7 - 0.3 * v) : tom(COPA, clamp(0.74 - 0.56 * v + (y === y0 ? 0.2 : 0) - 0.12 * u + 0.08 * noise2(x / 6, y / 3, s + 3), 0, 0.999))); }
    else if (Math.abs(u) < 0.95 && v < 1.06 - 0.28 * u ** 4) blocos.px(x, y, tom(PE, clamp(0.34 - 0.3 * (v - alto) / 0.4 + (Math.floor((x - cx) * (1.02 - 0.2 * (v - alto))) % 4 === 0 ? 0.24 : 0) - 0.1 * u, 0, 0.999)));
  }
};
chapeu(84, 144, 168, 192, 1951); chapeu(240, 276, 204, 228, 1952); chapeu(204, 240, 96, 120, 1953);
for (let y = 288; y < 312; y++) for (let x = 322; x < 446; x++) { const v = y - 288, u = (x - 322) % 11, i = Math.floor((x - 322) / 11); if (v < 8 ? true : x > 323 && x < 445 && (v < 21 || u < 8)) blocos.px(x, y, tom(MADEIRA, clamp(v >= 12 && u >= 9 - (v - 12) * 0.3 ? 0.06 : v < 8 ? (v === 0 ? 0.98 : 0.66 - 0.05 * v + 0.12 * (rand(i, 1954) - 0.5)) - (u === 10 ? 0.3 : 0) : v < 12 ? 0.2 : 0.5 - 0.02 * (v - 12) + 0.14 * (rand(i, 1955) - 0.5) - (u === 0 ? 0.16 : 0), 0, 0.999))); }
// o galho: grosso, com a ponta que se enrola para cima, e os ramos finos embaixo
const GALHO = (x) => [36, 59 + 4 * noise(x / 23, 1957) + 2 * noise(x / 7, 1958)];
for (let x = 312; x < W; x++) { const [a, b] = GALHO(x); for (let y = a; y < b; y++) { const v = (y - a) / (b - a), s = Math.abs(noise2(x / 24, (y + 3 * noise(x / 15, 1959)) / 2.6, 1960)); blocos.px(x, y, tom(MADEIRA, clamp(0.62 - 0.52 * v + (y === a ? 0.3 : 0) - (s < 0.12 ? 0.14 : 0), 0, 0.999))); } }
const ramo = (pontos) => casca(fundo, [Math.min(...pontos.map((p) => p[0])) - 14, Math.max(0, Math.min(...pontos.map((p) => p[1])) - 14), Math.min(W, Math.max(...pontos.map((p) => p[0])) + 14), Math.max(...pontos.map((p) => p[1])) + 14], aoLongo(pontos), MADEIRA, { semente: 1961, claro: (u) => 0.5 - 0.34 * u });
ramo([[318, 52, 20], [298, 40, 13], [288, 22, 9], [292, 4, 7], [300, -8, 6]]); ramo([[336, 54, 14], [352, 74, 9], [384, 82, 6], [398, 98, 3]]); ramo([[420, 54, 16], [440, 84, 11], [470, 104, 9], [490, 132, 8]]); ramo([[291, 30, 7], [276, 34, 5], [266, 28, 3], [268, 20, 2]]);
// a cobertura de pequenos cogumelos do telhado
const flores = new Tela(W, H), ACESOS = [], pequeno = (t, r, rp) => (x, y, k, p) => t.px(x, y, p === "copa" ? tom(r, clamp(k + 0.12, 0, 0.999)) : tom(rp, clamp(k, 0, 0.999)));
for (const [x, y, a, rx, ry, tr] of [[338, 288, 18, 9, 5, 2], [354, 288, 11, 6, 4, -1], [412, 288, 24, 11, 6, -3], [429, 288, 14, 7, 4, 2], [440, 288, 9, 5, 3, 0]]) cogumelo(pequeno(flores, COPA, PE), x, y, a, [rx, ry], { pe: 1.6, torto: tr, bico: 0.4, semente: x });
const aceso = (x, y, a, rx, ry) => { const [cx, cy] = cogumelo(pequeno(flores, LUZ, LUZ.slice(0, 4)), x, y, a, [rx, ry], { pe: 1.2, torto: x % 2 ? 1.4 : -1.4, bico: 0.3, semente: x }); ACESOS.push([cx, cy, a * 1.5 + 10]); };
for (const p of [[352, 36, 24, 7, 6], [363, 36, 14, 5, 4], [344, 36, 11, 4, 3], [446, 36, 28, 8, 6], [458, 36, 17, 5, 4], [437, 36, 12, 4, 4], [96, 168, 18, 6, 5], [106, 168, 11, 4, 3], [268, 204, 12, 5, 4], [286, 334, 17, 6, 5], [276, 334, 10, 4, 3], [14, 332, 26, 9, 7], [27, 333, 15, 5, 4]]) aceso(...p);
for (const t of [fundo, blocos, ceu]) for (const [x, y, r] of ACESOS) iluminar(t, x, y, r * 1.4, hex("#34c4ec"), 0.5, { base: 0.14 });
iluminar(fundo, 388, 350, 70, hex("#a48af0"), 0.4, { base: 0.12 });

// ------------------------------------------------------------ 4. o lago, que devolve tudo de cabeça para baixo
const lago = new Tela(W, H), cena = achata(ceu, fundo, blocos, flores);
espelho(lago, LAGO, H, (x, y) => cena.ler(x, y), AGUA, { semente: 1971, forca: 0.62 });
for (let i = 0; i < 26; i++) { const x = rand(i, 1972) * W, y = LAGO + 2 + rand(i, 1973) * 20, l = 6 + 16 * rand(i, 1974); for (let u = 0; u < l; u++) lago.tinge(x + u, y, LUZ[3], 0.34 * Math.sin((Math.PI * u) / l)); }
fundo.cada((x, y, c) => (c && y > LAGO + 1 && x < 334 && !(Math.abs(x - 114) < 26 || Math.abs(x - 250) < 24) ? 0 : undefined));

// ------------------------------------------------------------ 5. o sábio, o aprendiz e a moldura escura das folhas
const CHAPEU = { a: hex("#1c2a6c"), b: hex("#3048a4"), c: hex("#5a7ee0"), d: hex("#0e1440"), w: hex("#fdf6e0"), k: hex("#060818"), r: hex("#2a2458"), R: hex("#3e3680"), m: hex("#5a4a6a") };
const sabio = folhaDeQuadros(6, 6, [0, 0, 44, 48], (i) => {
  const t = new Tela(44, 48), d = [0, 0, 1, 1, 1, 0][i];
  desenho(t, [".......rrrrrrr......", "......rRRRRRRRr.....", "......rRRRRRRRRr....", ".....rRRRrrRRRRr....", ".....rRRRrrrRRRr....", "....rRRRRrrrRRRRr...", "....rRRRRrrrRRRRr...", "....rRRRRrrrRRRRr...", "...rRRRRrrrrRRRRRr..", "...rRRRRrrrrRRRRRr..", "...rRRRRrrrrrRRRRr..", "...rRRRrrrrrrRRRRr..", "...rrrrrrrrrrrrrrr..", "....kkkk....kkkk...."], CHAPEU, 9, 34);
  desenho(t, ["....kkkkkkkkkk....", "...kkwwkkkwwkkk...", "...kkwwkkkwwkkk...", "...kkkkkkkkkkkk...", "....wwwwwwwwww....", ".....wwwwwwww....."], CHAPEU, 11, 24 + d);
  for (let u = -19; u < 19; u++) { const q = Math.abs(u) / 19, h = 17 * Math.sqrt(1 - q * q) * 0.74 + 6 * (1 - q) ** 2; for (let v = 0; v < h; v++) t.px(20 + u, 25 + d + Math.round(3 * q ** 3) - v, v < 2 ? CHAPEU.d : v > h - 2 ? CHAPEU.c : (u * 3 + v * 5) % 23 < 3 && v > 4 ? CHAPEU.c : u < 2 ? CHAPEU.b : CHAPEU.a); }
  for (let v = 0; v < 34; v++) t.px(37, 14 + v, CHAPEU.m); for (const [u, v] of [[-1, 0], [0, -1], [1, 0], [0, 0], [0, 1], [-2, 1], [2, 1]]) t.px(37 + u, 12 + v, LUZ[i % 6 < 3 ? 3 : 2]); for (let u = 0; u < 6; u++) t.px(31 + u, 36 + d, CHAPEU.R);
  return t;
});
const aprendiz = folhaDeQuadros(6, 6, [0, 0, 20, 22], (i) => { const t = new Tela(20, 22), d = [0, 1, 1, 0, 0, 0][i]; desenho(t, [".rRRRRr.", "rRRRRRRr", "rRRRRRRr", "rrrrrrrr", ".kk..kk."], CHAPEU, 6, 17); desenho(t, [".kwkkwk.", ".kwkkwk.", "..wwww.."], CHAPEU, 6, 14 + d); for (let u = -8; u < 8; u++) { const q = Math.abs(u) / 8, h = 8.5 * Math.sqrt(1 - q * q); for (let v = 0; v < h; v++) t.px(10 + u, 14 + d - v, v < 1 ? CHAPEU.d : v > h - 2 ? hex("#c88af0") : (u + 9) % 6 < 2 && v > 2 && v < 5 ? hex("#e8c8ff") : hex("#6a3aa4")); } return t; });
const moldura = new Tela(W, H), negro = (x, y, k) => moldura.px(x, y, mix(hex("#05040f"), hex("#120e2a"), clamp((k - 0.4) * 2)));
moita(negro, -4, 30, 34, 60, { n: 60, semente: 1981, tufo: [6, 11] }); moita(negro, 2, H + 6, 30, 16, { n: 34, semente: 1982, tufo: [6, 10] }); moita(negro, W + 6, H + 2, 26, 34, { n: 40, semente: 1983, tufo: [6, 11] }); moita(negro, W + 8, 190, 22, 44, { n: 40, semente: 1984, tufo: [5, 9] });
cogumelo((x, y) => moldura.px(x, y, hex("#070614")), 32, H, 58, [17, 10], { pe: 3, torto: 6, bico: 0.4 });

salvarCena("3-4/1", "Vale dos Cogumelos", { ceu, jorro: filete(5, 210, rampa("#3e76a2", "#64aeb0", "#a4dcd4", "#e0fff4"), 1991), lago, fundo, blocos, flores, sabio, aprendiz, moldura }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "quadros", arquivo: "jorro", quadros: 6, porSegundo: 10, em: [[196, 0, 0], [184, 40, 0.3], [386, 0, 0.5]] },
    { tipo: "particulas", n: 30, semente: 151, area: [0, 30, 480, 300], vx: 3, vy: -3, balanco: [9, 6], tamanho: [1, 2], cores: ["8aecff", "c8b0ff", "64ffe0"], pisca: 4, halo: 6, forca: 0.8 },
    { tipo: "imagem", arquivo: "lago" },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "aprendiz", quadros: 6, porSegundo: 5, em: [[124, 312, 0]] },
    { tipo: "quadros", arquivo: "sabio", quadros: 6, porSegundo: 4, em: [[296, 285, 0]] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "flores" },
    { tipo: "luzes", cor: "34c4ec", forca: 0.55, treme: 0.1, em: ACESOS },
  ],
  frente: [
    { tipo: "imagem", arquivo: "moldura" },
    { tipo: "particulas", n: 16, semente: 152, area: [60, 60, 360, 270], vx: -4, vy: -6, balanco: [12, 8], tamanho: [1, 2], cores: ["34c4ec", "e6ffff"], pisca: 3, halo: 8, forca: 0.8 },
  ],
});

// ============================================================ o segundo andar: por cima dos chapéus
{
  const P = pisos("3-4/2"), antes = ACESOS.length; for (const t of [fundo, blocos, flores, moldura]) t.cada(() => 0);
  ceu.cada((x, y) => tom(CEU, degrau(clamp(0.12 + 0.66 * Math.exp(-(((x - 236) / 170) ** 2) - ((y - 110) / 130) ** 2) + 0.07 * fbm(x / 70, y / 50, 2001) + 0.1 * smooth(0.5, 0.9, Math.sin((x - y * 0.5) / 29) * (0.6 + 0.4 * noise((x - y * 0.5) / 50, 2002))), 0, 0.999), 22, x, y)));
  estrelado(ceu, 60, [CEU[6], hex("#e6ffff")], { semente: 2003, y1: 220, grandes: 4 });
  for (const [x, a, rx, ry, p, s, tr] of [[96, 250, 50, 28, 6, 1, 10], [196, 330, 44, 26, 6, 2, -12], [330, 300, 62, 34, 7, 3, 14], [446, 350, 46, 28, 6, 4, -10], [20, 330, 40, 24, 5, 5, 8]]) cogumelo(vulto(0.2, 0.4), x, H + 40, a, [rx, ry], { pe: p, torto: tr, semente: 2010 + s, bico: 0.55 });
  for (const [x, a, rx, ry, p, s, tr] of [[140, 180, 80, 44, 11, 1, -14], [408, 210, 92, 50, 12, 2, 18], [268, 130, 60, 34, 9, 3, 8]]) cogumelo(vulto(0.62, 0.24), x, H + 40, a, [rx, ry], { pe: p, torto: tr, semente: 2020 + s, bico: 0.5 });
  // cada chapéu em que se pisa tem o seu pé, que desce torto até sumir lá embaixo
  P.forEach((p, i) => cogumelo(pe, (p.x0 + p.x1) / 2, H + 12, H + 12 - p.y - 16, [14, 10], { pe: 5 + (p.x1 - p.x0) / 12, torto: [-26, 20, 16, -18, 12, -10][i], semente: 2031 + i }));
  P.forEach((p, i) => chapeu(p.x0, p.x1, p.y, p.base, 2041 + i));
  for (const [x, y, a, g] of [[42, 190, 40, 1.1], [300, 100, 34, -1.2], [452, 60, 36, -1.1], [118, 330, 44, 1.2]]) voluta((X, Y, k) => fundo.px(X, Y, tom(PE, clamp(0.2 + 0.4 * k, 0, 0.999))), x, y + 60, a + 60, { gira: g, grosso: 2, semente: x });
  for (const [i, u, a, rx, ry] of [[0, 9, 20, 7, 6], [0, 19, 12, 4, 4], [2, 40, 15, 6, 5], [3, 10, 22, 7, 6], [5, 12, 16, 6, 5], [5, 22, 9, 4, 3], [1, 28, 12, 5, 4]]) aceso(P[i].x0 + u, P[i].y, a, rx, ry);
  const NOVOS = ACESOS.slice(antes); for (const t of [fundo, blocos, ceu]) for (const [x, y, r] of NOVOS) iluminar(t, x, y, r * 1.4, hex("#34c4ec"), 0.5, { base: 0.14 });
  moita(negro, -6, 40, 36, 70, { n: 60, semente: 2051, tufo: [6, 11] }); moita(negro, W + 6, 330, 30, 60, { n: 56, semente: 2052, tufo: [6, 11] }); moita(negro, 10, H + 8, 60, 20, { n: 50, semente: 2053, tufo: [6, 10] });
  salvarCena("3-4/2", "Vale dos Cogumelos", { ceu, fundo, blocos, flores, moldura }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "particulas", n: 46, semente: 153, area: [0, 0, 480, 360], vx: 3, vy: -8, balanco: [10, 6], tamanho: [1, 2], cores: ["8aecff", "c8b0ff", "64ffe0"], pisca: 4, halo: 6, forca: 0.8 },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "imagem", arquivo: "flores" }, { tipo: "luzes", cor: "34c4ec", forca: 0.55, treme: 0.1, em: NOVOS },
    ],
    frente: [{ tipo: "imagem", arquivo: "moldura" }, { tipo: "particulas", n: 14, semente: 154, area: [60, 0, 360, 330], vx: -4, vy: -9, balanco: [12, 8], tamanho: [2, 3], cores: ["34c4ec", "e6ffff"], pisca: 3, halo: 9, forca: 0.8 }],
  });
}
