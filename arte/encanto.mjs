// O que os cenários do mundo 3 têm em comum: cristais, cogumelos, plantas que brilham, fios d'água e espelhos d'água.

import { Rng, TAU, Tela, W, clamp, curva, degrau, folhaDeQuadros, hex, mix, noise, noise2, poligono, rand, rgba, smooth, tom } from "./pincel.mjs";

/** Um cristal lapidado, de pé em (x, y), com três faces e a ponta clara. inclina diz quanto ele tomba, de -1 a 1. */
export function cristal(t, x, y, alto, larg, r, { inclina = 0, semente = 1 } = {}) {
  const meia = larg / 2, ponta = larg * 0.95;
  for (let v = 0; v < alto; v++) {
    const m = meia * (v < ponta ? (v + 0.6) / ponta : 1) * (v > alto - 4 ? 0.86 : 1), cx = x + inclina * (alto - v);
    for (let u = Math.ceil(cx - m); u < cx + m; u++) {
      const q = (u + 0.5 - cx) / m, face = q < -0.38 ? 0.62 : q < 0.34 ? 0.84 : 0.4, risco = noise2(u / 2.2 - v / 5, v / 7, semente) > 0.42 ? 0.1 : 0;
      t.px(u, y - alto + v, tom(r, clamp(face + risco - 0.34 * (v / alto) ** 2 + (Math.abs(q + 0.38) * m < 0.6 ? 0.22 : 0) + (v < ponta && q < 0.34 ? 0.12 : 0), 0, 0.999)));
    }
  }
}

/** Um punhado de cristais que saem do mesmo ponto: o do meio é o maior. */
export function druza(t, x, y, alto, r, semente, n = 5) {
  const R = new Rng(semente);
  for (let i = n - 1; i >= 0; i--) {
    const s = i === 0 ? 0 : i % 2 ? -1 : 1, k = Math.ceil(i / 2), a = i === 0 ? alto : alto * R.range(0.72, 0.9) * 0.66 ** (k - 0.4);
    cristal(t, x + s * k * alto * 0.13, y, a, Math.max(4, a * R.range(0.28, 0.36)), r, { inclina: s * (0.2 + 0.2 * k), semente: semente + i });
  }
}

/**
 * Um cogumelo de pé em (x, y). copa: [meia largura, altura]; bico levanta o meio do chapéu; torto entorta o pé. pinta
 * recebe (x, y, tom, parte), com a parte "copa", "laminas" ou "pe". Devolve o meio da copa.
 */
export function cogumelo(pinta, x, y, alto, [rx, ry], { pe = 5, bico = 0.3, torto = 0, semente = 1, aba = 0.24 } = {}) {
  const topo = y - alto, cx = (v) => x + torto * Math.sin(Math.PI * clamp(v / alto) ** 1.2);
  for (let v = 0; v < alto; v++) {
    const l = pe * (0.62 + 0.5 * (v / alto) ** 2 + 0.3 * smooth(6, 0, v)), c = cx(alto - v);
    for (let u = Math.ceil(-l); u < l; u++) pinta(c + u, topo + v, 0.52 - 0.34 * (u / l) + (noise2(u / 1.4, v / 9, semente) > 0.3 ? 0.1 : 0) - 0.26 * smooth(12, 0, v), "pe");
  }
  const c = cx(alto);
  for (let u = Math.ceil(-rx); u < rx; u++) {
    const q = Math.abs(u / rx), cai = aba * ry * q ** 3, h = ry * (Math.sqrt(1 - q * q) * (1 - bico) + bico * (1 - q) ** 1.6);
    for (let v = 0; v < h + cai; v++) {
      const k = v / Math.max(1, h);
      pinta(c + u, topo + cai - v, 0.3 + 0.46 * k - 0.2 * (u / rx) + 0.07 * noise2(u / 5, v / 3, semente + 1) - (v < 2 ? 0.16 : 0), "copa");
    }
    const fundo = ry * 0.24 * Math.sqrt(1 - q * q);
    for (let v = 1; v <= fundo; v++) pinta(c + u, topo + cai * 0.7 + v, 0.34 - 0.2 * (v / fundo) + ((u * 7) % 13 < 4 ? 0.14 : 0), "laminas");
  }
  return [Math.round(c), Math.round(topo - ry / 2)];
}

