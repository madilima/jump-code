// Pinta a arena da chefe final: um farol acima das nuvens. Cada tela tem duas versões, a noite e o dia que nasce no fim
// da luta, e o jogo passa de uma para a outra. O farol é pintado inteiro, nas três telas de uma vez, e depois cortado.
//   node arte/fase6-1.mjs            grava as camadas em src/main/resources/cenario/6-1
//   node arte/fase6-1.mjs previa.png grava também uma prévia de cada tela, de noite e de dia

import {
  aduelas, alvenaria, clamp, curva, degrau, desenho, fbm, H, hex, lerp, mix, noise, noise2, nuvem, pisos, rampa, rand, rgba, salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { ceuEmFaixas, disco, estrelado, feixes, laje, marDeNuvens } from "./pecas.mjs";

const ALTO = 3 * H, CX = 246, TOPO = 144, CHAO = 1056; // o farol vai de TOPO, embaixo da varanda, até o chão
const NOITE = rampa("#05071c", "#0a0e30", "#111844", "#1a2459", "#26336f", "#364a88", "#4e68a4", "#7690c0"), MANHA = rampa("#4a5aa4", "#6c74b8", "#9888c4", "#c49cc0", "#e8b0b0", "#fac8a0", "#ffe0a8", "#fff4d4");
const NUVEM = rampa("#10173e", "#18224f", "#243266", "#354883", "#4e669f", "#7690c0", "#aac0de"), NUVEM_DIA = rampa("#7c5c94", "#a878a4", "#d898ac", "#f4b8a8", "#ffd6ac", "#ffecc8", "#fffdf0");
const PAPEL = rampa("#6c5a48", "#a08a68", "#ccb88c", "#ecdcb0", "#fff6d8"), COBRE = rampa("#1c0e18", "#3a1c20", "#64342a", "#945234", "#c47a40", "#e8a95c", "#ffd894");
/** As cores e o lado da luz: a lua fica à esquerda e o sol nasce à direita. */
const HORAS = {
  noite: {
    luz: -0.42, claro: 0.4, pedra: rampa("#0a0f2a", "#141c40", "#212d56", "#32426c", "#4a5c86", "#687ca2", "#8c9fbe", "#b6c6da", "#dfe8f2"),
    verde: rampa("#071826", "#0c2836", "#143c48", "#1e545c", "#2e7274", "#4a948e", "#78b8aa", "#b0d8c8"), ferro: rampa("#070916", "#101426", "#1c2138", "#2b314c", "#3e4662", "#565f7c", "#78829e", "#a4aec4"),
    vidro: rampa("#0a1030", "#141e4a", "#223262", "#3c5486", "#7492bc"), dentro: hex("#070a18"),
  },
  dia: {
    luz: 0.5, claro: 0.5, pedra: rampa("#3a2450", "#5e3a68", "#8a567e", "#b47a8c", "#d8a094", "#f2c6a4", "#ffe2b8", "#fff4d8", "#fffdf2"),
    verde: rampa("#1c2c48", "#2a4c62", "#3c7078", "#58968a", "#86ba98", "#b8d8aa", "#e4f0c4", "#fbffe4"), ferro: rampa("#20183a", "#35284e", "#504062", "#705c78", "#94808e", "#bca6a0", "#e0ccb4", "#fbeed0"),
    vidro: rampa("#a45c5c", "#e08c5c", "#ffbe64", "#ffe49c", "#fffbe0"), dentro: hex("#241a34"),
  },
};
const todos = [1, 2, 3].flatMap((k) => pisos(`6-1/${k}`).map((p) => ({ ...p, y: p.y + (3 - k) * H, base: p.base + (3 - k) * H })));
const chao = todos.find((p) => p.x1 - p.x0 === W), varanda = todos.find((p) => p.x1 - p.x0 === 180), sacadas = todos.filter((p) => p.x1 - p.x0 === 96), braços = todos.filter((p) => p.x1 - p.x0 === 72);
const corta = (t, k) => new Tela(W, H).cada((x, y) => t.ler(x, y + (3 - k) * H));

// ------------------------------------------------------------ 1. o céu
const LUA = [92, 486];
const noite = ceuEmFaixas(new Tela(W, ALTO), NOITE, { y1: 1000, n: 42, curva: 1.2, semente: 61001 });
noite.cada((x, y, c) => { const d = (x - 250) * 0.5 + (y - 330) * 0.62 + 26 * noise2(x / 90, y / 70, 61002), f = Math.exp(-((d / 78) ** 2)) * (0.42 + 0.6 * fbm(x / 58, y / 44, 61003) + 0.16 * noise2(x / 11, y / 9, 61009)); return f > 0.03 ? mix(c, NOITE[6], degrau(clamp(f * 0.6), 12, x, y)) : c; });
estrelado(noite, 620, ["#a8bfdc", "#dceaf6", "#ffffff", "#ffe0b4"], { semente: 61004, y1: 1000, grandes: 0.09 });
for (let i = 0; i < 260; i++) { const y = rand(i, 61005) * 620, x = 250 - ((y - 330) * 0.62) / 0.5 + (rand(i, 61006) - 0.5) * 200; if (x >= 0 && x < W) noite.px(x, y, mix(noite.ler(x, y), hex("#dceaf6"), 0.3 + 0.5 * rand(i, 61007))); }
disco(noite, ...LUA, 34, rampa("#4e68a4", "#7690c0", "#a8bfdc", "#cddcec", "#eef5fb"), { semente: 61008, halo: 2.8, forca: 0.42 });

/** Uma fileira de nuvens que emenda com ela mesma, para poder andar de lado. */
const fileira = (r, claro, lista) => { const t = new Tela(W, H); for (const [cx, base, l, a, s] of lista) nuvem((X, Y, k, q) => { const x = ((Math.floor(X) % W) + W) % W, y = Math.floor(Y), f = degrau(clamp(q / 0.35) * smooth(base + 1, base - 12, y), 6, x, y); if (f > (t.ler(x, y) >>> 24) / 255) t.px(x, y, rgba(tom(r, clamp(k + claro, 0, 0.999)), f)); }, cx, base, l, a, { n: 13, semente: s, claro: 0.6 }); return t; };
const LUGARES = { 1: [[70, 236, 170, 44, 61011], [330, 222, 210, 56, 61012]], 2: [[380, 318, 220, 56, 61013], [120, 340, 190, 40, 61014], [270, 120, 120, 24, 61015]], 3: [[90, 330, 200, 44, 61016], [360, 316, 210, 52, 61017]] };

/** Um dos três pedaços do céu, com o que há ao longe embaixo e, de dia, o sol. */
function ceu(k, dia) {
  const t = dia ? ceuEmFaixas(new Tela(W, H), [MANHA.slice(3), MANHA.slice(1, 7), MANHA][k - 1], { y1: [300, 460, 330][k - 1], n: 34, semente: 61020 + k, clarao: k === 3 ? [398, 258, 120, 0.4] : undefined }) : corta(noite, k), r = dia ? NUVEM_DIA : NUVEM;
  if (dia && k === 3) { estrelado(t, 26, ["#fff4d4", "#ffffff"], { semente: 61021, y1: 90, grandes: 0.2 }); disco(t, 398, 256, 21, rampa("#ffd890", "#ffecb4", "#fffae0", "#ffffff"), { halo: 4, forca: 0.62, manchas: 0 }); }
  if (dia && k === 2) disco(t, LUA[0], LUA[1] - H, 34, rampa("#c49cc0", "#d4acc0", "#e4c0c4", "#f0d0cc"), { semente: 61008, halo: 1.6, forca: 0.2 });
  if (k === 2) return t;
  if (k === 1) {
    // as torres dos outros mundos, furando as nuvens lá embaixo, e a luz do outro farol
    const longe = dia ? rampa("#8c6898", "#a87ca0", "#c494a8") : rampa("#101841", "#182250", "#24326a"), pico = (cx, y, l, tipo) => { for (let v = 0; v < 130; v++) { const m = tipo === "agulha" ? Math.min(l, v * 0.34) : v < 10 ? (v % 10) * 0.7 + 1 : v < 16 ? l + 3 : l; for (let u = -Math.round(m); u <= m; u++) t.px(cx + u, y + v, longe[u < -m * 0.3 ? (dia ? 0 : 2) : u < m * 0.4 ? 1 : dia ? 2 : 0]); } };
    pico(40, 168, 9, "agulha"); pico(58, 190, 6, "agulha"); pico(24, 196, 5, "agulha"); pico(418, 176, 10); pico(446, 200, 6, "agulha"); pico(108, 204, 5);
    for (const [x, y] of [[418, 200], [414, 214], [40, 206], [109, 210]]) for (let v = 0; v < 3; v++) for (let u = 0; u < 2; u++) t.px(x + u, y + v, hex(dia ? "#ffe8b0" : "#ffc468"));
    marDeNuvens(t, r, [[232, 46, -0.16], [262, 50, -0.09], [298, 54, -0.02], [338, 56, 0.05]], 61030, { larg: [120, 200] });
    return t;
  }
  marDeNuvens(t, r, [[312, 38, -0.12], [340, 44, -0.02]], 61040, { larg: [110, 180] });
  return t;
}

// ------------------------------------------------------------ 2. o farol
const meia = (y) => 60 + 42 * clamp((y - TOPO) / (CHAO - TOPO)) + 14 * smooth(1012, CHAO, y);
const LETRA = { P: ["XX.", "X.X", "XX.", "X..", "X.."], A: [".X.", "X.X", "XXX", "X.X", "X.X"], I: ["X", "X", "X", "X", "X"], N: ["X..X", "XX.X", "X.XX", "X..X", "X..X"], E: ["XXX", "X..", "XX.", "X..", "XXX"], L: ["X..", "X..", "X..", "X..", "XXX"], F: ["XXX", "X..", "XX.", "X..", "X.."], 7: ["XXX", "..X", ".X.", ".X.", ".X."], 0: ["XXX", "X.X", "X.X", "X.X", "XXX"], 9: ["XXX", "X.X", "XXX", "..X", "XX."], "/": ["..X", "..X", ".X.", "X..", "X.."], " ": ["..", "..", "..", "..", ".."] };
const escreve = (t, texto, x, y, cor) => { for (const l of texto) { desenho(t, LETRA[l], { X: cor }, x, y); x += LETRA[l][0].length + 1; } };
const LEDS = { 1: [], 2: [], 3: [] }; // as luzinhas dos relés, por tela

/** Um rombo na parede, por onde se vê a máquina: fileiras de relés, como as do computador em que acharam a mariposa. */
function rombo(t, cx, cy, rx, ry, semente, { pedra, ferro, dentro }) {
  const d = (x, y) => { const a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / rx, (y - cy) / ry) ** 1 + 0.1 * noise(a * 3 + 9, semente) + 0.05 * noise(a * 9 + 9, semente + 1); };
  for (let y = cy - ry - 14; y < cy + ry + 14; y++) for (let x = cx - rx - 14; x < cx + rx + 14; x++) {
    const k = d(x, y);
    if (k > 1.13) continue;
    if (k > 1) { t.px(x, y, tom(pedra, clamp((y > cy ? 0.8 : 0.16) + 0.12 * noise2(x / 3, y / 3, semente), 0, 0.999))); continue; }
    const u = x - cx + 200, v = y - cy + 200, i = Math.floor(u / 13), j = Math.floor(v / 17), a = u % 13, b = v % 17, falta = rand(i, j, semente + 2) < 0.12;
    let c = b === 0 ? tom(ferro, 0.62) : b === 1 ? tom(ferro, 0.4) : a === 0 ? tom(ferro, 0.3) : dentro;
    if (!falta && a > 2 && a < 10 && b > 3 && b < 13) c = b < 5 ? tom(ferro, 0.8) : a < 8 ? tom(COBRE, b % 2 ? 0.62 - 0.05 * (a - 3) : 0.34) : tom(ferro, 0.55); // a bobina e o contato
    if (!falta && b === 14 && a > 3 && a < 9) c = tom(ferro, 0.3);
    t.px(x, y, mix(c, dentro, smooth(0.62, 1, k) * 0.7));
  }
  const tela = 3 - Math.floor(cy / H);
  for (let j = -9; j < 9; j++) for (let i = -9; i < 9; i++) { const x = cx - 200 + (i + 15) * 13 + 11, y = cy - 200 + (j + 11) * 17 + 14; if (d(x, y) < 0.9 && rand(i, j, semente + 3) < 0.6) { const cor = ["ff6a5c", "ffc05c", "7cf0a0"][Math.floor(rand(i, j, semente + 4) * 3)]; t.px(x, y, hex("#" + cor)); LEDS[tela].push([x, y - (3 - tela) * H, cor]); } }
}

