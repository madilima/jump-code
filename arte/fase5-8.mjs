// Pinta o cenário da fase 5-8: uma floresta de circuitos: troncos de trilhas, folhas de luz e uma pilha no lugar da lua.
//   node arte/fase5-8.mjs            grava as camadas em src/main/resources/cenario/5-8
//   node arte/fase5-8.mjs previa.png grava também uma prévia

import { clamp, degrau, H, mix, rampa, rand, salvarCena, smooth, Tela, tom, W } from "./pincel.mjs";
import { ceuEmFaixas, estrelado } from "./pecas.mjs";
import { nevasca, soltas } from "./gelo.mjs";
import { AMBAR, chip, CIANO, circuito, CORES, glifo, LIMA, luminoso, MAGENTA, METAL } from "./neon.mjs";

const PLACA = rampa("#020d0a", "#051a14", "#0a2c22", "#114434", "#1c624a", "#309068", "#66c496", "#c0f4d4"), OURO = rampa("#3a2808", "#6e4e10", "#a87c1e", "#dcae3c", "#ffdc74", "#fff6cc");

/** Uma árvore de trilhas: linhas que sobem juntas, abrem em 45 graus e acabam numa flor de luz. Devolve as flores. */
const arvore = (t, x, base, alto, n, semente, { k = 0, cores = CORES, larg = 3 } = {}) => {
  const flores = [], p = (X, Y, c) => t.px(X, Y, k ? mix(c, PLACA[2], k) : c);
  for (let i = 0; i < n; i++) {
    const u = i - (n - 1) / 2, lado = Math.sign(u) || (rand(i, semente) < 0.5 ? -1 : 1), reto = alto * (0.3 + 0.44 * (1 - Math.abs(u) / (n / 2)) + 0.12 * rand(i, semente, 1)), abre = 8 + Math.abs(u) * (alto / n) * 0.62 + 14 * rand(i, semente, 2), sobe = alto * 0.2 * (0.4 + rand(i, semente, 3)); let X = Math.round(x + u * larg), Y = base; const c = tom(OURO, 0.34 + 0.4 * rand(i, semente, 4)), anda = (dx, dy, s) => { for (let q = 0; q < s; q++) { X += dx; Y += dy; p(X, Y, c); if (dx) p(X, Y + 1, c); else p(X + 1, Y, tom(OURO, 0.2)); } };
    anda(0, -1, Math.round(reto)); anda(lado, -1, Math.round(abre)); if (rand(i, semente, 5) < 0.6) anda(lado, 0, 5 + Math.round(10 * rand(i, semente, 6))); anda(0, -1, Math.round(sobe)); flores.push([X, Y, cores[Math.floor(rand(i, semente, 7) * cores.length)]]);
  }
  for (const [X, Y, cor] of flores) { for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const d = Math.hypot(u, v); if (d < 2.4) p(X + u, Y + v, cor[d < 1.2 ? 6 : 4]); else if (d < 4.4) t.tinge(X + u, Y + v, cor[3], 0.4 * (1 - k)); } }
  return flores;
};
/** A beira de uma placa: contatos dourados embaixo e um corte escuro dos lados. */
const beirada = (t, p) => { for (let y = p.y + 3; y < p.base; y++) for (const x of [p.x0, p.x1 - 1]) t.px(x, y, PLACA[0]); for (let x = p.x0; x < p.x1; x++) for (let v = 0; v < 5; v++) t.px(x, p.base - 1 - v, (x - p.x0) % 5 < 3 && x > p.x0 && x < p.x1 - 1 ? tom(OURO, 0.5 + 0.09 * v) : PLACA[0]); };
const capacitor = (t, x, y, l, a, cor) => { for (let v = 0; v < a; v++) for (let u = -l; u <= l; u++) t.px(x + u, y - a + v, v < 3 ? METAL[7 - v] : tom(cor, clamp(0.56 - 0.3 * (u / l) - (u > l * 0.4 && u < l * 0.75 ? 0.2 : 0), 0, 0.999))); };

