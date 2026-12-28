// Os chefes do primeiro mundo: a Gárgula Nula, a Rainha Deadlock, o Rei Recursivo e a Hidra do Legado.
//   node arte/chefes.mjs            grava as folhas em src/main/resources/chefes
//   node arte/chefes.mjs previa.png grava também uma prévia ampliada
//
// O corpo é feito de volumes, como o do cavaleiro. A hidra tem uma fileira para cada golpe: a cada acerto, uma cabeça cai.

import { TAU, hex, lerp } from "./pincel.mjs";
import { Quadro, brilho, cores, entre } from "./boneco.mjs";
import { salvarChefes, vai } from "./chefe.mjs";

const OURO = cores("#fff3b0", "#f7c548", "#c98a2c", "#8a5420", "#523018");
const OSSO = cores("#fff8e4", "#e8d9ba", "#b59d80", "#7c6756", "#4c3e3a");
const BRANCO = hex("#ffffff"), PRETO = hex("#0a1318");

// ------------------------------------------------------------ a gárgula, empoleirada na beira
const PEDRA = cores("#ece6f8", "#b3a8ce", "#776b9c", "#4a4069", "#2c2444"), ASA = cores("#b07cbc", "#82549a", "#5a366f", "#3a224c", "#251634");
const NULO = cores("#6a2fc0", "#c07bff", "#f6e2ff");

