// Pincéis de pixel art para pintar os cenários do jogo.
// O ruído, as cores e a escrita de PNG vêm do pixelfx (MIT, ver pixelfx/LICENSE).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TAU, Rng, clamp, lerp, noise, noise2, fbm, rand, smooth } from "./pixelfx/src/core/math.js";
import { blue, green, hex, luma, mix, red, rgb } from "./pixelfx/src/core/color.js";
import { encodePNG } from "./pixelfx/tools/lib/png.mjs";

export const W = 480, H = 360, BLOCO = 12; // uma tela do jogo, em pixels
const RECURSOS = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources");

export const rampa = (...cores) => cores.map(hex);
/** A cor da rampa para um tom de 0 (escuro) a 1 (claro). */
export const tom = (r, t) => r[clamp(Math.floor(t * r.length), 0, r.length - 1)];

/** Uma imagem de w x h pixels, com y para baixo. Pixel 0 é transparente. */
export class Tela {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Uint32Array(w * h);
  }
  ler(x, y) {
    x = Math.floor(x);
    y = Math.floor(y);
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[y * this.w + x];
  }
  px(x, y, c) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
  }
  /** Mistura uma cor com o que já está pintado; não pinta onde está vazio. */
  tinge(x, y, c, a) {
    const d = this.ler(x, y);
    if (d && a > 0) this.px(x, y, mix(d, c, a));
  }
  colar(t, x0 = 0, y0 = 0) {
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (t.d[y * t.w + x]) this.px(x0 + x, y0 + y, t.d[y * t.w + x]);
    return this;
  }
  copia() {
    const t = new Tela(this.w, this.h);
    t.d.set(this.d);
    return t;
  }
  cada(fn) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const c = fn(x, y, this.d[y * this.w + x]);
        if (c !== undefined) this.d[y * this.w + x] = c;
      }
    return this;
  }
  salvar(arquivo) {
    mkdirSync(dirname(arquivo), { recursive: true });
    writeFileSync(arquivo, encodePNG(this.w, this.h, new Uint8ClampedArray(this.d.buffer)));
  }
}

// ---------------------------------------------------------------- folhagem

/**
 * Moita feita de tufos arredondados sobrepostos, cada um com a copa clara e a base escura, e folhinhas soltas
 * na borda. pinta(x, y, tom) recebe um tom de 0 a 1.
 */
export function moita(pinta, cx, cy, rx, ry, { n, semente, tufo = [4, 7], base = 0.4, forca = 0.3, volume = 0.26, luz = [-0.4, -0.9] }) {
  const R = new Rng(semente), tufos = [];
  for (let i = 0; i < n; i++) {
    const a = R.range(0, TAU), d = Math.sqrt(R.next()), x = Math.cos(a) * d, y = Math.sin(a) * d;
    tufos.push({ x: cx + x * rx, y: cy + y * ry, r: R.range(...tufo), l: x * luz[0] + y * luz[1], z: y + R.range(-0.5, 0.5), s: R.int(0, 9999) });
  }
  tufos.sort((a, b) => a.z - b.z);
  for (const { x, y, r, l, s } of tufos) {
    for (let py = -Math.ceil(r) - 1; py <= r + 1; py++)
      for (let px = -Math.ceil(r) - 1; px <= r + 1; px++) {
        const d = Math.hypot(px, py * 1.12) / r, a = Math.atan2(py, px), borda = 1 + 0.2 * noise(a * 2.6 + s, s) + 0.14 * noise(a * 6 + s, s + 1);
        if (d > borda) continue;
        const v = (px * luz[0] + py * luz[1]) / r, folhas = noise2((x + px) / 1.7, (y + py) / 1.4, s + 2);
        pinta(x + px, y + py, base + forca * l + volume * v + (folhas > 0.42 ? 0.09 : folhas < -0.5 ? -0.09 : 0) - (d > borda - 0.18 && v < 0 ? 0.08 : 0));
      }
  }
}

