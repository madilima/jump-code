// Desenha o chefe que guarda o portal do mundo 3 e os quatro do mundo 4, cada um com oito quadros lado a lado.
//   node arte/chefes-mundo4.mjs            grava em src/main/resources/chefes
//   node arte/chefes-mundo4.mjs previa.png grava também uma prévia ampliada
//
// O tamanho e o lugar de cada um na tela ficam em Chefe.java, como os dos outros mundos.

import { Rng, TAU, Tela, clamp, curva, hex, iluminar, lerp, mix, noise2, poligono, rampa, rand, rgba, tom } from "./pincel.mjs";
import { QUADROS, aro, cheio, contorno, elipse, esculpe, linha, membro, salvarChefes } from "./escultura.mjs";

/** Fios que saem da beira de uma forma já pintada, para o pelo não terminar liso. */
function felpa(t, r, { semente, chance = 0.5, comp = [3, 8], cai = 0.8, sopro = 0, dentro = () => true }) {
  const c = t.copia(), R = new Rng(semente);
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
    if (!cheio(c, x, y) || !dentro(x, y)) continue;
    const lado = !cheio(c, x - 1, y) ? -1 : !cheio(c, x + 1, y) ? 1 : 0, baixo = !cheio(c, x, y + 1);
    if ((!lado && !baixo) || R.next() > chance) continue;
    const n = R.range(...comp), k = 0.25 + 0.5 * R.next() - (lado > 0 ? 0.14 : 0);
    for (let q = 0; q < n; q++) for (let g = 0; g < 1.8 * (1 - q / n); g++) t.px(x + lado * q * (1 - cai) + sopro * q * q * 0.02 + g, y + q * cai, tom(r, clamp(k + 0.1 * (q / n), 0, 0.999)));
  }
}

