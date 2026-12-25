// Desenha os três chefes, cada um com oito quadros lado a lado.
//   node arte/chefes.mjs            grava em src/main/resources/chefes
//   node arte/chefes.mjs previa.png grava também uma prévia ampliada
//
// O tamanho e o lugar de cada um na tela ficam em Chefe.java. Eles olham para a frente e são iluminados pela esquerda.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TAU, Tela, clamp, degrau, hex, iluminar, lerp, mix, noise, noise2, poligono, rampa, rand, rgba, smooth, tom } from "./pincel.mjs";

const PASTA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/chefes"), QUADROS = 8;

// ------------------------------------------------------------ formas com volume
// Uma forma diz, para cada ponto de dentro, para onde a superfície aponta; esculpe() pinta conforme a luz que bate.
const elipse = (cx, cy, rx, ry, ang = 0) => {
  const c = Math.cos(ang), s = Math.sin(ang), m = Math.max(rx, ry) + 1;
  return { caixa: [cx - m, cy - m, cx + m, cy + m], em: (x, y) => {
    const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry, d = u * u + v * v;
    return d < 1 ? [u * c - v * s, u * s + v * c, Math.sqrt(1 - d)] : null;
  } };
};
/** Um membro que muda de grossura, passando por [x, y, raio]... */
const membro = (...pontos) => {
  const xs = pontos.flatMap(([x, , r]) => [x - r, x + r]), ys = pontos.flatMap(([, y, r]) => [y - r, y + r]);
  return { caixa: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], em: (x, y) => {
    let perto = 1, n = null;
    for (let i = 0; i + 1 < pontos.length; i++) {
      const [x0, y0, r0] = pontos[i], [x1, y1, r1] = pontos[i + 1], dx = x1 - x0, dy = y1 - y0;
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)), r = lerp(r0, r1, k);
      const u = (x - x0 - k * dx) / r, v = (y - y0 - k * dy) / r, d = u * u + v * v;
      if (d < perto) ((perto = d), (n = [u, v, Math.sqrt(1 - d)]));
    }
    return n;
  } };
};
const LUZ = [-0.45, -0.68, 0.58];
function esculpe(t, { caixa: [x0, y0, x1, y1], em }, r, { base = 0.14, forca = 0.72, luz = LUZ, textura = () => 0 } = {}) {
  for (let y = Math.floor(y0); y <= y1; y++)
    for (let x = Math.floor(x0); x <= x1; x++) {
      const n = em(x + 0.5, y + 0.5);
      if (!n) continue;
      const l = Math.max(0, n[0] * luz[0] + n[1] * luz[1] + n[2] * luz[2]), beira = !em(x + 0.5, y + 1.5) || !em(x + 1.5, y + 0.5);
      t.px(x, y, tom(r, base + forca * l + textura(x, y, n) - (beira ? 0.12 : 0)));
    }
}
const cheio = (t, x, y) => x >= 0 && y >= 0 && x < t.w && y < t.h && t.ler(x, y) >>> 24 > 127;
/** Luz que vem de trás e acende a beira de cima. */
function aro(t, cor, forca, lados = [[0, -1], [-1, 0]]) {
  const c = new Tela(t.w, t.h).colar(t);
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (cheio(c, x, y) && lados.some(([a, b]) => !cheio(c, x + a, y + b))) t.px(x, y, mix(c.ler(x, y), cor, forca));
}
function contorno(t, cor) {
  const c = new Tela(t.w, t.h).colar(t);
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (!cheio(c, x, y) && (cheio(c, x + 1, y) || cheio(c, x - 1, y) || cheio(c, x, y + 1) || cheio(c, x, y - 1))) t.px(x, y, cor);
}
const linha = (t, pontos, cor) => pontos.slice(1).forEach(([x1, y1], i) => {
  const [x0, y0] = pontos[i], n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
  for (let k = 0; k <= n; k++) t.px(Math.round(lerp(x0, x1, k / n)), Math.round(lerp(y0, y1, k / n)), cor);
});