/** Folha grande e pontuda: metade clara, metade escura, nervura no meio. */
export function folha(pinta, x, y, ang, comp, larg, t, { nervura = -0.1, dobra = 0.09 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), r = Math.ceil(comp) + 1;
  for (let py = -r; py <= r; py++)
    for (let px = -r; px <= r; px++) {
      const u = (px * c + py * s) / comp, v = -px * s + py * c;
      if (u < 0 || u > 1) continue;
      const w = (larg / 2) * Math.sin(Math.PI * Math.pow(u, 0.72));
      if (Math.abs(v) > w + 0.25) continue;
      pinta(x + px, y + py, t + (Math.abs(v) < 0.5 && comp > 5 ? nervura : v * Math.sign(c || 1) < 0 ? dobra : -dobra));
    }
}

/** Ramo com folhas dos dois lados; tudo pende um pouco para a ponta. */
export function ramo(pinta, x, y, ang, comp, { semente, folhas = 7, tam = [5, 8], t = 0.4, queda = 0.5, haste = 0.12 }) {
  const R = new Rng(semente);
  let a = ang, px = x, py = y;
  const pontos = [];
  for (let i = 0; i < comp; i++) {
    pontos.push([px, py, a]);
    pinta(px, py, haste);
    a += ((Math.PI / 2 - a) * queda) / comp;
    px += Math.cos(a);
    py += Math.sin(a);
  }
  for (let i = 0; i < folhas; i++) {
    const [fx, fy, fa] = pontos[Math.min(pontos.length - 1, Math.floor(((i + 0.6) / folhas) * comp))], lado = i % 2 ? 1 : -1;
    folha(pinta, fx, fy, fa + lado * R.range(0.5, 1.1), R.range(...tam), R.range(3, 4.6), t + R.range(-0.1, 0.1));
  }
  folha(pinta, px, py, a, tam[1], 4, t + 0.04);
}

/** Lâmina comprida e curva, como a de uma samambaia ou de um capim alto. */
export function lamina(pinta, x, y, ang, comp, larg, curva, t) {
  let a = ang, px = x, py = y;
  const passos = Math.ceil(comp * 1.6);
  for (let i = 0; i <= passos; i++) {
    const u = i / passos, w = larg * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.88)), 0.7) * (1 - u * 0.35);
    const nx = -Math.sin(a), ny = Math.cos(a), cima = ny < 0 ? 1 : -1;
    for (let k = -w / 2; k <= w / 2; k += 0.5) {
      const lado = k * cima;
      pinta(px + nx * k, py + ny * k, t + u * 0.12 + (lado > w * 0.18 ? 0.12 : lado < -w * 0.18 ? -0.12 : -0.02));
    }
    a += curva / passos;
    px += Math.cos(a) * (comp / passos);
    py += Math.sin(a) * (comp / passos);
  }
}

/**
 * Pinheiro de pé em (x, y), em saias sobrepostas, claras em cima. lado diz de onde vem a luz (-1 da esquerda, 1 da
 * direita) e neve, de 0 a 1, quanto de cada saia está coberto. pinta(x, y, tom, nevado).
 */
export function pinheiro(pinta, x, y, alto, larg, s, { lado = -1, neve = 0 } = {}) {
  const n = Math.max(3, Math.round(alto / 9));
  for (let v = 0; v < 4 + alto / 16; v++) for (let u = -1; u <= 1; u++) pinta(x + u, y - 1 - v, 0.3, false);
  for (let v = 0; v < alto; v++) {
    const p = (v / alto) * n, i = Math.floor(p), f = p - i, w = (larg / 2) * ((i + 0.3 + 0.9 * f) / n) + 0.8 * noise(v / 1.3, s), Y = y - alto + v - Math.round(alto * 0.06);
    for (let u = Math.ceil(-w); u <= w; u++) {
      const q = u / (w + 0.5), farpa = rand(u, i, s) * 0.5, luz = 0.22 * q * lado;
      if (f > 0.75 && farpa > 0.32) continue;
      const nevado = f + farpa * 0.7 - 0.3 * q * lado < neve * (0.7 + 0.5 * rand(i, s));
      pinta(x + u, Y, nevado ? 0.62 + luz + 0.24 * (0.4 - f) : 0.62 - 0.42 * f + luz + 0.16 * (rand(u, v, s) - 0.5), nevado);
    }
  }
}

// ---------------------------------------------------------------- pedra

/**
 * Parede de pedras irregulares em fileiras. dentro(x, y) diz onde há parede; luz(x, y) soma ao tom.
 * Algumas pedras usam a rampa fria, para a parede não ficar de uma cor só.
 */
