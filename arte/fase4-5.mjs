// Pinta o cenário da fase 4-5: uma vila na neve, com as janelas acesas, varais de lâmpadas e um relógio parado no frio.
//   node arte/fase4-5.mjs            grava as camadas em src/main/resources/cenario/4-5
//   node arte/fase4-5.mjs previa.png grava também uma prévia

import { cabo, clamp, degrau, H, hex, iluminar, lerp, mix, noise, noise2, pisos, rampa, rand, salvarCena, smooth, TAU, Tela, tom, W } from "./pincel.mjs";
import { gatoDeCostas } from "./encanto.mjs";
import { ceuEmFaixas, cordilheira, disco, estrelado, laje, recorte, sino, sombraDe, telhado } from "./pecas.mjs";
import { fumaca, janela, nevando, NEVE, neveSobre, pingentes, placa, soltas } from "./gelo.mjs";

const NOITE = rampa("#0a0c26", "#141a3e", "#212c5a", "#334276", "#4c5e92", "#6e84b0", "#9cb4d0", "#cfe0ec");
const PAREDE = rampa("#141020", "#281c2e", "#443040", "#664a54", "#8c6a68", "#b48e80", "#dcb89c"), VIGA = rampa("#0e0a14", "#1e1620", "#34262e", "#503c3e", "#705850"), TELHA = rampa("#1a1026", "#34203e", "#563454", "#7c4e66", "#a67078", "#d09a90");
const PEDRA = rampa("#0e1428", "#1a2340", "#2a375c", "#40517c", "#5e719c", "#8496ba", "#b2c2da");
const LUZES = [], FIOS = [];

/** Uma casa ao longe: parede, telhado de duas águas com neve e janelas acesas. */
const casa = (t, x, y, l, a, s, longe = 0) => {
  const tela = new Tela(W, H), pico = a * 0.62; for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) { const viga = u < 2 || u > l - 3 || v % 22 < 2 || Math.abs(((u + v * 0.6) % 26) - 13) < 1; tela.px(x + u, y - a + v, tom(viga ? VIGA : PAREDE, clamp((viga ? 0.5 : 0.62) - 0.24 * (u / l) + 0.06 * noise2((x + u) / 4, v / 3, s), 0, 0.999))); }
  for (let v = 0; v < pico; v++) { const m = (l / 2 + 7) * (v / pico); for (let u = -m; u <= m; u++) tela.px(x + l / 2 + u, y - a - pico + v + 3, v < 5 + 3 * noise((x + u) / 5, s) || Math.abs(Math.abs(u) - m) < 4 ? tom(NEVE, clamp(0.86 - 0.2 * (u / m), 0, 0.999)) : tom(TELHA, clamp(0.5 - 0.16 * (u / m) - (v % 5 === 0 ? 0.16 : 0), 0, 0.999))); }
  const n = Math.max(1, Math.floor(l / 24)); for (let i = 0; i < n; i++) { const L = janela(tela, Math.round(x + (l * (i + 0.5)) / n), Math.round(y - a * 0.55), 4, 5, { moldura: VIGA, semente: s + i }); if (rand(s, i) < 0.85) LUZES.push(L); }
  tela.cada((X, Y, c) => { if (c) t.px(X, Y, longe ? mix(c, NOITE[2], longe) : c); });
};
/** Um varal de lâmpadas entre dois pontos. */
const varal = (t, x0, y0, x1, y1, folga, s) => { cabo(t, x0, y0, x1, y1, VIGA[1], folga); const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 17); for (let i = 1; i < n; i++) { const u = i / n, x = Math.round(lerp(x0, x1, u)), y = Math.round(lerp(y0, y1, u) + folga * 4 * u * (1 - u)), c = ["#ffd46a", "#ff8a5c", "#8ae0ff", "#ffb4d8"][(i + s) % 4]; t.px(x, y + 1, VIGA[2]); for (const [a, b] of [[0, 2], [-1, 3], [0, 3], [1, 3], [0, 4]]) t.px(x + a, y + b, hex(a || b !== 3 ? c : "#ffffff")); FIOS.push([x, y + 3, 11]); } };