function gargula(i) {
  const q = new Quadro(132, 62, 100, 104), r = vai(i), b = r > 0.5 ? -1 : 0, a = 3 * vai(i, 0.1), pedra = { lascas: [0.42, 4] };
  for (const [l, z, raiz, punho, ...dedos] of [
    ["L", -26, [8, -46], [30, -86 + a], [62, -74 + a], [58, -58 + a], [52, -52], [50, -40], [40, -42], [32, -28]],
    ["P", -18, [-10, -46], [-32, -88 + a], [-60, -70 + a], [-57, -54 + a], [-50, -50], [-50, -34], [-39, -38], [-30, -22]],
  ]) {
    q.placa([raiz, punho, ...dedos], z, "pano" + l, ASA, (x, y) => (l === "L" ? 2 : 1) + (Math.abs(x * 0.5 + y * 0.3) % 9 < 3 ? 1 : 0));
    q.osso([...raiz, z + 3], [...punho, z + 3], 3.6, 2.4, "asa" + l, PEDRA, 1);
    for (const k of [0, 3, 5]) q.osso([...punho, z + 2], [...dedos[k], z + 2], 1.9, 0.9, "asa" + l, PEDRA, 1);
    q.osso([...punho, z + 4], [punho[0] + (l === "L" ? 2 : -2), punho[1] - 7, z + 4], 1.6, 0.6, "garra" + l, OSSO);
  }
  const [px, py] = q.tubo([[-12, -8, -8], [-30, -5, -8], [-44, -12 + r, -8], [-42, -26 + r * 2, -8]], [4.6, 3.4, 2.2, 1.6], "rabo", PEDRA, 1).at(-1);
  q.placa([[px - 7, py + 1], [px + 1, py - 12], [px + 7, py + 3], [px, py - 1]], -6, "seta", PEDRA, 1);
  for (const [l, x, z, e] of [["L", 17, -4, 1], ["P", -15, 6, 0]]) {
    q.ovo([x, -17, z], [12, 14, 9], "coxa" + l, PEDRA, { ...pedra, escurece: e }, l === "L" ? 0.3 : -0.3);
    q.ovo([x + 3, -5, z + 7], [10, 4.6, 6], "pe" + l, PEDRA, e);
    for (const k of [-5, 1, 7]) q.placa([[x + 3 + k, -4], [x + 7 + k, -4], [x + 6 + k, 1]], z + 14, "unha" + l + k, OSSO, 1);
  }
  q.ovo([0, -34 + b, 2], [17, 20, 13], "tronco", PEDRA, pedra);
  q.ovo([5, -40 + b, 8], [13, 12, 9], "tronco", PEDRA, pedra);
  for (const [l, o, c, m, z, e] of [["L", [17, -46 + b], [27, -28], [16, -9], 4, 1], ["P", [-13, -46 + b], [-14, -27], [-1, -7], 14, 0]]) {
    q.osso([...o, z], [...c, z + 3], 6.6, 4.8, "braco" + l, PEDRA, { ...pedra, escurece: e });
    q.osso([...c, z + 3], [...m, z + 5], 5.4, 4, "braco" + l, PEDRA, { ...pedra, escurece: e });
    q.ovo([m[0] + 1, m[1] + 2, z + 7], [6, 4.4, 5], "mao" + l, PEDRA, e);
    for (const k of [-3, 1, 5]) q.placa([[m[0] + k - 1, m[1] + 4], [m[0] + k + 2, m[1] + 4], [m[0] + k + 1, m[1] + 8]], z + 14, "dedo" + l + k, OSSO, 1);
  }
  const cy = -64 + b * 2, anel = { marca: (s) => (s % 6 < 1.4 ? 1 : 0) };
  q.tubo([[16, cy - 12, 4], [23, cy - 22, 4], [32, cy - 26, 4], [39, cy - 22, 4]], [5, 4, 2.6, 0.9], "chifreL", OSSO, { ...anel, escurece: 1 });
  q.placa([[-6, cy - 6], [-30, cy - 15], [-24, cy - 1], [-8, cy + 7]], 12, "orelha", PEDRA, (x, y) => (y > cy - 4 - (x + 30) * 0.1 ? 3 : 1));
  q.ovo([6, cy, 18], [19, 16.5, 15], "cabeca", PEDRA, pedra);
  q.ovo([19, cy + 7, 24], [12, 8, 10], "cabeca", PEDRA, pedra);
  q.ovo([16, cy + 14, 20], [12, 5, 8], "queixo", PEDRA, 1);
  for (const [x, h] of [[8, 6], [25, 6]]) q.placa([[x - 2, cy + 13], [x + 2, cy + 13], [x + 1, cy + 13 - h]], 45, "presa" + x, OSSO, 0);
  q.ovo([12, cy - 8, 32], [16, 4.2, 6], "testa", PEDRA, 0, 0.1);
  q.tubo([[-3, cy - 13, 24], [-12, cy - 23, 24], [-12, cy - 34, 24], [-3, cy - 40, 24]], [6, 5, 3.2, 1], "chifreP", OSSO, anel);
  q.placa([[27, cy + 3], [31, cy + 4], [28, cy + 6]], 44, "venta", PEDRA, 4);
  const abre = i === 6 ? 0 : 1, X = 5, Y = -37 + b, runa = NULO[i % 4 < 2 ? 2 : 1];
  q.olho([7, cy, 46], [5, 4.6], { cores: NULO, pupila: null, brabo: 0.45, abre });
  q.olho([22, cy, 46], [4, 4.4], { cores: NULO, pupila: null, brabo: -0.45, abre });
  // no peito, o buraco de quem não aponta para nada
  q.risco(Array.from({ length: 27 }, (_, k) => [X + 5.4 * Math.cos((k / 26) * TAU), Y + 5.4 * Math.sin((k / 26) * TAU)]), runa, "tronco");
  q.risco([[X - 5, Y + 6], [X + 6, Y - 6]], runa, "tronco");
  q.risco([[-9, -58 + b], [-5, -62 + b], [-7, -67 + b], [-3, -71 + b]], PEDRA[3], "cabeca");
  q.risco([[-22, -12], [-18, -17], [-20, -22]], PEDRA[3], "coxaP");
  const t = q.pronto({ sombra: 4 });
  if (abre) for (const x of [7, 22]) brilho(t, x + 62, cy + 100, 9, NULO[1], 0.4);
  brilho(t, X + 62, Y + 100, 13, NULO[1], 0.28 + 0.08 * r);
  return t;
}

// ------------------------------------------------------------ a rainha, com os dois cadeados que esperam um pelo outro
const VESTIDO = cores("#8fd4f8", "#4a84d8", "#2f519f", "#213470", "#161f4a"), GELO = cores("#ffffff", "#c4f0ff", "#74c8f0", "#3f8cc8", "#2a5f94");
const NEVE = cores("#ffffff", "#e2f2fd", "#aecbe8", "#7793c4", "#50689c"), CABELO = cores("#ffffff", "#cbeafc", "#8fbfe8", "#5b86c4", "#3b5896"), FERRO = cores("#e4eef8", "#9fb4cc", "#667c9c", "#3f5072", "#28344e");

