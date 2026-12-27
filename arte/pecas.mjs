// Peças prontas para montar um andar: o céu, o que se vê ao longe e as plataformas em que o jogador pisa.
// As plataformas recebem um piso de pisos() e pintam em duas camadas: b, a dos blocos, que o mapa manda encher, e f, o
// fundo, onde vai o que só enfeita, como a ponta de uma ilha ou as cordas de uma prancha.

import {
  BLOCO, H, Rng, TAU, Tela, W, alvenaria, cabo, clamp, degrau, hex, lerp, mix, musgo, noise, noise2, nuvem, poligono, rampa, rand, rgba, rochas, smooth, tom,
} from "./pincel.mjs";
import { pendente } from "./encanto.mjs";

// ---------------------------------------------------------------- o céu e o que está longe

/**
 * Céu em faixas com a passagem em trama: r vai da cor do alto à do horizonte, que fica em y1. curva acima de 1 deixa o
 * escuro do alto durar mais. clarao [x, y, raio, força] puxa o tom para o do horizonte em volta de um ponto.
 */
export function ceuEmFaixas(t, r, { y1 = t.h, n = 30, curva = 1, ruido = 0.05, semente = 1, clarao } = {}) {
  return t.cada((x, y) => {
    let k = clamp(y / y1) ** curva + ruido * noise2(x / 90, y / 26, semente);
    if (clarao) k += clarao[3] * Math.exp(-(((x - clarao[0]) / clarao[2]) ** 2) - ((y - clarao[1]) / clarao[2]) ** 2);
    return tom(r, degrau(clamp(k, 0, 0.999), n, x, y));
  });
}

/** Estrelas soltas: a maioria de um pixel, algumas em cruz. pode(x, y) diz onde elas aparecem. */
export function estrelado(t, n, cores, { semente = 1, y1 = H, grandes = 0.07, pode = () => true } = {}) {
  const r = rampa(...cores);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rand(i, semente) * t.w), y = Math.floor(rand(i, semente + 1) ** 1.3 * y1), c = r[Math.floor(rand(i, semente + 2) * r.length)], a = 0.35 + 0.65 * rand(i, semente + 3);
    if (!pode(x, y)) continue;
    t.px(x, y, mix(t.ler(x, y), c, a));
    if (rand(i, semente + 4) < grandes) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.px(x + u, y + v, mix(t.ler(x + u, y + v), c, 0.45));
  }
}

/** Um disco no céu: lua com manchas ou sol liso, com o clarão em volta em degraus. */
export function disco(t, cx, cy, raio, r, { semente = 1, halo = 2.4, forca = 0.5, manchas = 0.22, luz = [-0.5, -0.6] } = {}) {
  const R = raio * halo;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / raio, c = t.ler(x, y);
    if (d > 1) { const f = degrau(forca * clamp(1 - (d - 1) / (halo - 1)) ** 2, 9, x, y); if (c && f > 0) t.px(x, y, mix(c, r.at(-2), f)); continue; }
    const u = (x + 0.5 - cx) / raio, v = (y + 0.5 - cy) / raio, m = noise2(x / (raio * 0.42), y / (raio * 0.36), semente) + 0.5 * noise2(x / (raio * 0.18), y / (raio * 0.16), semente + 1);
    t.px(x, y, tom(r, degrau(clamp(0.78 + 0.2 * (u * luz[0] + v * luz[1]) - (manchas && m > 0.2 ? manchas * clamp((m - 0.2) * 3) : 0) - 0.12 * d ** 6, 0, 0.999), r.length * 2, x, y)));
  }
}

/** A linha de uma serra: quanto mais passos, mais recortada. */
export const recorte = (y, alto, semente, passo = 60) => (x) => y - alto * (0.55 + 0.75 * noise(x / passo, semente) + 0.34 * noise(x / (passo * 0.36), semente + 1) + 0.12 * noise(x / (passo * 0.1), semente + 2));

/** Uma serra: encostas claras de um lado e escuras do outro, sumindo na névoa embaixo. linha é um recorte(). */
export function cordilheira(t, linha, r, { semente, y1 = H, lado = -1, nevoa = 0.4, fundo = 90, neve } = {}) {
  for (let x = 0; x < t.w; x++) {
    const topo = Math.round(linha(x));
    for (let y = Math.max(0, topo); y < y1; y++) {
      const v = y - topo, q = noise2(x / 15 + v / 26, v / 34 - x / 60, semente) + 0.5 * noise2(x / 6 + v / 9, v / 13, semente + 1), dobra = q * lado > 0.02 ? 0.62 : 0.3;
      const k = lerp(dobra + 0.12 * q - 0.08 * smooth(0, 50, v), 0.98, nevoa * smooth(8, fundo, v));
      const branco = neve && v < neve[1] * (0.5 + 0.5 * noise(x / 9, semente + 3) + 0.4 * noise(x / 3, semente + 4));
      t.px(x, y, branco ? tom(neve[0], degrau(q * lado > 0.02 ? 0.85 : 0.45, 5, x, y)) : tom(r, degrau(clamp(k, 0, 0.999), r.length * 3, x, y)));
    }
  }
}

