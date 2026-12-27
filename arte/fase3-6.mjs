// Pinta o cenário da fase 3-6: um campo de lírios-aranha vermelhos, altos como árvores, debaixo da lua.
//   node arte/fase3-6.mjs            grava as camadas em src/main/resources/cenario/3-6
//   node arte/fase3-6.mjs previa.png grava também uma prévia

import {
  clamp, curva, degrau, fbm, H, hex, iluminar, lamina, mapa, massa, mix, musgo, noise, noise2, pisos, rampa, rand, Rng, rochas, salvarCena, smooth,
  Tela, tom, W,
} from "./pincel.mjs";
import { achata, espelho } from "./encanto.mjs";
import { cascaDe, galhada, mato, pintaGalhos } from "./mata.mjs";
import { feixes, ilha } from "./pecas.mjs";

const NOITE = rampa("#05080f", "#091019", "#0d1a26", "#122634", "#183541", "#20474e", "#2b5b5c", "#3a7268");
const RELVA = rampa("#0a1a22", "#10292e", "#183d3e", "#23544e", "#336e60", "#4c8c74", "#74ac8c", "#a8ccaa");
const TERRA = rampa("#0c0a12", "#17121c", "#251b28", "#382836", "#4e3742", "#6a4a4e", "#8a6460");
const RUBRO = rampa("#340a18", "#5c1222", "#8e1e2c", "#bc3036", "#de4644", "#f4665a", "#ff9080", "#ffc0a8");
const LUA = rampa("#c8b8a0", "#e0d0b0", "#f0e4c4", "#fbf4dc", "#fffdf0"), FIO = hex("#f6cfc0"), PONTA = hex("#ee6a5a"), TINTA = hex("#1c0810");

const solido = mapa("3-6/2"), CENTRO = [252, 62];

// ------------------------------------------------------------ 1. a noite, a lua e as moitas, uma fileira atrás da outra
const ceu = new Tela(W, H).cada((x, y) => { const d = Math.hypot(x - CENTRO[0], (y - CENTRO[1]) * 1.1); return tom(NOITE, degrau(clamp(0.08 + 0.42 * smooth(230, 40, d) + 0.05 * fbm(x / 60, y / 40, 2301) - 0.06 * smooth(120, 0, y), 0, 0.999), 18, x, y)); });
for (let i = 0; i < 70; i++) { const x = rand(i, 2302) * W, y = rand(i, 2303) * 150; if (Math.hypot(x - CENTRO[0], y - CENTRO[1]) > 66) ceu.px(x, y, mix(NOITE[5], hex("#e8f4e8"), rand(i, 2304))); }
for (let y = 0; y < 130; y++) for (let x = 180; x < 330; x++) { const u = (x + 0.5 - CENTRO[0]) / 54, v = (y + 0.5 - CENTRO[1]) / 54, d = Math.hypot(u, v); if (d < 1) ceu.px(x, y, tom(LUA, degrau(clamp(0.8 - 0.3 * u - 0.24 * v - (noise2(x / 11, y / 9, 2305) > 0.28 ? 0.22 : 0) - (Math.hypot(u + 0.3, v - 0.2) < 0.2 || Math.hypot(u - 0.36, v + 0.3) < 0.13 ? 0.16 : 0) - 0.2 * d ** 4, 0, 0.999), 10, x, y))); }
/** Uma fileira de moitas redondas, com folhinhas claras desenhadas por cima, como num desenho animado. */
const fileira = (t, y0, alto, k, s, r = NOITE) => {
  const topo = new Float32Array(W).fill(H), R = new Rng(s);
  for (let i = -1; i < 26; i++) { const cx = i * 20 + R.range(-6, 6), q = R.range(12, 24), cy = y0 - alto * R.range(0, 0.5) + q * 0.5; for (let x = Math.max(0, Math.ceil(cx - q)); x < Math.min(W, cx + q); x++) topo[x] = Math.min(topo[x], cy - Math.sqrt(q * q - (x - cx) ** 2)); }
  for (let x = 0; x < W; x++) for (let y = Math.max(0, Math.round(topo[x])); y < H; y++) { const v = y - topo[x]; t.px(x, y, tom(r, clamp(k + (v < 1.5 ? 0.13 : 0) - 0.0012 * v + (noise2(x / 11, y / 7, s + 1) > 0.46 ? 0.06 : 0), 0, 0.999))); }
  for (let i = 0; i < 40; i++) { const x = R.range(4, W - 4), y = topo[Math.floor(x)] + R.range(8, 34), c = tom(r, clamp(k + 0.15, 0, 0.999)); for (const [u, v] of [[0, 0], [0, -1], [-1, -2], [1, -2], [-2, -3], [2, -3], [0, -3], [0, -4]]) t.px(x + u, y + v, c); }
};
fileira(ceu, 168, 34, 0.24, 2311); fileira(ceu, 214, 30, 0.34, 2312); fileira(ceu, 262, 26, 0.45, 2313); fileira(ceu, 316, 22, 0.56, 2314);