function rainha(i) {
  const q = new Quadro(120, 56, 110, 118), r = vai(i), b = Math.round(r * 1.4), v = vai(i, 0.2);
  // o cabelo voa para trás
  const fios = { marca: (s, l) => (Math.abs(((l * 3 + 9) % 2) - 1) < 0.28 ? 1 : 0) };
  for (const [k, x, y, dx, dy, z] of [[0, -14, -72, -26, -14, -16], [1, -24, -66, -42, -26, -14], [2, -22, -80, -47, -52, -12]]) q.tubo([[-2, -86 + b, z], [x, y + b, z], [lerp(x, dx, 0.6), lerp(y, dy, 0.55) + b, z], [dx + v * (2 + k), dy + b + r, z]], [11, 10, 7, 0.8], "cabelo" + k, CABELO, { ...fios, escurece: k ? 0 : 1 });
  // o vestido
  const barra = (u) => 5 * Math.abs(Math.sin(u * 7 + 1)) + 2 * Math.sin(u * 3 + r);
  q.pano([0, -48 + b, 7], [-3 + v, -9 + b, 27], 0, "vestido", VESTIDO, { dobras: 5, fase: 0.1 + v * 0.03, abre: 0.8, barra, marca: (u, k) => (u > -0.05 - k * 0.1 && u < 0.3 + k * 0.28 ? NEVE : k > 0.9 ? GELO : 0) });
  q.ovo([1, -52 + b, 4], [9, 9, 7], "busto", VESTIDO);
  q.placa([[-5, -46 + b], [8, -46 + b], [2, -38 + b]], 14, "cinto", OURO, 1);
  q.tubo([[-9, -61 + b, 6], [0, -57 + b, 13], [11, -60 + b, 8]], 4.4, "gola", NEVE, { pelo: [0.5, 3, 0.3] });
  // braços abertos segurando a corrente
  const maoP = [-20, -34 + b], maoL = [30, -40 + b];
  q.osso([9, -56 + b, 0], [22, -49 + b, 4], 4.4, 3, "bracoL", VESTIDO, 1);
  q.osso([22, -49 + b, 4], [...maoL, 6], 2.6, 2.4, "maoL", NEVE);
  q.osso([-8, -56 + b, 12], [-19, -47 + b, 15], 5, 3.4, "bracoP", VESTIDO);
  q.osso([-19, -47 + b, 15], [...maoP, 17], 2.8, 2.6, "maoP", NEVE);
  const elo = (x, y, z, de) => q.ovo([x, y, z], de ? [2.6, 1.8, 1] : [1.6, 2.4, 1], "elo" + de, FERRO, de ? 0 : 1);
  for (let k = 0; k <= 12; k++) { const u = k / 12; elo(lerp(maoP[0], maoL[0], u), lerp(maoP[1], maoL[1], u) + 17 * Math.sin(Math.PI * u) + r * 0.6, 22, k % 2); }
  for (const [x, y, l, z] of [[maoP[0], maoP[1], 0, 24], [maoL[0], maoL[1], 1, 24]]) {
    const g = Math.round(v * (l ? -1 : 1));
    for (const s of [-1, 1]) q.osso([x + g + s * 4, y + 13, z], [x + g + s * 4, y + 6, z], 1.3, 1.3, "alca" + l, FERRO);
    q.osso([x + g - 3, y + 5, z], [x + g + 3, y + 5, z], 1.3, 1.3, "alca" + l, FERRO);
    q.placa([[x + g - 7.5, y + 11], [x + g + 7.5, y + 11], [x + g + 7.5, y + 24], [x + g - 7.5, y + 24]], z + 2, "cadeado" + l, OURO, (px, py) => (px < x + g - 4 ? 0 : px > x + g + 4 || py > y + 21 ? 2 : 1));
    q.letras(["KKK", "KKK", ".K.", ".K."], x + g - 1, y + 15, z + 4, "fenda" + l, OURO, { K: PRETO });
  }
  // cabeça
  const cy = -78 + b;
  q.ovo([4, cy, 16], [15.5, 14.5, 12], "cabeca", NEVE);
  q.ovo([8, cy + 6, 18], [11, 8, 10], "cabeca", NEVE);
  q.tubo([[12, cy - 14, 22], [0, cy - 13, 28], [-10, cy - 6, 26], [-12, cy + 8, 24], [-7 + v, cy + 20, 24]], [4, 6, 6, 4.4, 0.8], "mecha", CABELO, fios);
  q.tubo([[-2, cy - 13, 30], [8, cy - 10, 32], [15, cy - 5, 28]], [5, 4.6, 0.8], "franja", CABELO, fios);
  q.tubo([[10, cy - 13, 28], [19, cy - 8, 26], [21, cy + 3, 22]], [4.6, 3.4, 0.8], "franja", CABELO, fios);
  // coroa de gelo
  for (const [x, h, w] of [[-9, 11, 3.6], [-3, 17, 4], [5, 23, 4.6], [13, 17, 4], [19, 11, 3.4]]) {
    q.placa([[x - w, cy - 13], [x + w, cy - 13], [x + (x - 5) * 0.28, cy - 14 - h]], 27, "espeto" + x, GELO, (px) => (px < x + (x - 5) * 0.1 ? 0 : 2));
  }
  q.tubo([[-13, cy - 12, 30], [4, cy - 14, 36], [21, cy - 12, 30]], 2.4, "coroa", OURO);
  q.bola([5, cy - 14, 38], 2.8, "joia", cores("#ffffff", "#8fe8ff", "#2fa8e8", "#1c5fae", "#123a70"));
  const olhar = { K: hex("#18284e"), B: hex("#2870c8"), C: hex("#6fe0ff"), W: BRANCO };
  q.letras(i === 5 ? ["....", "....", "....", "KKKK"] : ["KKKK", "KWBK", ".BBK", ".CC."], 4, cy, 44, "olhos", NEVE, olhar);
  q.letras(i === 5 ? ["...", "...", "...", "KKK"] : ["KKK", "WBK", "BBK", "CC."], 14, cy, 44, "olhos", NEVE, olhar);
  for (const [x, d] of [[3, 0], [4, 0], [5, 1], [6, 1], [15, 1], [16, 0], [17, 0]]) q.ponto(x, cy - 3 + d, 44, "cabeca", NEVE, 0, CABELO[3]);
  q.risco([[9, cy + 8], [12, cy + 8]], hex("#34508c"));
  const t = q.pronto({ sombra: 3 });
  for (const [x, y, f] of [[-40, -88, 0], [42, -70, 3], [36, -14, 5], [-44, -40, 6]]) { const k = (i + f) % 8; if (k < 4) { t.px(56 + x, 110 + y, BRANCO); if (k < 2) for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.px(56 + x + u, 110 + y + w, GELO[1]); } }
  return t;
}

