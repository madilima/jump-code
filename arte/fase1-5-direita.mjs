// Pinta a sala secreta à direita da quinta fase: um vale de cerejeiras com uma ponte em arco, onde mora um mago.
//   node arte/fase1-5-direita.mjs            grava as camadas em src/main/resources/cenario/1-5-direita
//   node arte/fase1-5-direita.mjs previa.png grava também uma prévia

import {
  H, Rng, TAU, Tela, W, aduelas, alvenaria, aoLongo, casca, clamp, degrau, desenho, fbm, folhaDeQuadros, hera, hex, iluminar, lamina,
  mapa, massa, mix, moita, musgo, noise, noise2, nuvem, pinheiro, rampa, rand, rgba, rochas, salvarCena, smooth, tom, vao,
} from "./pincel.mjs";

const CEU = rampa("#56708a", "#64839a", "#7593a3", "#8aa0a8", "#a2a4ac", "#b9a2ab", "#cd9da6", "#dd9a9c", "#eba898", "#f6c0a4");
const NUVEM = rampa("#b57f98", "#cc8c98", "#de9b98", "#ecae9a", "#f6c4a2", "#fddcb4");
const LONGE = rampa("#5a5276", "#675d82", "#766a8d", "#877797", "#9b87a1", "#b19aab");
const MATA = rampa("#2c2c4c", "#3b3a5c", "#4b496b", "#5e597a", "#746c89");
const TIJOLO = rampa("#1c0820", "#2c1130", "#3d1a3d", "#50264a", "#653757", "#7b4b66", "#946477", "#b18089", "#cfa19f", "#ecc8b8");
const FLOR = rampa("#3d1135", "#5a1d49", "#7c2f5f", "#9d4574", "#bd6088", "#d9809c", "#eda2b0", "#f9c6c6", "#ffe6de");
const TRONCO = rampa("#1f0a24", "#331436", "#4a2148", "#62335a", "#7d4a6c", "#9b6880", "#bb8c98");
const VERDE = rampa("#13202e", "#1d3340", "#2a494f", "#3c625e", "#547d6e", "#739a80", "#9bb896", "#c6d5b2");
const PEDRA = rampa("#170a20", "#261530", "#372441", "#4a3653", "#614c67", "#7a657c", "#968194", "#b5a2ad", "#d6c7c6");
const OURO = rampa("#7a4a24", "#c98d3a", "#ffd571", "#fff4c4");

const solido = mapa("1-5-direita/1"), chao = massa(solido, { semente: 35, lado: 1.4, desce: 3, come: 2.5 });

// ------------------------------------------------------------ 1. o céu, a lua e o vale
const ceu = new Tela(W, H).cada((x, y) => {
  const dentro = Math.hypot(x + 0.5 - 246, y + 0.5 - 34) < 15, fora = Math.hypot(x + 0.5 - 252, y + 0.5 - 30) < 13.5;
  if (dentro && !fora) return hex(x < 238 ? "#fff0c8" : "#fbdca8");
  const v = 0.04 + 0.9 * smooth(0, 190, y) + 0.09 * fbm(x / 70, y / 18, 31) + 0.1 * Math.exp(-Math.hypot(x - 246, y - 34) / 30);
  return tom(CEU, degrau(clamp(v, 0, 0.999), 20, x, y));
});
const nuvens = new Tela(W, 170);
for (const [x, base, larg, h, n, s] of [[70, 84, 120, 34, 12, 41], [210, 104, 150, 42, 14, 42], [360, 88, 130, 34, 12, 43], [448, 120, 110, 26, 10, 44], [130, 136, 130, 24, 11, 45], [300, 142, 120, 22, 11, 46]])
  nuvem((X, Y, k, a) => {
    const f = degrau(clamp(a / 0.5), 6, Math.floor(X), Math.floor(Y)), q = ((Math.floor(X) % W) + W) % W;
    if (f > 0.05) nuvens.px(q, Y, rgba(tom(NUVEM, k), Math.max(f, (nuvens.ler(q, Y) >>> 24) / 255)));
  }, x, base, larg, h, { n, semente: s, claro: 0.74 });
const serras = new Tela(W, H), crista = (x, s) => 1 - 2.1 * Math.abs(noise(x, s));
for (const [r, base, alto, larg, s, b] of [[LONGE, 156, 60, 70, 51, 0.5], [LONGE, 196, 70, 54, 52, 0.24], [MATA, 240, 46, 60, 53, 0.1]])
  for (let x = 0; x < W; x++) {
    const topo = Math.round(base - alto * (0.6 * crista(x / larg, s) + 0.3 * crista(x / (larg * 0.4), s + 1)));
    for (let y = topo; y < H; y++) serras.px(x, y, mix(tom(r, 0.6 - 0.4 * smooth(0, 70, y - topo) + 0.14 * noise2(x / 9, y / 12, s)), hex("#b393a8"), clamp(b + 0.4 * smooth(topo + 20, topo + 100, y))));
  }
