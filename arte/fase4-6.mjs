// Pinta o cenário da fase 4-6: um palácio inteiro de cristal, com salões que se repetem e um vitral de cisne.
//   node arte/fase4-6.mjs            grava as camadas em src/main/resources/cenario/4-6
//   node arte/fase4-6.mjs previa.png grava também uma prévia

import { clamp, degrau, H, hex, iluminar, lamina, mapa, mix, noise2, ogiva, pisos, rampa, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { achata, druza, espelho, lasca } from "./encanto.mjs";
import { elipse, esculpe, membro } from "./escultura.mjs";
import { elos, feixes, laje } from "./pecas.mjs";
import { geleira, GELO, NEVE, pingentes, placa, soltas } from "./gelo.mjs";

const LILAS = rampa("#0e0c30", "#1b1850", "#2d2a78", "#4846a0", "#6c6cc4", "#9a9ce2", "#ccd0f8", "#ffffff");
const ROSA = rampa("#3a1c54", "#6a3078", "#a4549c", "#dc86c0", "#ffc0e2", "#fff0fa");
const LUZES = [];

/** Um salão ao fundo: uma parede com arcos em ogiva, por onde se vê o que já está pintado. */
const arcada = (t, xs, meia, alto, y, base, k, s) => {
  const vaos = xs.map((x) => ogiva(x, y, meia, alto, base)), dentro = (x, Y) => vaos.some((v) => v(x, Y));
  for (let Y = 0; Y < base; Y++) for (let x = 0; x < W; x++) if (!dentro(x, Y)) { const beira = dentro(x - 3, Y) || dentro(x + 3, Y) || dentro(x, Y + 3), veio = noise2((x + Y * 0.4) / 5, Y / 50, s) > 0.4; t.px(x, Y, tom(LILAS, clamp(degrau(k + (beira ? 0.2 : 0) + (veio ? 0.06 : 0) + 0.06 * noise2(x / 30, Y / 30, s + 1) + 0.12 * Math.exp(-(((x - 240) / 150) ** 2)), 26, x, Y), 0, 0.999))); }
};
/** Um lustre de cristais pendurado em (x, y). */
const lustre = (t, x, y, r) => { elos(t, x, 0, y, GELO.slice(2)); for (const [k, m] of [[0, r], [12, r * 0.64], [22, r * 0.3]]) { for (let u = -m; u <= m; u++) for (let v = 0; v < 3; v++) t.px(x + u, y + k + v, GELO[6 - v]); for (let u = -m; u <= m; u += 6) pingentes(t, x + u - 2, x + u + 4, y + k + 3, 13 - k * 0.3, { semente: Math.round(x + u + k), denso: 1 }); } for (let u = -r; u <= r; u += r / 2) { for (let v = 0; v < 6; v++) t.px(x + u, y - 1 - v, v < 3 ? GELO[6] : hex("#fff2c0")); LUZES.push([x + u, y - 6, 22]); } };

// ------------------------------------------------------------ 1. os salões, um atrás do outro, até a luz
const PISO = 318, ceu = new Tela(W, H).cada((x, y) => tom(LILAS, degrau(clamp(0.96 - Math.hypot((x - 240) / 260, (y - 210) / 220), 0, 0.999), 20, x, y)));
arcada(ceu, [240, 206, 274, 172, 308], 13, 34, 214, 300, 0.62, 4601); arcada(ceu, [240, 184, 296, 128, 352], 22, 54, 190, 306, 0.44, 4602); arcada(ceu, [240, 150, 330, 60, 420], 37, 80, 160, PISO, 0.27, 4603);
const fundo = new Tela(W, H), blocos = new Tela(W, H), cheio = mapa("4-6/1");
for (const x of [104, 195, 285, 376]) for (let y = 0; y < PISO; y++) for (let u = -8; u < 8; u++) { const f = Math.floor((u + 8) / 4), k = [0.62, 0.86, 0.44, 0.28][f] + (Math.abs(noise2(x + u, y / 24, 4604)) < 0.05 ? 0.14 : 0) - 0.1 * smooth(80, 0, y); fundo.px(x + u, y, tom(LILAS, clamp(k - 0.1, 0, 0.999))); } // colunas facetadas
lustre(fundo, 150, 74, 26); lustre(fundo, 330, 92, 30);
for (const [x, a, s] of [[70, 58, 1], [128, 34, 2], [400, 64, 3], [352, 30, 4], [228, 24, 5]]) druza(fundo, x, PISO + 4, a, s % 2 ? GELO : ROSA, 4610 + s, 5);
const chao = new Tela(W, H), cena = achata(ceu, fundo); espelho(chao, PISO, H, (x, y) => cena.ler(x, y), LILAS, { semente: 4621, forca: 0.36, treme: 1 }); for (let x = 0; x < W; x++) chao.px(x, PISO, LILAS[6]); for (let k = -6; k <= 6; k++) for (let y = PISO + 1; y < H; y++) chao.tinge(240 + k * (34 + (y - PISO) * 1.5), y, LILAS[7], 0.24);

// ------------------------------------------------------------ 2. o que é sólido: as paredes de cristal e as placas
geleira(blocos, [0, 0, W, H], (x, y) => cheio(x, y) && (x < 36 || x >= 444), { gelo: LILAS, semente: 4631, tam: [14, 50], claro: 0.54, luz: (x) => 0.2 * smooth(24, 36, x) * (x < 240) + 0.2 * smooth(456, 444, x) * (x > 240) });
for (const x of [36, 443]) for (let y = 0; y < H; y++) blocos.px(x === 36 ? 35 : 444, y, LILAS[7]);
const degrauDeCristal = (b, f, p, s) => { if (p.gelo) placa(b, f, p, { semente: s, ponta: 0 }); else { laje(b, f, p, { pedra: LILAS, semente: s, claro: 0.6, misulas: false }); } const m = (p.x0 + p.x1) / 2; for (const [u, a, c] of [[-0.3, 1.85, 16], [0, 1.57, 30], [0.3, 1.3, 18]]) lasca(f, m + u * (p.x1 - p.x0), p.base - 2, a, c, 9, p.gelo ? GELO : ROSA, 0); };
soltas("4-6/1").forEach((p, i) => degrauDeCristal(blocos, fundo, p, 4640 + i));
for (const t of [fundo, blocos, ceu]) { for (const [x, y, r] of LUZES) iluminar(t, x, y, r * 1.6, hex("#ffe2b0"), 0.3, { base: 0.08 }); iluminar(t, 240, 220, 220, hex("#c8d8ff"), 0.24, { base: 0.06 }); }
salvarCena("4-6/1", "Palácio de Cristal", { ceu, chao, fundo, blocos }, {
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "chao" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "luzes", cor: "ffe2b0", forca: 0.4, treme: 0.1, em: LUZES }, { tipo: "imagem", arquivo: "blocos" }],
  frente: [{ tipo: "particulas", n: 34, semente: 461, area: [40, 0, 400, 340], vx: 1, vy: 5, balanco: [9, 6], tamanho: [1, 2], cores: ["ffffff", "ccd0f8", "ffc0e2"], pisca: 2.6, halo: 5, forca: 0.9 }],
});

