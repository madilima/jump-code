// Pinta o cenário da fase 4-9: um mosteiro no alto da serra, com portais vermelhos, bandeirolas e um sino enorme.
//   node arte/fase4-9.mjs            grava as camadas em src/main/resources/cenario/4-9
//   node arte/fase4-9.mjs previa.png grava também uma prévia

import { clamp, degrau, folhaDeQuadros, H, hex, iluminar, mix, moita, noise, noise2, nuvem, pisos, rampa, rochas, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { cascaDe, galhada, pintaGalhos } from "./mata.mjs";
import { ceuEmFaixas, marDeNuvens, prancha, recorte, sino } from "./pecas.mjs";
import { lampiao, nevada, nevasca, NEVE, neveSobre, pingentes, placa, soltas } from "./gelo.mjs";

const CEU = rampa("#2c6080", "#4a869c", "#78aeb8", "#a8d0cc", "#d2e6da", "#f2f2e2", "#fff6e6"), TINTA = rampa("#28445a", "#3c6076", "#587e90", "#80a2ac", "#aec8c8", "#dae8e0", "#f6f8ee");
const PEDRA = rampa("#16222e", "#263746", "#3b5062", "#566e80", "#7a92a0", "#a6b9c0", "#d6e0de"), VERMELHO = rampa("#460e1a", "#7a1a20", "#b43426", "#e25a36", "#ff925e", "#ffd0a4"), PRETO = rampa("#120e18", "#221c28", "#3a323e", "#5a5058", "#84787c");
const OURO = rampa("#4a2c10", "#8a5a1c", "#cc942e", "#f4cc58", "#fff2b0"), TELHA = rampa("#0e2030", "#1a3546", "#2a5060", "#42707c", "#6a989c", "#a4c4c0");
const LUZES = [];

/** Um portal vermelho: dois pilares que se abrem para baixo, a trave e o topo de telha com neve. */
const torii = (t, x, y, meia, alto, k = 0) => {
  const p = (X, Y, c) => t.px(X, Y, k ? mix(c, CEU[4], k) : c), e = Math.max(3, meia * 0.13), viga = (dy, h, l, r, curva) => { for (let u = -l; u <= l; u++) for (let v = 0; v < h; v++) p(x + u, y - alto + dy + v - curva * (Math.abs(u) / l) ** 3, tom(r, clamp(0.78 - 0.5 * (v / h) - 0.12 * (u / l), 0, 0.999))); };
  for (const s of [-1, 1]) for (let v = 0; v < alto - 4; v++) { const c = x + s * (meia * 0.72 + 0.05 * v * (meia / 40)); for (let u = -e; u <= e; u++) p(c + u, y - 1 - v, tom(v < alto * 0.09 ? PRETO : VERMELHO, clamp(0.66 - 0.1 * (u / e) * 3 + 0.05 * noise2(c + u, v / 9, 4901), 0, 0.999))); }
  viga(alto * 0.26, e * 1.5, meia * 0.94, VERMELHO, 0); viga(alto * 0.05, e * 1.5, meia * 1.16, VERMELHO, e); viga(0, e * 1.1, meia * 1.24, PRETO, e * 1.3);
  for (let v = 0; v < alto * 0.2; v++) for (let u = -e; u <= e; u++) p(x + u, y - alto * 0.94 + v, Math.abs(u) > e - 1 ? OURO[2] : PRETO[1]);
  if (!k) for (let u = -meia * 1.24; u <= meia * 1.24; u++) for (let v = 0; v < 3 + 2 * noise(u / 5, 4902); v++) t.px(x + u, y - alto - 2 + v - e * 1.3 * (Math.abs(u) / (meia * 1.24)) ** 3, tom(NEVE, 0.96 - 0.1 * v));
};
/** Uma lanterna de pedra, acesa. */
const lume = (t, x, y) => { const bloco = (l, y0, y1, k) => { for (let Y = y0; Y < y1; Y++) for (let u = -l; u <= l; u++) t.px(x + u, y + Y, tom(PEDRA, clamp(k - 0.03 * u, 0, 0.999))); }; bloco(8, -4, 0, 0.6); bloco(3, -18, -4, 0.54); bloco(8, -21, -18, 0.7); bloco(6, -31, -21, 0.5); for (let v = -29; v < -22; v++) for (let u = -3; u <= 3; u++) t.px(x + u, y + v, hex(Math.abs(u) + Math.abs(v + 25) < 4 ? "#fff0b8" : "#ffb04c")); for (let v = 0; v < 7; v++) for (let u = -3 - v * 1.3; u <= 3 + v * 1.3; u++) t.px(x + u, y - 38 + v, v < 3 ? NEVE[5] : tom(PEDRA, 0.6 - 0.03 * u)); LUZES.push([x, y - 26, 34]); };
/** Bandeirolas de reza num fio que balança: oito quadros. */
const bandeirolas = (l, folga, s) => folhaDeQuadros(8, 2, [0, 0, l, folga + 30], (i) => { const t = new Tela(l, folga + 30), y = (x) => 3 + 4 * folga * (x / l) * (1 - x / l); for (let x = 0; x < l; x++) t.px(x, y(x), PRETO[2]); for (let n = 0; n * 13 + 12 < l; n++) { const cor = ["#3c7cd0", "#f6f4ea", "#e2503c", "#3aa870", "#f2c040"][n % 5]; for (let u = 0; u < 10; u++) { const o = Math.sin(u / 2.6 + n * 1.3 + (TAU * i) / 8), x = 4 + n * 13 + u; for (let v = 0; v < 12; v++) t.px(x - (v > 5 ? 0.24 * v * (1 + 0.5 * Math.sin(n + (TAU * i) / 8)) : 0), y(x) + 1 + v + 1.4 * o * (v / 12), mix(hex(cor), v > 9 || u === 0 ? hex("#10202c") : hex("#ffffff"), v > 9 || u === 0 ? 0.3 : 0.16 + 0.16 * o)); } } return t; });
/** Montanhas a nanquim: escuras no alto e apagadas embaixo, como num rolo de pintura. */
const nanquim = (t, y, a, s, passo, k) => { const l = recorte(y, a, s, passo); for (let x = 0; x < W; x++) { const y0 = l(x); for (let Y = Math.round(y0); Y < H; Y++) { const v = (Y - y0) / 120, f = degrau(clamp((1 - v) * k), 16, x, Y); if (f > 0) t.px(x, Y, mix(t.ler(x, Y), tom(TINTA, clamp(0.12 + 0.6 * v + 0.12 * noise2(x / 7 + Y / 14, Y / 26, s) - (noise2(x / 5 + Y / 9, Y / 30, s + 1) > 0.42 ? 0.12 : 0), 0, 0.999)), f)); } } };

// ------------------------------------------------------------ 1. a manhã clara, o sol vermelho e as serras de nanquim
const ceu = ceuEmFaixas(new Tela(W, H), CEU, { y1: 260, semente: 4911, ruido: 0.04 });
for (let v = -46; v <= 46; v++) for (let u = -46; u <= 46; u++) { const d = Math.hypot(u, v); if (d < 46.4) ceu.px(150 + u, 116 + v, mix(tom(VERMELHO, 0.62 + 0.14 * (v / 46) * -1), CEU[5], degrau(0.24 + 0.36 * smooth(-10, 46, v), 6, u + 60, v + 60))); }
nanquim(ceu, 214, 96, 4912, 54, 0.62); nanquim(ceu, 262, 60, 4913, 44, 0.82); marDeNuvens(ceu, CEU.slice(2), [[250, 26, 0.5], [286, 30, 0.66], [326, 34, 0.8]], 4914);

// ------------------------------------------------------------ 2. atrás: o caminho de portais, um pagode ao longe e o pinheiro torto
const fundo = new Tela(W, H), blocos = new Tela(W, H);
{ const x = 236, y = 262; for (let n = 0; n < 5; n++) { const m = 24 - n * 3.4, y0 = y - n * 21; for (let v = 0; v < 13; v++) for (let u = -m * 0.62; u <= m * 0.62; u++) ceu.px(x + u, y0 - v, mix(tom(v % 13 > 9 ? PRETO : VERMELHO, clamp(0.56 - 0.1 * (u / m) - (Math.abs(u) % 6 < 1 ? 0.24 : 0), 0, 0.999)), CEU[3], 0.5)); for (let v = 0; v < 9; v++) { const w = m * (0.66 + 0.5 * (v / 9) ** 1.7); for (let u = -w; u <= w; u++) ceu.px(x + u, y0 - 21 + v - 3 * (Math.abs(u) / w) ** 4, mix(tom(TELHA, clamp(0.72 - 0.04 * v, 0, 0.999)), CEU[4], 0.4)); } } for (let v = 0; v < 24; v++) ceu.px(x, y - 126 + v + 10, mix(OURO[2], CEU[4], 0.3)); marDeNuvens(ceu, CEU.slice(2), [[272, 18, 0.7]], 4915, { larg: [50, 90] }); }
torii(fundo, 418, 252, 46, 106); lume(fundo, 350, 252); lume(fundo, 470, 252); for (let v = 0; v < 22; v++) for (let u = -10 + v * 0.1; u <= 10 - v * 0.1; u++) fundo.px(418 + u, 176 + v, (u + 20) % 5 < 1 ? OURO[1] : tom(NEVE, 0.8 - 0.02 * v)); // o pano no portal

// ------------------------------------------------------------ 3. o que é sólido: a escadaria na rocha e as pedras soltas
rochas(blocos, [330, 252, W, H], (x, y) => x >= 336 + 3 * noise(y / 7, 4921) && y >= 252, { semente: 4922, pedra: PEDRA, tam: [26, 18], base: 0.44, luz: (x, y) => 0.24 * smooth(270, 252, y) + 0.12 * smooth(352, 336, x) - 0.2 * smooth(300, H, y) });
for (let n = 0; n < 9; n++) for (let x = 396 - n * 3; x < 440 + n * 3; x++) for (let v = 0; v < 12; v++) { const y = 252 + n * 12 + v; if (y < H) blocos.px(x, y, tom(PEDRA, clamp((v < 3 ? 0.86 : 0.6 - 0.03 * v) - 0.02 * n + 0.06 * noise2(x / 5, y, 4923) - ((x + n * 11) % 23 === 0 ? 0.2 : 0), 0, 0.999))); }
neveSobre(blocos, 336, W, 252, { semente: 4924, grosso: 7, sobe: 1.2 }); pingentes(blocos, 338, 394, 261, 12, { semente: 4925, denso: 0.3 });
soltas("4-9/1").forEach((p, i) => (p.gelo ? placa(blocos, fundo, p, { semente: 4930 + i }) : nevada(blocos, fundo, p, { pedra: PEDRA, semente: 4930 + i, ponta: 34 }))); // a ponta dos pinheirinhos em cima das pedras fica no fundo
for (const p of soltas("4-9/1").filter((q) => !q.gelo)) { const x = p.x0 + 9, lado = p.x0 > 200 ? 1 : -1; pintaGalhos(fundo, galhada(x, p.y + 2, -Math.PI / 2 + 0.3 * lado, 20, 2.6, { semente: p.x0 + 3, nivel: 3, abre: 0.7 }), cascaDe(PRETO, { semente: p.x0, base: 0.4 })); for (const [u, v, r] of [[-6, -24, 9], [8, -30, 10], [2, -36, 8]]) moita((X, Y, k) => fundo.px(X, Y, tom(k > 0.8 ? NEVE : TELHA, clamp(0.2 + 0.7 * k, 0, 0.999))), x + u * lado, p.y + v, r, r * 0.5, { n: 7, semente: p.x0 + r, tufo: [3, 5] }); }
for (const t of [fundo, blocos]) for (const [x, y, r] of LUZES) iluminar(t, x, y, r * 1.4, hex("#ffc46a"), 0.36, { base: 0.08 });
/** Um tsuru de asas abertas, em quatro quadros. */
const tsuru = folhaDeQuadros(4, 4, [0, 0, 34, 24], (i) => { const t = new Tela(34, 24), a = [-7, -2, 5, -1][i]; for (let u = 0; u < 13; u++) for (let v = 0; v < 2; v++) t.px(10 + u, 12 + v + (u > 10 ? -1 : 0), v ? NEVE[3] : NEVE[6]); for (let u = 0; u < 7; u++) t.px(23 + u, 11 - u * 0.2, NEVE[6]); t.px(30, 9, VERMELHO[2]); for (let u = 0; u < 3; u++) t.px(31 + u, 10, PRETO[2]); for (let u = 0; u < 9; u++) t.px(1 + u, 14, PRETO[1]); for (const f of [0, 1]) for (let k = 0; k < 12; k++) for (let w = 0; w < 5 - k * 0.3; w++) t.px(13 + w + f * 3 - k * 0.3, 12 + (a * k) / 7 - f, k > 8 ? PRETO[1] : tom(NEVE, 0.95 - 0.3 * f)); return t; });
const LINHA = bandeirolas(300, 34, 1);
salvarCena("4-9/1", "Mosteiro do Vento Frio", { ceu, bandeiras: LINHA, fundo, blocos, tsuru, vento: nevasca(4941, { n: 60, lado: -1, forca: 0.36, comp: [10, 30] }) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "tsuru", quadros: 4, porSegundo: 5, em: [[470, 60, 0], [496, 74, 0.6], [508, 52, 1.1]], voo: { x: -560, y: -30, dura: 24, pausa: 6, balanco: 4 } }, { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "bandeiras", quadros: 8, colunas: 2, porSegundo: 10, em: [[70, 118, 0]] }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffc46a", forca: 0.4, treme: 0.14, em: LUZES },
  ],
  frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 8, em: [[0, 0, 0]] }, { tipo: "particulas", n: 46, semente: 491, area: [-20, -10, 520, 380], vx: -26, vy: 14, balanco: [12, 5], tamanho: [1, 2], cores: ["ffffff", "f2faff", "ffb8c8", "ff9ab4"] }],
});

