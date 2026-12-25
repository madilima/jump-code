// O personagem do jogo: um cavaleiro de capa vermelha.
//   node arte/cavaleiro.mjs            grava a folha de quadros em src/main/resources/personagem/cavaleiro.png
//   node arte/cavaleiro.mjs previa.png grava também uma prévia ampliada, com fundo
//
// As poses são resolvidas pelo esqueleto do pixelfx (rig.js), que diz onde fica cada junta em 3D. O corpo de armadura,
// o elmo, a capa e as cores são daqui. Tudo olha para a direita; o jogo espelha para a esquerda.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TAU, Tela, clamp, hex, lerp, smooth } from "./pincel.mjs";
import { skeleton } from "./pixelfx/src/core/rig.js";

const SAIDA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/personagem/cavaleiro.png");
const LADO = 56, MEIO = 30, PE = 47; // cada quadro é um quadrado; os pés ficam em (MEIO, PE)
const E = 0.7; // o esqueleto tem 38 px de altura; o cavaleiro, 31 com o elmo

// ------------------------------------------------------------ cores, da luz para a sombra
const cores = (...c) => c.map(hex);
const TINTA = hex("#0a1318");
const ACO = cores("#e6f1e8", "#a7bdbc", "#6f8a91", "#445c67", "#283b46");
const MALHA = cores("#5f737b", "#44555e", "#303f48", "#212d35", "#162027");
const COURO = cores("#c48a4e", "#935f36", "#643f25", "#412918", "#2b1b12");
const PANO = cores("#ec6a55", "#c93b42", "#982539", "#661830", "#3f1026");
const OURO = cores("#ffe9a0", "#efb945", "#b87a2b", "#744a20", "#4a2f18");
const LAMINA = cores("#ffffff", "#e2f1f4", "#a9c3cb", "#6f8a91", "#445c67");

const LUZ = [-0.53, -0.7, 0.48];
const soma = (a, b) => a.map((v, i) => v + b[i]), vezes = (a, k) => a.map((v) => v * k), entre = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

// ------------------------------------------------------------ volumes com profundidade, virados em poucos tons chapados
class Quadro {
  constructor() {
    const n = LADO * LADO;
    this.z = new Float32Array(n).fill(-1e9);
    this.parte = new Uint8Array(n);
    this.tom = new Uint8Array(n);
    this.rampa = new Array(n);
    this.fixa = new Uint32Array(n);
  }
  ponto(x, y, z, parte, rampa, tom, fixa = 0) {
    x = Math.round(x + MEIO);
    y = Math.round(y + PE);
    if (x < 1 || y < 1 || x >= LADO - 1 || y >= LADO - 1) return;
    const i = y * LADO + x;
    if (z <= this.z[i]) return;
    this.z[i] = z;
    this.parte[i] = parte;
    this.rampa[i] = rampa;
    this.tom[i] = clamp(tom, 0, 4);
    this.fixa[i] = fixa;
  }
  bola([cx, cy, cz], r, parte, rampa, escurece = 0) {
    for (let y = Math.round(cy - r); y <= Math.round(cy + r); y++)
      for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
        const dx = x - cx, dy = y - cy, d = dx * dx + dy * dy;
        if (d > r * r) continue;
        const dz = Math.sqrt(r * r - d), l = (dx * LUZ[0] + dy * LUZ[1] + dz * LUZ[2]) / r;
        this.ponto(x, y, cz + dz, parte, rampa, (l > 0.88 ? 0 : l > 0.5 ? 1 : l > 0.05 ? 2 : 3) + escurece);
      }
  }
  osso(a, b, ra, rb, parte, rampa, escurece) {
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.35));
    for (let k = 0; k <= n; k++) this.bola(entre(a, b, k / n), lerp(ra, rb, k / n), parte, rampa, escurece);
  }
  /** Junta tudo num desenho: tira pixels soltos, separa as partes e passa o contorno. */
  pronto() {
    const t = new Tela(LADO, LADO), { parte, tom, rampa, z, fixa } = this, vizinhos = [-1, 1, -LADO, LADO];
    const limpo = tom.slice();
    for (let i = 0; i < parte.length; i++) {
      if (!parte[i] || fixa[i]) continue;
      const iguais = vizinhos.filter((d) => parte[i + d] === parte[i] && !fixa[i + d]).map((d) => tom[i + d]);
      if (iguais.length && !iguais.includes(tom[i])) limpo[i] = iguais.sort()[iguais.length >> 1];
    }
    for (let i = 0; i < parte.length; i++) if (parte[i]) t.d[i] = fixa[i] || rampa[i][limpo[i]];
    for (let i = 0; i < parte.length; i++) {
      if (!parte[i]) {
        if (vizinhos.some((d) => parte[i + d])) t.d[i] = TINTA;
        continue;
      }
      for (const d of [1, LADO]) {
        const j = i + d;
        if (!parte[j] || parte[j] === parte[i]) continue;
        const longe = z[i] < z[j] ? i : j, salto = Math.abs(z[i] - z[j]);
        if (fixa[longe]) continue;
        if (salto > 1.9) t.d[longe] = TINTA;
        else if (salto > 0.5) t.d[longe] = rampa[longe][Math.min(4, limpo[longe] + 1)];
      }
    }
    return t;
  }
}
const P = { capa: 1, pernaL: 2, peL: 3, bracoL: 4, maoL: 5, quadril: 6, cintura: 7, peito: 8, gola: 9, pernaP: 10, joelhoP: 11, peP: 12, bracoP: 13, ombroP: 14, maoP: 15, elmo: 16, ombroL: 17, joelhoL: 18, saia: 19, penacho: 20, espada: 21, punho: 22 };

