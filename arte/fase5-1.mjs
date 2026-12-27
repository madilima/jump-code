// Pinta o cenário da fase 5-1: uma rua de neon debaixo de chuva, com carros que voam, macarrão quente e um gato no letreiro.
//   node arte/fase5-1.mjs            grava as camadas em src/main/resources/cenario/5-1
//   node arte/fase5-1.mjs previa.png grava também uma prévia

import { cabo, clamp, degrau, folhaDeQuadros, H, hex, mix, noise2, nuvem, rampa, rand, salvarCena, smooth, Tela, tom, W } from "./pincel.mjs";
import { respingo } from "./encanto.mjs";
import { arcoDoPortal, riscaRunas } from "./mata.mjs";
import { ceuEmFaixas, disco } from "./pecas.mjs";
import { fumaca, soltas } from "./gelo.mjs";
import { AMBAR, carro, chapa, chuva, CIANO, CORES, horizonte, letreiro, LIMA, luminoso, MAGENTA, METAL, molhado, predio, tubo } from "./neon.mjs";

const CEU = rampa("#080618", "#120a2c", "#221042", "#3a1656", "#621f68", "#9c2f70", "#dc5470", "#ff9c78"), PAREDE = rampa("#0a0716", "#150e28", "#241a40", "#372a5a", "#4e4078", "#6c5c9a", "#9888c4");
const RUA = rampa("#07060f", "#0e0d1c", "#191830", "#282848", "#3c3e66", "#5a5e8c");

// ------------------------------------------------------------ 1. a cidade que some na chuva
const ceu = ceuEmFaixas(new Tela(W, H), CEU, { y1: 330, semente: 50101, ruido: 0.08, clarao: [250, 310, 230, 0.34] });
for (const [cx, y, l, a, s] of [[90, 40, 260, 34, 1], [360, 66, 300, 38, 2], [210, 104, 240, 26, 3]]) nuvem((X, Y, k, q) => { const g = degrau(0.6 * clamp(q / 0.6), 6, X, Y); if (g > 0) ceu.px(X, Y, mix(ceu.ler(X, Y), tom(CEU, clamp(0.12 + 0.44 * k, 0, 0.999)), g)); }, cx, y, l, a, { n: 12, semente: 50102 + s });
horizonte(ceu, 326, { semente: 50111, alto: [70, 230], larg: [15, 32], some: [CEU[5], 0.66], acesas: 0.2 }); horizonte(ceu, 326, { semente: 50112, alto: [60, 170], larg: [24, 46], some: [CEU[4], 0.36], acesas: 0.26, janela: [3, 3], passo: [6, 8] });

