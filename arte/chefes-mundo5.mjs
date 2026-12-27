// Os chefes do quinto mundo: o Expresso Pipeline, o Oráculo Overfit, a Medusa da Injeção e o Kernel Panic.
//   node arte/chefes-mundo5.mjs            grava as folhas em src/main/resources/chefes
//   node arte/chefes-mundo5.mjs previa.png grava também uma prévia ampliada

import { TAU, hex, lerp, mix, rgba } from "./pincel.mjs";
import { Quadro, TINTA, brilho, cores } from "./boneco.mjs";
import { QUADROS, salvarChefes, vai } from "./chefe.mjs";

const OURO = cores("#fff3b0", "#f7c548", "#c98a2c", "#8a5420", "#523018"), OSSO = cores("#fff8e4", "#e8d9ba", "#b59d80", "#7c6756", "#4c3e3a");
const ACO = cores("#e4e8fa", "#a0a4c8", "#686c94", "#424468", "#292a46"), BRANCO = hex("#ffffff"), FOGO = cores("#fffbd0", "#ffd850", "#ff8c30", "#e0402c", "#84243c");

// ------------------------------------------------------------ o expresso, saindo do túnel
const LATA = cores("#a8b0d4", "#6a729c", "#474e78", "#2f3456", "#1d2038"), ROSA = cores("#ffc4ec", "#ff5cc0", "#c8349c", "#7c226c", "#4a1848"), VIDRO = cores("#fffbd8", "#ffe07c", "#f4a83c", "#b8682c", "#6c3c28");

