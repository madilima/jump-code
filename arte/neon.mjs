// O neon do quinto mundo: prédios acesos, letreiros de letras inventadas, chapas de metal, cabos, placas de circuito e chuva.

import {
  H, Tela, W, aoLongo, cabo, clamp, curva, degrau, desenho, folhaDeQuadros, hex, iluminar, lerp, mix, noise, noise2, rampa, rand, rgba, smooth, tom,
} from "./pincel.mjs";

export const TREVAS = rampa("#06050e", "#0d0b1c", "#15122c", "#201b40", "#2e2759", "#413876", "#5a5098");
export const METAL = rampa("#0a0b16", "#14172a", "#212642", "#323a5e", "#4a557e", "#6c7aa4", "#98a8cc", "#d0dcf0");
export const MAGENTA = rampa("#2a0626", "#5c0c4c", "#a01878", "#e62e9c", "#ff6cc0", "#ffb4e0", "#fff0fa");
export const CIANO = rampa("#04202c", "#08404e", "#0c7284", "#16b4c4", "#4ee8ec", "#a8faf6", "#f0ffff");
export const AMBAR = rampa("#2a1204", "#5c2c08", "#a4560c", "#ec8c14", "#ffbe48", "#ffe49c", "#fffbe8");
export const LIMA = rampa("#061e10", "#0c4020", "#147434", "#24b84c", "#64f07c", "#b4ffb8", "#f2fff0");
export const CORES = [MAGENTA, CIANO, AMBAR, LIMA];

/** Uma letra que não existe: traços sorteados e espelhados numa grade de 5 por 7. */
export function glifo(pinta, x, y, semente, e = 1) {
  const s = (i) => rand(semente, i, 77), liga = [s(1) > 0.3, s(2) > 0.4, s(3) > 0.35, s(4) > 0.3, s(5) > 0.5, s(6) > 0.6];
  for (let v = 0; v < 7; v++) for (let u = 0; u < 5; u++) {
    const lado = u === 0 || u === 4, meio = u === 2, tem = (v === 0 && liga[0]) || (v === 3 && liga[1]) || (v === 6 && liga[2]) || (lado && v < 3 && (u === 0 ? liga[3] : liga[4] || liga[0])) || (lado && v > 3 && (u === 0 ? liga[2] || liga[5] : liga[3])) || (meio && liga[5] && v > 0);
    if (tem) for (let a = 0; a < e; a++) for (let b = 0; b < e; b++) pinta(x + u * e + b, y + v * e + a);
  }
}

/** Um letreiro de neon: caixa escura, moldura acesa e uma fileira de glifos. Devolve a luz que ele faz. */
export function letreiro(t, x, y, l, a, cor, semente, { emPe = false, e = 1, caixa = TREVAS, vazado = false } = {}) {
  for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) {
    const beira = Math.min(u, v, l - 1 - u, a - 1 - v), canto = Math.min(u, l - 1 - u) + Math.min(v, a - 1 - v) < 2;
    if (canto) continue;
    if (beira === 2) t.px(x + u, y + v, cor[5]); else if (beira === 1 || beira === 3) t.px(x + u, y + v, mix(cor[3], caixa[1], beira === 1 ? 0.25 : 0.5)); else if (!vazado || beira < 1) t.px(x + u, y + v, mix(caixa[beira < 1 ? 2 : 1], cor[2], 0.24));
  }
  const passo = 7 * e, n = Math.floor(((emPe ? a : l) - 10) / (emPe ? 9 * e : passo)), sobra = (emPe ? a - n * 9 * e + 2 * e : l - n * passo + 2 * e) / 2;
  for (let i = 0; i < n; i++) glifo((X, Y) => t.px(X, Y, cor[i === Math.floor(n * rand(semente, 9)) ? 6 : 5]), emPe ? x + (l - 5 * e) / 2 : x + sobra + i * passo, emPe ? y + sobra + i * 9 * e : y + (a - 7 * e) / 2, semente * 13 + i, e);
  return [x + l / 2, y + a / 2, 0.75 * Math.max(l, a)];
}

