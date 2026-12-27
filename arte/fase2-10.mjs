// Pinta o cenário da fase 2-10, a última: um observatório acima das nuvens, com o céu inteiro em volta.
//   node arte/fase2-10.mjs            grava as camadas em src/main/resources/cenario/2-10
//   node arte/fase2-10.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, cabo, clamp, degrau, desenho, fbm, folhaDeQuadros, H, hera, hex, iluminar, lerp, mix, noise, noise2, nuvem, pisos, rampa, rand,
  rgba, salvarCena, smooth, TAU, Tela, tom, vao, W,
} from "./pincel.mjs";
import { chama, velas } from "./encanto.mjs";
import { elipse, esculpe } from "./escultura.mjs";
import { estrelado, prancha, sombraDe } from "./pecas.mjs";

const CEU = rampa("#0c0a26", "#140f3a", "#1f164f", "#2e2068", "#432c80", "#5f3b97", "#824fa9", "#aa6cb8", "#d293c4", "#f2c0d2", "#ffe6e4");
const NUVEM = rampa("#1d1748", "#2d2262", "#43317e", "#614699", "#8662b0", "#b087c4", "#dab4d8", "#f6dfe8");
const PEDRA = rampa("#0e0d24", "#1a1836", "#29274c", "#3d3b64", "#56557e", "#75759a", "#9b9cb8", "#c6c6d6", "#eeeaf0");
const FRIA = rampa("#0d1230", "#182046", "#26325e", "#394a78", "#526694", "#7488ae", "#9fb0ca", "#ced8e4");
const BRONZE = rampa("#1e0e18", "#3a1a20", "#612d26", "#8c4a2c", "#b87238", "#dfa04c", "#f8ce74", "#fff0b8");
const LUME = rampa("#8a4a2a", "#e09038", "#ffc858", "#ffeea4", "#fffce6");
const HERA = rampa("#10162e", "#182844", "#233f58", "#345c6a", "#51807c", "#80a894");