export function alvenaria(t, [x0, y0, x1, y1], dentro, { semente, pedra, fria = pedra, base = 0.52, alto = [7, 11], largo = [10, 21], junta = 0.1, luz = () => 0 }) {
  const R = new Rng(semente);
  for (let y = y0; y < y1; ) {
    const h = R.int(...alto);
    for (let x = x0 - R.int(0, largo[1]); x < x1; ) {
      const w = R.int(...largo), dt = R.range(-0.11, 0.11), r = R.chance(0.2) ? fria : pedra, trinca = R.chance(0.22) ? R.int(2, w - 3) : -1;
      for (let v = 0; v < h; v++)
        for (let u = 0; u < w; u++) {
          const X = x + u, Y = y + v;
          if (X < x0 || X >= x1 || Y >= y1 || !dentro(X, Y)) continue;
          const l = luz(X, Y), canto = (u === 0 || u === w - 2) && (v === 0 || v === h - 2);
          if (u === w - 1 || v === h - 1 || (canto && rand(X, Y, semente) < 0.7)) {
            t.px(X, Y, tom(pedra, junta + l * 0.5));
            continue;
          }
          let k = base + dt + l + 0.06 * noise2(X / 3.3, Y / 2.7, semente + 1);
          if (v === 0) k += 0.13;
          else if (v === h - 2) k -= 0.1;
          if (u === 0) k += 0.06;
          else if (u === w - 2) k -= 0.08;
          const g = rand(X, Y, semente + 2);
          if (g < 0.05) k -= 0.12;
          else if (g > 0.965) k += 0.1;
          if (trinca >= 0 && Math.abs(u - trinca - Math.round(1.6 * noise(v / 2, x + y))) < 0.5 && v < h * 0.8) k -= 0.26;
          t.px(X, Y, tom(r, k));
        }
      x += w;
    }
    y += h;
  }
}

/** O quanto (x, y) está dentro de um vão em arco: meia elipse sobre um retângulo que desce até yBase. */
export const vao = (cx, cy, rx, ry, yBase) => (x, y) => {
  const dx = (x + 0.5 - cx) / rx, dy = Math.min(0, y + 0.5 - cy) / ry;
  return y < yBase && dx * dx + dy * dy <= 1;
};

/** Aduelas: as pedras em cunha em volta de um arco, com um filete claro por fora. */
export function aduelas(t, cx, cy, rx, ry, e, n, { semente, pedra, base = 0.64, luz = () => 0, chave = true }) {
  for (let y = Math.floor(cy - ry - e - 5); y < cy; y++)
    for (let x = Math.floor(cx - rx - e - 5); x <= cx + rx + e + 5; x++) {
      const px = x + 0.5 - cx, py = y + 0.5 - cy;
      const dentro = Math.hypot(px / rx, py / ry), fora = Math.hypot(px / (rx + e), py / (ry + e));
      if (dentro < 1) continue;
      const l = luz(x, y);
      if (fora > 1) {
        const f1 = Math.hypot(px / (rx + e + 1.2), py / (ry + e + 1.2)), f2 = Math.hypot(px / (rx + e + 3.2), py / (ry + e + 3.2));
        if (f1 <= 1) t.px(x, y, tom(pedra, 0.08 + l * 0.4));
        else if (f2 <= 1) t.px(x, y, tom(pedra, base + 0.13 + l + 0.08 * noise(Math.atan2(py, px) * 14, semente)));
        continue;
      }
      const a = Math.atan2(-py / ry, px / rx) / Math.PI, i = Math.floor(a * n), f = a * n - i, arco = (Math.PI * (rx + ry + e)) / 2 / n;
      const meio = chave && n % 2 && i === (n - 1) / 2, v = (dentro - 1) / (dentro - 1 + (1 - fora));
      if (f * arco < 1.1) {
        t.px(x, y, tom(pedra, 0.08 + l * 0.4));
        continue;
      }
      let k = base + (rand(i, semente) - 0.5) * 0.2 + (meio ? 0.1 : 0) + l + 0.06 * noise2(x / 2.6, y / 2.6, semente);
      if (v < 0.16) k -= 0.18;
      else if (v > 0.84) k += 0.1;
      if ((1 - f) * arco < 1.4) k += 0.05;
      const g = rand(x, y, semente);
      if (g < 0.06) k -= 0.12;
      t.px(x, y, tom(pedra, k));
    }
}