/** Um prédio visto de frente: parede em painéis e janelas em grade, algumas acesas. */
export function predio(t, [x0, y0, x1, y1], { r = TREVAS, semente, claro = 0.3, janela = [5, 7], passo = [10, 14], acesas = 0.3, cores = CORES, luz = () => 0, some }) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const u = x - x0 - 4, v = y - y0 - 8, i = Math.floor(u / passo[0]), j = Math.floor(v / passo[1]), dentro = u >= 0 && v >= 0 && u % passo[0] < janela[0] && v % passo[1] < janela[1] && (i + 1) * passo[0] < x1 - x0 - 2;
    const acesa = dentro && rand(i, j, semente) < acesas, tubo = cores[Math.floor(rand(i, j, semente + 1) * cores.length)];
    const c = acesa ? tom(tubo, clamp(0.72 - 0.05 * (v % passo[1]) + 0.1 * (rand(i, j, semente + 2) - 0.5), 0, 0.999)) : tom(r, clamp((dentro ? claro - 0.16 : claro + (x === x0 || y === y0 ? 0.16 : 0) - 0.12 * ((x - x0) / (x1 - x0)) - ((y - y0) % 42 === 0 ? 0.1 : 0) + 0.05 * noise2(x / 7, y / 5, semente + 3)) + luz(x, y), 0, 0.999));
    t.px(x, y, some ? mix(c, some[0], some[1]) : c);
  }
}

/** Um tubo de neon que passa pelos pontos [x, y]: miolo claro e um brilho em volta. */
export const tubo = (t, pontos, cor, forca = 1) => {
  const p = curva(pontos.map(([x, y]) => [x, y, 1]));
  for (const [r, a] of [[4, 0.1], [3, 0.16], [2, 0.3]]) for (const [x, y] of p) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (Math.hypot(u, v) <= r && !t.ler(Math.round(x + u), Math.round(y + v))) t.px(x + u, y + v, rgba(cor[3], a * forca));
  for (const [x, y] of p) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) t.px(x + u, y + v, forca > 0.5 ? cor[u || v ? 4 : 6] : cor[2]);
};

/** Guarda as luzes de cada cor de neon: poe(cor, luz), camadas() para a cena e banha(telas) para clarear a pintura. */
export function luminoso() {
  const listas = CORES.map(() => []), nomes = ["ff6cc0", "4ee8ec", "ffbe48", "64f07c"];
  return {
    poe(cor, luz) { listas[CORES.indexOf(cor)].push(luz.map(Math.round)); return luz; },
    camadas: (forca = 0.42, treme = 0.06) => listas.flatMap((em, i) => (em.length ? [{ tipo: "luzes", cor: nomes[i], forca, treme, em }] : [])),
    banha: (...telas) => telas.forEach((t) => listas.forEach((em, i) => em.forEach(([x, y, r]) => iluminar(t, x, y, r * 1.35, CORES[i][3], 0.3, { base: 0.05 })))),
  };
}

/** Uma fila de prédios ao longe, com antenas e luzes vermelhas no alto. some: [cor, quanto], para sumir na névoa. */
export function horizonte(t, base, { semente, alto: [a0, a1], larg: [l0, l1], some, acesas = 0.24, janela = [2, 3], passo = [5, 7], r = TREVAS, claro = 0.3, cores = CORES }) {
  const p = (x, y, c) => t.px(x, y, some ? mix(c, some[0], some[1]) : c);
  for (let x = -8, i = 0; x < t.w; i++) {
    const l = Math.round(lerp(l0, l1, rand(i, semente))), y = Math.round(base - lerp(a0, a1, rand(i, semente, 1) ** 1.6)), topo = rand(i, semente, 2);
    if (topo < 0.34) predio(t, [x + Math.round(l * 0.22), y - 12, x + Math.round(l * 0.78), y], { r, semente: semente + i * 7 + 3, claro, janela, passo, acesas, cores, some });
    if (topo > 0.2 && topo < 0.74) { const a = 9 + 20 * rand(i, semente, 3), c = Math.round(x + l * lerp(0.3, 0.7, rand(i, semente, 4))); for (let v = 0; v < a; v++) p(c, y - (topo < 0.34 ? 12 : 0) - v, r[4]); for (const [u, v] of [[0, 0], [-1, 0], [1, 0], [0, -1]]) p(c + u, y - (topo < 0.34 ? 12 : 0) - Math.round(a) + v, hex("#ff4a5c")); }
    predio(t, [x, y, x + l, base], { r, semente: semente + i * 7, claro: claro + 0.05 * (rand(i, semente, 5) - 0.5), janela, passo, acesas, cores, some });
    x += l + (rand(i, semente, 6) < 0.3 ? 3 : 0);
  }
}