/** Um mar de nuvens: fileiras que se cobrem, cada vez maiores e mais claras. linhas: [y, alto, tom de base]. */
export function marDeNuvens(t, r, linhas, semente, { larg = [70, 130], falta = 0 } = {}) {
  linhas.forEach(([y, alto, claro], j) => {
    const R = new Rng(semente + j * 31);
    if (!falta) for (let Y = Math.floor(y); Y < t.h; Y++) for (let x = 0; x < t.w; x++) t.px(x, Y, tom(r, clamp(0.36 + claro + 0.12 * noise2(x / 30, Y / 8, semente + j), 0, 0.999)));
    for (let x = -30; x < t.w + 40; ) {
      const l = R.range(...larg);
      if (!R.chance(falta)) nuvem((X, Y, k) => t.px(X, Y, tom(r, clamp(k + claro, 0, 0.999))), x + l / 2, y + 6 + R.range(-3, 3), l, alto * R.range(0.7, 1.1), { n: 7, semente: R.int(0, 9999), claro: 0.6 });
      x += l * 0.62;
    }
  });
}

/** Feixes de luz que descem de um ponto, para somar por cima. feixes: [ângulo, largura, força]. */
export const feixes = ([ox, oy], lista, cor, { alcance = 460, forca = 0.2, semente = 1 } = {}) => new Tela(W, H).cada((x, y) => {
  const a = Math.atan2(x - ox, y - oy), d = Math.hypot(x - ox, y - oy) / alcance;
  let f = 0;
  for (const [c, l, k] of lista) f += k * Math.max(0, 1 - ((a - c) / l) ** 2);
  f = degrau(f * smooth(1, 0.2, d) * (0.75 + 0.25 * noise(a * 80, semente)), 6, x, y);
  return f > 0 ? rgba(cor, Math.min(forca, f * forca)) : 0;
});

/** Escurece as beiras da tela, para o olho ir ao meio. */
export const vinheta = (t, cor, forca = 0.5, meio = [W / 2, H / 2]) => t.cada((x, y, c) => (c ? mix(c, cor, degrau(forca * smooth(0.55, 1.25, Math.hypot((x - meio[0]) / 250, (y - meio[1]) / 200)), 8, x, y)) : 0));

// ---------------------------------------------------------------- plataformas

/** A sombra que uma plataforma faz no que está atrás dela. */
export function sombraDe(f, { x0, x1, base }, forca = 0.3, alto = 14, cor = hex("#04050a")) {
  for (let v = 0; v < alto; v++) for (let x = x0 + 1; x < x1 + 3; x++) f.tinge(x, base + v, cor, degrau(forca * (1 - v / alto), 6, x, v));
}

/** Uma ilha solta no ar: pedra em cima de uma ponta que some embaixo, com capim, neve ou musgo na cor de topo. */
export function ilha(b, f, { x0, x1, y, base }, { pedra, topo, semente, ponta = 34, tam = [12, 10], claro = 0.5, lamina = 5, franja = 3.4 }) {
  const dentro = (x, Y) => Y >= y && Y < base + 2 * noise(x / 6, semente) && x >= x0 + 1 + 1.6 * noise(Y / 4, semente + 1) && x < x1 - 1 + 1.6 * noise(Y / 4, semente + 2);
  if (ponta) rochas(f, [x0, base - 4, x1, base + ponta + 6], pendente(x0 + 2, x1 - 2, base - 4, ponta, semente + 5), { semente: semente + 6, pedra, tam, base: claro - 0.12, luz: (x, Y) => 0.12 * smooth(x1, x0, x) - 0.3 * smooth(0, ponta, Y - base) });
  rochas(b, [x0, y, x1, base + 3], dentro, { semente, pedra, tam, base: claro, luz: (x, Y) => 0.14 * smooth(x1, x0, x) + 0.16 * smooth(9, 0, Y - y) - 0.14 * smooth(6, 24, Y - y) });
  if (!topo) { for (let x = x0 + 2; x < x1 - 2; x++) if (rand(x, y, semente) < 0.86) b.px(x, y, tom(pedra, 0.94)); return; }
  musgo(b, x0, x1, y, topo, { semente: semente + 9, grosso: franja, sobe: 1.2, fios: 0.05 });
  for (let x = x0 + 1; x < x1 - 1; x++) if (rand(x, semente, 7) < lamina / 14) { const h = 2 + Math.floor(rand(x, semente, 8) * lamina), d = rand(x, semente, 9) < 0.5 ? -1 : 1; for (let v = 0; v < h; v++) b.px(x + (v > h * 0.6 ? d : 0), y - 1 - v, tom(topo, 0.5 + (0.45 * v) / h)); }
}

