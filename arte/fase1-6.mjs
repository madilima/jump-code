// Pinta o cenário da sexta fase: um castelo na neve, acima das nuvens, com a lua atrás do último pulo.
//   node arte/fase1-6.mjs            grava as camadas em src/main/resources/cenario/1-6
//   node arte/fase1-6.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, clamp, degrau, fbm, folhaDeQuadros, H, hex, iluminar, mapa, massa, mix, noise, noise2, nuvem, pinheiro, pisos, poligono, rampa,
  rand, rgba, Rng, rochas, salvarCena, smooth, Tela, tom, vao, W,
} from "./pincel.mjs";
import { ceuEmFaixas, cordilheira, estrelado, ilha, recorte } from "./pecas.mjs";

const CEU = rampa("#5f55a8", "#6f60b2", "#816cbb", "#947ac3", "#a988ca", "#be96cd", "#d2a5cc", "#e4b5c9", "#f1c5c6", "#f9d5c8");
const NUVEM = rampa("#a383c2", "#b993c6", "#cfa4c8", "#e3b7c8", "#f2cac8", "#fbdecb", "#fff0d8");
const LONGE = rampa("#8876bd", "#9782c5", "#a78fcd", "#b99ed4", "#ccb2dc", "#e0cbe6");
const MEIO = rampa("#5a5aa6", "#6865b1", "#7a74bd", "#9088c9", "#aea5da", "#d2ccee");
const MURO = rampa("#0c1236", "#141b4a", "#1e275f", "#2a3472", "#384386", "#495499", "#5f69ab", "#7c84be", "#9fa4d2", "#c8c9ea");
const ROCHA = rampa("#090e2e", "#10173e", "#192250", "#243063", "#334078", "#46538f", "#606ca6", "#8289bf", "#aaaed8");
const NEVE = rampa("#5e6bb8", "#7a86c9", "#98a3da", "#b7c0ea", "#d6dcf7", "#eef1ff", "#ffffff");
const TELHA = rampa("#0d1238", "#171f50", "#232d68", "#333f80", "#4a5699", "#6a74b2", "#9298cb");
const PINHO = rampa("#070c2a", "#0e1639", "#17224a", "#22305c", "#304170", "#435686");
const FOGO = rampa("#a8502c", "#d97a35", "#f4a64a", "#ffcb6a", "#ffeaa6");
const BRUMA = hex("#a48cc8");

const solido = mapa("1-6/2"), chao = massa(solido, { semente: 26, lado: 1.8, desce: 3.5, come: 3 });
const LUA = [270, 62, 35];

// ------------------------------------------------------------ 1. céu, lua, nuvens e montanhas
const ceu = new Tela(W, H).cada((x, y) => {
  const d = Math.hypot(x + 0.5 - LUA[0], y + 0.5 - LUA[1]);
  if (d < LUA[2]) {
    const mancha = fbm(x / 11, y / 9, 31);
    return mix(hex(mancha > 0.1 ? "#f7d3bd" : mancha < -0.16 ? "#fdebd3" : "#fbe0c8"), hex("#f0bfb4"), 0.5 * smooth(0.62, 1, (x - LUA[0] + y - LUA[1]) / LUA[2] / 1.4 + 0.4));
  }
  const v = 0.02 + 0.98 * smooth(-40, 262, y) + 0.07 * fbm(x / 70, y / 12, 32), c = tom(CEU, degrau(clamp(v, 0, 0.999), 20, x, y));
  return mix(c, hex("#fbdccb"), degrau(0.5 * Math.exp(-(d - LUA[2]) / 26), 7, x, y));
});
const longeDaLua = (x, y, r) => Math.hypot(x - LUA[0], y - LUA[1]) > r;
const faixa = (alto, lista, r = NUVEM, desfaz = 0.42) => {
  const t = new Tela(W, alto);
  for (const [x, base, larg, h, n, s] of lista) nuvem((X, Y, k, a) => (!desfaz || degrau(a / desfaz, 1, Math.floor(X), Math.floor(Y)) >= 1) && t.px(((Math.floor(X) % W) + W) % W, Y, tom(r, k)), x, base, larg, h, { n, semente: s, claro: 0.7 });
  return t;
};
const nuvens = faixa(250, [[40, 150, 120, 44, 12, 41], [130, 170, 80, 24, 9, 42], [226, 188, 110, 30, 11, 43], [330, 164, 130, 46, 13, 44], [430, 184, 100, 30, 10, 45], [84, 214, 130, 28, 11, 46], [300, 220, 150, 30, 12, 47], [420, 224, 90, 22, 9, 48]]);
const mar = faixa(H, [[10, 366, 150, 44, 12, 61], [118, 372, 130, 34, 10, 62], [222, 366, 140, 40, 12, 63], [322, 372, 130, 34, 10, 64], [420, 366, 140, 42, 12, 65]], rampa("#8a7cc2", "#a08ecb", "#b8a1d4", "#cfb6dc", "#e4cce4", "#f4e2ec"), 0);

