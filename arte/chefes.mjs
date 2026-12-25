// Desenha os chefes do mundo 1, cada um com oito quadros lado a lado.
//   node arte/chefes.mjs            grava em src/main/resources/chefes
//   node arte/chefes.mjs previa.png grava também uma prévia ampliada
//
// O tamanho e o lugar de cada um na tela ficam em Chefe.java. Eles olham para a frente e são iluminados pela esquerda.

import { TAU, Tela, clamp, degrau, hex, iluminar, lerp, mix, noise, noise2, poligono, rampa, rand, rgba, smooth, tom } from "./pincel.mjs";
import { QUADROS, aro, contorno, elipse, esculpe, linha, membro, salvarChefes } from "./escultura.mjs";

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

// ------------------------------------------------------------ 4. a Hidra do Legado
// Letras de 3x5 para as plaquinhas penduradas nos pescoços.
const MIUDAS = { T: "111010010010010", O: "111101101101111", D: "110101101101110", F: "111100110100100", I: "111010010010111", X: "101101010101101", M: "101111111101101", E: "111100110100111", H: "101101111101101", A: "010101111101101", C: "111100100100111", K: "101101110101101" };
const HIDRA = {
  esquerda: { cor: ["#3b1d0e", "#8a3f12", "#e0801f", "#ffc34d", "#fff2b8"], placa: "TODO", olha: -1 },
  meio: { cor: ["#3a0d2c", "#8e1f5c", "#e23c86", "#ff8fbe", "#ffe3f0"], placa: "FIXME", olha: -1 },
  direita: { cor: ["#0b2b3a", "#136a80", "#22b8c4", "#7ff0e4", "#e6fffb"], placa: "HACK", olha: 1 },
};
const ESCAMA = rampa("#071318", "#0d2328", "#143639", "#1d4d4a", "#2a6a5e", "#3f8a72", "#64ad86", "#9bd0a0", "#d5efc6");
const VENTRE = rampa("#2b2420", "#4d3f33", "#77634a", "#a48b63", "#cdb584", "#ecdcae");
const OSSO = rampa("#3a2a2c", "#6d5650", "#a58f7c", "#d6c6a8", "#f6edd2");

function cabecaDeHidra(t, x, y, { cor, olha }, boca, pisca) {
  const C = rampa(...cor), X = (u) => x + olha * u, p = (u, v) => [X(u), y + v], m = (...pts) => membro(...pts.map(([u, v, r]) => [X(u), y + v, r]));
  const escama = (a, b) => 0.1 * noise2(a / 1.8, b / 1.8, 61) - ((Math.round(a) + 2 * Math.round(b)) % 5 === 0 ? 0.07 : 0);
  // a gola de espinhos com couro, atrás do crânio
  for (const [a, c] of [[-0.35, 25], [0.05, 29], [0.45, 29], [0.85, 26], [1.25, 21]]) {
    const [bx, by] = p(-5, 1), px = bx - olha * c * Math.cos(a), py = by - c * Math.sin(a), nx = Math.sin(a) * 5, ny = Math.cos(a) * 5 * olha;
    poligono(t, [[bx + nx, by - ny], [px, py], [bx - nx, by + ny]], (q, r) => tom(C, 0.2 + 0.5 * smooth(4, c, Math.hypot(q - bx, r - by)) + (Math.abs((q - bx) * Math.sin(a) + olha * (r - by) * Math.cos(a)) < 0.8 ? 0.22 : 0)));
  }
  for (const [u, v, w, z] of [[-6, -9, -17, -25], [-1, -10, -8, -28]]) esculpe(t, m([u, v, 3.2], [(u + w) / 2 - 3, (v + z) / 2 - 1, 2.4], [w, z, 0.7]), OSSO, { base: 0.34, textura: (a, b) => (Math.round(b) % 4 === 0 ? -0.16 : 0) });
  // mandíbula, boca aberta e língua
  esculpe(t, m([0, 8, 6.4], [13, 13 + boca, 4.4], [23, 13 + boca, 2.4]), ESCAMA, { base: 0.06, textura: escama });
  poligono(t, [p(3, 5), p(27, 6), p(24, 12 + boca), p(5, 12 + boca * 0.6)], hex("#3b0a1c"));
  linha(t, [p(7, 10 + boca * 0.6), p(16, 9 + boca * 0.6), p(24, 7 + boca * 0.5)], C[2]);
  linha(t, [p(24, 7 + boca * 0.5), p(29, 5 + boca * 0.5)], C[3]);
  // crânio, focinho e narina
  esculpe(t, elipse(X(-1), y, 13, 10.4), ESCAMA, { base: 0.18, textura: escama });
  esculpe(t, m([3, 0, 8.4], [18, 3, 6], [27, 4, 4.4]), ESCAMA, { base: 0.2, textura: escama });
  esculpe(t, m([26, 0, 2.2], [29, 1, 1.6]), ESCAMA, { base: 0.42 });
  for (const [u, v] of [[27, 1], [28, 1]]) t.px(X(u), y + v, ESCAMA[0]);
  for (let u = 6; u < 29; u += 4) for (let v = 0; v < (u > 22 ? 5 : 3); v++) for (let w = 0; w <= (v < 2 ? 1 : 0); w++) t.px(X(u + w), y + 8 + v, OSSO[v ? 3 : 4]);
  for (let u = 8; u < 23; u += 5) for (let v = 0; v < 3; v++) t.px(X(u), y + 12 + boca * (0.5 + u / 46) - v, OSSO[4]);
  // sobrancelha pesada e olho em fenda
  if (pisca) linha(t, [p(2, -3), p(9, -2)], ESCAMA[0]);
  else for (let v = -4; v <= 0; v++) for (let u = 1; u <= 9; u++) if (v > -4 + (u - 1) * 0.28 && v < 1 - (9 - u) * 0.12) t.px(X(u), y + v, u === 5 ? hex("#12060c") : tom(C, 0.95 - 0.07 * Math.abs(u - 5)));
  esculpe(t, m([-3, -7, 2.2], [5, -5.4, 2.2], [12, -2.4, 1.5]), ESCAMA, { base: 0.42 });
}

