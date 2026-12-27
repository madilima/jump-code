// Pinta o cenário da fase 4-1: um porto preso no gelo, com barcos parados, a aurora no céu e um farol ainda aceso.
//   node arte/fase4-1.mjs            grava as camadas em src/main/resources/cenario/4-1
//   node arte/fase4-1.mjs previa.png grava também uma prévia

import { cabo, clamp, degrau, desenho, H, hex, iluminar, mix, noise, noise2, poligono, rampa, salvarCena, smooth, Tela, tom, W } from "./pincel.mjs";
import { arcoDoPortal, riscaRunas } from "./mata.mjs";
import { ceuEmFaixas, cordilheira, disco, estrelado, feixes, marDeNuvens, prancha, recorte } from "./pecas.mjs";
import { aurora, caco, geleira, GELO, janela, lampiao, nevada, nevando, NEVE, neveSobre, pingentes, placa, soltas, tabuado } from "./gelo.mjs";

const NOITE = rampa("#040a1e", "#07122e", "#0b1d42", "#10305c", "#174676", "#21608e", "#3a83a6", "#6cb0c0");
const SERRA = rampa("#10244a", "#18345e", "#244a76", "#3a6690", "#5c8aae", "#8ab2ca");
const MADEIRA = rampa("#120c14", "#241820", "#3c2830", "#5a3d40", "#7e5a54", "#a67e6c", "#cfa98c");
const PEDRA = rampa("#0e1428", "#1a2340", "#2a375c", "#40517c", "#5e719c", "#8496ba", "#b2c2da");
const VERMELHO = rampa("#240c1a", "#4a1628", "#7c2836", "#b04446", "#dc7460", "#f6a884"), CAL = rampa("#2e3a5e", "#50628c", "#7e92b6", "#b0c2dc", "#dce8f4", "#ffffff");

const LUZES = [];
/** O corpo do farol, listrado de vermelho e branco, com o lado da luz à esquerda. */
const farol = (t, y0, y1, desce) => {
  for (let y = y0; y < y1; y++) for (let x = 396; x < W; x++) {
    const u = (x - 450) / 54, faixa = Math.floor((y + desce + 5 * u * u) / 46) % 2, lasca = noise2(x / 5, y / 6, 4051) > 0.56, fiada = (y + desce) % 9 === 0 || (x + 6 * (Math.floor((y + desce) / 9) % 2)) % 13 === 0;
    const k = 0.5 + 0.34 * Math.cos((u + 0.42) * 1.9) - 0.26 * smooth(-0.2, 1, u) + (x < 399 ? 0.12 : 0) + 0.07 * noise2(x / 9, y / 9, 4052) - (fiada ? 0.08 : 0);
    t.px(x, y, lasca ? tom(PEDRA, clamp(k, 0, 0.8)) : tom(faixa ? VERMELHO : CAL, clamp(k, 0, 0.999)));
  }
};
const vigia = (t, x, y) => { for (let v = -10; v < 10; v++) for (let u = -7; u < 8; u++) { const d = Math.hypot(u / 6, v < 0 ? v / 9 : v > 8 ? 2 : 0); if (d < 1) t.px(x + u, y + v, hex(d > 0.74 ? "#2a1c2c" : u === 0 || v === 0 ? "#6a3c30" : v < 0 ? "#ffe6a0" : "#ffb850")); } for (let u = -8; u < 9; u++) for (let v = 0; v < 3; v++) t.px(x + u, y + 9 + v, tom(NEVE, 0.95 - 0.2 * v)); LUZES.push([x, y, 26]); };