for (let i = 0; i < 44; i++) {
  const x = Math.round(rand(i, 61) * W), y = Math.round(212 + 46 * rand(i, 62)), a = 22 + 30 * rand(i, 63);
  pinheiro((X, Y, k) => serras.px(X, Y, mix(tom(MATA, k), hex("#a287a2"), 0.22 + 0.5 * smooth(262, 206, y))), x, y, a, a * 0.46, i, { lado: 1 });
}
// a colina onde os pinheiros fincam o pé, coberta de névoa
for (let x = 0; x < W; x++) for (let y = Math.round(252 + 7 * noise(x / 23, 67) + 3 * noise(x / 7, 68)); y < H; y++) serras.px(x, y, mix(tom(MATA, 0.34 + 0.16 * noise2(x / 6, y / 4, 69)), hex("#b393a8"), degrau(0.2 + 0.62 * smooth(256, 306, y), 9, x, y)));
// ruínas de um castelo na névoa, vistas por baixo do arco
const castelo = (x, y) => (Math.abs(x - 168) < 9 && y > 176 + 4 * noise(x / 3, 64)) || (Math.abs(x - 226) < 8 && y > 190 + 4 * noise(x / 3, 65)) || (y > 206 && y < 218 && x > 168 && x < 226 && Math.hypot((x - 197) / 21, (y - 226) / 18) > 1);
for (let y = 170; y < 300; y++) for (let x = 150; x < 240; x++) if (castelo(x, y)) serras.px(x, y, mix(tom(LONGE, 0.3 + 0.2 * noise2(x / 4, y / 4, 66)), hex("#b393a8"), 0.12 + 0.6 * smooth(214, 280, y)));

