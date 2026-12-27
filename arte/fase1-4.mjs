// Pinta o cenário da quarta fase: a casa das máquinas de um relógio de torre, ao pôr do sol.
//   node arte/fase1-4.mjs            grava as camadas em src/main/resources/cenario/1-4
//   node arte/fase1-4.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, cabo, clamp, degrau, fbm, folhaDeQuadros, H, hex, iluminar, mapa, massa, noise, noise2, nuvem, pisos, poligono, rampa, rand,
  relevo, rgba, Rng, salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { elos, laje, prancha, sino, sombraDe } from "./pecas.mjs";

const PEDRA = rampa("#0b0d11", "#131a1f", "#1c292e", "#25393e", "#304a4e", "#3d5d5f", "#4e7171", "#658985", "#86a8a0", "#b4cfc0");
const PARDA = rampa("#0e0d10", "#1a191c", "#282829", "#373a38", "#484d49", "#5b625b", "#727a70", "#8d9587", "#adb3a1", "#ced3bf");
const BRONZE = rampa("#140909", "#271311", "#3d1f18", "#583021", "#76442a", "#965d36", "#b77c46", "#d6a35e", "#efca82", "#fff0b8");
const CEU = rampa("#e06a3c", "#ea7a3f", "#f48846", "#f6984c", "#f5aa54", "#f6be60", "#f9d474", "#fbe88c", "#fcf4bc");
const CREME = rampa("#f29a50", "#f6b45e", "#f9cf72", "#fbe58a", "#fcf1a8", "#fef8d2");
const MALVA = rampa("#6f5f78", "#7f6c81", "#927a88", "#a98a8e", "#c49b92", "#e2b090");
const VIDRO = rampa("#4a1a0a", "#6e2a0a", "#943e0b", "#b6541a", "#d66d20", "#ed8127", "#f59a35", "#f8b84e", "#f9d47a", "#fdf0b4");
const PANO = rampa("#1b0a18", "#2f0f20", "#481527", "#631b2d", "#7f2735", "#9c393e", "#c05c4a");

const solido = mapa("1-4/1"), chao = massa(solido, { semente: 23, lado: 1.4, desce: 2, come: 2.5 });
const PESOS = [[360, 84], [360, 192]], VIGA = [264, 240];

// ------------------------------------------------------------ 1. o céu do fim da tarde
const ceu = new Tela(W, H).cada((x, y) => tom(CEU, degrau(clamp(0.1 + 0.52 * smooth(0, 240, y) + 0.2 * fbm(x / 80, y / 18, 31), 0, 0.999), 16, x, y)));
poligono(ceu, [[307, 250], [308, 176], [304, 176], [304, 170], [308, 167], [311, 150], [313, 134], [315, 150], [318, 167], [322, 170], [322, 176], [318, 176], [319, 250]], hex("#c98c7c"));
const nuvens = new Tela(W, 270), RN = new Rng(33);
const sopra = (r) => (x, y, k) => nuvens.px(((Math.floor(x) % W) + W) % W, y, tom(r, k));
for (let i = 0; i < 9; i++) nuvem(sopra(CREME), (i / 9) * W + RN.range(-14, 14), RN.range(18, 190), RN.range(44, 96), RN.range(12, 26), { n: 9, semente: 40 + i, claro: 0.74 });
for (let i = 0; i < 9; i++) nuvem(sopra(MALVA), (i / 9) * W + RN.range(-14, 14), 268, RN.range(70, 120), RN.range(32, 74), { n: 11, semente: 60 + i, claro: 0.72 });