// ------------------------------------------------------------ 1. o Leão do Laço Infinito, com uma juba que gira como um sol
function leao(i, golpes) {
  const CX = 77, CY = 86, t = new Tela(154, 172), a = (TAU * i) / QUADROS, dy = Math.round(1.3 * Math.sin(a)), Y = (y) => y + dy;
  const FOGO = rampa("#3a0a1c", "#74142a", "#b42c2c", "#e25a24", "#f89030", "#ffc24c", "#ffe88c", "#fffbe0"), PELO = rampa("#3c1414", "#6e2c1c", "#a85426", "#d88434", "#f4b450", "#ffdc88", "#fff4cc"), GELIDO = rampa("#0c3a5c", "#1e7ca8", "#58d0f0", "#c0f8ff", "#ffffff");
  // três voltas de mechas; o primeiro golpe abre a de fora, o segundo quase acaba com ela
  const buraco = (w) => { const q = (((w + 0.9) % TAU) + TAU) % TAU; return golpes > 0 && q < (golpes > 1 ? 2.9 : 1.15); };
  const mecha = (w, r0, r1, g, gira, o) => esculpe(t, membro([CX + r0 * Math.cos(w), Y(CY) + r0 * Math.sin(w), g], [CX + lerp(r0, r1, 0.55) * Math.cos(w + gira * 0.4), Y(CY) + lerp(r0, r1, 0.55) * Math.sin(w + gira * 0.4), g * 0.72], [CX + r1 * Math.cos(w + gira), Y(CY) + r1 * Math.sin(w + gira), 0.5]), FOGO, o);
  for (let k = 0; k < 16; k++) { const w = ((k + i / 4) / 16) * TAU; if (!buraco(w)) mecha(w, 42, 75 - 5 * (k % 2), 9.4, 0.42, { base: 0.06, forca: 0.6 }); }
  for (let k = 0; k < 13; k++) { const w = ((k - i / 8) / 13) * TAU + 0.2; if (golpes < 2 || !buraco(w + 0.7)) mecha(w, 34, 61, 8.6, -0.4, { base: 0.26, forca: 0.62 }); }
  for (let k = 0; k < 15; k++) mecha((k / 15) * TAU + 0.05 * Math.sin(a + k * 2.1), 28, 49 + 2 * Math.sin(a + k), 7, 0.26, { base: 0.42, forca: 0.6 });
  // orelhas, cabeça, testa e bochechas
  const fio = (x, y) => 0.09 * noise2(x / 2, y / 5, 401);
  for (const s of [1, -1]) { esculpe(t, elipse(CX + s * 28, Y(56), 11, 11), PELO, { base: s < 0 ? 0.2 : 0.08, textura: fio }); esculpe(t, elipse(CX + s * 27, Y(58), 6, 6.4), FOGO, { base: 0.04, forca: 0.3 }); }
  esculpe(t, elipse(CX, Y(86), 32, 35), PELO, { base: 0.18, textura: fio });
  for (const s of [1, -1]) esculpe(t, elipse(CX + s * 17, Y(101), 14, 12), PELO, { base: s < 0 ? 0.32 : 0.2, textura: fio });
  esculpe(t, membro([CX, Y(66), 7], [CX, Y(90), 8.4]), PELO, { base: 0.32, textura: fio });
  for (const s of [1, -1]) esculpe(t, membro([CX + s * 5, Y(76), 4.6], [CX + s * 25, Y(66 - (golpes > 1 ? -4 : 0)), 4.6]), PELO, { base: s < 0 ? 0.4 : 0.26 });
  // o focinho, o nariz e as presas
  const abre = golpes < 2 ? 2 + Math.round(1.4 * Math.sin(a)) : 0;
  esculpe(t, elipse(CX, Y(113 + abre), 13, 9), PELO, { base: 0.16 }); for (let v = 0; v < 5 + abre; v++) for (let u = -10; u <= 10; u++) if (Math.hypot(u / 10.6, (v - 2) / (5 + abre)) < 1) t.px(CX + u, Y(110) + v, tom(rampa("#2a0410", "#5c0c1c", "#c42c34"), clamp(v / (6 + abre), 0, 0.999)));
  for (const s of [1, -1]) esculpe(t, elipse(CX + s * 8, Y(104), 11, 8.4), rampa("#a85426", "#e0a050", "#ffe0a0", "#fff8e0"), { base: s < 0 ? 0.36 : 0.22 });
  poligono(t, [[CX - 9, Y(92)], [CX + 9, Y(92)], [CX + 5, Y(98)], [CX, Y(101)], [CX - 5, Y(98)]], (x, y) => tom(rampa("#2a0814", "#5c1826", "#a03c44"), clamp(0.8 - 0.05 * (x - CX + 9) - 0.05 * (y - Y(92)), 0, 0.999))); linha(t, [[CX, Y(101)], [CX, Y(106)]], PELO[0]);
  for (const [x, c] of [[-12, 8], [-7, 4], [6, 4], [11, 8]]) for (let v = 0; v < c; v++) for (let u = 0; u < 3 * (1 - v / c); u++) t.px(CX + x + u, Y(109) + v, hex("#fffbe8")); for (const s of [-1, 1]) for (const [u, v] of [[6, 103], [9, 106], [12, 102]]) t.px(CX + s * u, Y(v), PELO[1]);
  // os olhos, que são rodas de carregar
  for (const s of [-1, 1]) for (let v = -5; v <= 5; v++) for (let u = -8; u <= 8; u++) { if (Math.hypot(u / 8, v / 5) >= 1 || v < -3 - s * u * 0.36 + (golpes > 1 ? 3 : 0)) continue; const e = Math.hypot(u, v), g = (((Math.atan2(v, u) - s * a) / TAU) % 1 + 1) % 1; t.px(CX + s * 15 + u, Y(79) + v, i === 6 && golpes < 2 ? PELO[1] : e < 1.6 ? hex("#ffffff") : e < 3 ? hex("#062038") : e < 5.2 ? tom(GELIDO, g < 0.34 ? 0.96 : 0.46) : hex("#fff6dc")); }
  // o laço na testa, com a luz que nunca para de correr
  const laco = (q) => { const m = 1 + Math.sin(q) ** 2; return [CX + (17 * Math.cos(q)) / m, Y(59) + (17 * Math.sin(q) * Math.cos(q)) / m]; }, partido = golpes > 1;
  for (let q = 0; q < TAU; q += 0.02) { if (partido && q > 5.2 && q < 6) continue; const [x, y] = laco(q), k = (((q - a) / TAU) % 1 + 1) % 1; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) t.px(x + u, y + v, partido ? GELIDO[1] : tom(GELIDO, 0.3 + 0.69 * k ** 2)); }
  for (const s of [-1, 1]) for (const [y, d] of [[103, -4], [107, 1], [110, 6]]) linha(t, [[CX + s * 18, Y(y)], [CX + s * 40, Y(y + d) + Math.round(Math.sin(a + y))]], PELO[6]);
  contorno(t, hex("#1a0612")); iluminar(t, CX, Y(84), 76, FOGO[6], 0.2, { base: 0.04 }); aro(t, hex("#fff0b0"), 0.34, [[0, -1], [-1, 0]]);
  // brasas que saem girando e, depois dos golpes, fumaça onde a juba se abriu
  for (let k = 0; k < 16; k++) { const w = ((k + i / QUADROS) / 16) * TAU + k, r = 62 + 14 * (((k * 0.37 + i / 8) % 1)); const x = CX + r * Math.cos(w), y = Y(CY) + r * Math.sin(w); if (!cheio(t, Math.round(x), Math.round(y))) { t.px(x, y, FOGO[6]); if (k % 3 === 0) t.px(x + 1, y, FOGO[5]); } }
  if (golpes > 0) for (let k = 0; k < 12; k++) { const v = (k * 5 + i * 5) % 40, x = CX + 40 + (golpes > 1 ? 18 : 6) * Math.sin(k * 2.3) + 3 * Math.sin(v / 5 + k), y = Y(52) - v; for (let u = 0; u < 5 - v / 10; u++) if (!cheio(t, Math.round(x + u), Math.round(y))) t.px(x + u, y, rgba(hex("#b8a8c8"), 0.6 - v / 72)); }
  return t;
}

