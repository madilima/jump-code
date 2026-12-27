// Pinta o cenário da fase 2-2: um bosque de árvores retorcidas em volta de uma clareira verde, com alguém à espreita.
//   node arte/fase2-2.mjs            grava as camadas em src/main/resources/cenario/2-2
//   node arte/fase2-2.mjs previa.png grava também uma prévia

import {
  aoLongo, casca as pintaCasca, cipo, clamp, degrau, fbm, folhaDeQuadros, H, hera, hex, iluminar, mapa, massa, mix, moita, musgo, noise, noise2,
  pisos, rampa, rand, rgba, salvarCena, smooth, Tela, tom, W,
} from "./pincel.mjs";
import { cascaDe, fileira, galhada, mato, pintaGalhos, tora } from "./mata.mjs";
import { disco, sombraDe } from "./pecas.mjs";

const AR = rampa("#0c2f3a", "#114049", "#175459", "#1e6a69", "#28827b", "#389c8c", "#51b79d", "#77d3b0", "#a5eac6", "#d2fadf");
const CASCA = rampa("#03060d", "#070d17", "#0c1622", "#122230", "#1a303f", "#26434f", "#37595f", "#527a74", "#7fa890");
const TERRA = rampa("#03060c", "#070d15", "#0d1720", "#14222b", "#1e3138", "#2d4648");
const FERRUGEM = rampa("#1a1a20", "#33282a", "#573b34", "#86553f", "#b8794f", "#e0a46c");
const MUSGO = rampa("#08161a", "#0f2a2a", "#1a4540", "#2a6656", "#43906f", "#74be8c", "#b4e6ae");
const FOGO = rampa("#1b5a4e", "#36a585", "#8af0c0", "#ecfff0");

const solido = mapa("2-2/1"), LUZ = [292, 186];

// ------------------------------------------------------------ 1. a clareira e as árvores que somem na névoa
const claro = (x, y) => clamp(1.02 - Math.hypot((x - LUZ[0]) / 250, (y - LUZ[1]) / 215) + 0.1 * fbm(x / 34, y / 52, 401) + 0.07 * noise(x / 9, 402) * smooth(330, 120, y));
const ceu = new Tela(W, H).cada((x, y) => tom(AR, degrau(clamp(0.12 + 0.86 * claro(x, y), 0, 0.999), 22, x, y)));
const nevoa = (k) => (u, v, x, y) => tom(AR, degrau(clamp(0.12 + 0.86 * claro(x, y) - k - 0.03 * u, 0, 0.999), 20, x, y));
const mata = new Tela(W, H);
fileira(mata, nevoa(0.14), { semente: 41, n: 15, base: 322, raio: [4, 7], comp: [80, 130], nivel: 4 });
fileira(mata, nevoa(0.29), { semente: 42, n: 9, base: 340, raio: [7, 11], comp: [80, 130], nivel: 5, pula: (x) => x > 236 && x < 330 });
mato(mata, 0, W, () => H, 42, (k, x, y) => nevoa(0.32)(0, 0, Math.round(x), Math.round(y)), { semente: 403, falha: 0.05, tufo: 26 });
fileira(mata, nevoa(0.45), { semente: 43, n: 5, base: 366, raio: [11, 15], comp: [90, 130], nivel: 5, pula: (x) => x > 210 && x < 372 });