// ------------------------------------------------------------ 2. a parede, com os vãos
const RX = 128, RY = 166, RV = 70, JANELAS = [[290, 126, 40, 44, 236], [396, 116, 47, 50, 244]];
const vaos = JANELAS.map((j) => vao(...j)), naJanela = (x, y) => vaos.some((v) => v(x, y));
const moldura = JANELAS.map(([cx, cy, rx, ry, yb]) => vao(cx, cy, rx + 7, ry + 7, yb));
const raio = (x, y) => Math.hypot(x + 0.5 - RX, y + 0.5 - RY);
// o telhado caiu em cima da passarela: é por ali que se sai
const teto = (x, y) => y < 27 + 7 * noise(x / 13, 41) + 3 * noise(x / 4, 42) && x > 143 + 6 * noise(y / 6, 43) && x < 338 + 7 * noise(y / 7, 44);
const luz = (x, y) => {
  let k = -0.13 - 0.2 * smooth(255, 345, y) - 0.16 * smooth(50, 4, y) + 0.09 * fbm(x / 46, y / 46, 51);
  for (const [cx, cy, rx] of JANELAS) k += 0.13 * Math.exp(-(((x - cx) / (rx + 24)) ** 4) - ((y - cy - 60) / 110) ** 4);
  return k + 0.1 * Math.exp(-((raio(x, y) / 104) ** 6));
};
const fundo = new Tela(W, H);
alvenaria(fundo, [0, 0, W, H], () => true, { semente: 52, pedra: PEDRA, fria: PARDA, base: 0.5, alto: [11, 19], largo: [16, 38], junta: 0.2, luz });
// reboco velho, que cobre parte das pedras
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const n = fbm(x / 30, y / 26, 53) + 0.14 * noise2(x / 5, y / 5, 54), b = fbm(x / 30, (y + 1.6) / 26, 53) + 0.14 * noise2(x / 5, (y + 1.6) / 5, 54);
    if (n > 0.16) fundo.px(x, y, tom(PEDRA, 0.44 + luz(x, y) + 0.05 * noise2(x / 9, y / 4, 55) - (b <= 0.16 ? 0.16 : 0)));
  }
for (const [x, y, l] of [[176, 34, 70], [262, 30, 90], [326, 16, 60]]) nuvem(sopra(CREME), x, y, l, 15, { n: 8, semente: 80 + x, claro: 0.7 });
// pilastras entre os vãos
for (const [x0, x1] of [[333, 346], [452, 466], [226, 240]])
  for (let y = 0; y < 262; y++)
    for (let x = x0; x < x1; x++) {
      const u = (x - x0) / (x1 - x0 - 1), anel = y < 74 && y > 62, base = y > 246;
      if (y > 60) fundo.px(x, y, tom(PEDRA, 0.62 - 0.42 * u + luz(x, y) + (anel || base ? 0.13 : 0) - (y === 74 || y === 63 || y === 246 || u === 1 ? 0.24 : 0) + 0.05 * noise2(x / 2, y / 11, 56)));
    }