// ------------------------------------------------------------ o elmo, à mão: é ele que dá a cara do personagem
const ELMO = [
  "...1111...",
  "..100112..",
  ".21001112.",
  ".210011122",
  ".2101vvvvv",
  ".2111vvvvv",
  ".32111vvv2",
  ".322112v3.",
  ".33222v23.",
  "..443333..",
];
const COR_ELMO = { v: hex("#05090c"), 0: ACO[0], 1: ACO[1], 2: ACO[2], 3: ACO[3], 4: ACO[4] };
const BRILHO = hex("#fff3c4");
// os olhos no escuro da viseira, como [coluna, linha] do elmo
const OLHOS = { frente: [[6, 5], [8, 5]], fechados: [], cima: [[6, 4], [8, 4]], baixo: [[6, 6], [8, 6]], susto: [[6, 4], [6, 5], [8, 4], [8, 5]] };

/**
 * Um quadro. giro: o corpo inteiro tombado, em radianos; capa: como o pano cai (ver panejar); espada: para onde a lâmina
 * aponta na mão, em radianos, com 0 para a frente e os negativos para cima. Sem ela, a espada fica na bainha.
 */
function cavaleiro(pose, { capa, giro = 0, anda = 0, sobe = 0, olhos = "frente", espada }) {
  const q = new Quadro(), { joints } = skeleton(pose), c = Math.cos(giro), s = Math.sin(giro);
  const J = Object.fromEntries(Object.entries(joints).map(([n, [x, y, z]]) => [n, [(x * c - y * s) * E + anda, (x * s + y * c) * E - sobe, z * E]]));
  const cima = vezes(soma(J.crown, vezes(J.neck, -1)), 1 / Math.hypot(...soma(J.crown, vezes(J.neck, -1))));

  // do mais longe para o mais perto; a profundidade decide quem cobre quem
  for (const [l, h, k, a, t, escurece] of [["L", "hipF", "kneeF", "ankleF", "toeF", 1], ["P", "hipN", "kneeN", "ankleN", "toeN", 0]]) {
    q.osso(J[h], J[k], 2.1, 1.7, P["perna" + l], MALHA, escurece);
    q.osso(entre(J[k], J[a], 0.12), J[a], 1.75, 1.35, P["pe" + l], ACO, escurece);
    q.bola(J[k], 1.75, P["joelho" + l], ACO, escurece);
    q.osso(J[a], J[t], 1.3, 1.1, P["pe" + l], ACO, escurece + 1);
  }
  q.bola(J.pelvis, 2.7, P.quadril, MALHA);
  q.osso(J.pelvis, J.chest, 2.3, 2.5, P.cintura, COURO);
  q.osso(entre(J.chest, J.waist, 0.3), entre(J.chest, J.neck, 0.45), 3.1, 3.3, P.peito, ACO);
  for (const [l, o, k, m, escurece] of [["L", "shoulderF", "elbowF", "handF", 1], ["P", "shoulderN", "elbowN", "handN", 0]]) {
    q.osso(J[o], J[k], 1.6, 1.35, P["braco" + l], MALHA, escurece);
    q.osso(J[k], J[m], 1.5, 1.35, P["mao" + l], ACO, escurece);
    q.bola(J[m], 1.45, P["mao" + l], COURO, escurece);
    q.bola(soma(J[o], [0, -0.4, 0]), 2.25, P["ombro" + l], ACO, escurece);
  }
  // a túnica: um pano só, do cinto até o meio das coxas
  const coxas = [entre(J.hipF, J.kneeF, 0.62), entre(J.hipN, J.kneeN, 0.62)].sort((a, b) => a[0] - b[0]);
  for (let f = 0; f <= 30; f++) {
    const t = f / 30, em = soma(J.pelvis, [lerp(-2.6, 2.6, t), -1, 0]), ate = soma(entre(coxas[0], coxas[1], t), [lerp(-2.2, 2.2, t), 0.8 * Math.sin(Math.PI * t), 0]);
    for (let k = 0; k <= 24; k++) {
      const [x, y] = entre(em, ate, k / 24);
      q.ponto(x, y, 4.2, P.saia, PANO, Math.round(1.7 - 1.1 * Math.sin(TAU * (t * 1.5 + 0.02)) + 0.9 * (k / 24)));
    }
  }
  q.osso(soma(J.pelvis, [-1.9 * c, -1.5, 4]), soma(J.pelvis, [2.2 * c, -1.5, 4]), 0.9, 0.9, P.cintura, OURO, 1);
  if (espada === undefined) embainhar(q, J.pelvis, giro);
  else empunhar(q, J.handN, espada);
  panejar(q, J, capa, giro ? 9 : -7);
  q.osso(soma(J.neck, [-2.2, 1.4, 1]), soma(J.neck, [1.4, 2, 2.5]), 1.5, 1.1, P.gola, PANO);

  // o elmo é um desenho pronto; deitado, ele gira junto
  const meio = soma(J.neck, vezes(cima, 4.6)), cx = Math.round(meio[0]), cy = Math.round(meio[1]), cz = J.head[2] + 3.4;
  const noElmo = (u, v, z, cor) => q.ponto(cx + (giro ? 5 - v : u - 5), cy + (giro ? u - 5 : v - 5), z, P.elmo, ACO, 0, cor);
  ELMO.forEach((linha, v) => [...linha].forEach((ch, u) => ch !== "." && noElmo(u, v, cz, COR_ELMO[ch])));
  for (const [u, v] of OLHOS[olhos]) noElmo(u, v, cz + 0.1, BRILHO);
  // penacho: nasce no alto do elmo e segue o vento da capa
  const { ponta, onda = 8, fase = 0 } = capa, g = Math.PI / 180;
  let [px, py] = giro ? [cx + 4, cy - 2] : [cx - 1, cy - 4];
  for (let k = 0; k <= 36; k++) {
    const u = k / 36, ang = (lerp(giro ? 130 : 165, clamp(ponta + 22, 52, 172), smooth(0, 0.55, u)) + 1.6 * onda * u * Math.sin(TAU * (fase - 0.7 * u + 0.35))) * g;
    q.bola([px, py, cz + 1 - u], 1.55 * (1 - u) ** 0.6 + 0.35, P.penacho, PANO, u > 0.6 ? 1 : 0);
    px -= Math.sin(ang) * 0.24;
    py += Math.cos(ang) * 0.24;
  }
  return q.pronto();
}

