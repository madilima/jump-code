// Desenha os chefes do mundo 2, cada um com oito quadros lado a lado.
//   node arte/chefes-mundo2.mjs            grava em src/main/resources/chefes
//   node arte/chefes-mundo2.mjs previa.png grava também uma prévia ampliada
//
// O tamanho e o lugar de cada um na tela ficam em Chefe.java, como os do mundo 1, que saem de arte/chefes.mjs.

import { TAU, Tela, clamp, curva, hex, iluminar, lerp, mix, noise, noise2, poligono, rampa, rand, rgba, smooth, tom } from "./pincel.mjs";
import { QUADROS, aro, contorno, elipse, esculpe, linha, membro, salvarChefes } from "./escultura.mjs";

// ------------------------------------------------------------ 1. a Aranha Assíncrona
function aranha(i) {
  const CX = 74, t = new Tela(148, 176), a = (TAU * i) / QUADROS, dy = Math.round(2 * Math.sin(a));
  const QUITINA = rampa("#0a0813", "#151126", "#231c3b", "#352b54", "#4c3f6e", "#6b5b8c", "#9384ac", "#c6bcd2");
  const BRASA = rampa("#4a1410", "#96320f", "#e06a18", "#ffa838", "#ffe08a", "#fffbe0");
  const SEDA = rampa("#5d7690", "#8ba6b8", "#bcd2da", "#ffffff");
  const pelo = (x, y) => 0.1 * noise2(x / 1.4, y / 3.4, 31) + (rand(x, y, 32) < 0.04 ? 0.14 : 0);
  const Y = (y) => y + dy;
  /** Uma perna: coxa, joelho e uma canela fina, com anéis de brasa e pelos espetados. */
  const perna = (raiz, joelho, ponta, claro) => {
    for (const [p, q, r0, r1] of [[raiz, joelho, 5.4, 3.8], [joelho, ponta, 3.6, 0.8]]) {
      const n = Math.hypot(q[0] - p[0], q[1] - p[1]), em = (x, y) => ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / (n * n);
      esculpe(t, membro([...p, r0], [...q, r1]), QUITINA, { base: 0.08 + claro, textura: pelo });
      for (const k of [0.3, 0.72]) esculpe(t, { ...membro([...p, r0], [...q, r1]), em: (x, y) => (Math.abs(em(x, y) - k) < 2.2 / n ? membro([...p, r0], [...q, r1]).em(x, y) : null) }, BRASA, { base: 0.12 + claro, forca: 0.5 });
      for (let k = 0.08; k < 0.95; k += 0.09) for (const s of [-1, 1]) for (let g = 0; g < 3; g++) { const r = lerp(r0, r1, k) + g, x = lerp(p[0], q[0], k) - (s * r * (q[1] - p[1])) / n, y = lerp(p[1], q[1], k) + (s * r * (q[0] - p[0])) / n; if (g || rand(k * 90, s) < 0.6) t.px(x, y - g * 0.4, QUITINA[2]); }
    }
    esculpe(t, elipse(...joelho, 4.6, 4.4), QUITINA, { base: 0.2 + claro });
  };
  // o fio de onde ela pende, e as pernas de trás, que seguram outros dois
  for (let y = 0; y < Y(24); y++) for (const [u, k] of [[0, 3], [1, 1]]) if (u === 0 || y % 3) t.px(CX + u, y, SEDA[k]);
  for (const s of [-1, 1]) {
    const m = 2.5 * Math.sin(a + (s > 0 ? 1.6 : 0));
    linha(t, [[CX + s * 58, 0], [CX + s * 57, 14 + m]], SEDA[2]);
    perna([CX + s * 12, Y(94)], [CX + s * 46, Y(58) + m], [CX + s * 57, 12 + m], s < 0 ? 0.06 : 0);
    perna([CX + s * 15, Y(100)], [CX + s * 60, Y(80) - m], [CX + s * 71, 140 + m], s < 0 ? 0.06 : 0);
  }
  // o abdome, com a ampulheta acesa, que nunca termina de escorrer
  esculpe(t, elipse(CX, Y(52), 34, 37), QUITINA, { base: 0.08, forca: 0.7, textura: (x, y, n) => pelo(x, y) + (Math.abs(((y - Y(52) + Math.abs(x - CX) * 0.7) % 15) - 7) < 1.6 && Math.abs(n[0]) > 0.34 ? 0.16 : 0) });
  for (let v = -17; v <= 17; v++) {
    const l = Math.round(1 + Math.abs(v) * 0.62), areia = v < 0 ? v > -4 - 11 * (1 - i / 8) : v > 15 - 11 * (i / 8);
    for (let u = -l; u <= l; u++) t.px(CX + u, Y(54) + v, Math.abs(u) === l || Math.abs(v) === 17 ? BRASA[2] : areia || (u === 0 && v > 0 && (v + i) % 3) ? BRASA[4] : BRASA[0]);
  }
  // o tronco, as presas e os oito olhos
  for (const s of [-1, 1]) perna([CX + s * 16, Y(108)], [CX + s * 52, Y(112) + 2 * Math.sin(a + s)], [CX + s * 60, 170], s < 0 ? 0.1 : 0.03);
  esculpe(t, elipse(CX, Y(104), 22, 18), QUITINA, { base: 0.16, textura: pelo });
  for (const s of [-1, 1]) {
    esculpe(t, membro([CX + s * 7, Y(117), 5.4], [CX + s * 8, Y(126), 4]), QUITINA, { base: 0.22, textura: pelo });
    esculpe(t, membro([CX + s * 8, Y(128), 2.8], [CX + s * 6.5, Y(135), 1.8], [CX + s * 3, Y(140), 0.6]), BRASA, { base: 0.4 });
  }
  for (const [x, y, r, pisca] of [[7, 108, 5, 6], [16, 102, 3, 5], [5, 97, 2.2, 6], [12, 94, 1.9, 7]]) for (const s of [-1, 1]) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
    const d = Math.hypot(u, v) / r;
    if (d < 1) t.px(CX + s * x + u, Y(y) + v, i === pisca ? QUITINA[Math.abs(v) < 1 ? 0 : 3] : u < -r * 0.2 && v < -r * 0.2 && d < 0.75 ? BRASA[5] : tom(BRASA, 0.86 - 0.5 * d));
  }
  // as pernas da frente, em volta de uma promessa que não carrega nunca
  for (const s of [-1, 1]) perna([CX + s * 12, Y(114)], [CX + s * 35, Y(133) - Math.sin(a + s)], [CX + s * 15, 154], s < 0 ? 0.14 : 0.06);
  contorno(t, hex("#04030a"));
  iluminar(t, CX, 156, 54, hex("#ffa838"), 0.6, { base: 0.16 });
  aro(t, hex("#8fd0e8"), 0.34, [[0, -1], [1, 0]]);
  for (let k = 0; k < 8; k++) { const b = 1 - ((i - k + 8) % 8) / 8, w = (TAU * k) / 8, r = 1 + 1.7 * b; for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) if (Math.hypot(u, v) <= r) t.px(CX + 11 * Math.cos(w) + u, 157 + 11 * Math.sin(w) + v, tom(BRASA, 0.2 + 0.79 * b)); }
  return t;
}

