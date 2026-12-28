// Os chefes do terceiro mundo: a Sombra do Escopo, o Gato de Schrödinger, o Ouroboros Big O e o Leão do Laço Infinito.
//   node arte/chefes-mundo3.mjs            grava as folhas em src/main/resources/chefes
//   node arte/chefes-mundo3.mjs previa.png grava também uma prévia ampliada

import { TAU, hex, lerp, rgba } from "./pincel.mjs";
import { Quadro, TINTA, brilho, cores } from "./boneco.mjs";
import { QUADROS, salvarChefes, vai } from "./chefe.mjs";

const OSSO = cores("#fff8e4", "#e8d9ba", "#b59d80", "#7c6756", "#4c3e3a"), BRANCO = hex("#ffffff");

// ------------------------------------------------------------ a sombra: o próprio cavaleiro, enorme e fora do escopo
const SOMBRA = cores("#7adcc8", "#2f7c80", "#1a4c58", "#10303d", "#0a1d28"), VEU = cores("#48a8a0", "#1f5c66", "#143e4a", "#0d2834", "#081822"), AURA = cores("#ffffff", "#d0fff2", "#74f0d4", "#2ca89c", "#1a6068");

function sombra(i) {
  const q = new Quadro(134, 66, 114, 118), r = vai(i), b = Math.round(1.4 * r), v = vai(i, 0.2);
  // a poça de onde ela sai
  q.ovo([-2, -2, -30], [46 + r, 4.4, 4], "poca", VEU, 1);
  // capa em farrapos, voando para trás
  const farrapo = (u) => 7 * Math.abs(((u * 3.4 + 9 + v * 0.1) % 1) - 0.5) * 2 - 3;
  q.pano([-8, -66 + b, 12], [-30 + 3 * v, -10, 27], -14, "capa", VEU, { dobras: 4, fase: 0.05 * r, abre: 0.9, barra: farrapo, vinco: 0.8 });
  // a espada, para trás e para cima
  const maoL = [28, -40 + b];
  q.osso([...maoL, 6], [50, -86 + b, 6], 3.6, 2.6, "lamina", SOMBRA, { marca: () => 0 });
  q.placa([[47, -84 + b], [53.5, -82 + b], [54, -96 + b]], 8, "lamina", SOMBRA, (x) => (x < 51 ? 0 : 1));
  q.osso([23, -46 + b, 8], [36, -41 + b, 8], 2, 2, "guarda", SOMBRA, 1);
  q.osso([...maoL, 8], [24, -31 + b, 8], 1.8, 1.8, "cabo", VEU, 1);
  q.osso([14, -58 + b, 2], [30, -52 + b, 5], 7, 5.4, "bracoL", SOMBRA, 1);
  q.osso([30, -52 + b, 5], [...maoL, 10], 5.4, 4.6, "bracoL", SOMBRA, 1);
  q.bola([...maoL, 12], 5, "maoL", SOMBRA, 1);
  // o corpo afunila e se desmancha na poça
  q.pano([0, -44 + b, 16], [0, -4, 27], 0, "saia", VEU, { dobras: 5, fase: 0.1 + 0.06 * v, abre: 1.3, barra: (u) => 3 * Math.sin(u * 9 + i * 0.785), vinco: 0.7 });
  q.ovo([1, -52 + b, 6], [17, 16, 13], "peito", SOMBRA);
  q.osso([-13, -39 + b, 16], [15, -39 + b, 16], 2.6, 2.6, "cinto", VEU);
  // o braço de perto, com a garra estendida
  q.bola([-13, -60 + b, 18], 9.6, "ombro", SOMBRA);
  q.osso([-14, -58 + b, 20], [-14, -38 + b, 26], 7, 5.6, "bracoP", SOMBRA);
  q.osso([-14, -38 + b, 26], [8, -26 + b, 34], 5.6, 5, "bracoP", SOMBRA);
  q.bola([11, -25 + b, 36], 5.8, "maoP", SOMBRA);
  for (const [dx, dy, a] of [[8, -9, -0.5], [13, -4, 0], [12, 3, 0.3], [5, 8, 1.1]]) q.tubo([[11, -25 + b, 38], [11 + dx * 0.7, -25 + b + dy * 0.7, 40], [11 + dx * 1.35 + v, -25 + b + dy * 1.25 + 2 * a, 38]], [3, 2.6, 0.5], "dedo" + dx, SOMBRA);
  // o elmo, com o penacho virando fumaça
  const cy = -82 + b;
  for (const [n, c, h] of [[0, -40, -8], [1, -34, -20], [2, -22, -28]]) q.tubo([[0, cy - 15, 10], [-14, cy - 22 - n * 2, 8], [lerp(-14, c, 0.6), cy + h * 0.6 - 8 + 2 * vai(i, n * 0.3), 8], [c, cy + h + 3 * vai(i, n * 0.3 + 0.2), 8]], [5.6, 6, 3.6, 0.6], "penacho" + n, VEU, n === 2 ? 0 : 1);
  q.ovo([6, cy, 20], [19.5, 18, 15], "elmo", SOMBRA);
  q.ovo([10, cy + 9, 22], [16, 9.5, 12], "elmo", SOMBRA);
  q.placa([[4, cy - 7], [27, cy - 7], [26, cy + 13], [14, cy + 14], [10, cy + 4], [4, cy + 4]], 38, "fresta", cores("#050b10", "#050b10", "#050b10", "#050b10", "#050b10"), 0);
  q.osso([0, cy - 9, 34], [26, cy - 10, 34], 2.8, 2.4, "aba", SOMBRA);
  const abre = i === 5 ? 0 : 1;
  if (abre) {
    q.letras(["WW..", "WWW.", "CWWW", ".CWW", "..CC"], 8, cy - 5, 42, "olhar", AURA, { W: AURA[1], C: AURA[2] });
    q.letras(["..WW", ".WWW", "WWWC", "WWC.", "CC.."], 19, cy - 5, 42, "olhar", AURA, { W: AURA[1], C: AURA[2] });
  }
  q.letras(["W.........W", "WW.W.W.W.WW", ".WWWWWWWWW.", "..W.W.W.W.."], 13, cy + 5, 42, "olhar", AURA, { W: AURA[2] });
  const t = q.pronto({ sombra: 4 });
  if (abre) for (const x of [10, 21]) brilho(t, x + 66, cy + 111, 11, AURA[2], 0.45);
  // pedaços dela se soltam e somem
  for (let k = 0; k < 9; k++) { const f = (i / QUADROS + k * 0.31) % 1, x = 66 - 44 + ((k * 29) % 80) + 3 * Math.sin(TAU * f), y = 114 - 6 - f * 60 - ((k * 17) % 30), l = f < 0.5 ? 2 : 1; for (let u = 0; u < l; u++) for (let w = 0; w < l; w++) if (!(t.ler(Math.round(x) + u, Math.round(y) + w) >>> 24)) t.px(Math.round(x) + u, Math.round(y) + w, f < 0.6 ? SOMBRA[2] : SOMBRA[1]); }
  return t;
}

