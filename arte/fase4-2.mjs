// Pinta o cenário da fase 4-2: um navio que o gelo prendeu, com as velas duras de frio e a cabine ainda acesa.
//   node arte/fase4-2.mjs            grava as camadas em src/main/resources/cenario/4-2
//   node arte/fase4-2.mjs previa.png grava também uma prévia

import {
  cabo, clamp, degrau, desenho, folhaDeQuadros, H, hex, iluminar, mix, noise, noise2, rampa, rand, salvarCena, smooth, TAU, Tela, tom, W,
} from "./pincel.mjs";
import { ceuEmFaixas, cordilheira, disco, estrelado, marDeNuvens, prancha, recorte } from "./pecas.mjs";
import { aurora, caco, geleira, GELO, janela, lampiao, nevando, NEVE, neveSobre, pingentes, placa, soltas, tabuado } from "./gelo.mjs";

const NOITE = rampa("#070a20", "#0d1232", "#161c48", "#22295f", "#323c78", "#485894", "#6a80b0", "#9ab4d0");
const CASCO = rampa("#0c0a14", "#1c1520", "#32242e", "#4e3840", "#705450", "#967666", "#c0a084");
const VELA = rampa("#2a3556", "#46557e", "#6c7ea6", "#9cb0cc", "#ccdcec", "#f0f8ff"), FERRO = rampa("#0c1020", "#1e2640", "#3a4668", "#627098", "#98a8c8");
const LUZES = [];

/** Um mastro de pé: madeira redonda com cintas de ferro. apaga mistura com o céu, para o que não é sólido. */
const mastro = (t, x0, x1, y0, y1, apaga = 0) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const u = (x - x0) / (x1 - x0), cinta = y % 62 < 8, k = 0.3 + 0.44 * Math.cos((u - 0.28) * 2.6) - 0.1 + 0.1 * noise2(x / 2, y / 26, 4101) + (cinta && (y % 62 === 0 || y % 62 === 7) ? -0.14 : 0), c = tom(cinta ? FERRO : CASCO, clamp(k, 0, 0.999)); t.px(x, y, apaga ? mix(c, NOITE[2], apaga) : c); } };
/** Uma vela dura de gelo, presa numa verga: pano com a barriga do vento, rasgos e pingentes. */
const vela = (t, x0, x1, y, a, s, k = 0) => {
  for (let u = x0 - 8; u < x1 + 8; u++) for (let v = -5; v < 0; v++) t.px(u, y + v, mix(tom(CASCO, 0.7 + 0.1 * v), NOITE[2], k));
  for (let x = x0; x < x1; x++) { const q = (x - x0) / (x1 - x0), h = a * (0.82 + 0.16 * Math.sin(Math.PI * q) + 0.1 * noise(x / 9, s)) - (noise(x / 5, s + 1) > 0.42 ? a * 0.24 : 0); for (let v = 0; v < h; v++) { if (noise2(x / 12, (y + v) / 16, s + 2) > 0.66) continue; const dobra = Math.sin(q * 15 + v / 40 + s) * 0.12; t.px(x, y + v, mix(tom(VELA, clamp(0.56 + dobra - 0.24 * (v / a) - 0.16 * q + (v < 3 ? -0.2 : 0) + ((x - x0) % 40 === 0 ? -0.1 : 0) + 0.06 * noise2(x / 6, (y + v) / 9, s + 3), 0, 0.999)), NOITE[2], k)); } if (x % 5 === 0 && rand(x, s) < 0.5) for (let g = 0; g < 5 + 9 * rand(x, s, 1); g++) t.px(x, y + h + g, mix(GELO[g < 3 ? 6 : 5], NOITE[2], k)); }
};