// ------------------------------------------------------------ 2. os lírios-aranha
/** Traço grosso ao longo de uma curva; cada ponto leva o tom dado por k(u, lado). */
const fita = (t, pontos, cor) => { const c = curva(pontos, 1.6); c.forEach(([x, y, g], i) => { const a = c[Math.max(0, i - 2)], b = c[Math.min(c.length - 1, i + 2)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / n, ny = (b[0] - a[0]) / n; for (let q = -g; q <= g; q += 0.5) t.px(x + nx * q, y + ny * q, cor(i / c.length, q / (g || 1))); }); };
/**
 * Uma flor com o meio em (x, y) e raio R: pétalas em fita, viradas para fora, e estames compridos com uma bolinha na ponta.
 * k escurece a flor, para as que ficam longe. alto é o tamanho do caule.
 */
const lirio = (t, x, y, R, semente, { k = 0, alto = 0, torto = 0 } = {}) => {
  const r = new Rng(semente), tinta = mix(TINTA, NOITE[2], k), claro = (c) => mix(c, NOITE[3], k);
  if (alto) { const pts = [[x, y + 2, R * 0.075 + 0.6], [x + torto * 0.6, y + alto * 0.4, R * 0.07 + 0.6], [x + torto, y + alto, R * 0.08 + 0.6]]; fita(t, pts.map(([a, b, g]) => [a, b, g + 1]), () => tinta); fita(t, pts, (u, q) => claro(tom(RELVA, 0.66 - 0.24 * q - 0.2 * u))); }
  const estame = (a, c) => { const s = Math.cos(a) < 0 ? -1 : 1, X = x + Math.cos(a) * c, Y = y + Math.sin(a) * c * 0.7; fita(t, [[x, y, 0.4], [x + Math.cos(a) * c * 0.6, y + Math.sin(a) * c * 0.62 + R * 0.12, 0.4], [X, Y, 0.4], [X + s * R * 0.1, Y - R * 0.3, 0.4]], () => claro(FIO)); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, -1]]) t.px(X + s * R * 0.1 + u, Y - R * 0.3 + v, claro(PONTA)); };
  for (let i = 0; i < 9; i++) estame(-Math.PI * (i / 8) * 1.24 + 0.38 + r.range(-0.08, 0.08), R * r.range(1.2, 1.46));
  const petala = (a, c, f) => {
    const s = Math.cos(a) < 0 ? -1 : 1, dx = Math.cos(a), dy = Math.sin(a) * 0.78, g = R * 0.115;
    const p = [[x + dx * R * 0.06, y + dy * R * 0.06, g * 0.5], [x + dx * c * 0.5, y + dy * c * 0.5 - R * 0.1, g], [x + dx * c * 0.86, y + dy * c * 0.86 - R * 0.02, g * 1.15], [x + dx * c + s * R * 0.05, y + dy * c + R * 0.14, g * 0.8]];
    fita(t, p.map(([u, v, w]) => [u, v, w + 1]), () => tinta); fita(t, p, (u, q) => claro(tom(RUBRO, clamp(f + 0.5 * u - 0.16 * q * s - (Math.abs(q) < 0.2 && u > 0.2 && u < 0.8 ? 0.1 : 0), 0, 0.999))));
  };
  for (let i = 0; i < 9; i++) petala(-Math.PI * (i / 8), R * r.range(0.86, 1), 0.2);
  for (let i = 0; i < 6; i++) petala(-0.2 - (Math.PI - 0.4) * (i / 5) + r.range(-0.1, 0.1), R * r.range(0.56, 0.74), 0.32);
  for (const a of [0.42, 2.72, 0.95, 2.2, 1.5]) petala(a, R * r.range(0.7, 0.86), 0.3);
  for (let i = 0; i < 6; i++) { const a = -Math.PI * ((i + 0.5) / 6), c = R * r.range(0.2, 0.36); for (let d = 0; d < c; d++) t.px(x + Math.cos(a) * d, y - R * 0.04 + Math.sin(a) * d, claro(hex("#ffd9a8"))); t.px(x + Math.cos(a) * c, y - R * 0.04 + Math.sin(a) * c, claro(hex("#fff2d0"))); }
};
for (const [x, y, R, s, k] of [[36, 250, 15, 1, 0.55], [96, 226, 13, 2, 0.6], [206, 238, 14, 3, 0.58], [330, 224, 13, 4, 0.6], [386, 244, 15, 5, 0.55], [452, 222, 14, 6, 0.6], [160, 272, 16, 7, 0.42], [300, 268, 16, 8, 0.42], [424, 280, 17, 9, 0.4], [74, 288, 17, 10, 0.4]]) lirio(ceu, x, y, R, 2320 + s, { k, alto: H - y, torto: 8 * (rand(s, 2319) - 0.5) });