// ------------------------------------------------------------ 2. atrás: a árvore gigante, a do canto e a do oco
const fundo = new Tela(W, H), casca = (s, lado, base = 0.24) => cascaDe(CASCA, { semente: s, lado, base, forca: 0.24 });
const parte = (g, s, lado, base) => pintaGalhos(fundo, g, casca(s, lado, base));
// a copa quebrada da gigante e as raízes que descem até sumir
parte([...galhada(196, 112, -2.05, 74, 15, { semente: 411, nivel: 6, torto: 0.7 }), ...galhada(226, 108, -0.95, 66, 13, { semente: 412, nivel: 6, torto: 0.7 }), ...galhada(212, 104, -1.55, 60, 10, { semente: 413, nivel: 5, torto: 0.6 })], 414, 1, 0.2);
for (const [x, a, c, r, s] of [[186, 2.3, 96, 11, 1], [200, 1.85, 104, 12, 2], [218, 1.45, 112, 12, 3], [234, 1.0, 100, 11, 4], [210, 1.62, 90, 9, 5]]) parte(galhada(x, 236, a, c, r, { semente: 420 + s, nivel: 3, abre: 0.4, torto: 0.45 }), 415, 1, 0.16);
// a do canto direito, que segura o barranco, e a da esquerda, com o oco
parte(galhada(470, 372, -1.66, 150, 26, { semente: 431, nivel: 5, torto: 0.35 }), 432, -1, 0.2);
parte(galhada(4, 380, -1.52, 170, 30, { semente: 433, nivel: 5, torto: 0.3 }), 434, 1, 0.2);
parte(galhada(20, 44, 0.1, 90, 8, { semente: 435, nivel: 4, torto: 0.5 }), 436, 1, 0.22);
for (let y = 190; y < 240; y++) for (let x = 0; x < 34; x++) { const d = Math.hypot((x + 3) / 31, (y - 222) / 31) + 0.05 * noise(y / 4 + x / 6, 437); if (d < 1 && y < 240) fundo.px(x, y, d > 0.86 ? tom(CASCA, 0.62) : mix(hex("#020409"), hex("#123a3c"), degrau(0.7 * smooth(20, 0, x) * smooth(196, 232, y), 6, x, y))); }

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), viva = massa(solido, { semente: 441, lado: 2.2, desce: 4, come: 2 });
const gigante = cascaDe(CASCA, { semente: 442, lado: 1, base: 0.3, forca: 0.3 });
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    if (!viva.acima(x, y)) continue;
    const a = viva.acima(x, y), b = viva.abaixo(x, y);
    if (x >= 176 && x < 244 && y >= 90 && y < 256) blocos.px(x, y, gigante((x - 210) / 31, a < 5 ? -0.5 : 0, x, y, 14));
    else if (x > 400) blocos.px(x, y, tom(TERRA, 0.8 - 0.55 * smooth(0, 22, a) + 0.16 * noise2(x / 5, y / 3, 443) + (rand(x >> 1, y >> 1, 444) < 0.05 ? 0.24 : 0)));
    else { const v = clamp((a - b) / (a + b)), risca = noise2(x / 15, (y + 3 * noise(x / 12, 445)) / 2, 446); blocos.px(x, y, tom(CASCA, 0.5 - 0.3 * v + (risca < -0.2 ? -0.14 : risca > 0.26 ? 0.1 : 0) + (a < 2 ? 0.16 : 0))); }
  }
// nós e um olho antigo na casca da gigante
for (const [cx, cy, r] of [[204, 206, 9], [222, 130, 6]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x / 0.62, y) / r; if (d < 1) blocos.px(cx + x, cy + y, tom(CASCA, d < 0.45 ? 0.03 : 0.2 + 0.4 * ((d * 5) % 1 > 0.5 ? 1 : 0))); }
// raízes finas que caem do barranco e do galho
for (const [x, y, c, s] of [[414, 238, 26, 1], [430, 239, 40, 2], [447, 238, 30, 3], [466, 239, 46, 4], [262, 324, 24, 5], [286, 323, 34, 6], [316, 324, 22, 7], [20, 60, 26, 8], [56, 59, 20, 9]]) parte(galhada(x, y, 1.57, c, 1.8, { semente: 450 + s, nivel: 2, torto: 0.5, abre: 0.4 }), 451, 1, 0.24);
for (const [x, y, a, c, s] of [[300, 146, -0.7, 34, 1], [308, 164, 0.5, 26, 2], [282, 144, -1.7, 22, 3]]) pintaGalhos(fundo, galhada(x, y, a, c, 3, { semente: 460 + s, nivel: 3, torto: 0.7 }), casca(461, -1, 0.26), (X, Y) => !solido(X, Y));
iluminar(blocos, LUZ[0], LUZ[1], 190, hex("#5be8c0"), 0.5, { base: 0.14 });
musgo(blocos, 252, 336, () => 300, MUSGO, { semente: 471, grosso: 3, fios: 0.2 });
musgo(blocos, 240, 310, () => 144, MUSGO, { semente: 472, grosso: 2.4, fios: 0.22 });
musgo(blocos, 408, W, () => 216, MUSGO, { semente: 473, grosso: 4, sobe: 2 });
musgo(blocos, 182, 238, () => 96, MUSGO, { semente: 474, grosso: 3 });
musgo(blocos, 0, 82, () => 36, MUSGO, { semente: 475, grosso: 2.6, fios: 0.2 });
musgo(blocos, 0, 58, () => 240, MUSGO, { semente: 476, grosso: 2.6, fios: 0.14 });
hera(blocos, [178, 100, 242, 250], (x, y) => 0.4 * smooth(0.15, 0.7, noise(x / 11, 477)) * smooth(250, 110, y), MUSGO, { semente: 478, base: 0.34 });