// ------------------------------------------------------------ o gato: metade vivo, metade nem tanto
const PELO = cores("#a49ccc", "#645e90", "#433e66", "#2c2847", "#1b182f"), ALEM = cores("#f0fff8", "#a4f4e0", "#50c8c0", "#22868f", "#154e60"), CAIXA = cores("#f8d8a4", "#dca666", "#ad7743", "#7a4e2e", "#4e3322"), ROSA = hex("#f59aa8");

function gato(i) {
  const q = new Quadro(120, 60, 98, 102), r = vai(i), b = r > 0.3 ? 1 : 0, v = vai(i, 0.15);
  const corta = (x, y) => x > 2.5 + (Math.floor((y + 200) / 3) % 2 ? 1.5 : 0), dois = (cx, rx) => ({ marca: (u) => (u * rx + cx > 3 ? ALEM : 0) });
  // o fundo da caixa e as abas de trás
  q.placa([[-40, -31], [40, -31], [36, -24], [-36, -24]], -30, "fundo", CAIXA, 4);
  q.placa([[-38, -31], [-30, -42], [-4, -42], [-4, -31]], -32, "abaT", CAIXA, 3); q.placa([[38, -31], [32, -42], [2, -42], [2, -31]], -32, "abaT2", CAIXA, 3);
  // o rabo
  q.tubo([[-20, -22, -20], [-40, -44, -20], [-46 + 2 * v, -62, -20], [-36 + 4 * v, -74, -20]], [5.4, 5, 4.6, 3.4], "rabo", PELO, 1);
  // o corpo dentro da caixa
  q.ovo([0, -30, 0], [18, 16, 12], "corpo", PELO, { marca: (u) => (u * 18 > 3 ? ALEM : 0) });
  // orelhas, cabeça e as duas metades
  const cy = -60 + b;
  q.placa([[-25, cy - 2], [-8, cy - 15], [-23, cy - 32]], 8, "orelhaP", PELO, (x) => (x < -20 ? 0 : 1)); q.placa([[-21, cy - 8], [-12, cy - 14], [-21, cy - 25]], 9, "dentroP", cores("#f4a8b4", "#d98a9c", "#93506f", "#6a3854", "#6a3854"), 1);
  q.placa([[25, cy - 2], [8, cy - 15], [24, cy - 32]], 8, "orelhaL", ALEM, 2); q.placa([[21, cy - 8], [13, cy - 14], [21, cy - 24]], 9, "dentroL", ALEM, 4);
  q.ovo([0, cy, 14], [26, 20, 16], "cabeca", PELO, { marca: (u, w) => (corta(u * 26, w * 20) ? ALEM : 0) });
  for (const [x, y] of [[-24, 8], [-20, 14]]) q.placa([[x + 3, cy + y - 6], [x + 8, cy + y + 2], [x - 5, cy + y + 3]], 14, "cabeca", PELO, 1);
  // o lado vivo
  const pisca = i === 4, ouro = cores("#c87818", "#f7b93c", "#ffe98a");
  q.olho([-12, cy + 1, 44], [6.6, 6.8], { cores: ouro, pupila: "bola", olha: [1.6, 0], abre: pisca ? 0 : 1 });
  // o lado de lá: órbita vazia com uma espiral dentro
  q.olho([13, cy + 1, 44], [6.4, 6.8], { cores: cores("#0c2a38", "#0c2a38", "#0c2a38"), pupila: null, brilho: false });
  for (let k = 0; k < 40; k++) { const g = k * 0.3 - i * 0.785, d = 0.6 + k * 0.115; q.ponto(13 + Math.cos(g) * d, cy + 1 + Math.sin(g) * d, 46, "olhos", ALEM, 0, ALEM[1]); }
  q.risco([[4, cy - 17], [8, cy - 13], [6, cy - 9], [10, cy - 6]], ALEM[4], "cabeca");
  // focinho, com um lado costurado
  q.placa([[-2, cy + 8], [4, cy + 8], [1, cy + 11]], 46, "nariz", cores("#f59aa8", "#f59aa8", "#d06c84", "#a04c6c", "#a04c6c"), 0);
  q.risco([[1, cy + 11], [0, cy + 13], [-4, cy + 14], [-8, cy + 12]], TINTA, "cabeca");
  q.risco([[1, cy + 11], [3, cy + 13], [20, cy + 13]], ALEM[4], "cabeca"); for (const x of [6, 10, 14, 18]) q.risco([[x, cy + 11], [x, cy + 15]], ALEM[4], "cabeca");
  // a caixa
  const papel = (x, y) => (y < -28 ? 0 : x < -30 ? 1 : x > 26 ? 3 : (Math.floor(x / 9) + Math.floor(y / 11)) % 5 === 0 ? 2 : 1);
  q.placa([[-39, -30], [39, -30], [36, 1], [-36, 1]], 24, "caixa", CAIXA, papel);
  q.placa([[-39, -30], [-10, -30], [-16, -17], [-50, -19]], 27, "abaF", CAIXA, (x, y) => (y < -28 ? 0 : 1)); q.placa([[39, -30], [12, -30], [18, -17], [51, -19]], 27, "abaF2", CAIXA, (x, y) => (y < -28 ? 1 : 2));
  q.placa([[-3, -30], [5, -30], [5, 1], [-3, 1]], 25, "fita", cores("#fff0c8", "#f0d49c", "#c8a06c", "#947048", "#6c5038"), (x) => (x < 1 ? 1 : 2));
  // o aviso
  q.bola([1, -9, 22], 8, "aviso", cores("#ffe45c", "#ffd23c", "#ffd23c", "#e0a42c", "#e0a42c"));
  for (let k = 0; k < 3; k++) { const g = (k / 3) * TAU - Math.PI / 2; q.placa([[1 + Math.cos(g) * 1.6, -9 + Math.sin(g) * 1.6], [1 + Math.cos(g - 0.52) * 6.8, -9 + Math.sin(g - 0.52) * 6.8], [1 + Math.cos(g + 0.52) * 6.8, -9 + Math.sin(g + 0.52) * 6.8]], 33, "helice", cores("#2a2028", "#2a2028", "#2a2028", "#2a2028", "#2a2028"), 0); }
  // as patas na beira: uma de pelo, outra de osso
  q.ovo([-20, -29, 40], [7.4, 5.4, 5], "pataP", PELO); for (const x of [-22, -18]) q.risco([[x, -27], [x, -25]], TINTA, "pataP");
  for (const [k, x] of [[0, 16], [1, 20], [2, 24]]) { q.osso([x, -34, 40], [x, -26, 42], 1.7, 1.7, "ossinho" + k, ALEM); q.bola([x, -25, 42], 2.1, "ossinho" + k, ALEM); }
  // bigodes
  const t = q.pronto({ sombra: 4 });
  for (const [x0, y0, x1, y1] of [[-24, 5, -34, 3], [-24, 8, -34, 10], [25, 5, 34, 3], [25, 8, 34, 10]]) for (let k = 0; k <= 10; k++) t.px(60 + Math.round(lerp(x0, x1, k / 10)), 98 + cy + Math.round(lerp(y0, y1, k / 10)), x0 < 0 ? PELO[0] : ALEM[1]);
  brilho(t, 60 + 13, 98 + cy + 1, 11, ALEM[2], 0.3 + 0.1 * r);
  return t;
}

