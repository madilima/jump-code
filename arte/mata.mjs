// O que as florestas do mundo 2 têm em comum: árvores retorcidas, mato, toras, tocos e o arco dos portais.

import { Rng, W, aduelas, alvenaria, clamp, degrau, hex, lerp, mix, noise, noise2, rand, smooth, tom, vao } from "./pincel.mjs";

/**
 * Faz crescer uma árvore retorcida a partir de (x, y), na direção ang, e devolve os trechos dela, [x0, y0, r0, x1, y1, r1].
 * nivel é quantas vezes ela se divide; abre, o quanto os galhos se separam; torto, o quanto mudam de rumo no caminho.
 */
export function galhada(x, y, ang, comp, raio, { semente, nivel = 5, abre = 0.65, torto = 0.5, raizes = 0 }) {
  const rng = new Rng(semente), trechos = [];
  const cresce = (x, y, ang, comp, r, n) => {
    const passos = Math.max(2, Math.round(comp / 7)), fim = r * (n > 0 ? 0.68 : 0.2);
    for (let i = 0; i < passos; i++) {
      ang += rng.range(-torto, torto) * 0.42;
      const r0 = lerp(r, fim, i / passos), r1 = lerp(r, fim, (i + 1) / passos), X = x + (Math.cos(ang) * comp) / passos, Y = y + (Math.sin(ang) * comp) / passos;
      trechos.push([x, y, r0, X, Y, r1]);
      [x, y] = [X, Y];
      if (n > 1 && i && rng.next() < 0.22) cresce(x, y, ang + (rng.next() < 0.5 ? -1 : 1) * rng.range(0.7, 1.3), comp * rng.range(0.35, 0.6), r1 * 0.5, n - 2);
    }
    if (n <= 0 || fim < 0.35) return;
    for (const s of [-1, 1]) cresce(x, y, ang + s * abre * rng.range(0.5, 1.15), comp * rng.range(0.62, 0.86), fim * rng.range(0.66, 0.95), n - 1);
  };
  cresce(x, y, ang, comp, raio, nivel);
  for (let k = 0; k < raizes; k++) {
    const s = k % 2 ? 1 : -1;
    let [a, b, r, d] = [x + s * raio * rng.range(0.2, 0.7), y - rng.range(4, 14), raio * rng.range(0.4, 0.6), rng.range(0.7, 1.2)];
    for (let i = 0; i < 5; i++, r *= 0.68, d *= 0.62) { const X = a + s * raio * 0.55, Y = b + d * raio * 0.5; trechos.push([a, b, r, X, Y, r * 0.68]); [a, b] = [X, Y]; }
  }
  return trechos;
}

/** Afina os galhos conforme o lugar: vale(x, y) vai de 1, como estão, a 0, onde já não chegam. */
export const poda = (trechos, vale) => trechos.flatMap(([x0, y0, r0, x1, y1, r1]) => {
  const a = vale(x0, y0), b = vale(x1, y1);
  return a <= 0 && b <= 0 ? [] : [[x0, y0, r0 * a, x1, y1, r1 * b]];
});

/** Pinta os trechos, das pontas para o tronco. cor(u, v, x, y, r) recebe onde se está no galho, de -1 a 1 para cada lado. */
export function pintaGalhos(t, trechos, cor, pode = () => true) {
  for (const [x0, y0, r0, x1, y1, r1] of [...trechos].sort((a, b) => a[2] - b[2])) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, c = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++)
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const k = clamp(((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / c), r = Math.max(0.6, lerp(r0, r1, k)), u = (x + 0.5 - x0 - k * dx) / r, v = (y + 0.5 - y0 - k * dy) / r;
        if (u * u + v * v <= 1 && pode(x, y)) t.px(x, y, cor(u, v, x, y, r));
      }
  }
}

/** A cor da casca enrugada de uma árvore, com a luz vindo de lado (-1 esquerda, 1 direita). */
export const cascaDe = (r, { semente, lado = -1, base = 0.36, forca = 0.26 }) => (u, v, x, y, raio) => {
  const sulco = raio > 3 ? noise2((x + 3 * noise(y / 13, semente)) / 2.6, y / 15, semente) : 0;
  return tom(r, base + forca * (u * lado * 0.8 - v * 0.5) + (sulco < -0.16 ? -0.14 : sulco > 0.24 ? 0.1 : 0) + (raio > 3 ? 0.06 * noise2(x / 1.6, y / 1.6, semente + 1) : 0));
};

/** Uma fileira de árvores ao fundo. */
export function fileira(t, cor, { semente, n, base, raio: [a, b], comp = [50, 90], nivel = 4, pula = () => false }) {
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.15 + 0.7 * rand(i, semente)) * W) / n, r = lerp(a, b, rand(i, semente, 1));
    if (!pula(x)) pintaGalhos(t, galhada(x, base + 6, -Math.PI / 2 + 0.24 * (rand(i, semente, 2) - 0.5), lerp(...comp, rand(i, semente, 3)), r, { semente: semente * 31 + i, nivel, raizes: 4 }), cor);
  }
}

