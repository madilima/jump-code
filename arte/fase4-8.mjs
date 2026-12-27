// Pinta o cenário da fase 4-8: a estação de um teleférico parado, com as cabines balançando no vento da nevasca.
//   node arte/fase4-8.mjs            grava as camadas em src/main/resources/cenario/4-8
//   node arte/fase4-8.mjs previa.png grava também uma prévia

import { cabo, clamp, degrau, H, hex, iluminar, mix, noise2, nuvem, rampa, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { ceuEmFaixas, cordilheira, prancha, recorte, sombraDe } from "./pecas.mjs";
import { janela, nevada, nevando, nevasca, NEVE, neveSobre, placa, soltas } from "./gelo.mjs";

const CINZA = rampa("#1c2844", "#2c3c5e", "#42557a", "#5e7496", "#8098b4", "#a8bed0", "#d0e0e8", "#f2f8fa");
const FERRO = rampa("#0e1422", "#1c2638", "#303e56", "#4a5c78", "#6c809c", "#98acc2", "#ccdae6"), TINTA = rampa("#3a0e18", "#6c1c26", "#a43034", "#d8564a", "#f49070", "#ffd0b0"), AMARELO = rampa("#3a260c", "#6e4a14", "#b07c20", "#e8b040", "#ffd878", "#fff4c8");
const MADEIRA = rampa("#140e14", "#281c22", "#443038", "#664a4c", "#8c6a62", "#b48e7c", "#dcb8a0"), PEDRA = rampa("#141a2e", "#222c48", "#364466", "#505f86", "#7080a4", "#98a6c4", "#c6d0e2");
const LUZES = [];

/** Uma torre de ferro treliçada, com as roldanas no alto. */
const torre = (t, x, y0, l, k) => { const p = (c) => mix(c, CINZA[4], k); for (let y = y0; y < H; y++) { const m = l * (0.36 + 0.64 * ((y - y0) / (H - y0))), q = ((y - y0) % 34) / 34; for (const s of [-1, 1]) for (let u = 0; u < 3; u++) t.px(x + s * m + u - 1, y, p(FERRO[4 - u])); t.px(x - m + 2 * m * q, y, p(FERRO[3])); t.px(x + m - 2 * m * q, y, p(FERRO[3])); if ((y - y0) % 34 === 0) for (let u = -m; u <= m; u++) t.px(x + u, y, p(FERRO[4])); } for (let u = -l * 0.8; u <= l * 0.8; u++) for (let v = 0; v < 5; v++) t.px(x + u, y0 - 4 + v, p(FERRO[5 - v])); for (const s of [-1, 1]) for (let a = 0; a < TAU; a += 0.2) t.px(x + s * l * 0.6 + 4 * Math.cos(a), y0 + 3 + 4 * Math.sin(a), p(FERRO[5])); neveSobre(t, Math.round(x - l * 0.8), Math.round(x + l * 0.8), y0 - 4, { semente: Math.round(x), grosso: 3, sobe: 2 }); };
/** Uma cabine de teleférico: teto com neve, janelas claras e faixa pintada. */
const cabine = (t, x0, y0, l, a, s, cor = TINTA) => { for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) { const canto = Math.min(u, l - 1 - u) + Math.min(v, a - 1 - v) < 3; if (canto && v > a / 2) continue; const vidro = v > 5 && v < a * 0.56 && u % Math.round(l / 3) > 2 && u < l - 3 && u > 2; t.px(x0 + u, y0 + v, vidro ? mix(hex("#bfe0f0"), hex("#4a7090"), clamp((v - 5) / (a * 0.5) + (((u + v) % 13) < 3 ? -0.4 : 0))) : v < 3 ? FERRO[5 - v] : tom(cor, clamp(0.66 - 0.3 * (u / l) - (v > a - 5 ? 0.3 : 0) + (Math.abs(v - a * 0.68) < 1.5 ? 0.24 : 0) + 0.04 * noise2(u / 4, v / 3, s), 0, 0.999))); } };