// ------------------------------------------------------------ 2. o Mamute Imutável, com cristais nas costas e um cadeado no peito
function mamute(i) {
  const t = new Tela(154, 158), a = (TAU * i) / QUADROS, o = (k) => Math.sin(a + k), dy = Math.round(o(0)), Y = (y) => y + dy;
  const PELO = rampa("#160c12", "#2a161a", "#452622", "#643a2c", "#885238", "#b0744e", "#d8a478"), MARFIM = rampa("#5c4838", "#98805c", "#d4bc8c", "#f4e6bc", "#fffdf0"), GELO = rampa("#0c2c54", "#1c5a94", "#3c94cc", "#7cd0f0", "#c4f4ff", "#ffffff"), OURO = rampa("#4a2c08", "#946418", "#dca830", "#ffe080", "#fffbdc"), FERRO = rampa("#14141c", "#34343e", "#5c5c68", "#9494a0", "#d0d0d8");
  const fio = (x, y) => 0.15 * noise2(x / 1.7, y / 10, 411) + 0.05 * noise2(x / 9, y / 9, 412), pelo = (f, k = {}) => esculpe(t, f, PELO, { base: 0.1, forca: 0.66, textura: fio, ...k });
  /** Fios compridos que caem de uma linha e balançam. */
  const franja = (x0, x1, y, comp, s, escuro = 0) => { for (let x = x0; x < x1; x += 1.4) { const n = comp * (0.55 + 0.6 * rand(x, s)), k = 0.24 + 0.36 * rand(x, s + 1) - escuro; for (let q = 0; q < n; q++) for (let g = 0; g < 2.2 * (1 - q / n); g++) t.px(x + g + 1.5 * Math.sin(a + x / 13) * (q / n) ** 2, y(x) + q, tom(PELO, clamp(k + 0.14 * (q / n), 0, 0.999))); } };
  // as patas de trás e a presa do outro lado
  for (const x of [84, 142]) { pelo(membro([x - 4, 104, 13], [x - 2, 148, 10]), { base: 0, forca: 0.4 }); for (let u = -9; u <= 9; u += 6) t.px(x - 2 + u, 156, MARFIM[1]); }
  esculpe(t, membro(...curva([[56, 88, 4.6], [54, 114, 4.6], [40, 126, 4], [26, 120, 2.6], [22, 106, 0.8]])), MARFIM, { base: 0, forca: 0.5 });
  // o corpo: a corcova, a barriga, a garupa
  pelo(elipse(102, Y(82), 47, 40)); pelo(elipse(82, Y(58), 32, 32), { base: 0.14 }); pelo(elipse(128, Y(92), 26, 32), { base: 0.06 });
  franja(66, 152, (x) => Y(104 + 8 * Math.sin((x - 60) / 30)), 30, 413, 0.06);
  for (const x of [66, 122]) { pelo(membro([x + 4, 100, 15], [x, 146, 11.4]), { base: 0.1 }); franja(x - 9, x + 12, () => 134, 14, 414 + x); for (const u of [-8, -3, 2, 7]) for (let v = 0; v < 4; v++) for (let g = 0; g < 4; g++) t.px(x + u + g - 1, 153 + v, MARFIM[v ? 2 : 3]); }
  franja(60, 110, (x) => Y(72 + 12 * Math.sin((x - 56) / 18)), 26, 415);
  // os cristais que crescem nas costas
  for (const [x, y, c, l, g] of [[104, 40, 30, 8, 0.2], [92, 32, 24, 7, -0.24], [118, 46, 26, 8, 0.44], [132, 58, 20, 7, 0.7], [80, 28, 14, 5, -0.5], [142, 72, 14, 5, 0.95]]) { const dx = Math.sin(g), dz = -Math.cos(g), P = (q, w) => [x + dx * c * q - dz * w, Y(y) + dz * c * q + dx * w]; poligono(t, [P(-0.3, -l), P(0.7, -l * 0.8), P(1, 0), P(0.7, l * 0.8), P(-0.3, l)], (X, Z) => { const w = (X - x) * -dz + (Z - Y(y)) * dx, q = (X - x) * dx + (Z - Y(y)) * dz; return tom(GELO, clamp((w < -l * 0.25 ? 0.82 : w < l * 0.3 ? 0.6 : 0.3) + 0.2 * (q / c) - 0.14 + (rand(x, y, i) < 0.1 ? 0.1 : 0), 0, 0.999)); }); }
  // a cabeça, o topete, a orelha
  pelo(elipse(52, Y(62), 26, 29), { base: 0.16 }); pelo(elipse(56, Y(37), 17, 15), { base: 0.2 }); for (const [x, d, c] of [[46, -14, 20], [68, 13, 22], [50, -8, 25], [64, 8, 25], [55, -3, 26], [60, 3, 24]]) pelo(membro([57, Y(23), 6], [lerp(57, x, 0.8), Y(28), 5], [x + d * 0.5 + o(x), Y(28 + c), 0.8]), { base: 0.26 }); pelo(elipse(74, Y(66) + Math.round(o(1)), 10, 15, -0.2), { base: 0.04 }); franja(66, 84, () => Y(74), 12, 417, 0.04);
  // a tromba, que enrola na ponta, e a presa da frente
  const tromba = curva([[34, Y(76), 12], [24, Y(100), 10], [20, 122, 8], [28, 138 + 2 * o(1), 6.6], [42, 136 + 3 * o(1), 5.4], [44, 126 + 3 * o(1.4), 4]]); esculpe(t, membro(...tromba), PELO, { base: 0.2, forca: 0.62, textura: (x, y) => 0.04 * noise2(x / 3, y / 3, 418) - (Math.floor(y / 5 + x / 14) % 2 ? 0.05 : 0) });
  esculpe(t, membro(...curva([[42, Y(86), 6], [36, Y(112), 6], [20, Y(126), 5.2], [7, Y(118), 3.8], [4, Y(98), 1]])), MARFIM, { base: 0.18, forca: 0.7, textura: (x, y) => 0.07 * noise2(x / 9, y / 2.4, 419) }); for (let u = 0; u < 5; u++) t.px(9 + u * 2, Y(124) + (u % 2) * 2, GELO[4]);
  // o olho, frio, embaixo do cenho
  for (let v = -3; v <= 3; v++) for (let u = -4; u <= 4; u++) if (Math.hypot(u / 4.4, v / 2.8) < 1) t.px(40 + u, Y(62) + v, i === 5 ? PELO[1] : Math.abs(u + 1) < 0.7 ? hex("#081830") : tom(GELO, clamp(0.7 - 0.06 * (u + v), 0, 0.999))); esculpe(t, membro([30, Y(58), 2.6], [47, Y(55), 3.4]), PELO, { base: 0.3 });
  // a corrente e o cadeado: nada aqui muda de valor
  const elo = curva([[74, Y(36), 1], [84, Y(62), 1], [78, Y(94), 1], [62, Y(104), 1]], 0.5); for (let k = 0; k < elo.length; k += 9) { const [x, y] = elo[k], em = (k / 9) % 2; for (let v = -4; v <= 4; v++) for (let u = -3; u <= 3; u++) { const d = Math.hypot(u / (em ? 1.7 : 3.2), v / 4.2); if (d < 1 && (em || d > 0.5)) t.px(x + u, y + v, FERRO[u + v < -1 ? 4 : u + v < 2 ? 3 : 1]); } }
  const [px, py] = [61, Y(104)]; for (let w = Math.PI; w <= TAU; w += 0.04) for (let r = 5; r < 8; r++) t.px(px + r * Math.cos(w), py + 5 + r * Math.sin(w), FERRO[r > 6 ? 3 : 4]); for (let v = 0; v < 15; v++) for (let u = -10; u <= 10; u++) { if (Math.abs(u) + Math.max(0, v - 10) > 11) continue; t.px(px + u, py + 5 + v, tom(OURO, clamp(0.76 - 0.03 * u - 0.03 * v + (v < 1 || u < -8 ? 0.2 : 0) - (v > 13 || u > 8 ? 0.3 : 0), 0, 0.999))); } for (let v = 0; v < 8; v++) for (let u = -2; u <= 2; u++) if (v < 4 ? Math.hypot(u, v - 2) < 2.4 : Math.abs(u) < 1.4) t.px(px + u, py + 8 + v, OURO[0]);
  contorno(t, hex("#0a0610")); aro(t, hex("#9cdcff"), 0.36, [[0, -1], [1, 0]]);
  // neve pousada nas costas e o bafo
  for (let x = 76; x < 150; x++) { let y = 0; while (y < 120 && !cheio(t, x, y)) y++; if (y < 100 && noise2(x / 5, 1, 420) > -0.2) for (let v = 0; v < 2 + 2 * rand(x, 421); v++) if (PELO.includes(t.ler(x, y + 1 + v)) || v < 1) t.px(x, y + v, v ? GELO[4] : GELO[5]); }
  for (let k = 0; k < 9; k++) { const v = (k * 4.3 + i * 3) % 26, x = 26 - v * 0.9, y = 84 + 4 * Math.sin(k * 2 + v / 6) + v * 0.2; for (let u = 0; u < 4 - v / 9; u++) if (x + u > 0 && !cheio(t, Math.round(x + u), Math.round(y))) t.px(x + u, y, rgba(GELO[4], 0.7 - v / 40)); }
  return t;
}