/** Rochedo: blocos irregulares, com a face de cima clara e fendas escuras entre eles. */
export function rochas(t, [x0, y0, x1, y1], dentro, { semente, pedra, tam = [11, 9], base = 0.45, luz = () => 0 }) {
  const [tx, ty] = tam;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      if (!dentro(x, y)) continue;
      const wx = x + 2.2 * noise2(x / 6, y / 6, semente + 8), wy = y + 2.2 * noise2(x / 6, y / 6, semente + 9), gx = Math.floor(wx / tx), gy = Math.floor(wy / ty);
      let d1 = 1e9, d2 = 1e9, id = 0, cy = 0, cx = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const sx = (gx + i + 0.15 + 0.7 * rand(gx + i, gy + j, semente)) * tx, sy = (gy + j + 0.15 + 0.7 * rand(gx + i, gy + j, semente + 1)) * ty;
          const d = Math.hypot((wx - sx) / tx, (wy - sy) / ty);
          if (d < d1) ((d2 = d1), (d1 = d), (id = (gx + i) * 977 + gy + j), (cy = (wy - sy) / ty), (cx = (wx - sx) / tx));
          else if (d < d2) d2 = d;
        }
      const fenda = d2 - d1, l = luz(x, y);
      if (fenda < 0.1) {
        t.px(x, y, tom(pedra, 0.08 + l * 0.5));
        continue;
      }
      let k = base + 0.24 * (rand(id, semente + 2) - 0.5) - 0.34 * cy - 0.12 * cx + l + 0.07 * noise2(x / 2.4, y / 2, semente + 3);
      if (fenda < 0.24 && cy < 0) k += 0.1;
      t.px(x, y, tom(pedra, k));
    }
}

// ---------------------------------------------------------------- musgo, hera e cipó

/** Musgo sobre uma borda horizontal: brilho em cima, franja irregular embaixo e sombra na pedra. */
export function musgo(t, x0, x1, y, r, { semente, grosso = 3.6, sobe = 1.4, luz = () => 0, fios = 0.1 }) {
  const R = new Rng(semente);
  for (let x = x0; x < x1; x++) {
    const topo = y - Math.max(0, Math.round(sobe * (0.4 + noise(x / 4.3, semente + 2) + 0.4 * noise(x / 1.4, semente + 3))));
    const fundo = y + Math.max(1, Math.round(grosso + 2 * noise(x / 6.5, semente) + 1.5 * noise(x / 2.1, semente + 1)));
    for (let Y = topo; Y <= fundo; Y++) {
      const d = (Y - topo) / Math.max(1, fundo - topo);
      t.px(x, Y, tom(r, 0.9 - 0.62 * d + 0.12 * (rand(x, Y, semente) - 0.5) + luz(x, Y) + 0.07 * noise(x / 3, semente + 4)));
    }
    t.tinge(x, fundo + 1, r[0], 0.6);
    t.tinge(x, fundo + 2, r[0], 0.3);
    if (R.chance(fios)) cipo(t, x, fundo, R.int(3, 11), r, semente + x, 0.5 + luz(x, y));
  }
}

/**
 * Hera agarrada na parede: tufinhos sobrepostos de cima para baixo, onde peso(x, y) mais o ruído passa de 0.
 * Lança sombra na pedra e pode sair até 2 px da silhueta.
 */
