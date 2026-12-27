// Pinta o cenário da fase 4-4: um pinheiral debaixo de neve, com uma cabana de toras e uma coruja que não dorme.
//   node arte/fase4-4.mjs            grava as camadas em src/main/resources/cenario/4-4
//   node arte/fase4-4.mjs previa.png grava também uma prévia

import {
  clamp, desenho, folhaDeQuadros, H, hex, iluminar, lamina, mix, noise, noise2, pinheiro, rampa, rand, salvarCena, smooth, Tela, tom, W,
} from "./pincel.mjs";
import { chama } from "./encanto.mjs";
import { cascaDe, galhada, pintaGalhos, tora } from "./mata.mjs";
import { ceuEmFaixas, cordilheira, disco, estrelado, recorte } from "./pecas.mjs";
import { fumaca, janela, nevada, nevando, NEVE, neveSobre, pingentes, placa, soltas } from "./gelo.mjs";

const NOITE = rampa("#080c22", "#101836", "#1b264e", "#293868", "#3c5084", "#5870a2", "#80a0c4", "#b4d0e2");
const PINHO = rampa("#050e1a", "#0a1c2a", "#12303c", "#1c4a4e", "#2c6a62", "#48907c", "#74b89a"), CASCA = rampa("#0e0a14", "#201722", "#382832", "#543e42", "#765a54", "#9c7c6c", "#c4a48c");
const PEDRA = rampa("#0e1428", "#1a2340", "#2a375c", "#40517c", "#5e719c", "#8496ba", "#b2c2da");
const LUZES = [];

/** Uma árvore com neve nas saias; longe mistura com o céu. */
const arvore = (t, x, y, alto, larg, s, longe = 0, neve = 0.42) => pinheiro((X, Y, k, n) => { const c = n ? tom(NEVE, clamp(k - 0.06, 0, 0.999)) : tom(PINHO, clamp(k, 0, 0.999)); t.px(X, Y, longe ? mix(c, NOITE[3], longe) : c); }, x, y, alto, larg, s, { lado: 1, neve });

// ------------------------------------------------------------ 1. o céu, a lua e as fileiras de pinheiros que somem na névoa
const ceu = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 330, semente: 4301, clarao: [330, 96, 120, 0.24] }); estrelado(ceu, 90, ["#ffffff", "#d4e2ff"], { semente: 4302, y1: 200 }); disco(ceu, 330, 92, 34, rampa("#a4bcdc", "#cfdff0", "#eef6fc", "#ffffff"), { semente: 4303, halo: 3, forca: 0.44, manchas: 0.2 });
cordilheira(ceu, recorte(230, 40, 4304, 80), NOITE.slice(2), { semente: 4305, y1: H, neve: [NEVE, 16], nevoa: 0.7, fundo: 60 });
for (const [n, base, alto, larg, longe, s] of [[24, 300, 70, 26, 0.74, 1], [17, 324, 104, 36, 0.52, 2]]) for (let i = 0; i < n; i++) arvore(ceu, ((i + 0.2 + 0.7 * rand(i, 4306 + s)) / n) * W, base + 6 * rand(i, 4307 + s), alto * (0.7 + 0.5 * rand(i, 4308 + s)), larg, 4310 + s * 50 + i, longe, 0.36);