// ------------------------------------------------------------ 1. a mata ao longe
const ceu = ceuEmFaixas(new Tela(W, H), PLACA.slice(0, 7), { y1: 380, semente: 51001, clarao: [120, 200, 190, 0.24] }); for (let i = 0; i < 15; i++) arvore(ceu, 10 + i * 33 + 14 * rand(i, 51002), H, 200 + 110 * rand(i, 51003), 9, 51010 + i, { k: 0.72 }); for (let i = 0; i < 7; i++) arvore(ceu, 30 + i * 70 + 24 * rand(i, 51004), H, 230 + 70 * rand(i, 51005), 13, 51030 + i, { k: 0.44 });

// ------------------------------------------------------------ 2. atrás: as árvores de perto e a porta do jardim
const fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso(), FLORES = [];
FLORES.push(...arvore(fundo, 104, H, 230, 15, 51041), ...arvore(fundo, 392, H, 262, 17, 51042), ...arvore(fundo, 318, H, 140, 9, 51043)); FLORES.forEach(([x, y, cor], i) => i % 2 === 0 && L.poe(cor, [x, y, 15]));
for (let y = 142; y < 204; y++) for (let x = 0; x < 30; x++) { const porta = x < 18 && y > 156; fundo.px(x, y, porta ? mix(PLACA[0], MAGENTA[4], degrau(clamp(0.8 * smooth(18, 0, x) * smooth(150, 200, y) + 0.1), 6, x, y)) : x > 26 || y < 145 ? OURO[3] : tom(PLACA, clamp(0.5 - 0.006 * x + ((x * 3 + y) % 17 === 0 ? 0.2 : 0), 0, 0.999))); } L.poe(MAGENTA, [6, 186, 40]);
for (const [x, y, l, a, c] of [[300, H, 9, 30, MAGENTA], [324, H, 7, 20, CIANO], [160, H, 8, 26, AMBAR], [40, H, 11, 40, CIANO], [62, H, 7, 24, MAGENTA], [448, H, 10, 34, AMBAR]]) capacitor(fundo, x, y, l, a, c.slice(0, 5));

// ------------------------------------------------------------ 3. o que é sólido: o tronco grande, a soleira e as chapas
circuito(blocos, [216, 96, 264, H], (x, y) => y >= 96, { r: PLACA.slice(1), cor: LIMA, semente: 51051, claro: 0.4, n: 0 }); for (let i = 0; i < 11; i++) { const x = 220 + i * 4; for (let y = 100; y < H; y++) { const d = Math.round(2 * Math.sin(y / 34 + i)); blocos.px(clamp(x + d, 217, 262), y, tom(OURO, 0.3 + 0.44 * rand(i, 51052))); } } chip(blocos, 224, 136, 256, 160, { semente: 51053, deitado: true }); chip(blocos, 228, 236, 254, 276, { semente: 51054, cor: MAGENTA, deitado: false }); for (const x of [216, 263]) for (let y = 100; y < H; y++) blocos.px(x, y, PLACA[5]); L.poe(LIMA, [240, 98, 60]);
const soleira = (p) => p.x0 === 0 && p.y === 204; soltas("5-8/1").forEach((p, i) => { const cor = soleira(p) ? MAGENTA : [CIANO, AMBAR, LIMA, MAGENTA][i % 4]; for (let y = p.y; y < p.base; y++) for (let x = p.x0; x < p.x1; x++) blocos.px(x, y, PLACA[3]); circuito(blocos, [p.x0, p.y, p.x1, p.base], (x, y) => y >= p.y, { r: PLACA.slice(1), cor, semente: 51060 + i, claro: 0.4, n: 4 }); beirada(blocos, p); for (let k = 0; k < 5; k++) { const x = p.x0 + 5 + ((p.x1 - p.x0 - 10) * k) / 4, a = 6 + 10 * rand(k, i, 51061); for (let v = 0; v < a; v++) fundo.px(x, p.base + v, OURO[2]); for (const [u, v] of [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]]) fundo.px(x + u, p.base + a + v, OURO[u || v ? 2 : 4]); } L.poe(cor, [(p.x0 + p.x1) / 2, p.y + 2, 34]); }); L.banha(fundo, blocos);
salvarCena("5-8/1", "Floresta de Circuitos", { ceu, fundo, blocos }, {
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas(0.44, 0.16)],
  frente: [{ tipo: "particulas", soma: true, n: 60, semente: 581, area: [0, 0, 480, 360], vx: 2, vy: -5, balanco: [14, 5], tamanho: [1, 2], cores: ["64f07c", "ff6cc0", "4ee8ec", "ffbe48"], pisca: 1.8, halo: 6, forca: 0.9 }],
});