export function hera(t, [x0, y0, x1, y1], peso, r, { semente, base = 0.4, luz = () => 0, tufo = [2.2, 4.2], densa = 11 }) {
  const R = new Rng(semente), tufos = [];
  for (let i = ((x1 - x0) * (y1 - y0)) / densa; i > 0; i--) {
    const x = R.range(x0, x1), y = R.range(y0, y1), q = R.range(...tufo), s = R.int(0, 9999);
    if (t.ler(x, y) && peso(x, y) + 0.75 * fbm(x / 11, y / 14, semente) + 0.2 * noise2(x / 2.4, y / 2.4, semente + 5) > 0) tufos.push({ x, y, q, s });
  }
  tufos.sort((a, b) => a.y - b.y);
  const sombra = new Set();
  for (const { x, y, q } of tufos)
    for (let dy = -q; dy <= q + 2; dy++) for (let dx = -q; dx <= q + 1; dx++) if (Math.hypot(dx - 0.5, dy - 1) <= q + 0.8) sombra.add(Math.floor(y + dy) * t.w + Math.floor(x + dx));
  for (const i of sombra) t.tinge(i % t.w, Math.floor(i / t.w), r[0], 0.5);
  for (const { x, y, q, s } of tufos) {
    const k0 = base + luz(x, y) + 0.16 * noise2(x / 13, y / 11, semente + 6) + 0.14 * (rand(s, 1) - 0.5);
    for (let dy = -Math.ceil(q); dy <= q; dy++)
      for (let dx = -Math.ceil(q); dx <= q; dx++) {
        const d = Math.hypot(dx, dy) / q, a = Math.atan2(dy, dx);
        if (d > 0.86 + 0.3 * noise(a * 2.3 + s, s)) continue;
        const v = (-dx * 0.45 - dy * 0.9) / q;
        t.px(x + dx, y + dy, tom(r, k0 + 0.3 * v + 0.12 * (rand(Math.floor(x + dx), Math.floor(y + dy), s) - 0.5) + (v > 0.55 ? 0.08 : 0)));
      }
    if (rand(s, 2) < 0.05) cipo(t, Math.floor(x), Math.floor(y + q), 4 + Math.floor(rand(s, 3) * 10), r, s, 0.4 + luz(x, y));
  }
}

/** Fio de cipó pendurado, com folhinhas alternadas. */
export function cipo(t, x, y, comp, r, semente, claro = 0.45) {
  const fase = rand(semente, 1) * TAU;
  for (let i = 0; i < comp; i++) {
    const X = x + Math.round(1.1 * Math.sin(i / 6 + fase) - 1.1 * Math.sin(fase)), Y = y + i, u = i / comp;
    t.px(X, Y, tom(r, claro * (0.75 - 0.4 * u)));
    if (i % 3 === 1 && i < comp - 1) {
      const lado = (i % 2 ? 1 : -1) * (rand(semente, i) < 0.8 ? 1 : -1);
      t.px(X + lado, Y, tom(r, claro + 0.16 - 0.25 * u));
      if (rand(semente, i, 3) < 0.6) t.px(X + lado, Y + 1, tom(r, claro - 0.05 - 0.25 * u));
      if (rand(semente, i, 4) < 0.35) t.px(X + lado * 2, Y, tom(r, claro + 0.05 - 0.25 * u));
    }
  }
}

// ---------------------------------------------------------------- madeira

/**
 * Casca de árvore. forma(x, y) devolve [atravessado 0..1, ao longo em px, largura em px] ou nada fora da madeira;
 * claro(u) é o sombreado do cilindro.
 */
export function casca(t, [x0, y0, x1, y1], forma, r, { semente, claro, luz = () => 0 }) {
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const f = forma(x, y);
      if (!f) continue;
      const [u, v, w] = f, a = u * w + 2.6 * noise(v / 21, semente) + 1.1 * noise(v / 8, semente + 1);
      const sulco = Math.abs(noise2(a / 3.1, v / 30, semente + 2)), veio = noise2(a / 1.5, v / 13, semente + 3);
      let k = claro(u) + 0.13 * veio + luz(x, y);
      if (sulco < 0.13) k -= 0.2;
      else if (sulco < 0.24) k += 0.07;
      t.px(x, y, tom(r, k));
    }
}

// ---------------------------------------------------------------- luz

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** Arredonda v para degraus, com a trama de pontos típica do pixel art na passagem de um para o outro. */
export const degrau = (v, n, x, y) => Math.floor(v * n + BAYER[((y & 3) << 2) | (x & 3)]) / n;

/** Luz de uma fonte sobre o que já está pintado, em degraus. As partes claras recebem mais. */
export function iluminar(t, lx, ly, raio, cor, forca, { degraus = 8, base = 0.25, pode = () => true } = {}) {
  for (let y = Math.floor(ly - raio); y <= ly + raio; y++)
    for (let x = Math.floor(lx - raio); x <= lx + raio; x++) {
      const c = t.ler(x, y), d = Math.hypot(x - lx, y - ly) / raio;
      if (!c || d >= 1 || !pode(x, y)) continue;
      const f = degrau((1 - d) * (1 - d), degraus, x, y) * forca, l = base + 1.1 * luma(c);
      t.px(x, y, rgb(Math.min(255, red(c) + red(cor) * f * l), Math.min(255, green(c) + green(cor) * f * l), Math.min(255, blue(c) + blue(cor) * f * l)));
    }
}