// ------------------------------------------------------------ o ouroboros, que rola sem sair do lugar
const VIBORA = cores("#f2ffa4", "#b4dc50", "#6ca83c", "#3a703c", "#1f4436"), BARRIGA = cores("#fff4c8", "#ffd47c", "#dc9c50", "#9c643c", "#5e3c30"), ESPINHO = cores("#ffc4e4", "#ff6cb4", "#c83c90", "#842a70", "#4e1c4c");

function ouroboros(i) {
  const q = new Quadro(116, 58, 101, 105), C = [0, -51], R = 38.5, anda = (i / QUADROS) * 12, em = (g, d = R) => [C[0] + Math.cos(g) * d, C[1] + Math.sin(g) * d * 0.98];
  // da nuca, em cima à esquerda, dando a volta por baixo até a ponta do rabo, que chega na boca por cima
  const a0 = (-128 * Math.PI) / 180, a1 = a0 - (338 * Math.PI) / 180, n = 28, grosso = (u) => (u < 0.62 ? 10.4 : lerp(10.4, 2.6, (u - 0.62) / 0.38));
  const c = q.tubo(Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return [...em(lerp(a0, a1, u)), u * 6]; }), grosso, "corpo", VIBORA, {
    marca: (s, l) => { const p = (s - anda + 240) % 12; return l < -0.28 ? (p % 6 < 1.4 ? cores("#dc9c50", "#dc9c50", "#9c643c", "#5e3c30", "#5e3c30") : BARRIGA) : Math.abs(p - 6) + (l - 0.35) * 5 < 3.4 && l < 0.92 ? 1 : 0; },
  });
  for (let s = 14 + anda * 2; s < c.length - 20; s += 24) { const k = Math.round(s), [x, y] = c[k], g = Math.atan2(y - C[1], x - C[0]), w = grosso(k / c.length); q.placa([em(g - 0.09, R + w * 0.6), em(g + 0.09, R + w * 0.6), em(g + 0.05, R + w + 7)], -4, "espinhos", ESPINHO, 1); }
  // a cabeça morde a ponta do rabo
  const [hx, hy] = em(a0 + 0.1), r = vai(i), x = hx + 2, y = hy - 1;
  for (const [u, w, k] of [[-10, -9, 0], [-13, -1, 1], [-10, 7, 2]]) q.placa([[x - 2, y + w * 0.5 - 4], [x - 2, y + w * 0.5 + 4], [x + u - 8, y + w * 1.5]], 26, "crista" + k, ESPINHO, k);
  q.ovo([x + 14, y + 7, 26], [13, 5, 7], "queixo", BARRIGA, 0, 0.32);
  q.ovo([x + 2, y, 30], [14.4, 12, 11], "cabeca", VIBORA, 0, 0.1);
  q.ovo([x + 16, y - 0.5, 32], [13, 7, 8], "cabeca", VIBORA, 0, 0.14);
  q.ovo([x + 4, y - 8, 38], [8, 3.6, 5], "testa", VIBORA, 0, 0.36);
  for (const u of [15, 22]) q.placa([[x + u - 1.8, y + 4.6], [x + u + 1.8, y + 5], [x + u, y + 11]], 46, "presa" + u, OSSO, 0);
  q.placa([[x + 25, y - 2.6], [x + 27, y - 1.6], [x + 25, y - 0.6]], 46, "venta", VIBORA, 4);
  q.olho([x + 6, y - 2, 48], [4.6, 4.6], { cores: cores("#a03c18", "#ffb830", "#fff08c"), pupila: "fenda", brabo: 0.42, abre: i === 6 ? 0 : 1 });
  return q.pronto({ sombra: 3 });
}