/** Uma laje de pedra talhada, com a borda clara e mísulas que a prendem ao fundo. */
export function laje(b, f, { x0, x1, y, base }, { pedra, fria = pedra, semente, misulas = true, claro = 0.5, luz = () => 0, moldura = 4 }) {
  alvenaria(b, [x0, y + moldura, x1, base], () => true, { semente, pedra, fria, base: claro, alto: [9, 11], largo: [13, 21], luz: (x, Y) => luz(x, Y) - 0.16 * smooth(8, 24, Y - y) });
  for (let v = 0; v < moldura; v++) for (let x = x0; x < x1; x++) { const lasca = rand(Math.floor(x / 3), semente, 3) < 0.09; b.px(x, y + v, tom(pedra, clamp([0.92, 0.8, 0.7, 0.24][Math.min(3, v)] + luz(x, y) * 0.6 - (lasca ? 0.24 : 0) + 0.05 * noise(x / 3, semente)))); }
  for (const [x, Y] of [[x0, base - 1], [x0, base - 2], [x0 + 1, base - 1], [x1 - 1, base - 1], [x1 - 1, base - 2], [x1 - 2, base - 1], [x0, y], [x1 - 1, y]]) b.px(x, Y, 0);
  if (!misulas) return;
  const n = x1 - x0 > 70 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const cx = Math.round(lerp(x0 + 9, x1 - 9, i / (n - 1)));
    for (let v = 0; v < 17; v++) { const m = v < 4 ? 5 : 5 * (1 - ((v - 4) / 13) ** 1.4); for (let u = Math.ceil(-m); u <= m; u++) f.px(cx + u, base + v, tom(pedra, clamp(claro - 0.1 - 0.05 * u - 0.012 * v + (v === 0 || v === 4 ? -0.2 : 0) + luz(cx, base)))); }
  }
}

/** Uma prancha de madeira com travessas em X. cordas sobem até ate; sem elas, dois braços a escoram por baixo. */
export function prancha(b, f, { x0, x1, y, base }, { madeira, semente, corda, ate = -1, ferro = madeira, luz = 0 }) {
  const l = x1 - x0, a = base - y;
  for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) {
    const veio = 0.08 * noise2(u / 9, v / 1.2, semente);
    let k = 0.12 + veio * 0.4; // o vão escuro entre as travessas
    const diag = Math.min(Math.abs(((u / (l / 2)) % 1) - (v - 5) / (a - 9)), Math.abs(((u / (l / 2)) % 1) - 1 + (v - 5) / (a - 9))) * (l / 2);
    if (diag < 2.2) k = 0.46 + veio;
    if (u < 4 || u >= l - 4 || Math.abs(u - l / 2) < 2) k = 0.52 + veio - (u >= l - 4 ? 0.1 : 0);
    if (v >= a - 4) k = v === a - 1 ? 0.2 : 0.44 + veio;
    if (v < 5) { const t = Math.floor((u + 3 * rand(semente, 1)) / 14); k = [0.9, 0.76, 0.66, 0.5, 0.14][v] + 0.16 * (rand(t, semente, 2) - 0.5) + veio; if (Math.floor((u + 1 + 3 * rand(semente, 1)) / 14) !== t && v < 4) k = 0.16; }
    b.px(x0 + u, y + v, tom(madeira, clamp(k + luz, 0, 0.999)));
  }
  for (const u of [2, l - 3]) b.px(x0 + u, y + 8, tom(ferro, 0.95));
  if (corda) for (const x of [x0 + 5, x1 - 6]) for (let Y = ate; Y < y; Y++) { f.px(x, Y, tom(corda, (Y + x) % 4 < 2 ? 0.75 : 0.45)); f.px(x + 1, Y, tom(corda, (Y + x) % 4 < 2 ? 0.4 : 0.2)); }
  else for (const [x, d] of [[x0 + 6, 1], [x1 - 7, -1]]) for (let v = 0; v < 20; v++) for (let u = 0; u < 4; u++) f.px(x + d * Math.floor(v * 0.7) + u, base + v, tom(madeira, 0.42 - 0.07 * u - v * 0.008));
}