// ------------------------------------------------------------ 2. atrás: os prédios de perto, a barraca de macarrão e os letreiros
const fundo = new Tela(W, H), blocos = new Tela(W, H), L = luminoso(), PISO = 324, placa = (x, y, l, a, cor, s, o) => L.poe(cor, letreiro(fundo, x, y, l, a, cor, s, o));
predio(fundo, [98, 118, 176, PISO], { r: PAREDE, semente: 50121, claro: 0.36, janela: [7, 9], passo: [13, 18], acesas: 0.24 }); predio(fundo, [214, 74, 312, PISO], { r: PAREDE, semente: 50122, claro: 0.3, janela: [8, 9], passo: [15, 18], acesas: 0.28 });
for (const [x0, x1, y] of [[94, 180, 114], [210, 316, 70]]) for (let x = x0; x < x1; x++) for (let v = 0; v < 6; v++) fundo.px(x, y + v, tom(PAREDE, 0.94 - 0.13 * v)); // beirais
{ const x = 122, y = 114; for (let v = 0; v < 22; v++) for (let u = -13; u < 13; u++) fundo.px(x + u, y - 28 + v, tom(PAREDE, clamp(0.72 - 0.024 * (u + 13) - (v % 7 === 0 ? 0.2 : 0), 0, 0.999))); for (let v = 0; v < 8; v++) for (let u = -13 + v * 1.6; u < 13 - v * 1.6; u++) fundo.px(x + u, y - 29 - v, tom(PAREDE, 0.6 - 0.02 * u)); for (const u of [-11, 9]) for (let v = 0; v < 7; v++) for (let w = 0; w < 2; w++) fundo.px(x + u + w, y - 6 + v, PAREDE[1]); } // a caixa d'água
for (const [x0, l, cor] of [[222, 82, AMBAR]]) { // a barraca: toldo listrado, balcão, lanternas e fumaça
  for (let y = 272; y < PISO; y++) for (let x = x0; x < x0 + l; x++) fundo.px(x, y, y > 302 ? tom(PAREDE, clamp(0.72 - 0.012 * (y - 302) - ((x - x0) % 9 === 0 ? 0.24 : 0), 0, 0.999)) : mix(hex("#2c0f14"), hex("#ffc060"), degrau(clamp(0.9 - Math.abs(x - x0 - l / 2) / 52 - Math.abs(y - 286) / 50), 7, x, y)));
  for (let x = x0 - 5; x < x0 + l + 5; x++) for (let v = 0; v < 15; v++) fundo.px(x + v * 0.2, 260 + v + (v > 12 ? Math.sin(x) : 0), tom(Math.floor((x - x0 + 5) / 9) % 2 ? MAGENTA : AMBAR, clamp((Math.floor((x - x0 + 5) / 9) % 2 ? 0.5 : 0.8) - 0.026 * v, 0, 0.999)));
  for (const x of [x0 + 8, x0 + 28, x0 + 48, x0 + 68]) for (let v = -5; v <= 5; v++) for (let u = -4; u <= 4; u++) if (Math.hypot(u / 4.4, v / 5.4) < 1) fundo.px(x + u, 281 + v, Math.abs(v) > 4 ? RUA[1] : tom(rampa("#7a1420", "#c82c30", "#ff5c44", "#ffa070"), clamp(0.8 - 0.08 * u - (v % 3 === 0 ? 0.24 : 0), 0, 0.999)));
  for (const x of [x0 + 22, x0 + 58]) { for (let v = 0; v < 13; v++) { const m = v < 6 ? 3 : 5; for (let u = -m; u <= m; u++) fundo.px(x + u, 291 + v, v < 5 ? mix(hex("#c08a68"), hex("#2a1020"), 0.3 + 0.1 * Math.abs(u)) : tom(RUA, 0.6 - 0.05 * u)); } } L.poe(cor, [x0 + l / 2, 286, 60]); placa(x0 + 6, 240, 70, 18, AMBAR, 50131);
}
{ const x = 188; for (let y = 226; y < PISO; y++) for (let u = 0; u < 3; u++) fundo.px(x + u, y, tom(METAL, 0.66 - 0.16 * u)); for (let u = -10; u < 3; u++) for (let v = 0; v < 3; v++) fundo.px(x + u, 224 + v, tom(METAL, 0.8 - 0.2 * v)); for (let u = 0; u < 8; u++) for (let v = 0; v < 2; v++) fundo.px(x - 10 + u, 227 + v, CIANO[6]); L.poe(CIANO, [x - 6, 228, 46]); } // um poste
{ const x = 104, y = PISO - 40; for (let v = 0; v < 40; v++) for (let u = 0; u < 24; u++) fundo.px(x + u, y + v, u < 1 || v < 1 ? CIANO[5] : u > 3 && u < 17 && v > 3 && v < 28 ? (v % 8 < 5 && u % 5 < 3 ? tom(CORES[(Math.floor(v / 8) + Math.floor(u / 5)) % 4], 0.72) : mix(CIANO[4], RUA[1], 0.62)) : tom(CIANO, clamp(0.4 - 0.01 * u, 0, 0.999))); L.poe(CIANO, [x + 11, y + 16, 38]); } // a máquina de latinhas
placa(150, 144, 22, 76, MAGENTA, 50132, { emPe: true }); placa(222, 92, 76, 22, CIANO, 50133, { e: 2 }); placa(306, 168, 24, 100, MAGENTA, 50134, { emPe: true, e: 2 }); placa(196, 128, 20, 58, LIMA, 50135, { emPe: true });
const runas = arcoDoPortal(fundo, 54, PISO, { pedra: METAL, fria: PAREDE, semente: 50141, luz: 1, escuro: ["#06101e", "#0d4a5e"] }), brilho = new Tela(W, H); riscaRunas(runas, (x, y) => brilho.px(x, y, CIANO[5])); for (const [x0, y0, x1, y1] of [[0, 150, 98, 128], [176, 190, 214, 176], [0, 176, 98, 152]]) cabo(fundo, x0, y0, x1, y1, RUA[1], 12);