/** Um carro que voa: dois quadros, com a turbina piscando. Ele olha para a esquerda. */
export const carro = (cor) => folhaDeQuadros(2, 2, [0, 0, 34, 12], (i) => {
  const t = new Tela(34, 12); desenho(t, ["......ddddd.........", "....ddvvvvddd.......", "..aaavvvvvvaaaaaa...", ".lAAAAAAAAAAAAAAAat.", ".laaaaaaaaaaaaaaaat.", "...kkkbbkkkkbbkkk..."], { d: METAL[4], v: CIANO[4], a: cor[2], A: cor[3], l: hex("#fff6d0"), t: MAGENTA[4], k: METAL[1], b: CIANO[5] }, 2, 2);
  for (let u = 0; u < (i ? 9 : 5); u++) t.px(21 + u, 5 + (u > 3 ? 1 : 0), rgba(MAGENTA[4], 0.8 - 0.08 * u)); return t;
});

/** As luzes de um chão molhado: cada letreiro vira um risco comprido que treme. luzes: [x, cor, largura, força]. */
export function molhado(t, [x0, y0, x1, y1], dentro, luzes, semente) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (!dentro(x, y)) continue; for (const [lx, cor, l, f] of luzes) { const u = (x - lx - 3 * noise(y / 3, semente + lx)) / l, k = degrau(f * Math.exp(-u * u) * smooth(y1 + 14, y0, y) * (0.5 + 0.7 * noise2(x / 9, y / 1.6, semente)), 6, x, y); if (k > 0) t.tinge(x, y, cor[4], Math.min(0.9, k)); } }
}

/** Uma chapa de metal com um tubo de neon na beira de cima, parafusos e cabos soltos embaixo. Devolve a luz que ela faz. */
export function chapa(b, f, { x0, x1, y, base }, { metal = METAL, cor = CIANO, semente, cabos = 3, claro = 0.4, luz = () => 0 }) {
  const l = x1 - x0;
  for (let Y = y; Y < base; Y++) for (let x = x0; x < x1; x++) {
    const v = Y - y, u = x - x0, painel = Math.floor(u / 20), q = u % 20, canto = Math.min(u, l - 1 - u) + Math.min(v + 2, base - 1 - Y) < 2;
    if (canto) continue;
    let k = claro + 0.1 * (rand(painel, semente) - 0.5) + (v === 4 ? 0.24 : 0) - 0.26 * ((v - 4) / (base - y - 4)) - (q === 19 ? 0.2 : q === 0 ? 0.1 : 0) + 0.05 * noise2(x / 9, Y / 1.5, semente + 1) + luz(x, Y);
    if ((q === 3 || q === 16) && (v === 8 || Y === base - 5)) k += 0.3;
    b.px(x, Y, v < 3 ? cor[[6, 5, 3][v]] : v === 3 ? mix(metal[0], cor[2], 0.5) : mix(tom(metal, clamp(k, 0, 0.999)), cor[3], v < 9 ? 0.26 * (1 - (v - 4) / 5) : 0));
  }
  for (let i = 0; i < cabos; i++) { const a = x0 + 5 + rand(i, semente, 5) * (l - 10), c = x0 + 5 + rand(i, semente, 6) * (l - 10); if (rand(i, semente, 7) < 0.6) cabo(f, a, base - 1, c, base - 1, metal[1 + (i % 2)], 8 + 14 * rand(i, semente, 8)); else for (let v = 0; v < 10 + 26 * rand(i, semente, 9); v++) f.px(a + 1.5 * Math.sin(v / 7 + i), base + v, metal[1 + (i % 2)]); }
  iluminar(f, (x0 + x1) / 2, y, l * 1.1, cor[3], 0.34, { base: 0.08 });
  return [(x0 + x1) / 2, y + 2, l * 0.72];
}

/** Um cano que segue os pontos [x, y, grossura], com brilho no lado de cima e juntas de tempos em tempos. */
export function cano(t, pontos, { r = METAL, semente, claro = 0.4, junta = 46, luz = () => 0 }) {
  const forma = aoLongo(pontos), xs = pontos.map((p) => p[0]), ys = pontos.map((p) => p[1]), g = Math.max(...pontos.map((p) => p[2]));
  for (let y = Math.max(0, Math.floor(Math.min(...ys) - g)); y < Math.min(t.h, Math.max(...ys) + g); y++) for (let x = Math.max(0, Math.floor(Math.min(...xs) - g)); x < Math.min(t.w, Math.max(...xs) + g); x++) {
    const p = forma(x, y); if (!p) continue;
    const [u, d] = p, anel = d % junta < 5; if (!anel && (u < 0.08 || u > 0.92)) continue;
    t.px(x, y, tom(r, clamp(claro + 0.34 * Math.cos((u - 0.3) * 3.4) - 0.24 + (u > 0.24 && u < 0.34 ? 0.16 : 0) + (anel ? (d % junta < 1 || d % junta > 4 ? -0.16 : 0.1) : 0) + 0.05 * noise2(x / 4, y / 4, semente) + luz(x, y), 0, 0.999)));
  }
}