// ------------------------------------------------------------ 2. os arcos da ponte, o riacho e a cerejeira
const fundo = new Tela(W, H), arco = vao(172, 262, 84, 82, 340), menor = vao(6, 262, 44, 62, 340), topoDaPonte = 166;
const ponte = (x, y) => x < 318 - 9 * smooth(170, 320, y) + 5 * noise(y / 9, 71) && y >= topoDaPonte && !arco(x, y) && !menor(x, y);
alvenaria(fundo, [0, topoDaPonte, 330, 326], ponte, { semente: 72, pedra: TIJOLO, fria: PEDRA, base: 0.42, alto: [5, 7], largo: [9, 16], junta: 0.1, luz: (x, y) => 0.08 * noise2(x / 20, y / 16, 73) - 0.12 * smooth(230, 320, y) - 0.12 * smooth(176, 166, y) });
aduelas(fundo, 172, 262, 84, 82, 11, 23, { semente: 74, pedra: TIJOLO, base: 0.56, luz: (x, y) => -0.1 * smooth(200, 260, y) });
// por dentro, o arco é escuro e mostra a grossura da ponte
for (let y = 178; y < 330; y++) for (let x = 84; x < 262; x++) if (arco(x, y) && !vao(180, 266, 82, 78, 340)(x, y)) fundo.px(x, y, tom(TIJOLO, 0.12 + (y % 6 === 0 ? -0.08 : 0) + 0.06 * noise2(x / 3, y / 3, 75)));
hera(fundo, [0, 166, 330, 326], (x, y) => (ponte(x, y) ? 0.5 * smooth(262, 300, x) + 0.5 * smooth(286, 326, y) + 0.3 * smooth(70, 40, Math.abs(x - 62)) - 0.46 : -2), VERDE, { semente: 76, base: 0.44 });
for (let i = 0; i < 26; i++) { const x = Math.floor(rand(i, 77) * 316), y = 180 + Math.floor(rand(i, 78) * 130); if (ponte(x, y) && ponte(x + 2, y)) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) fundo.px(x + u, y + v, tom(FLOR, 0.95 - 0.25 * v - 0.1 * u)); }
// o riacho, que passa por baixo do arco
for (let y = 296; y < 326; y++) for (let x = 0; x < 390; x++) { const l = 172 + 5 * noise(y / 5, 79), m = 22 + (y - 296) * 2.4; if (Math.abs(x - l) < m) fundo.px(x, y, tom(CEU, 0.5 + 0.34 * noise2(x / 14, y / 1.6, 80) + 0.2 * smooth(320, 296, y))); }
// a cerejeira nasce na pedra da direita e cobre o canto
const madeira = [[452, 244, 30], [446, 214, 24], [430, 176, 20], [420, 136, 17], [398, 100, 12], [366, 72, 7]], galho = [[428, 168, 13], [452, 128, 11], [470, 92, 8]], galho2 = [[422, 142, 9], [388, 128, 6], [352, 120, 3.4]];
for (const [g, s] of [[galho, 81], [galho2, 82], [madeira, 83]]) casca(fundo, [330, 60, W, 250], aoLongo(g), TRONCO, { semente: s, claro: (u) => 0.66 - 0.5 * u });
for (const [u, v] of [[-1, 0], [1, 0]]) casca(fundo, [410, 226, W, 246], aoLongo([[452 + 8 * u, 226, 12], [452 + 24 * u, 243, 7]]), TRONCO, { semente: 84 + u, claro: (k) => 0.62 - 0.5 * k });
const florada = (t, lista, soma = 0) => lista.forEach(([x, y, rx, ry, n, b, s]) => moita((X, Y, k) => t.px(X, Y, tom(FLOR, k + soma)), x, y, rx, ry, { n, semente: s, tufo: [5, 10], base: b, luz: [-0.6, -0.8] }));
florada(fundo, [[446, 74, 60, 40, 80, 0.42, 91], [380, 58, 62, 34, 76, 0.5, 92], [420, 22, 80, 36, 80, 0.46, 93], [340, 100, 36, 17, 30, 0.56, 94], [330, 30, 40, 22, 34, 0.54, 95]]);

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), dentro = (x, y) => chao.acima(x, y) > 0, pedra = (x, y) => y >= 324 || x >= 384;
rochas(blocos, [0, 0, W, H], (x, y) => pedra(x, y) && dentro(x, y), { semente: 101, pedra: PEDRA, tam: [15, 12], base: 0.46, luz: (x, y) => 0.06 - 0.36 * smooth(8, 90, chao.acima(x, y)) - (chao.abaixo(x, y) < 4 ? 0.1 : 0) - (x > 467 && y < 240 ? 0.2 : 0) });
alvenaria(blocos, [0, 0, 24, 288], (x, y) => solido(x, y), { semente: 102, pedra: TIJOLO, fria: PEDRA, base: 0.42, alto: [6, 8], largo: [8, 14], junta: 0.1, luz: (x, y) => 0.14 * smooth(6, 24, x) - 0.1 * smooth(200, 288, y) });
/** O tabuleiro da ponte: laje clara, junta escura e uma fiada de tijolos em pé. */
const tabuleiro = (x0, x1, y0) => {
  for (let v = 0; v < 24; v++)
    for (let x = x0; x < x1; x++) {
      const laje = (x + 7) % 19, tijolo = (x + 3) % 7;
      const k = v < 6 ? [0.98, 0.86, 0.72, 0.64, 0.5, 0.1][v] - (laje === 0 ? 0.34 : laje === 1 ? -0.06 : 0) : v < 9 ? 0.44 - 0.05 * (v - 6) : v < 18 ? (tijolo === 0 ? 0.1 : 0.5 + 0.12 * (rand(Math.floor((x + 3) / 7), 103) - 0.5) - 0.012 * v) : v === 18 ? 0.08 : v < 21 ? 0.56 - 0.1 * (v - 19) : 0.24;
      blocos.px(x, y0 + v, tom(TIJOLO, k + 0.07 * noise2(x / 3, v / 2, 104)));
    }
};
tabuleiro(24, 324, 144);
tabuleiro(0, 24, 120);
for (let v = 0; v < 24; v++) for (let x = 0; x < 24; x++) blocos.px(x, 144 + v, tom(TIJOLO, (x + v * 3) % 13 === 0 || v % 7 === 6 ? 0.1 : 0.44 + 0.08 * noise2(x / 3, v / 3, 105)));
for (let v = 0; v < 24; v++) for (let k = 0; k < 2.4 + 3 * noise(v / 4, 106); k++) blocos.px(323 - k, 144 + v, 0);
hera(blocos, [24, 146, 324, 170], (x) => 0.5 * smooth(280, 320, x) + 0.24 * noise(x / 24, 107) - 0.36, VERDE, { semente: 108, base: 0.5 });
hera(blocos, [466, 0, 480, 240], () => 0.5, FLOR, { semente: 109, base: 0.42 });
for (const [x0, x1, y] of [[0, 384, 324], [384, 468, 240]]) musgo(blocos, x0, x1, y, VERDE, { semente: 110 + y, grosso: 4 });
const RG = new Rng(121);
for (let i = 0; i < 110; i++) {
  const alto = RG.chance(0.22), x = alto ? RG.int(388, 464) : RG.int(2, 380), y = alto ? 241 : 325;
  if (!alto && Math.abs(x - 172) < 56) continue;
  lamina((X, Y, k) => fundo.px(X, Y, tom(VERDE, k)), x, y, -Math.PI / 2 + RG.range(-0.5, 0.5), RG.range(5, 13), 1.4, RG.range(-0.5, 0.5), 0.34);
  if (i % 4 === 0) { const h = RG.int(5, 10); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) fundo.px(x + u, y - h + v, tom(FLOR, 0.95 - 0.22 * v)); }
}
// pétalas caídas pelo caminho
for (let i = 0; i < 90; i++) { const alto = rand(i, 131), x = Math.floor((alto < 0.5 ? 190 + 130 * rand(i, 132) : alto < 0.7 ? 386 + 78 * rand(i, 132) : 210 + 170 * rand(i, 132))), y = alto < 0.5 ? 143 : alto < 0.7 ? 238 : 322; blocos.px(x, y, tom(FLOR, 0.6 + 0.38 * rand(i, 133))); }