function trem(i) {
  const q = new Quadro(148, 74, 106, 110), b = i % 4 < 2 ? 0 : 1, r = vai(i), topo = -82 + b, chao = -14 + b;
  // o vagão, que vai embora para a esquerda
  q.placa([[-80, topo + 8], [14, topo + 4], [14, chao], [-80, chao - 2]], -4, "vagao", LATA, (x, y) => (y < topo + 11 ? 0 : y > chao - 6 ? 3 : 2));
  q.placa([[-80, topo + 4], [18, topo - 2], [18, topo + 8], [-80, topo + 11]], -3, "teto", LATA, (x, y) => (y < topo + 4 ? 1 : 3));
  for (let k = 0; k < 4; k++) { const x = -70 + k * 21; q.placa([[x, topo + 17], [x + 15, topo + 16], [x + 15, topo + 34], [x, topo + 34]], -2, "janela" + k, VIDRO, (px, py) => (px + py - x - topo < 26 ? 1 : 2)); }
  q.placa([[-80, topo + 41], [14, topo + 41], [14, topo + 48], [-80, topo + 47]], -2, "faixa", ROSA, (x, y) => (y < topo + 43 ? 1 : 2));
  // rodas e o tubo que passa embaixo
  for (const x of [-62, -40, -10, 12]) { q.bola([x, -8, -2], 8, "roda" + x, ACO, 1); q.bola([x, -8, 6], 3, "eixo" + x, OURO, 1); const g = (i / QUADROS) * TAU; q.risco([[x - Math.cos(g) * 6, -8 - Math.sin(g) * 6], [x + Math.cos(g) * 6, -8 + Math.sin(g) * 6]], ACO[4], "roda" + x); }
  q.osso([-62, -8, 8], [12, -8, 8], 1.6, 1.6, "biela", ACO);
  // a frente: uma cara de lata, meio redonda
  const F = 36, frente = (x, y) => { const u = (x - F) / 31, v = (y - (topo + 34)) / 40; return Math.abs(u) ** 3.2 + Math.abs(v) ** 4 <= 1; };
  for (let y = Math.round(topo - 8); y <= chao + 6; y++) for (let x = F - 31; x <= F + 31; x++) if (frente(x, y)) { const u = (x - F) / 31, v = (y - topo - 34) / 40, l = -u * 0.62 - v * 0.5; q.ponto(x, y, 20 + 8 * (1 - u * u), "frente", LATA, l > 0.62 ? 0 : l > 0.1 ? 1 : l > -0.42 ? 2 : 3); }
  q.placa([[F - 31, topo + 41], [F + 31, topo + 41], [F + 31, topo + 48], [F - 31, topo + 48]], (x) => (frente(x, topo + 44) ? 30 : -99), "faixaF", ROSA, (x, y) => (y < topo + 43 ? 0 : x > F + 14 ? 2 : 1));
  // o letreiro, os faróis-olhos e a testa franzida
  q.placa([[F - 14, topo - 1], [F + 16, topo - 1], [F + 16, topo + 8], [F - 14, topo + 8]], 32, "letreiro", cores("#1a1420", "#1a1420", "#1a1420", "#1a1420", "#1a1420"), 0);
  for (let k = 0; k < 4; k++) q.bola([F - 9 + k * 7, topo + 3.5, 34], 2.2, "luz" + k, k <= (i >> 1) ? cores("#f0ffd8", "#a0f470", "#50c850", "#2c8c44", "#1c5c38") : cores("#5c4c64", "#443850", "#30283c", "#241e30", "#241e30"));
  const abre = i === 6 ? 0 : 1, farol = cores("#e0702c", "#ffc040", "#fff6b4");
  q.olho([F - 13, topo + 24, 40], [8.4, 9], { cores: farol, pupila: "bola", olha: [2.4, 1], brabo: 0.42, abre });
  q.olho([F + 14, topo + 24, 40], [7.4, 9], { cores: farol, pupila: "bola", olha: [2, 1], brabo: -0.42, abre });
  q.osso([F - 25, topo + 10, 36], [F - 3, topo + 19, 38], 3.4, 2.8, "sobrancelha", ACO, 1); q.osso([F + 26, topo + 10, 34], [F + 5, topo + 19, 38], 3, 2.6, "sobrancelha", ACO, 2);
  // a fornalha, cheia de dentes
  const by = topo + 52, boca = 14 + Math.round(r);
  q.placa([[F - 24, by], [F + 25, by], [F + 21, by + boca], [F - 20, by + boca]], 36, "boca", FOGO, (x, y) => { const f = (y - by) / boca + 0.16 * Math.sin(x * 0.7 + i * 0.785) + 0.1 * Math.sin(x * 1.7 - i * 1.57); return f > 0.86 ? 0 : f > 0.62 ? 1 : f > 0.4 ? 2 : f > 0.2 ? 3 : 4; });
  for (let k = 0; k < 7; k++) { const x = F - 21 + k * 7; q.placa([[x - 3.4, by - 1], [x + 3.4, by - 1], [x, by + 6]], 40, "denteC" + (k % 2), OSSO, k > 4 ? 1 : 0); if (k < 6) q.placa([[x + 0.4, by + boca + 1], [x + 6.6, by + boca + 1], [x + 3.5, by + boca - 6]], 40, "denteB" + (k % 2), OSSO, 1); }
  // para-choque listrado
  q.placa([[F - 29, -10], [F + 30, -10], [F + 26, 0], [F - 25, 0]], 38, "parachoque", cores("#fff0a0", "#ffc83c", "#d8902c", "#3a2c34", "#241c28"), (x, y) => ((((x + y) % 14) + 14) % 14 < 7 ? (y < -8 ? 0 : 1) : 3));
  for (const s of [-1, 1]) q.osso([F + s * 24, -11, 40], [F + s * 24, 0, 40], 2.4, 2.4, "ferro" + s, ACO, s > 0 ? 2 : 1);
  // o pantógrafo
  q.osso([F - 14, topo - 7, 0], [F - 26, topo - 17, 0], 1.6, 1.6, "pantografo", ACO, 1); q.osso([F - 26, topo - 17, 0], [F - 8, topo - 22, 0], 1.6, 1.4, "pantografo", ACO, 1); q.osso([F - 18, topo - 22, 2], [F + 4, topo - 22, 2], 1.6, 1.6, "pantografo", ACO);
  const t = q.pronto({ sombra: 3 });
  for (const x of [F - 13, F + 14]) if (abre) brilho(t, 74 + x, 106 + topo + 25, 13, VIDRO[1], 0.28);
  brilho(t, 74 + F, 106 + by + 10, 26, FOGO[2], 0.26 + 0.06 * r);
  if (i % 3 === 0) for (const [u, v] of [[0, 0], [1, -1], [-1, 1], [2, -2], [2, 0]]) t.px(74 + F + 5 + u, 106 + topo - 22 + v, hex("#c8fcff"));
  return t;
}