// molduras das janelas e ferragens
JANELAS.forEach(([cx, cy, rx, ry, yb], j) => {
  for (let y = 40; y < yb + 7; y++)
    for (let x = Math.floor(cx - rx - 9); x <= cx + rx + 9; x++) {
      if (y >= yb) {
        fundo.px(x, y, tom(PEDRA, [0.36, 0.3, 0.32, 0.28, 0.24, 0.18, 0.06][y - yb]));
        continue;
      }
      if (vaos[j](x, y) || !moldura[j](x, y)) continue;
      const a = y < cy ? Math.atan2(cy - y, x - cx) * 8 : (y - cy) / 13, s = y < cy ? a - Math.floor(a) : (y - cy) % 13 / 13, borda = vaos[j](x + Math.sign(cx - x) * 2, y + (y < cy ? 2 : 0));
      if (y < cy + 30 && noise2(x / 5, y / 5, 57 + j) > 0.62) continue;
      fundo.px(x, y, tom(PEDRA, (s < 0.1 ? 0.2 : borda ? 0.8 : 0.56) + 0.5 * luz(x, y) + 0.1 * (rand(Math.floor(a), 58 + j) - 0.5) + (x > cx ? -0.1 : 0.03)));
    }
  const yj = cy - 4, barra = (x, y) => {
    const dx = x + 0.5 - cx;
    if (Math.abs(dx) < 1.6 && y > yj) return 0.42;
    if (Math.abs(Math.abs(dx) - (yj - y) * 0.9) < 2 && y <= yj) return 0.42;
    if (Math.abs(Math.abs(dx) - rx * 0.56) < 1.1 && y > yj + 12) return 0.34;
    return Math.abs(y - yj - 13) < 1.4 || Math.abs(y - yj - 66) < 1.4 ? 0.42 : undefined;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (vaos[j](x, y)) fundo.px(x, y, 0);
  relevo(fundo, [cx - rx, cy - ry, cx + rx, yb], (x, y) => (vaos[j](x, y) ? barra(x, y) : undefined), PEDRA, { brilho: 0.16, sombra: 0.12 });
});
for (let y = 0; y < 48; y++)
  for (let x = 100; x < 380; x++) {
    if (teto(x, y)) fundo.px(x, y, 0);
    else if (teto(x, y - 1) || teto(x, y - 2)) fundo.px(x, y, tom(PEDRA, 0.86));
    else if (teto(x - 1, y) || teto(x + 1, y)) fundo.px(x, y, tom(PEDRA, 0.6));
  }

// ------------------------------------------------------------ 3. o vitral-relógio
const FERRO = rampa("#120a0c", "#1f1214", "#33201d", "#523527", "#7a5434");
const quebrado = (x, y) => {
  const a = Math.atan2(y - RY, x - RX), d = raio(x, y);
  return (d > 30 && Math.abs(Math.abs(a) - 2.96) < 0.34 + 0.12 * noise(d / 5, 61)) || (d > 50 && Math.abs(a - 1.02) < 0.13 + 0.1 * noise(d / 4, 62));
};
for (let y = RY - 92; y <= RY + 92; y++)
  for (let x = RX - 92; x <= RX + 92; x++) {
    const d = raio(x, y), dx = x + 0.5 - RX, dy = y + 0.5 - RY, a = Math.atan2(dy, dx), volta = (a / TAU + 1) % 1;
    if (d > 89) continue;
    if (d > RV + 2) {
      // aro de pedra, com as doze horas em bronze
      const s = volta * 26, f = s - Math.floor(s), h = (volta * 12 + 0.5) % 1 - 0.5, l = (-dx * 0.5 - dy * 0.85) / d, junta = f * d * TAU / 26 < 1.1;
      if (d > 87) fundo.tinge(x, y, PEDRA[0], 0.7);
      else if (Math.abs(h) * d * TAU / 12 < (Math.floor(volta * 12 + 0.5) % 3 ? 1.6 : 2.7) && d > 75.5 && d < 84) fundo.px(x, y, tom(BRONZE, 0.66 + 0.2 * l));
      else fundo.px(x, y, tom(PEDRA, (junta ? 0.2 : d > 85 ? 0.62 + 0.22 * l : d < RV + 4.5 ? 0.24 - 0.16 * l : 0.52 + 0.08 * l) + 0.12 * (rand(Math.floor(s), 63) - 0.5) + 0.05 * noise2(x / 2.5, y / 2.5, 64)));
      continue;
    }
    if (d > RV - 1) {
      fundo.px(x, y, tom(FERRO, 0.1));
      continue;
    }
    const aro = [14, 30, 47].some((r) => Math.abs(d - r) < 1.1), cruz = Math.abs(dx) < 1.6 || Math.abs(dy) < 1.6;
    if (cruz || aro) {
      fundo.px(x, y, tom(FERRO, Math.abs(dx) < 0.6 || (Math.abs(dy) < 0.6 && !aro) ? 0.5 : 0.1));
      continue;
    }
    const n = d < 14 ? 6 : d < 30 ? 8 : d < 47 ? 16 : 44, s = (volta + (d < 14 ? d / 60 : 0)) * n, f = s - Math.floor(s), chumbo = f * d * TAU / n < 1;
    if (quebrado(x, y)) {
      fundo.px(x, y, chumbo && d < 58 && rand(Math.floor(s), 65) < 0.5 ? tom(FERRO, 0.2) : 0);
      continue;
    }
    const grupo = d < 47 ? Math.floor(s) : Math.floor(s / 2.4), k = 0.66 + 0.34 * (rand(grupo, d < 14 ? 1 : d < 30 ? 2 : d < 47 ? 3 : 4, 66) - 0.5) + (0.16 * (dy - dx)) / RV + 0.1 * noise(a * 26 + d / 30, 67) + 0.06 * noise2(x / 3, y / 3, 68);
    fundo.px(x, y, chumbo ? tom(VIDRO, d < 47 ? 0.08 : k - 0.42) : tom(VIDRO, k));
  }
for (const [cx, cy, rx] of JANELAS) iluminar(fundo, cx, cy + 50, rx * 2.4, hex("#ff8a3a"), 0.5, { base: 0.12, pode: (x, y) => raio(x, y) > RV });
iluminar(fundo, RX, RY, 150, hex("#ff8428"), 0.62, { base: 0.1, pode: (x, y) => raio(x, y) > RV });

// ------------------------------------------------------------ 4. o que se mexe: engrenagens, pêndulo, ponteiros e flâmulas
/** Engrenagem de n dentes e s raios (n múltiplo de s). Um passo de `gira` anda um dente. */
const engrenagem = (t, cx, cy, r, n, s, gira, base) =>
  relevo(t, [Math.floor(cx - r - 6), Math.floor(cy - r - 6), Math.ceil(cx + r + 6), Math.ceil(cy + r + 6)], (x, y) => {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy), volta = Math.atan2(dy, dx) / TAU - gira / n + 2;
    const dente = Math.abs(((volta * n) % 1) - 0.5) < 0.29 - 0.012 * (d - r + 4);
    if (d > (dente ? r + 4 : r - 3.5) || d < r * 0.08) return undefined;
    if (d > r - 12) return base + (d < r - 10 ? 0.12 : d > r - 5 ? 0.06 : 0) + (Math.abs(d - r + 7.5) < 0.8 ? -0.12 : 0);
    if (d < r * 0.26) return base + 0.1 - (Math.abs(d - r * 0.17) < 0.9 ? 0.18 : 0);
    const q = Math.abs(((volta * s) % 1) - 0.5) * (TAU / s) * d;
    return q < 2.4 + r * 0.035 + 0.03 * Math.abs(d - r * 0.55) ? base + 0.03 : undefined;
  }, BRONZE);