/** O pescoço, da raiz até a cabeça: a barriga fica do lado para onde ela olha, e os espinhos, nas costas. */
function pescocoDeHidra(t, pontos, { cor, olha }) {
  const lado = pontos.map(([x, y, r], i) => { const [a, b] = [pontos[Math.max(0, i - 1)], pontos[Math.min(pontos.length - 1, i + 1)]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(olha * (b[1] - a[1])) / d, (-olha * (b[0] - a[0])) / d, r]; });
  const ao = (k) => { const q = k * (pontos.length - 1), i = Math.min(pontos.length - 2, Math.floor(q)), f = q - i; return [0, 1, 2].map((c) => lerp(pontos[i][c], pontos[i + 1][c], f)).concat(lerp(lado[i][0], lado[i + 1][0], f), lerp(lado[i][1], lado[i + 1][1], f)); };
  // espinhos nas costas
  for (let k = 0.08; k < 0.96; k += 0.105) { const [x, y, r, nx, ny] = ao(k); poligono(t, [[x + nx * r * 0.7 - ny * 3, y + ny * r * 0.7 + nx * 3], [x + nx * (r + 7), y + ny * (r + 7) - 2], [x + nx * r * 0.7 + ny * 3, y + ny * r * 0.7 - nx * 3]], tom(rampa(...cor), 0.52)); }
  esculpe(t, membro(...pontos), ESCAMA, { base: 0.1, textura: (x, y) => 0.1 * noise2(x / 2, y / 2, 62) - ((Math.round(x + y) % 6 === 0 || Math.round(x - y) % 6 === 0) ? 0.08 : 0) });
  esculpe(t, membro(...pontos.map(([x, y, r], i) => [x - lado[i][0] * r * 0.5, y - lado[i][1] * r * 0.5, r * 0.5])), VENTRE, { base: 0.18, forca: 0.6, textura: (x, y) => (Math.round(y + 0.3 * x) % 5 === 0 ? -0.3 : 0) });
  return ao;
}

function placaDeHidra(t, x, y, texto) {
  const l = texto.length * 4 + 3;
  for (const s of [-1, 1]) linha(t, [[x + s * 3, y - 6], [x + s * (l / 2 - 2), y]], OSSO[1]);
  for (let v = 0; v < 9; v++) for (let u = 0; u < l; u++) t.px(Math.round(x - l / 2) + u, y + v, u === 0 || v === 0 || u === l - 1 || v === 8 ? hex(v === 0 ? "#fff6c8" : "#8a6a2c") : hex("#f4d873"));
  [...texto].forEach((c, i) => [...MIUDAS[c]].forEach((b, j) => b === "1" && t.px(Math.round(x - l / 2) + 2 + i * 4 + (j % 3), y + 2 + Math.floor(j / 3), hex("#4a2410"))));
}

