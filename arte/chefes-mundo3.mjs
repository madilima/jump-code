// Desenha o chefe que guarda o portal do mundo 2 e os três do mundo 3, cada um com oito quadros lado a lado.
//   node arte/chefes-mundo3.mjs            grava em src/main/resources/chefes
//   node arte/chefes-mundo3.mjs previa.png grava também uma prévia ampliada
//
// O tamanho e o lugar de cada um na tela ficam em Chefe.java, como os dos outros mundos.

import { Rng, TAU, Tela, clamp, curva, hex, iluminar, mix, noise, noise2, poligono, rampa, rand, rgba, smooth, tom } from "./pincel.mjs";
import { QUADROS, aro, cheio, contorno, elipse, esculpe, linha, membro, salvarChefes } from "./escultura.mjs";

const LETRAS = { 0: "###,#.#,#.#,#.#,###", 1: ".#.,##.,.#.,.#.,###", 2: "##.,..#,.#.,#..,###", 3: "##.,..#,.#.,..#,##.", 4: "#.#,#.#,###,..#,..#", 5: "###,#..,##.,..#,##.", 6: ".##,#..,###,#.#,###", 7: "###,..#,.#.,.#.,.#.", 8: "###,#.#,###,#.#,###", "-": "...,...,###,...,...", n: "...,##.,#.#,#.#,#.#", "²": "##,.#,#.,##,.." };
/** Escreve na placa com letras de 3 x 5, ampliadas k vezes. */
const escreve = (t, texto, x, y, cor, k = 1) => { let X = x; for (const c of texto) { const l = LETRAS[c].split(","); l.forEach((s, v) => [...s].forEach((p, u) => { if (p === "#") for (let g = 0; g < k; g++) for (let h = 0; h < k; h++) t.px(X + u * k + g, y + v * k + h, cor); })); X += (l[0].length + 1) * k; } };