const PASSO = 4; // quadros por dente
const roda = (r, n, s, sentido, base, fase = 0) => {
  const lado = 2 * (r + 6) + 2, q = (n / s) * PASSO;
  return [folhaDeQuadros(q, Math.min(q, 8), [0, 0, lado, lado], (i) => {
    const t = new Tela(lado, lado);
    engrenagem(t, lado / 2, lado / 2, r, n, s, (sentido * i) / PASSO + fase, base);
    return t;
  }), q, lado / 2];
};
const RODAS = [
  // [nome, centro, raio, dentes, raios, sentido, tom, fase]: cada par encosta dente com vão
  ["roda1", 50, 304, 44, 16, 4, 1, 0.33, 0], ["roda2", 107, 338, 22, 8, 4, -1, 0.42, 0.42],
  ["roda3", 424, 322, 55, 20, 5, -1, 0.31, 0], ["roda4", 339, 343, 33, 12, 4, 1, 0.4, 0.3], ["roda5", 24, 230, 16.5, 6, 3, -1, 0.44, 0.1],
].map(([nome, cx, cy, r, n, s, sentido, base, fase]) => ({ nome, cx, cy, r, folha: roda(r, n, s, sentido, base, fase) }));

const PENDULO = [84, 176], BATIDAS = 20;
const pendulo = folhaDeQuadros(BATIDAS, 10, [0, 0, ...PENDULO], (i) => {
  const t = new Tela(...PENDULO), a = 0.15 * Math.sin((TAU * i) / BATIDAS), L = 156, bx = 42 + L * Math.sin(a), by = L * Math.cos(a);
  for (let k = 0; k < L; k++) for (const e of [0, 1]) t.px(41 + e + k * Math.sin(a), k * Math.cos(a), tom(BRONZE, e ? 0.3 : 0.66));
  relevo(t, [0, 120, 84, 176], (x, y) => {
    const d = Math.hypot(x + 0.5 - bx, y + 0.5 - by);
    return d < 14 ? 0.62 - (Math.abs(d - 10) < 0.8 ? 0.24 : 0) + (0.2 * (bx - x + by - y)) / 14 : undefined;
  }, BRONZE);
  return t;
});

const MOSTRADOR = 2 * 64, ponteiro = (n, comp, larg) => folhaDeQuadros(n, 10, [0, 0, MOSTRADOR, MOSTRADOR], (i) => {
  const t = new Tela(MOSTRADOR, MOSTRADOR), a = (TAU * i) / n, s = Math.sin(a), c = -Math.cos(a);
  relevo(t, [0, 0, MOSTRADOR, MOSTRADOR], (x, y) => {
    const dx = x + 0.5 - 64, dy = y + 0.5 - 64, v = dx * s + dy * c, u = Math.abs(dx * -c + dy * s);
    if (Math.hypot(dx, dy) < 5) return 0.6;
    const lanca = v > comp - 15 ? (comp - v) * 0.36 : v > 0 ? larg : v > -13 ? larg + 0.8 : -1;
    return u <= lanca ? 0.16 : undefined;
  }, BRONZE, { brilho: 0.3, sombra: 0.1 });
  return t;
});

const flamula = folhaDeQuadros(8, 8, [0, 0, 34, 132], (i) => {
  const t = new Tela(34, 132);
  for (let y = 0; y < 130; y++)
    for (let u = 0; u < 24; u++) {
      const onda = 2.6 * smooth(0, 120, y) * Math.sin(y / 17 - (TAU * i) / 8), dobra = Math.cos(y / 17 - (TAU * i) / 8), bico = 104 + 22 * (1 - Math.abs(u - 11.5) / 12);
      if (y > bico || (y > 60 && noise2(u / 3, y / 5, 71) > 0.78)) continue;
      const ouro = u === 1 || u === 22 || Math.abs(y - bico + 3) < 0.9, d = Math.hypot(u - 11.5, y - 50), selo = (d > 5.5 && d < 7.4) || d < 2 || (d < 9.6 && d > 7 && Math.abs(((Math.atan2(y - 50, u - 11.5) / TAU) * 8 + 8.5) % 1 - 0.5) < 0.24);
      t.px(5 + u + onda, y, ouro || selo ? tom(BRONZE, 0.62 + 0.1 * dobra) : tom(PANO, 0.5 + 0.17 * dobra * smooth(0, 50, y) + 0.14 * Math.sin(u / 2.3) - 0.14 * smooth(20, 0, y) + 0.06 * noise2(u / 2, y / 6, 72)));
    }
  return t;
});

