// Pinta o cenário da fase 4-3: a caverna em que o gelo guardou um mamute, com desenhos na parede e tochas acesas.
//   node arte/fase4-3.mjs            grava as camadas em src/main/resources/cenario/4-3
//   node arte/fase4-3.mjs previa.png grava também uma prévia

import { clamp, H, hex, iluminar, mapa, mix, noise, noise2, pisos, rampa, rand, rochas, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { chama } from "./encanto.mjs";
import { elipse, esculpe, membro } from "./escultura.mjs";
import { ceuEmFaixas, estrelado, feixes, ilha } from "./pecas.mjs";
import { aurora, geleira, nevada, NEVE, neveSobre, pingentes, placa, soltas } from "./gelo.mjs";

const FUNDO = rampa("#050c22", "#091634", "#0f244c", "#173768", "#235084", "#3872a2", "#5c9cc0", "#94cade");
const ROCHA = rampa("#0a0c1c", "#14182e", "#222844", "#343c60", "#4c567e", "#6c789e", "#96a2c0"), PELO = rampa("#160c12", "#2c1a1c", "#4a2e28", "#6e4836", "#946848", "#bc9064"), MARFIM = rampa("#5c5464", "#94887c", "#c8baa0", "#efe4c8", "#ffffff");

/** Um mamute de lado, virado para a esquerda, com as patas em (x, y). e é a escala. */
const mamute = (t, x, y, e) => {
  const m = (...p) => membro(...p.map(([u, v, r]) => [x + u * e, y + v * e, r * e])), o = (u, v, a, b, g = 0) => elipse(x + u * e, y + v * e, a * e, b * e, g), pelos = (X, Y) => 0.16 * noise2(X / (2 * e), Y / (9 * e), 4201), pinta = (f, k = 0.2) => esculpe(t, f, PELO, { base: k, forca: 0.66, textura: pelos });
  for (const u of [26, -12]) pinta(m([u + 6, -44, 11], [u + 7, -8, 8], [u + 7, -3, 8.6]), 0.06); pinta(o(8, -58, 42, 27), 0.18); pinta(o(-10, -78, 24, 20), 0.22);
  for (const u of [32, -18]) pinta(m([u, -44, 12], [u, -8, 9], [u, -3, 9.6]), 0.16); pinta(m([48, -66, 5], [58, -44, 3], [55, -30, 2]), 0.2);
  pinta(o(-40, -76, 19, 21), 0.24); pinta(o(-34, -92, 12, 9), 0.3); pinta(m([-52, -66, 9], [-62, -40, 7], [-60, -18, 5.4], [-68, -10, 4]), 0.2); pinta(o(-24, -74, 9, 13, 0.3), 0.12);
  for (const [d, k] of [[7, 0.3], [0, 0.5]]) esculpe(t, m([-50 + d, -60, 4.6], [-66 + d, -40, 4], [-84 + d, -40, 3], [-92 + d, -56, 1.6]), MARFIM, { base: k });
};

// ------------------------------------------------------------ 1. a parede de gelo do fundo, com o mamute dentro dela
const ceu = new Tela(W, H), VAO = [236, 190]; geleira(ceu, [0, 0, W, H], () => true, { gelo: FUNDO, semente: 4211, tam: [44, 96], claro: 0.2, luz: (x, y) => 0.36 * Math.exp(-(((x - VAO[0]) / 130) ** 2) - ((y - VAO[1]) / 120) ** 2) });
{ const preso = new Tela(W, H); mamute(preso, 256, 296, 1.7); ceu.cada((x, y, c) => { const p = preso.ler(x, y); if (!p) return undefined; const beira = !preso.ler(x - 2, y) || !preso.ler(x + 2, y) || !preso.ler(x, y - 2); return mix(p, c, clamp((beira ? 0.78 : 0.44) + 0.14 * noise2(x / 14, y / 22, 4212) + (noise2((x + y * 0.5) / 3, y / 40, 4213) > 0.5 ? 0.22 : 0))); }); }
for (let i = 0; i < 80; i++) { const x = 100 + rand(i, 4214) * 280, y = 60 + rand(i, 4215) * 260, r = 1 + 2 * rand(i, 4216); for (let a = 0; a < TAU; a += 0.7) ceu.px(x + r * Math.cos(a), y + r * Math.sin(a), FUNDO[6]); } // bolhas de ar presas
const raio = feixes([200, -80], [[0.02, 0.08, 0.9], [0.2, 0.05, 0.6], [-0.18, 0.06, 0.5]], hex("#bfeaff"), { alcance: 470, forca: 0.24, semente: 4217 });

// ------------------------------------------------------------ 2. as paredes sólidas, os pingentes do teto e as placas
const fundo = new Tela(W, H), blocos = new Tela(W, H), cheio = mapa("4-3/1");
for (const [x0, x1, a, s] of [[60, 150, 74, 1], [330, 420, 88, 2], [150, 200, 30, 3], [280, 330, 36, 4]]) for (let x = x0; x < x1; x += 9) { const h = a * (0.3 + 0.8 * rand(x, 4221 + s)) * (0.5 + 0.5 * Math.abs((x - 240) / 180)); for (let v = 0; v < h; v++) for (let u = -5 * (1 - v / h); u < 5 * (1 - v / h); u++) fundo.px(x + 4 + u, v, tom(FUNDO, clamp(0.72 - 0.08 * u - 0.3 * (v / h), 0, 0.999))); }
geleira(blocos, [0, 0, W, H], (x, y) => cheio(x, y) && (x < 60 || x >= 420), { semente: 4222, tam: [20, 44], claro: 0.46, luz: (x) => 0.18 * smooth(46, 60, x) * (x < 240) + 0.18 * smooth(434, 420, x) * (x > 240) - 0.16 * smooth(30, 0, x) - 0.16 * smooth(450, 480, x) });
soltas("4-3/1").forEach((p, i) => (p.gelo ? placa(blocos, fundo, p, { semente: 4230 + i, ponta: 26 }) : nevada(blocos, fundo, p, { pedra: ROCHA, semente: 4230 + i, ponta: 30 })));
salvarCena("4-3/1", "Caverna do Mamute", { ceu, raio, fundo, blocos }, {
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "raio", soma: true, pulso: [0.5, 1, 7] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }],
  frente: [{ tipo: "particulas", n: 40, semente: 421, area: [60, 0, 360, 360], vx: 1, vy: 7, balanco: [8, 5], tamanho: [1, 1], cores: ["ffffff", "bfeaff", "5cc0e8"], pisca: 3, halo: 4, forca: 0.8 }],
});

