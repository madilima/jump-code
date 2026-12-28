// Os chefes do segundo mundo: a Aranha Assíncrona, a Raposa Regex, o Kraken Concorrente e o Colosso Overflow.
//   node arte/chefes-mundo2.mjs            grava as folhas em src/main/resources/chefes
//   node arte/chefes-mundo2.mjs previa.png grava também uma prévia ampliada

import { hex, lerp, rgba } from "./pincel.mjs";
import { Quadro, TINTA, brilho, cores } from "./boneco.mjs";
import { salvarChefes, vai } from "./chefe.mjs";

const OURO = cores("#fff3b0", "#f7c548", "#c98a2c", "#8a5420", "#523018");
const OSSO = cores("#fff8e4", "#e8d9ba", "#b59d80", "#7c6756", "#4c3e3a");
const BRANCO = hex("#ffffff");

// ------------------------------------------------------------ a aranha, pendurada no próprio fio
const PELO = cores("#bba6ea", "#7c60ba", "#523f90", "#35295f", "#1f193c"), BRASA = cores("#ffe6a4", "#ffb04a", "#e66f26", "#a0401e", "#5e2216"), FIO = cores("#ffffff", "#e4ecf4", "#b4c4d4", "#7c8ca4", "#50607c");

function aranha(i) {
  const q = new Quadro(136, 62, 112, 118), r = vai(i), b = Math.round(1.5 * r);
  // as pernas de trás, depois o corpo, depois as da frente
  const perna = (n, lado, z, e, base, joelho, pe, atraso) => {
    const m = 2 * vai(i, atraso);
    q.tubo([[...base, z], [joelho[0] + m * 0.4, joelho[1] - Math.abs(m), z], [lerp(joelho[0], pe[0], 0.55) + (pe[0] > 0 ? 3 : -3), lerp(joelho[1], pe[1], 0.5), z], [pe[0] + m, pe[1] + m * 0.5, z]], [3.8, 3.4, 2.6, 0.8], "perna" + lado + n, PELO, { escurece: e, marca: (s, l, u) => ((u > 0.3 && u < 0.38) || (u > 0.62 && u < 0.7) ? BRASA : 0) });
  };
  [[[18, -52 + b], [44, -80 + b], [62, -52]], [[22, -48 + b], [50, -62 + b], [66, -28]], [[20, -42 + b], [44, -44 + b], [54, -10]]].forEach(([o, j, p], n) => perna(n, "L", -10 - n, 1, o, j, p, n * 0.2));
  // o abdome, com a ampulheta de quem espera
  q.ovo([-16, -72 + b, 0], [28, 25, 22], "abdome", PELO, { pelo: [0.22, 5, 0.5], marca: (u, v) => (Math.abs(u + 0.62 - v * 0.2) < 0.07 && v > -0.6 ? BRASA : 0) }, -0.35);
  q.placa([[-23, -88 + b], [-3, -86 + b], [-12, -74 + b], [-4, -61 + b], [-24, -63 + b], [-14, -74 + b]], 24, "ampulheta", BRASA, (x, y) => (y < -74 + b ? 1 : 2));
  q.osso([-25, -88 + b, 25], [-2, -86 + b, 25], 1.4, 1.4, "tampa", OURO);
  q.osso([-26, -62 + b, 25], [-3, -60 + b, 25], 1.4, 1.4, "tampa", OURO, 1);
  // a cabeça
  q.ovo([16, -46 + b, 12], [20, 17, 16], "cabeca", PELO, { pelo: [0.2, 5, 0.2] });
  q.ovo([24, -36 + b, 18], [10, 7, 9], "cabeca", PELO);
  for (const [n, x] of [[0, 18], [1, 28]]) { q.osso([x, -33 + b, 26], [x + 1, -28 + b, 27], 3.4, 2.8, "queliceras" + n, PELO); q.placa([[x - 2, -27 + b], [x + 3, -27 + b], [x + 1 + (n ? -2 : 2), -18 + b]], 30, "presa" + n, OSSO, 1); }
  const abre = i === 5 ? 0 : 1, iris = cores("#8c2410", "#ff8a24", "#ffe07a");
  q.olho([13, -45 + b, 44], [5.4, 5.6], { cores: iris, pupila: "bola", olha: [1.4, 0.6], brabo: 0.3, abre });
  q.olho([27, -45 + b, 44], [4.4, 5.2], { cores: iris, pupila: "bola", olha: [1.2, 0.6], brabo: -0.3, abre });
  for (const [x, y, s] of [[4, -51, 1.9], [9, -57, 2], [19, -59, 2], [30, -55, 1.6]]) q.olho([x, y + b, 44], [s, s], { cores: iris, pupila: null, brilho: false });
  [[[2, -52 + b], [-26, -52 + b], [-52, -22]], [[6, -44 + b], [-20, -36 + b], [-40, -4]], [[10, -38 + b], [-4, -20 + b], [-14, 0]]].forEach(([o, j, p], n) => perna(n, "P", 20 + n, 0, o, j, p, 0.1 + n * 0.23));
  const t = q.pronto({ sombra: 4 });
  // o fio some lá em cima, no escuro
  for (let y = 0; y < 112 - 96 + b; y++) { const x = 62 - 20 + Math.round(((112 - 96 - y) / 16) * 0.6 * r); t.px(x, y, rgba(FIO[1], Math.min(1, (y + 3) / 9))); }
  return t;
}