const crista = (x, s) => 1 - 2.1 * Math.abs(noise(x, s));
const serras = new Tela(W, H);
function serra(r, base, alto, larg, s, abre) {
  for (let x = 0; x < W; x++) {
    const topo = Math.round(base + abre(x) - alto * (0.66 * crista(x / larg, s) + 0.28 * crista(x / (larg * 0.36), s + 1)) - 3 * noise(x / 5, s + 2));
    for (let y = Math.max(0, topo); y < H; y++) {
      const d = y - topo, face = noise2((x + d * 0.7) / 13, (d + 6 * noise(x / 13, s + 3)) / 19, s + 4) + 0.6 * noise2((x + d * 0.5) / 5, d / 7, s + 5);
      const neve = d < 26 + 16 * noise(x / 8, s + 6) && face > -0.1, k = neve ? 0.84 + 0.16 * face - 0.006 * d : 0.42 + 0.24 * face - 0.3 * smooth(10, 110, d);
      serras.px(x, y, mix(tom(r, k), hex("#d9b8d8"), degrau(0.8 * smooth(215, 330, y), 9, x, y)));
    }
  }
}
serra(LONGE, 214, 62, 50, 71, () => 0);
serra(MEIO, 262, 96, 64, 81, (x) => 70 * Math.exp(-(((x - 250) / 110) ** 2)));
// pinheirinhos na encosta
/** Um pinheiro com neve, apagado pela bruma se estiver longe. */
const nevado = (t, x, y, alto, larg, s, { lado = -1, bruma = 0 } = {}) =>
  pinheiro((X, Y, k, neve) => t.px(X, Y, mix(tom(neve ? NEVE : PINHO, k), hex("#c9a9d2"), bruma)), x, y, alto, larg, s, { lado, neve: 0.5 });
for (let i = 0; i < 90; i++) {
  const x = Math.round(rand(i, 91) * W), y = Math.round(246 + 0.62 * i), p = 0.4 + 0.6 * smooth(246, 300, y);
  if (Math.abs(x - 236) > 170) nevado(serras, x, y, (18 + 14 * rand(i, 93)) * p, (11 + 5 * rand(i, 94)) * p, i, { bruma: 0.34 + 0.6 * smooth(256, 304, y), lado: x < 270 ? 1 : -1 });
}

