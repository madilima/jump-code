// Pinta o cenário da fase 3-8: ilhas soltas no céu, com fios d'água que caem num mar de nuvens.
//   node arte/fase3-8.mjs            grava as camadas em src/main/resources/cenario/3-8
//   node arte/fase3-8.mjs previa.png grava também uma prévia

import {
  H, Rng, Tela, W, alvenaria, cipo, clamp, degrau, fbm, hex, iluminar, mapa, massa, mix, musgo, noise, noise2, nuvem, rampa, rand, rochas, salvarCena, smooth, tom,
} from "./pincel.mjs";
import { coral, druza, filete, pendente, respingo, voluta } from "./encanto.mjs";
import { mato } from "./mata.mjs";

const CEU = rampa("#0c1038", "#121a4a", "#18285e", "#1f3a74", "#275088", "#346c9c", "#4a8cae", "#78b4c0", "#b4dcd0");
const PEDRA = rampa("#0e0824", "#1a1038", "#28184e", "#382466", "#4c3480", "#66489a", "#8a68b4", "#b494d0", "#e0ccf0");
const GELO = rampa("#1c3c78", "#2c64a8", "#48a0d8", "#84d8f4", "#d4fcff");
const VERDE = rampa("#0c3040", "#124850", "#1a6a64", "#2a9478", "#4cc498", "#94ecc0");
const ROSA = rampa("#6a1a6c", "#a82c92", "#e04cb4", "#ff84d0", "#ffc4ec", "#fff4ff");
const NUVEM = rampa("#2a2c74", "#3e3c8c", "#5a50a6", "#8068bc", "#a884cc", "#d0a4d8", "#f0c8e4", "#ffe8f0");
const AGUA = rampa("#2c64a8", "#48a0d8", "#84d8f4", "#d4fcff", "#ffffff");

const solido = mapa("3-8");

// ------------------------------------------------------------ 1. o céu, a aurora e as ilhas que já estão longe
const ceu = new Tela(W, H).cada((x, y) => tom(CEU, degrau(clamp(0.1 + 0.64 * smooth(0, 330, y) + 0.05 * fbm(x / 80, y / 50, 2501), 0, 0.999), 20, x, y)));
for (let i = 0; i < 110; i++) ceu.px(rand(i, 2502) * W, rand(i, 2503) ** 1.4 * 210, mix(CEU[4], hex("#ffffff"), rand(i, 2504)));
for (const [y0, a, s, r] of [[60, 74, 1, VERDE], [96, 56, 2, ROSA]]) for (let x = 0; x < W; x++) { const c = y0 + 24 * Math.sin(x / 62 + s * 2) + 14 * noise(x / 40, 2510 + s), k = 0.5 + 0.5 * noise(x / 13, 2512 + s); for (let v = 0; v < a; v++) { const y = Math.round(c - v), f = degrau(clamp((v < 8 ? v / 8 : 1 - v / a) * (0.3 + 0.44 * k)), 8, x, Math.abs(y)); if (f > 0) ceu.tinge(x, y, r[3], 0.62 * f); } }
/** Uma ilha solta, vista de longe: relva em cima, pedra que afina até a ponta. */
const ilhota = (x0, x1, y, alto, s, k) => {
  const p = pendente(x0, x1, y, alto, s, 0.06), longe = CEU[4];
  for (let Y = y - 4; Y < y + alto * 1.2; Y++) for (let x = x0 - 8; x < x1 + 8; x++) if (p(x, Y)) { const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2); ceu.px(x, Y, mix(tom(PEDRA, clamp(0.62 - 0.3 * u - 0.36 * ((Y - y) / alto) + (noise2(x / 5, Y / 8, s) > 0.2 ? 0.1 : 0), 0, 0.999)), longe, k)); }
  for (let x = x0; x < x1; x++) { const n = 3 + 2 * noise(x / 4, s + 1), sobe = 3 * Math.max(0, noise(x / 9, s + 2)); for (let v = -sobe; v < n; v++) ceu.px(x, y + v, mix(tom(VERDE, clamp(0.86 - 0.12 * (v + sobe), 0, 0.999)), longe, k)); }
};
ilhota(300, 372, 206, 62, 2521, 0.5); ilhota(136, 178, 226, 34, 2522, 0.56); ilhota(148, 176, 60, 26, 2523, 0.5); ilhota(400, 424, 118, 22, 2524, 0.56); ilhota(300, 318, 80, 15, 2525, 0.56); ilhota(232, 246, 200, 13, 2526, 0.62);
for (let v = 0; v < 90; v++) for (let u = 0; u < 3; u++) { const f = degrau(0.7 * (1 - v / 90), 5, u, v); if (f > 0) ceu.tinge(342 + u, 210 + v, AGUA[2], f); }
// uma torre pequena na ilha maior
for (let y = 176; y < 206; y++) for (let x = 324; x < 334; x++) ceu.px(x, y, mix(tom(PEDRA, 0.6 - 0.04 * (x - 324)), CEU[4], 0.4)); for (let v = 0; v < 12; v++) for (let u = -v * 0.6; u <= v * 0.6; u++) ceu.px(329 + u, 164 + v, mix(ROSA[1], CEU[4], 0.36)); ceu.px(328, 186, hex("#ffe8b0")); ceu.px(328, 187, hex("#ffe8b0"));