// ------------------------------------------------------------ 1. o céu e as casas que descem a encosta
const ceu = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 320, semente: 4501, clarao: [240, 300, 200, 0.2] }); estrelado(ceu, 110, ["#ffffff", "#ffe8c8"], { semente: 4502, y1: 190 }); cordilheira(ceu, recorte(180, 50, 4503, 90), NOITE.slice(2), { semente: 4504, y1: H, neve: [NEVE, 24], nevoa: 0.6, fundo: 70 });
for (let x = 0; x < W; x++) for (let y = Math.round(262 + 8 * noise(x / 50, 4505)); y < H; y++) ceu.px(x, y, mix(tom(NEVE, clamp(0.46 + 0.1 * noise2(x / 30, y / 8, 4506), 0, 0.999)), NOITE[3], 0.44));
const fundo = new Tela(W, H), blocos = new Tela(W, H);
for (const [x, y, l, a, s, k] of [[150, 268, 34, 24, 1, 0.5], [204, 274, 30, 28, 2, 0.5], [256, 266, 40, 26, 3, 0.5], [316, 272, 32, 30, 4, 0.5], [86, 276, 36, 28, 5, 0.46]]) casa(ceu, x, y, l, a, 4510 + s, k);
{ const x = 222; for (let v = 0; v < 74; v++) { const m = v < 34 ? (9 * v) / 34 : 8; for (let u = -m; u <= m; u++) ceu.px(x + u, 196 + v, mix(tom(v < 34 ? TELHA : PAREDE, clamp(0.5 - 0.2 * (u / 9), 0, 0.999)), NOITE[2], 0.5)); } } // a igrejinha

// ------------------------------------------------------------ 2. atrás: a padaria à esquerda, o boneco de neve e os postes
casa(fundo, 96, 352, 70, 66, 4521); casa(fundo, 196, 356, 62, 56, 4522); casa(fundo, 276, 354, 58, 74, 4523);
for (let y = 96; y < 156; y++) for (let x = 0; x < 34; x++) { const viga = x > 31 || y < 99 || (y - 96) % 26 < 2; fundo.px(x, y, tom(viga ? VIGA : PAREDE, clamp(0.6 - 0.006 * x + 0.05 * noise2(x / 4, y / 3, 4524), 0, 0.999))); } for (let y = 100; y < 144; y++) for (let x = 0; x < 19; x++) fundo.px(x, y, x > 16 || y < 103 ? VIGA[3] : mix(hex("#1a0c10"), hex("#ffb45c"), degrau(0.86 * smooth(20, 0, x) * smooth(100, 134, y), 6, x, y))); LUZES.push([6, 128, 36]);
for (let u = 0; u < 40; u++) for (let v = 0; v < 9 - (u % 8 < 4 ? 0 : 1); v++) fundo.px(u, 92 + v + u * 0.1, u % 8 < 4 ? hex(v > 6 ? "#b8344a" : "#e85a64") : hex(v > 6 ? "#c0c8dc" : "#f6f8ff")); neveSobre(fundo, 0, 38, 90, { semente: 4525, grosso: 6, sobe: 4 });
for (let x = 0; x < W; x++) for (let y = Math.round(350 + 3 * noise(x / 26, 4526)); y < H; y++) fundo.px(x, y, tom(NEVE, 0.76 - 0.02 * (y - 350)));
{ const x = 254, y = 352; for (const [dy, r] of [[-8, 11], [-24, 8], [-36, 6]]) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (Math.hypot(u, v) < r + 0.3) fundo.px(x + u, y + dy + v, tom(NEVE, clamp(0.86 - 0.24 * (u / r) - 0.2 * (v / r), 0, 0.999))); for (const [u, v] of [[-2, -38], [2, -38], [0, -25], [0, -20], [0, -9]]) fundo.px(x + u, y + v, VIGA[0]); for (let u = 0; u < 5; u++) fundo.px(x + u, y - 36, hex("#ff8a3c")); for (let u = -8; u < 9; u++) for (let v = 0; v < 3; v++) fundo.px(x + u, y - 31 + v, hex(u % 4 ? "#c03a4c" : "#f0e0d0")); for (let v = 0; v < 8; v++) for (let u = -4; u < 5; u++) if (v > 5 ? true : Math.abs(u) < 4) fundo.px(x + (v > 5 ? u * 1.5 : u), y - 50 + v, VIGA[v > 5 ? 2 : 1]); for (const s of [-1, 1]) cabo(fundo, x + s * 7, y - 25, x + s * 18, y - 33, VIGA[3]); }