// ------------------------------------------------------------ 4. o mago, que respira e segura um cajado aceso
const MAGO = [
  "...........ppp......", "..........pppPp.....", ".........pppp.PP....", "........ppppp..P....", ".......pppppp.......", "......ppppppPp......", ".....pppppppPPp.....",
  "...oooooooooooo.....", ".ppppppppppppPPPP...", "pppppppppppPPPPPPPP.", ".....kkfffkkPP......", ".....kfefefkP.......", ".....kfffffkP.......", ".....bbwwwbbPp......", "....pbwwwwwbPPp.....", "...ppbwwwwwbPPPp....",
  "...pppwwwwwpPPPp....", "..ppppbwwwbpPPPPp...", "..pppppwwwppPPPPp...", ".ppPppppwpppPPPPPp..", ".ppPppppppppPPPPPp..", ".hhPpppooopppPPPPp..", ".hhPppppppppPPPPPp..", "..pPppppppppPPPPPp..",
  "..pppppppppppPPPPp..", "..ppppPppppppPPPPp..", ".pppppPppppPpPPPPPp.", ".ppppPPppppPpPPPPPp.", ".ppppPppppppPpPPPPp.", "pppppPppppppPpPPPPPp", "pppppPppppppPpPPPPPp", "ppppPPppppppPPPPPPPp",
];
const COR = { p: hex("#5b3a86"), P: hex("#3b2360"), o: OURO[1], k: hex("#1c0d2c"), f: hex("#d9a68c"), e: hex("#23122e"), b: hex("#b9a9c8"), w: hex("#eee6f4"), h: hex("#c48f78") };
const mago = folhaDeQuadros(8, 8, [0, 0, 30, 40], (i) => {
  const t = new Tela(30, 40), r = i >= 2 && i < 6 ? 1 : 0;
  for (let v = 0; v < 34; v++) t.px(3, 5 + v, TRONCO[v % 9 === 0 ? 5 : 3]), t.px(4, 5 + v, TRONCO[1]);
  for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u, v) < 3.3) t.px(3 + u, 4 + v, tom(rampa("#3f8fb0", "#6fc6d8", "#b5f0ee", "#ffffff"), 0.72 - 0.13 * (u + v) + 0.14 * Math.sin((TAU * i) / 8)));
  desenho(t, MAGO.slice(0, 20), COR, 7, 7 + r);
  desenho(t, MAGO.slice(20), COR, 7, 27);
  if (r) desenho(t, [MAGO[20]], COR, 7, 27);
  t.px(4, 28, COR.h);
  t.px(5, 28, COR.h);
  t.px(6, 28, COR.p);
  return t;
});

const petala = (n, semente, tamanho, vy) => ({ tipo: "particulas", n, semente, area: [0, -8, 480, 372], vx: -14, vy, balanco: [15, 3], tamanho, cores: ["f9c6c6", "eda2b0", "ffe6de", "d9809c"] });
const frente = new Tela(W, H);
florada(frente, [[478, 8, 44, 24, 30, 0.34, 141], [462, 356, 34, 10, 14, 0.3, 142]], -0.12);
moita((X, Y, k) => frente.px(X, Y, tom(VERDE, k - 0.16)), 20, 364, 46, 13, { n: 20, semente: 143, tufo: [5, 9], base: 0.3 });
iluminar(blocos, 100, 116, 46, hex("#8fe4ea"), 0.4, { base: 0.2 });

salvarCena("1-5-direita/1", "Vale das Cerejeiras", { ceu, nuvens, serras, fundo, blocos, mago, frente }, {
  pista: "De onde vêm as pétalas que caem atrás da cachoeira?",
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "nuvens", corre: 3 },
    { tipo: "imagem", arquivo: "serras" },
    { tipo: "imagem", arquivo: "fundo" },
    petala(20, 4, [1, 1], 13),
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "mago", quadros: 8, porSegundo: 5, em: [[96, 104, 0]] },
    { tipo: "luzes", cor: "8fe4ea", forca: 0.42, treme: 0.14, em: [[99, 108, 30]] },
  ],
  frente: [{ tipo: "imagem", arquivo: "frente" }, petala(24, 40, [2, 2], 20)],
});