// ------------------------------------------------------------ o rei: em cima da coroa dele há outro rei, e em cima da coroa desse...
const MANTO = cores("#ff8a72", "#d8404c", "#9c2648", "#661a3e", "#3e122e"), ARMINHO = cores("#ffffff", "#f6ecdc", "#cbb8ae", "#8f7c84", "#5e5060"), PELE = cores("#ffe6c4", "#f2b98c", "#c98463", "#92564c", "#5c3238"), BARBA = cores("#ffffff", "#e6e8f4", "#b0b4d0", "#787ca4", "#4e5078");

/** Um rei de tamanho k com os pés em (x, y). Devolve onde fica o alto da coroa. */
function umRei(q, x, y, k, i, n) {
  const p = (s) => s + n, z = -n * 60, r = vai(i, n * 0.12), b = k > 0.4 ? Math.round(r * k) : 0, em = (u, v, w = 0) => [x + u * k, y + v * k + b, z + w * k];
  q.pano([x, y - 34 * k + b, 9 * k], [x - 1 * k, y - 2 * k, 21 * k], z, p("manto"), MANTO, { dobras: 4, fase: 0.2, fundo: 8 * k, barra: () => 0, marca: (u, v) => (v > 0.86 ? ARMINHO : u > 0.12 && u < 0.62 ? cores("#ffe7a0", "#e8b04c", "#a8743c", "#6c4430", "#442a24") : u > 0 && u < 0.76 ? ARMINHO : 0) });
  q.tubo([em(-14, -32, 8), em(-2, -27, 14), em(13, -32, 10)], 5.4 * k, p("arminho"), ARMINHO, k > 0.4 ? { marca: (s, l) => (s % 9 < 2 && Math.abs(l) < 0.3 ? cores("#4a3a4c", "#4a3a4c", "#4a3a4c", "#3a2c3c", "#3a2c3c") : 0) } : 0);
  // o cetro na mão de perto e a outra na cintura
  q.osso(em(-22, -2, 16), em(-22, -44, 16), 1.5 * k + 0.2, 1.5 * k + 0.2, p("cetro"), OURO);
  q.bola(em(-22, -47, 17), 4.4 * k, p("orbe"), cores("#fff0d0", "#ffb45c", "#e86c38", "#a03c34", "#5c2030"));
  q.osso(em(-13, -29, 12), em(-21, -20, 16), 5 * k, 4.6 * k, p("mangaP"), MANTO);
  q.bola(em(-22, -19, 19), 3.8 * k, p("maoP"), PELE);
  q.osso(em(13, -28, 6), em(18, -18, 12), 4.6 * k, 4.2 * k, p("mangaL"), MANTO, 1);
  q.bola(em(16, -16, 14), 3.4 * k, p("maoL"), PELE);
  q.ovo(em(3, -42, 12), [12.5 * k, 11 * k, 10 * k], p("cabeca"), PELE);
  // barba, bigode e sobrancelhas
  q.tubo([em(3, -37, 19), em(6, -28, 21), em(7 + r, -14, 18)], [10 * k, 8 * k, 1.4 * k], p("barba"), BARBA, k > 0.4 ? { marca: (s, l) => (Math.abs(((l * 4 + 9) % 2) - 1) < 0.25 && s > 6 ? 1 : 0) } : 0);
  q.osso(em(9, -37, 27), em(1, -34, 26), 3 * k, 1.6 * k, p("bigode"), BARBA);
  q.osso(em(10, -37, 27), em(18, -34, 24), 3 * k, 1.4 * k, p("bigode"), BARBA);
  q.ovo(em(11, -40, 28), [3.4 * k, 2.8 * k, 2.6 * k], p("nariz"), PELE);
  if (k > 0.4) {
    const fecha = i === 4 + n, olhar = { K: PRETO, Y: hex("#ffd070") };
    for (const u of [4, 14]) q.letras(k < 0.6 ? ["K", "K"] : fecha ? ["..", "KK"] : ["KK", "KY", "KK"], x + u * k, y - 47 * k + b, z + 40 * k + 20, "cabeca" + n, PELE, olhar);
    q.osso(em(0, -51, 34), em(7, -49, 36), 1.9 * k, 1.5 * k, p("sobrancelha"), BARBA);
    q.osso(em(13, -49, 35), em(19, -51, 33), 1.7 * k, 1.4 * k, p("sobrancelha"), BARBA);
  } else for (const u of [4, 13]) q.ponto(Math.round(x + u * k), Math.round(y - 43 * k), z + 60, p("cabeca"), PELE, 0, PRETO);
  // coroa
  const topo = -55, w = 12.5;
  q.placa([em(-w + 3, topo + 5), em(w + 3, topo + 5), em(w + 5, topo - 7), em(w - 3, topo - 1), em(9, topo - 10), em(3, topo - 1), em(-3, topo - 10), em(-w + 9, topo - 1), em(-w + 1, topo - 7)].map(([a, c]) => [a, c]), z + 34 * k, p("coroa"), OURO, (px) => (px < x - 4 * k ? 0 : px > x + 10 * k ? 2 : 1));
  if (k > 0.4) for (const [u, cor] of [[-4, "#e23c4c"], [3, "#3fb0f0"], [10, "#e23c4c"]]) q.bola(em(u, topo + 1, 36), 1.7 * k + 0.2, p("joia" + u), cores("#ffffff", cor, cor, "#5c1c34", "#5c1c34"));
  return [x + 3 * k, y + (topo - 3) * k + b];
}
function rei(i) {
  const q = new Quadro(84, 40, 99, 103); let x = -1, y = 0;
  for (const [n, k] of [[0, 0.92], [1, 0.48], [2, 0.26]]) [x, y] = umRei(q, x, y, k, i, n);
  return q.pronto({ sombra: 3 });
}