/** Um ramo que termina enrolado, como broto de samambaia. gira é para que lado e quantas voltas ele dá. */
export function voluta(pinta, x, y, alto, { gira = 1, grosso = 2.4, inclina = 0, semente = 1 } = {}) {
  const raio = alto * 0.24, s = Math.sign(gira), pontos = [];
  for (let k = 0; k <= 10; k++) pontos.push([x + inclina * alto * (k / 10) ** 2 - s * raio * Math.sin((Math.PI * k) / 20) * 0.4, y - (alto - raio) * (k / 10), grosso * (1 - 0.3 * (k / 10))]);
  const [cx, cy] = [pontos[10][0] + s * raio, pontos[10][1]];
  for (let k = 1; k <= 26; k++) { const a = (k / 26) * TAU * Math.abs(gira), r = raio * (1 - 0.82 * (k / 26)); pontos.push([cx - s * r * Math.cos(a), cy - r * Math.sin(a), grosso * (0.7 - 0.36 * (k / 26))]); }
  curva(pontos).forEach(([px, py, g], i) => { for (let v = -g; v <= g; v += 0.5) for (let u = -g; u <= g; u += 0.5) if (u * u + v * v <= g * g) pinta(px + u, py + v, 0.55 - 0.24 * (u + v) / g + 0.1 * noise(i / 6, semente)); });
}

/** Coral ou planta de galhos arredondados, que sobe de (x, y) abrindo em leque. */
export function coral(pinta, x, y, alto, { semente, n = 6, abre = 1, grosso = 1.7 }) {
  const R = new Rng(semente);
  for (let i = 0; i < n; i++) {
    let a = -Math.PI / 2 + abre * (((i + 0.5) / n) * 2 - 1) * R.range(0.7, 1), px = x + (i - n / 2) * 1.2, py = y;
    const comp = alto * R.range(0.6, 1), torce = R.range(-0.05, 0.05);
    for (let d = 0; d < comp; d++) {
      const g = grosso * (1 - 0.35 * (d / comp)) + (d > comp - 2.5 ? 0.7 : 0);
      for (let v = -g; v <= g; v += 0.5) for (let u = -g; u <= g; u += 0.5) if (u * u + v * v <= g * g) pinta(px + u, py + v, 0.28 + 0.5 * (d / comp) - 0.16 * (u / g));
      a += torce + 0.05 * Math.sin(d / 3 + i);
      px += Math.cos(a);
      py += Math.sin(a);
    }
  }
}

/** A pedra que pende de uma ilha solta no ar, de x0 a x1 a partir de y, afinando até a ponta. Só enfeite: não segura ninguém. */
export const pendente = (x0, x1, y, alto, semente, vies = 0) => (x, Y) => {
  const v = (Y - y) / alto, c = (x0 + x1) / 2 + vies * (x1 - x0) * v, m = ((x1 - x0) / 2) * (1 - v ** 1.25) + 2.4 * noise(Y / 4, semente) + 1.2 * noise(Y / 1.6, semente + 1);
  return v >= 0 && v < 1 + 0.12 * noise(x / 3, semente + 2) && Math.abs(x - c) < m;
};

/** Um fio d'água que cai sem parar: n quadros lado a lado, com riscos claros que descem. */
export const filete = (larg, alto, r, semente, n = 6) => folhaDeQuadros(n, n, [0, 0, larg, alto], (i) => new Tela(larg, alto).cada((x, y) => {
  const q = Math.abs((x + 0.5) / larg - 0.5) * 2, passo = 36, d = (((y - (i / n) * passo) % passo) + passo) % passo;
  const risco = noise2(x / 1.3, d / 5 + x * 3.1, semente), k = 0.5 + 0.34 * risco - 0.3 * q + (q > 0.7 ? 0.22 : 0);
  return q > 0.86 && rand(x, d, semente) < 0.4 ? 0 : rgba(tom(r, clamp(k, 0, 0.999)), 0.72 + 0.28 * (1 - q));
}));