// ------------------------------------------------------------ a raposa das nove caudas
const PELAGEM = cores("#ffffff", "#ffeadd", "#f2c2b0", "#c08892", "#7c566f"), RUBRO = cores("#ffa27c", "#ee4e3e", "#b42c3e", "#781c3a", "#481430"), FATUO = cores("#ffffff", "#c8f8ff", "#6cd4ff", "#3a88e8", "#2850a8");

function fogoFatuo(q, x, y, i, n) {
  q.tubo([[x, y, 40], [x + vai(i, n), y - 5, 40], [x + 1.6 * vai(i, n + 0.3), y - 11 - vai(i, n + 0.1), 40]], [3.6, 3, 0.6], "fatuo" + n, FATUO, { aceso: true });
}
function raposa(i) {
  const q = new Quadro(132, 70, 98, 102), r = vai(i), b = r > 0.4 ? -1 : 0;
  // o leque das caudas: a ponta de cada uma é vermelha
  const vermelha = (s, l, u) => (u > 0.68 + 0.05 * Math.abs(((l * 3 + 9) % 2) - 1) ? RUBRO : 0);
  for (let k = 0; k < 9; k++) {
    const ordem = [0, 8, 1, 7, 2, 6, 3, 5, 4][k], a = lerp(188, 62, ordem / 8) + 3 * vai(i, ordem * 0.11), g = (a * Math.PI) / 180, longe = 62 - Math.abs(ordem - 4) * 2.2, z = -40 + k * 2.4;
    const em = (d, desvia = 0) => [-14 + Math.cos(g + desvia) * d, -12 - Math.sin(g + desvia) * d, z];
    q.tubo([em(4), em(longe * 0.36, 0.12), em(longe * 0.72, 0.04), em(longe, -0.14)], [3, 7.4, 8.6, 6, 0.8], "cauda" + k, PELAGEM, { escurece: k < 4 ? 1 : 0, marca: vermelha });
  }
  // o corpo, sentado como o do cachorro
  q.osso([14, -30, -6], [21, -5, -6], 5, 3.6, "frenteL", PELAGEM, 1);
  q.ovo([23, -3, -4], [6, 3.4, 5], "pataL", RUBRO, 1);
  q.osso([-8, -16, 0], [6, -38 + b, 2], 15, 12, "corpo", PELAGEM, { pelo: [0.18, 5, 0.6] });
  q.ovo([-8, -13, 10], [16, 13.6, 10], "coxa", PELAGEM, { pelo: [0.18, 5, 0.6] });
  q.ovo([3, -3, 14], [9, 3.6, 6], "pataT", RUBRO);
  q.osso([8, -32, 10], [13, -5, 12], 5.4, 3.8, "frenteP", PELAGEM);
  q.ovo([15, -3, 14], [6.4, 3.6, 5], "pataP", RUBRO);
  for (const [k, x, y] of [[0, 4, -30], [1, 11, -26], [2, 18, -31]]) q.placa([[x - 5, y - 12 + b], [x + 6, y - 12 + b], [x, y + 3 + b]], 16 + k * 0.1, "peito", PELAGEM, k === 1 ? 0 : 1);
  // a cabeça
  const cy = -58 + b;
  q.placa([[16, cy - 8], [30, cy - 8], [31, cy - 34]], 6, "orelhaL", PELAGEM, 2);
  q.placa([[19, cy - 9], [28, cy - 10], [29.5, cy - 27]], 7, "dentroL", RUBRO, 2);
  q.placa([[-6, cy - 6], [12, cy - 13], [-3, cy - 38]], 20, "orelhaP", PELAGEM, (x) => (x < -2 ? 0 : 1));
  q.placa([[-3, cy - 9], [8, cy - 13], [-1.5, cy - 30]], 21, "dentroP", RUBRO, 1);
  q.ovo([11, cy, 18], [18.5, 15, 14], "cabeca", PELAGEM);
  for (const [x, y] of [[-9, 6], [-8, 11], [-3, 14]]) q.placa([[x + 4, cy + y - 7], [x + 8, cy + y + 1], [x - 5, cy + y + 2]], 20, "cabeca", PELAGEM, 1);
  q.osso([19, cy + 5, 24], [33, cy + 8, 24], 7.4, 4, "cabeca", PELAGEM);
  q.ovo([36, cy + 5.6, 29], [2.6, 2, 2], "nariz", cores("#8c8098", "#3c3450", "#1f1a30", "#141020", "#141020"));
  q.risco([[35, cy + 9], [31, cy + 12], [25, cy + 12]], PELAGEM[4], "cabeca");
  const abre = i === 6 ? 0 : 0.85, ambar = cores("#a03c18", "#ffb52e", "#fff08c");
  q.olho([10, cy + 1, 44], [4.6, 3.8], { cores: ambar, pupila: "fenda", brabo: 0.45, abre });
  q.olho([24, cy + 1, 44], [3.4, 3.6], { cores: ambar, pupila: "fenda", brabo: -0.45, abre });
  // as pinturas da cara
  for (const [x0, y0, x1, y1] of [[17, -13, 17, -5], [13, -11, 14, -7], [21, -11, 20, -7], [2, 5, -4, 3], [3, 8, -2, 8], [5, -3, 1, -6], [28, -3, 30, -5]]) for (const d of [0, 1]) q.risco([[x0 + (y0 === y1 ? 0 : d), cy + y0 + (y0 === y1 ? d : 0)], [x1, cy + y1]], RUBRO[1], "cabeca");
  // a corda com o guizo
  q.tubo([[-4, cy + 13, 26], [8, cy + 18, 32], [20, cy + 14, 28]], 2, "corda", RUBRO, { marca: (s) => (s % 4 < 1 ? 1 : 0) });
  q.bola([9, cy + 21, 34], 4, "guizo", OURO);
  q.risco([[7, cy + 22], [11, cy + 22]], TINTA, "guizo"); q.risco([[9, cy + 22], [9, cy + 24]], TINTA, "guizo");
  fogoFatuo(q, 46, -20 + 2 * r, i, 0); fogoFatuo(q, 52, -66 - 2 * r, i, 0.4);
  const t = q.pronto({ sombra: 4 });
  for (const [x, y] of [[46, -25 + 2 * r], [52, -71 - 2 * r]]) brilho(t, x + 70, y + 98, 12, FATUO[2], 0.4, true);
  return t;
}