// ============================================================ o segundo andar: a copa, o vento e a pilha
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), alto = ceuEmFaixas(new Tela(W, H), PLACA.slice(0, 7), { y1: 440, curva: 1.1, semente: 51071, clarao: [330, 110, 150, 0.3] }); estrelado(alto, 160, ["#ffffff", "#c0f4d4"], { semente: 51072, y1: 260, grandes: 0.08 });
  { const [cx, cy, r] = [330, 104, 54]; for (let v = -r - 30; v <= r + 30; v++) for (let u = -r - 30; u <= r + 30; u++) { const d = Math.hypot(u, v); if (d > r && d < r + 30) { const k = degrau(0.3 * (1 - (d - r) / 30), 6, u + 100, v + 100); if (k > 0) alto.tinge(cx + u, cy + v, METAL[7], k); } if (d > r) continue; const aro = d > r - 5, mais = (Math.abs(u) < 3 && Math.abs(v + 22) < 9) || (Math.abs(u) < 9 && Math.abs(v + 22) < 3); alto.px(cx + u, cy + v, mais ? METAL[3] : tom(METAL, clamp((aro ? 0.94 : d > r - 8 ? 0.5 : 0.78) - 0.2 * ((u + v) / (2 * r)) + 0.05 * Math.sin(d * 1.4), 0, 0.999))); } for (let i = 0; i < 6; i++) glifo((x, y) => alto.px(x, y, METAL[3]), cx - 34 + i * 12, cy + 4, 51073 + i, 2 - (i > 9 ? 1 : 0)); } // a pilha que faz de lua
  for (let i = 0; i < 11; i++) arvore(alto, 6 + i * 46 + 16 * rand(i, 51074), H, 120 + 90 * rand(i, 51075), 11, 51080 + i, { k: 0.6 }); const GRANDES = [...arvore(f, 116, H + 30, 330, 21, 51091), ...arvore(f, 398, H + 30, 280, 19, 51092), ...arvore(f, 252, H + 20, 190, 13, 51093)]; GRANDES.forEach(([x, y, cor], i) => i % 2 === 0 && M.poe(cor, [x, y, 16]));
  soltas("5-8/2").forEach((p, i) => { const cor = [LIMA, MAGENTA, CIANO, AMBAR][i % 4]; for (let y = p.y; y < p.base; y++) for (let x = p.x0; x < p.x1; x++) b.px(x, y, PLACA[3]); circuito(b, [p.x0, p.y, p.x1, p.base], (x, y) => y >= p.y, { r: PLACA.slice(1), cor, semente: 51100 + i, claro: 0.4, n: 4 }); beirada(b, p); for (let k = 0; k < 5; k++) { const x = p.x0 + 5 + ((p.x1 - p.x0 - 10) * k) / 4, a = 6 + 10 * rand(k, i, 51101); for (let v = 0; v < a; v++) f.px(x, p.base + v, OURO[2]); for (const [u, v] of [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]]) f.px(x + u, p.base + a + v, OURO[u || v ? 2 : 4]); } M.poe(cor, [(p.x0 + p.x1) / 2, p.y + 2, 34]); }); M.banha(f, b);
  salvarCena("5-8/2", "Floresta de Circuitos", { ceu: alto, fundo: f, blocos: b, vento: nevasca(51111, { n: 90, lado: -1, forca: 0.32, comp: [12, 36], cai: 0.05 }) }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas(0.44, 0.16)],
    frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 10, em: [[0, 0, 0]] }, { tipo: "particulas", soma: true, n: 60, semente: 582, area: [-20, 0, 520, 360], vx: -34, vy: 3, balanco: [10, 4], tamanho: [1, 2], cores: ["64f07c", "ff6cc0", "4ee8ec", "ffbe48"], pisca: 1.8, halo: 6, forca: 0.9 }],
  });
}