// ------------------------------------------------------------ 1. o céu, a serra e o mar que congelou
const MAR = 262, ceu = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 300, curva: 1.1, semente: 4001 });
estrelado(ceu, 120, ["#ffffff", "#cfe4ff", "#b8fff0"], { semente: 4002, y1: 220, grandes: 0.08 }); aurora(ceu, [[182, 160, 4003, "#3cf0b0", "#5a58e0", 0.8], [120, 110, 4004, "#62f0d8", "#b44cc8", 0.5]]);
cordilheira(ceu, recorte(236, 44, 4005, 70), SERRA, { semente: 4006, y1: MAR, neve: [NEVE, 22], nevoa: 0.5, fundo: 60 });
for (let y = MAR; y < H; y++) for (let x = 0; x < W; x++) { const v = (y - MAR) / (H - MAR), racha = Math.abs(noise2(x / (14 + 60 * v), y / (2 + 10 * v), 4007)); ceu.px(x, y, mix(tom(GELO, clamp(0.36 + 0.24 * v + 0.12 * noise2(x / (30 + 90 * v), y / (3 + 12 * v), 4008) + (racha < 0.03 ? 0.22 : racha < 0.05 ? -0.14 : 0), 0, 0.86)), hex("#3cf0b0"), degrau(0.24 * (1 - v) * (0.5 + 0.5 * noise(x / 24, 4009)), 6, x, y))); }
for (const [x, m, a, s] of [[196, 9, 20, 1], [212, 6, 12, 2], [330, 11, 26, 3], [350, 7, 15, 4], [286, 5, 9, 5]]) caco(ceu, x, MAR + 14, m, a, { semente: 4010 + s, claro: 0.4, some: [NOITE[5], 0.3] });

// ------------------------------------------------------------ 2. atrás: os barcos presos, o varal de peixes e o arco por onde se chega
const fundo = new Tela(W, H), blocos = new Tela(W, H);
const barco = (x, y, l, s, torto) => {
  const c = (u, v) => [x + u - torto * v, y + v + torto * u];
  poligono(fundo, [c(-l, -l * 0.42), c(l * 1.1, -l * 0.5), c(l * 0.78, 0), c(-l * 0.76, 0)], (X, Y) => tom(MADEIRA, clamp(0.66 - 0.4 * smooth(-l * 0.5, 0, Y - y) - 0.14 * ((X - x) / l) - ((Y - y + 200) % 5 === 0 ? 0.16 : 0) + 0.06 * noise2(X / 7, Y / 2, s), 0, 0.999)));
  poligono(fundo, [c(-l * 0.5, -l * 0.46), c(l * 0.1, -l * 0.46), c(l * 0.06, -l * 0.92), c(-l * 0.46, -l * 0.92)], (X, Y) => tom(MADEIRA, clamp(0.5 - 0.1 * ((X - x) / l) + ((X - x + 90) % 6 === 0 ? -0.14 : 0), 0, 0.999)));
  const [mx, my] = c(l * 0.34, -l * 0.46), [tx, ty] = c(l * 0.34, -l * 1.7); for (const u of [0, 1, 2]) cabo(fundo, mx + u, my, tx + u, ty, MADEIRA[5 - u]);
  cabo(fundo, tx, ty, ...c(l * 1.1, -l * 0.5), MADEIRA[4], 2); cabo(fundo, tx, ty, ...c(-l, -l * 0.42), MADEIRA[4], 3); const [jx, jy] = c(-l * 0.2, -l * 0.7); LUZES.push(janela(fundo, Math.round(jx), Math.round(jy), 3, 3, { moldura: MADEIRA, semente: s }));
  const [nx0, ny] = c(-l * 0.48, -l * 0.92), [nx1] = c(l * 0.08, -l * 0.92); neveSobre(fundo, Math.round(nx0) - 1, Math.round(nx1) + 2, Math.round(ny), { semente: s + 1, grosso: 5, sobe: 3 }); pingentes(fundo, x - l * 0.9, x + l, y - l * 0.42, 7, { semente: s + 2 });
  neveSobre(fundo, x - l - 6, x + l + 8, y - 2, { semente: s + 3, grosso: 6, sobe: 5 });
};
barco(206, 300, 34, 4021, -0.12); barco(334, 316, 42, 4022, 0.09);
for (const x of [156, 170, 262, 276]) { for (let y = x < 200 ? 288 : 292; y < 342; y++) for (let u = 0; u < 4; u++) fundo.px(x + u, y, tom(MADEIRA, 0.6 - 0.12 * u + 0.06 * noise2(u, y / 5, x))); neveSobre(fundo, x - 1, x + 5, x < 200 ? 288 : 292, { semente: x, grosso: 3, sobe: 2 }); }
cabo(fundo, 157, 292, 171, 292, MADEIRA[4]); for (const x of [160, 165]) desenho(fundo, [".a.", "aba", "aba", ".a.", "a.a"], { a: SERRA[4], b: SERRA[5] }, x - 1, 293);
const runas = arcoDoPortal(fundo, 54, 324, { pedra: PEDRA, fria: SERRA, semente: 4025, luz: 1, escuro: ["#040a1e", "#0f3a5c"] }), brilho = new Tela(W, H); riscaRunas(runas, (x, y) => brilho.px(x, y, hex("#8affe0")));
neveSobre(fundo, 24, 84, 262, { semente: 4026, grosso: 4, sobe: 2 });