// ------------------------------------------------------------ 1. a Gárgula Nula
function gargula(i) {
  const L = 148, A = 134, CX = 74, t = new Tela(L, A), f = Math.sin((TAU * i) / QUADROS), sobe = Math.round(-1.6 * Math.cos((TAU * i) / QUADROS));
  const PEDRA = rampa("#120e1c", "#1f1a2c", "#2f283f", "#423a54", "#595069", "#746a80", "#938999", "#b6adb4", "#d9d2d0");
  const COURO = rampa("#140b1e", "#24132f", "#361d43", "#4a2a57", "#61386b", "#7c4c80", "#9a6797");
  const NULO = rampa("#5b2f9e", "#8a55d6", "#b98cff", "#e2ccff", "#ffffff");
  const lasca = (x, y) => 0.09 * noise2(x / 2.4, y / 2.4, 3) - (rand(x, y, 5) < 0.035 ? 0.16 : 0);
  const pedra = (forma, o = {}) => esculpe(t, forma, PEDRA, { textura: lasca, ...o });
  const Y = (y) => y + sobe;

  // asas: braço, três dedos e o couro esticado entre eles
  for (const s of [1, -1]) {
    const P = (x, y) => [CX + s * x, Y(y)];
    const ombro = P(12, 50), punho = P(33, 20 - 9 * f), raiz = P(11, 84), pontas = [P(66, 8 - 7 * f), P(72, 42 - 15 * f), P(60, 72 - 12 * f), P(36, 90 - 6 * f), raiz];
    const beira = [];
    for (let k = 0; k + 1 < pontas.length; k++) {
      const [ax, ay] = pontas[k], [bx, by] = pontas[k + 1], mx = lerp((ax + bx) / 2, punho[0], 0.34), my = lerp((ay + by) / 2, punho[1], 0.34);
      for (let q = 0; q < 1; q += 0.1) beira.push([(1 - q) ** 2 * ax + 2 * q * (1 - q) * mx + q * q * bx, (1 - q) ** 2 * ay + 2 * q * (1 - q) * my + q * q * by]);
    }
    const ang = (x, y) => Math.atan2(y - punho[1], s * (x - punho[0])), dedos = pontas.map(([x, y]) => ang(x, y));
    poligono(t, [ombro, punho, ...beira, raiz], (x, y) => {
      const a = ang(x, y);
      let k = 0;
      while (k + 2 < dedos.length && a > dedos[k + 1]) k++;
      const q = clamp((a - dedos[k]) / (dedos[k + 1] - dedos[k])), d = Math.hypot(x - punho[0], y - punho[1]);
      return tom(COURO, 0.24 + 0.3 * Math.sin(Math.PI * q) ** 0.8 * (s < 0 ? 1.1 : 0.85) + 0.2 * smooth(10, 60, d) - 0.16 * (q > 0.8) + 0.12 * noise2(x / 5, y / 5, 7) - (Math.abs(noise(q * 9 + d / 30, 8)) < 0.05 ? 0.12 : 0));
    });
    for (const p of pontas.slice(0, 4)) pedra(membro([...punho, 2.6], [...p, 1]), { base: 0.2 });
    pedra(membro([...ombro, 6], [...punho, 3.6]));
    pedra(membro([...punho, 2.8], [punho[0] + s * 1, punho[1] - 6, 1.6], [punho[0] - s * 3, punho[1] - 11, 0.7]), { base: 0.36 });
  }
  // rabo com ponta de lança
  const rabo = [[CX + 6, Y(98), 5.4], [CX + 22, Y(114), 4.4], [CX + 40, Y(112 + 2 * f), 3.2], [CX + 48, Y(98 + 3 * f), 2]];
  pedra(membro(...rabo), { base: 0.06 });
  poligono(t, [[CX + 47, Y(86 + 3 * f)], [CX + 55, Y(99 + 3 * f)], [CX + 48, Y(97 + 3 * f)], [CX + 42, Y(100 + 3 * f)]], (x, y) => tom(PEDRA, x < CX + 48 ? 0.62 : 0.36));
  // pernas dobradas e pés com garras
  for (const s of [1, -1]) {
    pedra(membro([CX + s * 9, Y(92), 10], [CX + s * 22, Y(103), 8.4]), { base: s < 0 ? 0.16 : 0.08 });
    pedra(membro([CX + s * 22, Y(103), 7], [CX + s * 15, Y(118), 4.6]), { base: s < 0 ? 0.14 : 0.06 });
    pedra(elipse(CX + s * 17, Y(121), 8.4, 4.4), { base: 0.14 });
    for (const u of [-6, 0, 6]) poligono(t, [[CX + s * 17 + u - 1.6, Y(121)], [CX + s * 17 + u + 1.8, Y(121)], [CX + s * 17 + u - 0.6, Y(129)]], tom(PEDRA, u < 6 ? 0.92 : 0.7));
  }
  // tronco: peito largo, barriga em gomos
  pedra(elipse(CX, Y(82), 14, 17), { base: 0.08 });
  for (const v of [78, 85, 92]) linha(t, [[CX - 9, Y(v)], [CX, Y(v + 2)], [CX + 9, Y(v)]], PEDRA[1]);
  pedra(elipse(CX, Y(60), 22, 19), { base: 0.1 });
  for (const s of [-1, 1]) pedra(elipse(CX + s * 10, Y(56), 11.5, 10), { base: 0.16 });
  // braços: um abre a mão para o cavaleiro parar, o outro fecha o punho
  pedra(elipse(CX + 23, Y(52), 9.6, 9), { base: 0.08 });
  pedra(membro([CX + 25, Y(55), 7.4], [CX + 34, Y(70), 6], [CX + 27, Y(82), 5]), { base: 0.08 });
  pedra(elipse(CX + 25, Y(85), 6.6, 6), { base: 0.12 });
  for (const u of [-4, 0, 4]) linha(t, [[CX + 25 + u, Y(84)], [CX + 25 + u, Y(88)]], PEDRA[1]);
  pedra(elipse(CX - 23, Y(52), 9.6, 9), { base: 0.2 });
  pedra(membro([CX - 25, Y(54), 7.4], [CX - 38, Y(66), 6], [CX - 47, Y(55 + f), 4.8]), { base: 0.18 });
  const [mx, my] = [CX - 50, Y(50 + f)];
  for (const [u, v] of [[-9, 2], [-8, -7], [-2, -12], [5, -11]]) {
    pedra(membro([mx, my, 3], [mx + u * 0.75, my + v * 0.75, 2.2]), { base: 0.24 });
    pedra(membro([mx + u * 0.75, my + v * 0.75, 1.8], [mx + u * 1.35, my + v * 1.35 + 1, 0.7]), { base: 0.5 });
  }
  pedra(elipse(mx, my, 5.6, 5.4), { base: 0.22 });
  // cabeça: orelhas, chifres, testa pesada e queixo
  for (const s of [1, -1]) {
    poligono(t, [[CX + s * 9, Y(32)], [CX + s * 27, Y(22 - 2 * f)], [CX + s * 13, Y(41)]], (x, y) => tom(PEDRA, (s < 0 ? 0.56 : 0.34) - (Math.hypot(x - CX - s * 15, y - Y(32)) < 4.5 ? 0.26 : 0)));
    pedra(membro([CX + s * 7, Y(25), 4.4], [CX + s * 15, Y(17), 3.4], [CX + s * 17, Y(8), 2.2], [CX + s * 13, Y(1), 0.8]), { base: 0.26, textura: (x, y) => (Math.round(Math.hypot(x - CX, y - Y(24))) % 4 === 0 ? -0.2 : 0) });
  }
  pedra(elipse(CX, Y(34), 13.4, 12.6), { base: 0.14 });
  pedra(elipse(CX, Y(43), 10.4, 7.4), { base: 0.1 });
  pedra(elipse(CX - 0.5, Y(38.5), 4.6, 4), { base: 0.24 });
  for (const s of [-1, 1]) t.px(CX - 0.5 + s * 2, Y(40), PEDRA[0]);
  linha(t, [[CX - 9, Y(43)], [CX - 6, Y(45)], [CX + 5, Y(45)], [CX + 8, Y(43)]], PEDRA[0]);
  for (const u of [-6, -2, 1, 5]) for (let v = 0; v < (Math.abs(u) > 4 ? 4 : 2); v++) t.px(CX + u, Y(46 + v), hex("#efe6d6")), v < 2 && t.px(CX + u + 1, Y(46 + v), hex("#c9bdb0"));
  for (const s of [-1, 1]) pedra(membro([CX + s * 2, Y(32), 2.6], [CX + s * 11, Y(27), 2.8]), { base: 0.26 });
  const pisca = i === 6;
  for (const s of [-1, 1]) for (let u = 0; u < 6; u++) for (let v = 0; v < (pisca ? 1 : 3 - (u < 2 ? 1 : 0)); v++) t.px(CX + s * (3 + u) - (s < 0 ? 0 : 0), Y(35 - (u >> 1) + v), pisca ? NULO[0] : v === 1 && u > 1 && u < 5 ? NULO[4] : NULO[2]);
  // o vazio no peito, que acende as rachaduras
  const VX = CX, VY = Y(61), pulsa = 0.5 + 0.5 * Math.sin((TAU * i) / QUADROS + 1);
  iluminar(t, VX, VY, 25, NULO[1], 0.6 + 0.2 * pulsa, { base: 0.1 });
  for (const p of [[[-13, 0], [-18, -4], [-21, -3], [-26, -9]], [[12, -4], [17, -8], [22, -6]], [[5, 13], [4, 19], [8, 25], [6, 31]], [[-6, 12], [-10, 18], [-8, 23]], [[2, -13], [6, -17]]]) linha(t, p.map(([x, y]) => [VX + x, VY + y]), NULO[1]);
  for (let y = -13; y <= 13; y++)
    for (let x = -13; x <= 13; x++) {
      const d = Math.hypot(x + 0.5, y + 0.5), corte = Math.abs(x + y) / Math.SQRT2;
      if (d < 7.2) t.px(VX + x, VY + y, hex("#0b0612"));
      if ((d >= 7.2 && d < 10) || (corte < 1.3 && d < 13)) t.px(VX + x, VY + y, tom(NULO, 0.42 + 0.3 * pulsa + (d < 8.6 && corte >= 1.3 ? 0.14 : 0)));
    }
  aro(t, hex("#ffcf78"), 0.34);
  contorno(t, hex("#0a0610"));
  return t;
}