// ------------------------------------------------------------ 2. o mar de nuvens
const mar = new Tela(W, 96);
for (const [n, base, l, a, claro, s] of [[7, 74, 120, 54, 0.46, 1], [8, 100, 110, 50, 0.62, 2], [9, 128, 110, 52, 0.8, 3]]) for (let i = 0; i < n; i++) { const cx = ((i + 0.5 + 0.3 * (rand(i, s, 2531) - 0.5)) * W) / n; for (const o of [-W, 0, W]) nuvem((x, y, k) => mar.px(x, y, tom(NUVEM, degrau(clamp(k, 0, 0.9), NUVEM.length, Math.abs(Math.floor(x)), Math.floor(y)) + 0.01)), cx + o, base, l * (0.8 + 0.5 * rand(i, s, 2532)), a * (0.6 + 0.5 * rand(i, s, 2533)), { n: 7, semente: 2540 + s * 20 + i, claro }); }

// ------------------------------------------------------------ 3. as ilhas: pedra talhada em cima, rocha pendente embaixo
const fundo = new Tela(W, H), blocos = new Tela(W, H), viva = massa(solido, { semente: 2551, lado: 1.2, desce: 2, come: 1.2 }), dentro = (x, y) => viva.acima(x, y) > 0;
const luz = (x, y) => (dentro(x - 2, y) ? 0 : 0.14) - (dentro(x + 2, y) ? 0 : 0.1);
rochas(blocos, [0, 24, W, H], dentro, { semente: 2552, pedra: PEDRA, tam: [16, 13], base: 0.58, luz: (x, y) => luz(x, y) + 0.12 * smooth(8, 1, viva.acima(x, y)) });
const rocha = (x0, x1, y, alto, s, vies) => rochas(fundo, [x0 - 8, y, x1 + 8, y + alto * 1.2], pendente(x0, x1, y, alto, s, vies), { semente: s, pedra: PEDRA, tam: [15, 14], base: 0.44, luz: (x, Y) => -0.22 * ((Y - y) / alto) - 0.16 * ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) });
rocha(204, 276, 322, 60, 2561, 0); rocha(-30, 84, 250, 84, 2562, -0.1); rocha(48, 120, 166, 50, 2563, 0.05); rocha(216, 276, 118, 52, 2564, -0.04); rocha(360, 444, 58, 62, 2565, 0.05); rocha(432, 530, 202, 92, 2566, 0.1);
// a parede da caverna por onde se entra na ilha da direita
const boca = (x, y) => Math.hypot((x - 486) / 27, (y - 166) / 40) < 1 + 0.06 * noise(Math.atan2(y - 166, x - 486) * 4, 2571);
const morro = (x, y) => y < 182 && Math.hypot((x - 500) / 66, (y - 184) / 76) < 1 + 0.08 * noise(Math.atan2(y - 184, x - 500) * 7, 2572);
rochas(fundo, [420, 96, W, 182], morro, { semente: 2573, pedra: PEDRA, tam: [14, 13], base: 0.5, luz: (x, y) => (morro(x - 2, y - 3) ? 0 : 0.26) - 0.1 * smooth(440, 480, x) });
for (let y = 100; y < 182; y++) for (let x = 440; x < W; x++) if (boca(x, y) && morro(x, y)) fundo.px(x, y, mix(hex("#12082c"), hex("#e04cb4"), degrau(0.66 * smooth(454, 486, x) * smooth(110, 176, y), 7, x, y)));
musgo(fundo, 440, 476, 116, VERDE, { semente: 2574, grosso: 3, sobe: 1, fios: 0.2 });
// arcos e colunas partidas em cima das ilhas
alvenaria(fundo, [10, 176, 28, 228], (x, y) => y > 178 + 5 * noise(x / 4, 2581), { semente: 2582, pedra: PEDRA, fria: PEDRA, base: 0.56, alto: [8, 11], largo: [9, 18] }); alvenaria(fundo, [404, 8, 420, 36], (x, y) => y > 12 + 5 * noise(x / 4, 2583), { semente: 2584, pedra: PEDRA, fria: PEDRA, base: 0.6, alto: [8, 10], largo: [8, 16] });