// ------------------------------------------------------------ 5. correntes, mísulas e trastes
const elo = (i) => tom(BRONZE, i % 4 < 2 ? 0.42 : 0.12);
for (const x of [373, 418]) for (const e of [0, 1]) cabo(fundo, x + e, 0, x + e, 200, (i) => tom(BRONZE, (i + 2 * e) % 5 < 3 ? 0.46 - 0.2 * e : 0.06));
for (const [x, y, dir] of [[132, 324, 1], [190, 324, 1], [170, 60, 1], [238, 60, 1]])
  for (let v = 0; v < 14; v++) for (let u = 0; u < 14; u++) if (u >= v * 0.55 && u < 14 - v * 0.55) fundo.px(x + u, y + v, tom(PEDRA, 0.36 - 0.02 * v - 0.012 * u + (v === 0 ? -0.2 : 0)));
for (let i = 0; i < 24; i++) for (const e of [0, 1, 2]) fundo.px(271 + i * 0.05 + e, 252 + i, tom(BRONZE, 0.34 - 0.1 * e)); // a escora da viga
for (let i = 0; i < 22; i++) for (const e of [0, 1, 2]) fundo.px(294 - i + e, 253 + i, tom(BRONZE, 0.3 - 0.1 * e));
cabo(fundo, 0, 40, 226, 96, tom(PEDRA, 0.06), 10);
cabo(fundo, 240, 74, 333, 70, tom(PEDRA, 0.06), 14);
// sombra embaixo do que é sólido
for (let x = 0; x < W; x++) for (let y = 1; y < H; y++) if (!solido(x, y) && solido(x, y - 1)) for (let v = 0; v < 12 && y + v < H; v++) fundo.tinge(x, y + v, PEDRA[0], 0.5 * (1 - v / 12));
// um relógio de mesa num banquinho e uma lanterna: objetos pequenos, atrás do jogador
const caixa = (x0, y0, x1, y1, k, r = BRONZE) => relevo(fundo, [x0, y0, x1, y1], (x, y) => (x >= x0 && x < x1 && y >= y0 && y < y1 ? k + 0.07 * noise2(x / 5, y / 1.6, 73) : undefined), r);
caixa(128, 288, 150, 291, 0.44);
caixa(130, 291, 133, 300, 0.32);
caixa(145, 291, 148, 300, 0.32);
relevo(fundo, [130, 268, 148, 289], (x, y) => (Math.abs(x + 0.5 - 139) < (y < 274 ? 7 - (274 - y) : y > 285 ? 8 : 6.6) && y >= 270 && y < 288 ? 0.36 : undefined), BRONZE);
for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (Math.hypot(x, y) < 4.4) fundo.px(139 + x, 279 + y, (x === 0 && y <= 0 && y > -4) || (y === 0 && x >= 0 && x < 3) ? BRONZE[0] : tom(VIDRO, 0.96 - 0.04 * (x + y)));
caixa(196, 293, 212, 300, 0.36);
caixa(199, 288, 210, 293, 0.46);
const lanterna = (x, y) => ["..k..", ".kkk.", "kookk", "kowok", "kwwok", "kowok", "kkkkk", ".kkk."].forEach((l, j) => [...l].forEach((c, i) => c !== "." && fundo.px(x + i, y - 8 + j, c === "k" ? BRONZE[2] : c === "w" ? hex("#fff6c8") : hex("#ffb648"))));
lanterna(166, 36);
lanterna(203, 288);

// ------------------------------------------------------------ 6. o que é sólido
const blocos = new Tela(W, H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const a = chao.acima(x, y), b = chao.abaixo(x, y);
    if (!a || x >= 264) continue;
    const claro = noise2(x / 13, y / 3, 81) + 0.4 * noise2(x / 4, y / 2, 82), lage = Math.floor((x + (y > 180 ? 7 : 0)) / 19), junta = (x + (y > 180 ? 7 : 0) + (a > 6 ? 9 : a)) % 19 === 0;
    let k = a <= 5 ? [0.98, 0.9, 0.8, 0.74, 0.62][a - 1] + 0.12 * clamp(claro) - 0.1 * clamp(-claro) - (junta ? 0.3 : 0) : a === 6 ? 0.06 : 0.38 - 0.008 * a + 0.12 * (rand(lage, a > 14 ? 1 : 0, 83) - 0.5) + (a === 7 ? 0.14 : 0) - (junta || a === 15 ? 0.22 : 0);
    if (b < 3 && a > 6) k -= 0.16;
    blocos.px(x, y, tom(PEDRA, k + 0.05 * noise2(x / 3, y / 3, 84)));
  }
