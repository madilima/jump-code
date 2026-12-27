// O gelo e a neve do quarto mundo: paredes de geleira, placas em que se escorrega, pingentes, aurora e janelas acesas.

import {
  H, TAU, Tela, W, clamp, degrau, folhaDeQuadros, hex, lerp, mapa, mix, noise, noise2, pisos, rampa, rand, rgba, smooth, tom,
} from "./pincel.mjs";
import { ilha } from "./pecas.mjs";

export const GELO = rampa("#0c2146", "#17396c", "#255a96", "#3c82ba", "#64aed8", "#9cd6ee", "#d4f2fc", "#ffffff");
export const NEVE = rampa("#3c5486", "#587aac", "#82a4cc", "#aecae6", "#d6e8f6", "#f2faff", "#ffffff");

/** Parede de geleira: facetas altas e lascadas, com as quinas claras e riscos de luz por dentro. */
export function geleira(t, [x0, y0, x1, y1], dentro, { gelo = GELO, semente, tam = [17, 38], claro = 0.42, luz = () => 0 }) {
  const [tx, ty] = tam;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (!dentro(x, y)) continue;
    const X = x + y * 0.22, gx = Math.floor(X / tx), gy = Math.floor(y / ty);
    let d1 = 9, d2 = 9, id = 0, dx = 0, dy = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const sx = (gx + i + 0.1 + 0.8 * rand(gx + i, gy + j, semente)) * tx, sy = (gy + j + 0.1 + 0.8 * rand(gx + i, gy + j, semente + 1)) * ty, d = Math.abs(X - sx) / tx + Math.abs(y - sy) / ty;
      if (d < d1) ((d2 = d1), (d1 = d), (id = (gx + i) * 977 + gy + j), (dx = (X - sx) / tx), (dy = (y - sy) / ty)); else if (d < d2) d2 = d;
    }
    const quina = d2 - d1, k = claro + 0.34 * (rand(id, semente + 2) - 0.5) - 0.2 * dx - 0.14 * dy + (quina < 0.07 ? 0.2 : 0) + (noise2((x + y * 0.5) / 2.4, y / 40, semente + 3) > 0.5 ? 0.09 : 0) + luz(x, y);
    t.px(x, y, tom(gelo, clamp(degrau(k, 24, x, y), 0, 0.999)));
  }
}

/** Pingentes de gelo pendurados numa beira, de x0 a x1. */
export function pingentes(t, x0, x1, y, alto, { gelo = GELO, semente, denso = 0.55 }) {
  for (let x = x0 + 1; x < x1 - 1; x += 2 + Math.floor(3 * rand(x, semente))) {
    if (rand(x, semente, 1) > denso) continue;
    const h = Math.round(alto * (0.25 + 0.8 * rand(x, semente, 2) ** 1.6)), m = h > alto * 0.5 ? 2.4 : 1.5;
    for (let v = 0; v < h; v++) for (let u = 0; u < Math.max(1, m * (1 - v / h) + 0.4); u++) t.px(x + u, y + v, tom(gelo, clamp(0.92 - 0.26 * u - 0.36 * (v / h), 0, 0.999)));
  }
}

/** Neve acumulada numa beira: sobe um pouco acima de y e escorre em pontas arredondadas. */
export function neveSobre(t, x0, x1, y, { semente, grosso = 4, sobe = 1.6, neve = NEVE } = {}) {
  for (let x = x0; x < x1; x++) {
    const beira = Math.min(1, (x - x0 + 1) / 4, (x1 - x) / 4), topo = Math.round(y - sobe * (0.5 + 0.5 * noise(x / 9, semente)) * beira), pinga = noise(x / 3.6, semente + 1), fim = y + grosso * (0.55 + 0.4 * noise(x / 8, semente + 2)) + (pinga > 0.2 ? 5 * (pinga - 0.2) * (grosso / 4) : 0);
    for (let Y = topo; Y < fim; Y++) t.px(x, Y, tom(neve, clamp(0.99 - 0.5 * ((Y - topo) / Math.max(3, fim - topo)) - (Y + 1 >= fim ? 0.22 : 0), 0, 0.999)));
  }
}

