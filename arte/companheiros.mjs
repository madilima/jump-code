// Os companheiros do cavaleiro: Bit, o gatinho, e Byte, o cachorro.
//   node arte/companheiros.mjs            grava uma folha para cada um em src/main/resources/companheiros
//   node arte/companheiros.mjs previa.png grava também uma prévia, com fundo
//
// O corpo é feito de volumes, como o do cavaleiro. A cara é desenhada com letras em "cara": é ela que dá o jeito de
// cada um. Tudo olha para a direita; o jogo espelha para a esquerda.

import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Quadro, entre, soma } from "./boneco.mjs";
import { TAU, Tela, desenho, hex, lerp } from "./pincel.mjs";

const SAIDA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/companheiros");
const LADO = 44, MEIO = 21, PE = 35; // cada quadro é um quadrado; as patas ficam em (MEIO, PE)

const cores = (...c) => c.map(hex);
const P = { rabo: 1, trasL: 2, frenteL: 3, corpo: 4, trasP: 5, coxa: 6, frenteP: 7, peito: 8, coleira: 9, cabeca: 10, medalha: 11 };

// ------------------------------------------------------------ os dois
// Nas caras, 0 a 4 são os tons do pelo, da luz para a sombra; as outras letras têm a cor em "letras". O meio do queixo
// fica em "queixo", e o canto de cada olho, em "olhosEm".
const BIT = {
  nome: "gatinho",
  pelo: cores("#8f88bd", "#57527f", "#3a3659", "#282541", "#1a182d"), pata: cores("#a9a2d0", "#6d6796", "#4a456c", "#332f4e", "#211e36"),
  coleira: cores("#ff9a7e", "#ee4c3e", "#b52e3a", "#7a1e32", "#4a1226"), guizo: "#ffd75e",
  letras: { R: "#d98a9c", r: "#93506f", Y: "#ffe98a", y: "#f7b93c", K: "#0f0b18", W: "#ffffff", N: "#f59aa8", F: "#0f0b18", L: "#8f88bd" },
  quadril: 3.1, corpo: 3, peito: 3, perna: 1.2, pe: 1.3, coxa: 2.6, rabo: { comp: 11, grosso: [1.4, 1.1] },
  cara: [
    "..1........1..",
    ".121......121.",
    ".1R21....12R1.",
    ".1Rr101111rR2.",
    ".110011111112.",
    "11001111111112",
    "11YYYY11YYYY12",
    "11YKKW11YKKW12",
    "21YKKK11YKKK22",
    "21yKKK11yKKK22",
    ".211111NN1122.",
    "..2221FF1222..",
    "....333333....",
  ],
  olhos: { fechados: ["1111", "1111", "FFFF", "1111"], feliz: ["1111", "1FF1", "F11F", "1111"], susto: ["YYYY", "YYKY", "YYKY", "yYYY"], dormindo: ["1111", "1111", "F11F", "1FF1"] },
  olhosEm: [[2, 6], [8, 6]], queixo: [7, 12],
};
const BYTE = {
  nome: "cachorro",
  pelo: cores("#ffd493", "#eda857", "#cb7f3a", "#98592b", "#673b21"), pata: cores("#fff6e0", "#ffe6bd", "#eec68c", "#c39157", "#91633a"),
  coleira: cores("#a5e6ff", "#3fa3e6", "#2a6eb4", "#1e4882", "#152c58"), guizo: "#ffd75e",
  letras: { K: "#1b1220", W: "#ffffff", N: "#2a1a22", n: "#6b4a50", T: "#f47a8c", t: "#c9546c", F: "#4a2a20", A: "#a9632e", a: "#7f4623", b: "#5a3019", 5: "#fff6e0", 6: "#ffe6bd", 7: "#eec68c", 8: "#c39157" },
  quadril: 3.2, corpo: 3, peito: 3.7, perna: 1.4, pe: 1.55, coxa: 2.8, rabo: { comp: 12, grosso: [1.6, 1.3], ponta: "pata" },
  cara: [
    ".....000111.....",
    "..AAA0001111aa..",
    ".AAAa00111111aa.",
    ".AAaa011111111b.",
    "AAAa001KW11KW1b.",
    "AAAa001KK11KK12.",
    "AAab0011155566..",
    "AAab111555NNN66.",
    "aab.1115555N5667",
    ".b..2166FFFFF677",
    ".....22667777788",
    ".......288888...",
  ],
  olhos: { fechados: ["11", "FF"], feliz: ["FF", "11"], susto: ["KW", "KK"], dormindo: ["11", "FF"] },
  olhosEm: [[7, 4], [11, 4]], queixo: [8, 11],
};