function empunhar(q, mao, a) {
  const em = (d, l = 0) => [mao[0] + Math.cos(a) * d - Math.sin(a) * l, mao[1] + Math.sin(a) * d + Math.cos(a) * l, mao[2] + 2];
  q.osso(em(-2.4), em(1), 0.7, 0.7, P.punho, COURO, 1);
  q.osso(em(1.6, -2.2), em(1.6, 2.2), 0.75, 0.75, P.punho, OURO);
  q.osso(em(2.6), em(13), 1.15, 0.6, P.espada, LAMINA);
}

/** Na cintura: a bainha passa por trás da perna e o cabo aponta para a frente. */
function embainhar(q, quadril, giro) {
  const c = Math.cos(giro), s = Math.sin(giro), em = (x, y, z = 4.6) => [quadril[0] + x * c - y * s, quadril[1] + x * s + y * c, z];
  q.osso(em(1.6, -0.6), em(-7.4, 5.2), 0.95, 0.7, P.espada, COURO, 1);
  q.osso(em(2.2, -2.4, 5.2), em(3.2, 0.2, 5.2), 0.7, 0.7, P.punho, OURO);
  q.osso(em(3.6, -1.7, 5), em(5.4, -2.9, 5), 0.7, 0.7, P.punho, COURO);
}