// ============================================================ o segundo andar: o templo
{
  const antes = LUZES.length, f = new Tela(W, H), b = new Tela(W, H), alto = ceuEmFaixas(new Tela(W, H), CEU, { y1: 330, curva: 1.1, semente: 4951, ruido: 0.04 }); nanquim(alto, 250, 110, 4952, 60, 0.5); nanquim(alto, 310, 60, 4953, 44, 0.76); marDeNuvens(alto, CEU.slice(2), [[290, 26, 0.6], [330, 34, 0.8]], 4954); for (const [cx, y, l, a, s] of [[70, 60, 150, 14, 1], [150, 130, 120, 12, 2]]) nuvem((X, Y, k, q) => { const g = degrau(0.7 * clamp(q / 0.5), 6, X, Y); if (g > 0) alto.px(X, Y, mix(alto.ler(X, Y), tom(CEU, clamp(0.6 + 0.4 * k, 0, 0.999)), g)); }, cx, y, l, a, { n: 9, semente: 4955 + s });
  const PISO = 180, X0 = 240, X1 = 474, meio = (X0 + X1) / 2;
  // a casa: colunas vermelhas, portas de papel acesas e a varanda
  for (let y = 84; y < PISO; y++) for (let x = X0; x < X1; x++) { const u = (x - X0) % 39, coluna = u < 7, trilho = y < 92 || (y > 168 && y < 172), papel = !coluna && u > 8 && u < 37 && y > 96 && y < 168, ripa = (u - 9) % 7 === 0 || (y - 96) % 12 === 0; f.px(x, y, coluna ? tom(VERMELHO, clamp(0.68 - 0.07 * u, 0, 0.999)) : trilho ? VERMELHO[2] : papel ? (ripa ? PRETO[1] : mix(hex("#ffe6b0"), hex("#e8923c"), degrau(clamp((y - 100) / 90 + 0.2 * noise2(x / 9, y / 9, 4961)), 6, x, y))) : PRETO[1]); }
  for (const x of [288, 366, 444]) LUZES.push([x - 6, 132, 60]);
  // dois telhados de beiral curvo, com neve e ouro na cumeeira
  const beiral = (y, m, a, k) => { for (let v = 0; v < a; v++) { const q = v / a, w = m * (0.5 + 0.5 * q ** 1.5); for (let u = -w; u <= w; u++) { const sobe = a * 0.42 * (Math.abs(u) / m) ** 4 * q, X = meio + u, Y = y + v - sobe, neve = noise2(X / 13, Y / 5, 4962 + k) > -0.1 + 0.8 * q; f.px(X, Y, neve ? tom(NEVE, clamp(0.9 - 0.3 * q, 0, 0.999)) : tom(TELHA, clamp(0.66 - 0.36 * q + (Math.abs(Math.round(u)) % 7 < 2 ? 0.18 : 0), 0, 0.999))); if (v > a - 4) f.px(X, Y, v > a - 2 ? PRETO[0] : OURO[2]); } } for (let u = -m * 0.5; u <= m * 0.5; u++) for (let v = 0; v < 5; v++) f.px(meio + u, y - 3 + v, v < 2 ? NEVE[5] : OURO[3 - Math.min(2, v - 2)]); };
  for (let y = 40; y < 62; y++) for (let x = meio - 62; x < meio + 62; x++) { const u = Math.floor(x - meio + 62) % 21; f.px(x, y, u < 4 ? tom(VERMELHO, 0.66 - 0.08 * u) : y > 44 && y < 58 && (u - 4) % 5 ? hex("#ffcf80") : PRETO[1]); } beiral(54, 140, 40, 1); beiral(14, 94, 30, 2); for (let v = 0; v < 13; v++) for (let u = -3 + v * 0.1; u <= 3 - v * 0.1; u++) f.px(meio + u, 2 + v, tom(OURO, 0.9 - 0.12 * Math.abs(u)));
  for (const x of [252, 306, 408, 462]) LUZES.push(lampiao(f, x, 92, { ferro: PRETO, raio: 30 }));
  // o sino grande, numa trave à esquerda da casa
  for (const x of [178, 226]) for (let y = 104; y < PISO; y++) for (let u = 0; u < 5; u++) f.px(x + u, y, tom(VERMELHO, 0.72 - 0.12 * u)); for (let x = 168; x < 242; x++) for (let v = 0; v < 6; v++) f.px(x, 100 + v - 3 * (Math.abs(x - 205) / 37) ** 3, v < 2 ? NEVE[5] : tom(PRETO, 0.8 - 0.14 * v)); sino(f, 205, 108, 15, 40, rampa("#12262a", "#254a48", "#3e7468", "#68a088", "#a4d0ac"), 0);
  const arena = { ...pisos("4-9/2").find((p) => p.x1 - p.x0 > 200), base: 216 }; prancha(b, f, arena, { madeira: VERMELHO, semente: 4964 }); for (let x = arena.x0; x < arena.x1; x++) for (let v = 0; v < 10; v++) b.px(x, arena.y + v, tom(PEDRA, clamp((v < 3 ? 0.9 : 0.66) - 0.03 * v - ((x - arena.x0) % 34 === 0 ? 0.24 : 0), 0, 0.999))); neveSobre(b, arena.x0, arena.x1, arena.y, { semente: 4965, grosso: 4, sobe: 0.8 });
  rochas(f, [160, 214, W, H], (x, y) => y > 210 && y < 250 + 86 * smooth(170, 460, x) + 16 * noise(x / 16, 4966), { semente: 4967, pedra: PEDRA, tam: [30, 24], base: 0.34, luz: (x, y) => -0.24 * smooth(214, 330, y) }); // a serra que segura o templo
  soltas("4-9/2").forEach((p, i) => (p.gelo ? placa(b, f, p, { semente: 4970 + i }) : nevada(b, f, p, { pedra: PEDRA, semente: 4970 + i, ponta: 26 })));
  const NOVAS = LUZES.slice(antes); for (const t of [f, b]) for (const [x, y, r] of NOVAS) iluminar(t, x, y, r * 1.4, hex("#ffb860"), 0.34, { base: 0.08 });
  salvarCena("4-9/2", "Mosteiro do Vento Frio", { ceu: alto, fundo: f, bandeiras: bandeirolas(250, 30, 2), blocos: b }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "luzes", cor: "ffb860", forca: 0.4, treme: 0.1, em: NOVAS }, { tipo: "quadros", arquivo: "bandeiras", quadros: 8, colunas: 2, porSegundo: 9, em: [[-6, 40, 0]] }, { tipo: "imagem", arquivo: "blocos" }],
    frente: [{ tipo: "particulas", n: 56, semente: 492, area: [-20, -10, 520, 380], vx: -14, vy: 14, balanco: [12, 5], tamanho: [1, 2], cores: ["ffffff", "f2faff", "ffb8c8", "ff9ab4"] }],
  });
}
