// A chefe final e o que há na luta com ela: a Mariposa Zero, o clarão dos olhos, as lâmpadas, a lente do farol e o feixe.
//   node arte/chefe-final.mjs            grava em src/main/resources/chefes e src/main/resources/farol
//   node arte/chefe-final.mjs previa.png grava também uma prévia ampliada da mariposa

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TAU, Tela, clamp, hex, lerp, noise2, rand, rgba } from "./pincel.mjs";
import { Quadro, TINTA, brilho, cores } from "./boneco.mjs";
import { QUADROS, salvarChefes, vai } from "./chefe.mjs";

const PASTA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/farol");

// ------------------------------------------------------------ a mariposa
const PELO = cores("#ffffff", "#fff0d4", "#e6c8a4", "#b08c7c", "#74585c"), AREIA = cores("#fff2c8", "#fbc98c", "#dc9268", "#9c5c58", "#5e3a48");
const VIOLETA = cores("#d8b4f4", "#9c74d0", "#6a4aa0", "#453074", "#2a1e4c"), BEIRA = cores("#7c5490", "#52306c", "#381f50", "#28163a", "#1b0f28");
const LUZ = cores("#ffffff", "#fff4b8", "#ffcf5c", "#f08c34", "#a84c2c"), BRASA = cores("#fff6b0", "#ffb03c", "#e4502c", "#8c2838", "#4c1830");
const FITA = cores("#fffbe0", "#f0e2a8", "#ccb478", "#94805c", "#645848"), LARGA = 154, ALTA = 132, MEIO = 77, CENTRO = 66;
const naTabela = (tabela) => (graus) => { let k = 1; while (k < tabela.length - 1 && tabela[k][0] < graus) k++; const [a, r0] = tabela[k - 1], [b, r1] = tabela[k], u = clamp((graus - a) / (b - a)); return lerp(r0, r1, u * u * (3 - 2 * u)); };

/** O alcance de cada asa em cada direção, em graus: 0 é para o lado, e o que é negativo sobe. */
const CIMA = naTabela([[-74, 10], [-62, 42], [-50, 63], [-38, 73], [-28, 73], [-14, 63], [0, 53], [12, 46], [24, 34]]);
const BAIXO = naTabela([[-8, 26], [4, 42], [20, 51], [38, 53], [54, 49], [64, 52], [72, 63], [77, 64], [84, 40], [98, 18]]);
/** Os buracos que a luz queima nas asas: um a cada golpe. [asa, para o lado, para baixo, raio] */
const BURACOS = [["cimaP", 57, -30, 6], ["cimaL", 50, -10, 6.4], ["baixoP", 38, 30, 6], ["cimaL", 30, -34, 5]];