/** A página do caderno de 1947, com a fita rasgada e a marca de quem estava colada ali. */
function pagina(t, x0, y0) {
  const l = 38, a = 46;
  for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) { const x = x0 + u + Math.round(v * 0.08), y = y0 + v; if ((u === l - 1 || v === a - 1) && rand(u, v, 61051) < 0.4) continue; t.px(x, y, tom(PAPEL, clamp(0.74 + 0.1 * noise2(u / 6, v / 6, 61052) - (u === 0 || v === a - 1 ? 0.3 : 0) - (v % 6 === 5 ? 0.1 : 0), 0, 0.999))); }
  escreve(t, "9/9", x0 + 4, y0 + 3, hex("#3a2c4c"));
  for (const [v, w] of [[11, 22], [35, 28], [41, 19]]) for (let u = 4; u < w; u++) if (rand(u, v, 61053) > 0.22) t.px(x0 + u + 1, y0 + v + (rand(u, v, 61054) < 0.4 ? 1 : 0), hex("#5c4a68"));
  // a silhueta mais clara, e os dois pedaços de fita que sobraram
  desenho(t, ["XX.......XX", "XXXX.X.XXXX", ".XXXXXXXXX.", "..XXXXXXX..", ".XXXXXXXXX.", ".XXX.X.XXX.", "..X..X..X.."], { X: PAPEL[4] }, x0 + 15, y0 + 20);
  for (const [u0, v0, w] of [[8, 21, 8], [27, 22, 7]]) for (let v = 0; v < 6; v++) for (let u = 0; u < w + (rand(v, u0, 61055) < 0.5 ? 1 : 0); u++) t.px(x0 + u0 + u, y0 + v0 + v, mix(t.ler(x0 + u0 + u, y0 + v0 + v), hex("#d8c078"), v === 0 ? 0.4 : 0.75));
}