// ------------------------------------------------------------ montar um quadro
/**
 * quadril e peito: os dois centros do corpo. cabeca: onde fica o queixo. tras e frente: onde pisam as patas, a de perto e
 * a de longe. rabo: para onde ele aponta na base e na ponta, em graus (0 é para trás, 90 para cima).
 */
function bicho(r, { quadril, peito, cabeca, tras, frente, rabo, olhos, sentado = false, deitado = false, lingua = false, arrepio = 1, amor }) {
  const q = new Quadro(LADO, MEIO, PE), qd = [...quadril, 0], pt = [...peito, 0];
  abanar(q, r, qd, rabo, deitado ? 5 : -1.5, arrepio);
  for (const [n, lado, z, longe] of [[1, "L", -2.4, 1], [0, "P", 2.4, 0]]) {
    const [tx, ty] = tras[n], [fx, fy] = frente[n];
    const anca = [qd[0] + 0.3 + n, qd[1] + 0.6, z], pe = [tx, ty - r.pe * 0.85, z];
    if (!sentado) {
      const joelho = [lerp(anca[0], pe[0], 0.45) + 1.7, lerp(anca[1], pe[1], 0.5), z], jarrete = [lerp(anca[0], pe[0], 0.8) - 1.1, lerp(anca[1], pe[1], 0.72), z];
      q.osso(anca, joelho, r.coxa * 0.8, r.perna * 1.15, P["tras" + lado], r.pelo, longe);
      q.osso(joelho, jarrete, r.perna * 1.1, r.perna * 0.9, P["tras" + lado], r.pelo, longe);
      q.osso(jarrete, pe, r.perna * 0.9, r.perna, P["tras" + lado], r.pelo, longe);
    }
    q.osso(pe, soma(pe, [1.1, 0.1, 0]), r.pe * 0.92, r.pe * 0.85, P["tras" + lado], r.pata, longe);
    const ombro = [pt[0] + 0.5 + n * 1.2, pt[1] + 1.2, z], mao = [fx, fy - r.pe * 0.85, z];
    const cotovelo = [lerp(ombro[0], mao[0], 0.5) - 0.7, lerp(ombro[1], mao[1], 0.5), z];
    q.osso(ombro, cotovelo, r.perna * 1.35, r.perna, P["frente" + lado], r.pelo, longe);
    q.osso(cotovelo, mao, r.perna, r.perna * 0.95, P["frente" + lado], r.pelo, longe);
    q.osso(mao, soma(mao, [0.9, 0.1, 0]), r.pe * 0.92, r.pe * 0.85, P["frente" + lado], r.pata, longe);
  }
  const meio = soma(entre(qd, pt, 0.5), [0, arrepio > 1 && !lingua ? -1.6 : 0, 0]);
  q.osso(qd, meio, r.quadril, r.corpo, P.corpo, r.pelo);
  q.osso(meio, pt, r.corpo, r.peito, P.corpo, r.pelo);
  if (sentado) q.bola([qd[0] + 1.2, qd[1] + 0.6, 2.2], r.coxa * 1.12, P.coxa, r.pelo);
  const [cx, cy] = cabeca.map(Math.round);
  q.osso([pt[0], pt[1] - 0.6, 0.6], [cx - 0.5, cy - 1.5, 1], r.peito * 0.86, r.peito * 0.78, P.peito, r.pelo);
  if (!deitado) {
    // a coleira passa logo abaixo do queixo, com um guizo na frente
    for (let d = -3; d <= 3; d++) q.ponto(cx - 0.5 + d, cy + (Math.abs(d) > 2 ? 0 : 1), 8, P.coleira, r.coleira, d < 0 ? 1 : 2);
    for (const [u, v] of [[0, 2], [1, 2], [0, 3], [1, 3]]) q.ponto(cx + u, cy + v, 8.2, P.medalha, r.coleira, 0, hex(u + v === 4 ? "#b87a2b" : r.guizo));
  }
  carimbar(q, r, cx, cy, olhos, lingua);
  const t = q.pronto();
  if (amor !== undefined) coracao(t, cx + MEIO + 1, lerp(cy + PE - r.cara.length - 1, 7, amor), amor);
  return t;
}