// ============================================================ o segundo andar: o vitral do cisne
{
  const antes = LUZES.length, f = new Tela(W, H), b = new Tela(W, H), cheio2 = mapa("4-6/2"), ROSETA = [150, 84, 74], arena = { ...pisos("4-6/2").find((p) => p.x1 - p.x0 > 120), base: 192 }, sala = new Tela(W, H).cada((x, y) => tom(LILAS, degrau(clamp(0.5 - 0.0012 * y - 0.0007 * Math.abs(x - 240), 0, 0.999), 20, x, y)));
  arcada(sala, [60, 150, 240, 330, 420], 34, 60, 280, H, 0.26, 4651); arcada(sala, [330, 420], 30, 70, 110, 172, 0.24, 4652);
  // a rosácea: pétalas de vidro azul e rosa em volta de um cisne branco
  for (let y = 0; y < 170; y++) for (let x = 60; x < 240; x++) {
    const u = x - ROSETA[0], v = y - ROSETA[1], d = Math.hypot(u, v) / ROSETA[2], a = Math.atan2(v, u); if (d > 1.09) continue;
    const g = ((a / TAU + 1) * 16) % 1, i = Math.floor((a / TAU + 1) * 16) % 16, anel = d > 0.96, dentro = d < 0.6, chumbo = Math.min(g, 1 - g) * d < 0.03 || Math.abs(d - 0.8) < 0.018 || Math.abs(d - 0.6) < 0.018;
    f.px(x, y, anel ? tom(LILAS, clamp(0.76 - 0.2 * (u / 74) - (d > 1.05 ? 0.3 : 0), 0, 0.999)) : dentro ? mix(hex("#1c3a8c"), hex("#8ed4ff"), degrau(clamp(0.2 + 0.7 * smooth(30, -40, v) + 0.1 * noise2(x / 5, y / 5, 4653)), 6, x, y)) : chumbo ? LILAS[0] : tom(i % 2 ? ROSA : GELO, clamp((d > 0.8 ? 0.66 : 0.5) + 0.16 * noise2(x / 6, y / 6, 4654 + i), 0, 0.999)));
  }
  for (let u = -42; u < 43; u++) for (let v = 0; v < 22; v++) if (Math.hypot(u, 24 + v) < 44) f.px(150 + u, 108 + v, (u + v * 5 + 90 + 3 * Math.floor(v / 3)) % 17 < 3 && v % 3 === 0 ? NEVE[4] : tom(GELO, 0.4 - 0.014 * v)); // a água do vitral
  const pluma = (x, y, ang, c, l) => lamina((X, Y, k) => f.px(X, Y, tom(NEVE, clamp(0.46 + 0.5 * k, 0, 0.999))), x, y, ang, c, l, 0.5, 0.4);
  esculpe(f, elipse(146, 102, 25, 10), NEVE, { base: 0.5 }); for (const [x, y, a, c] of [[158, 101, -2.62, 32], [156, 98, -2.44, 36], [154, 95, -2.24, 34], [151, 93, -2.02, 26]]) pluma(x, y, a, c, 9); pluma(124, 100, -2.9, 12, 5);
  esculpe(f, membro([164, 101, 7], [173, 91, 5], [170, 79, 4], [163, 70, 3.6], [165, 60, 3.6], [173, 57, 4]), NEVE, { base: 0.46 }); for (let u = 0; u < 7; u++) for (let v = 0; v < 2 - (u > 4); v++) f.px(177 + u, 57 + v + (u > 3 ? 1 : 0), hex(v ? "#d8742c" : "#ff9a3c")); f.px(174, 56, LILAS[0]); f.px(175, 56, LILAS[0]); f.px(176, 57, LILAS[1]);
  const vidro = feixes([150, 40], [[0.2, 0.2, 0.8], [0.6, 0.12, 0.6], [-0.2, 0.12, 0.5]], hex("#c0b8ff"), { alcance: 380, forca: 0.24, semente: 4655 });
  lustre(f, 278, 46, 22);
  // o balcão do chefe, com tapete, e as paredes
  geleira(b, [0, 0, W, H], (x, y) => cheio2(x, y) && (x < 36 || x >= 444) && !(y >= arena.y && y < arena.base && x < arena.x1), { gelo: LILAS, semente: 4661, tam: [14, 50], claro: 0.52, luz: (x) => 0.2 * smooth(24, 36, x) * (x < 240) + 0.2 * smooth(456, 444, x) * (x > 240) });
  laje(b, f, arena, { pedra: LILAS, semente: 4662, claro: 0.6 }); for (let x = 0; x < arena.x1; x++) for (let v = 0; v < 3; v++) b.px(x, arena.y + v, x % 60 < 3 ? hex("#ffd890") : tom(ROSA, 0.8 - 0.2 * v)); for (let x = 6; x < arena.x1 - 4; x += 14) pingentes(f, x, x + 8, arena.base, 18, { gelo: LILAS, semente: x, denso: 1 });
  soltas("4-6/2").forEach((p, i) => degrauDeCristal(b, f, p, 4670 + i)); for (const [x, a, s] of [[14, 40, 1], [268, 26, 2]]) druza(f, x, arena.y, a, s % 2 ? ROSA : GELO, 4680 + s, 4);
  const NOVAS = LUZES.slice(antes); for (const t of [f, b, sala]) { for (const [x, y, r] of NOVAS) iluminar(t, x, y, r * 1.6, hex("#ffe2b0"), 0.3, { base: 0.08 }); iluminar(t, 150, 90, 170, hex("#9ab8ff"), 0.26, { base: 0.06 }); }
  salvarCena("4-6/2", "Palácio de Cristal", { ceu: sala, fundo: f, vidro, blocos: b }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "vidro", soma: true, pulso: [0.5, 1, 6] }, { tipo: "luzes", cor: "ffe2b0", forca: 0.4, treme: 0.1, em: NOVAS }, { tipo: "imagem", arquivo: "blocos" }],
    frente: [{ tipo: "particulas", n: 34, semente: 462, area: [40, 0, 400, 340], vx: 1, vy: 5, balanco: [9, 6], tamanho: [1, 2], cores: ["ffffff", "ccd0f8", "ffc0e2"], pisca: 2.6, halo: 5, forca: 0.9 }],
  });
}
