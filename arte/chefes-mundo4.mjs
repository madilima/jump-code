// Os chefes do quarto mundo: o Mamute Imutável, o Cisne Polimorfo, o Yeti 404 e o Cérbero do Merge.
//   node arte/chefes-mundo4.mjs            grava as folhas em src/main/resources/chefes
//   node arte/chefes-mundo4.mjs previa.png grava também uma prévia ampliada

import { TAU, hex, lerp, mix } from "./pincel.mjs";
import { Quadro, TINTA, cores } from "./boneco.mjs";
import { QUADROS, salvarChefes, vai } from "./chefe.mjs";

const OSSO = cores("#fff8e4", "#f0e2c4", "#c4ac8c", "#8a745e", "#544440"), GELO = cores("#ffffff", "#c8f2ff", "#7accf2", "#4490cc", "#2c6298"), BRANCO = hex("#ffffff");
const NARIZ = cores("#7c7c9c", "#34304c", "#1c1a2c", "#12101c", "#12101c");

// ------------------------------------------------------------ o mamute, com os pés no mesmo gelo há dez mil anos
const LA = cores("#e8b484", "#b0703e", "#7e4a2a", "#54301e", "#351d18");

function mamute(i) {
  const q = new Quadro(148, 72, 112, 116), r = vai(i), b = r > 0.3 ? 1 : 0, v = vai(i, 0.15), pelo = { pelo: [0.34, 6, 0.15] };
  q.tubo([[-52, -50, -10], [-62, -40, -10], [-60 + 2 * v, -26, -10]], [4, 2.6, 2.4], "rabo", LA, 1);
  // cristais nas costas
  for (const [x, y, h, w, a] of [[-46, -72, 20, 6, -0.4], [-32, -82, 30, 8, -0.2], [-14, -86, 34, 8, 0], [4, -82, 24, 7, 0.2]]) q.placa([[x - w, y + 12], [x + w, y + 12], [x + w * 0.9 + a * h, y - h * 0.45], [x + a * h * 1.2, y - h * 0.75], [x - w * 0.8 + a * h, y - h * 0.4]], -6, "cristal" + x, GELO, (px, py) => (px < x + a * (y - py) * 0.6 - 1 ? 0 : px < x + a * (y - py) * 0.6 + w * 0.4 ? 1 : 2));
  // pernas grossas
  for (const [n, x, z, e] of [[0, -34, -12, 1], [1, 18, -12, 1], [2, -44, 8, 0], [3, 2, 10, 0]]) {
    q.osso([x, -30, z], [x, -7, z], 12, 10.4, "perna" + n, LA, { ...pelo, escurece: e });
    for (const d of [-6, 0, 6]) q.ovo([x + d + 2, -2.4, z + 10], [3.2, 2.8, 2], "unha" + n, OSSO, e + 1);
  }
  // o corpo peludo, com a franja comprida na barriga
  q.ovo([-20, -52 + b, 0], [40, 35, 24], "corpo", LA, pelo);
  for (let k = 0; k < 9; k++) { const x = -56 + k * 8.4, y = -40 + 9 * Math.sin((k / 8) * Math.PI) + b; q.tubo([[x, y, 12], [x + 1, y + 13, 14], [x + 3 + v, y + 24 - Math.abs(k - 4), 12]], [8, 6.4, 0.8], "franja" + (k % 2), LA, { ...pelo, escurece: k > 5 ? 1 : 0 }); }
  // cabeça alta, com topete
  const cy = -68 + b;
  q.ovo([26, cy + 26, 16], [17, 20, 14], "cabeca", LA, pelo);
  q.ovo([28, cy, 18], [22, 22, 18], "cabeca", LA, pelo);
  q.ovo([22, cy - 18, 20], [14, 10, 11], "topete", LA, { pelo: [0.4, 4, 0.2] }); for (const [x, w] of [[12, 5], [20, 6], [29, 5]]) q.tubo([[x, cy - 16, 30], [x + 4, cy - 9, 34], [x + 3 + v, cy - 1, 32]], [w, w * 0.8, 0.8], "topete", LA, pelo);
  q.tubo([[8, cy - 8, 36], [-2, cy + 2, 40], [-3 - v, cy + 16, 40], [6, cy + 22, 38]], [5, 10, 9.4, 4], "orelha", LA, { ...pelo, escurece: 0 });
  // presas e tromba
  q.tubo([[44, cy + 22, 18], [60, cy + 38, 16], [72, cy + 26, 16], [68, cy + 6, 16]], [4.6, 4.4, 3.2, 0.8], "presaL", OSSO, 1);
  const tromba = { marca: (s) => (s % 6 < 1.4 ? 1 : 0) };
  q.tubo([[42, cy + 6, 26], [54, cy + 20, 28], [55 + r, cy + 38, 28], [47 + 2 * v, cy + 51, 28], [57 + 3 * v, cy + 55, 28]], [11, 9, 6.6, 5, 3.8], "tromba", LA, tromba);
  q.tubo([[30, cy + 24, 44], [44, cy + 44, 46], [60, cy + 40, 46], [64, cy + 18, 46]], [5.4, 5.2, 3.8, 0.8], "presaP", OSSO);
  const abre = i === 6 ? 0 : 0.8;
  q.olho([37, cy + 1, 48], [4, 4], { cores: cores("#1c5c8c", "#58c8f4", "#e0fcff"), brabo: 0.4, abre });
  q.osso([30, cy - 6, 42], [42, cy - 3, 42], 2.6, 2, "sobrancelha", LA, 2);
  // o bloco de gelo que nunca derreteu
  const topo = (x) => -11 - 3 * Math.abs(((x * 0.07 + 20) % 1) - 0.5) * 4 - (Math.abs(x) % 23 < 6 ? 3 : 0), t = q.pronto({ sombra: 4 });
  for (let x = -62; x <= 36; x++) { const y0 = Math.round(topo(x) + Math.max(0, Math.abs(x + 13) - 42) * 1.5); for (let y = y0; y <= 1; y++) {
    const px = 72 + x, py = 112 + y, c = t.ler(px, py), beira = y === y0 || x === -62 || x === 36 || y === 1, risca = (x * 2 + y * 3 + 300) % 34 < 3;
    const cor = y <= y0 + 1 ? GELO[0] : risca ? GELO[1] : (x + 200) % 31 < 15 ? GELO[2] : mix(GELO[2], GELO[3], 0.45);
    t.px(px, py, beira ? TINTA : c >>> 24 ? mix(c, cor, y <= y0 + 1 ? 0.95 : 0.62) : cor);
  } }
  for (let x = 0; x < t.w; x++) for (let y = 114; y < t.h; y++) t.px(x, y, 0);
  return t;
}