// ------------------------------------------------------------ 1. o Colosso Overflow, com o contador no peito
function colosso(i, golpes) {
  const CX = 77, t = new Tela(154, 200), a = (TAU * i) / QUADROS, dy = Math.round(1.3 * Math.sin(a)), Y = (y) => y + dy;
  const BRONZE = rampa("#1c0d16", "#381a20", "#5e2c26", "#884a2c", "#b47038", "#dc9e4a", "#f6cc72", "#fff0b8");
  const PEDRA = rampa("#0e0d22", "#1b1936", "#2b294c", "#403e66", "#5a5982", "#7a7a9e", "#a0a1bc", "#ccccdc");
  const LUME = rampa("#8a2a10", "#e0601c", "#ffa83c", "#ffe08a", "#fffbe0"), azinhavre = (x, y) => 0.09 * noise2(x / 3, y / 4, 61) - (noise2(x / 8, y / 11, 62) > 0.4 ? 0.12 : 0) - (rand(x, y, 63) < 0.03 ? 0.14 : 0);
  const metal = (f, o = {}) => esculpe(t, f, BRONZE, { base: 0.14, forca: 0.76, textura: azinhavre, ...o }), pedra = (f, o = {}) => esculpe(t, f, PEDRA, { base: 0.12, forca: 0.76, textura: azinhavre, ...o });
  // os braços erguidos, que seguram o céu; o primeiro golpe leva um deles
  for (const s of [1, -1]) {
    const partido = s < 0 && golpes > 0, b = s < 0 ? 0.18 : 0.08;
    pedra(membro([CX + s * 44, Y(96), 14], [CX + s * 62, Y(70), 10.6]), { base: b });
    metal(elipse(CX + s * 63, Y(66), 11.4, 10.4), { base: b });
    if (partido) { for (let k = 0; k < 7; k++) esculpe(t, elipse(CX + s * 63 + 8 * Math.cos(k * 2.4), Y(60) - 3 * (k % 3), 2.4, 2), BRONZE, { base: 0.3 }); for (let k = 0; k < 12; k++) { const v = (k * 5 + i * 6) % 44; for (let u = 0; u < 5 - v / 11; u++) t.px(CX + s * 63 + 5 * Math.sin(v / 6 + k) + u, Y(54) - v, rgba(hex("#c8c4d8"), 0.62 - v / 74)); } continue; }
    pedra(membro([CX + s * 63, Y(62), 9], [CX + s * 57, Y(24), 7]), { base: b }); metal(membro([CX + s * 60, Y(40), 9.4], [CX + s * 58, Y(30), 8.8]), { base: b + 0.04 });
    for (let k = 0; k < 4; k++) pedra(membro([CX + s * (50 + k * 5), Y(20), 3.4], [CX + s * (48 + k * 5.6), Y(8), 3], [CX + s * (44 + k * 5.6), Y(4), 2.2]), { base: b + 0.06 });
    pedra(elipse(CX + s * 57, Y(19), 10, 6.4), { base: b });
  }
  // o tronco: saiote de placas, cintura, couraça
  for (let k = -3; k <= 3; k++) { const x = CX + k * 12.4; for (let y = 160; y < 200; y++) for (let u = -6; u < 6; u++) t.px(x + u + k * (y - 160) * 0.06, y, tom(BRONZE, clamp(0.56 - 0.05 * Math.abs(k) - 0.07 * (u + 2) * 0.6 - 0.006 * (y - 160) + azinhavre(x + u, y) + (u === -6 ? 0.16 : u === 5 ? -0.26 : 0), 0, 0.999))); }
  pedra(elipse(CX, Y(146), 36, 28)); metal(membro([CX - 38, Y(158), 7], [CX + 38, Y(158), 7]), { base: 0.2 }); metal(elipse(CX, Y(158), 11, 9.4), { base: 0.3 }); esculpe(t, elipse(CX, Y(158), 5, 4.4), LUME, { base: 0.4 });
  metal(elipse(CX, Y(112), 48, 34), { base: 0.16 }); for (const s of [1, -1]) { metal(elipse(CX + s * 43, Y(94), 17, 15), { base: s < 0 ? 0.24 : 0.12 }); for (const [u, v] of [[-7, 3], [0, -7], [7, 3]]) t.px(CX + s * 43 + u, Y(94) + v, BRONZE[7]); }
  // o contador: passa do limite e dá a volta
  const n = ["2147483642", "2147483643", "2147483644", "2147483645", "2147483646", "2147483647", "-2147483648", "-2147483648"][i], estourou = i > 5 || golpes > 1;
  for (let y = 0; y < 19; y++) for (let x = -46; x <= 46; x++) { const b = y < 2 || y > 16 || Math.abs(x) > 44; t.px(CX + x, Y(102) + y, b ? tom(BRONZE, y < 2 ? 0.9 : y > 16 ? 0.22 : 0.5) : hex(estourou ? "#3a0a10" : "#1a0e14")); }
  escreve(t, golpes > 1 ? "-2147483648" : n, CX - (golpes > 1 || i > 5 ? 43 : 39), Y(106), estourou ? (i % 2 || golpes < 2 ? hex("#ff5a4a") : hex("#a02424")) : LUME[2], 2);
  // o pescoço, a cabeça de sol e a coroa de raios
  pedra(membro([CX, Y(84), 13], [CX, Y(72), 11]));
  const quebrada = golpes > 1;
  for (let k = 0; k < 7; k++) { if ((golpes > 0 && k === 1) || (quebrada && k > 3 && k < 6)) continue; const w = -Math.PI + (Math.PI * (k + 0.5)) / 7, c = 26 + (k % 2 ? 0 : 7), dx = Math.cos(w), ddy = Math.sin(w); poligono(t, [[CX + dx * 18 - ddy * 5, Y(50) + ddy * 20 + dx * 5], [CX + dx * (18 + c * 0.8), Y(50) + ddy * (20 + c * 0.8)], [CX + dx * 18 + ddy * 5, Y(50) + ddy * 20 - dx * 5]], (x, y) => tom(BRONZE, clamp((x < CX + dx * 30 ? 0.86 : 0.56) - 0.1 * (dx > 0) + azinhavre(x, y), 0, 0.999))); }
  pedra(elipse(CX, Y(54), 20, 24), { base: 0.16 }); metal({ caixa: [CX - 23, Y(26), CX + 23, Y(47)], em: (x, y) => (y < Y(46) && !(quebrada && x > CX + 6 + 3 * noise(y / 3, 64)) ? elipse(CX, Y(52), 22, 26).em(x, y) : null) }, { base: 0.24 });
  for (let u = -21; u <= 21; u++) for (let v = 0; v < 4; v++) if (!(quebrada && u > 6)) t.px(CX + u, Y(44) + v + Math.round((u / 14) ** 2), tom(BRONZE, 0.94 - 0.18 * v - 0.008 * u));
  for (const s of [-1, 1]) { const apagado = quebrada && s > 0; for (let v = -2; v <= 2; v++) for (let u = -5; u <= 5; u++) if (Math.hypot(u / 5.4, v / 2.6) < 1) t.px(CX + s * 9 + u, Y(55) + v, apagado ? PEDRA[0] : i === 4 && golpes === 0 ? PEDRA[1] : tom(LUME, 0.96 - 0.12 * Math.abs(u))); }
  esculpe(t, membro([CX, Y(54), 3], [CX, Y(65), 4]), PEDRA, { base: 0.3 }); linha(t, [[CX - 8, Y(72)], [CX, Y(71)], [CX + 8, Y(72)]], PEDRA[0]);
  for (let k = -3; k <= 3; k++) metal(membro([CX + k * 5, Y(74 - Math.abs(k)), 3.2], [CX + k * 5.4, Y(86 - 2 * Math.abs(k)) + Math.sin(a + k), 2]), { base: 0.26 });
  // as rachaduras acesas de cada golpe
  const racha = (x, y, w, c, s) => { const R = new Rng(s); let [X, Z, g] = [x, y, w]; for (let k = 0; k < c; k++) { if (cheio(t, Math.round(X), Math.round(Z))) { t.px(X, Z, tom(LUME, 0.6 + 0.3 * Math.sin(a + k / 3))); if (k % 3) t.px(X + 1, Z, LUME[1]); } if (R.chance(0.24)) g += R.range(-1.1, 1.1); X += Math.cos(g); Z += Math.sin(g); } };
  if (golpes > 0) { racha(CX - 40, Y(84), 0.9, 34, 71); racha(CX - 30, Y(126), 0.4, 30, 72); racha(CX - 12, Y(40), 1.7, 24, 73); }
  if (golpes > 1) { racha(CX + 44, Y(84), 2.2, 40, 74); racha(CX + 10, Y(126), 1.4, 46, 75); racha(CX + 14, Y(42), 1.9, 30, 76); racha(CX + 60, Y(28), 1.6, 40, 77); racha(CX - 4, Y(122), 2.4, 40, 78); }
  contorno(t, hex("#0a0614")); iluminar(t, CX, Y(110), 52, hex("#ffa83c"), 0.4, { base: 0.12 }); aro(t, hex("#c8b4ff"), 0.4, [[0, -1], [1, 0]]);
  // embaixo ele some nas nuvens
  t.cada((x, y, c) => (c && y > 176 ? (rand(x, y, 65) < smooth(178, 200, y) ? 0 : undefined) : undefined));
  return t;
}