/** A luz numa parede redonda. */
const redonda = (x, y, luz) => { const u = (x + 0.5 - CX) / meia(y); return 0.34 * Math.cos(clamp((u - luz) * 1.45, -1.57, 1.57)) - 0.24 - 0.12 * smooth(0.82, 1, Math.abs(u)); };

function farol({ luz, claro, pedra, verde, ferro, vidro, dentro }) {
  const t = new Tela(W, ALTO), faixa = (x, y) => { const u = clamp((x - CX) / meia(y), -1, 1); return Math.floor((y + 9 * Math.sqrt(1 - u * u) - TOPO) / 101) % 2; };
  // os braços de ferro que seguram as plataformas de fora, com um cabo até a parede
  for (const p of braços) {
    const lado = (p.x0 + p.x1) / 2 < CX ? -1 : 1, x0 = CX + lado * (meia(p.y) - 6), x1 = lado < 0 ? p.x1 - 8 : p.x0 + 8, y = p.y + 6, n = Math.abs(x1 - x0);
    for (let i = 0; i <= n; i++) { const x = x0 - (x0 > x1 ? i : -i), q = (i % 15) / 14; for (let v = 0; v < 3; v++) { t.px(x, y + v, tom(ferro, 0.82 - 0.2 * v)); t.px(x, y + 14 + v, tom(ferro, 0.6 - 0.16 * v)); } for (const e of [q, 1 - q]) for (let v = 0; v < 2; v++) t.px(x, y + 3 + e * 11 + v, tom(ferro, 0.48 - 0.14 * v)); if (i % 15 === 0) for (let v = 3; v < 14; v++) t.px(x, y + v, tom(ferro, 0.6)); }
    const fim = lado < 0 ? p.x0 + 12 : p.x1 - 12, alto = p.y - 74; for (let i = 0; i <= 90; i++) for (const e of [0, 1]) t.px(lerp(fim, CX + lado * (meia(alto) - 4), i / 90) + e * 0.6, lerp(p.y, alto, i / 90) + 5 * Math.sin((Math.PI * i) / 90), tom(ferro, e ? 0.3 : 0.66));
  }
  for (const [r, qual, s] of [[pedra, 0, 61061], [verde, 1, 61061]]) alvenaria(t, [CX - 130, TOPO, CX + 130, CHAO], (x, y) => Math.abs(x + 0.5 - CX) < meia(y) && faixa(x, y) === qual, { semente: s, pedra: r, fria: r, base: claro + (qual ? 0.04 : 0.02), alto: [9, 12], largo: [13, 21], junta: 0.12, luz: (x, y) => redonda(x, y, luz) - 0.2 * smooth(TOPO + 34, TOPO, y) });
  // anéis de ferro onde os braços se prendem, e a cinta do pé
  for (const y0 of [...braços.map((p) => p.y + 2), CHAO - 12]) for (let v = 0; v < 9; v++) for (let x = Math.ceil(CX - meia(y0) - 2); x < CX + meia(y0) + 2; x++) { const Y = y0 + v + Math.round(3 * (1 - ((x - CX) / meia(y0)) ** 2)); t.px(x, Y, tom(ferro, clamp((v === 0 ? 0.94 : v === 8 ? 0.16 : 0.52) + redonda(x, y0, luz) * 1.2 - (v === 4 && (x + 300) % 11 === 0 ? 0.3 : 0), 0, 0.999))); }
  // rombos, janelas e porta
  rombo(t, 224, 860, 44, 40, 61071, { pedra, ferro, dentro }); rombo(t, 236, 594, 50, 54, 61072, { pedra, ferro, dentro }); rombo(t, 266, 236, 30, 26, 61073, { pedra, ferro, dentro });
  for (const [x, y] of [[306, 820], [292, 726], [196, 742], [290, 462], [206, 440], [240, 390], [214, 296], [284, 330], [206, 190]]) { const f = vao(x, y + 8, 7, 8, y + 26); for (let v = y; v < y + 26; v++) for (let u = x - 8; u < x + 8; u++) if (f(u, v)) t.px(u, v, u === x || v === y + 14 ? tom(ferro, 0.3) : tom(vidro, clamp(0.62 - 0.02 * (v - y) + ((u + v) % 13 < 3 ? 0.24 : 0), 0, 0.999))); aduelas(t, x, y + 8, 7, 8, 4, 7, { semente: 61081 + y, pedra, base: 0.6, luz: () => redonda(x, y, luz) * 0.6, chave: false }); for (let u = -11; u <= 11; u++) for (let v = 0; v < 3; v++) t.px(x + u, y + 26 + v, tom(pedra, clamp(0.8 - 0.26 * v + redonda(x, y, luz) * 0.5, 0, 0.999))); }
  { const f = vao(CX, 1014, 21, 20, CHAO); for (let y = 990; y < CHAO; y++) for (let x = CX - 22; x < CX + 22; x++) if (f(x, y)) { const u = (x - CX + 220) % 10; t.px(x, y, x === CX ? tom(COBRE, 0.05) : (y - 1000) % 22 < 3 && y > 1004 ? tom(ferro, 0.6 - 0.01 * Math.abs(x - CX)) : tom(COBRE, clamp((u === 0 ? 0.14 : 0.4) + 0.08 * noise2(u / 2, y / 9, 61091) + redonda(x, y, luz) * 0.6, 0, 0.999))); } aduelas(t, CX, 1014, 21, 20, 8, 11, { semente: 61092, pedra, base: 0.62, luz: () => 0.04 }); for (const y of [1030]) for (const x of [CX - 5, CX + 4]) for (let v = 0; v < 4; v++) for (let u = 0; u < 2; u++) t.px(x + u, y + v, tom(COBRE, 0.95 - 0.1 * v)); }
  // a placa do painel, a do relé vazio e a página do caderno
  for (const [x, y, l, texto] of [[206, 526, 40, "PAINEL F"], [276, 612, 14, "70"]]) { for (let v = 0; v < 11; v++) for (let u = 0; u < l; u++) t.px(x + u, y + v, u === 0 || v === 0 ? tom(COBRE, 0.95) : u === l - 1 || v === 10 ? tom(COBRE, 0.4) : dentro); escreve(t, texto, x + 4, y + 3, tom(COBRE, 0.99)); }
  pagina(t, 208, 566);
  // o fio de cobre que sobe de lâmpada em lâmpada
  const fio = (pontos) => curva(pontos.map(([x, y]) => [x, y, 1])).forEach(([x, y]) => { for (let u = 0; u < 3; u++) t.px(x + u, y, tom(COBRE, [0.86, 0.6, 0.24][u])); });
  fio([[330, 1040], [334, 980], [324, 900], [318, 876]]); fio([[318, 900], [286, 830], [222, 770], [198, 708]]); fio([[180, 706], [186, 620], [176, 540], [240, 506], [268, 504]]); fio([[290, 500], [300, 420], [262, 380], [244, 324]]); fio([[230, 322], [226, 250], [238, 180], [246, 144]]);
  // a varanda da lente: a grade, as colunas de ferro e o vidro quebrado
  const reta = (x0, x1, y0, y1, k) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) t.px(x, y, tom(ferro, clamp(k - 0.12 * (x1 - x0 > y1 - y0 ? y - y0 : (x - x0) * (luz < 0 ? 1 : -1) + (luz < 0 ? 0 : x1 - x0 - 1)), 0, 0.999))); };
  for (const x of [CX - 64, CX + 60]) { for (let y = 8; y < 120; y++) for (const [u0, u1] of [[4, 60]]) for (let u = u0; u < u1; u++) { const X = x === CX - 64 ? x + u : x - u, f = degrau(((X * 1.4 + y * 1.1 + 900) % 90 < 22 ? 0.2 : 0.07) * (noise2(X / 13, y / 13, 61095) > 0.5 ? 0 : 1), 9, X, y); if (f > 0) t.px(X, y, rgba(vidro[4], f)); } reta(x, x + 4, 0, 120, 0.72); }
  reta(CX - 70, CX + 70, 0, 7, 0.9); reta(CX - 64, CX + 64, 60, 62, 0.6);
  const grade = (x0, x1, y, passo = 12, alto = 15) => { for (let x = x0; x < x1; x += passo) reta(x, x + 2, y - alto, y, 0.66); reta(x0, x1 + 2, y - alto, y - alto + 2, 0.86); reta(x0, x1 + 2, y - 7, y - 6, 0.5); };
  grade(varanda.x0 + 3, varanda.x1 - 4, varanda.y); for (const p of sacadas) grade(p.x0 + 3, p.x1 - 4, p.y, 11, 13); for (const p of braços) grade(p.x0 + 3, p.x1 - 4, p.y, 11, 13);
  for (const p of [varanda, ...sacadas]) for (let v = 0; v < 26; v++) for (let x = p.x0 + 4; x < p.x1 + 6; x++) t.tinge(x, p.base + v, hex("#04050f"), degrau(0.42 * (1 - v / 26), 6, x, v));
  return t;
}