// ------------------------------------------------------------ o cisne, que troca a cor das penas
const PENA = cores("#ffffff", "#e6f0fe", "#b8c8ec", "#8290c4", "#565e94"), BICO = cores("#ffdca0", "#ffa040", "#dc6c2c", "#944028", "#5c2828");
const VITRAIS = [cores("#ffffff", "#ffd0ea", "#f498cc", "#b8609c", "#784070"), cores("#ffffff", "#d4f4ff", "#8cd4f8", "#5494cc", "#385e90"), cores("#ffffff", "#e8dcff", "#bca4f4", "#8068c0", "#54448c")];

function cisne(i) {
  const q = new Quadro(136, 76, 108, 112), r = vai(i), b = r > 0.3 ? 1 : 0, v = vai(i, 0.15);
  // o leque de penas: a cor corre de uma para a outra
  for (let k = 0; k < 9; k++) {
    const a = (lerp(196, 84, k / 8) + 2 * v) * (Math.PI / 180), d = 40 + 15 * Math.sin((k / 8) * Math.PI), cor = VITRAIS[(k + Math.floor((i / QUADROS) * 3)) % 3], x0 = -20, y0 = -22;
    q.tubo([[x0, y0, -30 + k], [x0 + Math.cos(a) * d * 0.55, y0 - Math.sin(a) * d * 0.55, -30 + k], [x0 + Math.cos(a) * d, y0 - Math.sin(a) * d, -30 + k]], [3, 8.6, 7.6, 1], "pena" + k, cor, { marca: (s, l) => (Math.abs(l) < 0.14 ? -1 : 0) });
  }
  // pés
  for (const [n, x, z, e] of [[0, 8, -4, 1], [1, -8, 8, 0]]) { q.osso([x, -8, z], [x, -2, z], 2.4, 2, "pe" + n, BICO, e); q.placa([[x - 5, 1], [x + 10, 1], [x + 7, -3], [x + 1, -5]], z + 6, "pe" + n, BICO, e + 1); }
  // corpo e asa dobrada
  q.ovo([-8, -23 + b, 4], [31, 17.6, 17], "corpo", PENA, 0, 0.08);
  q.placa([[-32, -28 + b], [-56, -40 + b], [-30, -14 + b]], 0, "corpo", PENA, 2);
  for (const [n, x, y, c] of [[0, -6, -34, 32], [1, -4, -28, 30], [2, -1, -22, 26]]) q.tubo([[x + 14, y + 6 + b, 18 + n * 3], [x, y + b, 20 + n * 3], [x - c * 0.6, y + 3 + b, 20 + n * 3], [x - c, y - 3 + b - v, 18 + n * 3]], [4, 9, 6.6, 0.8], "asa" + n, PENA, { marca: (s, l) => (s % 8 < 1.4 && l > -0.2 ? 1 : 0) });
  // pescoço em S e cabeça
  const cy = -86 + b;
  q.tubo([[12, -26 + b, 10], [32, -36 + b, 12], [30, -54 + b, 12], [17, -66 + b, 12], [19, cy + 4, 12]], [11, 9, 7.4, 6.4, 6.6], "pescoco", PENA);
  q.ovo([25, cy, 18], [11.6, 10, 9], "cabeca", PENA);
  q.placa([[29, cy - 5], [36, cy - 4], [37, cy + 5], [28, cy + 4]], 30, "mascara", NARIZ, 1);
  q.osso([35, cy + 2, 24], [51, cy + 6, 22], 4.6, 1.6, "bico", BICO); q.risco([[36, cy + 5], [50, cy + 8]], BICO[4], "bico"); q.bola([36, cy - 4, 26], 3, "caroco", NARIZ);
  q.olho([28, cy - 1, 40], [3.6, 3.8], { cores: cores("#7c2c8c", "#e06cd8", "#ffd4fc"), brabo: 0.4, abre: i === 5 ? 0 : 1 });
  // coroa de cristal
  for (const [x, h, k] of [[16, 9, 0], [22, 14, 1], [28, 10, 2]]) q.placa([[x - 3.6, cy - 6], [x + 3.6, cy - 7], [x - 1 + k, cy - 8 - h]], 28 + (k % 2), "coroa" + k, VITRAIS[k], (px) => (px < x ? 1 : 2));
  q.osso([14, cy - 7, 32], [31, cy - 8, 32], 1.8, 1.8, "aro", BICO);
  return q.pronto({ sombra: 3 });
}

