// Pinta o cenário da sala secreta ao lado da fase 4-2: a cabine do capitão, com a mesa de mapas, a aurora na janela e um pinguim no comando.
//   node arte/fase4-2-direita.mjs            grava as camadas em src/main/resources/cenario/4-2-direita
//   node arte/fase4-2-direita.mjs previa.png grava também uma prévia

import {
  cabo, clamp, degrau, desenho, folhaDeQuadros, H, hex, iluminar, mapa, mix, moita, noise, noise2, pisos, rampa, rgba, salvarCena, smooth, TAU, Tela,
  tom, W,
} from "./pincel.mjs";
import { ceuEmFaixas, cordilheira, elos, estrelado, prancha, recorte } from "./pecas.mjs";
import { aurora, GELO, lampiao, NEVE, pingentes, placa, soltas, tabuado } from "./gelo.mjs";

const NOITE = rampa("#070a20", "#0d1232", "#161c48", "#22295f", "#323c78", "#485894", "#6a80b0", "#9ab4d0"), MADEIRA = rampa("#0e0910", "#20141a", "#392528", "#593a34", "#805a46", "#ac825e", "#dcb688");
const LATAO = rampa("#3a240c", "#76501a", "#b8862c", "#ecc452", "#fff2b4"), PANO = rampa("#3a0e1e", "#6c1c2c", "#a4383c", "#d8605080", "#f49a80"), PAPEL = rampa("#6c5030", "#a8845a", "#d8b888", "#f4e0b8");
const LUZES = [], cheio = mapa("4-2-direita/1"), CHAO = 324;

// ------------------------------------------------------------ 1. lá fora: a aurora por cima do gelo
const ceu = ceuEmFaixas(new Tela(W, H), NOITE, { y1: 230, semente: 42001 }); estrelado(ceu, 120, ["#ffffff", "#d8dcff"], { semente: 42002, y1: 170 }); aurora(ceu, [[176, 110, 42003, "#58e8d8", "#7a4ce0", 0.9], [120, 80, 42004, "#6af0c0", "#c050c8", 0.6]]); cordilheira(ceu, recorte(186, 30, 42005, 40), NOITE.slice(3), { semente: 42006, y1: 240, neve: [NEVE, 14], nevoa: 0.4, fundo: 30 });
for (let y = 200; y < 260; y++) for (let x = 0; x < W; x++) ceu.px(x, y, tom(GELO, clamp(0.4 + 0.003 * (y - 200) + 0.16 * noise2(x / 20, y / 4, 42007), 0, 0.8)));