// ------------------------------------------------------------ 1. a Via Láctea, as constelações e um planeta de anéis
const faixaDeLeite = (x, y) => { const d = (y - 150 + 0.5 * (x - 240)) / 88 + 0.55 * fbm(x / 70, y / 70, 1301); return Math.exp(-d * d); };
const ceu = new Tela(W, H).cada((x, y) => {
  const leite = faixaDeLeite(x, y), poeira = smooth(0.02, 0.5, fbm(x / 34, y / 26, 1302)) * leite, k = clamp(0.05 + 0.3 * smooth(60, 350, y) + 0.5 * leite * (0.62 + 0.5 * fbm(x / 26, y / 26, 1303)) - 0.24 * poeira, 0, 0.999);
  const azul = smooth(0, 0.5, fbm(x / 60, y / 48, 1304)), c = mix(tom(CEU, degrau(k, 22, x, y)), hex("#2a86b8"), degrau(0.34 * azul * (0.4 + leite), 6, x, y));
  const s = rand(x, y, 1305), brilho = rand(x, y, 1306);
  return s < 0.004 + 0.022 * leite * leite ? mix(c, hex(brilho < 0.2 ? "#ffd9b0" : brilho < 0.4 ? "#b4dcff" : "#fff6f4"), 0.3 + 0.7 * brilho) : c;
});
const estrela = (t, x, y, l, c = hex("#fffaf0")) => { for (let k = -l; k <= l; k++) { const a = 1 - Math.abs(k) / (l + 1); t.px(x + k, y, mix(t.ler(x + k, y) || c, c, a)); t.px(x, y + k, mix(t.ler(x, y + k) || c, c, a)); } };
for (let i = 0; i < 26; i++) estrela(ceu, Math.round(rand(i, 1307) * W), Math.round(rand(i, 1308) * 300), 1 + Math.floor(3 * rand(i, 1309) ** 2));
// três constelações: a espada, a coroa e o dragão
for (const pontos of [
  [[116, 28], [122, 58], [128, 90], [110, 66], [122, 58], [138, 54]],
  [[236, 34], [244, 14], [256, 30], [270, 10], [284, 30], [296, 14], [302, 36], [236, 34]],
  [[112, 214], [126, 200], [122, 178], [138, 168], [150, 182], [144, 204], [158, 220], [152, 244], [134, 252], [120, 270]],
]) { pontos.slice(1).forEach(([x, y], i) => { const [a, b] = pontos[i], n = Math.hypot(x - a, y - b); for (let k = 4; k < n - 4; k++) if (k % 4 < 2) { const X = Math.round(lerp(a, x, k / n)), Y = Math.round(lerp(b, y, k / n)); ceu.px(X, Y, mix(ceu.ler(X, Y), hex("#bfe0ff"), 0.5)); } }); pontos.forEach(([x, y]) => estrela(ceu, x, y, 2, hex("#d8f0ff"))); }
{ // o planeta
  const [px, py, r] = [440, 62, 17], anel = (frente) => { for (let a = 0; a < TAU; a += 0.012) for (let q = 1.42; q < 1.95; q += 0.05) { const u = Math.cos(a) * r * q, v = Math.sin(a) * r * q * 0.26, x = px + u * 0.94 - v * 0.34, y = py + u * 0.34 + v * 0.94; if (Math.sin(a) > 0 === frente && Math.abs(q - 1.68) > 0.05) ceu.px(x, y, tom(BRONZE, 0.5 + 0.3 * (q - 1.4) + 0.2 * Math.cos(a + 2.6))); } };
  anel(false);
  esculpe(ceu, elipse(px, py, r, r), rampa("#3a1440", "#6a2450", "#a8425a", "#de7660", "#f8b07a", "#ffe2b4"), { base: 0.02, forca: 0.95, textura: (x, y) => 0.12 * Math.sin((y - 0.36 * (x - px)) / 1.7 + noise(x / 9, 1310)) });
  anel(true);
}