/** Desenho em texto: cada letra é uma cor, ponto é vazio. */
export function desenho(t, linhas, cores, x, y, espelho = false) {
  linhas.forEach((l, j) => [...l].forEach((ch, i) => ch !== "." && t.px(x + (espelho ? l.length - 1 - i : i), y + j, cores[ch])));
}

// ---------------------------------------------------------------- a tela do jogo

/** As 30 linhas do mapa de um andar, como "1-3/2", o segundo da fase 1-3, contando de baixo, ou "1-2-direita/1". */
export function linhasDoMapa(andar) {
  const [n, k] = andar.split("/"), linhas = readFileSync(join(RECURSOS, `mapas/${n}.txt`), "utf8").split("\n").filter((l) => l.trim());
  return linhas.slice(linhas.length - 30 * k, linhas.length - 30 * (k - 1));
}

/** O mapa de um andar: a função devolvida diz se o pixel (x, y) da imagem cai num bloco sólido, de pedra (#) ou de gelo (=). */
export function mapa(andar, blocos = "#=") {
  const linhas = linhasDoMapa(andar);
  return (x, y) => blocos.includes(linhas[Math.floor(clamp(y, 0, H - 1) / BLOCO)][Math.floor(clamp(x, 0, W - 1) / BLOCO)]);
}

/** As plataformas de um andar, em pixels: { x0, x1, y, base }, do alto para baixo. base é onde o bloco acaba embaixo. */
export function pisos(andar) {
  const linhas = linhasDoMapa(andar), cheio = (c, l) => l >= 0 && l < 30 && c >= 0 && c < 40 && "#=".includes(linhas[l][c]), lista = [];
  for (let l = 1; l < 30; l++) for (let c = 0; c < 40; c++) {
    if (!cheio(c, l) || cheio(c, l - 1)) continue;
    const c0 = c;
    let base = l;
    while (cheio(c + 1, l) && !cheio(c + 1, l - 1)) c++;
    while (cheio(c0, base)) base++;
    lista.push({ x0: c0 * BLOCO, x1: (c + 1) * BLOCO, y: l * BLOCO, base: base * BLOCO });
  }
  return lista;
}

/**
 * A massa sólida da tela: reta em cima, como o mapa manda, e irregular dos lados e embaixo.
 * acima(x, y) e abaixo(x, y) são as distâncias até a borda, em pixels, ou 0 fora da massa.
 */
export function massa(solido, { semente, lado = 1.6, desce = 4, come = 2.5, passo = 5 }) {
  const cima = new Uint16Array(W * H), baixo = new Uint16Array(W * H);
  const dentro = (x, y) => {
    const X = x + Math.round(lado * noise(y / 4.5, semente)), n = noise(x / passo, semente + 1) + 0.5 * noise(x / (passo * 0.4), semente + 2);
    return solido(X, y) ? n >= 0 || y > H - 4 || solido(X, y - n * come) : n > 0 && solido(X, y - n * desce) && y > 0;
  };
  for (let x = 0; x < W; x++) {
    for (let y = 0, n = solido(x, 0) ? 99 : 0; y < H; y++) cima[y * W + x] = n = dentro(x, y) ? n + 1 : 0;
    for (let y = H - 1, n = solido(x, H - 1) ? 99 : 0; y >= 0; y--) baixo[y * W + x] = n = cima[y * W + x] ? n + 1 : 0;
  }
  const em = (d) => (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : d[Math.floor(y) * W + Math.floor(x)]);
  return { acima: em(cima), abaixo: em(baixo) };
}

/** Peça com relevo: dentro(x, y) devolve o tom de base, ou nada fora dela. A quina de cima e da esquerda pega luz. */
export function relevo(t, [x0, y0, x1, y1], dentro, r, { brilho = 0.2, sombra = 0.2 } = {}) {
  const w = x1 - x0 + 2, h = y1 - y0 + 2, m = new Float32Array(w * h), fora = (i) => m[i] < -8;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = dentro(x + x0 - 1, y + y0 - 1) ?? -9;
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!fora(i)) t.px(x + x0 - 1, y + y0 - 1, tom(r, m[i] + (fora(i - w) || fora(i - 1) ? brilho : 0) - (fora(i + w) || fora(i + 1) ? sombra : 0)));
    }
}