// ------------------------------------------------------------ o oráculo, que decorou cada ponto
const VEU = cores("#c8b4ff", "#8468dc", "#5a40a8", "#3a2a78", "#241a4e"), MAO = cores("#f4fffc", "#bcece8", "#78b8c8", "#467c98", "#2c5068"), IRIS = cores("#0c4c78", "#2cb8ec", "#c8fcff"), ESFERA = cores("#f4ffff", "#8ce0fc", "#3c98e0", "#2458a8", "#183474");
const PONTOS = [cores("#ffffff", "#7cf0ff", "#30b4e0", "#1c70a0", "#144868"), cores("#ffffff", "#ff9cdc", "#e050b0", "#983080", "#5c2050"), cores("#ffffff", "#ffe07c", "#f0a838", "#a86428", "#643c20"), cores("#ffffff", "#a4f8a0", "#48c868", "#2c804c", "#1c5038")];

function oraculo(i) {
  const q = new Quadro(120, 60, 124, 128), r = vai(i), b = Math.round(2 * r), v = vai(i, 0.2), P = (k) => { const a = lerp(200, -20, k / 6) * (Math.PI / 180), d = 45 + (k % 2 ? 4 : -3); return [4 + Math.cos(a) * d, -70 + b * 0.5 - Math.sin(a) * d * 0.92 + 1.4 * vai(i, k * 0.17)]; };
  // a curva que passa por todos os pontos
  q.tubo(Array.from({ length: 7 }, (_, k) => [...P(k), -40]), 1.2, "curva", OURO, 1);
  for (let k = 0; k < 7; k++) q.bola([...P(k), -36], 4, "ponto" + k, PONTOS[k % 4]);
  // o manto, que não toca o chão
  q.pano([0, -62 + b, 15], [-4 + 2 * v, -14 + b, 29], 0, "manto", VEU, { dobras: 5, fase: 0.05 + 0.03 * v, abre: 0.75, barra: (u) => 9 * Math.abs(((u * 2.6 + 9.1) % 1) - 0.5) * 2 - 2, vinco: 0.8 });
  q.tubo([[-16, -58 + b, 14], [2, -51 + b, 22], [19, -57 + b, 16]], 4, "gola", OURO, { marca: (s) => (s % 7 < 1.4 ? 1 : 0) });
  // o capuz, com a escuridão dentro
  const cy = -80 + b;
  q.tubo([[2, cy - 12, 4], [-16, cy - 22, 4], [-30, cy - 14 + v, 4], [-34, cy + v * 2, 4]], [15, 11, 6, 1], "capuz", VEU, 0);
  q.ovo([3, cy, 14], [24, 23, 17], "capuz", VEU);
  q.ovo([8, cy + 2, 22], [18.6, 18.4, 14], "aro", OURO);
  q.ovo([9, cy + 2.4, 28], [15.6, 15.6, 12], "escuro", cores("#1c1238", "#160e2e", "#120b26", "#0e081e", "#0e081e"));
  // um olho só, vivo como o dos inimigos
  const abre = i === 5 ? 0 : i === 4 || i === 6 ? 0.5 : 1, olha = [1.6 + 1.6 * vai(i, 0.3), 1.4 + 0.6 * r];
  q.olho([10, cy + 2, 56], [12, 8.6 * Math.max(0.2, abre)], { cores: IRIS, branco: hex("#f4f0ff"), tamanho: 0.58, pupila: "bola", olha, abre: abre ? 1 : 0 });
  // mangas largas e mãos em volta da esfera
  const ex = 26, ey = -34 + b;
  q.osso([18, -52 + b, 4], [36, -44 + b, 10], 8, 9, "mangaL", VEU, 1); q.osso([36, -44 + b, 12], [41, -37 + b, 20], 4, 3.6, "maoL", MAO, 1);
  q.bola([ex, ey, 24], 13.6, "esfera", ESFERA);
  q.osso([-18, -50 + b, 20], [-2, -32 + b, 32], 9, 10.4, "mangaP", VEU); q.ovo([0, -30 + b, 36], [6.4, 7.6, 6], "forro", VEU, 3); q.osso([2, -30 + b, 40], [12, -26 + b, 44], 4.4, 4, "maoP", MAO);
  for (const [dx, dy] of [[4, -8], [8, -4], [9, 1]]) q.osso([12, -27 + b, 45], [12 + dx, -27 + b + dy, 48], 2.2, 1.5, "dedoP" + dx, MAO); for (const [dx, dy] of [[-4, -4], [-6, 1], [-4, 6]]) q.osso([41, -36 + b, 34], [41 + dx, -36 + b + dy, 38], 2, 1.4, "dedoL" + dy, MAO, 1);
  // dentro da esfera, um cavaleiro que ele já viu
  q.letras(["..RR....", ".RAAA...", "..AVVV..", "..AVYV..", "..AAA...", ".RAAAA..", ".RRMAA..", ".R.AA...", "...A.A.."], ex - 4, ey - 5, 60, "visao", ESFERA, { R: hex("#e84c50"), A: hex("#d4ecf4"), V: hex("#14284c"), Y: hex("#fff3c4"), M: hex("#8cb4cc") });
  const t = q.pronto({ sombra: 4 });
  brilho(t, 60 + ex, 124 + ey, 22, ESFERA[1], 0.26 + 0.06 * r);
  if (abre) brilho(t, 60 + 10, 124 + cy + 2, 18, IRIS[1], 0.26);
  return t;
}