// ------------------------------------------------------------ 3. o que é sólido: o cais, o mar gelado, o farol e as plataformas
tabuado(blocos, [0, 328, 144, H], { madeira: MADEIRA, semente: 4031, alto: 8, claro: 0.36, neve: NEVE, luz: (x, y) => 0.14 * smooth(120, 144, x) - 0.2 * smooth(336, H, y) }); for (const x of [10, 62, 112, 136]) for (let y = 330; y < H; y++) for (let u = 0; u < 7; u++) blocos.px(x + u, y, tom(MADEIRA, clamp(0.62 - 0.08 * u - 0.006 * (y - 330), 0, 0.999)));
neveSobre(blocos, 0, 144, 324, { semente: 4032, grosso: 7, sobe: 1.4 }); geleira(blocos, [144, 336, 396, H], () => true, { semente: 4033, tam: [22, 14], claro: 0.4, luz: (x, y) => 0.34 * smooth(343, 336, y) }); for (let x = 144; x < 396; x++) for (let v = 0; v < 2; v++) blocos.px(x, 336 + v, GELO[7 - v]);
farol(blocos, 0, H, 228); vigia(blocos, 440, 66); vigia(blocos, 440, 214); neveSobre(blocos, 396, W, 336, { semente: 4034, grosso: 24, sobe: 2 });
soltas("4-1/1").forEach((p, i) => { if (p.gelo) placa(blocos, fundo, p, { semente: 4040 + i }); else { prancha(blocos, fundo, p, { madeira: MADEIRA, semente: 4040 + i, corda: MADEIRA.slice(2) }); neveSobre(blocos, p.x0, p.x1, p.y, { semente: 4046 + i, grosso: 4, sobe: 0.8 }); LUZES.push(lampiao(fundo, i % 2 ? p.x0 + 8 : p.x1 - 9, p.base)); } });
for (const t of [fundo, blocos]) { for (const [x, y, r] of LUZES) iluminar(t, x, y, r * 1.5, hex("#ffb45c"), 0.44, { base: 0.1 }); iluminar(t, 240, 60, 300, hex("#3cf0b0"), 0.16, { base: 0.06 }); }

salvarCena("4-1/1", "Porto do Fim do Mundo", { ceu, fundo, brilho, blocos }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "particulas", n: 24, semente: 401, area: [0, 0, 390, 150], vx: 0, vy: 0, balanco: [0, 0], tamanho: [1, 1], cores: ["ffffff", "b8fff0"], pisca: 3, halo: 4, forca: 0.9 },
    { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "brilho", soma: true, pulso: [0.2, 1, 4] }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffb45c", forca: 0.45, treme: 0.12, em: LUZES },
  ],
  frente: [nevando(60, 402, { vx: -7, vy: 17 })],
});