// ------------------------------------------------------------ 1. o céu e o campo de gelo partido
const ceu = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 320, semente: 4111, clarao: [120, 250, 150, 0.2] }); estrelado(ceu, 110, ["#ffffff", "#d8dcff"], { semente: 4112, y1: 230 }); aurora(ceu, [[170, 130, 4113, "#58e8d8", "#7a4ce0", 0.7], [100, 90, 4114, "#6af0c0", "#c050c8", 0.4]]);
cordilheira(ceu, recorte(268, 26, 4115, 50), NOITE.slice(3), { semente: 4116, y1: 300, neve: [NEVE, 14], nevoa: 0.6, fundo: 40 });
for (let y = 292; y < H; y++) for (let x = 0; x < W; x++) { const v = (y - 292) / 68; ceu.px(x, y, tom(GELO, clamp(0.3 + 0.2 * v + 0.16 * noise2(x / 30, y / 6, 4117) + (Math.abs(noise2(x / 22, y / 5, 4118)) < 0.05 ? 0.2 : 0), 0, 0.72))); }
for (let i = 0; i < 26; i++) { const x = rand(i, 4119) * 230, a = 14 + 36 * rand(i, 4120) ** 2; caco(ceu, x, 312 + 30 * rand(i, 4121), 5 + a * 0.36, a, { semente: 4122 + i, claro: 0.42 + 0.1 * rand(i, 4123), some: [NOITE[4], 0.24] }); }

// ------------------------------------------------------------ 2. atrás: os mastros que somem no alto, a vela e a cabine da popa
const fundo = new Tela(W, H), blocos = new Tela(W, H);
vela(fundo, 262, 392, 34, 112, 4131, 0.36); mastro(fundo, 230, 250, 0, 288, 0.42); mastro(fundo, 330, 342, 0, 288, 0.5); for (const [a, b2] of [[206, 288], [212, 288], [352, 288], [358, 288]]) cabo(fundo, 240, 20, a, b2, CASCO[3]); for (let k = 1; k < 12; k++) cabo(fundo, 240 - 2.9 * k, 20 + 22 * k, 240 - 2.4 * k, 20 + 22 * k, CASCO[3]);
tabuado(fundo, [406, 116, W, 216], { madeira: CASCO, semente: 4132, claro: 0.4, luz: (x) => 0.14 * smooth(430, 406, x) }); for (let x = 398; x < W; x++) for (let v = 0; v < 9; v++) fundo.px(x, 110 + v, tom(CASCO, 0.84 - 0.08 * v)); neveSobre(fundo, 398, W, 110, { semente: 4133, grosso: 8, sobe: 4 }); LUZES.push(janela(fundo, 428, 164, 8, 10, { moldura: CASCO, semente: 4134 }));
for (let y = 166; y < 216; y++) for (let x = 456; x < W; x++) fundo.px(x, y, x < 459 || y < 169 ? CASCO[5] : mix(hex("#0a0610"), hex("#ffae54"), degrau(0.75 * smooth(456, 486, x) * smooth(166, 206, y), 6, x, y))); LUZES.push([474, 196, 34]);
const barril = (x, y) => { for (let v = 0; v < 17; v++) { const m = 6 + 1.6 * Math.sin((Math.PI * v) / 16); for (let u = -m; u <= m; u++) fundo.px(x + u, y - 17 + v, v === 3 || v === 13 ? tom(FERRO, 0.6 - 0.05 * u) : tom(CASCO, clamp(0.62 - 0.05 * u - ((u + 20) % 4 < 1 ? 0.12 : 0), 0, 0.999))); } neveSobre(fundo, x - 6, x + 7, y - 17, { semente: x, grosso: 3, sobe: 2 }); };
barril(280, 288); barril(296, 288); barril(388, 216); for (let y = 268; y < 288; y++) for (let x = 306; x < 326; x++) fundo.px(x, y, tom(CASCO, clamp(x < 308 || x > 323 || y < 270 || y > 285 || Math.abs(x - 306 - (y - 268)) < 2 ? 0.66 : 0.4, 0, 0.999)));