/** Nuvem de bolhas sobre uma base reta: claras em cima, escuras embaixo. pinta(x, y, tom, altura) recebe tom e altura de 0 a 1. */
export function nuvem(pinta, cx, base, larg, alto, { n, semente, claro = 0.62 }) {
  const R = new Rng(semente), bolhas = [];
  for (let i = 0; i < n; i++) {
    const u = ((i + R.range(0.1, 0.9)) / n) * 2 - 1, teto = alto * (1 - u * u) ** 0.6 * R.range(0.6, 1), r = Math.max(2.5, Math.min(teto * 0.56, larg / 5) * R.range(0.8, 1.15));
    bolhas.push({ x: cx + (u * larg) / 2, y: base - teto + r, r, s: R.int(0, 9999) });
  }
  const altura = (y) => clamp((base - y) / alto), escurece = (y) => 0.3 * (1 - altura(y));
  for (const b of bolhas) for (let y = Math.floor(b.y); y < base; y++) for (let x = Math.floor(b.x - b.r); x <= b.x + b.r; x++) pinta(x, y, claro - 0.1 - escurece(y), altura(y));
  bolhas.sort((a, b) => a.y - b.y);
  for (const { x, y, r, s } of bolhas)
    for (let py = -Math.ceil(r) - 1; py <= r + 1; py++)
      for (let px = -Math.ceil(r) - 1; px <= r + 1; px++) {
        const a = Math.atan2(py, px);
        if (y + py < base && Math.hypot(px, py) <= r * (1 + 0.1 * noise(a * 3 + s, s))) pinta(x + px, y + py, claro + (0.3 * (-0.5 * px - 0.85 * py)) / r - escurece(y + py), altura(y + py));
      }
}

/** Preenche um polígono. cor pode ser uma função de (x, y). */
export function poligono(t, pontos, cor) {
  const ys = pontos.map((p) => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const xs = [];
    pontos.forEach(([ax, ay], i) => {
      const [bx, by] = pontos[(i + 1) % pontos.length], Y = y + 0.5;
      if (ay <= Y !== by <= Y) xs.push(ax + ((Y - ay) / (by - ay)) * (bx - ax));
    });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) t.px(x, y, typeof cor === "function" ? cor(x, y) : cor);
  }
}

/** Traço que passa pelos pontos, com a barriga de um cabo frouxo se houver folga. */
export function cabo(t, x0, y0, x1, y1, cor, folga = 0) {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0) + 2 * folga));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    t.px(lerp(x0, x1, u), lerp(y0, y1, u) + folga * 4 * u * (1 - u), typeof cor === "function" ? cor(i) : cor);
  }
}

/** Arco pontudo: meia largura e altura do arco sobre um retângulo que desce até yBase. */
export function ogiva(cx, cy, meia, alto, yBase) {
  const r = (alto * alto + meia * meia) / (2 * meia), dx = r - meia;
  return (x, y) => {
    const X = Math.abs(x + 0.5 - cx), Y = Math.min(0, y + 0.5 - cy);
    return y < yBase && X <= meia && Math.hypot(X + dx, Y) <= r;
  };
}

/** Curva suave que passa pelos pontos [x, y, largura], com mais ou menos `finura` pontos por pixel. */
export function curva(pontos, finura = 1) {
  const r = [];
  for (let i = 0; i < pontos.length - 1; i++) {
    const [p0, p1, p2, p3] = [pontos[Math.max(0, i - 1)], pontos[i], pontos[i + 1], pontos[Math.min(pontos.length - 1, i + 2)]];
    const n = Math.max(1, Math.ceil(finura * Math.hypot(p2[0] - p1[0], p2[1] - p1[1])));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      r.push(p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3)));
    }
  }
  return [...r, pontos.at(-1)];
}