// ------------------------------------------------------------ 3. o Cisne Polimorfo, feito de cristal, com as formas que ele pode tomar
function cisne(i) {
  const t = new Tela(154, 166), a = (TAU * i) / QUADROS, o = (k) => Math.sin(a + k), dy = Math.round(1.4 * o(0)), Y = (y) => y + dy;
  const CRISTAL = rampa("#18205c", "#2c4498", "#4a78cc", "#7cb0ec", "#b4dcfc", "#e4f6ff", "#ffffff"), ROSA = rampa("#4a1a5c", "#8a3a94", "#cc70c4", "#f4acdc", "#ffe0f4", "#ffffff"), OURO = rampa("#6a3410", "#b86a1c", "#f4ac3c", "#ffe090", "#fffbe0");
  const faceta = (e = 7) => (x, y) => 0.34 * (rand(Math.floor((x * 0.86 + y * 0.5) / e), Math.floor((y * 0.86 - x * 0.5) / (e * 1.3)), 431) - 0.5);
  /** Uma pena: uma lasca comprida, clara de um lado e escura do outro. */
  const pena = (x, y, w, c, l, r, k = 0) => { const dx = Math.cos(w), dz = Math.sin(w), P = (q, m) => [x + dx * c * q - dz * m, y + dz * c * q + dx * m]; poligono(t, [P(0, -l * 0.5), P(0.62, -l), P(1, 0), P(0.74, l), P(0, l * 0.5)], (X, Z) => { const m = (X - x) * -dz + (Z - y) * dx, q = ((X - x) * dx + (Z - y) * dz) / c; return tom(r, clamp((m < 0 ? 0.66 : 0.4) + 0.26 * q - k + (Math.abs(m) < 0.8 ? 0.2 : 0) + (((q * 5 + 9) % 1) < 0.12 ? 0.14 : 0), 0, 0.999)); }); };
  // a asa de trás, aberta em leque, e a da frente por cima
  const bate = 0.06 * o(0.6);
  for (let k = 0; k < 9; k++) pena(56, Y(108), -2.62 + k * 0.17 + bate, 74 + 22 * Math.sin((k / 8) * Math.PI) - k * 2, 7.4, ROSA, 0.2);
  // o rabo e o corpo
  for (let k = 0; k < 5; k++) pena(26, Y(122), -2.9 + k * 0.2 + 0.03 * o(1), 24 + 3 * k, 5, CRISTAL, 0.1);
  esculpe(t, elipse(66, Y(124), 45, 26, -0.08), CRISTAL, { base: 0.26, forca: 0.62, textura: faceta(8) });
  for (let k = 0; k < 10; k++) pena(62, Y(116), -2.86 + k * 0.19 - bate, 66 + 30 * Math.sin((k / 9) * Math.PI * 0.9) - k * 3, 7.6, CRISTAL, k * 0.012); for (let k = 0; k < 7; k++) pena(66, Y(118), -2.9 + k * 0.24 - bate, 34 + 12 * Math.sin((k / 6) * Math.PI), 6, k % 2 ? CRISTAL : ROSA, 0.14);
  esculpe(t, elipse(64, Y(119), 17, 11, -0.3), CRISTAL, { base: 0.26, textura: faceta(6) });
  // o pescoço em S, a cabeça e o bico
  const g = 1.6 * o(1.2), pescoco = curva([[100, Y(118), 13], [120, Y(98), 10.4], [118, Y(74), 8], [106 + g, Y(56), 7], [104 + g, Y(38), 6.6], [114 + g, Y(26), 6.8]]); esculpe(t, membro(...pescoco), CRISTAL, { base: 0.32, forca: 0.62, textura: faceta(6) });
  esculpe(t, elipse(118 + g, Y(27), 11.4, 9, 0.24), CRISTAL, { base: 0.4, textura: faceta(5) }); poligono(t, [[124 + g, Y(22)], [146 + g, Y(36)], [143 + g, Y(39)], [122 + g, Y(35)]], (x, y) => tom(OURO, clamp(0.9 - 0.045 * (y - Y(22)), 0, 0.999))); linha(t, [[126 + g, Y(32)], [143 + g, Y(37)]], OURO[0]); poligono(t, [[116 + g, Y(24)], [129 + g, Y(24)], [126 + g, Y(33)]], hex("#1c1848"));
  for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (Math.hypot(u, v) < 2.5) t.px(121 + g + u, Y(26) + v, i === 4 ? hex("#1c1848") : u + v < -1 ? hex("#ffffff") : hex("#ff7ad0"));
  for (const [x, c, l] of [[-9, 11, -0.5], [-3, 15, -0.12], [4, 11, 0.26]]) pena(116 + g + x, Y(20), -Math.PI / 2 + l, c, 3, OURO); // a coroa
  contorno(t, hex("#0c0c34")); aro(t, hex("#ffd0f4"), 0.4, [[1, 0], [0, -1]]);
  // as formas que ele pode tomar rodam em volta: um círculo, um quadrado e um triângulo de vidro
  for (let k = 0; k < 3; k++) { const w = a / 3 + (k * TAU) / 3, muda = k, x = 80 + 62 * Math.cos(w), y = Y(92) + 17 * Math.sin(w), r = 7, cor = [ROSA, OURO, CRISTAL][muda], frente = Math.sin(w) > -0.2; for (let v = -r - 1; v <= r + 1; v++) for (let u = -r - 1; u <= r + 1; u++) { const d = muda === 0 ? Math.hypot(u, v) / r : muda === 1 ? Math.max(Math.abs(u), Math.abs(v)) / (r - 1) : Math.max(v / (r * 0.62), (Math.abs(u) * 1.6 - v) / r); if (d > 1 || (!frente && cheio(t, Math.round(x + u), Math.round(y + v)))) continue; t.px(x + u, y + v, tom(cor, clamp(d > 0.74 ? 0.94 : 0.56 - 0.05 * (u + v), 0, 0.999))); } }
  for (const [x, y, f] of [[22, 40, 0], [58, 18, 2], [96, 96, 4], [40, 132, 6], [118, 60, 3], [80, 34, 5]]) { const k = (i + f) % 8; if (k < 3) for (let r = 0; r <= [2, 4, 2][k]; r++) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.px(x + u * r, Y(y) + v * r, hex(r < 2 ? "#ffffff" : "#d8f0ff")); } // brilhos
  return t;
}