// os pesos do relógio, de bronze: três cilindros entre duas chapas
for (const [x0, y0] of PESOS) {
  relevo(blocos, [x0, y0, x0 + 72, y0 + 24], (x, y) => {
    const u = x - x0, v = y - y0;
    if (u < 0 || u >= 72 || v < 0 || v >= 24) return undefined;
    if (v < 5) return [0.94, 0.8, 0.66, 0.5, 0.1][v] - (u < 1 || u > 70 ? 0.2 : 0);
    if (u < 2 || u > 69) return undefined;
    if (v > 19) return v === 23 && (u < 4 || u > 67) ? undefined : [0.56, 0.4, 0.28, 0.2][v - 20];
    const c = ((u - 2) % 22.7) / 22.7;
    return 0.1 + 0.46 * Math.sin(Math.PI * clamp(c * 1.06 - 0.02)) ** 1.4 * (1.15 - 0.6 * c) + (v === 8 || v === 16 ? 0.16 : v === 9 || v === 17 ? -0.12 : 0);
  }, BRONZE, { brilho: 0.08, sombra: 0.12 });
  for (const u of [8, 24, 47, 63]) blocos.px(x0 + u, y0 + 2, BRONZE[2]);
  for (let v = 0; v < 9; v++) for (let k = -3; k <= 3; k++) if (Math.abs(k) <= (v < 3 ? 2 : v < 6 ? 3 : 8 - v)) blocos.px(x0 + 36 + k, y0 + 24 + v, tom(BRONZE, 0.5 - 0.09 * k - 0.03 * v));
}
// a viga de madeira, com ponteiras de metal
relevo(blocos, [264, 240, 300, 252], (x, y) => {
  if (x < 264 || x >= 300 || y < 240 || y >= 252) return undefined;
  const ponta = x < 269 || x > 294;
  return y === 240 ? 0.99 : y === 241 ? 0.86 : y === 242 ? 0.7 : ponta ? 0.5 - 0.02 * (y - 240) : 0.4 - 0.016 * (y - 240) + 0.14 * noise2(x / 9, y / 1.3, 85);
}, BRONZE, { brilho: 0, sombra: 0.2 });

// ------------------------------------------------------------ 7. feixes de sol
const raios = new Tela(W, H).cada((x, y) => {
  let f = 0;
  for (const [cx, cy, l, k] of [[268, 118, 15, 0.8], [306, 112, 17, 1], [372, 112, 14, 0.7], [412, 104, 20, 1], [104, 176, 22, 0.55], [150, 186, 20, 0.5]]) {
    const d = y - cy, c = cx - d * 0.55;
    if (d > 0) f += k * Math.max(0, 1 - ((x - c) / (l + d * 0.08)) ** 2) * smooth(235, 40, d);
  }
  const v = degrau(f * (0.78 + 0.22 * noise((x + y * 0.55) / 5, 91)), 6, x, y);
  return v > 0 ? rgba(hex("#ffa95c"), Math.min(0.2, v * 0.15)) : 0;
});

const po = (n, semente) => ({ tipo: "particulas", soma: true, n, semente, area: [10, 40, 460, 310], vx: -2, vy: 3, balanco: [12, 5], tamanho: [1, 1], cores: ["ffd08a", "ffb060", "fff0c8"], pisca: 7, halo: 4, forca: 0.6 });
const rodas = RODAS.map(({ nome, cx, cy, folha: [, q, meio] }) => ({ tipo: "quadros", arquivo: nome, quadros: q, colunas: Math.min(q, 8), porSegundo: 6, em: [[cx - meio, cy - meio, 0]] }));
salvarCena("1-4/1", "Torre do Relógio", { ceu, nuvens, fundo, raios, blocos, pendulo, flamula, minutos: ponteiro(60, 60, 1.4), horas: ponteiro(48, 40, 2.2), ...Object.fromEntries(RODAS.map((r) => [r.nome, r.folha[0]])) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "nuvens", corre: -4 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "horas", quadros: 48, colunas: 10, porSegundo: 0.0667, em: [[RX - 64, RY - 64, 150]] },
    { tipo: "quadros", arquivo: "minutos", quadros: 60, colunas: 10, porSegundo: 1, em: [[RX - 64, RY - 64, 7]] },
    ...rodas,
    { tipo: "quadros", arquivo: "flamula", quadros: 8, porSegundo: 6, em: [[2, 24, 0], [446, 24, 0.7]] },
    { tipo: "quadros", arquivo: "pendulo", quadros: BATIDAS, colunas: 10, porSegundo: 10, em: [[233 - 42, 60, 0]] },
    { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.65, 1, 12] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "luzes", cor: "ffa23c", forca: 0.4, em: [[168, 31, 34], [205, 283, 34]] },
    po(30, 0),
  ],
  frente: [po(8, 40)],
});