/** Um telhado: fiadas de telhas arredondadas que se cobrem, com a cumeeira clara. */
export function telhado(b, { x0, x1, y, base }, { telha, semente, beiral = 3, claro = 0.55 }) {
  for (let Y = y; Y < base; Y++) for (let x = x0; x < x1; x++) {
    const v = Y - y, fila = Math.floor((v - 3) / 7), q = (v - 3) % 7, u = (x + (fila % 2) * 4 + 80) % 8, m = Math.floor((x + (fila % 2) * 4 + 80) / 8);
    let k = v < 3 ? 0.95 - 0.16 * v : claro + 0.18 * (rand(m, fila, semente) - 0.5) + 0.12 * (1 - q / 6) - (u === 0 ? 0.24 : 0) - (q === 6 || (q === 5 && (u < 2 || u > 6)) ? 0.32 : 0);
    if (v === 3) k = 0.16;
    if (Y >= base - beiral) k = [0.36, 0.2, 0.08][Math.min(2, Y - base + beiral)];
    b.px(x, Y, tom(telha, clamp(k, 0, 0.999)));
  }
}

/** Um sino de bronze pendurado em (cx, y), tombado de ang radianos: meia é a meia largura da boca. */
export function sino(t, cx, y, meia, alto, r, ang = 0) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let Y = -4; Y < alto + 14; Y++) for (let X = -meia - 12; X <= meia + 12; X++) {
    const u = X * c + Y * s, v = Y * c - X * s, q = v / alto, m = meia * (q < 0.12 ? Math.sqrt(clamp(q / 0.12)) * 0.42 : 0.42 + 0.2 * smooth(0.12, 0.6, q) + 0.38 * smooth(0.6, 1, q) ** 1.6), badalo = Math.hypot(u - meia * 0.12, v - alto * 1.04) < meia * 0.15;
    if (q < 0 || q > 1 || Math.abs(u) > m) { if (badalo && q > 1) t.px(cx + X, y + Y, tom(r, 0.3)); else if (q < 0 && Math.abs(u) < 3) t.px(cx + X, y + Y, tom(r, 0.5)); continue; }
    const w = u / m, faixa = Math.abs(q - 0.3) < 0.02 || Math.abs(q - 0.72) < 0.015 || q > 0.95;
    t.px(cx + X, y + Y, tom(r, clamp(0.36 + 0.34 * Math.cos((w + 0.45) * 1.5) - 0.3 * smooth(0.3, 1, w) + (faixa ? 0.14 : 0) + (w > -0.62 && w < -0.46 ? 0.22 : 0) + 0.05 * noise2(u / 5, v / 5, 9), 0, 0.999)));
  }
}

/** Um balão de gomos coloridos, com o cesto pendurado. (cx, cy) é o meio do pano. */
export function balao(t, cx, cy, raio, gomos, cesto) {
  for (let y = -raio; y < raio * 1.4; y++) for (let x = -raio; x <= raio; x++) {
    const v = y / raio, m = v < 0.1 ? Math.sqrt(Math.max(0, 1 - v * v)) : 0.995 * (1 - 0.8 * smooth(0.1, 1.5, v)), u = (x + 0.5) / (raio * m);
    if (Math.abs(u) > 1) continue;
    const g = (Math.asin(u) / Math.PI + 0.5) * 7, i = Math.floor(g), q = g - i, faixa = v > -0.16 && v < 0.16;
    t.px(cx + x, cy + y, tom(gomos[faixa ? (i + 1) % gomos.length : i % gomos.length], clamp(0.62 - 0.28 * u - 0.2 * v + 0.12 * Math.sin(q * Math.PI) - (q < 0.09 ? 0.16 : 0) - (v > 1.2 ? 0.2 : 0), 0, 0.999)));
  }
  const y0 = cy + Math.round(raio * 1.4), a = Math.round(raio * 0.42), l = Math.round(raio * 0.24);
  for (const d of [-1, 1]) for (let v = 0; v < a; v++) t.px(cx + d * (l * 0.9), y0 + v, tom(cesto, 0.3));
  for (let v = 0; v < l * 1.3; v++) for (let u = -l; u <= l; u++) t.px(cx + u, y0 + a + v, tom(cesto, v < 2 ? 0.9 : 0.56 - (0.2 * u) / l + ((u + v) % 3 === 0 ? -0.14 : 0)));
}

/** Uma corrente de elos, de cima para baixo. */
export function elos(t, x, y0, y1, r) {
  for (let y = y0; y < y1; y++) { const q = (y - y0) % 6; if (q < 4) { t.px(x - 1, y, tom(r, 0.7)); t.px(x + 1, y, tom(r, 0.34)); if (q === 0 || q === 3) t.px(x, y, tom(r, 0.55)); } else t.px(x, y, tom(r, 0.85)); }
}

export { cabo, poligono, BLOCO, TAU };
