// Pinta o cenário da fase 4-7: uma geleira ao amanhecer, com os ossos de uma baleia que ficou presa quando ainda havia mar.
//   node arte/fase4-7.mjs            grava as camadas em src/main/resources/cenario/4-7
//   node arte/fase4-7.mjs previa.png grava também uma prévia

import { clamp, degrau, H, hex, iluminar, mapa, mix, noise, noise2, nuvem, rampa, salvarCena, smooth, Tela, tom, W } from "./pincel.mjs";
import { cheio, elipse, esculpe, membro } from "./escultura.mjs";
import { ceuEmFaixas, cordilheira, disco, estrelado, feixes, recorte } from "./pecas.mjs";
import { caco, geleira, GELO, nevada, NEVE, neveSobre, placa, soltas } from "./gelo.mjs";

const AURORA = rampa("#1c1c4e", "#35296a", "#5c3a80", "#8c4e8c", "#c26c90", "#ee9a92", "#ffc89c", "#ffeccc");
const SERRA = rampa("#22285c", "#343c78", "#505a96", "#7a7eb0", "#b49cc0", "#f0bcc0", "#ffe4d4"), PEDRA = rampa("#10142c", "#1e2446", "#303a62", "#485680", "#6876a0", "#929cc0", "#c4c8dc");
const OSSO = rampa("#4c4a6c", "#7c7490", "#b0a0ac", "#dcc8c0", "#f8ecdc", "#ffffff");

// ------------------------------------------------------------ 1. o amanhecer, as montanhas e a planície de gelo
const ceu = ceuEmFaixas(new Tela(W, H), AURORA, { y1: 270, semente: 4701, clarao: [366, 226, 110, 0.4] }); estrelado(ceu, 50, ["#ffffff"], { semente: 4702, y1: 90 }); disco(ceu, 366, 232, 26, rampa("#ffb890", "#ffdcae", "#fff4d8", "#ffffff"), { semente: 4703, halo: 4, forca: 0.5, manchas: 0 });
for (const [cx, y, l, a, s] of [[90, 96, 190, 16, 1], [330, 130, 220, 18, 2], [210, 60, 160, 12, 3]]) nuvem((X, Y, k, q) => { const g = degrau(0.7 * clamp(q / 0.5), 6, X, Y); if (g > 0) ceu.px(X, Y, mix(ceu.ler(X, Y), tom(AURORA, clamp(0.5 + 0.5 * k, 0, 0.999)), g)); }, cx, y, l, a, { n: 11, semente: 4704 + s });
cordilheira(ceu, recorte(232, 50, 4708, 64), SERRA, { semente: 4709, y1: 280, neve: [rampa("#8a8cc0", "#c8aac8", "#ffcfc4", "#fff0e0"), 24], nevoa: 0.4, fundo: 50, lado: 1 });
for (let y = 270; y < H; y++) for (let x = 0; x < W; x++) { const v = (y - 270) / 90; ceu.px(x, y, mix(tom(GELO, clamp(0.42 + 0.12 * v + 0.16 * noise2(x / (24 + 60 * v), y / (3 + 8 * v), 4710) + (Math.abs(noise2(x / 26, y / 6, 4711)) < 0.04 ? 0.2 : 0), 0, 0.9)), hex("#ffb0a0"), degrau(0.36 * (1 - v) * Math.exp(-(((x - 366) / 150) ** 2)), 6, x, y))); }

// ------------------------------------------------------------ 2. atrás: o esqueleto, meio enterrado
const fundo = new Tela(W, H), blocos = new Tela(W, H), osso = (f, k = 0.3) => esculpe(fundo, f, OSSO, { base: k, luz: [0.6, -0.5, 0.6], textura: (x, y) => 0.12 * noise2(x / 3, y / 5, 4721) });
const espinha = (u) => [118 + 300 * u, 306 - 74 * Math.sin(Math.PI * (0.12 + 0.62 * u))];
for (let i = 0; i < 11; i++) { const u = 0.1 + i * 0.074, [x, y] = espinha(u), a = 118 * Math.sin(Math.PI * (0.18 + 0.7 * u)); osso(membro([x, y, 4], [x - 18, y - a * 0.62, 4], [x + 2, y - a, 3], [x + 22, y - a * 1.04, 1.2]), 0.08); }
for (let i = 0; i < 18; i++) { const [x, y] = espinha(i / 17); osso(elipse(x, y, 8, 7), 0.24); osso(membro([x, y - 4, 3], [x - 3, y - 13, 1.6]), 0.24); }
osso(membro([420, 250, 17], [446, 262, 15], [478, 284, 8]), 0.24); osso(membro([424, 268, 8], [452, 288, 7], [486, 306, 5]), 0.14); for (let v = -5; v < 6; v++) for (let u = -6; u < 7; u++) if (Math.hypot(u / 6.4, v / 5.4) < 1) fundo.px(432 + u, 250 + v, OSSO[0]);
for (let x = 90; x < W; x++) { const y0 = Math.round(318 + 7 * noise(x / 26, 4722) - 4 * smooth(400, 480, x)); for (let y = y0; y < H; y++) fundo.px(x, y, tom(NEVE, clamp(0.72 - 0.014 * (y - y0) + 0.1 * noise2(x / 22, y / 4, 4723), 0, 0.999))); } iluminar(fundo, 366, 232, 200, hex("#ffb890"), 0.3, { base: 0.06 });