// ------------------------------------------------------------ 2. o castelo
const fundo = new Tela(W, H), LUZES = [];
/** Cola uma peça no fundo, com a bruma da distância. */
const cola = (t, bruma) => t.cada((x, y, c) => void (c && fundo.px(x, y, mix(c, BRUMA, bruma))));
const neveEm = (t, x0, x1, y, s, grosso = 3) => {
  for (let x = x0; x < x1; x++) for (let v = -1, n = Math.round(grosso + 1.6 * noise(x / 4, s)); v < n; v++) t.px(x, y + v, tom(NEVE, 0.92 - (0.42 * (v + 1)) / (n + 1) + 0.05 * noise(x / 2, s + 1)));
};
const janela = (t, x, y, w, h, acesa) => {
  for (let v = -1; v < h + 1; v++)
    for (let u = -1; u < w + 1; u++) {
      const arco = v < w / 2 && Math.hypot(u + 0.5 - w / 2, v - w / 2 + 0.5) > w / 2 + 0.2, borda = u < 0 || v < 0 || u >= w || v >= h || arco;
      if (arco && Math.hypot(u + 0.5 - w / 2, v - w / 2 + 0.5) > w / 2 + 1.3) continue;
      t.px(x + u, y + v, borda ? MURO[1] : acesa ? tom(FOGO, 0.95 - (0.6 * v) / h - 0.2 * (w > 4 && u === w >> 1) * 2) : MURO[0]);
    }
};
/** Torre redonda com coroa de ameias e, se houver, telhado em cone com neve. lado é o lado do luar. */
function torre(cx, meia, topo, { semente, bruma = 0, lado = 1, telhado = 0, janelas = [], base = 356 }) {
  const t = new Tela(W, H), sombra = (x, m) => 0.3 * ((x + 0.5 - cx) / m) * lado + (((x + 0.5 - cx) / m) * lado > 0.72 ? 0.12 : 0);
  alvenaria(t, [Math.floor(cx - meia), topo, Math.ceil(cx + meia), base], (x) => Math.abs(x + 0.5 - cx) <= meia, { semente, pedra: MURO, fria: MURO, base: 0.42, alto: [4, 6], largo: [6, 12], junta: 0.16, luz: (x) => sombra(x, meia) });
  const m = meia + 3;
  for (let v = -9; v < 6; v++)
    for (let x = Math.floor(cx - m); x < cx + m; x++) {
      if (Math.abs(x + 0.5 - cx) > m - (v > 3 ? v - 3 : 0) || (v < -5 && !telhado && (Math.floor((x - cx + 600) / 4) & 1))) continue;
      t.px(x, topo + v, tom(MURO, 0.46 + sombra(x, m) + (v === -9 ? 0.2 : 0) - (v > 2 && (Math.floor(x - cx + 600) % 5 < 2) ? 0.26 : 0)));
    }
  if (telhado) {
    const yb = topo - 8, mt = m + 2;
    for (let v = 0; v < telhado; v++) {
      const w = mt * (v / telhado) ** 0.86 + 0.6;
      for (let u = Math.ceil(-w); u < w; u++) {
        const q = (u + 0.5) / w, neve = q * lado + 0.5 * noise2((cx + u) / 4, v / 5, semente + 2) + 0.5 * (1 - v / telhado) > 0.42;
        t.px(cx + u, yb - telhado + v, neve ? tom(NEVE, 0.62 + 0.26 * q * lado) : tom(TELHA, 0.42 + 0.3 * q * lado - (v % 4 === 0 ? 0.14 : 0)));
      }
    }
    for (let v = 0; v < 6; v++) t.px(cx, yb - telhado - v, tom(TELHA, 0.7));
    neveEm(t, Math.floor(cx - mt), Math.ceil(cx + mt), yb - 1, semente, 1.6);
  } else neveEm(t, Math.floor(cx - m), Math.ceil(cx + m), topo - 4, semente, 1);
  for (const [dx, y, w, h, acesa] of janelas) {
    janela(t, Math.round(cx + dx - w / 2), y, w, h, acesa);
    if (acesa) LUZES.push([Math.round(cx + dx), y + (h >> 1), 12 + 2 * h]);
  }
  cola(t, bruma);
}
function muralha(x0, x1, y0, semente, bruma) {
  const t = new Tela(W, H);
  alvenaria(t, [x0, y0, x1, 356], () => true, { semente, pedra: MURO, fria: MURO, base: 0.42, alto: [5, 7], largo: [8, 15], junta: 0.2, luz: (x, y) => -0.12 * smooth(y0, y0 + 90, y) + 0.05 * noise2(x / 20, y / 20, semente + 1) });
  for (let x = x0; x < x1; x++) if ((Math.floor((x - x0) / 6) & 1) === 0) for (let v = -6; v < 0; v++) t.px(x, y0 + v, v < -4 ? tom(NEVE, 0.7) : tom(MURO, 0.46));
  for (let x = x0 + 10; x < x1 - 8; x += 26) janela(t, x, y0 + 22, 3, 8, rand(x, semente) < 0.45);
  cola(t, bruma);
}
torre(262, 9, 152, { semente: 101, bruma: 0.5, telhado: 34, janelas: [[0, 166, 3, 7, true]] });
torre(92, 10, 158, { semente: 102, bruma: 0.5, telhado: 36, janelas: [[0, 172, 3, 7, false]] });
muralha(66, 330, 206, 103, 0.42);
torre(66, 13, 190, { semente: 104, bruma: 0.38, telhado: 40, janelas: [[0, 206, 4, 9, true]] });
torre(304, 12, 186, { semente: 105, bruma: 0.36, lado: -1, telhado: 34, janelas: [[0, 202, 4, 8, true]] });
torre(126, 11, 128, { semente: 106, bruma: 0.24, telhado: 38, janelas: [[1, 142, 4, 9, true], [1, 182, 3, 8, false]] });
torre(222, 12, 146, { semente: 107, bruma: 0.22, telhado: 40, janelas: [[0, 160, 4, 9, true], [0, 200, 4, 9, false]] });
// a torre da bandeira: larga, com contrafortes e uma janela alta
torre(174, 35, 82, { semente: 108, bruma: 0.06, janelas: [[0, 98, 11, 24, true], [-20, 104, 4, 11, false], [20, 104, 4, 11, false], [-15, 150, 5, 12, true], [15, 150, 5, 12, true], [0, 196, 7, 15, true], [-20, 206, 4, 10, false], [20, 206, 4, 10, false]] });
for (const y of [138, 186, 236]) for (let x = 137; x < 211; x++) for (let v = 0; v < 4; v++) fundo.px(x, y + v, v === 0 ? tom(NEVE, 0.5 + 0.3 * smooth(140, 210, x)) : mix(tom(MURO, 0.62 - 0.14 * v + 0.2 * ((x - 174) / 37)), BRUMA, 0.06));
// a torre fina da sacada
torre(348, 13, 72, { semente: 109, bruma: 0.04, lado: -1, telhado: 42, janelas: [[0, 86, 9, 22, true], [0, 150, 4, 10, true], [0, 206, 4, 10, false]] });
// o que segura a beirada de baixo e o penhasco da direita
const raiz = new Tela(W, H);
for (const p of [[[236, 326], [304, 326], [292, 344], [284, 360], [252, 360], [246, 344]], [[434, 176], [480, 176], [480, 360], [438, 360], [444, 300], [436, 240]]]) poligono(raiz, p, 1);
const pedras = new Tela(W, H);
rochas(pedras, [0, 0, W, H], (x, y) => raiz.ler(x + 2 * noise(y / 5, 111), y), { semente: 112, pedra: ROCHA, tam: [14, 12], base: 0.34 });
cola(pedras, 0.06);
nevado(fundo, 466, 158, 74, 32, 121);
nevado(fundo, 444, 158, 40, 20, 122);
for (const [x, y, r] of LUZES) iluminar(fundo, x, y, r * 1.5, hex("#ff9a48"), 0.5, { base: 0.16 });
// a névoa do vale apaga a base de tudo
fundo.cada((x, y, c) => (c ? rgba(c, 1 - degrau(smooth(236, 340, y), 10, x, y)) : 0));

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), dentro = (x, y) => chao.acima(x, y) > 0, natural = (x, y) => x >= 432 || (y >= 300 && x < 320);
rochas(blocos, [0, 0, W, H], (x, y) => natural(x, y) && dentro(x, y), { semente: 131, pedra: ROCHA, tam: [14, 11], base: 0.44, luz: (x, y) => 0.1 - 0.4 * smooth(12, 120, chao.acima(x, y)) - (chao.abaixo(x, y) < 4 ? 0.14 : 0) + (dentro(x - 2, y) ? 0 : 0.18) });
// neve presa nas pedras
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const a = chao.acima(x, y);
    if (natural(x, y) && a > 6 && noise2(x / 9, y / 5, 132) + 0.4 * noise2(x / 3, y / 2, 133) > 0.44 + 0.3 * smooth(20, 160, a)) blocos.px(x, y, tom(NEVE, 0.36 + 0.24 * noise2(x / 5, y / 3, 134) - 0.2 * smooth(20, 160, a)));
  }