/** O vulto de um pinheiro ao longe, em andares de galhos caídos. cor(k, x, y) vai de 0, na ponta, a 1, no pé. */
export function vultoDePinheiro(t, x, base, alto, larg, cor, semente) {
  const andares = alto / 9, torto = 5 * (rand(semente, 11) - 0.5);
  for (let v = 0; v < alto; v++) {
    const k = v / alto, a = (k * andares) % 1, meia = larg * (0.06 + 0.94 * k ** 1.15) * (0.5 + 0.5 * a), y = Math.round(base - alto + v), cx = x + torto * (1 - k) ** 2;
    for (const s of [-1, 1]) { const l = v < 4 ? 0 : k > 0.93 ? larg * 0.07 : meia * (0.72 + 0.42 * rand(v, semente, s + 2)); for (let u = 0; u <= l; u++) t.px(cx + s * u, y, cor(k, cx + s * u, y)); }
  }
}

/** Mato: lâminas e gravetos que sobem de uma linha. base(x) é a altura do chão; cor(k, x, y) vai de 0, no chão, a 1. */
export function mato(t, x0, x1, base, alto, cor, { semente, falha = 0.2, inclina = 0.6, tufo = 13 } = {}) {
  for (let x = x0; x < x1; x++) {
    if (rand(x, semente) < falha) continue;
    const h = alto * (0.3 + 0.7 * rand(x, semente, 1) ** 2) * (0.55 + 0.6 * noise(x / tufo, semente + 2)), torce = (rand(x, semente, 3) - 0.5) * inclina, y = Math.round(base(x));
    for (let v = 0; v < h; v++) t.px(x + torce * v * (0.5 + (0.5 * v) / h), y - v, cor(v / h, x, y - v));
  }
}

/** Uma tora deitada, com a casca por cima e o corte das pontas à mostra. */
export function tora(t, [x0, y0, x1, y1], r, miolo, { semente, lado = -1, pontas = [true, true], base = 0.42 }) {
  const a = y1 - y0, cor = cascaDe(r, { semente, lado: 0, base, forca: 0.5 });
  for (let x = x0; x < x1; x++) {
    const incha = Math.round(1.2 * noise(x / 9, semente + 5));
    for (let y = y0; y < y1 + Math.min(0, incha); y++) {
      const v = ((y + 0.5 - y0) / a) * 2 - 1, risca = noise2(x / 16, (y + 2 * noise(x / 14, semente)) / 1.9, semente + 6);
      t.px(x, y, tom(r, base - 0.36 * v + (risca < -0.2 ? -0.15 : risca > 0.28 ? 0.09 : 0) + (y === y0 ? 0.16 : 0)));
    }
  }
  pontas.forEach((tem, i) => {
    if (!tem) return;
    const cx = i ? x1 - 3 : x0 + 3;
    for (let y = y0; y < y1; y++) for (let x = cx - 5; x <= cx + 5; x++) {
      const d = Math.hypot((x + 0.5 - cx) / 5, (y + 0.5 - (y0 + y1) / 2) / (a / 2));
      if (d <= 1) t.px(x, y, d > 0.84 ? tom(r, 0.3 + (i ? 1 : -1) * lado * 0.1) : tom(miolo, 0.62 - 0.2 * d + (Math.round(d * 7) % 2 ? 0.14 : 0) + 0.12 * lado * (i ? 1 : -1)));
    }
  });
}

/** Um toco em pé, do corte em cima até a base; embaixo abre em raízes se couber. */
export function toco(t, [x0, y0, x1, y1], r, miolo, { semente, lado = -1, base = 0.4, abre = 0, quebrado = 0 }) {
  const cx = (x0 + x1) / 2, meia = (x1 - x0) / 2, cor = cascaDe(r, { semente, lado, base });
  for (let y = y0; y < y1; y++) {
    const l = meia + abre * smooth(y1 - 16, y1, y) ** 2;
    for (let x = Math.floor(cx - l); x < cx + l; x++) {
      if (quebrado && y < y0 + quebrado * (0.5 + noise(x / 3, semente + 7))) continue;
      t.px(x, y, cor((x + 0.5 - cx) / l, 0, x, y, 9));
    }
  }
  if (!quebrado) for (let y = y0; y < y0 + 6; y++) for (let x = x0; x < x1; x++) {
    const d = Math.hypot((x + 0.5 - cx) / meia, (y + 0.5 - y0 - 3) / 3);
    if (d <= 1 || y < y0 + 3) t.px(x, y, d > 0.9 ? tom(r, 0.62) : tom(miolo, 0.72 + (Math.round(d * 5) % 2 ? 0.14 : 0) - 0.2 * d));
  }
}