// ------------------------------------------------------------ 2. a Sombra do Escopo, curvada, com as chaves no lugar das costelas
function sombra(i) {
  const t = new Tela(154, 172), a = (TAU * i) / QUADROS, o = (k) => Math.sin(a + k), BREU = rampa("#020507", "#040a0e", "#071318", "#0c2024", "#123034"), VERDE = rampa("#1c6a62", "#36a08c", "#6cd4b4", "#b0f4d4", "#f2fff8");
  const formas = [
    membro([124, 104, 12], [108, 134, 7], [114, 164, 5.4], [102, 169, 4]), membro([130, 104, 11], [146, 134, 7], [140, 164, 5.4], [128, 169, 4]),
    membro([128, 108, 14], [122, 82, 18], [98, 58, 19], [76, 50 + o(0), 14]), membro([122, 66, 9], [142, 92 + o(1), 6.4], [141, 122 + 2 * o(1.4), 4]),
    membro([86, 62, 9], [54, 84 + o(2), 6.6], [26, 82 + 2 * o(2.4), 4.6]), elipse(52, 46 + o(0.4), 23, 18, 0.18),
  ];
  // os dedos, compridos como galhos
  for (const [x, y, dx, dy, c] of [[24, 82, -1, -0.5, 21], [22, 83, -1, 0.1, 23], [24, 85, -0.8, 0.62, 20], [29, 79, -0.34, -1, 17]]) { const g = 2 * o(2.4); formas.push(membro([x, y + g, 2.8], [x + dx * c * 0.6, y + g + dy * c * 0.6, 1.9], [x + dx * c, y + g + dy * c - (dy > 0 ? 5 : -2), 0.6])); }
  for (const [dx, dy] of [[-6, 15], [1, 18], [8, 15]]) formas.push(membro([141, 122 + 2 * o(1.4), 2.8], [141 + dx * 0.6, 122 + dy * 0.7 + 2 * o(1.4), 1.8], [141 + dx, 122 + dy + 2 * o(1.4), 0.5]));
  for (const f of formas) esculpe(t, f, BREU, { base: 0.02, forca: 0.62, luz: [0.7, -0.5, 0.2], textura: (x, y) => 0.1 * noise2(x / 2.6, y / 6, 81) });
  // o pelo, em espinhos que saem de trás e ondulam
  const c = t.copia(), R = new Rng(82);
  for (let y = 0; y < 150; y++) for (let x = 0; x < 154; x++) { if (!cheio(c, x, y) || cheio(c, x, y - 1) || R.next() > 0.42) continue; const n = 4 + 9 * R.next() * smooth(20, 90, x), w = -0.9 + 0.5 * (R.next() - 0.5) + 0.12 * Math.sin(a + x / 12); for (let k = 0; k < n; k++) for (let g = 0; g < 2.4 * (1 - k / n); g++) t.px(x + Math.cos(w) * k + g, y + Math.sin(w) * k, BREU[k < n * 0.5 ? 1 : 0]); }
  for (let y = 40; y < 150; y++) for (let x = 100; x < 153; x++) if (cheio(c, x, y) && !cheio(c, x + 1, y) && R.next() < 0.4) { const n = 3 + 7 * R.next(); for (let k = 0; k < n; k++) t.px(x + k * 0.9, y - k * 0.5, BREU[1]); }
  aro(t, VERDE[1], 0.62, [[1, 0], [0, -1]]); aro(t, VERDE[2], 0.34, [[1, 0]]);
  // as costelas: chaves dentro de chaves, cada uma um escopo
  const chave = (x, y, h, s, cor) => { for (let v = -h; v <= h; v++) { const q = Math.abs(v) / h, u = q > 0.86 ? 3 : q > 0.2 ? 1 : q > 0.06 ? 0 : -2; t.px(x + s * u, y + v, cor); t.px(x + s * u + 1, y + v, cor); } };
  for (const [d, h, f] of [[17, 15, 0], [10, 10, 1.4], [4, 5, 2.8]]) { const k = 0.4 + 0.3 * Math.sin(a - f); chave(112 - d, 76 + (17 - d) * 0.1 - d * 0.3, h, 1, tom(VERDE, k)); chave(112 + d, 78 + d * 0.3, h, -1, tom(VERDE, k)); }
  // o rosto: dois olhos vazados e o riso
  const hy = 46 + Math.round(o(0.4)), pisca = i === 5;
  for (const [x, y, rx, ry, g] of [[40, -1, 5.4, 7.4, 0.5], [55, 1, 4.6, 6.6, 0.4]]) for (let v = -9; v <= 9; v++) for (let u = -9; u <= 9; u++) { const p = u * Math.cos(g) + v * Math.sin(g), q = v * Math.cos(g) - u * Math.sin(g), d = Math.hypot(p / rx, q / (pisca ? 1.4 : ry)); if (d < 1) t.px(x + u, hy + y + v, Math.hypot(p + 1, q - 1.6) < 1.8 && !pisca ? BREU[0] : VERDE[d < 0.7 ? 4 : 3]); }
  for (let u = -11; u <= 14; u++) for (let v = 0; v < 4; v++) { const y = hy + 13 - (u / 9) ** 2 * 3 + v; if (v === 0 || v === 3 || (u + 40) % 4) t.px(47 + u, y, (u + 40) % 4 === 0 ? BREU[0] : VERDE[v === 0 || v === 3 ? 3 : 4]); }
  // faíscas de luz que saem das costas
  for (let k = 0; k < 13; k++) { const v = (k * 7.3 + i * 2.4) % 62, x = 96 + 46 * rand(k, 83) + 4 * Math.sin(v / 8 + k), y = 80 - v; for (const [u, w] of k % 3 ? [[0, 0]] : [[0, 0], [1, 0], [0, 1], [1, 1]]) if (!cheio(t, Math.round(x + u), Math.round(y + w))) t.px(x + u, y + w, rgba(VERDE[3], 0.95 - v / 70)); }
  return t;
}

