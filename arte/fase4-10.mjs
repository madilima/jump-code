// Pinta o cenário da fase 4-10: o olho da nevasca: o vento gira em volta de um céu parado, e o portal espera no meio.
//   node arte/fase4-10.mjs            grava as camadas em src/main/resources/cenario/4-10
//   node arte/fase4-10.mjs previa.png grava também uma prévia

import { clamp, degrau, H, hex, iluminar, mix, noise, noise2, pisos, rampa, rand, rgba, salvarCena, smooth, Tela, tom, W } from "./pincel.mjs";
import { pinceladas, redemoinho } from "./encanto.mjs";
import { arcoDoPortal, riscaRunas } from "./mata.mjs";
import { ceuEmFaixas, estrelado, recorte } from "./pecas.mjs";
import { aurora, caco, geleira, GELO, nevada, nevando, nevasca, neveSobre, pingentes, placa, soltas } from "./gelo.mjs";

const VENTO = rampa("#060c2a", "#0d1a48", "#16306e", "#235098", "#3a7cc0", "#66aade", "#a4d6f2", "#e4f8ff"), ARCO = rampa("#0c1c40", "#1a3a6c", "#2f649c", "#5494c4", "#8cc4e2", "#c4e8f6", "#f4fdff"), PEDRA = rampa("#0a1230", "#16224a", "#263a66", "#3c5684", "#5e7ca6", "#90acca", "#ccdeea");
const matiz = (t, olhos, s, claro) => pinceladas(t, (x, y, k) => { const m = Math.min(...olhos.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) / r)); return tom(VENTO, clamp(claro(x, y, m) + 0.3 * k + 0.12 * noise2(x / 60, y / 40, s), 0, 0.999)); }, olhos, { semente: s, comp: [10, 30], vento: [1, 0.2] });
const roda = (r, s, g) => redemoinho(r, (k, q) => { const c = tom(VENTO, clamp(0.34 + 0.4 * k + 0.2 * (1 - q), 0, 0.999)); return q > 0.84 ? rgba(c, 0.6) : c; }, s, { m: 5, n: 12, gira: g, achata: 0.94 });

// ------------------------------------------------------------ 1. a tempestade que gira
const OLHOS = [[330, 118, 104, 1], [92, 232, 78, -1], [430, 306, 60, 1]], ceu = new Tela(W, H).cada((x, y) => tom(VENTO, degrau(clamp(0.18 + 0.2 * (y / H), 0, 0.999), 16, x, y)));
matiz(ceu, OLHOS, 41001, (x, y, m) => 0.2 + 0.26 * smooth(1.5, 0.2, m) + 0.1 * (y / H));

// ------------------------------------------------------------ 2. atrás: picos quase apagados e cacos que o vento arrancou
const fundo = new Tela(W, H), blocos = new Tela(W, H); for (const [y, a, s, k] of [[318, 50, 41011, 0.5], [350, 40, 41012, 0.16]]) { const l = recorte(y, a, s, 40); for (let x = 0; x < W; x++) for (let Y = Math.round(l(x)); Y < H; Y++) fundo.px(x, Y, mix(tom(PEDRA, clamp(0.3 - 0.2 * ((Y - l(x)) / 70) + (Y - l(x) < 4 ? 0.36 : 0) + 0.1 * noise2(x / 6, Y / 9, s), 0, 0.999)), VENTO[3], k)); }
for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 46 + 11 * i, x = 330 + r * Math.cos(a), y = 130 + r * 0.62 * Math.sin(a), q = 0.5 + 0.5 * rand(i, 41013); caco(fundo, x, y, 3 + 4 * q, 8 + 13 * q, { semente: 41020 + i, claro: 0.5, some: [VENTO[3], 0.5 - 0.3 * q] }); }

// ------------------------------------------------------------ 3. o que é sólido: pedaços de montanha soltos no ar
const pedaco = (b, f, p, s) => { if (p.gelo) return placa(b, f, p, { semente: s }); nevada(b, f, p, { pedra: PEDRA, semente: s, ponta: 38, claro: 0.56 }); };
soltas("4-10/1").forEach((p, i) => pedaco(blocos, fundo, p, 41050 + i)); for (const t of [fundo, blocos]) iluminar(t, 330, 118, 220, hex("#c8ecff"), 0.28, { base: 0.08 });
salvarCena("4-10/1", "Olho da Nevasca", { ceu, giro: roda(74, 41061, 1), volta: roda(54, 41062, -1), fundo, blocos, vento: nevasca(41063, { n: 240, forca: 0.5, comp: [12, 34], cai: 0.12 }) }, {
  atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "giro", quadros: 12, colunas: 6, porSegundo: 8, em: [[256, 48, 0]] }, { tipo: "quadros", arquivo: "volta", quadros: 12, colunas: 6, porSegundo: 7, em: [[38, 182, 0]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }],
  frente: [{ tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 12, em: [[0, 0, 0]] }, nevando(50, 4101, { vx: 40, vy: 12 })],
});