const relva = new Tela(W, H);
mato(relva, 408, W, () => 217, 15, (k) => tom(FERRUGEM, 0.15 + 0.75 * k), { semente: 481, falha: 0.3 });
mato(relva, 254, 334, () => 301, 10, (k) => tom(FERRUGEM, 0.1 + 0.7 * k), { semente: 482, falha: 0.5 });
const perto = new Tela(W, H);
mato(perto, 0, W, () => H + 3, 30, (k) => tom(CASCA, 0.04 + 0.2 * k), { semente: 483, falha: 0.15, tufo: 24 });

// ------------------------------------------------------------ 4. o vulto encapuzado, que ora está lá, ora não
const vulto = new Tela(26, 62);
for (let y = 0; y < 62; y++) {
  const l = y < 11 ? 5.4 * Math.sqrt(1 - ((y - 7) / 8) ** 2) : 5 + 5.6 * smooth(11, 24, y) + 2.4 * smooth(30, 62, y) + 0.8 * noise(y / 5, 491);
  for (let x = Math.ceil(13 - l); x < 13 + l; x++) vulto.px(x, y, rgba(tom(CASCA, x > 13 + l - 2 ? 0.3 : 0.08), y > 50 ? degrau(smooth(62, 50, y), 5, x, y) : 1));
}
for (const x of [10, 15]) vulto.px(x, 8, FOGO[2]);

salvarCena("2-2/1", "Bosque do Vulto", { ceu, mata, vulto, fundo, blocos, relva, perto }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "luzes", cor: "7dffd0", forca: 0.3, treme: 0.04, em: [[LUZ[0], LUZ[1], 150]] },
    { tipo: "imagem", arquivo: "mata" },
    { tipo: "imagem", arquivo: "vulto", x: 352, y: 268, pulso: [-0.8, 1, 13] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "relva" },
  ],
  frente: [
    { tipo: "particulas", n: 26, semente: 21, area: [0, 40, 480, 310], vx: 2, vy: -3, balanco: [16, 9], tamanho: [1, 2], cores: ["b9ffd8", "7dffd0"], pisca: 3, halo: 8, forca: 0.8, soma: true },
    { tipo: "imagem", arquivo: "perto" },
  ],
});