// as peças do castelo: sacada, pilar e o alto da torre da bandeira
const PECAS = [[132, 216, 48, 24, 1], [324, 372, 108, 24, -1], [348, 396, 216, 24, -1]];
alvenaria(blocos, [360, 240, 384, H], (x, y) => dentro(x, y), { semente: 141, pedra: MURO, fria: MURO, base: 0.4, alto: [6, 9], largo: [8, 13], junta: 0.12, luz: (x, y) => (0.3 * (372 - x)) / 12 - 0.16 * smooth(280, 360, y) + (x < 362 ? 0.12 : 0) });
for (const [x0, x1, y0, alto, lado] of PECAS)
  for (let v = 0; v < alto; v++)
    for (let x = x0; x < x1; x++) {
      const u = (x + 0.5 - (x0 + x1) / 2) / ((x1 - x0) / 2), m = ((x - x0) % 12) - 5.5, luar = 0.16 * u * lado;
      if (v >= alto - 9) {
        // mísulas: arquinhos escuros entre os apoios
        const w = alto - 1 - v, furo = Math.abs(m) < 3.4 && Math.hypot(m, Math.min(0, v - alto + 5)) < 3.6;
        if (furo) blocos.px(x, y0 + v, tom(MURO, 0.03));
        else if (w > 1 || Math.abs(m) > 4) blocos.px(x, y0 + v, tom(MURO, 0.36 + luar + (Math.abs(m) > 4.6 ? 0.14 : 0) - 0.03 * (v - alto + 9)));
        continue;
      }
      const junta = v === 8 || (x + (v > 8 ? 5 : 0)) % 11 === 0;
      blocos.px(x, y0 + v, tom(MURO, 0.5 + luar - (junta ? 0.24 : 0) + 0.06 * noise2(x / 3, v / 2, 142) + (v === alto - 10 ? 0.18 : 0)));
    }