// ============================================================ o segundo andar: o alto do farol
{
  const antes = LUZES.length, f = new Tela(W, H), b = new Tela(W, H), LUME = [444, 92], alto = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 430, curva: 1.2, semente: 4061 });
  estrelado(alto, 190, ["#ffffff", "#cfe4ff", "#b8fff0"], { semente: 4062, y1: 330, grandes: 0.09 }); disco(alto, 78, 70, 25, rampa("#8fb0d4", "#bcd6ec", "#e2f2fc", "#ffffff"), { semente: 4063, halo: 3, forca: 0.36, manchas: 0.18 });
  aurora(alto, [[250, 220, 4064, "#3cf0b0", "#4a5ae0", 0.85], [170, 160, 4065, "#5cf0c8", "#a84cd0", 0.6], [320, 120, 4066, "#48e0d0", "#3c7ae0", 0.5]]);
  marDeNuvens(alto, NOITE, [[336, 22, 0.02], [350, 18, 0.12]], 4067, { falta: 0.25 });
  // a galeria e a lanterna do farol, com a cúpula coberta de neve
  for (let y = 58; y < 132; y++) for (let x = 414; x < W; x++) { const u = (x - 450) / 36, vidro = y > 66 && y < 122, viga = (x - 414) % 15 < 2 || (y - 66) % 28 < 2; f.px(x, y, vidro && !viga ? mix(hex("#ffd98a"), hex("#ff9a3c"), degrau(clamp(Math.hypot((x - LUME[0]) / 34, (y - LUME[1]) / 34)), 6, x, y)) : tom(PEDRA, clamp(0.44 - 0.24 * u, 0, 0.999))); }
  for (let v = 0; v < 13; v++) for (let u = -8; u < 8; u++) if (Math.hypot(u / 8, (v - 6) / 7) < 1) f.px(LUME[0] + u, LUME[1] - 6 + v, hex("#fffbe8"));
  for (let v = 0; v < 30; v++) for (let u = -(8 + 34 * Math.sqrt(v / 30)); u < 8 + 34 * Math.sqrt(v / 30); u++) f.px(450 + u, 28 + v, tom(VERMELHO, clamp(0.62 - 0.4 * (u / 42) - 0.2 * (v / 30) + ((u + 60) % 11 < 1 ? -0.14 : 0), 0, 0.999))); neveSobre(f, 416, W, 44, { semente: 4068, grosso: 8, sobe: 4 }); for (let v = 0; v < 14; v++) for (let u = 0; u < 3; u++) f.px(449 + u, 15 + v, PEDRA[4 - u]);
  for (let x = 397; x < W; x++) { f.px(x, 116, PEDRA[5]); f.px(x, 124, PEDRA[3]); if ((x - 397) % 9 === 0) for (let v = 0; v < 16; v++) f.px(x, 116 + v, PEDRA[4]); }
  farol(b, 132, H, 0); for (let x = 396; x < W; x++) for (let v = 0; v < 12; v++) b.px(x, 132 + v, tom(PEDRA, clamp([0.96, 0.84, 0.7, 0.6, 0.52, 0.44, 0.36, 0.24][Math.min(7, v)] - 0.2 * smooth(420, W, x) + ((x - 396) % 14 === 0 ? -0.16 : 0), 0, 0.999))); neveSobre(b, 396, W, 132, { semente: 4069, grosso: 5, sobe: 1 }); vigia(b, 440, 208); vigia(b, 440, 310);
  soltas("4-1/2").forEach((p, i) => (p.gelo ? placa(b, f, p, { semente: 4070 + i, ponta: 26 }) : nevada(b, f, p, { pedra: PEDRA, semente: 4070 + i, ponta: 30 })));
  const facho = (ang, l, k) => feixes(LUME, [[ang, l, k]], hex("#ffe0a0"), { alcance: 620, forca: 0.34, semente: 4080 });
  const NOVAS = LUZES.slice(antes); for (const t of [f, b]) { iluminar(t, ...LUME, 190, hex("#ffc870"), 0.5, { base: 0.1 }); for (const [x, y, r] of NOVAS) iluminar(t, x, y, r * 1.5, hex("#ffb45c"), 0.44, { base: 0.1 }); }
  salvarCena("4-1/2", "Porto do Fim do Mundo", { ceu: alto, facho: facho(-1.72, 0.13, 1), outro: facho(-1.3, 0.1, 0.8), fundo: f, blocos: b }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "particulas", n: 34, semente: 403, area: [0, 0, 480, 300], vx: 0, vy: 0, balanco: [0, 0], tamanho: [1, 1], cores: ["ffffff", "b8fff0"], pisca: 3, halo: 4, forca: 0.9 },
      { tipo: "imagem", arquivo: "facho", soma: true, pulso: [0, 1, 6] }, { tipo: "imagem", arquivo: "outro", soma: true, pulso: [0.1, 0.8, 4.4] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "luzes", cor: "ffd070", forca: 0.7, treme: 0.1, em: [[...LUME, 90]] }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffb45c", forca: 0.45, treme: 0.12, em: NOVAS },
    ],
    frente: [nevando(54, 404, { vx: -10, vy: 16 })],
  });
}