/** Uma placa de gelo, em que se escorrega: tampo branco e liso, corpo de vidro azul com reflexos tombados e pingentes embaixo. */
export function placa(b, f, { x0, x1, y, base }, { gelo = GELO, semente, ponta = 18, claro = 0.5 } = {}) {
  for (let Y = y; Y < base; Y++) for (let x = x0; x < x1; x++) {
    const v = Y - y, a = base - y, quebra = v > 2 && (x - x0 < 1.6 * noise(Y / 3, semente) + 0.6 || x1 - x < 1.6 * noise(Y / 3, semente + 1) + 1.2);
    if (quebra || (Y === base - 1 && rand(x, semente, 3) < 0.4)) continue;
    const reflexo = ((x - x0 + v * 0.8 + 20 * rand(semente, 4)) % 23) / 23, k = v < 2 ? 0.98 : v < 4 ? 0.8 : claro + 0.16 - 0.34 * (v / a) + (reflexo < 0.16 ? 0.22 : reflexo > 0.26 && reflexo < 0.32 ? 0.12 : 0) + 0.1 * noise2(x / 5, Y / 4, semente + 2) - 0.08 * ((x - x0) / (x1 - x0));
    b.px(x, Y, tom(gelo, clamp(k, 0, 0.999)));
  }
  if (ponta) pingentes(f, x0 + 1, x1 - 1, base - 1, ponta, { gelo, semente: semente + 5, denso: 0.7 });
}

/** Uma ilha de pedra com neve em cima e pingentes na beira de baixo. */
export function nevada(b, f, p, { pedra, neve = NEVE, gelo = GELO, semente, ponta = 26, tam = [13, 10], claro = 0.5, grosso = 5, frio = 9 }) {
  ilha(b, f, p, { pedra, semente, ponta, tam, claro });
  neveSobre(b, p.x0, p.x1, p.y, { semente: semente + 11, grosso, neve });
  if (frio) pingentes(f, p.x0 + 2, p.x1 - 2, p.base, frio, { gelo, semente: semente + 12, denso: 0.4 });
}

/** A aurora: cortinas de luz com riscos que sobem. cortinas: [y, altura, semente, cor de baixo, cor de cima, força]. */
export function aurora(t, cortinas) {
  for (const [y0, a, s, baixo, cima, forca] of cortinas) for (let x = 0; x < t.w; x++) {
    const c = y0 + 0.22 * a * Math.sin(x / 74 + s * 2.2) + 0.12 * a * noise(x / 34, s), risco = 0.5 + 0.5 * noise(x / 6, s + 1), onda = 0.55 + 0.45 * Math.sin(x / 47 + s);
    for (let v = 0; v < a; v++) {
      const y = Math.round(c - v), q = v / a, f = degrau(clamp((v < 6 ? v / 6 : (1 - q) ** 1.4) * (0.3 + 0.66 * risco) * onda) * forca, 9, x, Math.abs(y));
      if (f > 0) t.tinge(x, y, mix(hex(baixo), hex(cima), q), f);
    }
  }
}

/** Uma janela acesa, com caixilho e neve no peitoril. Devolve a luz que ela faz. */
export function janela(t, cx, cy, l, a, { moldura, semente, cores = ["#ffe9a8", "#ffc05c", "#e8883c"], neve = NEVE }) {
  for (let v = -a - 1; v <= a + 1; v++) for (let u = -l - 1; u <= l + 1; u++) {
    const fora = Math.abs(u) > l || Math.abs(v) > a, cruz = u === 0 || v === -Math.round(a * 0.2);
    t.px(cx + u, cy + v, fora ? moldura[1] : cruz ? moldura[2] : hex(cores[clamp(Math.floor((v / a + 1) * 0.9 + 0.5 * rand(Math.round(u / 3), Math.round(v / 3), semente)), 0, 2)]));
  }
  for (let u = -l - 2; u <= l + 2; u++) for (let v = 0; v < 2 + (rand(u, semente) > 0.5); v++) t.px(cx + u, cy + a + 1 + v, tom(neve, 0.95 - 0.2 * v));
  return [cx, cy, 2.2 * (l + a)];
}

/** Parede de tábuas ou de toras, de cima a baixo, com neve presa nas emendas. */
export function tabuado(t, [x0, y0, x1, y1], { madeira, semente, alto = 7, claro = 0.44, luz = () => 0, dentro = () => true, neve }) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (!dentro(x, y)) continue;
    const i = Math.floor((y - y0) / alto), q = (y - y0) % alto, c = Math.floor((x + 37 * rand(i, semente)) / 46), emenda = Math.floor((x + 1 + 37 * rand(i, semente)) / 46) !== c;
    const k = claro + 0.14 * (rand(i, c, semente) - 0.5) + 0.16 * (1 - q / alto) - (q === alto - 1 || emenda ? 0.26 : 0) + 0.1 * noise2(x / 13, y / 1.3, semente + 1) + luz(x, y);
    t.px(x, y, neve && q === 0 && noise(x / 6, i, semente) > 0.35 ? tom(neve, 0.6) : tom(madeira, clamp(k, 0, 0.999)));
  }
}