// ------------------------------------------------------------ 2. atrás: a neve no chão, os pinheiros de perto e a fogueira
const fundo = new Tela(W, H), blocos = new Tela(W, H), chao = (x) => 336 + 5 * noise(x / 40, 4321) - 10 * smooth(330, 480, x);
for (let x = 0; x < W; x++) for (let y = Math.round(chao(x)); y < H; y++) fundo.px(x, y, tom(NEVE, clamp(0.7 - 0.02 * (y - chao(x)) + 0.1 * noise2(x / 24, y / 5, 4322), 0, 0.999)));
for (const [x, a, l, s] of [[150, 190, 70, 1], [300, 150, 60, 2], [352, 230, 84, 3], [448, 270, 96, 4], [208, 120, 46, 5]]) arvore(fundo, x, chao(x) + 4, a, l, 4330 + s, 0.16);
for (let i = 0; i < 13; i++) { const x = 118 + i * 14, y = 348 + 3 * Math.sin(i * 1.7); for (const u of [0, 1, 2]) fundo.px(x + u, y + (i % 2) * 3, NEVE[1]); } // pegadas
{ const x = 262, y = 340; for (const [u, g] of [[-9, 0.4], [0, -0.1], [8, -0.5]]) for (let k = -7; k < 8; k++) for (let v = 0; v < 3; v++) fundo.px(x + u * 0.3 + k, y + g * k * 0.7 + v, tom(CASCA, 0.7 - 0.2 * v)); LUZES.push([x, y - 7, 60]); }

// ------------------------------------------------------------ 3. o que é sólido: a cabana de toras e as plataformas
for (let y = 264; y < H; y++) for (let x = 0; x < 108; x++) { const i = Math.floor((y - 264) / 12), q = (y - 264) % 12, quina = x > 94, u = Math.abs(q - 5.5) / 6; blocos.px(x, y, quina ? tom(CASCA, clamp(Math.hypot(x - 101, q - 5.5) < 6 ? 0.86 - 0.1 * (Math.hypot(x - 101, q - 5.5) % 2.4) : 0.1, 0, 0.999)) : tom(CASCA, clamp(0.66 - 0.5 * u ** 2 - 0.06 * (q > 6) + 0.1 * noise2(x / 14, y / 1.6, 4341 + i) - (q === 11 ? 0.2 : 0), 0, 0.999))); }
LUZES.push(janela(blocos, 34, 304, 11, 11, { moldura: CASCA, semente: 4342 })); LUZES.push(janela(blocos, 74, 304, 8, 11, { moldura: CASCA, semente: 4343 })); neveSobre(blocos, 0, 108, 264, { semente: 4344, grosso: 11, sobe: 1.6 }); pingentes(blocos, 2, 106, 273, 13, { semente: 4345, denso: 0.4 });
for (let y = 226; y < 264; y++) for (let x = 14; x < 32; x++) fundo.px(x, y, tom(PEDRA, clamp(0.56 - 0.02 * (x - 14) + ((y % 7 === 0 || (x + 5 * (Math.floor(y / 7) % 2)) % 9 === 0) ? -0.2 : 0), 0, 0.999))); neveSobre(fundo, 12, 34, 226, { semente: 4346, grosso: 4, sobe: 2 }); // a chaminé
/** Uma plataforma do bosque: galho grosso de pinheiro coberto de neve, ou pedra. */
const poleiro = (b, f, p, s, i) => { if (p.gelo) return placa(b, f, p, { semente: s }); if (i % 3 === 0) return nevada(b, f, p, { pedra: PEDRA, semente: s, ponta: 28 }); tora(b, [p.x0, p.y, p.x1, p.base], CASCA, CASCA.slice(2), { semente: s, lado: 1, pontas: [true, true] }); neveSobre(b, p.x0, p.x1, p.y, { semente: s + 1, grosso: 6, sobe: 1 }); for (const x of [p.x0 + 6, (p.x0 + p.x1) / 2, p.x1 - 7]) for (let k = 0; k < 6; k++) lamina((X, Y, t) => f.px(X, Y, tom(PINHO, clamp(0.2 + 0.6 * t, 0, 0.999))), x, p.base - 2, 0.7 + 0.35 * k, 13, 2.2, 0.1, 0.4); pingentes(f, p.x0 + 3, p.x1 - 3, p.base, 9, { semente: s + 2, denso: 0.3 }); };
soltas("4-4/1").forEach((p, i) => poleiro(blocos, fundo, p, 4350 + i, i));
for (const t of [fundo, blocos, ceu]) for (const [x, y, r] of LUZES) iluminar(t, x, y, r * 1.6, hex("#ffa850"), 0.46, { base: 0.1 });
salvarCena("4-4/1", "Pinheiral Calado", { ceu, fundo, blocos, fumaca: fumaca("#c8d8ea", 4361, { larg: 44, alto: 90 }), chama: chama(["#ff7a2a", "#ffc24a", "#fff2b0"]) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "fumaca", quadros: 6, porSegundo: 5, em: [[1, 138, 0]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "chama", quadros: 4, porSegundo: 8, em: [[258, 332, 0], [262, 330, 0.3], [265, 333, 0.6]] },
    { tipo: "luzes", cor: "ffa850", forca: 0.5, treme: 0.2, em: LUZES }, { tipo: "imagem", arquivo: "blocos" },
  ],
  frente: [nevando(70, 431, { vx: -4, vy: 15 })],
});