// ------------------------------------------------------------ 2. a Rainha Deadlock
function rainha(i) {
  const L = 140, A = 150, CX = 70, t = new Tela(L, A), fase = i / QUADROS, sobe = Math.round(1.4 * Math.sin(TAU * fase)), Y = (y) => y + sobe;
  const GELO = rampa("#152448", "#1f3a6b", "#2f5a94", "#4a83bd", "#74aedd", "#a4d4f2", "#d2eefc", "#ffffff");
  const SEDA = rampa("#120f33", "#1d1a4d", "#2a2a6b", "#3a418b", "#5262a9", "#738bc6", "#9db7de", "#cfe0f2");
  const PELE = rampa("#4c5a94", "#6f83b8", "#96acd6", "#bccdea", "#dde7f7", "#f6faff");
  const CABELO = rampa("#5a5f9c", "#7d86bd", "#a5afd8", "#ccd4ee", "#eef2fd", "#ffffff");
  const OURO = rampa("#4a2a16", "#84501f", "#c0842e", "#ecb949", "#ffe08a", "#fff6cf"), FERRO = rampa("#1a2036", "#333c5a", "#566285", "#8794b5", "#c3cfe4");
  const cadeado = (x, y, k) => {
    for (let v = -7; v < 0; v++) for (let u = -4; u <= 4; u++) { const d = Math.hypot(u, (v + 2) * 0.9); if ((v > -3 ? Math.abs(u) >= 2.6 && Math.abs(u) < 4.4 : d >= 2.6 && d < 4.6)) t.px(x + u, y + v, tom(FERRO, (u < 0 ? 0.9 : 0.5) - k)); }
    for (let v = 0; v < 10; v++) for (let u = -6; u <= 6; u++) if (Math.abs(u) < 6 || (v > 0 && v < 9)) t.px(x + u, y + v, tom(OURO, (v === 0 ? 0.9 : 0.72 - 0.045 * v - 0.03 * u) - k));
    for (const [u, v] of [[0, 3], [-1, 3], [0, 4], [-1, 4], [0, 5], [0, 6], [-1, 5], [-1, 6]]) t.px(x + u, y + v, hex("#1c0f12"));
  };
  // a corrente gira em volta dela, com três cadeados: metade passa por trás e metade pela frente
  const elos = (frente) => {
    for (let k = 0; k < 54; k++) {
      const a = TAU * ((k + fase * 18) / 54), z = Math.sin(a);
      if (z >= 0 !== frente) continue;
      const x = CX + 61 * Math.cos(a), y = Y(86) + 13 * z + 5 * Math.cos(2 * a), luz = frente ? 0 : 0.34;
      if (k % 2) for (let u = -2; u <= 2; u++) for (let v = -1; v <= 1; v++) { if (Math.abs(u) === 2 || v) t.px(x + u, y + v, tom(FERRO, (v < 0 ? 0.95 : 0.55) - luz)); }
      else for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) t.px(x + u, y + v, tom(FERRO, (u < 1 && v < 1 ? 0.8 : 0.35) - luz));
    }
    for (let k = 0; k < 3; k++) { const a = TAU * ((k + fase) / 3) + 0.4, z = Math.sin(a); if (z >= 0 === frente) cadeado(Math.round(CX + 61 * Math.cos(a)), Math.round(Y(94) + 13 * z + 5 * Math.cos(2 * a)), frente ? 0 : 0.3); }
  };
  // gola: um leque de lascas de gelo atrás dos ombros
  for (const [a, comp, larg] of [[-1.28, 40, 7], [1.28, 40, 7], [-0.98, 50, 7.4], [0.98, 50, 7.4], [-0.66, 55, 7], [0.66, 55, 7], [-0.34, 50, 6], [0.34, 50, 6]]) {
    const bx = CX + 6 * Math.sin(a), by = Y(56), px = CX + comp * Math.sin(a), py = Y(56) - comp * Math.cos(a), nx = Math.cos(a) * larg * 0.5, ny = Math.sin(a) * larg * 0.5, mx = lerp(bx, px, 0.62), my = lerp(by, py, 0.62);
    poligono(t, [[bx - nx * 0.5, by - ny * 0.5], [mx - nx, my - ny], [px, py], [mx, my]], tom(GELO, 0.86 - 0.16 * Math.abs(a)));
    poligono(t, [[bx + nx * 0.5, by + ny * 0.5], [mx + nx, my + ny], [px, py], [mx, my]], tom(GELO, 0.5 - 0.1 * Math.abs(a)));
  }
  elos(false);
  // cabelo comprido, por trás
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) esculpe(t, membro([CX + s * 5, Y(24), 5], [CX + s * (10 + k), Y(42), 4.4], [CX + s * (12 + k * 1.6 + 1.5 * Math.sin(TAU * fase + k)), Y(64 + k * 2), 3], [CX + s * (13 + k * 2 + 3 * Math.sin(TAU * fase + k)), Y(82 + 3 * k), 1]), CABELO, { base: 0.1 + 0.07 * k, forca: 0.5 });
  // vestido: estreito na cintura, abre em ondas e termina em pingentes de gelo
  const barra = (x) => 137 + 4 * Math.sin(x / 5.4 + 0.6 * Math.sin(TAU * fase)) + 3 * noise(x / 3, 11);
  for (let y = 66; y < 150; y++) {
    const v = (y - 66) / 76, meia = 8.5 + 9 * smooth(0, 0.3, v) + 33 * v ** 1.7;
    for (let x = Math.floor(CX - meia - 2); x <= CX + meia + 2; x++) {
      const u = (x + 0.5 - CX) / meia;
      if (Math.abs(u) >= 1 || y > barra(x)) continue;
      const prega = Math.sin(u * 9.5 + 1.2 * Math.sin(v * 3) + 0.5 * Math.sin(TAU * fase + v * 4)), dentro = Math.abs(u) < 0.2 + 0.24 * v;
      const k = (dentro ? 0.6 : 0.34) + 0.17 * prega - 0.26 * Math.max(0, u) - 0.1 * v + (y > barra(x) - 4 ? 0.34 : 0) + (Math.abs(Math.abs(u) - 0.2 - 0.24 * v) < 0.03 ? 0.3 : 0);
      t.px(x, Y(y), tom(dentro || y > barra(x) - 4 ? GELO : SEDA, k));
      if (rand(x, y, 12) < 0.012) t.px(x, Y(y), GELO[7]);
    }
  }
  for (let k = 0; k < 13; k++) { const x = CX - 42 + k * 7, c = 4 + 7 * rand(k, 13), y = barra(x) - 1; for (let v = 0; v < c; v++) for (let u = 0; u < 3 * (1 - v / c); u++) t.px(x + u, Y(y + v), tom(GELO, 0.9 - 0.05 * v - 0.2 * u)); }
  // corpete, ombros e braços abertos
  esculpe(t, membro([CX - 9, Y(50), 4], [CX, Y(48), 5], [CX + 9, Y(50), 4]), PELE, { base: 0.3, forca: 0.6 });
  esculpe(t, membro([CX, Y(38), 3.2], [CX, Y(46), 3.4]), PELE, { base: 0.06, forca: 0.6 });
  poligono(t, [[CX - 10, Y(50)], [CX - 5, Y(54)], [CX, Y(52)], [CX + 5, Y(54)], [CX + 10, Y(50)], [CX + 9, Y(68)], [CX - 9, Y(68)]], (x, y) => tom(SEDA, 0.74 - 0.03 * (x - CX + 6) - 0.012 * (y - Y(50))));
  for (let v = 0; v < 13; v++) for (let u = -1; u <= 1; u++) t.px(CX + u * (v < 10 ? 1 : 0), Y(54 + v), tom(GELO, 0.9 - 0.2 * Math.abs(u) - 0.03 * v));
  for (const s of [1, -1]) {
    const m = 1.6 * Math.sin(TAU * fase + 1 + s);
    esculpe(t, membro([CX + s * 10, Y(50), 4], [CX + s * 26, Y(62), 3.4], [CX + s * 40, Y(52 + m), 2.6]), PELE, { base: s < 0 ? 0.24 : 0.12 });
    poligono(t, [[CX + s * 23, Y(57)], [CX + s * 40, Y(49 + m)], [CX + s * 43, Y(56 + m)], [CX + s * 45, Y(80 + m)], [CX + s * 35, Y(68)], [CX + s * 27, Y(66)]], (x, y) => tom(SEDA, 0.62 - 0.012 * (y - Y(50)) + 0.12 * Math.sin((x - CX) * 0.9) - (s > 0 ? 0.12 : 0)));
    for (const [u, v] of [[4, -5], [6, -3], [7, 0], [2, -5]]) esculpe(t, membro([CX + s * 42, Y(50 + m), 1.5], [CX + s * (42 + u), Y(50 + m + v), 0.8]), PELE, { base: 0.36 });
    for (const [u, v] of [[0, -13], [-3, -11], [3, -11], [0, -9], [0, -17]]) t.px(CX + s * 44 + u, Y(50 + m + v - 1), GELO[v < -14 ? 5 : 7]);
    for (let k = -2; k <= 2; k++) (t.px(CX + s * 44 + k, Y(38 + m), GELO[7]), t.px(CX + s * 44, Y(38 + m) + k, GELO[7]));
  }
  // rosto, franja e coroa
  esculpe(t, elipse(CX, Y(30), 8.8, 11), PELE, { base: 0.4, forca: 0.56 });
  for (const s of [-1, 1]) esculpe(t, membro([CX + s * 1, Y(19), 3], [CX + s * 8, Y(23), 3.4], [CX + s * 10, Y(33), 2.4], [CX + s * 10, Y(43), 1.4]), CABELO, { base: s < 0 ? 0.34 : 0.2, forca: 0.6 });
  for (const s of [-1, 1]) {
    linha(t, [[CX + s * 2, Y(27)], [CX + s * 4, Y(26)], [CX + s * 6, Y(26)]], hex("#6a78b4"));
    for (let u = 2; u < 7; u++) t.px(CX + s * u, Y(i === 5 ? 31 : 29), hex("#2a2f66"));
    if (i !== 5) for (const [u, v, c] of [[3, 30, "#ffffff"], [4, 30, "#4fd8f5"], [5, 30, "#ffffff"], [3, 31, "#c4ecf8"], [4, 31, "#1f8fc4"], [5, 31, "#c4ecf8"], [7, 28, "#2a2f66"]]) t.px(CX + s * u, Y(v), hex(c));
  }
  for (const u of [-1, 0]) t.px(CX + u, Y(34), PELE[u ? 2 : 1]);
  for (let u = -2; u <= 2; u++) t.px(CX + u, Y(37), hex(Math.abs(u) === 2 ? "#4a2a72" : "#6d3a94"));
  t.px(CX, Y(38), hex("#8f5cb4"));
  for (const [x, alto, larg] of [[-9, 9, 4], [9, 9, 4], [-5, 13, 4.4], [5, 13, 4.4], [0, 19, 5]]) {
    poligono(t, [[CX + x - larg / 2, Y(20)], [CX + x * 1.25, Y(20 - alto)], [CX + x * 1.1, Y(20)]], GELO[7]);
    poligono(t, [[CX + x * 1.1, Y(20)], [CX + x * 1.25, Y(20 - alto)], [CX + x + larg / 2 + 1, Y(20)]], GELO[4]);
  }
  for (let u = -11; u <= 11; u++) for (let v = 0; v < 3; v++) t.px(CX + u, Y(19 + v + Math.round((u * u) / 60)), tom(GELO, v === 0 ? 0.98 : 0.66 - 0.2 * v - 0.015 * u));
  cadeado(CX, Y(66), 0);
  elos(true);
  aro(t, hex("#fff0d0"), 0.3, [[0, -1], [1, 0]]);
  contorno(t, hex("#0d1030"));
  return t;
}