/** A nevasca: riscos brancos tombados que correm de um lado para o outro em quatro quadros. lado 1 vai para a direita. */
export const nevasca = (semente, { n = 210, lado = 1, forca = 0.5, comp = [8, 26], cai = 0.24 } = {}) => folhaDeQuadros(4, 2, [0, 0, W, H], (i) => {
  const t = new Tela(W, H);
  for (let j = 0; j < n; j++) {
    const c = lerp(...comp, rand(j, semente)), y0 = rand(j, semente, 1) * H, x0 = (rand(j, semente, 2) + i / 4) * W, a = forca * (0.3 + 0.7 * rand(j, semente, 3));
    for (let u = 0; u < c; u++) t.px(lado > 0 ? (x0 + u) % W : W - 1 - ((x0 + u) % W), (y0 + (u + (i * W) / 4) * cai) % H, rgba(hex("#f2faff"), a * Math.sin((Math.PI * (u + 1)) / (c + 1))));
  }
  return t;
});

/** Neve caindo devagar, como uma camada de partículas. */
export const nevando = (n, semente, { vx = -6, vy = 18, tamanho = [1, 2], area = [-20, -10, 520, 380] } = {}) => ({ tipo: "particulas", n, semente, area, vx, vy, balanco: [10, 5], tamanho, cores: ["ffffff", "d6e8f6", "aecae6"] });

/** Um caco de gelo solto no ar, para enfeitar ao longe: um losango de duas faces. */
export function caco(t, cx, cy, meia, alto, { gelo = GELO, semente, claro = 0.5, some } = {}) {
  const torto = (rand(semente, 1) - 0.5) * meia, dobra = (rand(semente, 2) - 0.5) * meia * 0.8;
  for (let v = -alto; v <= alto; v++) {
    const q = v < 0 ? 1 + v / alto : 1 - v / alto, m = meia * q ** 0.8, c = cx + (torto * v) / alto;
    for (let u = Math.ceil(-m); u <= m; u++) { const k = claro + (u < dobra * q ? 0.2 : -0.14) + (Math.abs(u - dobra * q) < 0.7 ? 0.16 : 0) - 0.12 * (v / alto), cor = tom(gelo, clamp(k, 0, 0.999)); t.px(c + u, cy + v, some ? mix(cor, some[0], some[1]) : cor); }
  }
}

/** Fumaça de chaminé em seis quadros, subindo e se desmanchando. */
export const fumaca = (cor, semente, { larg = 40, alto = 70 } = {}) => folhaDeQuadros(6, 6, [0, 0, larg, alto], (i) => new Tela(larg, alto).cada((x, y) => {
  const q = 1 - y / alto, c = larg / 2 + larg * 0.2 * Math.sin(q * 4 + (TAU * i) / 6) * q, m = 3 + larg * 0.3 * q, d = Math.abs(x - c) / m, f = degrau(0.7 * smooth(1, 0.3, d) * smooth(1, 0.5, q) * (0.6 + 0.6 * noise2(x / 7, (y + (alto * i) / 6) / 8, semente)), 5, x, y);
  return f > 0 ? rgba(hex(cor), Math.min(0.7, f)) : 0;
}));

/** As plataformas soltas de um andar, com gelo: true nas que escorregam. As que tocam a beira ou são grandes ficam de fora. */
export function soltas(andar, { largo = 84, alto = 40 } = {}) {
  const gelado = mapa(andar, "=");
  return pisos(andar).filter((p) => p.x1 - p.x0 <= largo && p.base - p.y <= alto).map((p) => ({ ...p, gelo: gelado(p.x0 + 1, p.y + 1) }));
}

/** Um lampião pendurado por um gancho em (x, y). Devolve a luz que ele faz. */
export function lampiao(t, x, y, { ferro, raio = 34 } = {}) {
  const f = ferro ?? GELO;
  ["..k..", ".kkk.", "kaaak", "kabak", "kabak", "kaaak", ".kkk."].forEach((l, v) => [...l].forEach((c, u) => c !== "." && t.px(x - 2 + u, y + 3 + v, c === "k" ? f[1] : hex(c === "b" ? "#fff6d0" : "#ffc25c"))));
  for (let v = 0; v < 3; v++) t.px(x, y + v, f[2]);
  return [x, y + 6, raio];
}