// ------------------------------------------------------------ 3. o que é sólido
function solidos(fundo, { luz, claro, pedra, ferro }) {
  const t = new Tela(W, ALTO), lado = (x) => 0.1 * (luz < 0 ? 1 - x / W : x / W);
  laje(t, fundo, chao, { pedra, semente: 61101, misulas: false, claro, luz: lado }); laje(t, fundo, varanda, { pedra, semente: 61102, claro: claro + 0.04, luz: lado });
  sacadas.forEach((p, i) => laje(t, fundo, p, { pedra, semente: 61110 + i, claro, luz: lado }));
  braços.forEach((p) => { for (let y = p.y; y < p.base; y++) for (let x = p.x0; x < p.x1; x++) { const v = y - p.y, u = x - p.x0, canto = Math.min(u, p.x1 - p.x0 - 1 - u); if (canto === 0 && (v === 0 || v > 20)) continue; const rebite = v === 13 && u % 12 === 6; t.px(x, y, v === 6 || v === 7 ? tom(COBRE, (v === 6 ? 0.86 : 0.5) + lado(x)) : tom(ferro, clamp([0.98, 0.84, 0.7, 0.22][v] ?? (v > 20 ? 0.3 : 0.52 - 0.008 * v) + lado(x) + 0.05 * noise2(x / 5, y / 3, 61121) + (rebite ? 0.36 : 0) - (u % 24 === 0 ? 0.24 : 0) - (canto === 0 ? 0.2 : 0), 0, 0.999))); } });
  return t;
}