// ------------------------------------------------------------ 3. o que é sólido: o convés, a popa e as plataformas
for (const [x0, x1, y0] of [[204, 360, 288], [360, W, 216]]) { tabuado(blocos, [x0, y0 + 8, x1, H], { madeira: CASCO, semente: 4141 + x0, alto: 9, claro: 0.42, luz: (x, y) => 0.12 * smooth(x0 + 16, x0, x) - 0.2 * smooth(y0, y0 + 90, y) }); for (let x = x0; x < x1; x++) for (let v = 0; v < 8; v++) blocos.px(x, y0 + v, tom(CASCO, [0.96, 0.86, 0.72, 0.62, 0.56, 0.5, 0.4, 0.16][v])); neveSobre(blocos, x0, x1, y0, { semente: 4143 + x0, grosso: 5, sobe: 1.2 }); }
for (const x of [234, 276, 318]) { for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) { const d = Math.hypot(u, v); if (d < 8.4) blocos.px(x + u, 320 + v, d > 5.6 ? tom(FERRO, 0.62 - 0.05 * u) : hex(v < -1 ? "#ffe29a" : "#f2a048")); } LUZES.push([x, 320, 20]); }
for (const [x, y] of [[396, 262], [440, 262]]) { blocos.colar(new Tela(1, 1)); LUZES.push(janela(blocos, x, y, 8, 9, { moldura: CASCO, semente: x })); } geleira(blocos, [204, 332, W, H], (x, y) => y > 344 + 8 * noise(x / 15, 4144) - 8 * smooth(400, 480, x), { semente: 4145, tam: [15, 20], claro: 0.56 }); pingentes(blocos, 206, W, 296, 14, { semente: 4146, denso: 0.3 });
soltas("4-2/1").forEach((p, i) => { if (p.gelo) placa(blocos, fundo, p, { semente: 4150 + i }); else { prancha(blocos, fundo, p, { madeira: CASCO, semente: 4150 + i, corda: CASCO.slice(3) }); neveSobre(blocos, p.x0, p.x1, p.y, { semente: 4156 + i, grosso: 4, sobe: 0.8 }); } });
for (const t of [fundo, blocos]) for (const [x, y, r] of LUZES) iluminar(t, x, y, r * 1.7, hex("#ffae54"), 0.46, { base: 0.1 });
/** Um pinguim que se balança. */
const PING = { k: hex("#10142a"), K: hex("#28305a"), w: hex("#f2faff"), W: hex("#b8cce4"), o: hex("#ffa63c") }, pinguim = folhaDeQuadros(4, 4, [0, 0, 14, 16], (i) => { const t = new Tela(14, 16); desenho(t, i % 2 ? ["...kkkk...", "..kKkkkk..", "..kwkwkk..", "..kkookk..", ".kkwwwwkk.", "k.kwwwwk.k", "..kwwwWk..", "..kwwwWk..", "..kwwWWk..", "...kkkk...", "..oo..oo.."] : ["...kkkk...", "..kKkkkk..", "..kwkwkk..", "..kkookk..", ".kkwwwwkk.", ".kkwwwwkk.", ".kkwwwWkk.", "..kwwwWk..", "..kwwWWk..", "...kkkk...", "..oo..oo.."], PING, 2 + [0, 1, 0, -1][i], 5); return t; });
salvarCena("4-2/1", "Navio Preso no Gelo", { ceu, fundo, blocos, pinguim }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "pinguim", quadros: 4, porSegundo: 3, em: [[38, 322, 0], [58, 328, 0.4], [150, 316, 0.9]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" },
    { tipo: "luzes", cor: "ffae54", forca: 0.45, treme: 0.14, em: LUZES },
  ],
  frente: [nevando(54, 412, { vx: -9, vy: 18 })],
});