// ============================================================ o segundo andar: dentro do olho, onde não venta
{
  const CALMA = [150, 96], f = new Tela(W, H), b = new Tela(W, H), runas = new Tela(W, H), noite = ceuEmFaixas(new Tela(W, H), rampa("#040822", "#081034", "#0e1c50", "#183074", "#264c96", "#3c70b6"), { y1: H, semente: 41071, clarao: [150, 120, 160, 0.2] }); estrelado(noite, 190, ["#ffffff", "#c8ecff", "#a4d6f2"], { semente: 41072, y1: H, grandes: 0.12 }); aurora(noite, [[190, 150, 41073, "#7affe0", "#5a7cff", 0.7], [110, 90, 41074, "#a0f0ff", "#b07cff", 0.5]]);
  // a parede do olho: o vento em volta de um buraco de céu
  const muro = new Tela(W, H).cada((x, y) => tom(VENTO, 0.3)); matiz(muro, [[...CALMA, 300, 1], [470, 330, 60, -1]], 41075, (x, y) => 0.24 + 0.3 * smooth(330, 190, Math.hypot(x - CALMA[0], (y - CALMA[1]) * 1.3))); const beira = (x, y) => Math.hypot(x - CALMA[0], (y - CALMA[1]) * 1.3) / (176 + 12 * noise(Math.atan2(y - CALMA[1], x - CALMA[0]) * 4, 41076));
  muro.cada((x, y, c) => { const d = beira(x, y); if (d > 1 + 0.12 * (rand(x >> 1, y >> 1, 41077) - 0.5)) noite.px(x, y, d < 1.05 ? VENTO[7] : d < 1.1 ? VENTO[6] : c); return c; });
  for (let i = 0; i < 15; i++) { const a = i * 0.42 + 0.2, r = 1.08 + 0.3 * rand(i, 41078); caco(f, CALMA[0] + 184 * r * Math.cos(a), CALMA[1] + 142 * r * Math.sin(a), 4 + 3 * rand(i, 41079), 10 + 10 * rand(i, 41080), { semente: 41081 + i, claro: 0.56 }); }
  const arena = { ...pisos("4-10/2").find((p) => p.x1 - p.x0 > 200), base: 180 }, RUNAS = arcoDoPortal(f, 54, arena.y, { pedra: ARCO, fria: ARCO, semente: 41091, luz: 1, escuro: ["#050c2c", "#14407c"] }); riscaRunas(RUNAS, (x, y) => { f.px(x, y, ARCO[1]); runas.px(x, y, hex("#a0f4ff")); });
  geleira(b, [0, arena.y, arena.x1, arena.base], () => true, { semente: 41092, tam: [16, 16], claro: 0.6, luz: (x, y) => 0.16 * smooth(12, 0, y - arena.y) }); neveSobre(b, 0, arena.x1, arena.y, { semente: 41093, grosso: 6, sobe: 1 }); for (let x = 0; x < arena.x1; x++) { const h = 30 * (0.5 + 0.5 * noise(x / 9, 41094)) + 34 * Math.sin((Math.PI * x) / arena.x1) * smooth(arena.x1, 180, x); for (let v = 0; v < h; v++) f.px(x, arena.base + v, tom(GELO, clamp(0.44 + 0.2 * noise2(x / 5, v / 12, 41095) - 0.4 * (v / h), 0, 0.999))); } pingentes(f, 4, arena.x1 - 4, arena.base + 12, 34, { semente: 41096, denso: 0.4 });
  soltas("4-10/2").forEach((p, i) => pedaco(b, f, p, 41100 + i)); for (const t of [f, b]) iluminar(t, 54, 120, 110, hex("#8ce8ff"), 0.3, { base: 0.08 });
  salvarCena("4-10/2", "Olho da Nevasca", { ceu: noite, fundo: f, runas, blocos: b, vento: nevasca(41110, { n: 90, forca: 0.3, comp: [8, 22], cai: 0.12 }) }, {
    atras: [{ tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "vento", quadros: 4, colunas: 2, porSegundo: 10, em: [[0, 0, 0]] }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "runas", soma: true, pulso: [0.4, 1, 3] }, { tipo: "imagem", arquivo: "blocos" }],
    frente: [{ tipo: "particulas", n: 40, semente: 4102, area: [-10, -10, 500, 380], vx: 3, vy: 7, balanco: [10, 6], tamanho: [1, 2], cores: ["ffffff", "c8ecff", "a0f4ff"], pisca: 2.4, halo: 5, forca: 0.9 }],
  });
}