/** Uma asa presa em (x0, y0). O desenho dela é pensado aberto, de lado; giro, sx e sy a põem na batida. */
function asa(q, nome, [x0, y0, z], [giro, sx, sy], [a0, a1], alcance, [ox, oy, orx, ory], golpe, escura) {
  const c = Math.cos(giro), s = Math.sin(giro), furos = BURACOS.slice(0, golpe).filter(([n]) => n === nome);
  for (let y = -78; y <= 78; y++)
    for (let x = -78; x <= 78; x++) {
      const X = x / sx, Y = y / sy, u = X * c + Y * s, v = Y * c - X * s, d = Math.hypot(u, v), g = (Math.atan2(v, u) * 180) / Math.PI;
      if (g < a0 || g > a1 || d < 1) continue;
      const r = d / (alcance(g) + 1.6 * Math.abs(Math.sin(g * 0.21)));
      if (r > 1) continue;
      const nervura = Math.abs((((g / 11.5) % 1) + 1) % 1 - 0.5) < 0.7 / Math.max(6, d) * 5, alto = g < a0 + (a1 - a0) * 0.42, onda = 0.035 * Math.sin(g * 0.42);
      let rampa, tom = (alto ? 1 : 2) + escura;
      if (r > 0.9) { rampa = BEIRA; tom = (Math.abs(((g / 9) % 1 + 1) % 1 - 0.5) < 0.17 && r < 0.965 ? 0 : 1) + escura; }
      else if (r + onda > 0.83) { rampa = PELO; tom = 1 + escura; }
      else if (r + onda > 0.58) { rampa = VIOLETA; tom += nervura ? 1 : 0; }
      else if (r + onda * 1.4 > 0.54) { rampa = BEIRA; tom = 2 + escura; }
      else if (r > 0.24 + 0.05 * noise2(u / 3, v / 3, 7)) { rampa = AREIA; tom = (alto ? 1 : 2) + escura + (nervura ? 1 : 0) - (r < 0.34 ? 1 : 0); }
      else { rampa = PELO; tom = 1 + escura + (rand(Math.floor(g / 7), Math.floor(d / 5), 3) > 0.6 ? 1 : 0); }
      // o olho da asa é um zero
      const o = Math.hypot((u - ox) / orx, (v - oy) / ory);
      if (o < 0.46) { rampa = BEIRA; tom = o < 0.2 ? 3 : 4; }
      else if (o < 0.86) { rampa = LUZ; tom = (v < oy - ory * 0.1 ? 1 : 2) + escura; }
      else if (o < 1.06) { rampa = BEIRA; tom = 3; }
      else if (o < 1.3) { rampa = PELO; tom = 1 + escura; }
      let fora = false;
      for (const [, fu, fv, fr] of furos) { const f = Math.hypot(u - fu, v - fv) / (fr * (1 + 0.24 * Math.sin(Math.atan2(v - fv, u - fu) * 5 + fu))); if (f < 1) fora = true; else if (f < 1.32) { rampa = BRASA; tom = f < 1.14 ? 1 : 2; } else if (f < 1.6) { rampa = BEIRA; tom = 3; } }
      if (!fora) q.ponto(x0 + x, y0 + y, z + (alto ? 1 : 0) * 0.2, nome, rampa, tom);
    }
}

/** Para onde as asas e o corpo vão em cada quadro. */
function batida(i) {
  const f = vai(i), b = Math.round(2.4 * vai(i, -0.18));
  return { f, b, cima: -0.1 + 0.34 * f, baixo: 0.02 + 0.2 * vai(i, -0.08), sx: 0.93 + 0.07 * vai(i, 0.25), sy: 1 - 0.1 * Math.abs(f) };
}
const olhosEm = (b) => [[15, -26 - b], [25.4, -26 - b]];