/** O respingo onde um fio d'água bate: gotas que sobem e caem. */
export const respingo = (larg, alto, cores, semente, n = 6) => folhaDeQuadros(n, n, [0, 0, larg, alto], (i) => {
  const t = new Tela(larg, alto);
  for (let g = 0; g < larg * 0.9; g++) {
    const f = (i / n + rand(g, semente)) % 1, vx = (rand(g, semente, 1) - 0.5) * larg * 0.9, vy = alto * (0.8 + 1.4 * rand(g, semente, 2));
    t.px(larg / 2 + vx * f, alto - 1 - Math.max(0, vy * f - 1.9 * vy * f * f), hex(cores[g % cores.length]));
  }
  return t;
});

/** O que a água parada mostra de cabeça para baixo: a cor de cima, tremida e escurecida. c(x, y) é a cor refletida. */
export function espelho(t, y0, y1, c, agua, { semente, forca = 0.55, treme = 2.4, passo = 1 }) {
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    const d = y - y0, X = clamp(Math.round(x + treme * (0.4 + d / 40) * noise2(x / 19, y / 1.7, semente)), 0, W - 1), fundo = tom(agua, clamp(0.62 - 0.4 * (d / (y1 - y0)), 0, 0.999)), em = c(X, y0 - 1 - Math.round(d * passo));
    t.px(x, y, em ? mix(fundo, em, forca * (1 - 0.35 * (d / (y1 - y0)))) : fundo);
  }
}

/** Junta tudo o que já foi pintado numa imagem só, para refletir. */
export const achata = (...camadas) => { const t = new Tela(W, camadas[0].h); camadas.forEach((c) => t.colar(c)); return t; };

/** Nuvens e brumas em faixas de cor, com a borda em trama. Devolve a cor do lugar. */
export const bruma = (r, semente, { x: ex = 80, y: ey = 34, n = 14 } = {}) => (x, y, k) => tom(r, degrau(clamp(k + 0.2 * noise2(x / ex, y / ey, semente) + 0.1 * noise2(x / (ex * 0.38), y / (ey * 0.42), semente + 1), 0, 0.999), n, x, y));

/** Uma lanterna de papel que voa, acesa por dentro. Quem a segura é o ar quente. */
export function lanterna(t, x, y, larg, alto, r, { inclina = 0, chama = 0, semente = 1 } = {}) {
  for (let v = 0; v < alto; v++) {
    const q = v / (alto - 1), m = (larg / 2) * (1 - 0.1 * (1 - q) ** 2 - 0.05 * q ** 4), cx = x + inclina * (v - alto / 2);
    for (let u = Math.ceil(-m); u < m; u++) {
      const borda = Math.abs(u) > m - 1.2 || v === 0, k = 0.36 + 0.5 * q ** 1.3 - 0.24 * (u / m) ** 2 + 0.05 * noise2(u / 4, v / 5, semente) + chama * 0.05;
      if ((v < 2 || v > alto - 2) && Math.abs(u) > m - 2) continue;
      t.px(cx + u, y + v, tom(r, clamp(k - (borda ? 0.12 : 0) + (v > alto - 3 ? 0.14 : 0), 0, 0.999)));
    }
  }
}

/** Traço fino que passa pelos pontos, para hastes e fios. */
export const fio = (pinta, pontos, k = 0.5) => curva(pontos.map(([x, y]) => [x, y, 1])).forEach(([x, y], i, { length }) => pinta(x, y, k + 0.2 * (i / length)));