// ------------------------------------------------------------ 2. atrás: o janelão da popa e as coisas do capitão
const fundo = new Tela(W, H), blocos = new Tela(W, H), VAOS = [108, 176, 244, 312, 380], vidro = (x, y, f = 0) => VAOS.some((c) => { const u = (x - c) / (27 + f); return Math.abs(u) < 1 && y < 206 + f && y > 96 - f - 14 * Math.sqrt(1 - u * u); });
tabuado(fundo, [0, 0, W, CHAO], { madeira: MADEIRA, semente: 42011, alto: 11, claro: 0.25, dentro: (x, y) => !vidro(x, y), luz: (x, y) => 0.16 * Math.exp(-(((y - 150) / 90) ** 2)) - 0.12 * smooth(60, 0, y) });
fundo.cada((x, y, c) => { if (vidro(x, y)) { const v = VAOS.find((q) => Math.abs(x - q) < 28); return Math.abs(x - v) < 1 || Math.abs((x - v + 28) % 14) < 1 || (y - 96) % 18 === 0 ? MADEIRA[2] : NEVE[4] && noise2(x / 6, y / 6, 42012) + smooth(180, 206, y) + 0.7 * smooth(16, 27, Math.abs(x - v)) > 0.98 ? rgba(NEVE[4], 0.7) : c; } return vidro(x, y, 5) ? tom(MADEIRA, vidro(x, y, 2) ? 0.94 : vidro(x, y + 2, 5) ? 0.74 : 0.5) : c; });
for (const x of [142, 210, 278, 346]) for (let y = 78; y < 214; y++) for (let u = -3; u < 4; u++) fundo.px(x + u, y, tom(LATAO, clamp(0.5 - 0.1 * u - (y % 34 < 2 ? 0.3 : 0), 0, 0.999)) && tom(MADEIRA, clamp(0.72 - 0.08 * u + (y % 34 < 2 ? 0.2 : 0), 0, 0.999)));
for (const [y, a] of [[26, 13], [60, 9]]) for (let x = 0; x < W; x++) for (let v = 0; v < a; v++) fundo.px(x, y + v, tom(MADEIRA, clamp(0.8 - 0.6 * (v / a) + 0.07 * noise2(x / 14, v, 42013 + y), 0, 0.999))); for (let x = 60; x < W; x += 90) for (let y = 0; y < 26; y++) for (let u = 0; u < 12; u++) fundo.px(x + u - (26 - y) * 0.4, y, tom(MADEIRA, 0.6 - 0.03 * u)); // vigas
// a mesa: mapa aberto com uma rota até um X, bússola, vela e um globo ao lado
for (let x = 322; x < 440; x++) for (let v = 0; v < 6; v++) fundo.px(x, 282 + v, tom(MADEIRA, 0.98 - 0.12 * v)); for (const x of [330, 424]) for (let y = 288; y < CHAO; y++) for (let u = -3 - Math.sin(y / 4); u < 3 + Math.sin(y / 4); u++) fundo.px(x + 3 + u, y, tom(MADEIRA, 0.6 - 0.07 * u));
for (let x = 344; x < 402; x++) for (let v = 0; v < 24; v++) { const beira = v > 21 + noise(x / 4, 42014) || x < 346 || x > 399; fundo.px(x, 281 + v, tom(PAPEL, clamp((beira ? 0.3 : v < 2 ? 0.95 : 0.7) + 0.08 * noise2(x / 6, v / 5, 42015), 0, 0.999))); } for (let i = 0; i < 30; i++) if (i % 3) fundo.px(350 + i * 1.4, 298 - 6 * Math.sin(i / 6), PANO[2]); for (let k = -2; k < 3; k++) { fundo.px(393 + k, 292 + k, PANO[2]); fundo.px(393 + k, 292 - k, PANO[2]); } moita((x, y, k) => fundo.px(x, y, tom(PAPEL, 0.1 + 0.3 * k)), 372, 289, 9, 3, { n: 6, semente: 42016, tufo: [2, 3] });
for (let a = 0; a < TAU; a += 0.08) for (let r = 0; r < 5; r++) fundo.px(334 + r * Math.cos(a), 277 + r * Math.sin(a), r > 3.6 ? LATAO[3] : r < 1 ? PANO[2] : PAPEL[3]); for (let v = 0; v < 9; v++) for (let u = 0; u < 3; u++) fundo.px(415 + u, 273 + v, tom(PAPEL, 0.95 - 0.2 * u)); for (let u = -5; u < 6; u++) fundo.px(416 + u, 281, LATAO[2]); LUZES.push([416, 268, 44]);
for (let v = -13; v <= 13; v++) for (let u = -13; u <= 13; u++) if (Math.hypot(u, v) < 13.4) fundo.px(456 - 6 + u, 286 + v, mix(noise2(u / 5 + 3, v / 5, 42017) > 0.12 ? hex("#6a9c5c") : hex("#3c7ca8"), hex(u + v < 0 ? "#ffffff" : "#0a0a1c"), Math.min(0.5, Math.abs(u + v) / 44))); for (let a = 0.4; a < 5.4; a += 0.03) fundo.px(450 + 16 * Math.cos(a), 286 + 16 * Math.sin(a), LATAO[3]); for (let y = 302; y < CHAO; y++) for (let u = -2 - (y > 318 ? (y - 318) * 1.6 : 0); u <= 2 + (y > 318 ? (y - 318) * 1.6 : 0); u++) fundo.px(450 + u, y, tom(MADEIRA, 0.74 - 0.05 * u));
// o leme de reserva na parede e um rolo de corda no chão
{ const [cx, cy] = [36, 118], R = 24; for (let k = 0; k < 8; k++) cabo(fundo, cx, cy, cx + (R + 8) * Math.cos((k * TAU) / 8 + 0.2), cy + (R + 8) * Math.sin((k * TAU) / 8 + 0.2), MADEIRA[5]); for (let a = 0; a < TAU; a += 0.02) for (const r of [R - 2, R - 1, R, R + 1, 6, 5, 4]) fundo.px(cx + r * Math.cos(a), cy + r * Math.sin(a), r < 7 ? LATAO[3] : tom(MADEIRA, 0.9 - 0.16 * (r - R + 2))); }
for (let n = 0; n < 5; n++) for (let u = -13; u <= 13; u++) for (let v = 0; v < 4; v++) fundo.px(108 + u + (n % 2), CHAO - 4 - n * 4 + v, tom(PAPEL, clamp(0.6 - 0.14 * v - 0.012 * u - ((u + 40) % 4 < 1 ? 0.2 : 0), 0, 0.999)));
for (const [x, y] of [[84, 0], [232, 0], [420, 0]]) { elos(fundo, x, y, 38, LATAO); const L = lampiao(fundo, x, 38, { ferro: LATAO, raio: 46 }); LUZES.push(L); }