const plantas = new Tela(W, H), CLAROES = [], rosa = (x, y, k) => plantas.px(x, y, tom(ROSA, clamp(k, 0, 0.999))), verde = (x, y, k) => plantas.px(x, y, tom(VERDE, clamp(k + 0.1, 0, 0.999))), R = new Rng(2591);
for (const [x0, x1, y] of [[204, 276, 300], [0, 84, 228], [48, 120, 144], [216, 276, 96], [360, 444, 36], [432, 480, 180]]) {
  musgo(blocos, x0, x1, y, VERDE, { semente: 2592 + x0, grosso: 4, sobe: 0, fios: 0.14, luz: () => 0.08 });
  for (let x = x0; x < x1; x++) blocos.px(x, y, VERDE[5]);
  mato(plantas, x0 + 1, x1 - 1, () => y - 1, 8, (k) => tom(VERDE, 0.5 + 0.44 * k), { semente: 2593 + x0, falha: 0.55, tufo: 8 });
  for (let i = 0; i < 3; i++) cipo(fundo, Math.round(R.range(x0 + 4, x1 - 4)), y + 24, R.int(18, 44), VERDE, 2594 + x0 + i, 0.4);
}
for (const [x, y, a, s] of [[226, 300, 34, 1], [62, 228, 30, 2], [60, 144, 24, 3], [266, 96, 26, 4], [432, 36, 24, 5]]) { druza(plantas, x, y, a, ROSA, 2600 + s); CLAROES.push([x, y - a * 0.45, a * 1.9]); }
for (const [x, y, a, s] of [[266, 300, 18, 1], [106, 144, 16, 2], [372, 36, 15, 3], [446, 180, 14, 4]]) coral(rosa, x, y, a, { semente: 2610 + s, n: 5, abre: 0.8, grosso: 1.3 });
voluta(verde, 36, 229, 30, { gira: 1.1, grosso: 1.8 }); voluta(verde, 246, 301, 26, { gira: 1.1, grosso: 1.7 }); voluta(verde, 394, 37, 24, { gira: -1.1, grosso: 1.6 });
for (const t of [fundo, blocos]) { for (const [x, y, r] of CLAROES) iluminar(t, x, y, r * 1.5, ROSA[3], 0.5, { base: 0.14 }); iluminar(t, 486, 160, 74, ROSA[3], 0.4, { base: 0.12 }); }
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (dentro(x, y) && (!dentro(x - 1, y) || !dentro(x + 1, y)) && y % 5) blocos.px(x, y, tom(GELO, !dentro(x - 1, y) ? 0.8 : 0.46)); // a quina fria das pedras

const QUEDAS = [[78, 232, 128, 0], [368, 40, 320, 1], [220, 100, 200, 2]];
salvarCena("3-8", "Ilhas Suspensas", { ceu, mar, fundo, blocos, plantas, jorro: filete(7, 330, AGUA, 2621), respingo: respingo(28, 14, ["#ffffff", "#84d8f4", "#d4fcff"], 2622) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "particulas", n: 26, semente: 201, area: [0, 0, 480, 190], vx: 0, vy: 0, balanco: [0, 0], tamanho: [1, 2], cores: ["ffffff", "b4dcd0", "ffc4ec"], pisca: 3 },
    { tipo: "imagem", arquivo: "mar", y: 258, corre: -4 },
    { tipo: "quadros", arquivo: "jorro", quadros: 6, porSegundo: 11, em: [[QUEDAS[1][0], 42, 0]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "plantas" },
    { tipo: "luzes", cor: "ff6cc8", forca: 0.5, treme: 0.08, em: [...CLAROES, [488, 164, 36]] },
  ],
  frente: [
    { tipo: "imagem", arquivo: "mar", y: 306, corre: 9 },
    { tipo: "particulas", n: 34, semente: 202, area: [0, 20, 480, 320], vx: 3, vy: -6, balanco: [10, 6], tamanho: [1, 2], cores: ["ff84d0", "ffc4ec", "84d8f4"], pisca: 3, halo: 6, forca: 0.9 },
  ],
});