// ------------------------------------------------------------ 4. o Yeti 404, que ninguém encontra, com a placa que avisa
const ZEROS = { 4: ["#...#", "#...#", "#...#", "#####", "....#", "....#", "....#"], 0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."] };
function yeti(i) {
  const t = new Tela(154, 178), a = (TAU * i) / QUADROS, o = (k) => Math.sin(a + k), dy = Math.round(1.4 * o(0)), Y = (y) => y + dy;
  const PELO = rampa("#26345e", "#465a8c", "#7086b4", "#9cb4d6", "#c8dcf0", "#eaf4fc", "#ffffff"), PELE = rampa("#0e1a3c", "#1c3264", "#305490", "#4c80b8", "#80b4dc"), CHIFRE = rampa("#2a1e22", "#5a443c", "#98785c", "#d4b48c", "#f8e8c8"), TABUA = rampa("#2a140c", "#54301a", "#865428", "#b47c40", "#dcac68", "#f8dca0");
  const fio = (x, y) => 0.14 * noise2(x / 2, y / 7, 441), pelo = (f, k = {}) => esculpe(t, f, PELO, { base: 0.16, forca: 0.7, textura: fio, ...k }), pele = (f, k = {}) => esculpe(t, f, PELE, { base: 0.16, forca: 0.7, ...k });
  // os pés e as pernas curtas
  for (const s of [-1, 1]) { pele(elipse(77 + s * 30, 170, 21, 8.4)); for (const u of [-15, -5, 5, 15]) esculpe(t, elipse(77 + s * 30 + u, 172, 5.4, 5), PELE, { base: 0.26 }); pelo(membro([77 + s * 26, 138, 20], [77 + s * 29, 160, 16]), { base: s < 0 ? 0.14 : 0.04 }); }
  // o corpo e os ombros
  pelo(elipse(77, Y(108), 53, 48)); pelo(elipse(77, Y(78), 58, 30), { base: 0.18 });
  // os chifres e a cabeça, enterrada nos ombros
  for (const s of [-1, 1]) esculpe(t, membro(...curva([[77 + s * 22, Y(34), 7], [77 + s * 40, Y(26), 6], [77 + s * 47, Y(10), 4], [77 + s * 40, Y(1), 1]])), CHIFRE, { base: s < 0 ? 0.2 : 0.08, textura: (x, y) => (Math.floor(x / 3 + y / 4) % 2 ? 0.08 : -0.06) });
  pelo(elipse(77, Y(52), 35, 32), { base: 0.24 }); for (let k = -4; k <= 4; k++) pelo(membro([77 + k * 5, Y(26), 5], [77 + k * 7 + 2 * o(k), Y(14 + Math.abs(k) * 2.4), 0.8]), { base: 0.34 });
  // a cara azul: cenho, olhos acesos, nariz e as presas para cima
  pele(elipse(77, Y(57), 25, 20), { base: 0.2 }); pele(elipse(77, Y(68), 20, 10), { base: 0.28 }); const pisca = i === 6;
  for (const s of [-1, 1]) { for (let v = -5; v <= 5; v++) for (let u = -6; u <= 6; u++) if (Math.hypot(u / 6, v / 5) < 1) t.px(77 + s * 11 + u, Y(54) + v, pisca ? PELE[0] : Math.hypot(u + 1.4, v - 0.4) < 2 ? hex("#1a1408") : tom(rampa("#c87818", "#f8c43c", "#fff0a0", "#fffff0"), clamp(0.9 - 0.08 * Math.hypot(u, v), 0, 0.999))); pele(membro([77 + s * 3, Y(50), 3.6], [77 + s * 21, Y(45), 4.4]), { base: 0.34 }); }
  pele(elipse(77, Y(61), 6, 4), { base: 0.4 }); for (const s of [-1, 1]) t.px(77 + s * 2, Y(62), PELE[0]); for (let u = -15; u <= 15; u++) { t.px(77 + u, Y(70) - Math.round((u / 9) ** 2 * 0.8), PELE[0]); t.px(77 + u, Y(71) - Math.round((u / 9) ** 2 * 0.8), PELE[0]); } for (const s of [-1, 1]) for (let v = 0; v < 9; v++) for (let u = 0; u < 4 * (1 - v / 9); u++) t.px(77 + s * 10 + u - 1, Y(70) - v, CHIFRE[v > 5 ? 4 : 3]);
  for (let k = -5; k <= 5; k++) pelo(membro([77 + k * 5, Y(76 - Math.abs(k)), 4.4], [77 + k * 5.6 + o(k * 0.7), Y(92 - 1.6 * Math.abs(k)), 0.8]), { base: 0.3 }); // a barba
  // os braços, que descem até a placa
  for (const s of [-1, 1]) { pelo(membro([77 + s * 50, Y(82), 20], [77 + s * 58, Y(108), 17], [77 + s * 49, Y(128), 14]), { base: s < 0 ? 0.2 : 0.06 }); }
  felpa(t, PELO, { semente: 442, chance: 0.4, comp: [3, 8], sopro: 1.4 * o(0.5), dentro: (x, y) => y > 70 && y < 164 && PELO.includes(t.ler(x, y)) });
  // a placa: 404, com um dos números dando defeito
  const [X0, Y0, L, A] = [25, Y(114), 104, 36]; for (let v = 0; v < A; v++) for (let u = 0; u < L; u++) { const q = Math.floor(v / 12), dente = (u < 3 && (v * 7 + q) % 5 < 2) || (u > L - 4 && (v * 5 + q) % 7 < 3); if (dente) continue; t.px(X0 + u, Y0 + v, tom(TABUA, clamp(0.62 + 0.05 * (q % 2) + 0.12 * noise2(u / 12, v / 1.6, 443) - (v % 12 === 11 ? 0.3 : v % 12 === 0 ? 0.14 : 0) - (v > A - 2 ? 0.2 : 0), 0, 0.999))); }
  [4, 0, 4].forEach((n, k) => ZEROS[n].forEach((l, v) => [...l].forEach((c, u) => { if (c !== "#") return; const falha = k === 1 && (i === 2 || i === 3), d = falha ? (v % 2 ? 3 : -2) : 0; for (let g = 0; g < 4; g++) for (let h = 0; h < 3; h++) t.px(X0 + 22 + k * 21 + u * 3 + h + d, Y0 + 4 + v * 4 + g, falha ? hex(v % 2 ? "#4ee8ec" : "#ff6cc0") : hex(g > 2 || h > 1 ? "#7c1420" : "#b82834")); })));
  for (const s of [-1, 1]) { pele(elipse(77 + s * 48, Y(133), 11, 12), { base: 0.24 }); for (let k = 0; k < 4; k++) { pele(membro([77 + s * (50 - k), Y(125 + k * 5), 3.6], [77 + s * (37 - k * 0.6), Y(126 + k * 5), 3]), { base: 0.34 }); t.px(77 + s * 35, Y(126 + k * 5), CHIFRE[4]); t.px(77 + s * 34, Y(126 + k * 5), CHIFRE[3]); } }
  contorno(t, hex("#0a1028")); aro(t, hex("#ffe4b0"), 0.3, [[1, 0]]); aro(t, hex("#ffffff"), 0.4, [[0, -1]]);
  // de vez em quando um pedaço dele não é encontrado
  if (i > 1 && i < 5) { const c = t.copia(); for (const [y0, h, d] of [[Y(20), 7, 5], [Y(88), 9, -6], [150, 6, 4]]) for (let y = y0; y < y0 + h; y++) for (let x = 0; x < t.w; x++) { const cor = x - d >= 0 && x - d < t.w ? c.ler(x - d, y) : 0; t.px(x, y, cor && (y - y0) % 3 === 1 ? mix(cor, hex("#4ee8ec"), 0.4) : cor); } for (let v = 0; v < 14; v++) for (let u = 0; u < 16; u++) if (((u >> 2) + (v >> 2)) % 2 === 0) t.px(112 + u, Y(66) + v, 0); }
  return t;
}

// ------------------------------------------------------------ 5. o Cérbero do Merge: três cabeças, três versões da mesma linha
const MARCAS = ["<<<", "===", ">>>"], TRACOS = { "<": ["..#", ".#.", "#..", ".#.", "..#"], "=": ["...", "###", "...", "###", "..."], ">": ["#..", ".#.", "..#", ".#.", "#.."] };
function cerbero(i, golpes) {
  const t = new Tela(154, 164), a = (TAU * i) / QUADROS, o = (k) => Math.sin(a + k);
  const PELO = rampa("#070a1a", "#0e142c", "#192244", "#28345e", "#3e4e7c", "#6074a2", "#90a8cc"), DENTE = rampa("#8a90ac", "#d8dcec", "#ffffff"), LUZES = [rampa("#0a4a5c", "#18a8c0", "#6cf0f4", "#f0ffff"), rampa("#5c1050", "#c838a4", "#ff8cdc", "#fff0fc"), rampa("#6a3408", "#d88418", "#ffd058", "#fffbe0")], GELO = rampa("#1c5a94", "#4ca4d8", "#a4e4fc", "#ffffff");
  const fio = (x, y) => 0.12 * noise2(x / 2, y / 6, 451), pelo = (f, k = {}) => esculpe(t, f, PELO, { base: 0.1, forca: 0.7, textura: fio, ...k });
  // o rabo, a garupa e as patas
  pelo(membro(...curva([[24, 112, 7], [10, 96, 6.4], [8, 78 + 3 * o(0), 5], [18, 66 + 3 * o(0), 1]])), { base: 0.02 });
  for (const s of [-1, 1]) { pelo(elipse(77 + s * 42, 128, 22, 24), { base: 0.02, forca: 0.56 }); pelo(membro([77 + s * 46, 140, 11], [77 + s * 50, 156, 8]), { base: 0 }); pelo(elipse(77 + s * 52, 158, 13, 6), { base: 0.06 }); }
  pelo(elipse(77, 114, 44, 34)); for (const s of [-1, 1]) { pelo(membro([77 + s * 24, 112, 16], [77 + s * 25, 136, 11], [77 + s * 24, 154, 9.4]), { base: s < 0 ? 0.16 : 0.06 }); pelo(elipse(77 + s * 25, 157, 14.4, 7), { base: 0.2 }); for (const u of [-9, -3, 3, 9]) for (let v = 0; v < 4; v++) for (let g = 0; g < 2; g++) t.px(77 + s * 25 + u + g, 159 + v, DENTE[v < 2 ? 1 : 0]); }
  for (let k = -4; k <= 4; k++) pelo(membro([77 + k * 6, 104, 6], [77 + k * 5 + o(k), 132 - 2 * Math.abs(k), 1]), { base: 0.18 }); // o peito
  /** Uma cabeça: vira para um lado, ou olha de frente com virada 0. A que já foi resolvida dorme. */
  const cabeca = (cx, cy, virada, n, fase) => {
    const dorme = golpes > [1, 9, 0][n] || (n === 1 && golpes > 2), y = cy + (dorme ? 13 : Math.round(1.8 * o(fase))), L = LUZES[n], x = cx, m = virada * 13;
    pelo(membro([77 + (cx - 77) * 0.42, 108, 17], [lerp(77, cx, 0.8), (108 + y) / 2, 14], [x, y + 6, 13]), { base: 0.08 });
    // a coleira, com a marca do conflito
    { const kx = lerp(77, cx, 0.82), ky = lerp(108, y, 0.56); esculpe(t, membro([kx - 15, ky + 3 - virada * 3, 4], [kx, ky + 6, 4.4], [kx + 15, ky + 3 + virada * 3, 4]), L, { base: dorme ? 0 : 0.24, forca: 0.5 }); for (let v = 0; v < 11; v++) for (let u = -11; u <= 11; u++) if (Math.abs(u) + Math.max(0, v - 7) < 12) t.px(kx + u, ky + 6 + v, v < 1 || v > 9 || Math.abs(u) > 10 ? L[2] : hex("#0c0a1c")); [...MARCAS[n]].forEach((c, q) => TRACOS[c].forEach((l, v) => [...l].forEach((p, u) => p === "#" && t.px(kx - 7 + q * 5 + u, ky + 9 + v, dorme ? L[1] : L[2])))); }
    for (const s of [-1, 1]) { const ox = x + s * 14 - virada * 3; poligono(t, [[ox - s * 8, y - 6], [ox + s * (dorme ? 14 : 4), y - (dorme ? 8 : 27)], [ox + s * 7, y + 2]], (X, Z) => tom(PELO, clamp((s < 0 ? 0.5 : 0.3) + fio(X, Z), 0, 0.999))); if (!dorme) poligono(t, [[ox - s * 3, y - 8], [ox + s * 4, y - 20], [ox + s * 5, y - 3]], PELO[1]); }
    pelo(elipse(x, y, 18, 16), { base: 0.18 }); for (const s of [-1, 1]) pelo(elipse(x + s * 11 - virada * 3, y + 7, 9, 8), { base: s < 0 ? 0.2 : 0.1 });
    // o focinho, a boca e os dentes
    const abre = dorme ? 0 : 3 + Math.round(1.6 * o(fase + 1)); if (!dorme) { pelo(elipse(x + m * 0.9, y + 15 + abre, 9.4, 5.6), { base: 0.1 }); for (let v = 0; v < 6 + abre; v++) for (let u = -8; u <= 8; u++) if (Math.hypot(u / 8.4, (v - 3) / (4 + abre)) < 1) t.px(x + m * 0.9 + u, y + 10 + v, v < 3 ? hex("#3a0818") : mix(hex("#7c1430"), L[2], 0.16 * (v > 5 ? 1 : 0))); for (const u of [-6, 5]) for (let v = 0; v < 4; v++) t.px(x + m * 0.9 + u, y + 15 + abre - v, DENTE[1]); }
    pelo(elipse(x + m * 0.8, y + 8, 11, 7.6), { base: 0.28 }); esculpe(t, elipse(x + m, y + 4, 4.6, 3.2), rampa("#05060e", "#1c2038", "#7480a0"), { base: 0.1 }); if (!dorme) for (const [u, c] of [[-8, 6], [-4, 3], [3, 3], [7, 6]]) for (let v = 0; v < c; v++) for (let g = 0; g < 2.4 * (1 - v / c); g++) t.px(x + m * 0.8 + u + g, y + 13 + v, DENTE[2]);
    // os olhos, da cor da versão que ela defende
    for (const s of [-1, 1]) for (let v = -3; v <= 3; v++) for (let u = -5; u <= 5; u++) { const X = x + s * 8 + virada * 4 + u, Z = y - 3 + v; if (dorme) { if (v === 1 && Math.abs(u) < 4) t.px(X, Z, PELO[0]); continue; } if (Math.hypot(u / 5, v / 3) < 1 && v > -2 + s * u * -0.5 - 1.2) t.px(X, Z, Math.abs(u - virada) < 1 ? hex("#0a0614") : tom(L, clamp(0.98 - 0.1 * Math.abs(u), 0, 0.999))); }
    if (dorme) for (const [q, d] of [[0, 0], [1, 9]]) { const v = (i * 2 + d) % 18, X = x + 12 + v * 0.5, Z = y - 16 - v; for (const [u, w] of [[0, 0], [1, 0], [2, 0], [2, 1], [1, 2], [0, 3], [1, 3], [2, 3]]) t.px(X + u + q, Z + w, rgba(L[2], 1 - v / 20)); }
    else iluminar(t, x + virada * 4, y - 2, 20, L[1], 0.3, { base: 0.06 });
  };
  cabeca(32, 60, -1, 0, 0.8); cabeca(122, 60, 1, 2, 2.4); cabeca(77, 42, 0, 1, 0);
  for (let k = 0; k < 5; k++) { const x = 56 + k * 10.6, c = 5 + 6 * rand(k, 452); for (let v = 0; v < c; v++) for (let u = 0; u < 3 * (1 - v / c); u++) t.px(x + u, 129 + v + Math.round(3 * Math.sin(k)), GELO[u < 1 ? 3 : 1]); } // gelo no pelo
  contorno(t, hex("#04060f")); aro(t, hex("#8cd4ff"), 0.4, [[0, -1], [1, 0]]);
  return new Tela(154, 156).colar(t, 0, -8);
}

salvarChefes({ leao: [3, leao], mamute: [1, mamute], cisne: [1, cisne], yeti: [1, yeti], cerbero: [3, cerbero] }, process.argv[2]);