/** Trilhas de circuito: linhas que andam em ângulos de 45 graus e acabam numa ilha de solda. Devolve onde elas acabam. */
export function trilhas(t, n, r, { semente, area = [0, 0, W, H], comp = [30, 120], pode = () => true, k = 0.6 }) {
  const pontas = [];
  for (let i = 0; i < n; i++) {
    let x = Math.round(lerp(area[0], area[2], rand(i, semente)) / 6) * 6, y = Math.round(lerp(area[1], area[3], rand(i, semente, 1)) / 6) * 6, dir = Math.floor(rand(i, semente, 2) * 4) * 2, falta = lerp(...comp, rand(i, semente, 3));
    const cor = tom(r, k + 0.3 * (rand(i, semente, 4) - 0.5)), solda = () => { for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (Math.abs(u) + Math.abs(v) < 4 && pode(x + u, y + v)) t.px(x + u, y + v, u || v ? cor : tom(r, 0.1)); };
    solda();
    for (let j = 0; falta > 0; j++) {
      const passo = Math.min(falta, 12 + Math.floor(rand(i, j, semente + 5) * 30)), dx = [1, 1, 0, -1, -1, -1, 0, 1][dir], dy = [0, 1, 1, 1, 0, -1, -1, -1][dir];
      for (let s = 0; s < passo; s++) { x += dx; y += dy; if (pode(x, y)) t.px(x, y, cor); }
      falta -= passo; dir = (dir + (rand(i, j, semente + 6) < 0.5 ? 1 : 7)) % 8;
    }
    solda(); if (pode(x, y)) pontas.push([x, y]);
  }
  return pontas;
}

/** Um bloco de placa de circuito: verde-escuro ou roxo, com trilhas e furos, e a beira de cima acesa. */
export function circuito(t, [x0, y0, x1, y1], dentro, { r, cor, semente, claro = 0.3, n, topo = true }) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (dentro(x, y)) t.px(x, y, tom(r, clamp(claro + 0.08 * noise2(x / 11, y / 11, semente) - 0.1 * ((y - y0) / (y1 - y0)) + ((x + y) % 24 === 0 ? 0.04 : 0), 0, 0.999)));
  trilhas(t, n ?? Math.round(((x1 - x0) * (y1 - y0)) / 900), cor.slice(1, 5), { semente: semente + 1, area: [x0, y0, x1, y1], comp: [16, 70], pode: (x, y) => x >= x0 + 1 && x < x1 - 1 && y > y0 + 4 && y < y1 - 1 && dentro(x, y), k: 0.4 });
  if (topo) for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) if (dentro(x, y) && !dentro(x, y - 1)) for (let v = 0; v < 4; v++) t.px(x, y + v, v < 3 ? cor[[6, 5, 3][v]] : r[0]);
}

/** Um chip preto de pernas prateadas, com a marca do pino um. */
export function chip(t, x0, y0, x1, y1, { semente, metal = METAL, cor = CIANO, deitado = true }) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) t.px(x, y, tom(metal, clamp(0.17 + (y - y0 < 2 || x - x0 < 1 ? 0.16 : 0) - (y1 - y < 3 ? 0.1 : 0) + 0.03 * noise2(x / 3, y / 3, semente), 0, 0.999)));
  if (deitado) for (let x = x0 + 3; x < x1 - 3; x += 6) for (const [y, d] of [[y0, -1], [y1 - 1, 1]]) for (let v = 1; v < 5; v++) for (let u = 0; u < 3; u++) t.px(x + u, y + d * v, tom(metal, 0.86 - 0.14 * v));
  else for (let y = y0 + 3; y < y1 - 3; y += 6) for (const [x, d] of [[x0, -1], [x1 - 1, 1]]) for (let v = 1; v < 5; v++) for (let u = 0; u < 3; u++) t.px(x + d * v, y + u, tom(metal, 0.86 - 0.14 * v));
  for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) t.px(x0 + 5 + u, y0 + 5 + v, cor[u || v ? 3 : 5]);
  const n = Math.min(5, Math.floor((x1 - x0 - 16) / 7)); for (let i = 0; i < n; i++) glifo((X, Y) => t.px(X, Y, metal[4]), (x0 + x1) / 2 - n * 3.5 + i * 7, (y0 + y1) / 2 - 3, semente * 7 + i);
}