// ============================================================ o segundo andar: entre as velas
{
  const f = new Tela(W, H), b = new Tela(W, H), alto = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 460, curva: 1.1, semente: 4161 }); estrelado(alto, 180, ["#ffffff", "#d8dcff"], { semente: 4162, y1: 350, grandes: 0.09 }); disco(alto, 392, 96, 38, rampa("#93a4d0", "#c0cfe8", "#e6eefa", "#ffffff"), { semente: 4163, halo: 2.8, forca: 0.4, manchas: 0.2 }); aurora(alto, [[300, 200, 4164, "#58e8d8", "#7a4ce0", 0.7], [190, 140, 4165, "#6af0c0", "#c050c8", 0.44]]); marDeNuvens(alto, NOITE, [[340, 20, 0.04]], 4166, { falta: 0.3 });
  mastro(f, 230, 250, 0, H, 0.42); vela(f, 60, 214, 58, 110, 4171, 0.3); vela(f, 268, 430, 70, 130, 4172, 0.34); vela(f, 90, 210, 236, 90, 4173, 0.42); vela(f, 270, 400, 262, 80, 4174, 0.46);
  for (const [x, y] of [[20, 360], [460, 360]]) { cabo(f, 240, 6, x, y, CASCO[3], 6); cabo(f, 240, 130, x, y, CASCO[3], 4); } // o cesto da gávea, logo acima da parte grossa do mastro
  for (let v = 0; v < 24; v++) for (let u = -21 + v * 0.2; u < 21 - v * 0.2; u++) if (v < 4 || v > 19 || Math.abs(Math.round(u)) % 7 < 2) f.px(240 + u, 26 + v, tom(CASCO, clamp(0.66 - 0.012 * v - 0.01 * u, 0, 0.999))); neveSobre(f, 219, 262, 26, { semente: 4175, grosso: 4, sobe: 2 });
  mastro(b, 228, 252, 144, 336); for (let x = 228; x < 252; x++) for (let v = 0; v < 6; v++) b.px(x, 144 + v, tom(FERRO, 0.9 - 0.13 * v)); neveSobre(b, 228, 252, 144, { semente: 4176, grosso: 4, sobe: 1 }); pingentes(f, 230, 250, 336, 12, { semente: 4177 });
  const NOVAS = []; soltas("4-2/2").filter((p) => !(p.x0 === 228 && p.x1 === 252)).forEach((p, i) => { if (p.gelo) placa(b, f, p, { semente: 4180 + i, ponta: 24 }); else { prancha(b, f, p, { madeira: CASCO, semente: 4180 + i, corda: CASCO.slice(3) }); neveSobre(b, p.x0, p.x1, p.y, { semente: 4186 + i, grosso: 4, sobe: 0.8 }); if (i % 2) NOVAS.push(lampiao(f, p.x0 + 9, p.base, { ferro: FERRO })); } });
  for (const t of [f, b]) { for (const [x, y, r] of NOVAS) iluminar(t, x, y, r * 1.5, hex("#ffae54"), 0.44, { base: 0.1 }); iluminar(t, 392, 96, 150, hex("#dce8ff"), 0.24, { base: 0.08 }); }
  const TECIDO = rampa("#3a0e1e", "#70202e", "#b03c40", "#e06c58"), flamula = folhaDeQuadros(6, 6, [0, 0, 44, 18], (i) => { const t = new Tela(44, 18); for (let u = 0; u < 42; u++) { const m = 6.5 * (1 - u / 46), c = 8 + 2.6 * Math.sin(u / 6 - (TAU * i) / 6) * (u / 42); for (let v = -m; v < m; v++) t.px(u, c + v, tom(TECIDO, clamp(0.56 + 0.3 * Math.cos(u / 6 - (TAU * i) / 6) - 0.03 * v, 0, 0.999))); } return t; });
  salvarCena("4-2/2", "Navio Preso no Gelo", { ceu: alto, fundo: f, flamula, blocos: b }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "flamula", quadros: 6, porSegundo: 9, em: [[250, 2, 0]] }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffae54", forca: 0.45, treme: 0.14, em: NOVAS }],
    frente: [nevando(60, 414, { vx: -14, vy: 16 })],
  });
}