// ============================================================ o segundo andar: o sino
{
  const [alto, esquerda, peso, meio, baixo] = pisos("1-4/2"), f = new Tela(W, H), b = new Tela(W, H), VAOS = [[66, 116, 46, 50, 300], [240, 104, 62, 66, 316], [414, 116, 46, 50, 300]].map((v) => vao(...v)), fora = (x, y) => VAOS.some((v) => v(x, y));
  const longe = (x, y) => Math.exp(-(((x - 240) / 190) ** 4)) * 0.2 - 0.16 * smooth(250, H, y);
  alvenaria(f, [0, 0, W, H], (x, y) => !fora(x, y), { semente: 701, pedra: PEDRA, fria: PARDA, base: 0.36, alto: [9, 12], largo: [15, 25], luz: longe });
  for (const [cx, cy, rx, ry] of [[66, 116, 46, 50], [240, 104, 62, 66], [414, 116, 46, 50]]) aduelas(f, cx, cy, rx, ry, 10, 13, { semente: cx, pedra: PARDA, base: 0.5, luz: longe });
  for (const [x0, x1, y] of [[18, 114, 300], [176, 304, 316], [366, 462, 300]]) { for (let v = 0; v < 8; v++) for (let x = x0 - 4; x < x1 + 4; x++) f.px(x, y + v, tom(PARDA, [0.86, 0.74, 0.62, 0.2, 0.44, 0.4, 0.34, 0.14][v] + 0.04 * noise(x / 5, y))); for (let x = x0 + 6; x < x1 - 4; x += 13) for (let v = 0; v < 26; v++) { const m = 2 + 1.8 * Math.sin((v / 26) * Math.PI) ** 2; for (let u = -m; u <= m; u++) f.px(x + u, y - 1 - v, tom(PARDA, 0.5 - 0.07 * u)); } for (let x = x0; x < x1; x++) for (let v = 0; v < 4; v++) f.px(x, y - 30 + v, tom(PARDA, 0.8 - 0.14 * v)); }
  // o madeirame do telhado e o que faz o sino bater
  const trave = (x0, y0, x1, y1, g, k = 0.4) => { const n = Math.hypot(x1 - x0, y1 - y0); for (let i = 0; i <= n; i += 0.5) for (let v = 0; v < g; v++) f.px(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + v, tom(BRONZE, k - 0.03 * v + (v === 0 ? 0.16 : 0) + 0.08 * noise2(i / 9, v / 1.5, x0 + y0))); };
  trave(0, 70, 240, -40, 9, 0.3); trave(W, 70, 240, -40, 9, 0.3); trave(0, 20, W, 20, 10, 0.36); trave(108, 20, 150, 74, 7, 0.28); trave(372, 20, 330, 74, 7, 0.28);
  elos(f, 414, 30, 62, BRONZE.slice(3)); elos(f, 418, 30, 62, BRONZE.slice(3)); for (const x of [peso.x0 + 12, peso.x1 - 13]) elos(f, x, 30, peso.y, BRONZE.slice(3)); for (const x of [alto.x0 + 6, alto.x1 - 7]) elos(f, x, 28, alto.y, BRONZE.slice(3));
  const rodas = [["rodaA", 118, 58, 30, 11, 4, 1, 0.34, 0.1], ["rodaB", 334, 270, 40, 15, 5, -1, 0.3, 0], ["rodaC", 150, 336, 28, 10, 4, 1, 0.36, 0.3]].map(([nome, cx, cy, r, n, s, g, base, fase]) => ({ nome, cx, cy, folha: roda(r, n, s, g, base, fase) }));
  // o que segura o jogador: o contrapeso de bronze, as lajes e um andaime
  relevo(b, [peso.x0, peso.y, peso.x1, peso.base], (x, y) => {
    const u = x - peso.x0, v = y - peso.y, a = peso.base - peso.y, l = peso.x1 - peso.x0;
    if (v < 6) return [0.98, 0.86, 0.72, 0.56, 0.3, 0.1][v];
    if (v > a - 7) return [0.12, 0.62, 0.5, 0.4, 0.3, 0.2, 0.1][v - a + 7];
    const c = u / l, anel = v % 26 < 3 ? [0.2, 0.12, -0.1][v % 26] : 0, d = Math.hypot(u - l / 2, v - a / 2), selo = Math.abs(d - 20) < 1.4 || Math.abs(d - 14) < 0.8 || (d < 12 && Math.abs(((Math.atan2(v - a / 2, u - l / 2) / TAU) * 8 + 8) % 1 - 0.5) < 0.2);
    return u < 1 || u > l - 2 ? 0.2 : 0.14 + 0.44 * Math.sin(Math.PI * clamp(c * 0.96 + 0.02)) ** 1.2 * (1.2 - 0.7 * c) + (d > 24 ? anel : 0) + (selo ? 0.2 : 0);
  }, BRONZE, { brilho: 0.08, sombra: 0.1 });
  for (let v = 0; v < 12; v++) for (let k = -5; k <= 5; k++) if (Math.abs(k) <= 5 - v * 0.42) f.px(240 + k, peso.base + v, tom(BRONZE, 0.46 - 0.05 * k - 0.02 * v));
  for (const [p, s] of [[esquerda, 711], [baixo, 712]]) laje(b, f, p, { pedra: PEDRA, fria: PARDA, semente: s, claro: 0.54, luz: () => 0.08 });
  for (const [p, s] of [[alto, 713], [meio, 714]]) prancha(b, f, p, { madeira: BRONZE.slice(0, 9), semente: s, corda: p === meio ? undefined : BRONZE.slice(1, 6), ate: 200 });
  for (const p of [alto, esquerda, meio, baixo]) sombraDe(f, p, 0.4, 12, PEDRA[0]);
  for (const [x, y] of [[34, 104], [170, 224], [24, 308]]) { ["..k..", ".kkk.", "kookk", "kowok", "kwwok", "kowok", "kkkkk", ".kkk."].forEach((l, j) => [...l].forEach((c, i) => c !== "." && f.px(x + i, y - 4 + j, c === "k" ? BRONZE[2] : c === "w" ? hex("#fff6c8") : hex("#ffb648")))); iluminar(f, x + 2, y, 46, hex("#ffa23c"), 0.6, { base: 0.16 }); }
  const SINO = [150, 150], bate = folhaDeQuadros(16, 8, [0, 0, ...SINO], (i) => { const t = new Tela(...SINO); sino(t, 75, 12, 48, 88, BRONZE, 0.2 * Math.sin((TAU * i) / 16)); return t; });
  salvarCena("1-4/2", "Torre do Relógio", { ceu, nuvens, fundo: f, raios: new Tela(W, H).cada((x, y) => { let q = 0; for (const [c, y0, l, k] of [[44, 120, 20, 0.7], [90, 120, 14, 0.7], [204, 110, 22, 1], [262, 100, 26, 1], [396, 120, 18, 0.8], [440, 120, 14, 0.7]]) { const d = y - y0; if (d > 0) q += k * Math.max(0, 1 - ((x - c + d * 0.5) / (l + d * 0.08)) ** 2) * smooth(250, 40, d); } q = degrau(q, 6, x, y); return q > 0 ? rgba(hex("#ffa95c"), Math.min(0.2, q * 0.15)) : 0; }), blocos: b, sino: bate, ...Object.fromEntries(rodas.map((r) => [r.nome, r.folha[0]])) }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "nuvens", corre: -4 }, { tipo: "imagem", arquivo: "fundo" },
      { tipo: "quadros", arquivo: "sino", quadros: 16, colunas: 8, porSegundo: 7, em: [[414 - 74, 50, 0]] },
      ...rodas.map(({ nome, cx, cy, folha: [, q, m] }) => ({ tipo: "quadros", arquivo: nome, quadros: q, colunas: Math.min(q, 8), porSegundo: 6, em: [[cx - m, cy - m, 0]] })),
      { tipo: "imagem", arquivo: "raios", soma: true, pulso: [0.65, 1, 12] }, { tipo: "imagem", arquivo: "blocos" },
      { tipo: "luzes", cor: "ffa23c", forca: 0.4, em: [[36, 104, 34], [172, 224, 34], [26, 308, 34]] }, po(30, 60),
    ],
    frente: [po(8, 100)],
  });
}