// ------------------------------------------------------------ 3. o que é sólido: a rua molhada, o prédio da direita e as chapas
for (let y = PISO; y < H; y++) for (let x = 0; x < 336; x++) { const v = y - PISO; blocos.px(x, y, tom(RUA, clamp(v < 2 ? 0.95 : v < 4 ? 0.7 : 0.34 + 0.12 * noise2(x / 12, y / 2, 50151) - 0.004 * v + (v === 17 && x % 26 < 14 ? 0.5 : 0), 0, 0.999))); }
molhado(blocos, [0, PISO + 3, 336, H], () => true, [[262, AMBAR, 30, 0.9], [160, MAGENTA, 12, 0.8], [116, CIANO, 14, 0.8], [206, LIMA, 9, 0.6], [318, MAGENTA, 13, 0.9], [54, CIANO, 24, 0.5], [184, CIANO, 8, 0.7]], 50152);
predio(blocos, [336, 144, W, H], { r: PAREDE, semente: 50153, claro: 0.46, janela: [10, 12], passo: [18, 22], acesas: 0.46, luz: (x) => 0.1 * smooth(350, 336, x) }); for (let x = 336; x < W; x++) for (let v = 0; v < 9; v++) blocos.px(x, 144 + v, v < 3 ? CIANO[[6, 5, 3][v]] : tom(PAREDE, 0.9 - 0.1 * v)); L.poe(CIANO, [408, 146, 90]);
soltas("5-1/1").forEach((p, i) => { const cor = [MAGENTA, AMBAR, CIANO, LIMA][i % 4]; L.poe(cor, chapa(blocos, fundo, p, { cor, semente: 50160 + i })); }); L.banha(fundo, blocos);
salvarCena("5-1/1", "Rua da Chuva Elétrica", { ceu, fundo, blocos, brilho, carro: carro(MAGENTA), taxi: carro(AMBAR), vapor: fumaca("#c8b4e0", 50171, { larg: 40, alto: 60 }), chuva: chuva(50172), pingo: respingo(336, 10, ["#a8c8f0", "#6c8cc8"], 50173) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "carro", quadros: 2, porSegundo: 9, em: [[490, 86, 0]], voo: { x: -540, y: 14, dura: 15, pausa: 4, balanco: 1 } }, { tipo: "quadros", arquivo: "taxi", quadros: 2, porSegundo: 9, em: [[500, 136, 0]], voo: { x: -560, y: -10, dura: 11, pausa: 7, balanco: 1 } },
    { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "brilho", soma: true, pulso: [0.4, 1, 3] }, { tipo: "quadros", arquivo: "vapor", quadros: 6, porSegundo: 6, em: [[244, 222, 0]] }, { tipo: "imagem", arquivo: "blocos" }, ...L.camadas(),
  ],
  frente: [{ tipo: "quadros", arquivo: "pingo", quadros: 6, porSegundo: 12, em: [[0, PISO - 9, 0]] }, { tipo: "quadros", arquivo: "chuva", quadros: 4, colunas: 2, porSegundo: 14, em: [[0, 0, 0]] }],
});