// ------------------------------------------------------------ a hidra, remendada há vinte anos
const ESCAMA = cores("#c4f8d0", "#58cc98", "#2b8f78", "#1b5c5c", "#113a44"), VENTRE = cores("#fff6cc", "#f0d68e", "#c79f60", "#8e6c48", "#5c4636"), CRISTA = cores("#ffc8dc", "#f46c9c", "#b83c7c", "#7a285e", "#4a1a42"), CURATIVO = cores("#ffeed4", "#f0c8a0", "#c4946c", "#8c6450", "#5c4038");

/** Uma cabeça com a nuca em (x, y). ang inclina; caida: já levou o golpe. */
function cabecaDaHidra(q, n, [x, y, z], ang, i, caida, tonta) {
  const p = (s) => s + n, c = Math.cos(ang), s = Math.sin(ang), em = (u, v, w = 0) => [x + u * c - v * s, y + u * s + v * c, z + w], boca = caida ? 1 : 3 + 2 * Math.max(0, vai(i, n * 0.3));
  for (const [u, v, a] of [[-8, -8, -0.5], [-11, -1, 0], [-7, -13, -1]]) { const [bx, by] = em(u + 5, v + 2); q.placa([[bx, by - 3], [bx, by + 4], [bx + 15 * Math.cos(Math.PI + a * 0.6 + ang), by + 15 * Math.sin(Math.PI * 1.0 - a * 0.6 + ang) * (a ? -1 : 1) * 0.6 + a * 6]], z - 2, p("crista"), CRISTA, a < -0.7 ? 2 : 1); }
  q.ovo(em(14, 7 + boca, 1), [11, 3.6, 6], p("queixo"), VENTRE, 0, ang + 0.1 + boca * 0.03);
  if (!caida) q.placa([em(8, 3), em(24, 3), em(22, 5 + boca), em(8, 6 + boca)].map(([a, b]) => [a, b]), z + 3, p("goela"), CRISTA, 3);
  q.ovo(em(3, -1, 4), [11.5, 9.5, 9], p("cabeca"), ESCAMA, 0, ang);
  q.ovo(em(15, 0, 6), [11.5, 5.6, 7], p("cabeca"), ESCAMA, 0, ang);
  q.ovo(em(5, -7, 11), [6.4, 3, 4], p("testa"), ESCAMA, 0, ang + 0.35);
  for (const u of [11, 17, 23]) q.placa([em(u - 1.6, 4), em(u + 1.6, 4), em(u, 8)].map(([a, b]) => [a, b]), z + 18, p("dente" + u), OSSO, 0);
  const [vx, vy] = em(23, -2); q.placa([[vx - 1, vy - 1], [vx + 1.4, vy], [vx, vy + 1.4]], z + 16, p("venta"), ESCAMA, 4);
  const [ox, oy] = em(7, -2).map(Math.round);
  if (caida) for (const d of [-2, -1, 0, 1, 2]) for (const e of [d, -d]) q.ponto(ox + d, oy + e, z + 22, p("x"), ESCAMA, 0, PRETO);
  else q.olho([ox, oy, z + 22], [3.6, 3.8], { cores: cores("#a83c1c", "#ffb830", "#fff08c"), pupila: "fenda", brabo: tonta ? -0.2 : 0.4, abre: i === (2 + n * 2) % 8 ? 0 : tonta ? 0.5 : 1 });
}
function hidra(i, golpe) {
  const q = new Quadro(146, 62, 126, 130), r = vai(i), placas = (s, l) => (l > 0.25 ? VENTRE : 0);
  // rabo e corpo
  const rabo = q.tubo([[-22, -14, -10], [-46, -7, -8], [-56, -16, -8], [-50 + r, -28, -8]], [11, 7, 4, 1.4], "rabo", ESCAMA, 1);
  for (const k of [24, 40, 56, 72]) { const [x, y] = rabo[Math.min(rabo.length - 1, k)]; q.placa([[x - 3, y - 4], [x + 3, y - 4], [x - 3, y - 14]], -12, "espinho", CRISTA, 2); }
  q.ovo([-8, -20, 0], [29, 20, 18], "corpo", ESCAMA, { marca: (u, v) => (v > 0.45 - u * 0.5 && u > -0.2 ? VENTRE : 0) });
  for (const [x, z, e] of [[12, -4, 1], [-22, 10, 0], [2, 14, 0]]) { q.ovo([x, -10, z], [9, 10, 8], "perna" + x, ESCAMA, e); q.ovo([x + 4, -3.6, z + 5], [9, 3.8, 6], "pe" + x, ESCAMA, e); for (const k of [2, 6, 10]) q.placa([[x + k, -3], [x + k + 3, -3], [x + k + 3, 1]], z + 14, "unha" + x + k, OSSO, 1); }
  // três pescoços: a cada golpe, o de cima dorme no chão. A última cabeça é a mais teimosa: no terceiro golpe ela só fica tonta
  const pescocos = [
    { z: -14, vivo: [[-16, -32], [-30, -62], [-18, -88], [-6 + 2 * vai(i), -102]], ang: 0.05, caido: [[-16, -34], [-34, -44], [-50, -34], [-58, -22]], tomba: 2.6 },
    { z: 4, vivo: [[-6, -34], [2, -58], [16, -66], [24 + 2 * vai(i, 0.35), -78]], ang: 0.1, caido: [[-4, -34], [14, -50], [34, -40], [38, -20]], tomba: 0.9 },
    { z: 20, vivo: golpe > 2 ? [[4, -30], [10, -56], [30, -66], [44 + 3 * vai(i, 0.65), -48]] : [[4, -30], [20, -38], [30, -28], [44 + 2 * vai(i, 0.65), -40]], ang: golpe > 2 ? 0.42 : 0.15, caido: [[4, -30], [18, -34], [32, -22], [36, -10]], tomba: 0.3 },
  ];
  pescocos.forEach(({ z, vivo, ang, caido, tomba }, n) => {
    const cai = golpe > n && n < 2, pts = (cai ? caido : vivo).map(([x, y]) => [x, y, z]), fim = pts.at(-1);
    const c = q.tubo(pts, [10, 8, 6.6, 6], "pescoco" + n, ESCAMA, { marca: placas });
    if (!cai) for (let k = 14; k < c.length - 8; k += 13) { const [x, y] = c[k], [a, b] = c[k + 2], t = Math.hypot(a - x, b - y) || 1, nx = (b - y) / t, ny = -(a - x) / t; q.placa([[x - (4 * (a - x)) / t, y - (4 * (b - y)) / t], [x + (4 * (a - x)) / t, y + (4 * (b - y)) / t], [x + nx * 17, y + ny * 17]], z - 6, "crina" + n, CRISTA, 1); }
    // os remendos de sempre
    const [mx, my] = c[Math.floor(c.length * (0.42 + n * 0.08))];
    if (n !== 1) { q.osso([mx - 6, my - 3, z + 9], [mx + 5, my + 2, z + 9], 2.2, 2.2, "curativo" + n, CURATIVO); q.risco([[mx - 2, my - 1], [mx + 1, my]], CURATIVO[3], "curativo" + n); }
    cabecaDaHidra(q, n, fim, cai ? tomba : ang + 0.06 * vai(i, n * 0.3 + 0.1), i, cai, golpe > 2);
  });
  q.placa([[-26, -30], [-13, -33], [-11, -20], [-24, -18]], 30, "remendo", CRISTA, (x, y) => ((x + y) % 6 === 0 ? 1 : 2));
  for (const [a, b] of [[[-28, -28], [-23, -28]], [[-28, -23], [-23, -23]], [[-14, -29], [-9, -30]], [[-13, -24], [-8, -25]]]) q.risco([a, b], VENTRE[0]);
  return q.pronto({ sombra: 4 });
}

salvarChefes({ gargula: [1, gargula], rainha: [1, rainha], rei: [1, rei], hidra: [4, hidra] }, process.argv[2]);