/**
 * A capa, presa nos ombros. topo e ponta: para onde o pano aponta no começo e no fim, em graus (0 cai reto, 90 voa para
 * trás, 180 sobe); onda e fase: o balanço; abre: quanto alarga até a barra.
 */
function panejar(q, J, { topo, ponta, comp = 18, onda = 8, fase = 0, abre = 26 }, z) {
  const fios = 56, passos = 48, g = Math.PI / 180;
  const a = soma(J.neck, [0.6, 1.6, 0]), b = soma(J.shoulderN, [-2.4, -0.6, 0]);
  for (let f = 0; f <= fios; f++) {
    const s = f / fios, rasgo = 1 - 0.14 * Math.abs(((s * 3.2 + 0.2) % 1) - 0.5) * 2;
    let [x, y] = entre(a, b, s);
    for (let k = 0; k <= passos * rasgo; k++) {
      const u = k / passos, balanco = onda * u ** 0.7 * Math.sin(TAU * (fase - 0.9 * u + 0.12 * s));
      const ang = (lerp(topo, ponta, smooth(0, 1, u)) + balanco + abre * (s - 0.3) * u) * g, d = comp / passos;
      x -= Math.sin(ang) * d;
      y += Math.cos(ang) * d;
      if (y > -0.6) (y = -0.6), (x -= Math.cos(ang) * d); // encostou no chão: escorre para trás
      const dobra = Math.sin(TAU * (s * 1.9 + 0.05 + 0.12 * Math.sin(TAU * (fase - 0.8 * u)) * u));
      q.ponto(x, y, z + s, P.capa, PANO, Math.round(1.9 - 1.2 * dobra + 0.7 * u));
    }
  }
}

// ------------------------------------------------------------ as poses
const volta = (i, n) => i / n;
/** Pé na corrida: apoia lá na frente, desliza até atrás e volta pelo ar. */
function passada(f, alcance = 9, apoio = 0.36) {
  f = ((f % 1) + 1) % 1;
  if (f < apoio) return [lerp(alcance, -alcance, f / apoio), -4];
  const u = (f - apoio) / (1 - apoio);
  return [lerp(-alcance, alcance, smooth(0, 1, u)), -4 - 9.5 * Math.sin(Math.PI * u) ** 0.8 * (1.15 - 0.5 * u)];
}
function respirando(i, n, olhos) {
  const f = volta(i, n), desce = i >= n / 2 ? 1.43 : 0; // 1,43 no esqueleto é 1 pixel aqui
  return [{ crouch: 1.4 + desce, lean: 0.5, fx: 0.5, fy: -16 + desce, bx: 8, by: -16.5 + desce, ffx: -4, fbx: 4 }, { olhos, capa: { topo: 20, ponta: 13, onda: 6, fase: f, abre: 34 } }];
}
const ACOES = {
  parado: { n: 6, faz: (i, n) => respirando(i, n, "frente") },
  piscando: { n: 6, faz: (i, n) => respirando(i, n, "fechados") },
  correndo: { n: 8, faz: (i, n) => {
    const f = volta(i, n), [ax, ay] = passada(f), [bx, by] = passada(f + 0.5), m = Math.cos(TAU * f), pulo = Math.cos(TAU * (2 * f - 0.36));
    return [{ lean: 4, crouch: 2.2 + 1.1 * pulo, ffx: ax, ffy: ay, fbx: bx, fby: by, fx: -1 - 8.5 * m, fy: -18.5 - 2.5 * Math.abs(m) + 2 * m, bx: 3 + 8 * m, by: -19 - 2.5 * Math.abs(m) - 2 * m }, { capa: { topo: 40, ponta: 74, onda: 15, fase: f * 2, abre: 18, comp: 18 } }];
  } },
  carregando: { n: 4, faz: (i) => {
    const k = i / 3;
    return [{ crouch: lerp(4, 10.5, k), lean: lerp(2.5, 6.5, k), fx: lerp(-8, -13, k), fy: lerp(-15, -13, k), bx: lerp(-1, -8, k), by: lerp(-15, -14, k), ffx: -5, fbx: 5 }, { capa: { topo: lerp(14, 26, k), ponta: lerp(12, 30, k), onda: 3, fase: 0.2, abre: 34 } }];
  } },
  subindo: { n: 2, faz: (i, n) => [{ lean: 1.5, crouch: -1, fx: 5, fy: -19, bx: 11, by: -42, ffx: -5, ffy: -5, fbx: 5, fby: -13, toeF: true }, { olhos: "cima", capa: { topo: 34, ponta: 8, onda: 7, fase: volta(i, n), abre: 24, comp: 19 } }] },
  auge: { n: 1, faz: () => [{ lean: 2, crouch: 1, fx: -13, fy: -29, bx: 14, by: -30, ffx: -5, ffy: -9, fbx: 5, fby: -13 }, { capa: { topo: 56, ponta: 84, onda: 9, fase: 0.3, abre: 44 } }] },
  caindo: { n: 3, faz: (i, n) => [{ lean: 1, crouch: 0, fx: -16, fy: -28 - (i === 1 ? 1.4 : 0), bx: 14, by: -35 + (i === 2 ? 1.4 : 0), ffx: -5, ffy: -4, fbx: 5, fby: -8 }, { olhos: "baixo", capa: { topo: 122, ponta: 146, onda: 10, fase: volta(i, n), abre: -74, comp: 19 } }] },
  ricochete: { n: 2, faz: (i, n) => [{ lean: -7, crouch: 1, fx: 8, fy: -34, bx: 13, by: -29, ffx: 7, ffy: -7, fbx: 11, fby: -12, hy: -1 }, { olhos: "susto", capa: { topo: 60, ponta: 20, onda: 14, fase: volta(i, n), abre: 26 } }] },
  pouso: { n: 2, faz: (i) => [{ crouch: i ? 5 : 9.5, lean: i ? 3 : 5.5, fx: i ? -9 : -12, fy: i ? -17 : -19, bx: i ? 9 : 12, by: i ? -16 : -17, ffx: -6, fbx: 6 }, { olhos: i ? "frente" : "fechados", capa: { topo: i ? 40 : 84, ponta: i ? 22 : 118, onda: 8, fase: 0.1, abre: i ? 34 : -70 } }] },
  esborrachado: { n: 1, faz: () => [{ lean: 0, crouch: 0, fx: -6, fy: -38, bx: 2, by: -22, ffx: -5, ffy: -5, fbx: 1, fby: -4, toeF: true, toeB: true }, { giro: Math.PI / 2, anda: -14, sobe: 4.2, olhos: "fechados", capa: { topo: 80, ponta: 60, onda: 8, fase: 0.2, abre: 50, comp: 13 } }] },
};