// ============================================================ o segundo andar: a copa dos pinheiros
{
  const f = new Tela(W, H), b = new Tela(W, H), alto = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 420, curva: 1.1, semente: 4371, clarao: [214, 150, 150, 0.3] }); estrelado(alto, 150, ["#ffffff", "#d4e2ff"], { semente: 4372, y1: 260, grandes: 0.1 }); disco(alto, 214, 148, 62, rampa("#a4bcdc", "#cfdff0", "#eef6fc", "#ffffff"), { semente: 4373, halo: 2.3, forca: 0.44, manchas: 0.26 });
  for (const [n, base, a, l, longe, s] of [[20, 380, 130, 34, 0.66, 1], [12, 400, 210, 52, 0.4, 2]]) for (let i = 0; i < n; i++) arvore(alto, ((i + 0.2 + 0.7 * rand(i, 4374 + s)) / n) * W, base, a * (0.6 + 0.6 * rand(i, 4375 + s)), l, 4380 + s * 40 + i, longe);
  for (const [x, a, l, s] of [[40, 330, 110, 1], [440, 370, 120, 2], [330, 200, 74, 3], [130, 170, 66, 4]]) arvore(f, x, 410, a, l, 4390 + s, 0.1);
  // a coruja pousa num galho seco, na frente da lua
  pintaGalhos(f, galhada(486, 214, Math.PI + 0.16, 150, 8, { semente: 4396, nivel: 4, abre: 0.6 }), cascaDe(CASCA, { semente: 4396, lado: -1, base: 0.3 }));
  soltas("4-4/2").forEach((p, i) => poleiro(b, f, p, 4400 + i, i + 1)); for (const t of [f, b]) iluminar(t, 214, 148, 240, hex("#d4e8ff"), 0.3, { base: 0.08 });
  const PENA = { a: CASCA[2], b: CASCA[4], c: CASCA[5], w: hex("#f2ead8"), k: hex("#120c14"), y: hex("#ffc84a"), o: hex("#f08a30") }, coruja = folhaDeQuadros(8, 8, [0, 0, 22, 26], (i) => { const t = new Tela(22, 26), fecha = i === 5, vira = i === 2 || i === 3; desenho(t, [".b........b.", ".bb......bb.", ".bbbbbbbbbb.", "bbwwwbbwwwbb", "bbwwwbbwwwbb", "bbwwwoowwwbb", ".bbbboobbbb.", ".abcbbbbcba.", "aabbcbbcbbaa", "aabcbbbbcbaa", "aabbcbbcbbaa", ".aabbbbbbaa.", ".aabbccbbaa.", "..aabbbbaa..", "...yy..yy..."], PENA, 5, 8); for (const x of [8, 13]) if (!fecha) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) t.px(x + u + (vira ? 1 : 0), 12 + v, PENA.k); else for (let u = -1; u < 2; u++) t.px(x + u, 12, PENA.a); return t; });
  salvarCena("4-4/2", "Pinheiral Calado", { ceu: alto, fundo: f, blocos: b, coruja }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "coruja", quadros: 8, porSegundo: 2, em: [[424, 181, 0]] }, { tipo: "imagem", arquivo: "blocos" }],
    frente: [nevando(70, 432, { vx: -6, vy: 14 })],
  });
}