// ------------------------------------------------------------ 3. o Gato de Schrödinger: metade vivo, metade não
function gato(i) {
  const L = 154, A = 186, CX = 77, t = new Tela(L, A), a = (TAU * i) / QUADROS, dy = Math.round(1.6 * Math.sin(a)), Y = (y) => y + dy;
  const PELO = rampa("#0c0a12", "#17131f", "#241e2e", "#342b3f", "#483c54", "#64546f"), OSSO = rampa("#1c5a6a", "#3a98a4", "#7ed8d0", "#c8fff0", "#ffffff"), CAIXA = rampa("#2e1a14", "#4e2e1e", "#76482c", "#a06a40", "#c48e5a", "#e2b67e", "#f4d6a4");
  const meio = (y) => CX + 3 * Math.sin(y / 11 + a) + 2.4 * Math.sin(y / 4.3 - a), morto = (x, y) => x > meio(y) + (rand(x, y, i, 91) - 0.5) * 3;
  const fio = (x, y) => 0.08 * noise2(x / 1.8, y / 5, 92);
  const pelo = (f, o = {}) => esculpe(t, f, PELO, { base: 0.12, forca: 0.6, textura: fio, ...o });
  // o rabo, que é um ponto de interrogação
  const rabo = curva([[112, 126, 7], [130, 118, 7], [139, 98, 7], [136, 74 + 2 * Math.sin(a), 6.6], [122, 62 + 2 * Math.sin(a), 6], [116, 74 + 2 * Math.sin(a), 5], [123, 80 + 2 * Math.sin(a), 3.6]], 0.2); pelo(membro(...rabo));
  pelo(elipse(CX, Y(122), 38, 38), { base: 0.1 });
  // orelhas, bochechas em tufos e a cabeça redonda
  for (const s of [1, -1]) {
    const o = i === 3 && s < 0 ? 3 : 0; poligono(t, [[CX + s * 12, Y(36)], [CX + s * (36 + o), Y(4 + o)], [CX + s * 45, Y(48)]], (x, y) => tom(PELO, clamp(0.36 - 0.1 * s + fio(x, y), 0, 0.999))); poligono(t, [[CX + s * 21, Y(36)], [CX + s * (35 + o), Y(13 + o)], [CX + s * 39, Y(42)]], (x, y) => tom(rampa("#3a2a3a", "#5a4252", "#7e5c6a"), 0.3 + 0.014 * (y - 13)));
    for (const [u, v, w, z] of [[52, 66, 38, 76], [55, 76, 36, 84], [50, 86, 30, 90]]) poligono(t, [[CX + s * 30, Y(58)], [CX + s * u, Y(v)], [CX + s * w, Y(z)]], (x, y) => tom(PELO, clamp(0.44 - 0.1 * s + fio(x, y), 0, 0.999)));
  }
  pelo(elipse(CX, Y(62), 45, 34), { base: 0.2 }); for (const [x, h] of [[-6, 9], [0, 12], [6, 8]]) poligono(t, [[CX + x - 4, Y(31)], [CX + x + 2, Y(31 - h)], [CX + x + 5, Y(32)]], PELO[3]);
  // o lado de lá: os ossos acesos, vistos por dentro do pelo
  const osso = new Tela(L, A), O = (f, o = {}) => esculpe(osso, f, OSSO, { base: 0.3, forca: 0.6, ...o });
  O(elipse(CX, Y(60), 40, 28), { base: 0.26 }); O(elipse(CX + 8, Y(78), 24, 13), { base: 0.3 }); poligono(osso, [[CX + 18, Y(36)], [CX + 35, Y(14)], [CX + 38, Y(42)]], OSSO[1]);
  for (let k = 0; k < 6; k++) { O(elipse(CX + 1, Y(96 + k * 9), 5, 3.6)); O(membro([CX + 2, Y(96 + k * 9), 2.4], [CX + 22, Y(99 + k * 9), 2.2], [CX + 30 - k, Y(106 + k * 9), 1.4])); } rabo.forEach(([x, y], k) => k % 4 === 1 && O(elipse(x, y, 4, 3.2)));
  t.cada((x, y, c) => { if (!c || !morto(x, y)) return undefined; const e = osso.ler(x, y); return e ? e : mix(c, hex("#0a2c38"), 0.6); });
  // os olhos: um arregalado, outro só a órbita
  const olho = (x, y) => { for (let v = -15; v <= 15; v++) for (let u = -14; u <= 14; u++) { const d = Math.hypot(u / 13, v / 14.4); if (d >= 1) continue; const X = x + u, Z = y + v; if (morto(X, Z)) { const e = Math.hypot(u, v), g = (Math.atan2(v, u) + e / 3 - a + 20 * TAU) % TAU; t.px(X, Z, d > 0.9 ? OSSO[0] : g < 1.1 && e > 2 ? OSSO[3] : e < 2 ? OSSO[4] : hex("#06202a")); } else t.px(X, Z, i === 6 ? (Math.abs(v - 1) < 1.2 ? PELO[0] : PELO[2]) : Math.hypot((u - 1) / 5.4, v / 8) < 1 ? (u < 0 && v < -2 ? hex("#ffffff") : PELO[0]) : hex(d > 0.86 ? "#e8dcc4" : "#fffaf0")); } };
  olho(CX - 21, Y(62)); olho(CX + 21, Y(62));
  for (let v = 0; v < 4; v++) for (let u = -3 + v; u <= 3 - v; u++) t.px(CX + u, Y(75) + v, morto(CX + u, Y(75) + v) ? hex("#06202a") : hex("#b07a86")); linha(t, [[CX - 9, Y(80)], [CX - 5, Y(83)], [CX, Y(80)]], PELO[0]); for (let u = 0; u < 20; u++) { t.px(CX + 1 + u, Y(83) + (u % 4 === 0 ? 1 : 0), hex("#06202a")); if (u % 4 === 0) for (let v = -2; v < 4; v++) t.px(CX + 1 + u, Y(83) + v, hex("#06202a")); }
  for (const [s, y, d] of [[-1, 74, -3], [-1, 79, 2]]) linha(t, [[CX + s * 34, Y(y)], [CX + s * 60, Y(y + d)]], PELO[5]);
  contorno(t, hex("#050409"));
  // a caixa, com as abas abertas, a fita e o aviso
  const topo = 132, corpo = (x, y) => tom(CAIXA, clamp(0.62 - 0.0022 * (x - 10) - 0.004 * (y - topo) + 0.05 * noise2(x / 9, y / 3, 93) - (Math.abs(x - CX) > 62 ? 0.2 : 0), 0, 0.999));
  for (const s of [-1, 1]) poligono(t, [[CX + s * 64, topo], [CX + s * 76, topo + 14], [CX + s * 72, topo + 30], [CX + s * 63, topo + 6]], (x, y) => tom(CAIXA, 0.8 - 0.14 * (s > 0) - 0.01 * (y - topo)));
  poligono(t, [[CX - 65, topo], [CX + 65, topo], [CX + 61, A], [CX - 61, A]], corpo); poligono(t, [[CX - 65, topo], [CX + 65, topo], [CX + 70, topo + 13], [CX - 70, topo + 13]], (x, y) => tom(CAIXA, clamp(0.94 - 0.002 * (x - 10) - 0.012 * (y - topo), 0, 0.999))); for (let u = -70; u <= 70; u++) t.px(CX + u, topo + 13, CAIXA[1]);
  for (let y = topo; y < A; y++) for (let u = -6; u < 6; u++) t.tinge(CX + u, y, hex("#f0e4c0"), 0.36);
  const S = [CX, 164]; for (let v = -17; v <= 17; v++) for (let u = -17; u <= 17; u++) { const r = Math.hypot(u, v), w = ((Math.atan2(v, u) + Math.PI / 2 + TAU) * 3) / TAU; if (r < 17) t.px(S[0] + u, S[1] + v, hex(r > 15 ? "#3a2408" : "#f4c838")); if (r < 13.4 && r > 4.6 && Math.floor(w * 2 + 0.5) % 2 === 0) t.px(S[0] + u, S[1] + v, hex("#241606")); if (r < 2.8) t.px(S[0] + u, S[1] + v, hex("#241606")); }
  // as patas, agarradas na beira da caixa
  for (const s of [-1, 1]) { const p = elipse(CX + s * 34, topo + 4, 13, 9); if (s < 0) { esculpe(t, p, PELO, { base: 0.26, textura: fio }); for (const u of [-5, 0, 5]) linha(t, [[CX + s * 34 + u, topo + 6], [CX + s * 34 + u, topo + 12]], PELO[0]); } else { esculpe(t, p, rampa("#0a2c38", "#103c48"), { base: 0.3 }); for (const u of [-7, 0, 7]) esculpe(t, membro([CX + s * 34 + u * 0.7, topo - 2, 2.2], [CX + s * 34 + u, topo + 9, 2.4]), OSSO, { base: 0.4 }); } }
  contorno(t, hex("#050409")); aro(t, hex("#e8e0b8"), 0.3, [[0, -1], [-1, 0]]);
  for (let k = 0; k < 14; k++) { const v = (k * 9.1 + i * 3) % 72, x = CX + 24 + 50 * rand(k, 94) + 3 * Math.sin(v / 7 + k), y = 128 - v; if (!cheio(t, Math.round(x), Math.round(y))) { t.px(x, y, rgba(OSSO[2], 0.9 - v / 80)); if (k % 2) t.px(x + 1, y, rgba(OSSO[2], 0.9 - v / 80)); } }
  return t;
}

