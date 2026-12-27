// Pinta o cenário da terceira fase: uma catedral em ruínas ao entardecer, com um dragão voando lá fora.
//   node arte/fase1-3.mjs            grava as camadas em src/main/resources/cenario/1-3
//   node arte/fase1-3.mjs previa.png grava também uma prévia

import {
  alvenaria, cabo, clamp, curva, degrau, desenho, fbm, folhaDeQuadros, H, hex, iluminar, lerp, mapa, massa, noise, noise2, ogiva, pisos, poligono,
  rampa, rand, relevo, rgba, Rng, salvarCena, smooth, TAU, Tela, tom, W,
} from "./pincel.mjs";
import { elos, feixes, laje, sombraDe, vinheta } from "./pecas.mjs";

const CEU = rampa("#a85f20", "#bd6f26", "#cf812c", "#dd9033", "#e89d38", "#f2a83e", "#f8b244", "#fcbd4c", "#ffc95c", "#ffd878");
const TIJOLO = rampa("#0b0503", "#150b07", "#20140d", "#2d1d13", "#3d2819", "#523620", "#6b4626", "#87592c", "#a66f36", "#c78c48");
const FERRO = rampa("#050201", "#0c0604", "#170d08", "#26180f", "#3a2617", "#573a20", "#80562b", "#b57c3a", "#ecb158", "#ffdf9a");
const CERA = rampa("#7a5a34", "#b48c52", "#dcbc7c", "#f4dfa8", "#fff6d6");

const solido = mapa("1-3/2"), chao = massa(solido, { semente: 22, lado: 0, desce: 0, come: 0 });

// ------------------------------------------------------------ 1. o céu e a cidade ao longe
const ceu = new Tela(W, H).cada((x, y) => {
  let v = 0.42 + 0.42 * Math.exp(-(((x - 290) / 170) ** 2) - ((y - 175) / 95) ** 2) + 0.12 * smooth(60, 250, y);
  v += 0.16 * fbm(x / 70, y / 16, 31) + 0.05 * noise2(x / 24, y / 5, 32);
  return tom(CEU, degrau(clamp(v, 0, 0.999), 18, x, y));
});
const RC = new Rng(33);
for (const [cor, n, base, alto] of [["#e39a3a", 26, 252, 50], ["#cf8430", 20, 256, 38]])
  for (let i = 0; i < n; i++) {
    const x = RC.range(0, W), l = RC.range(5, 15), topo = base - RC.range(10, alto), agulha = RC.chance(0.6) ? RC.range(8, 24) : 0;
    poligono(ceu, [[x, 300], [x, topo], [x + l, topo], [x + l, 300]], hex(cor));
    if (agulha) poligono(ceu, [[x - 1, topo], [x + l / 2, topo - agulha], [x + l + 1, topo]], hex(cor));
  }
// faixas de nuvem que correm devagar; a imagem emenda nas pontas
const nuvens = new Tela(W, 260).cada((x, y) => {
  const a = (TAU * x) / W, n = fbm(3 + 1.7 * Math.cos(a), y / 15 + 1.7 * Math.sin(a), 34) + 0.5 * noise2(9 + 5 * Math.cos(a), y / 6 + 5 * Math.sin(a), 35);
  const f = degrau(clamp((n - 0.12) * 1.5), 5, x, y);
  return f > 0 ? rgba(hex(n > 0.42 ? "#ffe09a" : "#fbc463"), 0.5 * f) : 0;
});