// ------------------------------------------------------------ 1. o céu fechado e as montanhas que somem
const ceu = ceuEmFaixas(new Tela(W, H), CINZA, { y1: 330, semente: 4801, ruido: 0.09, clarao: [150, 120, 130, 0.12] }); for (const [cx, y, l, a, s] of [[80, 60, 260, 40, 1], [340, 44, 300, 46, 2], [220, 110, 240, 30, 3], [430, 130, 160, 30, 4]]) nuvem((X, Y, k, q) => { const g = degrau(0.6 * clamp(q / 0.6), 6, X, Y); if (g > 0) ceu.px(X, Y, mix(ceu.ler(X, Y), tom(CINZA, clamp(0.16 + 0.6 * k, 0, 0.999)), g)); }, cx, y, l, a, { n: 13, semente: 4802 + s });
cordilheira(ceu, recorte(170, 66, 4806, 80), CINZA.slice(2), { semente: 4807, y1: H, neve: [NEVE.slice(2), 34], nevoa: 0.9, fundo: 110 }); cordilheira(ceu, recorte(262, 60, 4808, 60), rampa("#26344e", "#3a4c6a", "#566c8c", "#7c94ae", "#aac0d0", "#d8e6ec"), { semente: 4809, y1: H, neve: [NEVE, 30], nevoa: 0.7, fundo: 90 });

// ------------------------------------------------------------ 2. atrás: as torres, os cabos e a estação
const fundo = new Tela(W, H), blocos = new Tela(W, H); torre(ceu, 262, 176, 13, 0.5); torre(fundo, 372, 96, 19, 0.12); for (const d of [0, 9]) { cabo(fundo, 60, 196 + d, 372, 98 + d, FERRO[1], 14); cabo(fundo, 372, 98 + d, 490, 40 + d, FERRO[1], 4); }
for (let y = 196; y < 276; y++) for (let x = 0; x < 86; x++) { const viga = x > 82 || y < 200 || x % 28 < 3; if (y > 226 && x > 34 && x < 64) { fundo.px(x, y, mix(hex("#241820"), hex("#ffb45c"), degrau(0.66 * smooth(280, 236, y), 6, x, y))); continue; } fundo.px(x, y, tom(viga ? MADEIRA : MADEIRA, clamp((viga ? 0.66 : 0.44) - 0.002 * x + ((y - 196) % 9 === 0 ? -0.14 : 0) + 0.06 * noise2(x / 8, y / 2, 4811), 0, 0.999))); } LUZES.push([49, 250, 40]); for (let x = -2; x < 100; x++) for (let v = 0; v < 8; v++) fundo.px(x, 190 + v + x * 0.06, tom(TINTA, 0.66 - 0.07 * v)); neveSobre(fundo, 0, 102, 190, { semente: 4812, grosso: 8, sobe: 4 }); LUZES.push(janela(fundo, 16, 236, 7, 8, { moldura: MADEIRA, semente: 4813 }));
for (let a = 0; a < TAU; a += 0.02) for (const r of [22, 23, 24, 14]) fundo.px(74 + r * Math.cos(a), 176 + r * 0.9 * Math.sin(a), tom(FERRO, 0.66 - 0.2 * Math.cos(a))); for (let k = 0; k < 6; k++) cabo(fundo, 74, 176, 74 + 22 * Math.cos((k * TAU) / 6 + 0.3), 176 + 20 * Math.sin((k * TAU) / 6 + 0.3), FERRO[4]); // a roda grande
// a porta da cabana do alpinista, na beira da direita
for (let y = 218; y < 288; y++) for (let x = 446; x < W; x++) fundo.px(x, y, tom(MADEIRA, clamp(0.56 - 0.004 * (x - 446) + ((y - 218) % 9 === 0 ? -0.16 : 0) + 0.06 * noise2(x / 8, y / 2, 4814), 0, 0.999))); for (let y = 240; y < 288; y++) for (let x = 460; x < W; x++) fundo.px(x, y, x < 462 || y < 242 ? MADEIRA[6] : mix(hex("#160c10"), hex("#ffb45c"), degrau(0.8 * smooth(458, 484, x) * smooth(240, 276, y), 6, x, y))); neveSobre(fundo, 440, W, 216, { semente: 4815, grosso: 8, sobe: 4 }); LUZES.push([474, 270, 34]);