function mariposa(i, golpe) {
  const q = new Quadro(LARGA, MEIO, CENTRO, ALTA), { b, cima, baixo, sx, sy } = batida(i), v = vai(i, 0.2);
  // as asas de longe e as de perto, sempre atrás do corpo
  asa(q, "baixoL", [6, -2 - b, -60], [baixo, 0.7 * sx, sy], [-8, 98], BAIXO, [31, 17, 6, 8], golpe, 1);
  asa(q, "cimaL", [6, -8 - b, -56], [cima, 0.72 * sx, sy], [-74, 24], CIMA, [40, -17, 7.4, 10.4], golpe, 1);
  asa(q, "baixoP", [-4, -2 - b, -44], [baixo, -sx, sy], [-8, 98], BAIXO, [32, 17, 6, 8], golpe, 0);
  asa(q, "cimaP", [-4, -8 - b, -40], [cima, -sx, sy], [-74, 24], CIMA, [42, -17, 7.4, 10.4], golpe, 0);
  // o pedaço de fita que a prendeu no caderno, em 1947
  const naAsa = (u, w) => { const c = Math.cos(cima), s = Math.sin(cima); return [-4 - (u * c - w * s) * sx, -8 - b + (u * s + w * c) * sy]; };
  q.placa([naAsa(12, -34), naAsa(20, -40), naAsa(35, -2), naAsa(27, 4)], -34, "fita", FITA, (x, y) => ((x * 2 + y + 400) % 17 < 2 ? 2 : 1));
  // o abdome, em anéis
  const aneis = { pelo: [0.2, 4, 0.9], marca: (s) => (s % 9 < 3 ? VIOLETA : 0) };
  q.tubo([[-1, -4 - b, 0], [-8, 12 - b, 2], [-9 + v, 28 - b, 4], [-2 + 2.4 * v, 42 - b, 4]], [11, 12, 9.4, 2], "abdome", AREIA, aneis);
  // as pernas, soltas no ar
  for (const [n, x, y, x1, y1, x2, y2, z, e] of [[0, 8, 4, 18, 16, 13, 29, -4, 1], [1, 2, 6, 11, 20, 4, 33, 12, 0]]) q.tubo([[x, y - b, z], [x1, y1 - b, z], [x2 + 2 * v, y2 - b, z]], [2.6, 1.9, 1.1], "perna" + n, BEIRA, e ? 1 : 0);
  // peito e gola de pelo
  q.ovo([0, -6 - b, 4], [14, 14, 12], "peito", PELO, { pelo: [0.3, 5, 0.6] });
  const tufo = (x, y, a, c, z, e) => q.tubo([[x, y, z], [x + Math.cos(a) * c * 0.6, y + Math.sin(a) * c * 0.6, z], [x + Math.cos(a) * c, y + Math.sin(a) * c + 1, z]], [4.4, 3.4, 0.6], "gola", PELO, e);
  for (let k = 0; k < 9; k++) { const a = lerp(3.5, -0.4, k / 8); tufo(6 + Math.cos(a) * 9, -14 - b + Math.sin(a) * 6, a + 0.05 * v, 11, 20 + k * 0.4, k > 6 ? 1 : 0); }
  // as antenas, em pluma
  for (const [n, x, lado, z, e] of [["L", 22, 1, 8, 1], ["P", 8, -1, 30, 0]]) {
    const c = q.tubo([[x, -38 - b, z], [x + 5 * lado, -48 - b, z], [x + 16 * lado + 2 * v, -56 - b, z], [x + 29 * lado + 3 * v, -52 - b + 2 * v, z]], [1.8, 1.6, 1.4, 0.8], "antena" + n, LUZ, e + 2);
    for (let k = 12; k < c.length - 3; k += 5) { const [px, py] = c[k], u = k / c.length, h = 10 * Math.sin(Math.PI * lerp(0.2, 0.96, u)); for (const s of [-1, 1]) q.osso([px, py, z - 1], [px + s * lado * -1.6 + 2 * lado, py + s * h, z - 1], 0.8, 0.5, "antena" + n, LUZ, e + 1); }
  }
  // a cabeça
  q.ovo([14, -27 - b, 22], [15.6, 13.6, 13], "cabeca", PELO, { pelo: [0.2, 5, 1] });
  q.ovo([20, -20 - b, 26], [10, 6.6, 9], "cabeca", PELO, 0);
  for (const [x, y] of [[2, -40], [8, -42], [14, -42]]) q.placa([[x - 3, y + 4 - b], [x + 4, y + 4 - b], [x - 3, y - 4 - b]], 34, "cabeca", PELO, 1);
  const olho = { cores: cores("#8c2838", "#ff9a3c", "#fff0a0"), pupila: null, brabo: 0.42, abre: i === 6 && !golpe ? 0 : 1 }, [[ox, oy], [lx, ly]] = olhosEm(b);
  q.olho([ox, oy, 48], [5.6, 6], olho); q.olho([lx, ly, 48], [4, 5.6], { ...olho, brabo: -0.42 });
  for (const [x, y] of [[22, -17], [26, -17]]) q.placa([[x - 1.4, y - b], [x + 1.6, y - b], [x, y + 4 - b]], 46, "presa" + x, PELO, 0);
  // a luz roubada: menor a cada golpe
  const r = [10.4, 9, 7.4, 5.6, 3.6][golpe], lx0 = 31, ly0 = 2 - b + Math.round(vai(i, 0.3));
  q.bola([lx0, ly0, 24], r, "luz", LUZ, { aceso: true });
  for (const [n, x0, y0, x1, y1, z, e, s] of [["L", 11, -8, 24, -16, 14, 1, -1], ["P", 4, -4, 15, 9, 32, 0, 1]]) {
    q.tubo([[x0, y0 - b, z], [x1, y1 - b, z + 2], [lx0 - r * 0.5, ly0 + s * r * 0.86, z + 8]], [3.2, 2.4, 2], "braco" + n, BEIRA, e);
    for (const d of [-0.5, 0.1, 0.7]) q.osso([lx0 - r * 0.5, ly0 + s * r * 0.86, z + 9], [lx0 + r * Math.cos(d * s + s * 1.1) * 1.02, ly0 + r * Math.sin(d * s + s * 1.1) * 1.02, z + 9], 1.5, 0.8, "dedos" + n, BEIRA, e);
  }
  const t = q.pronto({ sombra: 3 });
  brilho(t, MEIO + lx0, CENTRO + ly0, r * 2.6, LUZ[2], 0.5, true);
  for (const [x, y] of olhosEm(b)) brilho(t, MEIO + x, CENTRO + y, 8, LUZ[3], 0.3);
  return t;
}