// O golpe: a espada volta por cima do ombro, desce num chicote e demora a se recolher. No ar, só as pernas mudam.
const GOLPE = [
  [{ crouch: 4, lean: -4, fx: -7, fy: -35, bx: 9, by: -25, ffx: 9, fbx: -8 }, -2.5, 0.1],
  [{ crouch: 2, lean: 3, fx: 16, fy: -36, bx: -7, by: -24, ffx: 11, fbx: -10 }, -1.3, 0.5],
  [{ crouch: 5, lean: 5, fx: 19, fy: -20, bx: -9, by: -24, ffx: 12, fbx: -10 }, 0.62, 0.8],
  [{ crouch: 6, lean: 5, fx: 19, fy: -19, bx: -9, by: -24, ffx: 12, fbx: -10 }, 0.7, 1],
  [{ crouch: 3, lean: 2, fx: 13, fy: -19, bx: -4, by: -20, ffx: 8, fbx: -7 }, 0.2, 0.6],
], NO_AR = { ffx: -5, ffy: -9, fbx: 5, fby: -13, crouch: 1 };
const golpear = (pernas) => ({ n: GOLPE.length, faz: (i) => {
  const [pose, espada, vento] = GOLPE[i];
  return [{ ...pose, ...pernas }, { espada, capa: { topo: lerp(24, 60, vento), ponta: lerp(14, 84, vento), onda: 9, fase: i / 5, abre: 28 } }];
} });
ACOES.golpe = golpear({});
ACOES.golpeNoAr = golpear(NO_AR);

const nomes = Object.keys(ACOES), COLUNAS = Math.max(...nomes.map((n) => ACOES[n].n));
const folha = new Tela(LADO * COLUNAS, LADO * nomes.length);
nomes.forEach((nome, linha) => {
  const { n, faz } = ACOES[nome];
  for (let i = 0; i < n; i++) folha.colar(cavaleiro(...faz(i, n)), i * LADO, linha * LADO);
});
folha.salvar(SAIDA);

const previa = process.argv[2];
if (previa) new Tela(folha.w, folha.h).cada((x, y) => (y % LADO === PE + 1 ? hex("#2f6235") : hex("#1b5450"))).colar(folha).salvar(previa);