// ------------------------------------------------------------ o leão: a juba gira, e cada golpe apaga um pouco dela
const JUBA = cores("#fff8c8", "#ffd850", "#ff9a34", "#e4502c", "#902838"), COURO = cores("#ffe8ac", "#f6bc5c", "#cc8238", "#94522c", "#5e3224"), CREME = cores("#fffaec", "#ffeac0", "#e4ba84", "#ac7e58", "#6e4c3c");

function leao(i, golpe) {
  const q = new Quadro(134, 74, 104, 108), r = vai(i), b = r > 0.4 ? 1 : 0, giro = (i / QUADROS) * (TAU / 14), cx = 14, cy = -58 + b;
  // o rabo dá um laço sem fim, com uma faísca correndo por ele
  const laco = (u) => { const g = u * TAU, d = 1 + Math.sin(g) ** 2; return [-46 + (19 * Math.cos(g)) / d, -42 + (17 * Math.sin(g) * Math.cos(g)) / d + r]; };
  q.tubo([[-14, -10, -24], [-26, -16, -24], [-31, -34, -24], [...laco(0.02), -24]], [4, 3.4, 3, 3], "rabo", COURO, 1);
  q.tubo(Array.from({ length: 25 }, (_, k) => [...laco(k / 24), -22 + (k > 6 && k < 14 ? 3 : 0)]), 3, "laco", COURO);
  if (golpe < 3) q.bola([...laco(i / QUADROS + 0.1), -12], 3.6, "faisca", JUBA, { aceso: true });
  // corpo sentado
  q.osso([22, -30, -4], [28, -5, -4], 6.4, 5, "frenteL", COURO, 1); q.ovo([30, -4, -2], [8, 4.4, 6], "pataL", CREME, 1);
  q.osso([-10, -19, 0], [9, -36, 2], 17, 15, "corpo", COURO, { pelo: [0.16, 5, 0.5] });
  q.ovo([-9, -16, 10], [19, 16.5, 11], "coxa", COURO, { pelo: [0.16, 5, 0.5] }); q.ovo([5, -4, 16], [11, 4.6, 7], "pataT", CREME);
  q.osso([13, -30, 12], [17, -6, 14], 7, 5.4, "frenteP", COURO); q.ovo([19, -4, 16], [8.6, 4.6, 6], "pataP", CREME);
  for (const [x, z] of [[8, 24], [22, 24]]) for (const d of [-3, 0, 3]) q.risco([[x + d, -4], [x + d, -2]], CREME[4], ["pataT", "pataP"]);
  // a juba: línguas de fogo em volta da cabeça
  const alto = [26, 20, 14, 7][golpe], calor = golpe === 3 ? cores("#ffd850", "#ff9a34", "#e4502c", "#902838", "#5c1c30") : JUBA;
  for (const [n, k, z, comp, raio] of [[14, 1, 4, 1, 7.6], [14, 0, 8, 0.72, 6.4]]) for (let j = 0; j < n; j++) {
    const g = giro + ((j + k * 0.5) / n) * TAU, d = 13 + alto * comp * (1 + 0.14 * Math.sin(j * 2.4 + (i / QUADROS) * TAU)), torce = 0.34;
    q.tubo([[cx + Math.cos(g) * 9, cy + Math.sin(g) * 9, z], [cx + Math.cos(g + torce * 0.4) * lerp(12, d, 0.6), cy + Math.sin(g + torce * 0.4) * lerp(12, d, 0.6), z], [cx + Math.cos(g + torce) * (d + 4), cy + Math.sin(g + torce) * (d + 4), z]], [raio, raio * 0.8, 0.6], "juba" + k + (j % 2), calor, { aceso: true, escurece: k });
  }
  // a cara
  for (const [l, x, z, e] of [["P", -5, 26, 0], ["L", 28, 16, 1]]) { q.ovo([cx - 14 + (l === "L" ? 28 : 0), cy - 13, z], [6.4, 6.4, 5], "orelha" + l, COURO, e); q.ovo([cx - 14 + (l === "L" ? 28 : 0), cy - 12, z + 4], [3.4, 3.4, 2], "dentro" + l, cores("#c87858", "#a85c4c", "#844444", "#5e3038", "#5e3038"), 1); }
  q.ovo([cx, cy, 24], [19, 17.5, 15], "cabeca", COURO, { pelo: [0.14, 4, 1.2] });
  q.ovo([cx + 7, cy + 13, 26], [9.6, 5.4, 8], "queixo", CREME, 1);
  q.ovo([cx + 2, cy + 8, 32], [8.4, 7, 7], "bochecha", CREME); q.ovo([cx + 13, cy + 8, 31], [7.4, 6.6, 7], "bochecha", CREME);
  q.placa([[cx + 3, cy + 1], [cx + 14, cy + 1], [cx + 11, cy + 6], [cx + 6, cy + 6]], 48, "nariz", cores("#a85c4c", "#7c3c3c", "#542830", "#3a1c24", "#3a1c24"), (x, y) => (y < cy + 3 ? 0 : 1));
  q.risco([[cx + 8, cy + 6], [cx + 8, cy + 11]], TINTA, "bochecha");
  for (const x of [cx + 1, cx + 14]) q.placa([[x - 2, cy + 13], [x + 2, cy + 13], [x, cy + 19]], 46, "presa" + x, OSSO, 0);
  const azul = cores("#1c5c9c", "#48c4f4", "#d8fcff"), abre = i === 3 ? 0 : golpe === 3 ? 0.6 : 1;
  q.olho([cx - 5, cy - 3, 48], [4.8, 4.4], { cores: azul, brabo: 0.42, abre }); q.olho([cx + 13, cy - 3, 48], [4, 4.2], { cores: azul, brabo: -0.42, abre });
  q.osso([cx - 11, cy - 10, 40], [cx, cy - 6, 42], 2.4, 2, "sobrancelha", JUBA, 2); q.osso([cx + 9, cy - 6, 42], [cx + 18, cy - 10, 40], 2, 2.2, "sobrancelha", JUBA, 2);
  const t = q.pronto({ sombra: 4 });
  // brasas que a juba solta
  for (let k = 0; k < 10 - golpe * 2; k++) { const f = (i / QUADROS + k * 0.29) % 1, g = k * 2.1, d = 30 - golpe * 6 + f * 20, x = Math.round(74 + cx + Math.cos(g) * d), y = Math.round(104 + cy + Math.sin(g) * d - f * 8); if (!(t.ler(x, y) >>> 24)) t.px(x, y, rgba(JUBA[f < 0.5 ? 1 : 2], 1 - f * 0.6)); }
  return t;
}

salvarChefes({ sombra: [1, sombra], schrodinger: [1, gato], ouroboros: [1, ouroboros], leao: [4, leao] }, process.argv[2]);