// ------------------------------------------------------------ o yeti, escondido atrás de um pinheirinho
const NEVE = cores("#ffffff", "#e0effc", "#b0cbe8", "#7898c4", "#4c6694"), AZUL = cores("#b4e4f8", "#64acd8", "#3e7cb4", "#2a5686", "#1b395c"), PINHO = cores("#8cdca0", "#3e9c70", "#28705a", "#1a4e48", "#123438"), CHIFRE = cores("#f8e4c0", "#d0ac7c", "#9c7650", "#6a4c38", "#423028"), TRONCO = cores("#c08858", "#90603c", "#66402c", "#442a22", "#2c1c1a");

function yeti(i) {
  const q = new Quadro(132, 60, 114, 118), r = vai(i), b = r > 0.3 ? 1 : 0, v = vai(i, 0.2), pelo = { pelo: [0.3, 6, 0.2] };
  // pés e pernas
  for (const [l, x, z, e] of [["L", 14, -6, 1], ["P", -20, 6, 0]]) { q.osso([x, -22, z], [x, -9, z], 13, 11, "perna" + l, NEVE, { ...pelo, escurece: e }); q.ovo([x + 4, -5, z + 6], [14, 6, 8], "pe" + l, AZUL, e); for (const d of [6, 11, 15]) q.bola([x + d, -3.4, z + 12], 3, "dedo" + l + d, AZUL, e); }
  // braço de longe: o dedo na boca, pedindo silêncio
  q.osso([22, -60 + b, 0], [44, -50 + b, 14], 12, 9, "bracoL", NEVE, { ...pelo, escurece: 1 });
  // corpo
  q.ovo([-6, -42 + b, 2], [34, 33, 24], "corpo", NEVE, pelo);
  q.ovo([4, -34 + b, 16], [20, 19, 12], "corpo", NEVE, pelo);
  // cabeça: cara azul numa moldura de pelo
  const cy = -76 + b;
  q.tubo([[-14, cy - 12, 10], [-28, cy - 18, 10], [-32, cy - 30, 10], [-22, cy - 36, 10]], [7, 6, 4, 0.8], "chifreP", CHIFRE, { marca: (s) => (s % 7 < 1.6 ? 1 : 0) });
  q.tubo([[22, cy - 14, 2], [34, cy - 20, 2], [40, cy - 31, 2], [32, cy - 37, 2]], [6, 5, 3.4, 0.8], "chifreL", CHIFRE, { escurece: 1, marca: (s) => (s % 7 < 1.6 ? 1 : 0) });
  q.ovo([4, cy, 14], [27, 23, 18], "cabeca", NEVE, pelo);
  for (const [x, y] of [[-24, 8], [-20, 16], [-12, 21]]) q.placa([[x + 2, cy + y - 8], [x + 9, cy + y - 2], [x - 6, cy + y + 5]], 16, "cabeca", NEVE, 1);
  q.ovo([11, cy + 3, 24], [18, 14, 12], "cara", AZUL);
  for (const [k, x, w] of [[0, -4, 6], [1, 4, 6], [2, 12, 6], [3, 20, 6], [4, 27, 5]]) q.placa([[x - w, cy - 11 + (k > 2 ? 2 : 0)], [x + w, cy - 11 + (k > 2 ? 2 : 0)], [x - 1 + (k % 2) * 2, cy - 2 + (k % 2) * 2]], 40, "cabeca", NEVE, k > 2 ? 2 : 1);
  const abre = i === 6 ? 0 : 1, olha = [i < 4 ? 2 : -1.4, 0.4];
  q.olho([5, cy + 1, 44], [5, 4.8], { cores: cores("#a86c10", "#ffc83c", "#fff0a0"), branco: hex("#fff4d8"), tamanho: 0.6, olha, abre }); q.olho([19, cy + 1, 44], [4.4, 4.8], { cores: cores("#a86c10", "#ffc83c", "#fff0a0"), branco: hex("#fff4d8"), tamanho: 0.6, olha, abre });
  q.ovo([13, cy + 6, 36], [3.6, 2.6, 2], "nariz", AZUL, 2);
  q.risco([[4, cy + 11], [9, cy + 13], [16, cy + 13], [22, cy + 11]], AZUL[4], "cara"); for (const x of [7, 18]) q.placa([[x - 2, cy + 13], [x + 2, cy + 13], [x, cy + 7]], 46, "presa" + x, OSSO, 0);
  // o pinheiro que ele segura para ninguém ver
  const px = 42 + v, base = -2;
  q.osso([px, base - 2, 44], [px, base - 20, 44], 3.4, 3, "tronco", TRONCO);
  for (const [n, y, w, h] of [[0, -14, 21, 20], [1, -27, 17, 19], [2, -40, 12.5, 18]]) q.placa([[px - w, base + y], [px - w * 0.5, base + y + 3], [px, base + y], [px + w * 0.5, base + y + 3], [px + w, base + y], [px + w * 0.3, base + y - h], [px - w * 0.3, base + y - h]], 46 + n * 2, "galhos" + n, PINHO, (x, y1) => (y1 < base + y - h + 5 || (x < px - w * 0.35 && y1 < base + y - 4) ? 0 : x < px - 2 ? 1 : x < px + w * 0.45 ? 2 : 3));
  q.placa([[px - 5, base - 56], [px + 5, base - 56], [px, base - 68]], 53, "galhos3", PINHO, (x) => (x < px ? 0 : 2));
  for (const [x, y, w] of [[-13, -21, 6], [-9, -35, 5], [-5, -49, 5], [6, -30, 4]]) q.ovo([px + x, base + y, 54], [w, 2, 2], "neve" + y, NEVE);
  q.osso([44, -50 + b, 40], [px - 2, base - 34, 56], 8, 6, "bracoL2", NEVE, { ...pelo, escurece: 1 }); q.ovo([px + 2, base - 32, 58], [7, 6, 5], "maoL", AZUL, 1);
  // braço de perto, segurando embaixo
  q.tubo([[-27, -60 + b, 26], [-31, -38 + b, 34], [-12, -20 + b, 44], [px - 14, base - 18, 56]], [13, 12, 10.4, 8], "bracoP", NEVE, pelo);
  q.ovo([px - 8, base - 18, 60], [8, 7, 6], "maoP", AZUL); for (const d of [-4, 0, 4]) q.osso([px - 4, base - 18 + d, 64], [px + 3, base - 17 + d, 64], 2, 1.8, "dedoP" + d, AZUL);
  return q.pronto({ sombra: 4 });
}