// ------------------------------------------------------------ 3. o que é sólido: a plataforma da estação, a soleira e as pedras
for (let y = 276; y < H; y++) for (let x = 0; x < 120; x++) { const v = y - 276; blocos.px(x, y, v < 8 ? tom(AMARELO, Math.floor((x + v) / 9) % 2 ? 0.12 : 0.7 - 0.04 * v) : tom(PEDRA, clamp(0.5 - 0.0016 * x - 0.002 * v + ((v - 8) % 14 === 0 || (x + 12 * (Math.floor((v - 8) / 14) % 2)) % 26 === 0 ? -0.18 : 0) + 0.07 * noise2(x / 5, y / 5, 4821), 0, 0.999))); } neveSobre(blocos, 0, 120, 276, { semente: 4822, grosso: 4, sobe: 1 });
const soleira = (p) => p.x1 === W && p.y === 288; soltas("4-8/1").forEach((p, i) => { if (soleira(p)) { prancha(blocos, fundo, p, { madeira: MADEIRA, semente: 4823 }); neveSobre(blocos, p.x0, p.x1, p.y, { semente: 4824, grosso: 4, sobe: 0.8 }); } else if (p.gelo) placa(blocos, fundo, p, { semente: 4830 + i }); else nevada(blocos, fundo, p, { pedra: PEDRA, semente: 4830 + i, ponta: 30 }); });
for (const t of [fundo, blocos]) for (const [x, y, r] of LUZES) iluminar(t, x, y, r * 1.5, hex("#ffb45c"), 0.42, { base: 0.1 });
const vagao = new Tela(40, 52); for (let y = 0; y < 16; y++) for (let u = 0; u < 2; u++) vagao.px(19 + u, y, FERRO[3 + u]); cabine(vagao, 2, 16, 36, 32, 4841); neveSobre(vagao, 2, 38, 17, { semente: 4842, grosso: 4, sobe: 2 });
salvarCena("4-8/1", "Pico do Teleférico", { ceu, vagao, fundo, blocos, vento: nevasca(4843, { n: 90, forca: 0.4 }) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "vagao", quadros: 1, porSegundo: 1, em: [[70, 200, 0]], voo: { x: 300, y: -96, dura: 26, pausa: 5, balanco: 2 } },
    { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffb45c", forca: 0.42, treme: 0.12, em: LUZES },
  ],
  frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 9, em: [[0, 0, 0]] }, nevando(50, 481, { vx: 26, vy: 16 })],
});

// ============================================================ o segundo andar: as cabines no meio da nevasca
{
  const f = new Tela(W, H), b = new Tela(W, H), alto = ceuEmFaixas(new Tela(W, H), CINZA, { y1: 420, curva: 0.9, semente: 4851, ruido: 0.12 }); for (const [cx, y, l, a, s] of [[60, 90, 300, 60, 1], [400, 130, 300, 60, 2], [200, 220, 340, 60, 3], [420, 290, 260, 50, 4], [60, 330, 260, 50, 5]]) nuvem((X, Y, k, q) => { const g = degrau(0.5 * clamp(q / 0.7), 6, X, Y); if (g > 0) alto.px(X, Y, mix(alto.ler(X, Y), tom(CINZA, clamp(0.2 + 0.66 * k, 0, 0.999)), g)); }, cx, y, l, a, { n: 13, semente: 4852 + s });
  torre(alto, 110, 150, 15, 0.6); torre(alto, 330, 40, 22, 0.44); for (const [x0, y0, x1, y1] of [[-10, 250, 490, 30], [-10, 340, 490, 150], [-10, 130, 490, -40]]) for (const d of [0, 7]) cabo(f, x0, y0 + d, x1, y1 + d, FERRO[1], 12);
  // cada plataforma é uma cabine pendurada no seu cabo; em cima dela é que se pisa
  soltas("4-8/2").forEach((p, i) => { const l = p.x1 - p.x0, m = (p.x0 + p.x1) / 2; for (let y = p.y - 60; y < p.y; y++) for (let u = 0; u < 3; u++) f.px(m - 1 + u + 0.02 * (p.y - y), y, FERRO[4 - u]); for (let u = -7; u < 8; u++) for (let v = 0; v < 5; v++) f.px(m + 1 + u, p.y - 63 + v, FERRO[5 - v]); cabo(f, -10, p.y - 60 + 0.4 * m, 490, p.y - 60 - 0.4 * (480 - m), FERRO[1], 5); if (p.gelo) placa(b, f, p, { semente: 4860 + i }); else { cabine(b, p.x0, p.y, l, p.base - p.y, 4860 + i, i % 2 ? AMARELO : TINTA); neveSobre(b, p.x0, p.x1, p.y, { semente: 4870 + i, grosso: 4, sobe: 0.8 }); sombraDe(f, p, 0.24); } });
  salvarCena("4-8/2", "Pico do Teleférico", { ceu: alto, fundo: f, blocos: b, vento: nevasca(4881, { n: 300, forca: 0.62, comp: [14, 40] }), longe: nevasca(4882, { n: 200, forca: 0.3, comp: [6, 16] }) }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "longe", quadros: 4, colunas: 2, porSegundo: 8, em: [[0, 0, 0]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }],
    frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 13, em: [[0, 0, 0]] }, nevando(60, 482, { vx: 60, vy: 20 })],
  });
}