/** Só o clarão dos olhos, para somar ao desenho dela quando vai atacar. */
function clarao(i) {
  const t = new Tela(LARGA, ALTA), { b } = batida(i), cor = hex("#ff8a4c");
  t.cada((x, y) => {
    let f = 0;
    for (const [ox, oy] of olhosEm(b)) { const dx = x - MEIO - ox, dy = y - CENTRO - oy; f = Math.max(f, 1 - Math.hypot(dx, dy) / 13, 0.9 - Math.abs(dx) / 30 - Math.abs(dy) / 1.6); }
    f = Math.ceil(clamp(f) ** 1.3 * 6) / 6;
    return f > 0 ? rgba(f > 0.8 ? hex("#fff0c8") : cor, f) : undefined;
  });
  return t;
}

// ------------------------------------------------------------ as lâmpadas, a lente e o feixe
const FERRO = cores("#8c94b4", "#5a6288", "#3c4264", "#282c48", "#191b30"), COBRE = cores("#ffe0a0", "#dca050", "#a86c38", "#70442c", "#442a26");
const VIDRO = cores("#7c9cc4", "#3e5884", "#2a3e64", "#1c2a48", "#121b32"), CHAMA = cores("#ffffff", "#fff6c4", "#ffdc74", "#ffb040", "#e0702c"), MORNO = cores("#e8b070", "#8c5c50", "#54405a", "#30304c", "#1a2038");

/** n: 0 apagada, 1 quase acendendo e, de 2 em diante, a chama dançando. O pé fica na última linha. */
function lampada(n) {
  const q = new Quadro(32, 16, 42, 44), acesa = n > 1, vidro = acesa ? CHAMA : n ? MORNO : VIDRO, d = acesa ? Math.sin(((n - 2) / 4) * TAU) : 0;
  q.pano([0, -6, 3], [0, 0, 9], 0, "pe", FERRO, { dobras: 0, fundo: 6, abre: 1.6, vinco: 0 });
  q.osso([0, -6, 2], [0, -17, 2], 1.8, 1.8, "haste", FERRO); q.bola([0, -10, 3], 2.8, "no", COBRE);
  // a gaiola de vidro
  q.placa([[-7, -18], [7, -18], [8.6, -33], [-8.6, -33]], 2, "vidro", vidro, (x, y) => { const e = Math.hypot(x / 8, (y + 25.5) / 8.4); return acesa ? (e < 0.5 ? 1 : e < 0.95 ? 2 : 3) : x < -3 && y < -24 ? 1 : x + y < -22 ? 2 : 3; });
  if (n) q.tubo([[0, -20, 3], [d, -24, 3], [1.4 * d, acesa ? -30 : -25, 3]], acesa ? [3.2, 3, 0.8] : [1.6, 1.4, 0.6], "chama", acesa ? CHAMA : BRASA, { aceso: true });
  else q.osso([0, -19, 3], [0, -22, 3], 0.7, 0.7, "pavio", FERRO, 3);
  for (const x of [-1, 1]) q.osso([x * 7.4, -18, 6], [x * 8.8, -33, 6], 1, 1, "barra" + x, FERRO, x > 0 ? 2 : 1);
  q.osso([-9, -17, 6], [9, -17, 6], 1.7, 1.7, "fundo", FERRO, 1); q.osso([-9.4, -33.4, 6], [9.4, -33.4, 6], 1.5, 1.5, "aro", FERRO);
  q.pano([0, -40, 2], [0, -35, 9], 4, "tampa", FERRO, { dobras: 0, fundo: 5, abre: 0.8, vinco: 0 }); q.bola([0, -40.4, 6], 1.6, "bolinha", COBRE);
  return q.pronto();
}