// ------------------------------------------------------------ 3. o que é sólido: a casa da direita, a soleira da padaria e as plataformas
for (let y = 240; y < H; y++) for (let x = 348; x < W; x++) { const u = x - 348, v = y - 240, viga = u < 4 || v % 56 < 5 || Math.abs((u % 66) - 33) < 2 || Math.abs((u % 66) - 33 - (v % 56) * 0.62 + 16) < 2; blocos.px(x, y, tom(viga ? VIGA : PAREDE, clamp((viga ? 0.62 : 0.6) - 0.1 * (u / 132) + 0.07 * noise2(x / 5, y / 4, 4531) - (viga && v % 56 === 4 ? 0.2 : 0), 0, 0.999))); }
for (const [x, y] of [[366, 282], [414, 282], [462, 282], [366, 336], [414, 336], [462, 336]]) LUZES.push(janela(blocos, x, y, 9, 11, { moldura: VIGA, semente: x + y })); neveSobre(blocos, 348, W, 240, { semente: 4532, grosso: 12, sobe: 1.6 }); pingentes(blocos, 350, W, 251, 12, { semente: 4533, denso: 0.35 });
const grandes = pisos("4-5/1"), soleira = grandes.find((p) => p.x0 === 0 && p.y === 144); laje(blocos, fundo, soleira, { pedra: PEDRA, semente: 4534, claro: 0.5 }); neveSobre(blocos, 0, soleira.x1, 144, { semente: 4535, grosso: 4, sobe: 0.8 });
/** Uma plataforma da vila: um telhado pequeno com neve, ou uma placa de gelo. */
const telhadinho = (b, f, p, s) => { if (p.gelo) return placa(b, f, p, { semente: s }); telhado(b, p, { telha: TELHA, semente: s, claro: 0.5 }); neveSobre(b, p.x0, p.x1, p.y, { semente: s + 1, grosso: 7, sobe: 1.2 }); sombraDe(f, p, 0.36); pingentes(f, p.x0 + 2, p.x1 - 2, p.base, 11, { semente: s + 2, denso: 0.5 }); };
soltas("4-5/1").filter((p) => p !== soleira && !(p.x0 === 0 && p.y === 144)).forEach((p, i) => telhadinho(blocos, fundo, p, 4540 + i));
varal(fundo, 36, 100, 200, 60, 20, 0); varal(fundo, 200, 60, 356, 90, 22, 2); varal(fundo, 120, 250, 352, 236, 16, 1); for (let y = 90; y < 240; y++) for (let u = 0; u < 4; u++) fundo.px(356 + u, y, tom(VIGA, 0.7 - 0.16 * u)); for (let y = 58; y < 350; y++) for (let u = 0; u < 3; u++) fundo.px(199 + u, y, tom(VIGA, 0.62 - 0.16 * u));
for (const t of [fundo, blocos, ceu]) for (const [x, y, r] of [...LUZES, ...FIOS]) iluminar(t, x, y, r * 1.5, hex("#ffb45c"), 0.4, { base: 0.08 });
salvarCena("4-5/1", "Vila do Último Lume", { ceu, fundo, blocos, fumaca: fumaca("#d8e2f0", 4551, { larg: 40, alto: 80 }) }, {
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "fumaca", quadros: 6, porSegundo: 5, em: [[110, 170, 0], [286, 156, 0.5]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffb45c", forca: 0.4, treme: 0.1, em: LUZES }, { tipo: "luzes", cor: "ffd890", forca: 0.6, treme: 0.2, em: FIOS }],
  frente: [nevando(66, 451, { vx: -4, vy: 15 })],
});

// ============================================================ o segundo andar: os telhados e a torre do relógio
{
  const nl = LUZES.length, nf = FIOS.length, f = new Tela(W, H), b = new Tela(W, H), alto = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 430, curva: 1.1, semente: 4561, clarao: [400, 80, 110, 0.2] }); estrelado(alto, 180, ["#ffffff", "#ffe8c8"], { semente: 4562, y1: 300, grandes: 0.09 }); disco(alto, 402, 78, 27, rampa("#d8c4a4", "#f0e0c4", "#fff6e4", "#ffffff"), { semente: 4563, halo: 3, forca: 0.36, manchas: 0.16 });
  cordilheira(alto, recorte(310, 40, 4564, 90), NOITE.slice(2), { semente: 4565, y1: H, neve: [NEVE, 20], nevoa: 0.6, fundo: 60 });
  casa(f, -18, 392, 96, 60, 4571); casa(f, 84, 398, 84, 80, 4572); casa(f, 270, 396, 92, 70, 4573); casa(f, 380, 390, 110, 96, 4574);
  // a torre: pedra embaixo, o mostrador e o sino por cima dela, onde se pisa
  for (let y = 132; y < H; y++) for (let x = 192; x < 264; x++) { const quina = x < 200 || x > 255, fiada = (y - 132) % 12 === 0 || (x + 9 * (Math.floor((y - 132) / 12) % 2)) % 18 === 0; b.px(x, y, tom(PEDRA, clamp((quina ? 0.74 : 0.52) - 0.2 * ((x - 192) / 72) - (fiada ? 0.16 : 0) + 0.08 * noise2(x / 5, y / 4, 4575), 0, 0.999))); }
  for (let v = -25; v <= 25; v++) for (let u = -25; u <= 25; u++) { const d = Math.hypot(u, v); if (d < 25.5) b.px(228 + u, 186 + v, d > 22 ? tom(TELHA, 0.8 - 0.012 * u) : d > 20.6 ? VIGA[0] : mix(hex("#fff2cc"), hex("#ffc870"), degrau(d / 26, 6, u + 30, v + 30))); } for (let k = 0; k < 12; k++) for (let r = 15; r < 19; r++) b.px(228 + r * Math.cos((k * TAU) / 12), 186 + r * Math.sin((k * TAU) / 12), VIGA[1]); for (const [a, c] of [[-1.9, 12], [0.4, 17]]) cabo(b, 228, 186, 228 + c * Math.cos(a), 186 + c * Math.sin(a), VIGA[0]); LUZES.push([228, 186, 60]);
  neveSobre(b, 208, 249, 162, { semente: 4576, grosso: 3, sobe: 3 }); neveSobre(b, 192, 264, 132, { semente: 4577, grosso: 7, sobe: 1.2 }); for (const y of [246, 300]) LUZES.push(janela(b, 228, y, 6, 10, { moldura: VIGA, semente: y }));
  for (const x of [198, 254]) for (let y = 62; y < 132; y++) for (let u = 0; u < 5; u++) f.px(x + u, y, tom(VIGA, 0.8 - 0.14 * u)); for (let v = 0; v < 44; v++) { const m = 4 + 40 * (v / 44) ** 1.2; for (let u = -m; u <= m; u++) f.px(228 + u, 20 + v, v < 6 + 3 * noise(u / 5, 4578) || v > 38 ? tom(NEVE, 0.86 - 0.006 * u) : tom(TELHA, clamp(0.5 - 0.006 * u - (v % 6 === 0 ? 0.16 : 0), 0, 0.999))); } sino(f, 228, 68, 15, 28, rampa("#2a1c14", "#5c3c1c", "#9c6c28", "#d8a440", "#ffdc80"), 0.06);
  const torre = (p) => p.x0 === 192 && p.y === 132; soltas("4-5/2").filter((p) => !torre(p)).forEach((p, i) => telhadinho(b, f, p, 4580 + i));
  varal(f, 0, 150, 192, 172, 22, 1); varal(f, 264, 160, 480, 130, 24, 3); varal(f, 264, 270, 480, 256, 18, 0);
  const NL = LUZES.slice(nl), NF = FIOS.slice(nf); for (const t of [f, b, alto]) for (const [x, y, r] of [...NL, ...NF]) iluminar(t, x, y, r * 1.5, hex("#ffb45c"), 0.4, { base: 0.08 });
  salvarCena("4-5/2", "Vila do Último Lume", { ceu: alto, fundo: f, blocos: b, gato: gatoDeCostas(hex("#14101c"), hex("#8c9cc8")), fumaca: fumaca("#d8e2f0", 4591, { larg: 40, alto: 80 }) }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "fumaca", quadros: 6, porSegundo: 5, em: [[30, 240, 0], [404, 200, 0.4]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "gato", quadros: 8, porSegundo: 4, em: [[108, 236, 0]] }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffb45c", forca: 0.4, treme: 0.1, em: NL }, { tipo: "luzes", cor: "ffd890", forca: 0.6, treme: 0.2, em: NF }],
    frente: [nevando(70, 452, { vx: -7, vy: 15 })],
  });
}