const fundo = new Tela(W, H);
for (const [x, y, R, s, tr] of [[388, 168, 40, 1, 14], [92, 100, 32, 2, -16], [222, 206, 30, 3, 12], [444, 268, 34, 4, -10], [26, 268, 32, 5, 8], [330, 210, 24, 6, -8], [192, 318, 28, 7, 6]]) lirio(fundo, x, y, R, 2340 + s, { alto: H - y + 4, torto: tr, k: s === 6 ? 0.2 : 0.06 });

// ------------------------------------------------------------ 3. o que é sólido: torrões de terra com relva por cima
const blocos = new Tela(W, H), viva = massa(solido, { semente: 2351, lado: 1.6, desce: 6, come: 1.6 }), dentro = (x, y) => viva.acima(x, y) > 0;
rochas(blocos, [0, 20, W, H], dentro, { semente: 2352, pedra: TERRA, tam: [15, 11], base: 0.54, luz: (x, y) => 0.16 * smooth(8, 1, viva.acima(x, y)) - 0.2 * smooth(7, 1, viva.abaixo(x, y)) });
const flores = new Tela(W, H), RAIZ = tom(TERRA, 0.5);
for (const [x0, x1, y] of [[252, 288, 300], [144, 180, 240], [36, 72, 204], [168, 336, 96], [408, 444, 48]]) {
  musgo(blocos, x0, x1, y, RELVA, { semente: 2360 + x0, grosso: 5, sobe: 0, fios: 0, luz: () => 0.04 });
  for (let x = x0; x < x1; x++) { const n = 5 + 4 * Math.abs(noise(x / 5, 2361 + x0)); for (let v = 0; v < n; v++) blocos.px(x, y + v, tom(RELVA, clamp(0.92 - 0.1 * v, 0, 0.999))); blocos.px(x, y + Math.ceil(n), TINTA); }
  mato(flores, x0 + 2, x1 - 2, () => y - 1, 10, (k) => tom(RELVA, 0.5 + 0.42 * k), { semente: 2370 + x0, falha: 0.5, tufo: 7 });
  for (let i = 0; i < (x1 - x0) / 15; i++) { const x = x0 + 6 + rand(i, x0, 2371) * (x1 - x0 - 12), c = 8 + 18 * rand(i, x0, 2372), d = 6 * (rand(i, x0, 2373) - 0.5); for (let v = 0; v < c; v++) fundo.px(x + d * Math.sin(v / 6 + i), y + 24 + v, v > c - 5 ? TERRA[2] : RAIZ); }
}
for (const [x, y, R, s, a] of [[180, 82, 11, 1, 14], [324, 80, 12, 2, 16], [154, 224, 11, 3, 16], [46, 186, 11, 4, 18], [278, 284, 10, 5, 16], [434, 32, 10, 6, 16]]) lirio(flores, x, y, R, 2380 + s, { alto: a, torto: 2 });
iluminar(blocos, CENTRO[0], CENTRO[1], 230, hex("#e8e0b8"), 0.34, { base: 0.1 }); iluminar(fundo, CENTRO[0], CENTRO[1], 200, hex("#e8e0b8"), 0.2, { base: 0.06 });