/** Com cada golpe cai uma cabeça: primeiro a da esquerda, depois a da direita. Do pescoço cortado sobra um toco que fumega. */
function hidra(i, golpes) {
  const t = new Tela(154, 196), f = (d) => Math.sin((TAU * i) / QUADROS + d);
  // rabo e voltas do corpo, atrás
  esculpe(t, membro([118, 178, 13], [142, 168, 9], [147, 146, 6], [138, 134 + 2 * f(1), 3.4], [146, 122 + 3 * f(1.6), 1.2]), ESCAMA, { base: 0.04, textura: (x, y) => (Math.round(x + y) % 6 === 0 ? -0.08 : 0) });
  esculpe(t, membro([30, 176, 15], [77, 160, 19], [122, 174, 16]), ESCAMA, { base: 0.02, textura: (x, y) => 0.1 * noise2(x / 2.4, y / 2.4, 63) });
  const pescoco = {
    esquerda: [[58, 158, 12], [34, 142, 10.6], [20, 118, 9.4], [26 + f(0), 94, 8.4], [42 + 2 * f(0.4), 78 + f(0.4), 7.6]],
    direita: [[98, 158, 12], [124, 142, 10.6], [136, 116, 9.4], [128 + f(2), 92, 8.4], [112 + 2 * f(2.4), 77 + f(2.4), 7.6]],
    meio: [[78, 164, 14], [82, 134, 12], [72, 104, 10.4], [80 + f(4), 74, 9.4], [90 + 2 * f(4.3), 50, 8.4], [80 + 2.4 * f(4.6), 34 + f(4.6), 7.8]],
  };
  const viva = { esquerda: golpes < 1, direita: golpes < 2, meio: true };
  for (const qual of ["direita", "esquerda", "meio"]) {
    const h = HIDRA[qual], pts = pescoco[qual];
    if (viva[qual]) {
      const ao = pescocoDeHidra(t, pts, h), [x, y] = pts[pts.length - 1], [px, py] = ao(qual === "meio" ? 0.42 : 0.5);
      cabecaDeHidra(t, Math.round(x - h.olha * 1), Math.round(y - 2), h, 2 + 2 * Math.max(0, f({ esquerda: 0, meio: 2.2, direita: 4 }[qual])), i === { esquerda: 2, meio: 5, direita: 7 }[qual]);
      placaDeHidra(t, Math.round(px), Math.round(py), h.placa);
      continue;
    }
    // o toco: fica caído, com a ponta em brasa
    const s = qual === "esquerda" ? -1 : 1, bx = 77 + s * 22, C = rampa(...h.cor), fim = [bx + s * 35, 135 + f(s)];
    pescocoDeHidra(t, [[bx, 160, 12], [bx + s * 20, 150, 10.4], [...fim, 8.6]], h);
    esculpe(t, elipse(...fim, 7.4, 5.4, s * 0.7), C, { base: 0.36 });
    for (let k = 0; k < 9; k++) { const v = (k * 4 + i * 4.5) % 36; for (let u = 0; u < 3 - v / 14; u++) t.px(fim[0] + 5 * Math.sin(v / 5 + k) + u, fim[1] - 7 - v, rgba(tom(C, 0.9 - v / 50), 0.8 - v / 48)); }
  }
  // a volta da frente, que segura tudo
  esculpe(t, membro([14, 186, 9], [44, 180, 14], [84, 182, 15], [124, 184, 12], [146, 189, 6]), ESCAMA, { base: 0.12, textura: (x, y) => 0.1 * noise2(x / 2.4, y / 2.4, 64) - ((Math.round(x + y) % 6 === 0 || Math.round(x - y) % 6 === 0) ? 0.08 : 0) });
  esculpe(t, membro([18, 191, 5], [46, 189, 8], [86, 191, 8.4], [124, 191, 6]), VENTRE, { base: 0.1, forca: 0.6, textura: (x) => (Math.round(x) % 7 === 0 ? -0.3 : 0) });
  aro(t, hex("#ffb27a"), 0.34);
  aro(t, hex("#c86bd0"), 0.26, [[1, 0]]);
  contorno(t, hex("#05080d"));
  return t;
}

salvarChefes({ gargula: [1, gargula], rainha: [1, rainha], rei: [1, recursivo], hidra: [3, hidra] }, process.argv[2]);