// ============================================================ o segundo andar: a copa e a lua
{
  const P = pisos("2-2/2"), [alto, meio, direita, galho, baixo] = P, f = new Tela(W, H), b = new Tela(W, H), perto2 = new Tela(W, H), lua = [168, 122, 62];
  const claro2 = (x, y) => clamp(1.04 - Math.hypot((x - lua[0]) / 270, (y - lua[1]) / 230) + 0.1 * fbm(x / 34, y / 52, 1501));
  f.cada((x, y) => tom(AR, degrau(clamp(0.02 + 0.74 * claro2(x, y), 0, 0.999), 22, x, y))); disco(f, lua[0], lua[1], lua[2], AR.slice(5), { semente: 1502, halo: 2.2, forca: 0.5, manchas: 0.16 });
  const vapor = (k) => (u, v, x, y) => tom(AR, degrau(clamp(0.1 + 0.8 * claro2(x, y) - k - 0.03 * u, 0, 0.999), 20, x, y));
  for (const [x, y, a, c, r, s] of [[-10, 350, -0.9, 90, 12, 1511], [330, 380, -1.7, 110, 15, 1512], [490, 300, -2.4, 90, 13, 1513], [200, 390, -1.5, 90, 11, 1514], [60, -10, 0.9, 60, 9, 1515]]) pintaGalhos(f, galhada(x, y, a, c, r, { semente: s, nivel: 6, abre: 0.6 }), vapor(0.22));
  // o vulto que olha de longe: dois olhos no escuro da copa
  moita((x, y, k) => f.px(x, y, tom(CASCA, 0.02 + 0.1 * k)), 430, 262, 60, 44, { n: 60, semente: 1521, tufo: [7, 12] });
  for (const x of [418, 440]) for (let v = -5; v <= 5; v++) for (let u = -6; u <= 6; u++) if ((u / 6) ** 2 + (v / (3.6 + 0.2 * u * (x < 430 ? -1 : 1))) ** 2 < 1) f.px(x + u, 254 + v, Math.abs(u) < 1.5 ? CASCA[0] : tom(FOGO, 0.9 - 0.06 * Math.abs(v)));
  // a árvore grande continua para cima, e dela saem os galhos em que se pisa
  const grosso = (pontos, s, claridade = 0) => pintaCasca(f, [0, 0, W, H], aoLongo(pontos), CASCA, { semente: s, claro: (u) => 0.52 - 0.42 * u + claridade, luz: (x, y) => 0.1 * claro2(x, y) - 0.12 * smooth(200, H, y) });
  grosso([[286, 176, 22], [330, 130, 18], [372, 96, 13], [420, 58, 10], [470, 44, 9]], 1531); grosso([[300, 240, 22], [352, 214, 16], [398, 190, 13]], 1532); grosso([[258, 300, 20], [206, 330, 15], [160, 334, 12]], 1533); grosso([[250, 90, 18], [212, 46, 12], [150, 22, 8], [92, 18, 5]], 1534);
  grosso([[292, H + 12, 86], [282, 280, 66], [276, 190, 52], [262, 96, 40], [270, -14, 34]], 1535, 0.02); parte2(galhada(276, 20, -0.6, 60, 9, { semente: 1536, nivel: 5 })); parte2(galhada(250, 40, -2.4, 60, 8, { semente: 1537, nivel: 5 })); parte2(galhada(440, 40, -1.2, 40, 6, { semente: 1538, nivel: 4 }));
  function parte2(g) { pintaGalhos(f, g, cascaDe(CASCA, { semente: 1539, lado: -1, base: 0.26, forca: 0.3 })); }
  hera(f, [220, 60, 340, H], (x, y) => 0.5 * noise2(x / 22, y / 34, 1541) - 0.06, MUSGO, { semente: 1542, base: 0.34 });
  P.forEach((p, i) => { tora(b, [p.x0, p.y, p.x1, p.base], CASCA, FERRUGEM, { semente: 1551 + i, lado: -1, pontas: [p.x0 < 280 && p !== galho && p !== meio, p.x1 > 300 || p === baixo || p === meio] }); musgo(b, p.x0, p.x1, p.y, MUSGO, { semente: 1561 + i, grosso: 3, fios: 0.16 }); sombraDe(f, p, 0.4, 12, CASCA[0]); });
  for (const [x, y, s] of [[p0(alto), alto.base, 1], [p0(galho), galho.base, 2], [p0(baixo), baixo.base, 3]]) for (let k = 0; k < 3; k++) cipo(f, x + k * 13, y - 1, 16 + 30 * rand(s, k), MUSGO, s * 9 + k, 0.5);
  function p0(p) { return p.x0 + 8; }
  for (const [x, y, rx, ry, s] of [[0, 0, 80, 30, 1571], [476, 0, 60, 22, 1572], [0, H, 70, 40, 1573], [470, H + 4, 70, 40, 1574], [250, -8, 90, 16, 1575]]) moita((X, Y, k) => perto2.px(X, Y, tom(CASCA, 0.02 + 0.13 * k)), x, y, rx, ry, { n: Math.round(rx * 0.9), semente: s, tufo: [6, 11] });
  salvarCena("2-2/2", "Bosque do Vulto", { fundo: f, blocos: b, perto: perto2, coruja: folhaDeQuadros(10, 10, [0, 0, 20, 22], (i) => { const t = new Tela(20, 22); esculpeCoruja(t, i); return t; }) }, {
    atras: [
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "particulas", soma: true, n: 26, semente: 144, area: [20, 40, 440, 300], vx: 2, vy: -3, balanco: [18, 12], tamanho: [1, 2], cores: ["a5eac6", "d2fadf"], pisca: 5, halo: 7, forca: 0.7 },
      { tipo: "quadros", arquivo: "coruja", quadros: 10, porSegundo: 1.4, em: [[96, 4, 0]] }, { tipo: "imagem", arquivo: "blocos" },
    ],
    frente: [{ tipo: "imagem", arquivo: "perto" }],
  });
  function esculpeCoruja(t, i) { for (let y = 0; y < 22; y++) for (let x = 0; x < 20; x++) { const u = (x - 9.5) / (y < 9 ? 7.4 : 6.6 - (y - 9) * 0.1), v = (y - 11) / 10.4, orelha = y < 4 && (Math.abs(Math.abs(x - 9.5) - 5.5) < 2.2 - y * 0.2 || y > 2); if (u * u + v * v < 1 && (y > 3 || orelha)) t.px(x, y, tom(CASCA, clamp(0.44 - 0.16 * u - 0.1 * v + (y > 10 && (x + y) % 4 === 0 ? 0.12 : 0)))); } const fecha = i === 7; for (const x of [6, 13]) for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) if (Math.hypot(u, v) < 2.6) t.px(x + u, 7 + v, fecha ? CASCA[2] : Math.hypot(u - (i < 4 ? 0 : 0.6), v) < 1.1 ? CASCA[0] : tom(FOGO, 0.95)); t.px(9, 10, FERRUGEM[4]); t.px(10, 10, FERRUGEM[3]); }
}