// ------------------------------------------------------------ o cérbero: cada acerto amansa uma cabeça
const PELAGEM = cores("#a4b4ec", "#626ea8", "#424c7c", "#2c3458", "#1b2038"), FOCINHO = cores("#d8e4ff", "#a4b4e4", "#7484b8", "#4c5888", "#30385c"), LINGUA = cores("#ffb4c0", "#f47a8c", "#c4506c", "#843450", "#542238");
const COLEIRAS = [cores("#c8fff8", "#4ce0d8", "#1ca4ac", "#146c7c", "#104854"), cores("#ffd0f4", "#ff70d0", "#c83ca4", "#842876", "#501c4c"), cores("#fff0b4", "#ffc83c", "#d8882c", "#945424", "#5a341e")];

/** Uma cabeça com o meio em (x, y). mansa: já levou o golpe, e agora só quer brincar. duvida: não sabe mais se morde. */
function cabecaDoCao(q, n, [x, y, z], i, mansa, duvida, e) {
  const p = (s) => s + n, r = vai(i, n * 0.3, mansa ? 2 : 1), boca = mansa ? 3 : duvida ? 0 : 2 + Math.max(0, r) * 2;
  if (mansa) y -= Math.max(0, r) * 1.6;
  q.placa([[x + 4, y - 9], [x + 14, y - 8], mansa || duvida ? [x + 17, y - 14] : [x + 13, y - 27]], z - 4, p("orelhaL"), PELAGEM, 2);
  q.placa(mansa ? [[x - 12, y - 8], [x - 1, y - 12], [x - 16, y - 16]] : [[x - 13, y - 5], [x, y - 11], [x - 10, y - 29]], z + 14, p("orelhaP"), PELAGEM, (u) => (u < x - 9 ? 0 : 1));
  if (!mansa) q.placa([[x - 10.6, y - 9], [x - 3, y - 12], [x - 9.4, y - 22]], z + 15, p("dentro"), COLEIRAS[n], 2);
  q.osso([x + 9, y + 9 + boca, z + 6], [x + 19, y + 10 + boca, z + 6], 4, 2.8, p("queixo"), FOCINHO, 1);
  q.placa([[x + 6, y + 6], [x + 24, y + 6], [x + 20, y + 9 + boca], [x + 8, y + 9 + boca]], z + 8, p("goela"), LINGUA, 3);
  if (mansa) q.tubo([[x + 14, y + 9, z + 24], [x + 19, y + 13, z + 26], [x + 20, y + 20 + r, z + 26]], [2.6, 3.4, 3], p("lingua"), LINGUA);
  q.ovo([x, y, z], [15.4, 13.4, 13], p("cabeca"), PELAGEM, e);
  q.osso([x + 9, y + 3, z + 7], [x + 20, y + 4.4, z + 6], 7, 5.4, p("focinho"), FOCINHO, e);
  q.ovo([x + 24, y + 1.4, z + 11], [3.2, 2.6, 2], p("nariz"), NARIZ);
  if (!mansa && !duvida) for (const u of [13, 20]) q.placa([[x + u - 1.8, y + 7], [x + u + 1.8, y + 7], [x + u, y + 13]], z + 26, p("presa" + u), OSSO, 0);
  if (mansa) for (const u of [2, 13]) for (const [a, c] of [[-3, 1], [-2, 0], [-1, -1], [0, -1], [1, 0], [2, 1]]) for (const d of [0, 1]) q.ponto(x + u + a, y - 3 + c + d, z + 30, p("cabeca"), PELAGEM, 0, TINTA);
  else { const luz = cores("#a81c2c", "#ff5448", "#ffd08c"), abre = i === (n * 3 + 1) % 8 ? 0 : 1; q.olho([x + 2, y - 3, z + 30], [4, 3.6], { cores: luz, pupila: null, brabo: duvida ? -0.2 : 0.5, abre }); q.olho([x + 13, y - 3, z + 30], [3, 3.4], { cores: luz, pupila: null, brabo: duvida ? 0.2 : -0.5, abre }); }
}
function cerbero(i, golpe) {
  const q = new Quadro(146, 70, 110, 114), r = vai(i), b = r > 0.3 ? 1 : 0, pelo = { pelo: [0.22, 5, 0.4] }, contente = vai(i, 0, golpe > 1 ? 4 : golpe ? 2 : 1);
  q.tubo([[-38, -40, -10], [-54, -48, -10], [-60 + 3 * contente, -64, -10], [-52 + 7 * contente, -76, -10]], [6, 5.4, 4.6, 1], "rabo", PELAGEM, { ...pelo, escurece: 1 });
  // pernas
  for (const [n, x, z, e] of [["TL", -26, -14, 1], ["FL", 24, -14, 1], ["TP", -36, 10, 0], ["FP", 10, 14, 0]]) {
    const tras = n[0] === "T";
    if (tras) { q.ovo([x + 2, -28, z], [13, 15, 10], "perna" + n, PELAGEM, { ...pelo, escurece: e }); q.osso([x + 4, -18, z], [x - 4, -13, z], 6.4, 5, "perna" + n, PELAGEM, e); q.osso([x - 4, -13, z], [x, -5, z], 5, 5, "perna" + n, PELAGEM, e); }
    else q.osso([x, -30, z], [x + 2, -5, z], 9, 6, "perna" + n, PELAGEM, { ...pelo, escurece: e });
    q.ovo([x + 4, -4, z + 4], [9.6, 4.6, 6], "pata" + n, FOCINHO, e + 1); for (const d of [4, 8, 12]) q.placa([[x + d - 1, -2], [x + d + 2, -2], [x + d + 2, 1.4]], z + 14, "unha" + n + d, OSSO, 1);
  }
  q.osso([-24, -38, 0], [10, -42 + b, 2], 17, 19, "corpo", PELAGEM, pelo);
  q.ovo([16, -40 + b, 8], [17, 18, 14], "corpo", PELAGEM, pelo);
  // três pescoços, três coleiras
  const cabecas = [[[-16, -80 + b, 0], [-2, -48], 1], [[18, -90 - b, -8], [10, -50], 1], [[40, -62 + b, 24], [22, -44], 0]];
  [1, 0, 2].forEach((n) => {
    const [em, [bx, by], e] = cabecas[n], z = em[2], mansa = golpe > n && n < 2; // a última ainda hesita antes de ceder
    q.osso([bx, by + b, z - 2], [em[0] - 2, em[1] + 8, z], 13, 10, "pescoco" + n, PELAGEM, { ...pelo, escurece: e });
    const u = 0.62, x = lerp(bx, em[0] - 2, u), y = lerp(by + b, em[1] + 8, u), g = Math.atan2(em[1] + 8 - by, em[0] - 2 - bx) + Math.PI / 2;
    q.tubo([[x - Math.cos(g) * 11.4, y - Math.sin(g) * 11.4, z + 9], [x + Math.sin(g) * -2.4, y + Math.cos(g) * 2.4, z + 16], [x + Math.cos(g) * 11.4, y + Math.sin(g) * 11.4, z + 9]], 2.8, "coleira" + n, COLEIRAS[n]);
    q.bola([x + Math.cos(g) * 3, y + Math.sin(g) * 3 + 5, z + 20], 3.6, "medalha" + n, COLEIRAS[2], n === 2 ? 1 : 0);
    cabecaDoCao(q, n, em, i, mansa, golpe > 2 && n > 1, 0);
  });
  return q.pronto({ sombra: 4 });
}

salvarChefes({ mamute: [1, mamute], cisne: [1, cisne], yeti: [1, yeti], cerbero: [4, cerbero] }, process.argv[2]);