// neve fofa em tudo o que se pisa, e pingentes de gelo embaixo
const RG = new Rng(151);
for (let x = 0; x < W; x++)
  for (let y = 1; y < H; y++) {
    if (solido(x, y) && !solido(x, y - 1)) {
      const beira = !solido(x - 2, y) || !solido(x + 2, y) ? 2.5 : 0, n = Math.round(5.4 + 2.2 * noise(x / 7, 152) + 1.2 * noise(x / 2.4, 153) - beira);
      for (let v = -1; v < n; v++) blocos.px(x, y + v, tom(NEVE, 0.97 - (0.52 * (v + 1)) / (n + 1) + 0.05 * noise(x / 3, 154 + v)));
      blocos.tinge(x, y + n, ROCHA[0], 0.5);
    }
    if (chao.abaixo(x, y) === 1 && x % 3 === 0 && RG.chance(0.42)) {
      const n = RG.int(3, 13);
      for (let v = 1; v < n; v++) {
        blocos.px(x, y + v, tom(NEVE, 0.8 - (0.4 * v) / n));
        if (v < n * 0.45) blocos.px(x + 1, y + v, tom(NEVE, 0.4));
      }
    }
  }

// ------------------------------------------------------------ 4. o que se mexe
const ESTRELA = [[".....", ".....", "..b..", ".....", "....."], [".....", "..a..", ".aba.", "..a..", "....."], ["..a..", "..b..", "abcba", "..b..", "..a.."], [".....", "..a..", ".aba.", "..a..", "....."]];
const estrela = folhaDeQuadros(8, 8, [0, 0, 5, 5], (i) => {
  const t = new Tela(5, 5), q = ESTRELA[[0, 0, 0, 1, 2, 2, 1, 0][i]];
  q.forEach((l, y) => [...l].forEach((c, x) => c !== "." && t.px(x, y, c === "a" ? rgba(hex("#f3d9ec"), 0.6) : hex(c === "c" ? "#ffffff" : "#fdeef4"))));
  return t;
});
const ponto = folhaDeQuadros(6, 6, [0, 0, 1, 1], (i) => new Tela(1, 1).cada(() => rgba(hex("#fdeef4"), [1, 0.8, 0.5, 0.2, 0.5, 0.8][i]))), pontos = [];
for (let i = 0; pontos.length < 60; i++) {
  const x = Math.floor(rand(i, 171) * W), y = Math.floor(rand(i, 172) ** 1.4 * 150);
  if (longeDaLua(x, y, 42)) pontos.push([x, y, +(6 * rand(i, 173)).toFixed(1)]);
}
const cadente = new Tela(40, 18);
for (let i = 0; i < 38; i++) cadente.px(i, i * 0.42, rgba(hex("#fff4f8"), (i / 38) ** 2));
const RE = new Rng(161), estrelas = [];
while (estrelas.length < 15) {
  const x = RE.int(4, 470), y = RE.int(4, 118);
  if (longeDaLua(x, y, 52) && estrelas.every(([a, b]) => Math.hypot(a - x, b - y) > 30)) estrelas.push([x, y, +RE.range(0, 6).toFixed(1)]);
}

