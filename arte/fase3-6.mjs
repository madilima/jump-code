// Pinta o cenário da fase 3-6: um campo de lírios-aranha vermelhos, altos como árvores, debaixo da lua.
//   node arte/fase3-6.mjs            grava as camadas em src/main/resources/cenario/3-6
//   node arte/fase3-6.mjs previa.png grava também uma prévia

import {
  H, Rng, Tela, W, clamp, curva, degrau, fbm, hex, iluminar, mapa, massa, mix, musgo, noise, noise2, rampa, rand, rochas, salvarCena, smooth, tom,
} from "./pincel.mjs";
import { mato } from "./mata.mjs";

const NOITE = rampa("#05080f", "#091019", "#0d1a26", "#122634", "#183541", "#20474e", "#2b5b5c", "#3a7268");
const RELVA = rampa("#0a1a22", "#10292e", "#183d3e", "#23544e", "#336e60", "#4c8c74", "#74ac8c", "#a8ccaa");
const TERRA = rampa("#0c0a12", "#17121c", "#251b28", "#382836", "#4e3742", "#6a4a4e", "#8a6460");
const RUBRO = rampa("#340a18", "#5c1222", "#8e1e2c", "#bc3036", "#de4644", "#f4665a", "#ff9080", "#ffc0a8");
const LUA = rampa("#c8b8a0", "#e0d0b0", "#f0e4c4", "#fbf4dc", "#fffdf0"), FIO = hex("#f6cfc0"), PONTA = hex("#ee6a5a"), TINTA = hex("#1c0810");

const solido = mapa("3-6"), CENTRO = [252, 62];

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
for (const [x0, x1, y] of [[264, 348, 300], [120, 168, 240], [0, 60, 168], [168, 336, 96], [408, 480, 36]]) {
  musgo(blocos, x0, x1, y, RELVA, { semente: 2360 + x0, grosso: 5, sobe: 0, fios: 0, luz: () => 0.04 });
  for (let x = x0; x < x1; x++) { const n = 5 + 4 * Math.abs(noise(x / 5, 2361 + x0)); for (let v = 0; v < n; v++) blocos.px(x, y + v, tom(RELVA, clamp(0.92 - 0.1 * v, 0, 0.999))); blocos.px(x, y + Math.ceil(n), TINTA); }
  mato(flores, x0 + 2, x1 - 2, () => y - 1, 10, (k) => tom(RELVA, 0.5 + 0.42 * k), { semente: 2370 + x0, falha: 0.5, tufo: 7 });
  for (let i = 0; i < (x1 - x0) / 15; i++) { const x = x0 + 6 + rand(i, x0, 2371) * (x1 - x0 - 12), c = 8 + 18 * rand(i, x0, 2372), d = 6 * (rand(i, x0, 2373) - 0.5); for (let v = 0; v < c; v++) fundo.px(x + d * Math.sin(v / 6 + i), y + 24 + v, v > c - 5 ? TERRA[2] : RAIZ); }
}
for (const [x, y, R, s, a] of [[180, 82, 11, 1, 14], [324, 80, 12, 2, 16], [134, 224, 11, 3, 16], [22, 150, 12, 4, 18], [336, 284, 11, 5, 16], [460, 20, 12, 6, 16]]) lirio(flores, x, y, R, 2380 + s, { alto: a, torto: 2 });
iluminar(blocos, CENTRO[0], CENTRO[1], 230, hex("#e8e0b8"), 0.34, { base: 0.1 }); iluminar(fundo, CENTRO[0], CENTRO[1], 200, hex("#e8e0b8"), 0.2, { base: 0.06 });

// ------------------------------------------------------------ 4. as flores da frente, enormes, e as pétalas que o vento leva
const moldura = new Tela(W, H);
lirio(moldura, 40, 352, 46, 2391, { alto: 20 }); lirio(moldura, 448, 356, 50, 2392, { alto: 20 }); lirio(moldura, 118, 372, 34, 2393, {}); lirio(moldura, 382, 374, 32, 2394, {});
mato(moldura, 0, W, () => H, 22, (k) => tom(RELVA, 0.1 + 0.34 * k), { semente: 2395, falha: 0.36, tufo: 21 });

salvarCena("3-6", "Campo dos Lírios", { ceu, fundo, blocos, flores, moldura }, {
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