// ------------------------------------------------------------ 4. as flores da frente, enormes, e as pétalas que o vento leva
const moldura = new Tela(W, H);
lirio(moldura, 40, 352, 46, 2391, { alto: 20 }); lirio(moldura, 448, 356, 50, 2392, { alto: 20 }); lirio(moldura, 118, 372, 34, 2393, {}); lirio(moldura, 382, 374, 32, 2394, {});
mato(moldura, 0, W, () => H, 22, (k) => tom(RELVA, 0.1 + 0.34 * k), { semente: 2395, falha: 0.36, tufo: 21 });

salvarCena("3-6/2", "Campo dos Lírios", { ceu, fundo, blocos, flores, moldura }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "luzes", cor: "f0e4c4", forca: 0.3, treme: 0.04, em: [[CENTRO[0], CENTRO[1], 120]] },
    { tipo: "particulas", n: 26, semente: 181, area: [0, 150, 480, 200], vx: 2, vy: -4, balanco: [12, 8], tamanho: [1, 2], cores: ["d8f07c", "a8ccaa"], pisca: 2.4, halo: 7, forca: 0.9 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "flores" },
  ],
  frente: [
    { tipo: "particulas", n: 26, semente: 182, area: [-20, -10, 520, 380], vx: -16, vy: 12, balanco: [14, 6], tamanho: [1, 3], cores: ["de4644", "f4665a", "bc3036"], pisca: 0 },
    { tipo: "imagem", arquivo: "moldura" },
  ],
});