// ------------------------------------------------------------ 2. a Raposa Regex, com um símbolo em cada cauda
const SIMBOLOS = [
  "..... ..... ..... ..... ..... .##.. .##..", "..... #.#.# .###. ##### .###. #.#.# .....", "..... ..#.. ..#.. ##### ..#.. ..#.. .....", ".###. #...# ....# ...#. ..#.. ..... ..#..", "..#.. .#.#. #...# ..... ..... ..... .....",
  "..#.. .#### #.#.. .###. ..#.# ####. ..#..", "..#.. ..#.. ..#.. ..#.. ..#.. ..#.. ..#..", ".###. .#... .#... .#... .#... .#... .###.", "#.... #.... .#... ..#.. ...#. ....# ....#",
].map((s) => s.split(" "));
function raposa(i) {
  const CX = 77, t = new Tela(154, 172), a = (TAU * i) / QUADROS, dy = Math.round(1.4 * Math.sin(a)), Y = (y) => y + dy;
  const PELO = rampa("#5c2c44", "#8c4c5e", "#bc787e", "#e2a69c", "#f8d0bc", "#ffebda", "#fffbf4");
  const RUBRO = rampa("#380a20", "#681428", "#a22434", "#d84642", "#f88664", "#ffc8a0");
  const OURO = rampa("#6a3818", "#b87424", "#f2b83c", "#ffec9c");
  const fio = (x, y) => 0.07 * noise2(x / 1.6, y / 4.5, 41);
  // as nove caudas, em leque; as das pontas ficam atrás
  for (const k of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
    const ang = lerp(-3.06, -0.08, k / 8), onda = 0.07 * Math.sin(a + k * 0.8), vira = (k - 4) * 0.03, p = (r, d) => [CX + 65 * r * Math.cos(ang + d), 134 + (112 + 6 * (k % 2)) * r * Math.sin(ang + d)];
    const pontos = curva([[CX, 138, 4], [...p(0.34, -vira), 7], [...p(0.66, onda), 11.6], [...p(0.86, onda * 1.5 + vira / 2), 11], [...p(1.06, onda * 2 + vira), 1]], 0.1);
    esculpe(t, membro(...pontos), PELO, { base: 0.02 + 0.05 * (k % 2), forca: 0.8, textura: fio });
    // a ponta vermelha, com o símbolo da cauda
    const ponta = membro(...pontos.slice(Math.floor(pontos.length * 0.55))), [bx, by] = p(0.66, onda), dx = Math.cos(ang) * 0.8, dy2 = Math.sin(ang), n = Math.hypot(dx, dy2), dentro = (x, y) => ((x - bx) * dx + (y - by) * dy2) / n + 2.4 * Math.sin(((x - bx) * dy2 - (y - by) * dx) / n) > 0;
    esculpe(t, { ...ponta, em: (x, y) => (dentro(x, y) ? ponta.em(x, y) : null) }, RUBRO, { base: 0.16, forca: 0.72, textura: fio });
    const [cx, sy] = p(0.83, onda * 1.4 + vira / 2), sx = cx + 4 * clamp(k - 4, -1, 1), aceso = (i + 8 - k) % 8 < 2;
    SIMBOLOS[k].forEach((l, v) => [...l].forEach((c, u) => { if (c === "#") for (const [g, h] of [[0, 0], [1, 0], [0, 1], [1, 1]]) t.px(sx - 5 + u * 2 + g, sy - 7 + v * 2 + h, aceso ? OURO[3] : PELO[5]); }));
  }
  contorno(t, hex("#2c0a1e"));
  // o corpo sentado
  const corpo = new Tela(t.w, t.h), pele = (forma, o) => esculpe(corpo, forma, PELO, { base: 0.16, textura: fio, ...o });
  for (const s of [1, -1]) { pele(elipse(CX + s * 17, 150, 13, 15), { base: s < 0 ? 0.16 : 0.06 }); pele(elipse(CX + s * 21, 164, 9, 5), { base: 0.14 }); }
  pele(elipse(CX, 130, 19, 27), { base: 0.18 });
  for (const s of [1, -1]) { pele(membro([CX + s * 9, 134, 7.6], [CX + s * 8, 160, 5.2]), { base: s < 0 ? 0.24 : 0.16 }); esculpe(corpo, membro([CX + s * 8, 152, 5.6], [CX + s * 8, 163, 5]), RUBRO, { base: 0.1 }); pele(elipse(CX + s * 8, 166, 7.4, 4.4), { base: 0.26 }); for (const u of [-2, 2]) linha(corpo, [[CX + s * 8 + u, 166], [CX + s * 8 + u, 169]], PELO[1]); }
  for (let k = 0; k < 7; k++) poligono(corpo, [[CX - 16 + k * 4.6, 112], [CX - 9 + k * 4.6, 112], [CX - 12.5 + k * 4.2, 130 + 7 * Math.sin((Math.PI * (k + 0.5)) / 7)]], (x, y) => tom(PELO, 0.94 - 0.01 * (y - 112) - 0.06 * (k % 2)));
  // a corda no pescoço, com um guizo
  for (let u = -19; u <= 19; u++) for (let v = 0; v < 6; v++) corpo.px(CX + u, 107 + v + 5 * (1 - (u / 19) ** 2), tom(((u + v + 40) >> 2) % 2 ? RUBRO : PELO, 0.84 - 0.1 * v));
  esculpe(corpo, elipse(CX, 121, 6.2, 6), OURO, { base: 0.24 }); linha(corpo, [[CX, 122], [CX, 126]], OURO[0]); linha(corpo, [[CX - 5, 121], [CX + 5, 121]], OURO[0]);
  // a cabeça: orelhas, bochechas e focinho
  const hy = Y(84);
  for (const s of [1, -1]) {
    const o = i === 3 && s > 0 ? 3 : 0;
    poligono(corpo, [[CX + s * 5, hy - 12], [CX + s * (21 + o), hy - 42 + o], [CX + s * 25, hy - 2]], (x, y) => (y < hy - 30 ? tom(RUBRO, 0.5 - 0.1 * s) : tom(PELO, (s < 0 ? 0.8 : 0.6) + fio(x, y))));
    poligono(corpo, [[CX + s * 11, hy - 13], [CX + s * (19 + o), hy - 32 + o], [CX + s * 21, hy - 7]], (x, y) => tom(RUBRO, 0.3 + 0.012 * (y - hy + 32)));
    for (const [u, v, w, z] of [[33, 6, 12, 15], [29, 15, 8, 18], [34, -3, 14, 8]]) poligono(corpo, [[CX + s * 12, hy - 8], [CX + s * u, hy + v], [CX + s * w, hy + z]], (x, y) => tom(PELO, (s < 0 ? 0.92 : 0.7) - 0.012 * (y - hy)));
  }
  esculpe(corpo, elipse(CX, hy, 22, 18), PELO, { base: 0.3, textura: fio });
  esculpe(corpo, membro([CX, hy + 6, 10], [CX, hy + 17, 5]), PELO, { base: 0.42, forca: 0.62 });
  // a máscara: riscos vermelhos na testa e em volta dos olhos
  poligono(corpo, [[CX, hy - 15], [CX + 3.6, hy - 8], [CX, hy - 1], [CX - 3.6, hy - 8]], RUBRO[3]); for (const s of [-1, 1]) linha(corpo, [[CX + s * 6, hy - 13], [CX + s * 5, hy - 7]], RUBRO[3]);
  for (const s of [-1, 1]) {
    const x0 = CX + s * 10, y0 = hy + 1;
    for (let k = 0; k <= 12; k++) for (let g = 0; g < 3; g++) corpo.px(x0 + s * (k - 6), y0 - 3 - k * 0.45 + g, RUBRO[k > 9 ? 2 : 1]);
    for (let v = 0; v < 6; v++) for (let u = -5; u <= 5; u++) { const topo = -0.4 * u * s * -1 * -1; if (Math.hypot(u / 5.6, (v - 2.4) / 3.2) < 1 && v > topo * 0.4) corpo.px(x0 + u, y0 - 1 + v - Math.round(u * s * 0.3), i === 5 ? (v === 3 ? RUBRO[0] : PELO[4]) : Math.abs(u) < 1 ? RUBRO[0] : u === -2 && v === 1 ? OURO[3] : OURO[2]); }
    linha(corpo, [[CX + s * 12, hy + 10], [CX + s * 19, hy + 8]], RUBRO[3]); linha(corpo, [[CX + s * 11, hy + 13], [CX + s * 17, hy + 13]], RUBRO[3]);
  }
  for (let v = 0; v < 4; v++) for (let u = -3 + v; u <= 3 - v; u++) corpo.px(CX + u, hy + 14 + v, v === 0 && u === -1 ? PELO[4] : RUBRO[0]);
  linha(corpo, [[CX, hy + 18], [CX, hy + 20], [CX - 4, hy + 21]], RUBRO[1]); linha(corpo, [[CX, hy + 20], [CX + 5, hy + 20]], RUBRO[1]);
  contorno(corpo, hex("#2c0a1e"));
  t.colar(corpo);
  aro(t, hex("#fff2c8"), 0.4, [[0, -1], [-1, 0]]);
  // fogo de raposa, dos dois lados
  const FOGO = rampa("#3a2a8a", "#6a5ad8", "#8ab8ff", "#d8f4ff", "#ffffff");
  for (const [x, y, f] of [[13, 150, 0], [141, 146, 2.4]]) { const o = 3 * Math.sin(a + f); for (let v = 0; v < 22; v++) { const k = v / 22, l = 6 * Math.sin(Math.PI * (0.2 + 0.8 * k)) ** 0.9 * (1 - 0.25 * k); for (let u = -Math.round(l); u <= l; u++) t.px(x + u + 2.4 * k * Math.sin(a + f + k * 5), y - v + o, tom(FOGO, 0.98 - 0.72 * k - 0.3 * Math.abs(u / (l + 0.1)))); } }
  return t;
}