/** O arco de um portal, de pé em piso, com o vão no meio de cx. Devolve onde ficam as runas. */
export function arcoDoPortal(t, cx, piso, { pedra, fria, semente, escuro = ["#0b0616", "#2a1244"], luz = -1 }) {
  const cy = piso - 34, dentro = vao(cx, cy, 23, 26, piso), runas = [];
  for (let y = piso - 64; y < piso; y++) for (let x = cx - 24; x <= cx + 24; x++) if (dentro(x, y)) t.px(x, y, mix(hex(escuro[0]), hex(escuro[1]), degrau(0.75 * smooth(26, 6, Math.hypot(x - cx, (y - cy - 2) * 0.8)) * (0.6 + 0.4 * noise2(x / 6, y / 6, semente)), 6, x, y)));
  for (const s of [-1, 1]) alvenaria(t, [cx + (s < 0 ? -37 : 23), cy - 2, cx + (s < 0 ? -23 : 37), piso], () => true, { semente: semente + 2 + s, pedra, fria, base: 0.56, alto: [8, 10], largo: [14, 15], luz: () => 0.08 * s * luz });
  aduelas(t, cx, cy, 23, 26, 14, 11, { semente: semente + 4, pedra, base: 0.6, luz: (x) => 0.08 * luz * Math.sign(x - cx) });
  for (const s of [-1, 1]) for (let v = 0; v < 7; v++) for (let u = -10; u <= 10; u++) t.px(cx + s * 30 + u, piso - 7 + v, tom(pedra, (v === 0 ? 0.86 : v === 6 ? 0.16 : 0.52) + 0.016 * u * luz));
  for (let k = 0; k <= 8; k++) { const a = (Math.PI * k) / 8; runas.push([Math.round(cx - 30 * Math.cos(a)), Math.round(cy - 33 * Math.sin(a))]); }
  for (const y of [cy + 10, cy + 21]) runas.push([cx - 30, y], [cx + 30, y]);
  return runas;
}
const RISCOS = [[[0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [1, -1], [2, 0]], [[-1, -2], [0, -1], [1, 0], [0, 1], [-1, 2]], [[-1, -2], [-1, -1], [-1, 0], [0, 0], [1, 0], [1, 1], [1, 2]], [[0, -2], [-1, 0], [1, 0], [0, 2], [0, 0]]];
export const riscaRunas = (runas, pinta) => runas.forEach(([x, y], i) => RISCOS[i % 4].forEach(([u, v]) => pinta(x + u, y + v)));

/** Gravetos soltos. onde(i) diz [x, y, ângulo, comprimento, tom] de cada um, e pode(x, y), até onde ele vai. */
export function gravetos(t, n, r, onde, pode = () => true) {
  for (let i = 0; i < n; i++) {
    const [x, y, ang, c, k] = onde(i, i / n), torce = 5 * (rand(i, 901, n) - 0.5);
    for (let d = 0; d < c; d++) {
      const X = Math.round(x + (d - c / 2) * Math.cos(ang)), Y = Math.round(y + (d - c / 2) * Math.sin(ang) + torce * ((2 * d) / c - 1) ** 2);
      if (pode(X, Y)) t.px(X, Y, tom(r, k + (d < 2 ? 0.12 : 0)));
      if (pode(X, Y + 1)) t.px(X, Y + 1, tom(r, k - 0.2));
    }
  }
}

/** Um ninho enorme: gravetos trançados numa tigela rasa, claros em cima, com algumas pontas para fora. */
export function ninho(t, [x0, y0, x1, y1], r, semente) {
  const l = x1 - x0, a = y1 - y0, barriga = (x) => y1 + 2 - 10 * Math.min(1, Math.abs((2 * x - x0 - x1) / l)) ** 4;
  for (let y = y0; y < y1 + 2; y++) for (let x = x0; x < x1; x++) if (y < barriga(x)) t.px(x, y, tom(r, 0.1 + 0.08 * noise2(x / 5, y / 3, semente)));
  gravetos(t, Math.round(l * 2.6), r, (i, k) => {
    const x = x0 + rand(i, semente) * l, y = y0 + 1 + rand(i, semente, 1) * (barriga(x) - y0 - 2);
    return [x, y, (rand(i, semente, 2) - 0.5) * (rand(i, semente, 3) < 0.14 ? 2.6 : 0.8), 7 + 14 * rand(i, semente, 4), 0.2 + 0.26 * k + 0.34 * (1 - (y - y0) / a) + 0.2 * (rand(i, semente, 5) - 0.5)];
  }, (x, y) => y >= y0 && y < y1 + 4 && x > x0 - 5 && x < x1 + 4);
}