// ------------------------------------------------------------ a medusa, com a injeção na mão
const JADE = cores("#d8ffc0", "#8ce08c", "#48a86c", "#2a7260", "#1b4a4a"), CAUDA = cores("#a8f0b8", "#3cb484", "#247c6c", "#1a5458", "#123640"), VENTRE = cores("#fffbd4", "#f0e09c", "#c4a868", "#8c7450", "#5c4c3c"), TUNICA = cores("#ffffff", "#ece4fc", "#beb0e0", "#8878b4", "#5a4e84");
const MECHAS = [CAUDA, cores("#d0fff4", "#54dccc", "#2c98a4", "#1e6078", "#163e54"), cores("#ffd4f0", "#f070c0", "#b04098", "#702a6c", "#421c48")], LIQUIDO = cores("#fcffc8", "#c8ff5c", "#7cdc3c", "#3c943c", "#245c38");

function medusa(i) {
  const q = new Quadro(136, 60, 128, 132), r = vai(i), b = Math.round(1.4 * r), v = vai(i, 0.2);
  // o corpo de serpente, enrolado
  const placas = { marca: (s, l) => (l > 0.42 ? (s % 6 < 1.4 ? cores("#c4a868", "#c4a868", "#8c7450", "#5c4c3c", "#5c4c3c") : VENTRE) : Math.abs(((s + 100) % 13) - 6.5) < 3 && l < 0.1 && l > -0.55 ? 1 : 0) };
  q.tubo([[26, -8, -16], [46, -12, -16], [54, -26, -16], [48 + v, -40, -16], [54 + 2 * v, -50, -16]], [9, 7.4, 5.4, 3.6, 1], "ponta", CAUDA, { ...placas, escurece: 1 });
  q.tubo([[2, -46 + b, 0], [-8, -34 + b, 0], [-30, -28, 2], [-40, -16, 8], [-22, -9, 16], [6, -8, 20], [30, -8.6, 16], [40, -14, 2]], [9, 10.4, 11.6, 11.6, 10.6, 9.6, 9, 8], "cauda", CAUDA, placas);
  // túnica, cinto e tronco
  q.osso([13, -58 + b, 0], [26, -50 + b, 8], 4.6, 3.8, "bracoL", JADE, 1);
  q.ovo([3, -52 + b, 6], [11.4, 12, 9], "tronco", TUNICA);
  q.pano([2, -46 + b, 11], [-1, -34 + b, 15], 6, "tunica", TUNICA, { dobras: 5, fundo: 8, vinco: 0.8, barra: (u) => 2.4 * Math.abs(Math.sin(u * 8)) });
  q.osso([-8, -44 + b, 14], [13, -44 + b, 14], 2.2, 2.2, "cinto", OURO); q.bola([4, -44 + b, 18], 3.4, "joia", LIQUIDO);
  // as serpentes do cabelo, as de trás primeiro
  const cy = -78 + b;
  const cobras = [[-150, 34, 0, -20], [-122, 40, 1, -18], [-96, 38, 2, -16], [-70, 38, 0, -16], [-44, 34, 1, -18], [-172, 32, 2, -12], [172, 34, 0, 6], [150, 30, 1, 8]];
  cobras.forEach(([ang, comp, k, z], n) => {
    const a = (ang * Math.PI) / 180 + 0.1 * vai(i, n * 0.23), em = (d, o) => [4 + Math.cos(a) * d - Math.sin(a) * o, cy - 4 + Math.sin(a) * d * 0.95 + Math.cos(a) * o], s = n % 2 ? 1 : -1, o1 = 5 * s + 2 * vai(i, n * 0.3), [hx, hy] = em(comp, 4 * s);
    q.tubo([[...em(8, 0), z], [...em(comp * 0.45, o1), z], [...em(comp * 0.75, -o1 * 0.6), z], [hx, hy, z]], [5, 4.6, 3.8, 3.4], "cobra" + n, MECHAS[k], { marca: (d) => ((d + 3) % 9 < 3 ? 1 : 0) });
    const f = Math.cos(a) > 0.1 ? 1 : -1;
    q.ovo([hx + f * 2, hy, z + 3], [6, 4.4, 4], "cobra" + n, MECHAS[k]); q.ponto(hx + f * 4, hy - 1, z + 12, "cobra" + n, MECHAS[k], 0, TINTA); q.ponto(hx + f * 3, hy - 1, z + 12, "cobra" + n, MECHAS[k], 0, hex("#fff08c"));
    if ((i + n) % 4 === 0) for (const [u, w] of [[8, 1], [9, 1], [10, 0], [10, 2]]) q.ponto(hx + f * u, hy + w, z, "lingua" + n, MECHAS[2], 1, hex("#ff5c7c"));
  });
  // a cabeça
  q.osso([4, -62 + b, 8], [6, cy + 8, 12], 5.4, 5.4, "pescoco", JADE, 1);
  q.ovo([6, cy, 20], [17, 15.6, 13], "cabeca", JADE); q.ovo([10, cy + 7, 22], [12, 8, 10], "cabeca", JADE);
  q.placa([[-10, cy + 1], [-5, cy + 6], [-13, cy + 9]], 24, "brinco", OURO, 1);
  q.tubo([[-10, cy - 7, 30], [6, cy - 12, 36], [22, cy - 8, 30]], 2.4, "tiara", OURO); q.placa([[4, cy - 13], [11, cy - 13], [7.5, cy - 21]], 38, "pedra", LIQUIDO, (x) => (x < 7.5 ? 0 : 2)); q.placa([[4, cy - 13], [11, cy - 13], [7.5, cy - 7]], 39, "pedra", LIQUIDO, 2);
  const abre = i === 6 ? 0 : 1, ambar = cores("#a0701c", "#ffd83c", "#fff8a8");
  q.olho([5, cy + 1, 44], [4.8, 4.2], { cores: ambar, pupila: "fenda", brabo: 0.4, abre }); q.olho([18, cy + 1, 44], [3.8, 4], { cores: ambar, pupila: "fenda", brabo: -0.4, abre });
  q.risco([[7, cy + 9], [11, cy + 11], [16, cy + 10], [19, cy + 8]], JADE[4], "cabeca"); for (const x of [9, 15]) q.placa([[x - 1.4, cy + 10], [x + 1.4, cy + 10], [x, cy + 14]], 42, "presa" + x, OSSO, 0);
  // a seringa, segurada como uma lança
  const A = [-22, -40 + b], B = [66, -56 + b + v], em = (u, o = 0) => { const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy); return [lerp(A[0], B[0], u) - (dy / d) * o, lerp(A[1], B[1], u) + (dx / d) * o]; };
  const chapa = (u0, u1, w, z, parte, rampa, tom) => q.placa([em(u0, -w), em(u1, -w), em(u1, w), em(u0, w)], z, parte, rampa, tom), acima = (x, y, u) => { const dx = B[0] - A[0], dy = B[1] - A[1]; return ((x - A[0]) * -dy + (y - A[1]) * dx) / Math.hypot(dx, dy); };
  chapa(0, 0.16, 1.4, 34, "embolo", ACO, 1); chapa(-0.02, 0.02, 7, 35, "apoio", ACO, (x, y) => (acima(x, y) < -2 ? 0 : 2)); chapa(0.14, 0.18, 9, 36, "aba", ACO, (x, y) => (acima(x, y) < -3 ? 0 : 2));
  chapa(0.18, 0.68, 6.4, 34, "vidro", cores("#ffffff", "#d8f4f4", "#a4d0d8", "#6c9cac", "#48707f"), (x, y) => (acima(x, y) < -4 ? 0 : 1)); chapa(0.3, 0.66, 5.2, 36, "remedio", LIQUIDO, (x, y) => (acima(x, y) < -2.6 ? 0 : acima(x, y) < 2.4 ? 1 : 2));
  for (let k = 0; k < 5; k++) { const [x0, y0] = em(0.34 + k * 0.07, 1), [x1, y1] = em(0.34 + k * 0.07, 5); q.risco([[x0, y0], [x1, y1]], LIQUIDO[4], "remedio"); }
  chapa(0.68, 0.74, 3.6, 35, "bico", ACO, 1); q.osso([...em(0.74), 34], [...em(1), 34], 1.1, 0.7, "agulha", ACO);
  // as mãos por cima dela
  q.osso([-9, -58 + b, 16], [-17, -46 + b, 30], 5, 4, "bracoP", JADE); q.osso([-17, -46 + b, 30], [...em(0.12), 40], 4, 3.6, "bracoP", JADE); q.bola([...em(0.12), 42], 4.6, "maoP", JADE);
  q.osso([26, -50 + b, 8], [...em(0.6, 7), 26], 3.8, 3.4, "bracoL", JADE, 1); q.bola([...em(0.6, 6), 40], 4.2, "maoL", JADE, 1);
  q.osso([-15, -49 + b, 32], [-18, -45 + b, 34], 5.2, 5.2, "bracelete", OURO);
  const t = q.pronto({ sombra: 4 }), [gx, gy] = em(1.02), f = i / QUADROS;
  t.px(Math.round(60 + gx), Math.round(128 + gy + f * 10), LIQUIDO[1]); if (f < 0.6) t.px(Math.round(60 + gx), Math.round(129 + gy + f * 10), LIQUIDO[2]);
  brilho(t, 60 + em(0.48)[0], 128 + em(0.48)[1], 17, LIQUIDO[1], 0.24 + 0.05 * r);
  return t;
}