// ============================================================ o segundo andar: entre as fachadas, com o monotrilho
{
  const f = new Tela(W, H), b = new Tela(W, H), M = luminoso(), alto = ceuEmFaixas(new Tela(W, H), CEU, { y1: 420, curva: 1.1, semente: 50181, ruido: 0.08, clarao: [260, 360, 230, 0.3] }), sinal = (x, y, l, a, cor, s, o) => M.poe(cor, letreiro(f, x, y, l, a, cor, s, o));
  disco(alto, 196, 74, 30, rampa("#a85a90", "#e890a8", "#ffc8b8", "#fff0e0"), { semente: 50182, halo: 3, forca: 0.34, manchas: 0.2 }); for (const [cx, y, l, a, s] of [[180, 92, 220, 22, 1], [400, 40, 260, 34, 2], [120, 30, 200, 22, 3]]) nuvem((X, Y, k, q) => { const g = degrau(0.62 * clamp(q / 0.6), 6, X, Y); if (g > 0) alto.px(X, Y, mix(alto.ler(X, Y), tom(CEU, clamp(0.1 + 0.46 * k, 0, 0.999)), g)); }, cx, y, l, a, { n: 12, semente: 50183 + s });
  horizonte(alto, H, { semente: 50191, alto: [90, 280], larg: [16, 34], some: [CEU[5], 0.6], acesas: 0.2 }); horizonte(alto, H, { semente: 50192, alto: [50, 190], larg: [26, 48], some: [CEU[3], 0.3], acesas: 0.28, janela: [3, 3], passo: [6, 8] });
  predio(f, [384, 40, W, H], { r: PAREDE, semente: 50193, claro: 0.32, janela: [8, 9], passo: [15, 18], acesas: 0.26 }); for (let x = 380; x < W; x++) for (let v = 0; v < 6; v++) f.px(x, 36 + v, tom(PAREDE, 0.94 - 0.13 * v));
  // o trilho do monotrilho, em pilares
  for (const x of [130, 300]) for (let y = 296; y < H; y++) for (let u = 0; u < 13; u++) f.px(x + u, y, tom(METAL, clamp(0.5 - 0.03 * u, 0, 0.999))); for (let x = 84; x < 384; x++) for (let v = 0; v < 13; v++) f.px(x, 286 + v, v < 2 ? METAL[6] : tom(METAL, clamp(0.54 - 0.03 * v - (x % 30 === 0 ? 0.2 : 0), 0, 0.999)));
  sinal(392, 60, 70, 24, MAGENTA, 50201, { e: 2 }); sinal(394, 200, 26, 104, CIANO, 50202, { emPe: true, e: 2 }); sinal(440, 240, 20, 70, AMBAR, 50203, { emPe: true });
  predio(b, [0, 96, 84, H], { r: PAREDE, semente: 50211, claro: 0.46, janela: [10, 12], passo: [18, 22], acesas: 0.46, luz: (x) => 0.12 * smooth(70, 84, x) }); for (let x = 0; x < 84; x++) for (let v = 0; v < 9; v++) b.px(x, 96 + v, v < 3 ? MAGENTA[[6, 5, 3][v]] : tom(PAREDE, 0.9 - 0.1 * v)); M.poe(MAGENTA, [42, 98, 70]); sinal(86, 132, 24, 118, LIMA, 50204, { emPe: true, e: 2 });
  soltas("5-1/2").forEach((p, i) => { const cor = [CIANO, AMBAR, LIMA, MAGENTA][i % 4]; M.poe(cor, chapa(b, f, p, { cor, semente: 50220 + i })); }); M.banha(f, b);
  /** O gato da sorte do letreiro, que acena com a pata: dois quadros de tubo de neon. */
  const gato = folhaDeQuadros(2, 2, [0, 0, 74, 82], (i) => { const t = new Tela(74, 82); tubo(t, [[16, 30], [14, 12], [24, 20], [38, 17], [50, 20], [60, 12], [58, 30], [56, 42], [38, 48], [20, 43], [16, 30]], MAGENTA); tubo(t, [[22, 46], [16, 62], [20, 76], [38, 78], [56, 76], [60, 62], [54, 47]], MAGENTA); for (const x of [28, 46]) tubo(t, [[x - 3, 30], [x, 27], [x + 3, 30]], CIANO); tubo(t, [[36, 35], [38, 37], [40, 35]], AMBAR); for (const s of [-1, 1]) for (const v of [34, 38]) tubo(t, [[38 + s * 10, 36], [38 + s * 20, v]], CIANO, 0.6); tubo(t, i ? [[58, 52], [68, 40], [66, 26], [62, 34]] : [[58, 54], [70, 50], [72, 40], [66, 44]], MAGENTA); for (let v = -6; v <= 6; v++) for (let u = -6; u <= 6; u++) if (Math.hypot(u, v) < 6.4) t.px(38 + u, 60 + v, tom(AMBAR, clamp(0.8 - 0.05 * (u + v), 0, 0.999))); return t; });
  const trem = folhaDeQuadros(1, 1, [0, 0, 150, 22], () => { const t = new Tela(150, 22); for (let y = 0; y < 20; y++) for (let x = 0; x < 150; x++) { const bico = Math.max(0, 14 - x), m = 9.6 - 0.05 * bico * bico, v = y - 10; if (Math.abs(v) > m || (x > 146 && Math.abs(v) > 7)) continue; const vidro = v > -6 && v < 0 && x > 8 && (x % 17 < 13 || x < 16), junta = x % 50 === 49; t.px(x, y, junta ? METAL[0] : vidro ? (rand(Math.floor(x / 17), 50231) < 0.8 ? AMBAR[5] : METAL[1]) : v === 3 || v === 4 ? MAGENTA[4] : tom(METAL, clamp(0.8 - 0.05 * (v + 9), 0, 0.999))); } return t; });
  salvarCena("5-1/2", "Rua da Chuva Elétrica", { ceu: alto, fundo: f, blocos: b, gato, trem, carro: carro(CIANO), chuva: chuva(50232, { n: 170 }) }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "carro", quadros: 2, porSegundo: 9, em: [[490, 150, 0]], voo: { x: -540, y: 20, dura: 13, pausa: 5, balanco: 1 } }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "trem", quadros: 1, porSegundo: 1, em: [[490, 266, 0]], voo: { x: -660, y: 0, dura: 7, pausa: 8, balanco: 0 } },
      { tipo: "quadros", arquivo: "gato", quadros: 2, porSegundo: 2, em: [[398, 100, 0]] }, { tipo: "imagem", arquivo: "blocos" }, ...M.camadas(),
    ],
    frente: [{ tipo: "quadros", arquivo: "chuva", quadros: 4, colunas: 2, porSegundo: 14, em: [[0, 0, 0]] }],
  });
}