// ------------------------------------------------------------ o kraken: dois braços, um cadeado só
const LULA = cores("#f8c4f4", "#c06ad0", "#8640a8", "#582a7e", "#351a56"), VENTOSA = cores("#ffeef8", "#ffc0dc", "#e08cb8", "#a45c94", "#6c3c70"), AGUA = [hex("#ffffff"), hex("#9cd8f4"), hex("#4c90cc")];

function kraken(i) {
  const q = new Quadro(150, 74, 126, 130), r = vai(i), b = Math.round(1.6 * r);
  const braco = (n, pts, raios, z, e = 0, lado = 1) => q.tubo(pts.map(([x, y]) => [x, y, z]), raios, "braco" + n, LULA, { escurece: e, marca: (s, l) => (l * lado > 0.35 ? (s % 6 < 3.4 ? VENTOSA : cores("#ffc0dc", "#e08cb8", "#a45c94", "#6c3c70", "#4c2850")) : 0) });
  // atrás: dois braços erguidos
  braco("a", [[-26, -10], [-52, -26], [-62, -58], [-52, -84 + 2 * r], [-40, -82 + 2 * r], [-42, -72 + 2 * r]], [9, 8, 6, 4.4, 3, 1.6], -14, 1, 1);
  braco("b", [[28, -10], [54, -24], [64, -54], [56, -82 - 2 * r], [44, -82 - 2 * r], [45, -72 - 2 * r]], [9, 8, 6, 4.4, 3, 1.6], -14, 1, -1);
  // a cabeça, tombada para trás
  q.ovo([-9, -76 + b, 0], [30, 38, 26], "cabeca", LULA, { marca: (u, v) => ([[-0.35, -0.5, 0.15], [0.05, -0.68, 0.1], [-0.6, -0.1, 0.11], [0.35, -0.42, 0.08], [-0.2, -0.05, 0.08]].some(([a, c, s]) => Math.hypot(u - a, v - c) < s) ? 1 : 0) }, -0.18);
  q.ovo([2, -36 + b, 6], [34, 21, 24], "cabeca", LULA);
  q.ovo([6, -50 + b, 24], [26, 5, 6], "testa", LULA, 0, 0.06);
  const abre = i === 3 ? 0 : 1, iris = cores("#a84a10", "#ffb42c", "#ffee90");
  for (const [x, rx, o] of [[-6, 7.4, 0.35], [21, 6.2, -0.35]]) {
    q.olho([x, -40 + b, 50], [rx, 6.4], { cores: iris, pupila: null, brabo: o, abre });
    if (abre) q.placa([[x - rx * 0.62 + 1, -41 + b], [x + rx * 0.62 + 1, -41 + b], [x + rx * 0.62 + 1, -38 + b], [x - rx * 0.62 + 1, -38 + b]], 51, "pupila", LULA, 4);
  }
  q.risco([[2, -24 + b], [6, -22 + b], [12, -22 + b], [17, -25 + b]], LULA[4], "cabeca");
  // na frente: os braços que puxam o cadeado, cada um para o seu lado
  braco("c", [[-30, -2], [-44, -14], [-34, -30], [-16 + r, -20], [-6 + r * 2, -10]], [9, 8, 6.4, 4.8, 3], 34, 0, 1);
  braco("d", [[34, -2], [50, -14], [42, -30], [28 + r, -20], [17 + r * 2, -10]], [9, 8, 6.4, 4.8, 3], 34, 0, -1);
  braco("e", [[-12, 2], [-24, -4], [-40, 0], [-56, -8], [-62, -16 - r]], [8, 7, 5.4, 3.6, 1.4], 40, 0, 1);
  braco("f", [[14, 2], [28, -3], [44, 1], [58, -6], [66, -16 + r]], [8, 7, 5.4, 3.6, 1.4], 40, 0, -1);
  const cx = Math.round(6 + r * 2);
  for (const s of [-1, 1]) q.osso([cx + s * 5, -14, 46], [cx + s * 5, -22, 46], 1.6, 1.6, "alca", cores("#f0f6fc", "#aebccc", "#74869c", "#4a5a74", "#303c54"));
  q.osso([cx - 4, -24, 46], [cx + 4, -24, 46], 1.6, 1.6, "alca", cores("#f0f6fc", "#aebccc", "#74869c", "#4a5a74", "#303c54"));
  q.placa([[cx - 9.5, -16], [cx + 9.5, -16], [cx + 9.5, 1], [cx - 9.5, 1]], 48, "cadeado", OURO, (x, y) => (x < cx - 6 ? 0 : x > cx + 6 || y > -2 ? 2 : 1));
  q.letras([".KKK.", ".KKK.", "..K..", "..K..", ".KKK."], cx - 2, -11, 52, "fenda", OURO, { K: TINTA });
  const t = q.pronto({ sombra: 4 });
  // a espuma onde ele sai da água
  for (let x = 4; x < t.w - 4; x++) {
    const onda = 126 - 3 + Math.round(1.4 * Math.sin(x * 0.21 + (i * 6.2832) / 8) + 0.8 * Math.sin(x * 0.5 - (i * 6.2832) / 8));
    let corpo = false; for (let y = onda - 3; y < t.h; y++) corpo ||= t.ler(x, y) >>> 24 > 0;
    for (let y = onda; y < t.h; y++) t.px(x, y, 0);
    if (corpo) { t.px(x, onda - 1, AGUA[0]); t.px(x, onda, AGUA[(x + i) % 5 < 2 ? 0 : 1]); if ((x + i * 2) % 7 < 4) t.px(x, onda + 1, AGUA[2]); }
  }
  return t;
}