/** O coração que sobe da cabeça de quem está feliz. Encolhe até sumir. */
function coracao(t, x, y, sobe) {
  const grande = ["RR.RR", "RWRRR", "RRRRR", ".RRR.", "..R.."], pequeno = [".R.R.", ".RRR.", "..R.."];
  desenho(t, sobe < 0.6 ? grande : pequeno, { R: hex("#ff5d7a"), W: hex("#ffd9e0") }, Math.round(x) - 2, Math.round(y) - 2);
}

function abanar(q, r, [qx, qy], [base, fim, curva = 1, tamanho = 1], z, arrepio) {
  const { comp, grosso, ponta } = r.rabo, passos = 48;
  let x = qx - r.quadril * 0.75, y = qy - r.quadril * 0.35;
  for (let k = 0; k <= passos; k++) {
    const u = k / passos, a = (lerp(base, fim, u ** curva) * Math.PI) / 180;
    q.bola([x, Math.min(y, -1.2), z], lerp(grosso[0], grosso[1], u) * lerp(1, arrepio, Math.sin(Math.PI * u) ** 0.5), P.rabo, ponta && u > 0.74 ? r[ponta] : r.pelo, 0);
    x -= (Math.cos(a) * comp * tamanho) / passos;
    y -= (Math.sin(a) * comp * tamanho) / passos;
  }
}

/** A cara, com o queixo em (cx, cy). */
function carimbar(q, r, cx, cy, olhos = "abertos", lingua) {
  const grade = r.cara.map((l) => [...l]);
  if (olhos !== "abertos") for (const [u, v] of r.olhosEm) r.olhos[olhos].forEach((l, j) => [...l].forEach((ch, i) => (grade[v + j][u + i] = ch)));
  if (lingua) for (const [u, v, ch] of [[10, 10, "T"], [11, 10, "T"], [10, 11, "T"], [11, 11, "t"], [10, 12, "T"]]) (grade[v] ??= [])[u] = ch;
  grade.forEach((linha, v) => linha.forEach((ch, u) => {
    if (ch === undefined || ch === "." || ch === " ") return;
    q.ponto(cx + u - r.queixo[0], cy + v - r.queixo[1], 9, P.cabeca, r.pelo, 0, r.letras[ch] ? hex(r.letras[ch]) : r.pelo[+ch]);
  }));
}

// ------------------------------------------------------------ as poses
const s = (f) => Math.sin(TAU * f), c = (f) => Math.cos(TAU * f);
/** O mesmo corpo para os dois, um pouco mais alto e comprido no cachorro. */
const jeito = (r, gato, cao) => (r === BIT ? gato : cao);
const emPe = (r) => ({ quadril: jeito(r, [-3.8, -6.6], [-5, -8]), peito: jeito(r, [2.8, -6.9], [3.6, -8.4]), cabeca: jeito(r, [5, -8], [6, -11]), tras: jeito(r, [[-4.6, 0], [-2.8, 0]], [[-6, 0], [-3.8, 0]]), frente: jeito(r, [[2.8, 0], [4.8, 0]], [[3.4, 0], [5.8, 0]]) });
const mais = ([x, y], dx, dy) => [x + dx, y + dy];