// ------------------------------------------------------------ 4. o Ouroboros Big O, a serpente que é uma volta sem fim
function ouroboros(i) {
  const t = new Tela(154, 152), CX = 77, CY = 78, R = 56, a = (TAU * i) / QUADROS;
  const ESCAMA = rampa("#04141c", "#08262e", "#0e3e42", "#166058", "#26886c", "#4cb886", "#94e2a8", "#e0ffd8"), VENTRE = rampa("#4a2a10", "#8a5a1c", "#d0983a", "#f8d468", "#fff6b8"), LUME = rampa("#7a1c6a", "#d04ca8", "#ff9ad8", "#fff0fc");
  const INI = -0.95, VOLTA = TAU - 0.5, em = (u) => { const w = INI + u * VOLTA; return [CX + R * 1.06 * Math.cos(w), CY + R * Math.sin(w), w]; }, grosso = (u) => 3 + 10 * smooth(0, 0.4, u) - 1.6 * smooth(0.85, 1, u);
  // o corpo: escamas que correm sem parar, com o ventre dourado do lado de dentro
  const N = 1500, GOMOS = 46;
  for (let k = 0; k < N; k++) {
    const u = k / N, [x, y, w] = em(u), g = grosso(u) + 0.6 * Math.sin(w * 6 - a), nx = Math.cos(w), ny = Math.sin(w), f = (u * GOMOS + i / 4) % 2, gomo = f % 1;
    for (let d = -g; d <= g; d += 0.4) { const q = d / g, losango = Math.abs(((q * 2.2 + 8) % 1) - 0.5) + Math.abs(gomo - 0.5), luz = -0.42 * (nx * q) - 0.62 * (ny * q) + 0.5 * Math.sqrt(1 - q * q); t.px(x + nx * d, y + ny * d, q < -0.42 ? tom(VENTRE, clamp(0.3 + 0.6 * luz + (gomo < 0.16 ? -0.3 : 0), 0, 0.999)) : tom(ESCAMA, clamp(0.16 + 0.62 * luz + (losango < 0.34 ? 0.12 : losango > 0.62 ? -0.12 : 0), 0, 0.999))); }
  }
  for (let k = 0; k < 30; k++) { const u = (k + (i / 4) % 1) / 30; if (u < 0.08 || u > 0.93) continue; const [x, y, w] = em(u), g = grosso(u), c = 5 + 5 * smooth(0.1, 0.6, u), nx = Math.cos(w), ny = Math.sin(w); poligono(t, [[x + nx * (g - 1) + ny * 3, y + ny * (g - 1) - nx * 3], [x + nx * (g + c) + ny * 5, y + ny * (g + c) - nx * 5], [x + nx * (g - 1) - ny * 3, y + ny * (g - 1) + nx * 3]], (X, Y2) => tom(LUME, clamp(0.3 + 0.5 * (Math.hypot(X - CX, Y2 - CY) - R - g) / c, 0, 0.999))); }
  // as medalhas com o custo de cada volta
  for (const [u, s] of [[0.3, "1"], [0.52, "n"], [0.74, "n²"]]) { const [x, y] = em(u); esculpe(t, elipse(x, y, 10, 10), VENTRE, { base: 0.2 }); esculpe(t, elipse(x, y, 7.6, 7.6), rampa("#1a0a24", "#2c123c"), { base: 0.3 }); const l = [...s].reduce((n, c) => n + LETRAS[c].split(",")[0].length + 1, -1); escreve(t, s, Math.round(x - l / 2), Math.round(y - 3), tom(LUME, 0.62 + 0.36 * Math.sin(a + u * 9))); }
  // a cabeça, no alto, com a cauda entre os dentes
  const [hx, hy] = [CX + 14, 21], abre = 1.4 * Math.sin(a);
  esculpe(t, membro([hx + 4, hy + 9, 6], [hx + 19, hy + 15 + abre, 5], [hx + 29, hy + 21 + abre, 2.4]), ESCAMA, { base: 0.08 }); esculpe(t, membro([hx + 9, hy + 6, 3], [hx + 26, hy + 14 + abre * 0.6, 1.6]), LUME, { base: 0.1 });
  { const c = curva([[hx + 30, hy + 9, 3], [hx + 20, hy + 9, 2.4], [hx + 9, hy + 8, 1.2]], 0.5); esculpe(t, membro(...c), ESCAMA, { base: 0.34 }); }
  esculpe(t, elipse(hx, hy, 17, 12.4, 0.16), ESCAMA, { base: 0.18 }); esculpe(t, membro([hx + 8, hy - 1, 9.4], [hx + 24, hy + 4 - abre * 0.5, 6.4], [hx + 34, hy + 9 - abre * 0.5, 3.4]), ESCAMA, { base: 0.22 });
  for (const [x, y, c] of [[29, 10, 6], [22, 9, 5], [35, 11, 4]]) for (let v = 0; v < c; v++) for (let u = 0; u < 2.4 * (1 - v / c); u++) t.px(hx + x + u, hy + y + v - abre * 0.5, hex("#fff8e4"));
  for (const [x, y, c, g] of [[-12, -7, 20, 5], [-5, -10, 24, 5], [3, -10, 18, 4.4]]) esculpe(t, membro([hx + x, hy + y, g], [hx + x - c * 0.6, hy + y - 5, g * 0.6], [hx + x - c, hy + y - 3 + Math.sin(a + x), 0.6]), VENTRE, { base: 0.24 });
  for (let v = -3; v <= 3; v++) for (let u = -5; u <= 5; u++) if (Math.hypot(u / 5.4, v / 3.4) < 1) t.px(hx + 10 + u, hy - 2 + v + Math.round(u * 0.24), i === 6 ? ESCAMA[1] : Math.abs(u - 1) < 1 ? hex("#1a0414") : tom(LUME, 0.98 - 0.06 * Math.abs(u) - 0.1 * (v > 0))); esculpe(t, membro([hx + 2, hy - 6, 2.4], [hx + 17, hy - 3, 2]), ESCAMA, { base: 0.4 }); t.px(hx + 33, hy + 6, ESCAMA[0]); t.px(hx + 34, hy + 6, ESCAMA[0]);
  contorno(t, hex("#02060c")); aro(t, hex("#ffb4e4"), 0.36, [[0, -1], [1, 0]]);
  // riscos de luz que correm em volta do anel
  for (let k = 0; k < 12; k++) { const w = (TAU * (k + i / QUADROS)) / 12, r = 74 + 2 * Math.sin(k * 3); for (let d = 0; d < 7; d++) { const x = CX + r * Math.cos(w + d * 0.03), y = CY + (r - 2) * Math.sin(w + d * 0.03); if (!cheio(t, Math.round(x), Math.round(y))) t.px(x, y, rgba(LUME[2], 0.2 + 0.1 * d)); } }
  return t;
}

salvarChefes({ colosso: [3, colosso], sombra: [1, sombra], schrodinger: [1, gato], ouroboros: [1, ouroboros] }, process.argv[2]);