// ------------------------------------------------------------ 2. atrás: a torre do terraço, o planetário e o observatório
const fundo = new Tela(W, H), LUZES = [];
const janela = (x, y, l, a) => { const f = vao(x, y + l, l, l + 2, y + a); for (let v = y - 3; v < y + a; v++) for (let u = x - l - 1; u <= x + l; u++) if (f(u, v)) fundo.px(u, v, u === x || v === y + Math.round(a * 0.55) ? PEDRA[1] : tom(LUME, 0.86 - (0.4 * (v - y)) / a)); aduelas(fundo, x, y + l, l, l + 2, 3, 7, { semente: 1311 + x + y, pedra: PEDRA, base: 0.62, chave: false }); LUZES.push([x, y + a / 2, a * 1.5]); };
alvenaria(fundo, [52, 84, 80, H], () => true, { semente: 1312, pedra: PEDRA, fria: FRIA, base: 0.46, alto: [8, 11], largo: [10, 16], luz: (x) => 0.2 * smooth(56, 78, x) - 0.12 });
for (const y of [112, 146, 270, 316]) janela(66, y, 5, 20);
for (const [x, y0, l] of [[66, 252, 28], [66, 84, 24]]) for (let v = 0; v < 14; v++) { const m = 14 + (l - 14) * (1 - v / 14) ** 0.8; for (let u = -Math.round(m); u < m; u++) fundo.px(x + u, y0 + v, tom(PEDRA, 0.5 + 0.12 * (u / m) - 0.03 * v)); }
// o planetário: um mastro de bronze com aros em volta
const [ox, oy] = [192, 118];
for (let y = 60; y < 300; y++) { const l = y > 284 ? 4 + (y - 284) * 0.6 : y % 40 < 5 ? 5 : 3; for (let u = -Math.round(l); u < l; u++) fundo.px(ox + u, y, tom(BRONZE, 0.66 - 0.4 * Math.abs(u / l + 0.3))); }
const aro = (rx, ry, ang, g) => { for (let a = 0; a < TAU; a += 0.006) for (let q = 0; q < g; q++) { const u = (rx - q) * Math.cos(a), v = (ry - q) * Math.sin(a), x = ox + u * Math.cos(ang) - v * Math.sin(ang), y = oy + u * Math.sin(ang) + v * Math.cos(ang); fundo.px(x, y, tom(BRONZE, 0.44 + 0.3 * Math.sin(a - 0.6) + (q === 0 ? 0.12 : -0.06) - (Math.sin(a) < 0 ? 0.14 : 0))); } };
aro(72, 72, 0, 4); aro(68, 20, -0.42, 3); aro(68, 22, 0.42, 3); aro(24, 68, 0.1, 3);
for (let i = 0; i < 24; i++) { const a = (TAU * i) / 24; for (let k = 66; k < 70; k++) fundo.px(ox + k * Math.cos(a), oy + k * Math.sin(a), BRONZE[1]); }
alvenaria(fundo, [194, 322, 238, H], () => true, { semente: 1313, pedra: PEDRA, fria: FRIA, base: 0.4, alto: [8, 11], largo: [10, 16], luz: (x) => 0.16 * smooth(200, 236, x) - 0.1 });
// o observatório
alvenaria(fundo, [322, 130, 398, H], () => true, { semente: 1314, pedra: PEDRA, fria: FRIA, base: 0.44, alto: [9, 12], largo: [12, 19], luz: (x) => 0.18 * smooth(346, 326, x) - 0.2 * smooth(372, 398, x) });
for (const x of [316, 350, 384]) for (let y = 236; y < H; y++) { const l = 7 + 5 * smooth(250, 350, y); for (let u = -Math.round(l); u < l; u++) fundo.px(x + 4 + u, y, tom(PEDRA, 0.56 - 0.24 * (u / l) - ((y - 236) % 13 < 1 ? 0.2 : 0) + (y < 239 ? 0.2 : 0))); }
for (const x of [340, 380]) janela(x, 152, 8, 34); janela(360, 208, 7, 24); for (const x of [336, 372]) janela(x, 268, 7, 30);
for (let x = 318; x < 402; x++) for (let v = 0; v < 8; v++) fundo.px(x, 196 + v, tom(PEDRA, (v === 0 ? 0.84 : v === 7 ? 0.14 : 0.54) - 0.003 * (x - 318)));
hera(fundo, [318, 196, 402, H], (x, y) => 0.42 * smooth(0.2, 0.7, noise2(x / 24, y / 34, 1315)) * smooth(210, 290, y) - (Math.abs(Math.abs(x - 354) - 18) < 13 && y > 262 && y < 304 ? 1 : 0), HERA, { semente: 1316, base: 0.4 });
// o anel do portal, no terraço: dois aros de bronze com os signos dos três mundos
const [ax, ay] = [42, 30];
for (let y = 0; y < 60; y++) for (let x = 8; x < 78; x++) { const u = (x + 0.5 - ax) / 23, v = (y + 0.5 - ay) / 30.5, d = Math.hypot(u, v), a = Math.atan2(v, u); if (d < 1) fundo.px(x, y, mix(hex("#0b0618"), hex("#3a1a66"), degrau(0.8 * (1 - d) * (0.6 + 0.4 * noise2(x / 6, y / 6, 1341)), 6, x, y))); else if (d < 1.3) { const f = (d - 1) / 0.3, gomo = Math.abs(((a / TAU) * 16 + 16) % 1) < 0.1; fundo.px(x, y, tom(BRONZE, clamp((f < 0.2 ? 0.86 : f > 0.8 ? 0.7 : 0.4) - (gomo ? 0.24 : 0) - 0.16 * u - 0.12 * v, 0, 0.999))); } }
for (const s of [-1, 1]) for (let y = 40; y < 60; y++) for (let k = 0; k < 7; k++) fundo.px(ax + s * (25 + k + (y - 40) * 0.2), y, tom(BRONZE, 0.66 - 0.07 * k - (y > 56 ? 0.2 : 0)));
LUZES.push([ax, ay, 30]);
// a cúpula de bronze aberta, com a luneta apontada para a constelação da coroa
const cupula = new Tela(W, H);
esculpe(cupula, elipse(360, 110, 46, 62), BRONZE, { base: 0.1, forca: 0.66, textura: (x, y) => { const u = (x + 0.5 - 360) / (46 * Math.sqrt(Math.max(0.02, 1 - ((y - 110) / 62) ** 2))); return Math.abs((Math.asin(clamp(u, -1, 1)) * 3.2) % 1) < 0.12 ? -0.16 : (y - 48) % 16 < 1 ? -0.1 : 0; } });
cupula.cada((x, y, c) => void (c && y < 112 && fundo.px(x, y, c)));
for (let y = 50; y < 108; y++) for (let x = 326; x < 360; x++) { const k = (y - 50) / 58, c = 350 - 13 * k; if (Math.abs(x - c) < 8 + 1.5 * k) fundo.px(x, y, mix(hex("#0c0a26"), LUME[1], degrau(0.5 * smooth(66, 108, y), 6, x, y))); }
for (let k = 0; k < 74; k++) { const x = 354 - k * 0.86, y = 84 - k * 0.52, r = k < 20 ? 5 : k < 50 ? 7 : 9; for (let q = -r; q <= r; q += 0.5) fundo.px(x + q * 0.52, y - q * 0.86, tom(BRONZE, 0.56 + (0.34 * q) / r - ([19, 20, 49, 50, 51, 72, 73].includes(k) ? -0.2 : 0))); }
esculpe(fundo, elipse(291, 46, 4.6, 9.4, -0.55), FRIA, { base: 0.4 });
for (let y = 36; y < 50; y++) fundo.px(360, y, BRONZE[5]); for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u, v) < 3.4) fundo.px(360 + u, 36 + v, tom(BRONZE, 0.8 - 0.07 * (u + v)));

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H);
/** Laje de pedra com moldura e dentículos. */
const laje = (x0, x1, y, s) => { for (let v = 0; v < 24; v++) for (let x = x0; x < x1; x++) { const dente = v >= 15 && v < 20; blocos.px(x, y + v, tom(PEDRA, (v === 0 ? 0.98 : v < 4 ? 0.8 : v === 4 ? 0.32 : v < 14 ? 0.62 : v === 14 ? 0.2 : dente ? ((x - x0) % 8 < 5 ? 0.6 : 0.1) : 0.42) + 0.1 * smooth(x1, x0, x) - 0.05 + 0.06 * noise2(x / 8, v / 3, s))); } };
laje(36, 96, 228, 1321); laje(0, 84, 60, 1322); laje(180, 252, 300, 1323); laje(312, 408, 108, 1324);
for (let x = 8; x < 82; x += 12) for (const [u, v] of [[0, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) blocos.px(x + u, 68 + v, BRONZE[6]);
for (let x = 44; x < 92; x += 12) for (const [u, v] of [[0, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) blocos.px(x + u, 236 + v, BRONZE[6]);
for (let x = 324; x < 402; x += 13) for (const [u, v] of [[0, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) blocos.px(x + u, 116 + v, BRONZE[6]);
// os dois pratos de bronze do planetário, com os signos gravados
for (const [y, s] of [[156, 1325], [60, 1326]]) for (let v = 0; v < 24; v++) for (let x = 168; x < 216; x++) {
  const u = (x - 191.5) / 24, borda = v < 3 || v > 20 || Math.abs(u) > 0.93, risco = !borda && v > 7 && v < 17 && rand(Math.floor((x - 168) / 3), Math.floor(v / 3), s) < 0.36 && (x - 168) % 9 < 7;
  blocos.px(x, y + v, tom(BRONZE, (v === 0 ? 0.98 : v < 3 ? 0.8 : v > 20 ? 0.3 : risco ? 0.2 : 0.56) - 0.22 * Math.abs(u + 0.3) + 0.05 * noise2(x / 5, v / 2, s)));
}
// o braço que segura o prato de cima, com os rebites
for (let v = 0; v < 12; v++) for (let x = 132; x < 168; x++) blocos.px(x, 72 + v, tom(BRONZE, (v === 0 ? 0.98 : v < 2 ? 0.8 : v > 9 ? 0.26 : 0.56) - (x % 12 === 6 && v > 3 && v < 7 ? -0.3 : 0) - (x === 132 ? 0.2 : 0)));
iluminar(blocos, 240, 130, 260, hex("#c89af0"), 0.3, { base: 0.1 });
iluminar(blocos, 340, 96, 60, hex("#ffc858"), 0.4, { base: 0.12 });
iluminar(fundo, 240, 130, 240, hex("#a07ae0"), 0.24, { base: 0.1 });

// ------------------------------------------------------------ 4. os planetas do planetário, uma estrela cadente e o mar de nuvens
const PLANETAS = [[68, 20, -0.42, 4.6, 1, 0, rampa("#12304a", "#1f5a7c", "#3c94b0", "#8ad4d8", "#e4fff4")], [68, 22, 0.42, 5.6, 1, 2.6, rampa("#4a1420", "#8a2c2c", "#cc5a38", "#f49a58", "#ffe0a8")], [40, 12, 0, 3.6, 2, 1.2, rampa("#3a2a10", "#7a5a1c", "#c49a34", "#f4d468", "#fffbd0")], [70, 70, 0, 3.4, 1, 4.4, rampa("#2a1a4a", "#4c347c", "#7e5cb0", "#b898dc", "#f0e0ff")]];
const giro = (frente) => folhaDeQuadros(32, 8, [0, 0, 160, 160], (i) => { const t = new Tela(160, 160); for (const [rx, ry, ang, r, v, f, cor] of PLANETAS) { const a = (TAU * i * v) / 32 + f, u = (rx - 1.5) * Math.cos(a), w = (ry - 1.5) * Math.sin(a); if (Math.sin(a) > 0 === frente) esculpe(t, elipse(80 + u * Math.cos(ang) - w * Math.sin(ang), 80 + u * Math.sin(ang) + w * Math.cos(ang), r, r), cor, { base: 0.1, forca: 0.95 }); } return t; });
const giroAtras = giro(false), giroFrente = giro(true);
const cadente = new Tela(64, 34); for (let k = 0; k < 56; k++) for (let g = 0; g < (k > 44 ? 2 : 1); g++) cadente.px(k, k * 0.52 + g, rgba(hex("#fff6e8"), (k / 56) ** 2)); estrela(cadente, 57, 30, 2);
const mar = (lista, sombra) => { const t = new Tela(W, H); for (const [x, base, l, a, s] of lista) nuvem((X, Y, k, q) => { const x = ((Math.floor(X) % W) + W) % W, y = Math.floor(Y), f = degrau(clamp(q / 0.3), 6, x, y); if (f > (t.ler(x, y) >>> 24) / 255) t.px(x, y, rgba(tom(NUVEM, k - sombra), f)); }, x, base, l, a, { n: 14, semente: s, claro: 0.74 }); return t; };
const nuvensLonge = mar([[40, 372, 200, 80, 1331], [170, 376, 210, 64, 1332], [310, 374, 210, 76, 1333], [440, 372, 200, 88, 1334]], 0.12), nuvensPerto = mar([[90, 392, 230, 66, 1335], [250, 396, 220, 56, 1336], [410, 392, 240, 70, 1337]], -0.06);
const flamula = folhaDeQuadros(8, 8, [0, 0, 26, 42], (i) => { const t = new Tela(26, 42), f = (TAU * i) / 8; for (let y = 0; y < 42; y++) for (let u = -10; u <= 10; u++) { if (y - 33 > Math.abs(u) * 0.8) continue; t.px(13 + u + 1.6 * Math.sin(y / 9 - f) * (y / 42), y, tom(CEU, 0.34 + 0.16 * Math.sin(u / 3 + y / 12 - f) + (Math.abs(u) > 8 || y < 2 ? 0.42 : 0))); } for (const [u, v] of [[0, 9], [-1, 12], [0, 12], [1, 12], [-4, 13], [-3, 13], [-2, 13], [2, 13], [3, 13], [4, 13], [-1, 13], [0, 13], [1, 13], [-2, 14], [-1, 14], [0, 14], [1, 14], [2, 14], [-1, 15], [0, 15], [1, 15], [-2, 16], [2, 16], [-3, 17], [3, 17], [0, 10], [0, 11]]) t.px(13 + u + 1.6 * Math.sin(v / 9 - f) * (v / 42), v + 2, BRONZE[6]); return t; });

salvarCena("2-10/2", "Observatório das Estrelas", { ceu, nuvensLonge, fundo, giroAtras, giroFrente, blocos, cadente, flamula, nuvensPerto }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "particulas", n: 40, semente: 101, area: [0, 0, 480, 300], vx: 0, vy: 0, balanco: [0, 0], tamanho: [1, 2], cores: ["ffffff", "d8f0ff", "ffe6e4"], pisca: 3 },
    { tipo: "quadros", arquivo: "cadente", quadros: 1, porSegundo: 1, em: [[-60, -20, 3]], voo: { x: 330, y: 172, dura: 0.9, pausa: 7.3 } },
    { tipo: "quadros", arquivo: "cadente", quadros: 1, porSegundo: 1, em: [[190, -34, 9]], voo: { x: 330, y: 172, dura: 0.8, pausa: 12.1 } },
    { tipo: "imagem", arquivo: "nuvensLonge", corre: 3 },
    { tipo: "quadros", arquivo: "giroAtras", quadros: 32, colunas: 8, porSegundo: 5, em: [[ox - 80, oy - 80, 0]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "ffc858", forca: 0.42, treme: 0.08, em: [...LUZES, [342, 98, 34]] },
    { tipo: "quadros", arquivo: "flamula", quadros: 8, colunas: 8, porSegundo: 7, em: [[53, 170, 0]] },
    { tipo: "quadros", arquivo: "giroFrente", quadros: 32, colunas: 8, porSegundo: 5, em: [[ox - 80, oy - 80, 0]] },
    { tipo: "imagem", arquivo: "blocos" },
  ],
  frente: [
    { tipo: "imagem", arquivo: "nuvensPerto", corre: 7 },
    { tipo: "particulas", n: 22, semente: 102, area: [0, 40, 480, 320], vx: 2, vy: -5, balanco: [10, 6], tamanho: [1, 1], cores: ["f2c0d2", "d8f0ff"], pisca: 4, halo: 6, forca: 0.7, soma: true },
  ],
});

// ============================================================ o primeiro andar: a biblioteca das estrelas
{
  const P = pisos("2-10/1"), f = new Tela(W, H), b = new Tela(W, H), janelao = vao(240, 132, 84, 92, 300), CAPAS = [rampa("#1a1030", "#3a2060", "#6a3a90", "#a86cc0"), rampa("#101a3a", "#20386a", "#3a62a0", "#7aa4d0"), rampa("#2a1020", "#5a2030", "#94383c", "#cf6a50"), rampa("#10262a", "#1f4a4a", "#3a7a6c", "#80b894"), BRONZE.slice(1, 6)];
  // a noite do outro lado da janela, com a faixa de leite e as constelações riscadas no vidro
  const noite = new Tela(W, H).cada((x, y) => tom(CEU, degrau(clamp(0.16 + 0.34 * faixaDeLeite(x, y) + 0.1 * smooth(100, 300, y)), 22, x, y))); estrelado(noite, 260, ["#ffffff", "#f2c0d2", "#ced8e4"], { semente: 2401, y1: 300, grandes: 0.12 });
  for (const lig of [[[186, 96], [204, 78], [228, 88], [246, 70], [272, 84], [284, 108]], [[196, 190], [214, 176], [240, 186], [262, 170], [288, 180]], [[210, 236], [236, 222], [262, 240]]]) lig.forEach(([x, y], i) => { if (i) cabo(noite, ...lig[i - 1], x, y, mix(CEU[6], LUME[3], 0.4)); estrela(noite, x, y, 4); });
  alvenaria(f, [0, 0, W, H], (x, y) => !janelao(x, y), { semente: 2411, pedra: PEDRA, fria: FRIA, base: 0.28, alto: [9, 12], largo: [15, 25], luz: (x, y) => 0.1 * Math.exp(-(((x - 240) / 150) ** 2)) - 0.1 * smooth(240, H, y) });
  aduelas(f, 240, 132, 84, 92, 10, 19, { semente: 2412, pedra: BRONZE, base: 0.5 }); for (let y = 36; y < 300; y++) for (let x = 154; x < 326; x++) if (janelao(x, y) && (Math.abs(x - 240) < 2 || Math.abs(x - 198) < 1 || Math.abs(x - 282) < 1 || y === 132 || y === 133 || y === 216 || y === 217)) f.px(x, y, tom(BRONZE, 0.42)); for (let v = 0; v < 8; v++) for (let x = 146; x < 334; x++) f.px(x, 300 + v, tom(BRONZE, [0.8, 0.66, 0.54, 0.4, 0.3, 0.24, 0.18, 0.1][v]));
  // estantes até o teto, dos dois lados, com livros de toda cor
  const estante = (x0, x1, s) => { for (let y = 0; y < H; y++) for (let x = x0; x < x1; x++) { const v = (y + 14) % 36, u = (x - x0) % 45; if (v < 4) f.px(x, y, tom(BRONZE, [0.6, 0.5, 0.36, 0.16][v])); else if (u < 4 || x >= x1 - 4) f.px(x, y, tom(BRONZE, 0.44 - 0.07 * (u < 4 ? u : x - x1 + 4))); else f.px(x, y, tom(PEDRA, 0.06)); }
    for (let j = 0; j < 11; j++) for (let k = 0; k * 45 < x1 - x0 - 8; k++) { let x = x0 + k * 45 + 4; const fim = Math.min(x1 - 4, x0 + (k + 1) * 45), chao2 = j * 36 + 22; for (let i = 0; x < fim - 2; i++) { const q = rand(i * 7 + k, j, s), l = 3 + Math.floor(q * 4), a = 18 + Math.floor(12 * rand(i, j + k * 13, s + 1)), r = CAPAS[Math.floor(rand(i, j + k, s + 2) * CAPAS.length)]; if (q < 0.1) { x += 7; continue; } for (let v = 0; v < a; v++) for (let u = 0; u < l && x + u < fim; u++) f.px(x + u, chao2 - 1 - v, tom(r, clamp((u === 0 ? 0.8 : u === l - 1 ? 0.3 : 0.56) - (v === a - 1 ? -0.1 : 0) + ((v === 4 || v === a - 5) && l > 3 ? 0.24 : 0)))); x += l; } } };
  estante(0, 134, 2421); estante(346, W, 2422);
  for (const [x, y0] of [[118, 40], [366, 90]]) { for (let y = y0; y < H; y++) for (const u of [0, 1, 14, 15]) f.px(x + u - Math.round((y - y0) * 0.05) * (x < 240 ? -1 : 1), y, tom(BRONZE, u % 2 ? 0.36 : 0.72)); for (let y = y0 + 8; y < H; y += 11) for (let u = 2; u < 14; u++) for (let v = 0; v < 2; v++) f.px(x + u - Math.round((y - y0) * 0.05) * (x < 240 ? -1 : 1), y + v, tom(BRONZE, 0.66 - 0.2 * v)); }
  // onde se pisa: prateleiras grossas de bronze, com luneta, globo, livros abertos e velas
  P.forEach((p, i) => { prancha(b, f, p, { madeira: BRONZE, semente: 2431 + i, corda: i === 0 || i === 2 ? undefined : BRONZE.slice(3), luz: -0.04 }); sombraDe(f, p, 0.4, 14, PEDRA[0]); });
  const globo = (x, y, r) => { for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) if (u * u + v * v < r * r) f.px(x + u, y - r - 5 + v, tom(noise2(u / 4 + x, v / 4, 2441) > 0.05 ? BRONZE.slice(3) : FRIA.slice(2), clamp(0.6 - (0.3 * u) / r - (0.3 * v) / r))); for (let a = -0.6; a < 3.6; a += 0.05) f.px(x + (r + 2) * Math.cos(a), y - r - 5 + (r + 2) * Math.sin(a), BRONZE[5]); for (let u = -4; u <= 4; u++) f.px(x + u, y - 1, BRONZE[4]); for (let v = 0; v < 4; v++) f.px(x, y - 2 - v, BRONZE[5]); };
  globo(P[0].x0 + 18, P[0].y, 11); globo(P[3].x1 - 14, P[3].y, 8); desenho(f, ["...........ooo", ".......oooobbo", "...ooobbbbbbo.", "obbbbbbbooo...", "obbbooo.k.....", ".oo....kkk....", "......k.k.k...", ".....k..k..k.."], { o: BRONZE[5], b: BRONZE[3], k: BRONZE[2] }, P[2].x0 + 44, P[2].y - 8);
  const livro = (x, y) => desenho(f, [".ww....ww.", "wwwww.wwww", "wllwwwwllw", "wwwwwwwwww", "bbbbbbbbbb"], { w: LUME[4], l: LUME[1], b: CAPAS[2][1] }, x, y - 5); livro(P[1].x0 + 44, P[1].y); livro(P[4].x0 + 48, P[4].y);
  const CHAMAS2 = [...velas(f, P[1].x0 + 14, P[1].y, [9, 6], LUME), ...velas(f, P[2].x0 + 16, P[2].y, [7, 11, 6], LUME), ...velas(f, P[4].x0 + 16, P[4].y, [10, 7], LUME), ...velas(f, P[0].x0 + 58, P[0].y, [8, 5], LUME)];
  for (const p of P) { iluminar(f, p.x0 + 24, p.y - 12, 70, hex("#ffb858"), 0.5, { base: 0.12 }); iluminar(b, p.x0 + 24, p.y - 6, 60, hex("#ffb858"), 0.3, { base: 0.1 }); }
  salvarCena("2-10/1", "Observatório das Estrelas", { noite, fundo: f, blocos: b, cadente, chama: chama(["#e09038", "#ffc858", "#ffeea4", "#fffce6"]) }, {
    atras: [
      { tipo: "imagem", arquivo: "noite" }, { tipo: "quadros", arquivo: "cadente", quadros: 1, porSegundo: 1, em: [[130, 20, 5]], voo: { x: 200, y: 110, dura: 0.8, pausa: 8.4 } },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "quadros", arquivo: "chama", quadros: 4, porSegundo: 8, em: CHAMAS2.map(([x, y], i) => [x - 2, y - 6, i * 0.31]) },
      { tipo: "luzes", cor: "ffb858", forca: 0.34, treme: 0.18, em: P.map((p) => [p.x0 + 24, p.y - 12, 50]) },
      { tipo: "particulas", soma: true, n: 34, semente: 160, area: [20, 20, 440, 320], vx: 2, vy: -4, balanco: [12, 8], tamanho: [1, 1], cores: ["fff0b8", "f2c0d2"], pisca: 5, halo: 4, forca: 0.7 },
    ],
    frente: [],
  });
}