// ============================================================ o segundo andar: a sala dos desenhos
{
  const f = new Tela(W, H), b = new Tela(W, H), sala = new Tela(W, H), BOCA = [104, 44], TOCHAS = [[226, 132], [458, 132], [40, 250], [300, 268]];
  rochas(sala, [0, 0, W, H], () => true, { semente: 4241, pedra: ROCHA.map((c) => mix(c, hex("#070816"), 0.42)), tam: [30, 24], base: 0.26, luz: (x, y) => 0.12 * Math.exp(-(((x - 380) / 120) ** 2) - ((y - 60) / 90) ** 2) - 0.12 * smooth(200, H, y) });
  // a boca da caverna, por onde se vê a noite
  const boca = (x, y) => Math.hypot((x - BOCA[0]) / 92, (y - BOCA[1]) / 62) < 1 + 0.12 * noise(Math.atan2(y - BOCA[1], x - BOCA[0]) * 3, 4242); const noite = ceuEmFaixas(new Tela(W, H), rampa("#050a24", "#0a1438", "#122552", "#1c3e70", "#2e648e"), { y1: 130, semente: 4243 }); estrelado(noite, 300, ["#ffffff", "#cfe4ff"], { semente: 4244, y1: 120, grandes: 0.05 }); aurora(noite, [[100, 90, 4245, "#3cf0b0", "#6a4cd8", 0.7]]);
  sala.cada((x, y) => (boca(x, y) ? noite.ler(x, y) : boca(x, y - 5) || boca(x - 4, y) || boca(x + 4, y) || boca(x, y + 5) ? tom(NEVE, 0.4 + 0.3 * noise2(x / 5, y / 5, 4246)) : undefined));
  // os desenhos: caçadores, um cervo, um mamute, mãos e um sol
  const OCRE = [hex("#c2562c"), hex("#e08a3c"), hex("#8a3420")], traco = (linhas, x, y, e = 2, c = 0) => linhas.forEach((l, v) => [...l].forEach((p, u) => { if (p === "#") for (let g = 0; g < e; g++) for (let h = 0; h < e; h++) if (rand(x + u * e + g, y + v * e + h, 4247) < 0.86) sala.tinge(x + u * e + g, y + v * e + h, OCRE[c], 0.8); }));
  const CACA = ["..#......#", "..#.....#.", ".###...#..", "#.#.#.#...", "..#..#....", "..#.#.....", ".#.#......", "#...#....."], CERVO = ["#.#.......", ".##.......", "..##......", "..########", "...#######", "...#.#..#.", "...#.#..#.", "..#..#..#."], MAMUTE = ["......###.....", "....#######...", "...##########.", "..############", ".#############", "##.##########.", "#..##..##..##.", "##.##..##..##.", ".#.##..##..##."], MAO = [".#.#.#.", ".#.#.#.", ".#.#.#.", "#.#####", "#######", ".######", "..####.", "..####."];
  traco(MAMUTE, 326, 74, 3); traco(CACA, 290, 96, 2, 1); traco(CACA, 384, 104, 2, 1); traco(CERVO, 402, 80, 2, 2); traco(CERVO, 250, 124, 2); traco(MAMUTE, 300, 14, 2, 2); for (const [x, y, c] of [[250, 246, 1], [272, 262, 0], [240, 278, 2], [420, 250, 1], [444, 236, 0]]) traco(MAO, x, y, 2, c); for (let a = 0; a < 26; a += 0.12) sala.tinge(372 + a * Math.cos(a), 270 + a * 0.8 * Math.sin(a), OCRE[1], 0.8);
  // ossos: um arco de presas atrás da pedra do chefe e costelas no chão de baixo
  for (const s of [-1, 1]) esculpe(f, membro([344 + s * 92, 184, 8], [344 + s * 104, 122, 7], [344 + s * 80, 66, 5], [344 + s * 30, 40, 1.8]), MARFIM, { base: 0.2 }); for (let k = 0; k < 6; k++) esculpe(f, membro([90 + k * 20, 356, 4], [84 + k * 20, 318 - 8 * Math.sin(k / 1.8), 3.4], [100 + k * 20, 296 - 8 * Math.sin(k / 1.8), 1.8]), MARFIM, { base: 0.02 });
  const arena = pisos("4-3/2").find((p) => p.x1 - p.x0 > 120); ilha(b, f, arena, { pedra: ROCHA, semente: 4253, ponta: 30, tam: [17, 13], claro: 0.54 }); neveSobre(b, arena.x0, arena.x1, arena.y, { semente: 4254, grosso: 4, sobe: 0.8 }); pingentes(f, arena.x0 + 4, arena.x1, arena.base + 4, 18, { semente: 4255, denso: 0.3 });
  soltas("4-3/2").forEach((p, i) => (p.gelo ? placa(b, f, p, { semente: 4260 + i }) : nevada(b, f, p, { pedra: ROCHA, semente: 4260 + i, ponta: 26 })));
  for (const [x, y] of TOCHAS) { for (let v = 0; v < 14; v++) for (let u = -1; u < 2; u++) f.px(x + u, y + v, PELO[3 - (u > 0)]); for (let u = -3; u < 4; u++) f.px(x + u, y, ROCHA[5]); } for (const t of [sala, f, b]) for (const [x, y] of TOCHAS) iluminar(t, x, y - 6, 96, hex("#ff9c48"), 0.56, { base: 0.12 });
  salvarCena("4-3/2", "Caverna do Mamute", { ceu: sala, fundo: f, blocos: b, chama: chama(["#ff8a2a", "#ffc24a", "#fff2b0"]) }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "particulas", n: 26, semente: 423, area: [40, -10, 170, 120], vx: 3, vy: 16, balanco: [8, 5], tamanho: [1, 2], cores: ["ffffff", "d6e8f6"] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "quadros", arquivo: "chama", quadros: 4, porSegundo: 8, em: TOCHAS.map(([x, y], i) => [x - 2, y - 7, i * 0.3]) }, { tipo: "luzes", cor: "ff9c48", forca: 0.5, treme: 0.26, em: TOCHAS.map(([x, y]) => [x, y - 5, 60]) }],
    frente: [{ tipo: "particulas", n: 30, semente: 424, area: [0, 0, 480, 360], vx: 2, vy: -8, balanco: [9, 5], tamanho: [1, 1], cores: ["ffb050", "ffe08a", "ff7a34"], pisca: 2.4, halo: 5, forca: 0.8 }],
  });
}