const ACOES = {
  parado: { n: 6, faz: (r, i, n) => {
    const e = emPe(r), d = i >= n / 2 ? 1 : 0, b = s(i / n);
    return { ...e, peito: mais(e.peito, 0, d * 0.6), cabeca: mais(e.cabeca, 0, d), rabo: jeito(r, [60 + 6 * b, 120 + 16 * b], [70 + 20 * s((2 * i) / n), 190 + 26 * s((2 * i) / n)]) };
  } },
  andando: { n: 8, faz: (r, i, n) => {
    const e = emPe(r), f = i / n, passo = jeito(r, 2.9, 3.7), b = Math.abs(s(f)) * 0.9;
    const pe = (g, [x]) => { g = ((g % 1) + 1) % 1; return g < 0.55 ? [x + lerp(passo, -passo, g / 0.55), 0] : [x + lerp(-passo, passo, (g - 0.55) / 0.45), -2.4 * Math.sin((Math.PI * (g - 0.55)) / 0.45)]; };
    return { quadril: mais(e.quadril, 0, -b * 0.8), peito: mais(e.peito, 0, -b), cabeca: mais(e.cabeca, 1, -Math.round(b)), tras: [pe(f, e.tras[0]), pe(f + 0.5, e.tras[1])], frente: [pe(f + 0.5, e.frente[0]), pe(f, e.frente[1])], rabo: jeito(r, [52 + 8 * s(2 * f), 104 + 16 * c(2 * f)], [62 + 14 * s(2 * f), 170 + 24 * c(2 * f)]) };
  } },
  correndo: { n: 8, faz: (r, i, n) => {
    const e = emPe(r), f = i / n, abre = c(f), sobe = 0.7 + 0.8 * abre, a = jeito(r, 5.4, 6.8);
    const pe = (g, [x], d) => [x + d * a * c(g), -3.2 * Math.max(0, -d * s(g))];
    return { quadril: mais(e.quadril, -0.9 * abre, -sobe + 0.8 * s(f)), peito: mais(e.peito, 0.4 + 0.9 * abre, -sobe - 0.8 * s(f)), cabeca: mais(e.cabeca, 1.6 + 0.8 * abre, -Math.round(sobe + 0.5 * s(f))),
      tras: [pe(f, e.tras[0], -1), pe(f + 0.1, e.tras[1], -1)], frente: [pe(f, e.frente[0], 1), pe(f - 0.1, e.frente[1], 1)], rabo: jeito(r, [22 + 14 * s(f), 36 + 30 * s(f - 0.15)], [30 + 14 * s(f), 60 + 34 * s(f - 0.15)]) };
  } },
  sentado: { n: 8, faz: (r, i, n) => sentar(r, i, n, "abertos") },
  piscando: { n: 8, faz: (r, i, n) => sentar(r, i, n, "fechados") },
  preparando: { n: 4, faz: (r, i, n) => {
    const e = emPe(r), m = s(i / n) * 0.8;
    return { ...e, quadril: mais(e.quadril, -0.6 + m, 1.2), peito: mais(e.peito, 0.8, 2.6), cabeca: mais(e.cabeca, 1, 3), frente: e.frente.map((p) => mais(p, 1.4, 0)), rabo: jeito(r, [44 + 18 * m, 64 + 34 * m], [70, 150 + 30 * m]) };
  } },
  subindo: { n: 2, faz: (r, i) => jeito(r,
    { quadril: [-3.2, -6.2], peito: [2.4, -10.4], cabeca: [5, -12], tras: [[-8, -1.4 + i * 0.6], [-6.2, -0.6]], frente: [[7.4, -9 - i * 0.6], [8, -11]], rabo: [-24, -52 + i * 16, 1, 0.9] },
    { quadril: [-4, -7], peito: [3, -12], cabeca: [6, -15], tras: [[-9.6, -1.4 + i * 0.6], [-7.6, -0.6]], frente: [[8.6, -10.4 - i * 0.6], [9.4, -12.6]], rabo: [-10, 30 + i * 20] }) },
  caindo: { n: 2, faz: (r, i) => jeito(r,
    { quadril: [-3.2, -9.4], peito: [2.8, -7.2], cabeca: [6, -8], tras: [[-7.8, -7 - i * 0.7], [-6, -5.6]], frente: [[5.6, -0.8 + i * 0.5], [7.6, -2]], rabo: [92, 122 + i * 22], olhos: "susto" },
    { quadril: [-4.2, -11], peito: [3.6, -8.6], cabeca: [7, -11], tras: [[-9.6, -8 - i * 0.7], [-7.8, -6.4]], frente: [[7, -0.8 + i * 0.5], [9.2, -2]], rabo: [96, 170 + i * 26], olhos: "susto" }) },
  dormindo: { n: 4, faz: (r, i, n) => dormir(r, i, n) },
  feliz: { n: 6, faz: (r, i, n) => {
    const e = emPe(r), f = i / n, pulo = Math.max(0, s(f)) * 2.4;
    return { ...e, quadril: mais(e.quadril, 0, -pulo * 0.6), peito: mais(e.peito, 0, -pulo), cabeca: mais(e.cabeca, 0, -Math.round(pulo)), frente: [mais(e.frente[0], 0.2, -pulo * 1.4), mais(e.frente[1], 0.2, -pulo)],
      rabo: jeito(r, [74 + 16 * s(f), 112 + 34 * s(f)], [84 + 26 * s(2 * f), 190 + 40 * s(2 * f)]), olhos: "feliz", lingua: r === BYTE, amor: f };
  } },
  susto: { n: 2, faz: (r, i) => jeito(r,
    { quadril: [-3.2, -8.2], peito: [2.2, -8], cabeca: [4, -7], tras: [[-4.8, 0], [-3, 0]], frente: [[2 + i * 0.4, 0], [4, 0]], rabo: [80, 98 + i * 8], olhos: "susto", arrepio: 1.9 },
    { quadril: [-5.2, -5.8], peito: [3, -6], cabeca: [5, -8], tras: [[-6.4 + i * 0.4, 0], [-4.4, 0]], frente: [[4, 0], [6.2, 0]], rabo: [-34, -70, 1, 0.8], olhos: "susto" }) },
};