/** forma para casca(): um tronco ou galho que segue a curva de pontos [x, y, largura]. */
export function aoLongo(pontos) {
  const c = curva(pontos), comp = [0];
  for (let i = 1; i < c.length; i++) comp.push(comp[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  return (x, y) => {
    let m = 1e9, k = 0;
    for (let i = 0; i < c.length; i += 2) {
      const d = (c[i][0] - x) ** 2 + (c[i][1] - y) ** 2;
      if (d < m) ((m = d), (k = i));
    }
    const a = c[Math.max(0, k - 3)], b = c[Math.min(c.length - 1, k + 3)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const u = ((x - c[k][0]) * -dy + (y - c[k][1]) * dx) / n / c[k][2] + 0.5;
    return u >= 0 && u <= 1 && Math.sqrt(m) <= c[k][2] / 2 + 1 ? [u, comp[k], c[k][2]] : undefined;
  };
}

/** Quadros de uma animação lado a lado, em colunas; o jogo corta de volta. quadro(i) devolve uma Tela. */
export function folhaDeQuadros(n, colunas, [x0, y0, w, h], quadro) {
  const t = new Tela(w * colunas, h * Math.ceil(n / colunas));
  for (let i = 0; i < n; i++) {
    const q = quadro(i), X = (i % colunas) * w, Y = Math.floor(i / colunas) * h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) t.d[(Y + y) * t.w + X + x] = q.ler(x0 + x, y0 + y);
  }
  return t;
}

/** Um clarão redondo, em degraus: o jogo tinge e soma onde há luz. */
const halo = () => new Tela(128, 128).cada((x, y) => {
  const f = Math.max(0, 1 - Math.hypot(x - 63.5, y - 63.5) / 63.5), v = degrau(f * f, 14, x, y);
  return v > 0 ? rgba(hex("#ffffff"), v) : 0;
});

/**
 * Grava as imagens de um andar, como "1-3/2", o nome do lugar e a lista de camadas que o jogo lê (ver Pintura.java). Uma
 * sala secreta leva também uma pista, que o mapa mostra enquanto ninguém a encontra. Com um nome de arquivo na linha de
 * comando, como previa.png, grava também uma prévia parada de cada andar: previa-1.png, previa-2.png...
 */
export function salvarCena(andar, nome, imagens, { pista, fundo, atras, frente }) {
  const pasta = join(RECURSOS, `cenario/${andar}`), lista = (camadas) => camadas.map((c) => `    ${JSON.stringify(c)}`).join(",\n");
  for (const [arquivo, t] of Object.entries(imagens)) t.salvar(join(pasta, `${arquivo}.png`));
  halo().salvar(join(RECURSOS, "cenario/halo.png"));
  writeFileSync(join(pasta, "cena.json"), `{\n  "nome": ${JSON.stringify(nome)},\n${pista ? `  "pista": ${JSON.stringify(pista)},\n` : ""}${fundo ? `  "fundo": [\n${lista(fundo)}\n  ],\n` : ""}  "atras": [\n${lista(atras)}\n  ],\n  "frente": [\n${lista(frente)}\n  ]\n}\n`);
  if (!process.argv[2]) return;
  const previa = new Tela(W, H);
  for (const c of [...atras, ...frente]) {
    const t = imagens[c.arquivo], colunas = c.colunas ?? c.quadros ?? 1;
    if (t) for (const [x, y] of c.em ?? [[c.x ?? 0, c.y ?? 0]]) sobrepor(previa, t, x, y, t.w / colunas, t.h / Math.ceil((c.quadros ?? 1) / colunas), c.soma);
  }
  previa.salvar(process.argv[2].replace(/\.png$/, `-${andar.split("/")[1]}.png`));
}

/** Cobre t com o primeiro quadro de uma imagem, respeitando a transparência, ou soma a luz dela. */
function sobrepor(t, imagem, x0, y0, l, a, soma) {
  for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) {
    const c = imagem.ler(x, y), f = (c >>> 24) / 255, X = Math.round(x0) + x, Y = Math.round(y0) + y, d = t.ler(X, Y) || 0xff000000;
    if (f > 0) t.px(X, Y, soma ? rgb(Math.min(255, red(d) + red(c) * f), Math.min(255, green(d) + green(c) * f), Math.min(255, blue(d) + blue(c) * f)) : mix(d, (c | 0xff000000) >>> 0, f));
  }
}

/** Uma cor com transparência. */
export const rgba = (c, a) => ((c & 0xffffff) | (Math.round(clamp(a) * 255) << 24)) >>> 0;

export { TAU, Rng, clamp, lerp, noise, noise2, fbm, rand, smooth, hex, mix, luma };