const pronto = Object.fromEntries(Object.entries(HORAS).map(([hora, r]) => { for (const k of [1, 2, 3]) LEDS[k].length = 0; const f = farol(r); return [hora, { farol: f, blocos: solidos(f, r) }]; }));

// ------------------------------------------------------------ 4. as três telas
const NOMES = "O Farol", sol = feixes([398, 256], [[-2.7, 0.12, 0.8], [-2.2, 0.16, 1], [-1.7, 0.1, 0.7], [-1.25, 0.13, 0.9], [2.6, 0.14, 0.9], [3.02, 0.1, 0.7], [1.9, 0.12, 0.8]], hex("#fff0c0"), { alcance: 430, forca: 0.34, semente: 61131 });
for (const k of [1, 2, 3]) {
  const imagens = { ceu: ceu(k, false), "ceu-dia": ceu(k, true), nuvens: fileira(NUVEM, -0.06, LUGARES[k]), "nuvens-dia": fileira(NUVEM_DIA, 0.08, LUGARES[k]), farol: corta(pronto.noite.farol, k), "farol-dia": corta(pronto.dia.farol, k), blocos: corta(pronto.noite.blocos, k), "blocos-dia": corta(pronto.dia.blocos, k), ...(k === 3 ? { sol } : {}) };
  const leds = Object.entries(LEDS[k].reduce((m, [x, y, cor]) => ({ ...m, [cor]: [...(m[cor] ?? []), [x, y, 7]] }), {})).map(([cor, em]) => ({ tipo: "luzes", cor, forca: 0.5, treme: 0.6, em }));
  salvarCena(`6-1/${k}`, NOMES, imagens, {
    fundo: [
      { tipo: "imagem", arquivo: "ceu" },
      { tipo: "particulas", n: 34, semente: 6101 + k, area: [0, 0, 480, k === 1 ? 200 : 340], vx: 0, vy: 0, balanco: [0, 0], tamanho: [1, 2], cores: ["dceaf6", "ffffff", "ffe0b4"], pisca: 2.6, luz: [1, 0] },
      { tipo: "imagem", arquivo: "nuvens", corre: 3 },
      { tipo: "imagem", arquivo: "ceu-dia", luz: [0, 1] },
      { tipo: "imagem", arquivo: "nuvens-dia", corre: 3, luz: [0, 1] },
      ...(k === 3 ? [{ tipo: "imagem", arquivo: "sol", soma: true, pulso: [0.7, 1, 7], luz: [0, 1] }] : []),
      { tipo: "imagem", arquivo: "farol" },
      { tipo: "imagem", arquivo: "farol-dia", luz: [0, 1] },
      ...leds,
    ],
    atras: [{ tipo: "imagem", arquivo: "blocos" }, { tipo: "imagem", arquivo: "blocos-dia", luz: [0, 1] }],
    frente: [
      { tipo: "particulas", n: 30, semente: 6111 + k, area: [-10, -10, 500, 380], vx: -4, vy: 9, balanco: [12, 6], tamanho: [1, 2], cores: ["ffdc8c", "c8a4ec", "fff0c8"], pisca: 2.2, halo: 4, forca: 0.7, luz: [1, 0] },
      { tipo: "particulas", n: 44, semente: 6121 + k, area: [-10, -10, 500, 380], vx: 5, vy: -8, balanco: [10, 6], tamanho: [1, 2], cores: ["ffffff", "fff0c0", "ffd8a0"], pisca: 2.4, halo: 6, forca: 0.9, luz: [0, 1] },
    ],
  });
  if (process.argv[2]) for (const dia of [false, true]) { const p = new Tela(W, H); for (const n of ["ceu", "nuvens", "farol", "blocos"]) { const q = imagens[dia ? `${n}-dia` : n]; q.cada((x, y, c) => { if (c >>> 24) p.px(x, y, c >>> 24 === 255 ? c : mix(p.ler(x, y), (c | 0xff000000) >>> 0, (c >>> 24) / 255)); }); } p.salvar(process.argv[2].replace(/\.png$/, `-${k}${dia ? "d" : "n"}.png`)); }
}