// ------------------------------------------------------------ 3. o Kraken Concorrente: oito braços atrás do mesmo cadeado
function kraken(i) {
  const L = 154, A = 200, CX = 77, AGUA = 186, t = new Tela(L, A), a = (TAU * i) / QUADROS, dy = Math.round(2 * Math.sin(a)), Y = (y) => y + dy;
  const PELE = rampa("#130828", "#250f46", "#3f1b66", "#602c84", "#87449c", "#b268b0", "#dc9ac6", "#fbd6e6");
  const VENTOSA = rampa("#6a3064", "#b0688c", "#f0b4bc", "#fff0ea");
  const OLHO = rampa("#5a200c", "#c46a18", "#ffc038", "#fff2a0", "#ffffff");
  const OURO = rampa("#4a2410", "#8e561a", "#d8982c", "#ffd458", "#fff6b8");
  const mancha = (x, y) => 0.06 * noise2(x / 3, y / 3, 51) + (noise2(x / 6, y / 7, 52) > 0.36 ? 0.13 : 0);
  /** Um braço que passa pelos pontos [x, y, raio], com ventosas do lado de dentro. */
  const braco = (pontos, lado, base) => {
    const c = curva(pontos, 0.16);
    esculpe(t, membro(...c), PELE, { base, forca: 0.74, textura: mancha });
    for (let k = 2; k < c.length - 1; k += 2) { const [x, y, r] = c[k], [X, Z] = c[k + 1], n = Math.hypot(X - x, Z - y) || 1, u = (-lado * (Z - y)) / n, v = (lado * (X - x)) / n, q = r * 0.42; if (r > 1.6) esculpe(t, elipse(x + u * r * 0.62, y + v * r * 0.62, Math.max(1, q), Math.max(1, q)), VENTOSA, { base: 0.24 }); }
  };
  const o = (k) => 4 * Math.sin(a + k);
  // os dois braços erguidos, por trás
  braco([[CX - 30, 200, 11], [CX - 56, 160, 10], [CX - 60, 112, 8], [CX - 50 + o(0) / 2, 66, 6], [CX - 62 + o(0), 30, 4], [CX - 48 + o(0.6), 12, 2.6], [CX - 40 + o(0.8), 24, 1]], -1, 0.08);
  braco([[CX + 30, 200, 11], [CX + 58, 164, 10], [CX + 58, 116, 8], [CX + 62 + o(2) / 2, 72, 6], [CX + 50 + o(2), 40, 4], [CX + 62 + o(2.6), 20, 2.6], [CX + 70 + o(2.8), 30, 1]], 1, 0.02);
  // o manto, os olhos e a testa franzida
  esculpe(t, { caixa: [CX - 50, 2, CX + 50, 150], em: (x, y) => elipse(CX + 5 * smooth(70, 10, y) * Math.sin(a * 1 + 0.6), Y(70), 41 - 6 * smooth(60, 10, y), 62).em(x, y) }, PELE, { base: 0.1, forca: 0.78, textura: mancha });
  esculpe(t, elipse(CX, Y(122), 38, 27), PELE, { base: 0.12, textura: mancha });
  for (const [x, y, r] of [[-20, 40, 5], [-8, 24, 4], [14, 34, 5.4], [24, 58, 4], [-26, 66, 4], [4, 58, 3.4]]) for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const d = Math.hypot(u, v * 1.2) / r; if (d < 1 && d > 0.55) t.px(CX + x + u, Y(y) + v, tom(PELE, 0.78 - 0.1 * (u + v) / r)); }
  for (const s of [-1, 1]) {
    const x = CX + s * 20, y = Y(118);
    esculpe(t, elipse(x, y, 13.4, 11.4), PELE, { base: 0.04, forca: 0.5 });
    for (let v = -9; v <= 9; v++) for (let u = -11; u <= 11; u++) { const d = Math.hypot(u / 11, v / 9); if (d < 1) t.px(x + u, y + v, i === 6 ? tom(PELE, v === 1 ? 0.05 : 0.56 - 0.02 * v) : Math.hypot((u + s * 1) / 6.4, (v - 0.5) / 2.6) < 1 ? hex("#0c0414") : u < -3 && v < -3 && d < 0.74 ? OLHO[4] : tom(OLHO, 0.72 - 0.42 * d ** 2 - 0.02 * v)); }
    esculpe(t, membro([CX + s * 5, y - 5, 4], [CX + s * 18, y - 11, 5], [CX + s * 33, y - 7, 3]), PELE, { base: 0.26, textura: mancha });
  }
  // os outros seis braços, todos esticados para o cadeado
  const PX = CX, PY = 168;
  for (const [pontos, l, b] of [
    [[[CX - 34, 132, 9], [CX - 56, 152, 8.4], [CX - 58, 176, 7], [CX - 40, 184 + o(1) / 2, 5], [PX - 17 + o(1) / 4, 177, 2]], -1, 0.14], [[[CX + 34, 132, 9], [CX + 55, 150, 8.4], [CX + 60, 174, 7], [CX + 42, 185 + o(3) / 2, 5], [PX + 17 + o(3) / 4, 178, 2]], 1, 0.04],
    [[[CX - 22, 140, 9], [CX - 36, 156, 7.4], [CX - 34, 168 + o(4) / 3, 5], [PX - 17 + o(4) / 4, 164, 2]], -1, 0.2], [[[CX + 22, 140, 9], [CX + 35, 155, 7.4], [CX + 34, 167 + o(5) / 3, 5], [PX + 17 + o(5) / 4, 163, 2]], 1, 0.08],
    [[[CX - 9, 144, 7.6], [CX - 16, 152, 5], [PX - 9, 158 + o(2) / 4, 2.2]], -1, 0.24], [[[CX + 9, 144, 7.6], [CX + 16, 152, 5], [PX + 10, 157 + o(6) / 4, 2.2]], 1, 0.14],
  ]) braco(pontos, l, b);
  contorno(t, hex("#0a0418"));
  iluminar(t, PX, PY, 46, hex("#ffc850"), 0.6, { base: 0.14 });
  aro(t, hex("#a8d4ff"), 0.42, [[0, -1], [-1, 0]]);
  // o cadeado: um recurso só, para tantos braços
  for (let w = Math.PI; w <= TAU; w += 0.05) for (let r = 5; r < 9; r += 0.5) t.px(PX + r * Math.cos(w), PY - 7 + r * 1.2 * Math.sin(w), tom(OURO, 0.7 - 0.3 * Math.cos(w - 2.4) * (r > 6.5 ? -1 : 0.4)));
  for (let v = 0; v < 18; v++) for (let u = -11; u <= 11; u++) { const b = Math.abs(u) === 11 || v === 0 || v === 17; if (b && (v === 0 || v === 17) && Math.abs(u) === 11) continue; t.px(PX + u, PY - 7 + v, b ? OURO[1] : Math.hypot(u, v - 6) < 3 || (Math.abs(u) < 1.6 && v > 6 && v < 14) ? OURO[0] : tom(OURO, 0.86 - 0.024 * v - 0.026 * (u + 11))); }
  // a linha d'água: o que está embaixo some na espuma
  t.cada((x, y, c) => { const n = AGUA + 2.4 * Math.sin(x / 9 + a) + 1.4 * noise(x / 4, 53 + (i >> 1)); if (y < n || !c) return undefined; const k = (y - n) / (A - n); return y < n + 2 ? hex("#e8f2fa") : rgba(mix(c, hex("#30467e"), 0.5 + 0.5 * k), clamp(0.8 - k)); });
  for (let x = 6; x < L - 6; x++) { const n = AGUA + 2.4 * Math.sin(x / 9 + a) + 1.4 * noise(x / 4, 53 + (i >> 1)), k = Math.sin((Math.PI * (x - 6)) / (L - 12)); if (k > 0.2 && rand(x >> 1, i, 54) < 0.7 * k) t.px(x, n + 2 + 3 * rand(x, i, 55), rand(x, i, 56) < 0.5 ? hex("#a4c0dc") : hex("#e8f2fa")); }
  return t;
}

salvarChefes({ aranha: [1, aranha], raposa: [1, raposa], kraken: [1, kraken] }, process.argv[2]);