/** A última lâmpada: a lente do farol, com a luz a 52 pixels do chão. */
function lente(n) {
  const q = new Quadro(72, 36, 94, 96), acesa = n > 1, vidro = acesa ? CHAMA : n ? MORNO : VIDRO, giro = n > 1 ? (n - 2) / 4 : 0;
  q.pano([0, -15, 15], [0, 0, 25], 0, "base", FERRO, { dobras: 0, fundo: 12, abre: 1.4, vinco: 0, marca: (u, v) => (v > 0.62 && v < 0.78 ? 1 : 0) });
  q.osso([-19, -16, 8], [19, -16, 8], 3.2, 3.2, "coroa", COBRE); for (let k = -5; k <= 5; k++) { const x = 20 * Math.sin((k / 5) * 1.35 + giro * 0.5); q.placa([[x - 1.6, -21], [x + 1.6, -21], [x + 1.6, -17], [x - 1.6, -17]], 9 - Math.abs(k), "dentes" + (k & 1), COBRE, 1); }
  // os anéis de vidro, cada um com a própria quina de luz
  q.ovo([0, -50, 0], [25, 31, 22], "vidro", vidro, { aceso: acesa, marca: (u, v) => { const a = (((v * 31 + 100) % 5) + 5) % 5, corre = Math.abs((((Math.asin(clamp(u, -1, 1)) / Math.PI + giro) * 3) % 1 + 1) % 1 - 0.5) < 0.1 ? -1 : 0; return (a < 1.2 ? 1 : a > 3.8 ? -1 : 0) + corre; } });
  // o olho da lente, em círculos
  q.ovo([0, -50, 16], [12, 12, 9], "olho", vidro, { aceso: acesa, marca: (u, v, w) => { const r = Math.hypot(u, v); return r > 0.86 ? 1 : r > 0.6 ? 0 : r > 0.5 ? 1 : acesa ? -1 : n && r < 0.3 ? BRASA : 0; } });
  for (const s of [-1, 1]) q.tubo([[s * 4, -81, 14], [s * 17, -68, 18], [s * 20, -50, 18], [s * 17, -32, 18], [s * 5, -19, 14]], 1.5, "arco" + s, COBRE, s > 0 ? 1 : 0);
  q.pano([0, -88, 4], [0, -80, 13], 6, "tampa", COBRE, { dobras: 0, fundo: 8, abre: 0.7, vinco: 0 }); q.bola([0, -89.5, 10], 2.6, "bola", COBRE);
  return q.pronto({ sombra: 2 });
}

/** O feixe, que nasce no meio da borda esquerda e abre para a direita. */
function feixe() {
  const w = 480, h = 120, M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  return new Tela(w, h).cada((x, y) => {
    const meia = lerp(5, h / 2, x / w), d = Math.abs(y + 0.5 - h / 2) / meia;
    if (d >= 1) return undefined;
    const f = (1 - x / w) ** 0.8 * (1 - d * d) * (d < 0.35 ? 1 : 0.72) * 0.8, k = Math.floor(f * 9 + (M[(y & 3) * 4 + (x & 3)] + 0.5) / 16) / 9;
    return k > 0 ? rgba(hex(d < 0.3 ? "#fff6d4" : "#ffe2a0"), Math.min(1, k)) : undefined;
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  salvarChefes({ mariposa: [5, mariposa] }, process.argv[2]);
  const olhos = new Tela(LARGA * QUADROS, ALTA), lampadas = new Tela(32 * 6, 44), lentes = new Tela(72 * 6, 96);
  for (let i = 0; i < QUADROS; i++) olhos.colar(clarao(i), i * LARGA, 0);
  for (let n = 0; n < 6; n++) { lampadas.colar(lampada(n), n * 32, 0); lentes.colar(lente(n), n * 72, 0); }
  olhos.salvar(join(PASTA, "olhos.png"));
  lampadas.salvar(join(PASTA, "lampadas.png"));
  lentes.salvar(join(PASTA, "lente.png"));
  feixe().salvar(join(PASTA, "feixe.png"));
}