/** Uma alma penada de luz verde, de 46 x 74, com a boca aberta e buracos no corpo. Balança em n quadros. */
export const assombracao = (r, semente, flecha = false, n = 8) => folhaDeQuadros(n, n, [0, 0, 46, 74], (i) => {
  const t = new Tela(46, 74), a = (TAU * i) / n, dy = Math.round(1.5 * Math.sin(a));
  for (let y = 8; y < 74; y++) {
    const v = (y - 8) / 66, m = (v < 0.26 ? 15.5 * Math.sqrt(1 - (1 - v / 0.26) ** 2) : 15.5 - 3 * smooth(0.3, 0.6, v)) + 1.5 * noise(y / 7 - i * 0.12, semente), cx = 22 + 2 * Math.sin(y / 15 + a) * v;
    for (let x = Math.ceil(cx - m); x < cx + m; x++) {
      const borda = Math.abs(x - cx) > m - 2, k = 0.74 - 0.18 * ((x - cx) / m) + 0.1 * noise2(x / 6, y / 7, semente + 1) - 0.42 * smooth(0.55, 1, v) + (borda ? 0.14 : 0);
      t.px(x, y + dy, rgba(tom(r, clamp(k, 0, 0.999)), (0.94 - 0.8 * smooth(0.62, 1, v)) * (0.96 - 0.2 * (borda ? 1 : 0))));
    }
  }
  const buraco = (x, y, rx, ry) => { for (let v = -ry; v <= ry; v++) for (let u = -rx; u <= rx; u++) if ((u / rx) ** 2 + (v / ry) ** 2 <= 1) t.px(x + u + 0.5, y + v + dy, tom(r, 0.12)); };
  buraco(17, 21, 2.6, 1.6); buraco(28, 21, 2.6, 1.6); // olhos tristes
  for (const s of [-1, 1]) t.px(22.5 + s * 9, 18 + dy, tom(r, 0.2));
  buraco(23, 31, 5.4, 3.4 + 0.8 * Math.sin(a)); for (let u = -4; u <= 4; u++) t.px(23 + u, 34 + dy, tom(r, 0.6));
  buraco(12, 42, 2, 2.4); buraco(32, 46, 2.4, 1.8); buraco(19, 53, 1.6, 1.6); buraco(29, 38, 1.2, 1.2);
  if (flecha) { for (let k = 0; k < 20; k++) t.px(30 + k * 0.7, 20 - k + dy, tom(r, 0.86)); for (const [u, v] of [[-2, 1], [-1, 0], [0, -1], [1, 0], [2, 1], [-3, 2], [3, 1], [1, -2], [2, -1]]) t.px(44 + u - 2, 2 + v + dy + 2, tom(r, 0.95)); }
  return t;
});

/** Velas acesas, de alturas diferentes. Devolve onde fica cada chama. */
export function velas(t, x, y, altos, cera) {
  return altos.map((a, i) => {
    const X = x + i * 5;
    for (let v = 0; v < a; v++) for (let u = 0; u < 3; u++) t.px(X + u, y - 1 - v, tom(cera, 0.78 - 0.2 * u - 0.24 * (1 - v / a) + (v > a - 2 ? 0.2 : 0)));
    return [X + 1, y - a - 2];
  });
}
/** A chama de uma vela: quatro quadros de 5 x 7, com o pé no meio embaixo. */
export const chama = (cores) => folhaDeQuadros(4, 4, [0, 0, 5, 7], (i) => {
  const t = new Tela(5, 7), h = [6, 5, 6, 4][i], d = [0, 0.6, 0, -0.6][i];
  for (let v = 0; v < h; v++) { const m = 1.7 * Math.sin(Math.PI * Math.min(1, 0.24 + 0.76 * (1 - v / h)) ** 0.8) + 0.3; for (let u = -m; u <= m; u += 0.5) t.px(2.5 + u + (d * v) / 3, 6 - v, hex(v < h * 0.45 && Math.abs(u) < 0.9 ? cores[2] : v < h * 0.75 ? cores[1] : cores[0])); }
  return t;
});

/** Um cristal em qualquer direção: sai de (x, y) no ângulo ang, com três faces e a ponta clara. k soma ao tom. */
export function lasca(t, x, y, ang, comp, larg, r, k = 0) {
  const c = Math.cos(ang), s = Math.sin(ang), m = larg / 2, p = comp - larg * 0.9, em = (u, v) => [x + c * u - s * v, y + s * u + c * v];
  for (const [a, b, base] of [[-m, -m * 0.3, 0.5], [-m * 0.3, m * 0.42, 0.78], [m * 0.42, m, 0.32]])
    poligono(t, [em(0, a * 0.86), em(p, a), em(comp, m * 0.1), em(p, b), em(0, b * 0.86)], (X, Y) => { const u = ((X - x) * c + (Y - y) * s) / comp; return tom(r, clamp(base + k + 0.3 * u - 0.2 + (u * comp > p ? 0.12 : 0), 0, 0.999)); });
}

/**
 * Um céu a pinceladas que seguem o vento. Cada redemoinho [x, y, raio, giro] arrasta os traços em volta dele; giro
 * negativo roda para o outro lado. cor(x, y, k) recebe um desvio de tom k, sorteado para cada pincelada.
 */