// ------------------------------------------------------------ 3. o que é sólido: o convés, a soleira, os baús e o beliche
tabuado(blocos, [0, 0, W, H], { madeira: MADEIRA, semente: 42021, alto: 9, claro: 0.5, dentro: (x, y) => cheio(x, y) && (x < 12 || x >= 468 || y >= CHAO || (x < 72 && y >= 216)), luz: (x, y) => (x >= 12 && x < 468 ? 0.44 * smooth(7, 0, y - (x < 72 ? 216 : CHAO)) - 0.14 * smooth(340, H, y) + (x < 72 ? 0.1 * smooth(60, 71, x) : 0) : -0.08) });
for (let y = 216; y < CHAO; y++) { blocos.px(71, y, MADEIRA[6]); blocos.px(72, y, 0); for (let u = 0; u < 9; u++) fundo.px(72 + u, y, mix(fundo.ler(72 + u, y) || MADEIRA[0], MADEIRA[0], degrau(0.7 * (1 - u / 9), 5, u, y))); }
for (const y of [216, 236]) for (let x = 0; x < 72; x++) for (let v = 0; v < 3; v++) blocos.px(x, y + v, tom(LATAO, clamp(0.8 - 0.24 * v - 0.003 * x, 0, 0.999)));
for (let y = 264; y < CHAO; y++) for (let x = 156; x < 204; x++) { const u = x - 156, v = y - 264, em = v < 26, V = em ? v : v - 26, h = em ? 26 : 34, cinta = u < 4 || u > 43 || V < 3 || V > h - 4 || Math.abs(u - 24) < 3 && !em; blocos.px(x, y, em && Math.abs(u - 24) < 5 && V > 9 && V < 18 ? (Math.abs(u - 24) < 1 && V > 12 ? LATAO[0] : LATAO[3]) : tom(cinta ? (em ? LATAO : MADEIRA) : MADEIRA, clamp((cinta ? 0.7 : 0.46) - 0.006 * u + 0.08 * noise2(x / 9, y / 2, 42022) - (V === h - 1 ? 0.4 : 0), 0, 0.999))); } // um baú em cima de um caixote
{ const p = pisos("4-2-direita/1").find((q) => q.y === 132); prancha(blocos, fundo, { ...p, x1: 468 }, { madeira: MADEIRA, semente: 42023, corda: LATAO }); for (let x = p.x0 + 4; x < 468; x++) for (let v = 0; v < 6; v++) blocos.px(x, p.y + v, x > 446 ? tom(NEVE, 0.8 - 0.1 * v) : tom(PANO, clamp(0.78 - 0.1 * v + ((x + v) % 13 < 2 ? 0.16 : 0), 0, 0.999))); }
soltas("4-2-direita/1").filter((p) => p.gelo).forEach((p, i) => { placa(blocos, fundo, p, { semente: 42030 + i }); for (const x of [p.x0 + 8, p.x1 - 8]) cabo(fundo, x, 60, x, p.y, PAPEL[1]); });
for (const [x0, x1, y] of [[12, 60, 0], [430, 468, 0], [180, 236, 0]]) pingentes(fundo, x0, x1, y, 26, { semente: 42033 + x0, denso: 0.6 });
for (const t of [fundo, blocos]) { for (const [x, y, r] of LUZES) iluminar(t, x, y, r * 1.8, hex("#ffb45c"), 0.42, { base: 0.1 }); for (const x of VAOS) iluminar(t, x, 160, 66, hex("#7ae8d8"), 0.16, { base: 0.04 }); }
/** O pinguim, de chapéu, que assumiu o navio. */
const PING = { k: hex("#10142a"), K: hex("#2c3464"), w: hex("#f2faff"), W: hex("#b8cce4"), o: hex("#ffa63c"), h: hex("#1c2450"), y: hex("#f4cc50") }, capitao = folhaDeQuadros(4, 4, [0, 0, 18, 24], (i) => { const t = new Tela(18, 24); desenho(t, ["...hhhhhhh...", "..hhhyyyhhh..", ".hhhhyyyhhhh.", "...yyyyyyy...", "...kKkkkkk...", "...kwkkwkk...", i === 2 ? "...kkooookk.." : "...kkkookk...", "..kkwwwwkkk..", ".kkwwwwwwkkk.", i % 2 ? "k.kwwwwwWk.k." : ".kkwwwwwWkkk.", "..kwwwwwWk...", "..kwwwwWWk...", "..kwwwwWWk...", "...kwwWWk....", "....kkkk.....", "...oo..oo...."], PING, 2, 8 - 1 + (i === 1 ? 1 : 0)); return t; });
salvarCena("4-2-direita/1", "Cabine do Capitão", { ceu, fundo, blocos, capitao }, {
  pista: "Suba na popa do navio preso no gelo e procure a porta da cabine, à direita",
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "quadros", arquivo: "capitao", quadros: 4, porSegundo: 2, em: [[290, 301, 0]] }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffb45c", forca: 0.46, treme: 0.14, em: LUZES }],
  frente: [{ tipo: "particulas", n: 26, semente: 421, area: [14, 10, 452, 310], vx: 1, vy: 3, balanco: [8, 7], tamanho: [1, 1], cores: ["fff2b4", "d8b888"], pisca: 3, halo: 4, forca: 0.5 }],
});