function sentar(r, i, n, olhos) {
  const f = i / n, d = f >= 0.5 ? 1 : 0, vira = Math.max(0, s(f)) ** 2;
  return jeito(r,
    { quadril: [-3, -3.6], peito: [1.4, -7], cabeca: [3, -9 + d], tras: [[0.4, 0], [1.6, 0]], frente: [[2.8, 0], [4.4, 0]], rabo: [-4, 60 + 74 * vira, 1.8], olhos, sentado: true },
    { quadril: [-3.8, -3.8], peito: [1.6, -8.8], cabeca: [4, -13 + d], tras: [[0.6, 0], [2, 0]], frente: [[3.2, 0], [5, 0]], rabo: [30 + 16 * s(2 * f), 110 + 44 * s(2 * f)], olhos, sentado: true });
}

/** Enrolado, com o rabo passando na frente. */
function dormir(r, i, n) {
  const sobe = i >= n / 2 ? 0.6 : 0;
  return jeito(r,
    { quadril: [-4, -3.6 - sobe], peito: [1, -3.8 - sobe], cabeca: [5, -1], tras: [[-1, 0], [0, 0]], frente: [[2, 0], [3, 0]], rabo: [-60, -196, 0.6, 1.1], olhos: "dormindo", sentado: true, deitado: true },
    { quadril: [-5.4, -3.8 - sobe], peito: [0.6, -4 - sobe], cabeca: [5, -1], tras: [[-2, 0], [-1, 0]], frente: [[2, 0], [3, 0]], rabo: [-60, -196, 0.6, 1], olhos: "dormindo", sentado: true, deitado: true });
}

// ------------------------------------------------------------ gravar
const nomes = Object.keys(ACOES), COLUNAS = Math.max(...nomes.map((n) => ACOES[n].n));
mkdirSync(SAIDA, { recursive: true });
const folhas = [BIT, BYTE].map((r) => {
  const folha = new Tela(LADO * COLUNAS, LADO * nomes.length);
  nomes.forEach((nome, linha) => {
    const { n, faz } = ACOES[nome];
    for (let i = 0; i < n; i++) folha.colar(bicho(r, faz(r, i, n)), i * LADO, linha * LADO);
  });
  folha.salvar(join(SAIDA, r.nome + ".png"));
  return folha;
});

const previa = process.argv[2];
if (previa) {
  const larga = LADO * COLUNAS;
  new Tela(larga * 2, LADO * nomes.length).cada((x, y) => (y % LADO === PE + 1 ? hex("#2f6235") : hex(x < larga ? "#1b5450" : "#7a5a86"))).colar(folhas[0]).colar(folhas[1], larga).salvar(previa);
}