// ============================================================ o primeiro andar: debaixo dos lírios, onde as hastes bebem
{
  const P = pisos("3-6/1"), NIVEL = 318, b = new Tela(W, H), flor = new Tela(W, H); fundo.cada(() => 0);
  ceu.cada((x, y) => tom(NOITE, degrau(clamp(0.06 + 0.5 * Math.exp(-(((x - 180) / 150) ** 2) - ((y - 20) / 190) ** 2) + 0.12 * smooth(200, NIVEL, y) + 0.06 * fbm(x / 60, y / 40, 2401), 0, 0.999), 18, x, y)));
  const raio = feixes([210, -60], [[1.2, 0.1, 0.5], [1.5, 0.14, 0.7], [1.86, 0.1, 0.5], [2.2, 0.08, 0.36]], hex("#e8e0b8"), { alcance: 460, forca: 0.2, semente: 2402 });
  // as hastes dos lírios, grossas como troncos: as de longe quase da cor da noite
  const haste = (t, x, l, torto, s, k, r = RELVA) => fita(t, [[x, H + 6, l * 1.16], [x + torto * 0.5, 250, l], [x + torto, 130, l * 0.94], [x + torto * 0.6, -10, l * 0.86]], (u, q) => mix(tom(r, clamp(0.44 - 0.34 * q + 0.14 * (Math.abs((q * 3 + 9) % 1) < 0.2 ? -1 : 0) + 0.2 * smooth(0.4, 1, u), 0, 0.999)), NOITE[3], k));
  for (const [x, l, d, s] of [[30, 5, 10, 1], [92, 4, -12, 2], [150, 5, 14, 3], [206, 4, -8, 4], [276, 5, 12, 5], [336, 4, -14, 6], [398, 5, 10, 7], [456, 4, -8, 8]]) haste(ceu, x, l, d, s, 0.66);
  for (const [x, l, d, s] of [[116, 10, 26, 1], [322, 11, -28, 2], [470, 13, -14, 3], [-6, 12, 14, 4]]) haste(fundo, x, l, d, s, 0.1);
  for (const [x, y, a, c, k] of [[132, 170, 0.5, 74, 0], [128, 96, 2.7, 62, 0], [306, 120, 2.6, 70, 0], [302, 60, 0.4, 60, 0], [462, 250, 3.6, 64, 0], [6, 200, -0.4, 70, 0], [118, 250, 2.9, 60, 0.05], [318, 286, 0.3, 60, 0.05]]) lamina((X, Y, t) => fundo.px(X, Y, tom(RELVA, clamp(0.16 + 0.66 * t - k, 0, 0.999))), x, y, a, c, 13, 0.5, 0.3);
  // raízes que descem do teto e bebem na água
  for (const [x, a, c, r, s] of [[60, 1.5, 70, 7, 1], [250, 1.66, 60, 6, 2], [370, 1.5, 80, 8, 3], [180, 1.6, 40, 5, 4]]) pintaGalhos(fundo, galhada(x, -10, a, c, r, { semente: 2420 + s, nivel: 4, abre: 0.5, torto: 0.3 }), cascaDe(TERRA, { semente: 2420 + s, lado: -1, base: 0.4 }));
  P.forEach((p, i) => { ilha(b, fundo, p, { pedra: TERRA, topo: RELVA, semente: 2430 + i, ponta: p.y > 280 ? 0 : 26, claro: 0.54, franja: 6 }); mato(flor, p.x0 + 2, p.x1 - 2, () => p.y - 1, 10, (k) => tom(RELVA, 0.5 + 0.42 * k), { semente: 2440 + i, falha: 0.5, tufo: 7 }); });
  for (const [i, u, s, a] of [[0, 26, 1, 16], [2, 12, 2, 18], [3, 50, 3, 14], [5, 11, 4, 18]]) lirio(flor, P[i].x0 + u, P[i].y - a, 11, 2450 + s, { alto: a, torto: 2 });
  iluminar(fundo, 200, 0, 260, hex("#e8e0b8"), 0.3, { base: 0.06 }); iluminar(b, 200, 0, 300, hex("#e8e0b8"), 0.34, { base: 0.1 });
  // a água, com folhas redondas boiando e os lírios que caíram
  const agua = new Tela(W, H), cena = achata(ceu, fundo, b, flor); espelho(agua, NIVEL, H, (x, y) => cena.ler(x, y), NOITE, { semente: 2461, forca: 0.66, treme: 2 });
  for (const [x, y, r] of [[120, 330, 26], [186, 344, 34], [300, 336, 24], [352, 350, 36], [440, 332, 22], [40, 348, 30]]) for (let v = -r * 0.26; v < r * 0.26; v++) for (let u = -r; u < r; u++) { const d = Math.hypot(u / r, v / (r * 0.26)), an = Math.atan2(v * 3.8, u); if (d < 1 && !(an > 0.3 && an < 0.7)) agua.px(x + u, y + v, tom(RELVA, clamp((d > 0.86 ? 0.74 : 0.42) - 0.1 * (v / (r * 0.26)) + (Math.abs(Math.sin(an * 5)) < 0.12 ? 0.14 : 0), 0, 0.999))); }
  for (const [x, y, R, s] of [[190, 338, 13, 1], [354, 344, 14, 2]]) lirio(agua, x, y, R, 2465 + s, {});
  salvarCena("3-6/1", "Campo dos Lírios", { ceu, raio, fundo, blocos: b, flores: flor, agua }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "raio", soma: true, pulso: [0.6, 1, 6] }, { tipo: "imagem", arquivo: "agua" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "imagem", arquivo: "flores" },
    ],
    frente: [
      { tipo: "particulas", n: 34, semente: 183, area: [0, 60, 480, 270], vx: 3, vy: -4, balanco: [14, 9], tamanho: [1, 2], cores: ["d8f07c", "f4ffb0", "a8ccaa"], pisca: 2.4, halo: 8, forca: 0.9 },
      { tipo: "particulas", n: 12, semente: 184, area: [-20, -10, 520, 340], vx: -10, vy: 14, balanco: [14, 6], tamanho: [1, 3], cores: ["de4644", "f4665a", "bc3036"], pisca: 0 },
    ],
  });
}