// ------------------------------------------------------------ 3. o Rei Recursivo
const MANTO = rampa("#16081f", "#270d2d", "#3d1439", "#571d44", "#75294d", "#963b56", "#b95561"), PELO = rampa("#6a5a68", "#93828a", "#bfb0ae", "#e4d9d0", "#fbf6ec");
const ROSTO = rampa("#3a1f2c", "#5f3438", "#8a5247", "#b4765a", "#d69a72", "#f0c094"), BARBA = rampa("#3d3a52", "#5e5c78", "#84849c", "#aeb0c0", "#d6d8de", "#f7f6f2");
const COROA = rampa("#3f1f14", "#72401b", "#ab6c24", "#dba03a", "#f8cc5c", "#ffeb9e", "#fffbe0");
/**
 * Um rei com os pés da imagem em "base" e altura 108 * s. Em cima da coroa dele vai outro rei, que é ele mesmo menor,
 * e assim por diante, até ficar pequeno demais para desenhar: é o caso base.
 */
function rei(t, cx, base, s, i) {
  if (s < 0.05) return;
  const X = (x) => cx + x * s, Y = (y) => base + y * s + Math.round(1.2 * s * Math.sin((TAU * i) / QUADROS + 9 * s)), g = s > 0.6;
  const forma = (tipo, ...p) => (tipo === "e" ? elipse(X(p[0]), Y(p[1]), p[2] * s, p[3] * s, p[4]) : membro(...p.map(([x, y, r]) => [X(x), Y(y), Math.max(0.5, r * s)])));
  const pano = (x, y) => (g ? 0.12 * Math.sin((x - cx) / 4.2 + 0.7 * noise(y / 14, 21)) + 0.05 * noise2(x / 3, y / 3, 22) : 0);
  // o rei de cima nasce de dentro da coroa: vem antes, para as pontas o esconderem
  rei(t, X(0), Y(-99), s * 0.43, i);
  // manto
  poligono(t, [[X(-13), Y(-62)], [X(-40), Y(-46)], [X(-54), Y(0)], [X(54), Y(0)], [X(40), Y(-46)], [X(13), Y(-62)]], (x, y) => tom(MANTO, 0.62 - 0.36 * smooth(X(-40), X(44), x) + pano(x, y)));
  poligono(t, [[X(-9), Y(-56)], [X(-15), Y(0)], [X(15), Y(0)], [X(9), Y(-56)]], (x, y) => tom(COROA, 0.36 + (g ? 0.1 * Math.sin(y / 2.6) : 0) - 0.2 * smooth(X(-8), X(14), x)));
  for (const l of [-1, 1]) poligono(t, [[X(l * 7), Y(-58)], [X(l * 12), Y(0)], [X(l * 21), Y(0)], [X(l * 15), Y(-58)]], (x, y) => (g && (Math.round(x * 0.9 + y * 0.3) % 9 === 0) && Math.round(y) % 8 < 3 ? PELO[0] : tom(PELO, (l < 0 ? 0.86 : 0.58) + (g ? 0.1 * noise2(x / 2, y / 2, 23) : 0))));
  for (const l of [1, -1]) esculpe(t, forma("m", [l * 13, -55, 10], [l * 31, -47, 11], [l * 39, -38, 8]), PELO, { base: l < 0 ? 0.3 : 0.12, forca: 0.62, textura: (x, y) => (g && Math.round(x + 40) % 8 === 2 && Math.round(y) % 7 < 3 ? -0.5 : 0) });
  // braços e mãos: a da esquerda segura o cetro
  for (const l of [1, -1]) esculpe(t, forma("m", [l * 38, -38, 9], [l * 44, -20, 9], [l * 31, -13, 7]), MANTO, { base: l < 0 ? 0.3 : 0.1, forca: 0.6, textura: pano });
  esculpe(t, forma("m", [30, -13, 6], [22, -14, 5]), ROSTO, { base: 0.1 });
  esculpe(t, forma("m", [-29, 0, 2.4], [-29, -66, 2.2]), COROA, { base: 0.26 });
  esculpe(t, forma("e", -29, -73, 8.6, 8.6), COROA, { base: 0.3 });
  esculpe(t, forma("e", -29, -73, 5, 5), rampa("#5a1a14", "#b0361d", "#f07a2e", "#ffc65c", "#fff3c4"), { base: 0.4 });
  for (const v of [-18, -14, -10]) esculpe(t, forma("m", [-33, v, 2.8], [-25, v, 2.8]), ROSTO, { base: 0.22 });
  // cabeça, barba e bigode
  esculpe(t, forma("e", 0, -70, 16.5, 17), ROSTO, { base: 0.16, forca: 0.72 });
  for (const [x, y, rx, ry] of [[-13, -58, 7, 11], [13, -58, 7, 11], [-8, -48, 9, 13], [8, -48, 9, 13], [0, -44, 9, 17]]) esculpe(t, forma("e", x, y, rx, ry), BARBA, { base: x < 1 ? 0.3 : 0.12, forca: 0.62, textura: (a, b) => (g ? 0.12 * Math.sin((a - cx) * 1.1 + b * 0.24) : 0) });
  for (const l of [1, -1]) esculpe(t, forma("m", [l * 1, -63, 3.6], [l * 8, -61, 3.8], [l * 15, -65, 1.6]), BARBA, { base: l < 0 ? 0.46 : 0.28, forca: 0.6 });
  esculpe(t, forma("e", 0, -67, 3.8, 4.4), ROSTO, { base: 0.28 });
  if (g) for (let u = -4; u <= 4; u++) t.px(X(u), Y(-57.5), hex("#3a1420"));
  // olhos em brasa, que se acendem de um rei para o outro
  const brilho = 0.5 + 0.5 * Math.sin((TAU * i) / QUADROS + 9 * s);
  for (const l of [-1, 1]) {
    for (let u = 3; u < 11; u += Math.max(0.5, 1 / s) * 0.9) for (let v = 0; v < 3; v += 1 / Math.max(1, s)) t.px(X(l * u), Y(-74 + v - (u > 6 ? 1 : 0)), g && i === 3 ? ROSTO[1] : v < 1 && g ? ROSTO[0] : mix(hex("#ff8a2e"), hex("#fff2b0"), brilho * (u > 4 && u < 9 ? 1 : 0.4)));
    esculpe(t, forma("m", [l * 2, -77, 1.8], [l * 12, -81, 2.4]), BARBA, { base: l < 0 ? 0.4 : 0.24 });
  }
  // coroa com cinco pontas
  for (let k = -2; k <= 2; k++) {
    const x = k * 8.4, alto = 13 + (k % 2 === 0 ? 5 : 0);
    poligono(t, [[X(x - 5), Y(-90)], [X(x * 1.12), Y(-92 - alto)], [X(x + 5), Y(-90)]], (a) => tom(COROA, 0.72 - 0.26 * smooth(X(x - 5), X(x + 5), a) - 0.05 * k));
    esculpe(t, forma("e", x * 1.12, -93 - alto, 2.4, 2.4), COROA, { base: 0.4 });
  }
  poligono(t, [[X(-19), Y(-93)], [X(19), Y(-93)], [X(18), Y(-82)], [X(-18), Y(-82)]], (x, y) => tom(COROA, 0.78 - 0.4 * smooth(X(-16), X(20), x) - (y > Y(-84) ? 0.2 : 0) + (y < Y(-91.5) ? 0.16 : 0)));
  if (s > 0.3) for (const [x, c] of [[-12, "#3fb7c9"], [0, "#e2473c"], [12, "#3fb7c9"]]) for (let v = -2.4 * s; v <= 2.4 * s; v++) for (let u = -2.4 * s; u <= 2.4 * s; u++) if (Math.abs(u) + Math.abs(v) <= 3 * s) t.px(X(x) + u, Y(-87.5) + v, u + v < -1 ? hex("#ffffff") : hex(c));
}
function recursivo(i) {
  const t = new Tela(148, 190);
  rei(t, 74, 188, 1, i);
  aro(t, hex("#ff9d55"), 0.42, [[1, 0]]);
  aro(t, hex("#a9c4e0"), 0.22, [[0, -1]]);
  contorno(t, hex("#0b0716"));
  return t.cada((x, y, c) => (c && y > 158 ? rgba(c, degrau(smooth(189, 158, y), 6, x, y)) : undefined));
}

const CHEFES = { gargula, rainha, rei: recursivo };
for (const [nome, quadro] of Object.entries(CHEFES)) {
  const q = Array.from({ length: QUADROS }, (_, i) => quadro(i)), folha = new Tela(q[0].w * QUADROS, q[0].h);
  q.forEach((t, i) => folha.colar(t, i * t.w, 0));
  folha.salvar(join(PASTA, `${nome}.png`));
  CHEFES[nome] = q;
}
if (process.argv[2]) {
  const k = 3, qs = Object.values(CHEFES).map((q) => q[1]), t = new Tela(qs.reduce((s, q) => s + q.w * k + 12, 0), 190 * k).cada(() => hex("#4a4766"));
  let x0 = 0;
  for (const q of qs) {
    for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.ler(x, y); if (c >>> 24) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) t.px(x0 + x * k + a, y * k + b, c); }
    x0 += q.w * k + 12;
  }
  t.salvar(process.argv[2]);
}