// ------------------------------------------------------------ 2. o dragão
const DRAGAO = [128, 112], BATIDA = 12;
// a asa em três momentos (em cima, no meio, embaixo): punho e pontas dos dedos, a partir do ombro
const ASA = [
  [[-8, -28], [-3, -54], [17, -48], [33, -32], [38, -8]],
  [[-15, -10], [-31, -5], [-6, 8], [16, 12], [33, 7]],
  [[-8, 19], [-19, 41], [2, 44], [20, 35], [33, 15]],
];
const dragao = folhaDeQuadros(BATIDA, 4, [0, 0, ...DRAGAO], (i) => {
  const t = new Tela(...DRAGAO), f = (TAU * i) / BATIDA, dy = -3 * Math.cos(f - 0.6), corpo = hex("#a8641f"), longe = hex("#bd7628"), sombra = hex("#925418");
  const asa = (ox, oy, k, cor, veia) => {
    const ponto = (j) => {
      const s = Math.sin(f - (j ? 0.4 : 0)), [a, m, b] = [ASA[0][j], ASA[1][j], ASA[2][j]];
      return a.map((_, e) => [ox, oy][e] + k * (m[e] + ((a[e] - b[e]) / 2) * s + ((a[e] + b[e]) / 2 - m[e]) * s * s));
    };
    const S = [ox, oy], [P, ...pontas] = [0, 1, 2, 3, 4].map(ponto), borda = [S, P, pontas[0]];
    for (let j = 0; j < 3; j++) {
      const [a, b] = [pontas[j], pontas[j + 1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      borda.push([lerp(m[0], P[0], 0.26), lerp(m[1], P[1], 0.26)], b);
    }
    poligono(t, [...borda, [ox + 22, oy + 4]], cor);
    for (const d of pontas) cabo(t, ...P, ...d, veia);
    for (const v of [0, 1]) cabo(t, ox, oy + v, P[0], P[1] + v, veia);
  };
  asa(57, 57 + dy, 0.86, longe, corpo);
  // pescoço, tronco e cauda numa curva só
  for (const [x, y, l] of curva([[13, 64, 5], [22, 58, 4.5], [33, 58, 6], [45, 61, 11], [58, 63, 13], [70, 63, 9], [84, 59, 5.5], [100, 59, 3.6], [113, 53, 2.4], [122, 54, 1.2]], 3))
    for (let v = -l / 2; v <= l / 2; v += 0.5) t.px(x, y + dy * smooth(20, 60, x) * (1 - 0.6 * smooth(80, 120, x)) + v + 2.2 * smooth(70, 100, x) * Math.sin(f + x / 13), v > l * 0.2 ? sombra : corpo);
  poligono(t, [[4, 68], [9, 62], [16, 60], [24, 53], [20, 60], [27, 57], [20, 65], [13, 69]], corpo);
  poligono(t, [[6, 70], [14, 67], [18, 68], [11, 72]], sombra);
  for (let k = 0; k < 9; k++) poligono(t, [[29 + k * 6, 57 + dy - (k > 1 && k < 6 ? 2 : 0)], [32 + k * 6, 51 + dy], [34 + k * 6, 58 + dy]], corpo);
  for (const [x, y] of [[50, 67], [66, 67]]) poligono(t, [[x, y + dy], [x + 7, y + dy], [x + 14, y + 9 + dy], [x + 9, y + 12 + dy], [x + 7, y + 7 + dy]], sombra);
  asa(48, 59 + dy, 1, corpo, sombra);
  return t;
});

// ------------------------------------------------------------ 3. a parede: janelas góticas, com um rombo no meio
const VAOS = [36, 132, 228, 324, 420], NASCE = 118, PEITORIL = 250, MEIA = 28, ARCO = 58;
const arcos = VAOS.map((cx) => ogiva(cx, NASCE, MEIA, ARCO, PEITORIL)), molduras = VAOS.map((cx) => ogiva(cx, NASCE, MEIA + 6, ARCO + 9, PEITORIL));
const flor = (x, y, cx, cy, r, n, giro = 0) => {
  for (let i = 0; i < n; i++) if (Math.hypot(x + 0.5 - cx - r * 0.6 * Math.cos(giro + (TAU * i) / n), y + 0.5 - cy - r * 0.6 * Math.sin(giro + (TAU * i) / n)) < r * 0.42) return true;
  return Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r * 0.36;
};
/** Dentro do arco, onde a pedra rendilhada deixa passar luz. */
function vidro(i, x, y) {
  const cx = VAOS[i], dx = x + 0.5 - cx;
  if (!arcos[i](x, y)) return false;
  if (y >= NASCE + 7) return Math.abs(Math.abs(dx) - 9.5) > 1.2;
  if (flor(x, y, cx, NASCE - 31, 13, 4, Math.PI / 2) || flor(x, y, cx - 14, NASCE - 10, 10, 3, -Math.PI / 2) || flor(x, y, cx + 14, NASCE - 10, 10, 3, -Math.PI / 2)) return true;
  const m = Math.abs(dx) < 9.5 ? 0 : 19 * Math.sign(dx);
  return Math.abs(dx - m) < 7.6 * Math.sqrt(clamp((y - NASCE + 5) / 12)) && y > NASCE - 5;
}
// o rombo segue as fiadas de tijolo, por isso a borda tem dentes
const rombo = (x, y) => {
  const l = Math.floor(y / 6), X = Math.floor((x + (l % 2) * 5) / 10) * 10 + 5 - (l % 2) * 5, Y = l * 6 + 3;
  const teto = 111 + 13 * noise(X / 23, 41) + 7 * noise(X / 9, 42), piso = 238 - 26 * Math.max(0, noise(X / 17, 43)) - (Math.abs(X - 262) < 11 ? 34 : 0) + 6 * noise(X / 8, 44);
  if (y > 140 && (arcos[2](x, y) || arcos[3](x, y))) return true; // nestas duas não sobrou vidro
  return X > 193 + 9 * noise(Y / 15, 45) && X < 366 + 12 * noise(Y / 17, 46) && Y > teto && Y < piso;
};
const aberto = (x, y) => rombo(x, y) || VAOS.some((_, i) => vidro(i, x, y));
const pertoDaLuz = (x, y) => {
  let m = 0;
  for (const cx of VAOS) m = Math.max(m, Math.exp(-(((x - cx) / 50) ** 4) - ((y - 180) / 105) ** 4));
  return m;
};
const fundo = new Tela(W, H), luz = (x, y) => -0.26 + 0.24 * pertoDaLuz(x, y) - 0.26 * smooth(74, 20, y) - 0.2 * smooth(306, 352, y) + 0.08 * fbm(x / 34, y / 34, 51);
alvenaria(fundo, [0, 0, W, H], () => true, { semente: 52, pedra: TIJOLO, fria: TIJOLO, base: 0.6, alto: [5, 7], largo: [9, 17], junta: 0.24, luz });
// colunas finas entre as janelas, que sobem e abrem nas nervuras da abóbada
for (const cx of [-12, 84, 180, 276, 372, 468])
  for (let y = 0; y < 330; y++)
    for (let x = cx - 8; x < cx + 8; x++) {
      if (rombo(x, y)) continue;
      const u = (x - cx + 8) / 16, anel = [96, 97, 98, 250, 251, 252, 253].includes(y), k = 0.34 + 0.3 * Math.sin(Math.PI * ((u * 3) % 1)) - 0.12 * Math.abs(u - 0.5);
      fundo.px(x, y, tom(TIJOLO, k + luz(x, y) + 0.1 + (anel ? 0.16 : 0) + 0.05 * noise2(x / 2, y / 9, 53)));
    }
for (const cx of VAOS)
  for (const lado of [-1, 1])
    for (let i = 0; i <= 70; i++) {
      const u = i / 70, x = cx + lado * 48 * Math.cos((u * Math.PI) / 2) ** 0.8, y = 64 - 64 * Math.sin((u * Math.PI) / 2);
      for (let k = -2; k <= 2; k++) fundo.px(x + k * 0.6, y + k, tom(TIJOLO, 0.3 - 0.07 * k - 0.1 * u));
    }
// o fundo escuro da abóbada, com o rendilhado que mal se vê
for (let y = 0; y < 64; y++)
  for (let x = 0; x < W; x++) {
    const u = Math.abs(((x - 36 + 480) % 96) - 0) , d = Math.min(u, 96 - u) / 48, borda = 64 - 64 * Math.sqrt(Math.max(0, 1 - d ** 2.4));
    if (y < borda - 3) fundo.px(x, y, tom(TIJOLO, 0.06 + (x % 8 === 0 ? 0.1 : 0) + ((y + (x >> 3)) % 13 === 0 ? 0.08 : 0)));
  }
// molduras das janelas, vidro e o que está quebrado
const VITRAL = hex("#c9741f");
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (rombo(x, y)) {
      fundo.px(x, y, 0);
      continue;
    }
    VAOS.forEach((cx, i) => {
      if (!molduras[i](x, y)) return;
      if (vidro(i, x, y)) {
        const trama = y > NASCE && ((x + y) % 7 === 0 || (x - y + 700) % 7 === 0);
        fundo.px(x, y, rgba(trama ? hex("#6b3a12") : VITRAL, trama ? 0.62 : 0.2 + 0.24 * smooth(NASCE, PEITORIL, y) + 0.08 * noise2(x / 6, y / 8, 54)));
      } else if (arcos[i](x, y)) fundo.px(x, y, tom(TIJOLO, vidro(i, x - 1, y - 1) || vidro(i, x, y - 1) ? 0.5 : 0.16));
      else fundo.px(x, y, tom(TIJOLO, 0.52 + luz(x, y) + (arcos[i](x + Math.sign(cx - x) * 2, y + 2) ? -0.24 : 0.1) + 0.06 * noise2(x / 3, y / 3, 55)));
    });
  }
// a beirada do rombo pega sol por cima e fica escura por dentro
for (let y = 1; y < H - 1; y++)
  for (let x = 1; x < W - 1; x++) {
    if (rombo(x, y) || aberto(x, y)) continue;
    if (rombo(x, y - 1) || rombo(x, y - 2)) fundo.px(x, y, tom(TIJOLO, 0.92 - (rombo(x, y - 1) ? 0 : 0.14)));
    else if (rombo(x - 1, y) || rombo(x + 1, y)) fundo.px(x, y, tom(TIJOLO, 0.66));
    else if (rombo(x, y + 1) || rombo(x, y + 2)) fundo.px(x, y, tom(TIJOLO, 0.08));
  }
// ferros tortos que sobraram das janelas
for (const [x, y0, y1, l] of [[219, 112, 158, 2], [237, 112, 140, 2], [315, 112, 150, 2], [334, 112, 171, 2], [219, 190, 246, 2], [238, 204, 246, 2], [313, 196, 246, 2], [331, 214, 246, 2], [345, 206, 246, 2]])
  for (let y = y0; y < y1; y++) for (let k = 0; k < l; k++) fundo.px(x + k, y, tom(FERRO, k ? 0.2 : 0.42));
// peitoril, painéis entalhados e rodapé
const friso = (y, h, claro) => {
  for (let v = 0; v < h; v++) for (let x = 0; x < W; x++) if (!rombo(x, y + v)) fundo.px(x, y + v, tom(TIJOLO, claro - (v / h) * 0.42 + (v === 0 ? 0.16 : 0) + 0.5 * luz(x, y) + 0.06 * noise2(x / 5, v, 56)));
};
friso(PEITORIL, 5, 0.86);
friso(277, 4, 0.72);
friso(322, 5, 0.6);
for (let i = 0; i < 20; i++)
  for (let y = 284; y < 320; y++)
    for (let x = i * 24 + 2; x < i * 24 + 22; x++) {
      const u = x - i * 24 - 2, v = y - 284, borda = u < 1 || u > 18 || v < 1 || v > 34, f = flor(x, y, i * 24 + 12, 302, 10, 4, i % 2 ? Math.PI / 4 : 0);
      fundo.px(x, y, tom(TIJOLO, (borda ? 0.24 : f ? 0.36 + (flor(x, y + 1, i * 24 + 12, 302, 10, 4, i % 2 ? Math.PI / 4 : 0) ? 0 : 0.32) : 0.56) + luz(x, y) + 0.05 * noise2(x / 3, y / 3, 57)));
    }

// ------------------------------------------------------------ 4. velas
const VELAS = [], CLAROES = [];
/** Um punhado de velas em cima de y, de x0 a x1. */
function velas(t, x0, x1, y, n, semente, raio = 40) {
  const RV = new Rng(semente);
  for (let i = 0; i < n; i++) {
    const x = Math.round(lerp(x0, x1, n === 1 ? 0.5 : i / (n - 1)) + RV.range(-1, 1)), h = RV.int(3, 9);
    for (let v = 0; v < h; v++) for (let k = 0; k < 3; k++) t.px(x - 1 + k, y - 1 - v, tom(CERA, 0.92 - 0.24 * k + (0.1 * (h - 1 - v)) / h));
    t.px(x - 2, y - 1, CERA[1]);
    t.px(x + 2, y - 1, CERA[0]);
    VELAS.push([x - 3, y - h - 8, +RV.range(0, 1).toFixed(2)]);
  }
  if (raio) CLAROES.push([Math.round((x0 + x1) / 2), y - 9, raio]);
}
for (const [x0, x1, n, s] of [[72, 96, 6, 1], [168, 192, 5, 2], [366, 384, 4, 3]]) velas(fundo, x0, x1, PEITORIL, n, 60 + s, 44);
for (const [x, y, r] of CLAROES) iluminar(fundo, x, y + 4, r * 1.3, hex("#ffb04a"), 0.55, { base: 0.24, pode: (X, Y) => !aberto(X, Y) });

// balaustrada quebrada, atrás do jogador, nas duas pontas do piso
function balaustre(x, y) {
  for (let v = 0; v < 25; v++)
    for (let u = 0; u < 26; u++) {
      const f = flor(u, v, 13, 13, 9.5, 4, Math.PI / 4), quadro = u < 2 || u > 23 || v < 3 || v > 22;
      if (f && !quadro) continue;
      fundo.px(x + u, y + v, tom(FERRO, quadro ? (v === 0 ? 0.94 : v < 3 ? 0.76 : u === 0 ? 0.7 : 0.5) : 0.58 + (flor(u, v - 1, 13, 13, 9.5, 4, Math.PI / 4) ? 0.26 : 0) - 0.05 * noise2(u, v, 58)));
    }
}
for (const x of [295, 321]) balaustre(x, 275);
velas(fundo, 299, 343, 275, 6, 71, 46);
velas(fundo, 6, 40, 276, 7, 72, 48);
velas(fundo, 462, 476, 216, 3, 73, 34);
velas(fundo, 5, 22, 36, 3, 74, 34);

// ------------------------------------------------------------ 5. o que é sólido
const blocos = new Tela(W, H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const a = chao.acima(x, y);
    if (!a || (y >= 132 && y < 144) || (y >= 96 && y < 108 && x > 100)) continue;
    // cornija clara em cima, arquinhos cegos embaixo dela e colunas escuras no resto
    let k = [0.98, 0.84, 0.66, 0.5, 0.26, 0.46][a - 1] ?? 0;
    if (a > 6 && a <= 24) {
      const u = ((x + 240) % 12) - 5.5, v = a - 14, d = Math.hypot(u, Math.min(0, v));
      k = a > 9 && a < 22 && d < 3.7 ? 0.03 + 0.014 * (a - 9) : 0.4 - 0.007 * a + (d < 5 && v < 2 ? 0.16 : 0) + (a > 21 ? 0.1 : 0);
    } else if (a > 24) {
      const u = ((x + 240) % 12) / 12;
      k = a < 28 ? 0.48 - 0.07 * (a - 25) : 0.13 + 0.25 * Math.sin(Math.PI * u) ** 2 * smooth(150, 30, a) + 0.03;
    }
    blocos.px(x, y, tom(FERRO, k + 0.07 * noise2(x / 4, y / 3, 81) + 0.05 * (rand(x, y, 82) - 0.5)));
  }
// lascas nas pontas do piso quebrado
for (const [x0, dir] of [[240, 1], [347, -1]])
  for (let v = 5; v < 24; v++) for (let k = 0; k < 2.5 + 2.5 * noise(v / 3, 83 + dir); k++) blocos.px(x0 + dir * k, 300 + v, 0);
// lustres: um aro de ferro com arabescos, preso por correntes
function lustre(x0, x1, y, alto) {
  const cx = (x0 + x1) / 2, meia = (x1 - x0) / 2, elo = (i) => tom(FERRO, i % 3 ? 0.36 : 0.06);
  for (const x of [x0 + 3, x1 - 4]) cabo(fundo, x, y, cx, y - alto, elo);
  cabo(fundo, cx, y, cx, 0, elo);
  for (let v = 0; v < 10; v++)
    for (let x = x0 - 1; x < x1 + 1; x++) {
      const furo = v > 3 && v < 7 && (x - x0 + 1) % 8 > 1 && (x - x0 + 1) % 8 < 6;
      blocos.px(x, y + v, tom(FERRO, v === 0 ? 0.96 : v === 1 ? 0.78 : furo ? 0.02 : v === 3 ? 0.46 : 0.26));
    }
  for (let a = 0; a < 40; a++) for (const lado of [-1, 1]) {
    const u = a / 39, X = cx + lado * meia * (1 - u) * 0.92, Y = y + 10 + 15 * Math.sin((u * Math.PI) / 2) - 5 * Math.sin(u * Math.PI);
    blocos.px(X, Y, tom(FERRO, 0.4));
    blocos.px(X, Y + 1, tom(FERRO, 0.12));
  }
  for (const f of [-0.62, 0.62]) for (let a = 0; a < TAU * 1.4; a += 0.2) blocos.px(cx + f * meia + (4.4 - a * 0.42) * Math.cos(a), y + 14 + (4.4 - a * 0.42) * Math.sin(a), tom(FERRO, 0.34));
  for (let v = 0; v < 9; v++) for (let k = -1; k <= 1; k++) if (Math.abs(k) < 2 - v / 5) blocos.px(cx + k, y + 22 + v, tom(FERRO, 0.44 - 0.16 * k));
  velas(fundo, x0 + 3, x1 - 4, y, Math.round((x1 - x0) / 11), x0, 46);
}
lustre(300, 360, 132, 44);
lustre(168, 216, 96, 40);
// correntes soltas e cabos atravessando a nave
const corrente = (i) => tom(FERRO, i % 4 < 2 ? 0.14 : 0.3);
for (const [x, y0, y1] of [[64, 40, 132], [110, 0, 88], [252, 0, 122], [392, 0, 96], [446, 0, 150]]) cabo(fundo, x, y0, x, y1, corrente);
cabo(fundo, 0, 150, 300, 66, tom(FERRO, 0.1), 12);
cabo(fundo, 0, 162, 480, 30, tom(FERRO, 0.1), 16);
for (const [x, y, r] of CLAROES) iluminar(blocos, x, y + 6, r, hex("#ff9c3a"), 0.5, { base: 0.2 });

// ------------------------------------------------------------ 6. o que se mexe
const CHAMA = ["..y..", "..y..", ".yw..", ".yww.", ".owo.", ".oro.", "..r.."], CHAMA2 = ["...y.", "..y..", "..yw.", ".yww.", ".owo.", ".oro.", "..r.."], CHAMA3 = [".....", "..y..", "..y..", ".wwy.", ".owo.", ".oro.", "..r.."];
const FOGO = { y: hex("#ffd45a"), w: hex("#fffbe0"), o: hex("#ffae3c"), r: hex("#e2701f") };
const chama = folhaDeQuadros(6, 6, [0, 0, 7, 9], (i) => {
  const t = new Tela(7, 9), q = [CHAMA, CHAMA2, CHAMA, CHAMA3, CHAMA2, CHAMA3][i];
  q.forEach((l, y) => [...l].forEach((ch, x) => ch !== "." && t.px(x + 1, y + 1, FOGO[ch])));
  return t;
});
const raios = new Tela(W, H).cada((x, y) => {
  let f = 0;
  for (const [cx, l, k] of [[36, 20, 0.6], [132, 21, 0.8], [228, 26, 0.9], [318, 34, 1], [420, 20, 0.7]]) {
    const d = y - 130, c = cx - d * 0.7;
    if (d > 0) f += k * Math.max(0, 1 - ((x - c) / (l + d * 0.06)) ** 2) * smooth(215, 50, d);
  }
  const v = degrau(f * (0.78 + 0.22 * noise((x + y * 0.7) / 6, 91)), 6, x, y);
  return v > 0 ? rgba(hex("#ffb751"), Math.min(0.2, v * 0.15)) : 0;
});

const cinza = (n, semente) => ({ tipo: "particulas", soma: true, n, semente, area: [0, 30, 480, 320], vx: -3, vy: -7, balanco: [10, 5], tamanho: [1, 2], cores: ["ffc65a", "ff9c3a", "ffe6a8"], pisca: 5, halo: 5, forca: 0.75 });
salvarCena("1-3/2", "Catedral do Dragão", { ceu, nuvens, dragao, fundo, raios, blocos, chama }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "nuvens", corre: -3 },
    { tipo: "quadros", arquivo: "dragao", quadros: BATIDA, colunas: 4, porSegundo: 9, em: [[480, 100, 9]], voo: { x: -610, y: 14, dura: 24, pausa: 7, balanco: 9 } },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.65, 1, 13] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "chama", quadros: 6, porSegundo: 9, em: VELAS },
    { tipo: "luzes", cor: "ff9c3a", forca: 0.3, em: CLAROES },
    cinza(24, 0),
  ],
  frente: [cinza(8, 40)],
});