// ------------------------------------------------------------ o kernel: a tela azul usa coroa
const CASCO = cores("#c4bce4", "#80789c", "#565074", "#39345a", "#24203e"), TELA = cores("#8cc4ff", "#3c7cf4", "#2450cc", "#183898", "#102464"), PERIGO = cores("#ffb0a0", "#f4504c", "#b82c44", "#78203c", "#48162c");

function kernel(i, golpe) {
  const q = new Quadro(142, 68, 142, 146), r = vai(i), b = r > 0.4 ? -1 : 0, raiva = golpe > 2, luz = raiva ? PERIGO : TELA;
  // a capa de cabos
  for (let k = 0; k < 9; k++) { const x = -34 + k * 7.6, m = 2.4 * vai(i, k * 0.17); q.tubo([[x * 0.6, -64 + b, -20], [x * 1.05 - 6, -40, -20 - (k % 3)], [x * 1.25 - 10 + m, -8 + (k % 2) * 4, -20 - (k % 3)]], [4, 3.6, 2.6], "cabo" + k, [CASCO, cores("#ff9cb0", "#d84468", "#98304c", "#642440", "#3c182c"), cores("#8ce8f0", "#349cb8", "#246c8c", "#1c4864", "#143044")][k % 3], 1); }
  // pernas e botas
  for (const [l, x, z, e] of [["L", 17, -6, 1], ["P", -17, 6, 0]]) { q.osso([x, -34, z], [x, -13, z], 9.4, 9, "perna" + l, CASCO, e + 1); q.bola([x, -26, z + 6], 8, "joelho" + l, CASCO, e); q.ovo([x + 4, -7, z + 6], [14, 8, 9], "bota" + l, CASCO, e); q.osso([x - 9, -15, z + 8], [x + 9, -15, z + 8], 2.6, 2.6, "cano" + l, OURO, e); }
  // braço de longe e a espada fincada
  const mx = 38, my = -50 + b;
  q.osso([24, -66 + b, 2], [40, -58 + b, 14], 9, 7, "bracoL", CASCO, 1);
  q.placa([[mx - 6, my + 8], [mx + 6, my + 8], [mx + 5, -5], [mx, 1], [mx - 5, -5]], 24, "lamina", ACO, (x) => (x < mx - 2 ? 0 : x < mx + 2 ? 1 : 2));
  for (let k = 0; k < 4; k++) q.placa([[mx - 1.6, my + 14 + k * 9], [mx + 1.6, my + 14 + k * 9], [mx + 1.6, my + 19 + k * 9], [mx - 1.6, my + 19 + k * 9]], 26, "runa" + k, luz, (k + i) % 4 < 2 ? 0 : 1);
  q.osso([mx - 14, my + 7, 30], [mx + 14, my + 7, 30], 3.4, 3.4, "guarda", OURO); q.osso([mx, my + 4, 30], [mx, my - 10, 30], 2.8, 2.8, "cabo", CASCO, 2); q.bola([mx, my - 13, 31], 4, "pomo", OURO);
  // tronco, com o núcleo aceso
  q.ovo([0, -52 + b, 4], [27, 22, 18], "tronco", CASCO); q.placa([[-20, -40 + b], [22, -40 + b], [16, -30 + b], [-14, -30 + b]], 24, "cintura", CASCO, (x, y) => (Math.round(x + 40) % 7 < 2 ? 3 : 2));
  q.placa([[-6, -60 + b], [14, -60 + b], [14, -42 + b], [-6, -42 + b]], 26, "nucleo", cores("#ffd9b0", "#d8a058", "#94643c", "#1c1424", "#1c1424"), (x, y) => (x < -4 || y < -58 + b ? 1 : x > 11 || y > -45 + b ? 2 : 4));
  q.placa([[-1, -55 + b], [9, -55 + b], [9, -47 + b], [-1, -47 + b]], 27, "chama", raiva ? cores("#ffffff", "#ffd0a0", "#ff7048", "#d83438", "#8c2038") : cores("#fff0c0", "#ffb058", "#f4603c", "#b83038", "#78203c"), i % 4 < 2 ? 1 : 2);
  for (const y of [-57, -52, -47]) for (const [x, w] of [[-9, -6], [14, 17]]) q.risco([[x, y + b], [w, y + b]], OURO[1], "tronco");
  // ventoinhas nos ombros
  for (const [l, x, z, e] of [["L", 28, 6, 1], ["P", -29, 24, 0]]) {
    q.bola([x, -68 + b, z], 14, "ombro" + l, CASCO, e); q.bola([x + 1, -68 + b, z + 6], 10, "vao" + l, cores("#2c2844", "#221e38", "#1a172c", "#141224", "#141224"));
    for (let k = 0; k < 5; k++) { const g = (k / 5) * TAU + (i / QUADROS) * (TAU / 5) * (l === "P" ? 2 : -2); q.placa([[x + 1, -68 + b], [x + 1 + Math.cos(g) * 8.6, -68 + b + Math.sin(g) * 8.6], [x + 1 + Math.cos(g + 0.7) * 8.6, -68 + b + Math.sin(g + 0.7) * 8.6]], z + 18, "pa" + l + k, ACO, e + (k % 2)); }
    q.bola([x + 1, -68 + b, z + 16], 2.6, "miolo" + l, OURO, e);
    for (const [u, w] of [[-9, -12], [0, -15], [9, -12]]) q.placa([[x + u - 3, -68 + b + w + 3], [x + u + 3, -68 + b + w + 3], [x + u * 1.35, -68 + b + w - 8]], z + 2, "espinho" + l + u, ACO, e);
  }
  // o braço de perto e a manopla no cabo da espada
  q.osso([-30, -58 + b, 28], [-22, -40 + b, 36], 8.4, 7.4, "bracoP", CASCO, 1); q.osso([-22, -40 + b, 36], [mx - 8, my + 1, 42], 8, 6.4, "manopla", CASCO); q.ovo([mx - 1, my - 1, 44], [7, 6, 6], "maoP", ACO); for (const d of [-3, 0, 3]) q.risco([[mx + 1, my - 1 + d], [mx + 5, my - 1 + d]], ACO[4], "maoP");
  // a cabeça é um monitor
  const cy = -92 + b, tomba = golpe === 3 ? 2 : 0, X0 = -19, X1 = 26;
  q.osso([2, -76 + b, 4], [2, -72 + b, 4], 8, 9, "pescoco", CASCO, 2);
  q.placa([[X0 - 6, cy - 14], [X0 + 2, cy - 18], [X0 + 2, cy + 17], [X0 - 6, cy + 12]], 28, "lado", CASCO, 3);
  q.placa([[X0, cy - 18], [X1, cy - 18 + tomba], [X1, cy + 16 + tomba], [X0, cy + 17]], 30, "monitor", CASCO, (x, y) => (y < cy - 15 + tomba || x < X0 + 3 ? 0 : x > X1 - 4 || y > cy + 12 ? 2 : 1));
  q.placa([[X0 + 5, cy - 13], [X1 - 5, cy - 13 + tomba], [X1 - 5, cy + 11 + tomba], [X0 + 5, cy + 11]], 32, "tela", luz, (x, y) => (golpe && (Math.floor(y - cy + 40) + i * 3) % 11 < golpe ? 0 : (Math.round(y) & 1) === 0 ? 2 : 1));
  const W = raiva ? hex("#fff0d8") : BRANCO, cara = { W }, dx = golpe && i % 4 === 1 ? 2 : 0, xis = ["W...W", ".W.W.", "..W..", ".W.W.", "W...W"], bravo = ["WW....", "WWWW..", ".WWWWW", ".WWWWW", "..WWW."];
  if (i === 5 && !golpe) { q.letras(["WWWWW"], X0 + 9, cy, 40, "tela", luz, cara); q.letras(["WWWW"], X0 + 25, cy, 40, "tela", luz, cara); }
  else { q.letras(golpe > 1 ? xis : bravo, X0 + 9 + dx, cy - 6, 40, "tela", luz, cara); q.letras(golpe > 2 ? xis : bravo, X0 + 25 + dx, cy - 6 + (tomba >> 1), 40, "tela", luz, cara, true); }
  q.letras([["....WWWWWWWW....", "..WWW......WWW..", ".WW..........WW."], ["...W..WW...W....", "..WWWW..WWW.WW..", ".WW...........W."], [".W..W...W..W....", "W.WW.WWW.WW.WW..", "..............W."], ["WWWWWWWWWWWWWWWW", "W..W..W..W..W..W", "WWWWWWWWWWWWWWWW"]][golpe], X0 + 14 + dx, cy + 4, 40, "tela", luz, cara);
  if (golpe > 1) for (const f of [[[X1 - 6, cy - 10], [X1 - 14, cy - 5], [X1 - 12, cy + 1], [X1 - 20, cy + 5]], [[X1 - 14, cy - 5], [X1 - 19, cy - 9]], [[X1 - 12, cy + 1], [X1 - 6, cy + 3]]]) q.risco(f, TINTA, "tela");
  // a coroa, com fogo onde devia haver joias
  q.placa([[X0 + 1, cy - 17], [X1 - 1, cy - 17 + tomba], [X1 + 1, cy - 29 + tomba], [X1 - 9, cy - 22], [X1 - 15, cy - 31], [3.5, cy - 22], [X0 + 15, cy - 31], [X0 + 9, cy - 22], [X0 - 1, cy - 29]], 34, "coroa", OURO, (x) => (x < X0 + 8 ? 0 : x > X1 - 10 ? 2 : 1));
  for (const [k, x, h] of [[0, X0 + 3, 9], [1, X0 + 14, 13], [2, X0 + 23, 15], [3, X1 - 10, 12], [4, X1 - 2, 9]]) q.tubo([[x, cy - 26, 24], [x - 2 + vai(i, k * 0.3), cy - 26 - h * 0.6, 24], [x - 6 + 2 * vai(i, k * 0.3 + 0.2), cy - 27 - h, 24]], [4.4, 3.6, 0.6], "fogo" + k, FOGO, { aceso: true });
  for (const [x, cor] of [[X0 + 9, "#e8405c"], [3.5, "#48c8f4"], [X1 - 9, "#e8405c"]]) q.bola([x, cy - 19 + tomba * 0.5, 36], 2, "joia" + x, cores("#ffffff", cor, cor, "#5c1c34", "#5c1c34"));
  if (golpe) for (const linha of [[[-18, -64], [-12, -58], [-15, -51]], ...(golpe > 1 ? [[[18, -64], [20, -57], [16, -51]], [[-16, -30], [-20, -25], [-16, -19]]] : []), ...(raiva ? [[[-12, -44], [-6, -40]], [[14, -30], [18, -24], [15, -18]]] : [])]) q.risco(linha.map(([x, y]) => [x, y + b]), i % 2 ? FOGO[1] : FOGO[2], ["tronco", "joelhoP", "joelhoL"]);
  const t = q.pronto({ sombra: 4 });
  brilho(t, 68 + 4, 142 + cy, 26, luz[1], 0.2 + 0.05 * r); brilho(t, 68 + 4, 142 - 51 + b, 14, FOGO[2], 0.34);
  // fumaça e faíscas de quem está travando
  for (let k = 0; k < golpe * 4; k++) { const f = (i / QUADROS + k * 0.27) % 1, x = Math.round(68 + [-26, 24, 6, -10][k % 4] + 5 * Math.sin(TAU * (f + k * 0.2))), y = Math.round(142 + cy - 6 - f * 26), l = 1 + Math.round(f * 2); for (let u = 0; u < l; u++) for (let w = 0; w < l; w++) if (!(t.ler(x + u, y + w) >>> 24)) t.px(x + u, y + w, k % 3 ? rgba(CASCO[f < 0.5 ? 2 : 1], 0.75 * (1 - f)) : FOGO[f < 0.5 ? 1 : 2]); }
  return t;
}

salvarChefes({ trem: [1, trem], oraculo: [1, oraculo], medusa: [1, medusa], kernel: [4, kernel] }, process.argv[2]);