/** Uma estante de servidores: gavetas com grade, alças e luzinhas. Devolve onde estão as luzes. */
export function estante(t, [x0, y0, x1, y1], { metal = METAL, semente, cores = CORES, claro = 0.3, gaveta = 13, dentro = () => true, luz = () => 0 }) {
  const luzes = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (!dentro(x, y)) continue;
    const u = x - x0, v = (y - y0) % gaveta, j = Math.floor((y - y0) / gaveta), trilho = u < 4 || x1 - x < 5, grade = u > 8 && u < (x1 - x0) * 0.62 && v > 3 && v < gaveta - 3;
    t.px(x, y, tom(metal, clamp((trilho ? claro + 0.14 - (v === 3 || v === 9 ? 0.2 : 0) : v === 0 ? claro - 0.24 : v === 1 ? claro + 0.18 : grade ? claro - 0.12 - ((u + v) % 2) * 0.1 : claro + 0.02 * (rand(j, semente) - 0.5)) + luz(x, y), 0, 0.999)));
  }
  for (let j = 0; j * gaveta + y0 + gaveta < y1; j++) for (let i = 0; i < 4; i++) { const x = x1 - 9 - i * 4, y = y0 + j * gaveta + 5 + 3 * (i % 2), c = cores[Math.floor(rand(i, j, semente + 1) * cores.length)]; if (x < x0 + (x1 - x0) * 0.64 || !dentro(x, y) || rand(i, j, semente + 2) < 0.25) continue; t.px(x, y, c[5]); t.px(x + 1, y, c[4]); luzes.push([x + 1, y, 7]); }
  return luzes;
}

/** Chuva em quatro quadros: riscos finos, quase em pé. */
export const chuva = (semente, { n = 190, cor = "#9cc8f0", forca = 0.4, comp = [7, 19], inclina = 0.12 } = {}) => folhaDeQuadros(4, 2, [0, 0, W, H], (i) => {
  const t = new Tela(W, H);
  for (let j = 0; j < n; j++) { const c = lerp(...comp, rand(j, semente)), y0 = (rand(j, semente, 1) + i / 4) * H, x0 = rand(j, semente, 2) * W, a = forca * (0.35 + 0.65 * rand(j, semente, 3)); for (let v = 0; v < c; v++) t.px((x0 - (y0 % H) * inclina - v * inclina + 2 * W) % W, (y0 + v) % H, rgba(hex(cor), a * (0.3 + 0.7 * (v / c)))); }
  return t;
});

/** Um chão de linhas que corre para o horizonte em y0, em seis quadros. */
export const grade = (y0, cor, fundo, { centro = W / 2, passo = 46 } = {}) => folhaDeQuadros(6, 2, [0, y0, W, H - y0], (i) => new Tela(W, H).cada((x, y) => {
  if (y < y0) return 0;
  const v = (y - y0 + 0.5) / (H - y0), z = 1 / v, linha = (z * 2.2 + i / 6) % 1, col = Math.abs((x - centro) * z) % passo, perto = 0.35 + 0.65 * v;
  const acesa = linha < 0.1 * z ** 0.8 * 0.5 || Math.min(col, passo - col) < 0.6 * z || y === y0;
  return acesa ? tom(cor, clamp(0.4 + 0.5 * perto + (y === y0 ? 0.2 : 0), 0, 0.999)) : tom(fundo, clamp(0.5 - 0.42 * v, 0, 0.999));
}));

/** Uma fita de glifos que muda sem parar, para cair pela tela: a cabeça é branca e o rabo some. */
export const digitos = (cor, semente, n = 12) => folhaDeQuadros(4, 4, [0, 0, 7, n * 9], (i) => {
  const t = new Tela(7, n * 9);
  for (let j = 0; j < n; j++) glifo((x, y) => t.px(x, y, j === n - 1 ? cor[6] : rgba(cor[4], 0.12 + 0.8 * (j / n) ** 1.4)), 1, j * 9 + 1, semente + j * 5 + (rand(j, semente) < 0.4 ? i : 0));
  return t;
});

/** O clarão de baixo ou de cima de uma cidade: tinge o que já está pintado, mais forte perto de y1. */
export const clarao = (t, cor, y0, y1, forca) => t.cada((x, y, c) => (c ? mix(c, cor, degrau(forca * smooth(y0, y1, y), 9, x, y)) : 0));