export function pinceladas(t, cor, redemoinhos, { semente, comp = [9, 26], vento = [1, 0.12], denso = 0.075, alto = t.h }) {
  const R = new Rng(semente), n = Math.round(t.w * alto * denso);
  const rumo = (x, y) => {
    let [u, v] = vento;
    for (const [cx, cy, r, g] of redemoinhos) { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, f = (3.4 * g * Math.exp(-((d / r) ** 2) * 1.5) * Math.min(1, d / 3)) / d; u += -dy * f - dx * f * 0.16 * Math.abs(g); v += dx * f - dy * f * 0.16 * Math.abs(g); }
    const m = Math.hypot(u, v) || 1;
    return [u / m, v / m];
  };
  for (let i = 0; i < n; i++) {
    let x = R.range(-8, t.w + 8), y = R.range(-8, alto + 8);
    const k = R.range(-0.13, 0.13), c = R.range(...comp), g = R.chance(0.4) ? 1 : 0, escuro = R.chance(0.1) ? -0.16 : 0;
    for (let d = 0; d < c; d++) {
      const [u, v] = rumo(x, y);
      if (y >= 0 && y < alto) { t.px(x, y, cor(x, y, k + escuro + 0.05)); if (g) t.px(x - v, y + u, cor(x, y, k + escuro - 0.05)); }
      x += u;
      y += v;
    }
  }
}

/**
 * Um redemoinho que roda sem parar: n quadros de lado 2 x raio, feitos de arcos que se repetem m vezes na volta, para
 * emendar o último quadro no primeiro. cor(k, q) recebe o tom do arco e a distância do meio, de 0 a 1.
 */
export const redemoinho = (raio, cor, semente, { m = 6, n = 12, gira = 1, achata: a = 1 } = {}) => folhaDeQuadros(n, 6, [0, 0, 2 * raio, Math.ceil(2 * raio * a)], (i) => {
  const t = new Tela(2 * raio, Math.ceil(2 * raio * a)), R = new Rng(semente), giro = (gira * TAU * i) / (n * m);
  for (let j = 0; j < raio * 3.4; j++) {
    const q = R.next() ** 0.7, r0 = q * raio * 0.98, a0 = R.range(0, TAU / m), c = R.range(0.3, 0.8), k = R.range(0, 1), some = q > 0.7 && R.next() < (q - 0.7) * 2.6;
    if (some) continue;
    for (let v = 0; v < m; v++) for (let d = 0; d < c; d += 0.6 / Math.max(3, r0)) { const f = a0 + (v * TAU) / m + gira * d + giro, r = r0 * (1 - 0.12 * d); t.px(raio + r * Math.cos(f), raio * a + r * a * Math.sin(f), cor(k, q)); }
  }
  return t;
});

/** Um gato preto sentado, de costas, a olhar o céu: oito quadros de 34 x 34, em que só o rabo e as orelhas se mexem. */
export const gatoDeCostas = (pelo, beira) => folhaDeQuadros(8, 8, [0, 0, 34, 34], (i) => {
  const t = new Tela(34, 34), r = [0, 1, 2, 3, 3, 2, 1, 0][i], o = i === 4 ? 1 : 0;
  const corpo = (y) => (y < 5 ? 0 : y < 14 ? 5.6 * Math.sqrt(1 - ((y - 9.5) / 5) ** 2) : 4.4 + 4.8 * smooth(13, 28, y) - 1.4 * smooth(29, 33, y));
  for (let y = 5; y < 34; y++) for (let u = -Math.round(corpo(y)); u <= Math.round(corpo(y)); u++) t.px(20 + u, y, pelo);
  for (const s of [-1, 1]) for (let v = 0; v < 6; v++) for (let u = 0; u <= v * 0.62; u++) t.px(20 + s * (5.2 - u), 1 + v + (s > 0 ? o : 0), pelo);
  curva([[13, 31, 1.6], [8, 32, 1.6], [4, 29 - r * 0.4, 1.5], [3.4, 24 - r, 1.2]]).forEach(([x, y, g]) => { for (let v = -g; v <= g; v += 0.5) for (let u = -g; u <= g; u += 0.5) if (u * u + v * v <= g * g) t.px(x + u, y + v, pelo); });
  const c = t.copia();
  t.cada((x, y, p) => (p && (!c.ler(x - 1, y) || !c.ler(x, y - 1) || !c.ler(x + 1, y)) && y < 31 ? beira : undefined));
  return t;
});