// ------------------------------------------------------------ 3. o que é sólido: a beira da geleira e as plataformas
geleira(blocos, [0, 228, 98, H], (x, y) => x < 96 + 1.4 * noise(y / 5, 4731), { semente: 4732, tam: [18, 30], claro: 0.46, luz: (x, y) => 0.2 * smooth(78, 96, x) + 0.16 * smooth(244, 228, y) }); neveSobre(blocos, 0, 96, 228, { semente: 4733, grosso: 9, sobe: 1.4 }); for (const [x, h, s] of [[20, 26, 1], [40, 16, 2], [72, 20, 3]]) caco(fundo, x, 226, 6, h, { semente: 4734 + s, claro: 0.56 });
soltas("4-7/1").forEach((p, i) => (p.gelo ? placa(blocos, fundo, p, { semente: 4740 + i }) : nevada(blocos, fundo, p, { pedra: PEDRA, semente: 4740 + i, ponta: 30 }))); iluminar(blocos, 366, 232, 260, hex("#ffb890"), 0.26, { base: 0.08 });
salvarCena("4-7/1", "Geleira dos Ossos", { ceu, fundo, blocos }, {
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "luzes", cor: "ffb890", forca: 0.4, treme: 0.04, em: [[366, 232, 90]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }],
  frente: [{ tipo: "particulas", n: 44, semente: 471, area: [-10, 0, 500, 360], vx: 10, vy: 8, balanco: [12, 6], tamanho: [1, 2], cores: ["ffffff", "ffe4d4", "c8d8f4"], pisca: 5 }],
});

// ============================================================ o segundo andar: a fenda
{
  const f = new Tela(W, H), b = new Tela(W, H), cheio = mapa("4-7/2"), fenda = ceuEmFaixas(new Tela(W, H), AURORA, { y1: 130, semente: 4751, clarao: [240, 60, 110, 0.2] });
  const AZUL = rampa("#071232", "#0c2050", "#133274", "#1e4a98", "#3068b8", "#4e8cd2", "#80b8e8", "#c0e4f8"), beira = (x) => 60 + 300 * Math.exp(-(((x - 244) / 38) ** 2)) * 0 + 44 * Math.abs(noise(x / 40, 4752)) + 120 * Math.exp(-(((x - 236) / 46) ** 2));
  geleira(fenda, [0, 0, W, H], (x, y) => y > beira(x), { gelo: AZUL, semente: 4753, tam: [30, 80], claro: 0.46, luz: (x, y) => 0.24 * smooth(150, 40, y) - 0.36 * smooth(90, 330, y) + 0.12 * Math.exp(-(((x - 236) / 60) ** 2)) }); for (let x = 0; x < W; x++) for (let v = 0; v < 7 + 4 * noise(x / 7, 4754); v++) fenda.px(x, beira(x) + v, tom(NEVE, 0.94 - 0.06 * v));
  // uma cachoeira congelada e o que ficou preso no gelo: peixes, uma concha e uma âncora
  for (let x = 206; x < 268; x++) { const h = 200 + 60 * noise(x / 6, 4755) - 1.6 * Math.abs(x - 237); for (let v = 0; v < h; v++) f.px(x, beira(x) + 4 + v, tom(GELO, clamp(0.62 + 0.24 * noise(x / 2.4, 4756) - 0.3 * (v / h) + 0.08 * noise2(x / 3, v / 12, 4757), 0, 0.999))); }
  const preso = (linhas, x, y, e = 2) => linhas.forEach((l, v) => [...l].forEach((p, u) => { if (p !== ".") for (let g = 0; g < e; g++) for (let h = 0; h < e; h++) b.tinge(x + u * e + g, y + v * e + h, hex(p === "#" ? "#0c2454" : "#d4f2fc"), 0.56); }));
  geleira(b, [0, 36, W, H], (x, y) => cheio(x, y) && (x < 96 || x >= 384), { semente: 4761, tam: [22, 56], claro: 0.48, luz: (x, y) => 0.2 * smooth(80, 96, x) * (x < 240) + 0.2 * smooth(400, 384, x) * (x > 240) + 0.14 * smooth(120, 40, y) - 0.12 * smooth(200, H, y) });
  const PEIXE = ["....####...", "#..######..", "##########o", "###########", "##.######..", "#...####..."], CONCHA = ["..###..", ".#o#o#.", "#o#o#o#", "#o#o#o#", ".#o#o#.", "..###.."], ANCORA = ["...##...", "..#..#..", "...##...", "..####..", "...##...", "...##...", "#..##..#", "##.##.##", ".######.", "..####.."];
  preso(PEIXE, 16, 120); preso(PEIXE, 44, 160); preso(PEIXE, 24, 196); preso(CONCHA, 420, 96, 3); preso(ANCORA, 414, 210, 4); preso(PEIXE, 412, 170);
  neveSobre(b, 0, 96, 36, { semente: 4762, grosso: 9, sobe: 1.4 }); neveSobre(b, 384, W, 36, { semente: 4763, grosso: 9, sobe: 1.4 });
  soltas("4-7/2").forEach((p, i) => (p.gelo ? placa(b, f, p, { semente: 4770 + i }) : nevada(b, f, p, { pedra: PEDRA, semente: 4770 + i, ponta: 26 })));
  const sol = feixes([330, -60], [[-0.24, 0.1, 0.8], [-0.5, 0.07, 0.6], [-0.02, 0.06, 0.4]], hex("#ffd8b8"), { alcance: 430, forca: 0.26, semente: 4764 });
  salvarCena("4-7/2", "Geleira dos Ossos", { ceu: fenda, fundo: f, sol, blocos: b }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "sol", soma: true, pulso: [0.6, 1, 7] }, { tipo: "imagem", arquivo: "blocos" }],
    frente: [{ tipo: "particulas", n: 40, semente: 472, area: [96, 0, 288, 360], vx: 2, vy: 9, balanco: [8, 5], tamanho: [1, 2], cores: ["ffffff", "ffe4d4", "80d8ff"], pisca: 3, halo: 4, forca: 0.8 }],
  });
}