// ------------------------------------------------------------ o colosso: a taça que ele ergue já passou da conta
const BRONZE = cores("#ffe9ac", "#e6a94c", "#aa6c34", "#6e4228", "#42281e"), MARMORE = cores("#e2eaf8", "#a4b2d4", "#6c7aa8", "#454e7c", "#2a3056"), METAL = cores("#fffbe0", "#ffe07a", "#ffb23c", "#ea7424", "#a83c20");

function colosso(i, golpe) {
  const q = new Quadro(128, 62, 128, 132), r = vai(i), b = r > 0.4 ? -1 : 0, treme = golpe && i % 2 ? 1 : 0, pedra = { lascas: [0.3, 4] };
  // pernas curtas e pés de bronze
  for (const [l, x, z, e] of [["L", 15, -6, 1], ["P", -14, 6, 0]]) {
    q.osso([x, -28, z], [x * 1.1, -11, z], 9.6, 8.6, "perna" + l, MARMORE, { ...pedra, escurece: e });
    q.ovo([x * 1.1 + 3, -5.4, z + 4], [13, 6.4, 8], "pe" + l, BRONZE, e);
    q.osso([x * 1.1 - 8, -14, z + 6], [x * 1.1 + 8, -13, z + 6], 2.8, 2.8, "tornozelo" + l, BRONZE, e);
  }
  // braços erguidos
  const topo = -100 + b;
  for (const [l, o, c, m, z, e] of [["L", [21, -54 + b], [42, -66 + b], [33, topo + 5], -4, 1], ["P", [-20, -54 + b], [-43, -66 + b], [-33, topo + 5], 14, 0]]) {
    q.osso([...o, z], [...c, z], 8.4, 7.4, "braco" + l, MARMORE, { ...pedra, escurece: e });
    q.osso([...c, z], [...m, z + 2], 7.8, 6, "antebraco" + l, BRONZE, { escurece: e, marca: () => 0 });
    q.osso([lerp(c[0], m[0], 0.7) - 6, lerp(c[1], m[1], 0.7), z + 6], [lerp(c[0], m[0], 0.7) + 6, lerp(c[1], m[1], 0.7) + 1, z + 6], 1.8, 1.8, "pulseira" + l, METAL, e);
    q.ovo([m[0], m[1] - 3, z + 26], [7.4, 6.4, 6], "mao" + l, MARMORE, e);
    q.bola([o[0] * 1.1, o[1] + 1, z + 5], 10.6, "ombro" + l, BRONZE, e);
  }
  // tronco: couraça de mármore e saiote de bronze
  q.ovo([0, -43 + b, 4], [24, 20, 16], "tronco", MARMORE, pedra);
  q.pano([0, -29 + b, 19], [0, -15 + b, 24], 8, "saiote", BRONZE, { dobras: 9, fundo: 10, vinco: 0.8, barra: (u) => 2 * Math.abs(Math.sin(u * 14)) });
  q.osso([-18, -30 + b, 18], [18, -30 + b, 18], 3, 3, "cinto", BRONZE);
  q.bola([3, -30 + b, 21], 4.4, "fivela", METAL);
  // o elmo fechado, com a mesma fresta escura do cavaleiro
  const cy = -72 + b, luz = golpe > 1 ? cores("#a81c1c", "#ff5c34", "#ffd08c") : cores("#a8501c", "#ffb63c", "#fff4b0"), abre = i === 5 && !golpe ? 0 : 1;
  q.ovo([4, cy, 20], [18, 16, 14], "elmo", BRONZE);
  q.ovo([7, cy + 9, 22], [15, 9, 12], "elmo", BRONZE);
  q.placa([[2, cy - 6], [23, cy - 6], [22, cy + 4], [15, cy + 5], [15, cy + 17], [11, cy + 17], [11, cy + 5], [2, cy + 4]], 38, "fresta", cores("#0a1318", "#0a1318", "#0a1318", "#0a1318", "#0a1318"), 0);
  q.osso([-1, cy - 9, 34], [23, cy - 9, 34], 2.6, 2.4, "aba", BRONZE);
  if (abre) for (const [x, w] of [[7, 3], [18, 2]]) for (let u = -w; u <= w; u++) for (let v = -1; v <= 1; v++) if (Math.abs(u) + Math.abs(v) < w + 1) q.ponto(x + u, cy - 1 + v, 40, "fresta", METAL, 0, luz[v < 0 ? 1 : 2]);
  for (const [x, y] of [[-8, 2], [-9, 9], [-5, 14]]) q.bola([x, cy + y, 34], 1.6, "rebite" + y, METAL, 1);
  // a taça e o que transborda dela: mais a cada golpe
  const ty = topo - 6;
  q.pano([treme, ty, 37], [treme, ty + 17, 15], 22, "taca", BRONZE, { dobras: 0, fundo: 12, abre: 1.7, vinco: 0, marca: (u, v) => (v > 0.3 && v < 0.46 ? METAL : 0) });
  q.osso([-36 + treme, ty, 34], [36 + treme, ty, 34], 2.6, 2.6, "borda", BRONZE);
  q.ovo([treme, ty - 2, 26], [34, 5 + golpe * 1.4, 8], "ouro", METAL, { aceso: true });
  const escorre = [[[-22, 15], [27, 11]], [[-22, 34], [27, 26], [-8, 19], [12, 13]], [[-22, 58], [27, 46], [-8, 30], [12, 22], [-33, 24], [35, 32]], [[-22, 82], [27, 70], [-8, 42], [12, 26], [-33, 48], [35, 56], [-15, 60], [20, 34]]][golpe];
  escorre.forEach(([x, h], k) => { const y1 = ty + h + 2 * vai(i, k * 0.21), m = 0.8 * vai(i, k * 0.3); q.tubo([[x + treme, ty - 1, 44], [x + m, lerp(ty, y1, 0.4), 44], [x - m, lerp(ty, y1, 0.75), 44], [x, y1, 44]], [4, 2.4, 1.5, 1.7, 3], "fio" + k, METAL, { aceso: true }); });
  if (golpe) for (const linha of [[[-12, -58], [-8, -51], [-11, -46], [-5, -39]], [[10, -54], [6, -48], [11, -42]], ...(golpe > 1 ? [[[-5, -39], [1, -35]], [[16, -50], [11, -42], [16, -36]], [[-16, -22], [-12, -17], [-15, -10]]] : []), ...(golpe > 2 ? [[[-20, -46], [-14, -44], [-11, -46]], [[2, -60], [4, -52], [0, -46], [3, -39]], [[-10, -26], [-7, -20]]] : [])]) q.risco(linha.map(([x, y]) => [x, y + b]), METAL[i % 2 ? 1 : 2], ["tronco", "pernaP"]);
  if (golpe > 1) q.risco([[-9, cy - 8], [-5, cy - 3], [-8, cy + 3], [-4, cy + 7]], METAL[1], "elmo");
  if (golpe > 2) q.risco([[4, cy - 15], [1, cy - 11], [5, cy - 8]], METAL[1], "elmo");
  const t = q.pronto({ sombra: 4 });
  for (let k = 0; k < 4 + golpe * 3; k++) { const f = (i / 8 + k * 0.37) % 1, x = 62 + ((k * 37) % 64) - 32, y = 128 + ty - 5 - f * 12; if (f < 0.8 && y > 1) t.px(Math.round(x), Math.round(y), METAL[f < 0.4 ? 0 : 2]); }
  return t;
}

salvarChefes({ aranha: [1, aranha], raposa: [1, raposa], kraken: [1, kraken], colosso: [4, colosso] }, process.argv[2]);