const flocos = (n, semente, tamanho, vy, vx) => ({ tipo: "particulas", n, semente, area: [0, -6, 480, 372], vx, vy, balanco: [9, 0], tamanho, cores: ["ffffff", "e6eaff", "cfd6f8"] });
salvarCena("1-6/2", "Castelo na Neve", { ceu, ponto, estrela, cadente, nuvens, serras, mar, fundo, blocos }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "quadros", arquivo: "ponto", quadros: 6, porSegundo: 1.6, em: pontos },
    { tipo: "quadros", arquivo: "estrela", quadros: 8, porSegundo: 2.4, em: estrelas },
    { tipo: "quadros", arquivo: "cadente", quadros: 1, porSegundo: 1, em: [[330, -14, 6]], voo: { x: 170, y: 72, dura: 0.9, pausa: 15 } },
    { tipo: "imagem", arquivo: "nuvens", corre: -3 },
    { tipo: "imagem", arquivo: "serras" },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "luzes", cor: "ff9a48", forca: 0.26, treme: 0.3, em: LUZES },
    flocos(56, 11, [1, 1], 17, -6),
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "mar", corre: -9 },
  ],
  frente: [flocos(26, 90, [1, 2], 30, -11)],
});

// ============================================================ o primeiro andar: a encosta e o portão
{
  const [ultimo, segundo, penhasco, terceiro, direita, primeiro] = pisos("1-6/1"), f = new Tela(W, H), b = new Tela(W, H), noAlto = ceuEmFaixas(new Tela(W, H), CEU, { y1: 300, semente: 901, clarao: [250, 250, 130, 0.25] });
  estrelado(noAlto, 60, ["#ffffff", "#f1c5c6"], { semente: 902, y1: 140 });
  cordilheira(f, recorte(208, 92, 911, 58), LONGE, { semente: 912, nevoa: 0.6, fundo: 90, neve: [NEVE.slice(3), 26] }); cordilheira(f, recorte(252, 70, 913, 40), MEIO, { semente: 914, nevoa: 0.55, fundo: 80, neve: [NEVE.slice(2), 18] });
  // a muralha do castelo com o portão aceso, no fim do caminho que sobe a encosta
  const muro = (x, y) => (x >= 214 && x < 398 && y >= 196 + (Math.floor(x / 7) % 2) * 5) || (x >= 236 && x < 262 && y >= 168 + (Math.floor(x / 5) % 2) * 4) || (x >= 344 && x < 370 && y >= 168 + (Math.floor(x / 5) % 2) * 4), porta = vao(303, 246, 17, 22, 300), castelo = new Tela(W, H);
  alvenaria(castelo, [210, 160, 402, 300], (x, y) => muro(x, y) && !porta(x, y), { semente: 921, pedra: MURO, fria: MURO, base: 0.5, alto: [6, 8], largo: [9, 15], luz: (x, y) => -0.12 * smooth(210, 300, y) + ((x > 254 && x < 262) || (x > 362 && x < 370) ? -0.12 : 0) });
  aduelas(castelo, 303, 246, 17, 22, 6, 9, { semente: 922, pedra: MURO, base: 0.66 }); for (let y = 224; y < 300; y++) for (let x = 286; x < 320; x++) if (porta(x, y)) castelo.px(x, y, (x - 286) % 7 < 2 || (y - 224) % 9 < 2 ? MURO[1] : tom(FOGO, clamp(0.9 - (y - 224) / 90)));
  for (const cx of [249, 357]) { for (let v = 0; v < 30; v++) for (let u = -(v / 30) * 17; u <= (v / 30) * 17; u++) castelo.px(cx + u, 140 + v, tom(TELHA, 0.62 - (0.3 * u) / 17 + (v % 5 === 0 ? -0.14 : 0))); for (const [u, v] of [[-3, 188], [-3, 212]]) for (let k = 0; k < 11; k++) for (let w = 0; w < 5; w++) castelo.px(cx + u + w, v + k, tom(FOGO, 0.9 - k * 0.05)); }
  for (let x = 210; x < 402; x++) { let y = 140; while (y < 300 && !castelo.ler(x, y)) y++; for (let v = 0; v < 3; v++) if (y < 300) castelo.px(x, y + v - 1, tom(NEVE, 0.9 - 0.2 * v)); }
  castelo.cada((x, y, c) => void (c && f.px(x, y, mix(c, hex("#b99ed4"), 0.26 + 0.3 * smooth(230, 300, y)))));
  // as rampas de neve, com pinheiros, e a trilha até o portão
  const rampaDe = (y0, a, s, r, luzes) => { const alto = (x) => y0 + a * Math.sin(x / 74 + s) + 4 * noise(x / 21, s); for (let x = 0; x < W; x++) for (let y = Math.round(alto(x)); y < H; y++) { const v = y - alto(x), dobra = noise2(x / 38 + v / 40, v / 11, s); f.px(x, y, tom(r, clamp(0.86 - 0.005 * v + 0.1 * dobra - (v < 1 ? -0.1 : 0) - 0.1 * smooth(260, W, x) * luzes, 0, 0.999))); } return alto; };
  const longeN = rampaDe(276, 9, 931, NEVE.slice(1, 6), 1); for (let i = 0; i < 17; i++) { const x = 12 + i * 29 + 12 * rand(i, 932); if (x > 268 && x < 338) continue; nevado(f, x, longeN(x) + 5, 30 + 20 * rand(i, 933), 17 + 8 * rand(i, 934), 935 + i, { bruma: 0.36 }); }
  const pertoN = rampaDe(322, 12, 941.7, NEVE, 1); for (let v = 0; v < 60; v++) { const w = 4 + v * 0.34, x = 303 - 20 * Math.sin(v / 19); for (let u = -w; u < w; u++) f.tinge(x + u, 296 + v, MEIO[3], 0.4 + 0.2 * noise2(u / 3, v / 3, 942)); }
  for (const [x, a, l, s] of [[126, 86, 40, 951], [160, 60, 30, 952], [398, 78, 38, 953], [450, 104, 46, 954], [246, 40, 22, 955], [356, 46, 24, 956]]) nevado(f, x, pertoN(x) + 8, a, l, s);
  // o penhasco da esquerda e as pedras cobertas de neve
  rochas(b, [0, penhasco.y, penhasco.x1, H], (x, y) => x < penhasco.x1 - 1 + 2 * noise(y / 8, 961), { semente: 962, pedra: ROCHA, tam: [18, 15], base: 0.5, luz: (x, y) => 0.18 * smooth(70, 96, x) - 0.16 * smooth(220, H, y) });
  for (const [x, y, l] of [[70, 208, 24], [10, 236, 30], [58, 270, 30], [8, 306, 40], [62, 330, 32]]) for (let u = 0; u < l; u++) for (let v = 0; v < 3 + 2 * noise(u / 4, x); v++) b.px(x + u, y + v + Math.round(noise(u / 5, y)), tom(NEVE, 0.8 - 0.16 * v));
  for (const [p, s, a] of [[ultimo, 971, 30], [segundo, 972, 36], [terceiro, 973, 26], [direita, 974, 24], [primeiro, 975, 26]]) { ilha(b, f, p, { pedra: ROCHA, semente: s, ponta: a, claro: 0.52 }); }
  for (const p of [ultimo, segundo, terceiro, direita, primeiro, penhasco]) { neveEm(b, p.x0, p.x1, p.y, p.y, 4); if (p !== penhasco) for (let x = p.x0 + 4; x < p.x1 - 3; x += 5 + Math.floor(5 * rand(x, 981))) { const h = 3 + 8 * rand(x, 982); for (let v = 0; v < h; v++) for (let u = 0; u < (v < h * 0.5 ? 2 : 1); u++) f.px(x + u, p.base + v, tom(NEVE, 0.9 - v * 0.07)); } }
  nevado(f, 62, penhasco.y + 3, 62, 30, 991); nevado(f, 28, penhasco.y + 3, 84, 38, 992);
  salvarCena("1-6/1", "Castelo na Neve", { ceu: noAlto, nuvens, fundo: f, blocos: b, mar }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "nuvens", corre: -3 }, { tipo: "imagem", arquivo: "fundo" },
      { tipo: "luzes", cor: "ff9a48", forca: 0.34, treme: 0.24, em: [[303, 262, 54], [249, 194, 20], [357, 194, 20], [249, 218, 20], [357, 218, 20]] },
      flocos(56, 211, [1, 1], 17, -6), { tipo: "imagem", arquivo: "blocos" },
    ],
    frente: [flocos(26, 290, [1, 2], 30, -11)],
  });
}