// ============================================================ o primeiro andar: a cripta embaixo da catedral
{
  const P = pisos("1-3/1").filter((p) => p.x0 >= 48 && p.x1 <= 432), dentro = mapa("1-3/1"), f = new Tela(W, H), b = new Tela(W, H), v0 = VELAS.length, c0 = CLAROES.length;
  const NICHOS = [[110, 128, 38, 58, 330], [240, 112, 46, 72, 330], [370, 128, 38, 58, 330]], ogivas = NICHOS.map(([cx, cy, m, a, y1]) => ogiva(cx, cy, m, a, y1)), nicho = (x, y) => ogivas.findIndex((o) => o(x, y));
  alvenaria(f, [0, 0, W, H], (x, y) => nicho(x, y) < 0, { semente: 601, pedra: TIJOLO, fria: TIJOLO, base: 0.36, alto: [9, 11], largo: [15, 24], luz: (x, y) => 0.16 * Math.exp(-(((x - 246) / 130) ** 2) - (y / 190) ** 2) - 0.2 * smooth(230, H, y) });
  // o fundo dos nichos: parede escura, ossos nas prateleiras e um túmulo com a estátua deitada
  f.cada((x, y, c) => { const i = nicho(x, y); if (i < 0) return c; const [cx, cy, m] = NICHOS[i], u = (x - cx) / m, est = i !== 1 && y > 132 && y < 262 ? (y - 132) % 32 : 99; return tom(TIJOLO, clamp(0.09 + 0.08 * (1 - Math.abs(u)) + 0.05 * noise2(x / 5, y / 7, 602) + (est < 3 ? [0.28, 0.2, 0.08][est] : 0) - (u < -0.72 ? 0.05 : 0))); });
  for (const i of [0, 2]) for (let j = 0; j < 4; j++) for (let k = 0; k < 7; k++) { const x = NICHOS[i][0] - 30 + k * 9 + Math.floor(3 * rand(k, j, 603)), y = 131 + j * 32; if (rand(k, j + i * 9, 604) < 0.24 || nicho(x, y - 7) < 0 || nicho(x + 6, y - 7) < 0) continue; desenho(f, [".aaaa.", "aabbaa", "akbkba", "aabbaa", ".akak."], { a: TIJOLO[6], b: TIJOLO[7], k: TIJOLO[1] }, x, y - 5); }
  NICHOS.forEach(([cx, cy, m, a, y1], i) => { for (let y = 0; y < y1; y++) for (let x = cx - m - 12; x < cx + m + 12; x++) if (nicho(x, y) < 0 && (ogiva(cx, cy, m + 9, a + 11, y1)(x, y))) { const e = ogiva(cx, cy, m + 2, a + 3, y1)(x, y), g = ogiva(cx, cy, m + 6, a + 7, y1)(x, y); f.px(x, y, tom(TIJOLO, clamp((e ? 0.24 : g ? 0.62 : 0.44) + (x < cx ? 0.06 : -0.08) - 0.24 * smooth(200, H, y)))); } });
  relevo(f, [204, 250, 276, 330], (x, y) => (y >= 262 || (y >= 254 && x > 200 && x < 280) ? (y < 262 ? 0.6 - (y - 254) * 0.04 : 0.34 + ((x - 204) % 18 < 2 ? -0.16 : 0) + (y > 270 && y < 272 ? 0.12 : 0)) : undefined), TIJOLO);
  for (let x = 208; x < 272; x++) { const u = (x - 208) / 64, h = u < 0.16 ? 9 : u < 0.2 ? 5 : u < 0.62 ? 8 - 3 * Math.abs(u - 0.4) * 4 : 5 - 4 * (u - 0.62); for (let v = 0; v < h; v++) f.px(x, 253 - v, tom(TIJOLO, 0.72 - 0.05 * (h - v) - 0.16 * u + (v > h - 2 ? 0.14 : 0))); }
  // as nervuras do teto e a grade por onde entra a luz da catedral
  for (const [x, s] of [[175, 1], [305, -1]]) { for (let y = 0; y < H; y++) for (let u = -7; u < 7; u++) f.px(x + u, y, tom(TIJOLO, clamp(0.52 - 0.034 * (u + 7) * 1 + (u === -7 || u === 6 ? -0.2 : 0) + (Math.abs(u) === 3 ? -0.14 : 0) - 0.28 * smooth(150, H, y) + (y % 58 < 2 ? -0.2 : 0)))); for (let v = 0; v < 12; v++) for (let u = -10 - (v < 4 ? 2 : 0); u < 10 + (v < 4 ? 2 : 0); u++) f.px(x + u, 118 + v, tom(TIJOLO, 0.7 - 0.05 * v - 0.016 * (u + 10))); }
  alvenaria(b, [0, 0, W, H], (x, y) => dentro(x, y) && (x < 48 || x >= 432), { semente: 611, pedra: TIJOLO, fria: TIJOLO, base: 0.42, alto: [11, 12], largo: [17, 27], luz: (x, y) => 0.16 * smooth(30, 47, x < 240 ? x : 479 - x) - 0.2 * smooth(120, 264, y) });
  for (const [x0, x1, y] of [[0, 48, 252], [432, 480, 228]]) for (let v = 0; v < 12; v++) for (let x = x0; x < x1; x++) b.px(x, y + v, tom(TIJOLO, [0.7, 0.6, 0.5, 0.2, 0.36, 0.34, 0.32, 0.3, 0.26, 0.2, 0.14, 0.08][v] + 0.04 * noise(x / 4, y)));
  P.forEach((p, i) => { laje(b, f, p, { pedra: TIJOLO, semente: 621 + i, claro: 0.5, luz: () => 0.06 }); sombraDe(f, p, 0.5); velas(f, p.x0 + 5, i % 2 ? p.x0 + 18 : p.x1 - 6, p.y, i % 2 ? 3 : 5, 631 + i, 44); });
  velas(f, 210, 226, 254, 3, 641, 40); velas(f, 254, 270, 254, 3, 642, 40); velas(f, 84, 136, 324, 7, 643, 60); velas(f, 344, 398, 324, 7, 644, 60);
  for (const [x, y] of [[70, 70], [410, 96], [306, 60]]) { elos(f, x, 0, y, FERRO.slice(3)); for (let a = 0; a < TAU; a += 0.05) f.px(x + 11 * Math.cos(a), y + 5 + 4 * Math.sin(a), tom(FERRO, 0.6 - 0.2 * Math.cos(a))); velas(f, x - 9, x + 9, y + 3, 4, x, 50); }
  CLAROES.slice(c0).forEach(([x, y, r]) => { iluminar(f, x, y, r * 1.3, hex("#ff9c3a"), 0.5, { base: 0.12 }); iluminar(b, x, y, r, hex("#ff9c3a"), 0.4, { base: 0.1 }); });
  vinheta(f, TIJOLO[0], 0.6, [240, 130]);
  salvarCena("1-3/1", "Catedral do Dragão", { fundo: f, raios: feixes([262, -120], [[-0.26, 0.05, 1], [-0.08, 0.06, 1], [0.12, 0.05, 0.9], [0.3, 0.05, 0.7]], hex("#ffc060"), { alcance: 440, forca: 0.26, semente: 651 }), blocos: b, chama }, {
    atras: [
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.6, 1, 13] }, { tipo: "imagem", arquivo: "blocos" },
      { tipo: "quadros", arquivo: "chama", quadros: 6, porSegundo: 9, em: VELAS.slice(v0) }, { tipo: "luzes", cor: "ff9c3a", forca: 0.3, em: CLAROES.slice(c0) }, cinza(22, 60),
    ],
    frente: [cinza(8, 90)],
  });
}
