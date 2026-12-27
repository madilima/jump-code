// Pinta o cenário da nona fase: o castelo sombrio do rei, com a ponte partida embaixo e o céu em brasa em cima.
//   node arte/fase1-9.mjs            grava as camadas em src/main/resources/cenario/1-9
//   node arte/fase1-9.mjs previa.png grava também uma prévia

import {
  aduelas, alvenaria, cabo, clamp, degrau, fbm, folhaDeQuadros, H, hex, iluminar, mapa, massa, mix, noise, noise2, nuvem, pisos, rampa, rand, rgba,
  Rng, rochas, salvarCena, smooth, Tela, tom, vao, W,
} from "./pincel.mjs";
import { achata, espelho } from "./encanto.mjs";
import { ceuEmFaixas, laje, sombraDe } from "./pecas.mjs";

const CEU = rampa("#1b3354", "#26415f", "#364f6c", "#4a5b75", "#5f637a", "#756a7c", "#8d7480", "#ab8688", "#c69089", "#dc9f8c");
const BRASA = rampa("#3f3d52", "#5b5266", "#7b6875", "#a07c80", "#c48f88", "#e2a68f", "#f6c4a0", "#ffdfb8");
const FUMO = rampa("#121f38", "#1a2b48", "#243757", "#304463", "#45526d");
const NEVOA = rampa("#152a48", "#1c3454", "#244060", "#2f4e6e", "#3e607e", "#54758f", "#7090a3");
const AZUL = rampa("#0b1a33", "#11233f", "#182d4b", "#203757", "#2a4364", "#375273", "#486586", "#5f7c9a");
const QUENTE = rampa("#2a2c44", "#45394f", "#654d5c", "#8a676c", "#b0827c", "#d6a08c", "#f4c3a0", "#ffe3bd");
const PEDRA = rampa("#02040f", "#070c1f", "#0d1530", "#152040", "#1f2d50", "#2c3e63", "#3e5479", "#567093", "#7892ae", "#a4b9cb");
const ROCHA = rampa("#00020c", "#030716", "#080f23", "#0f1a33", "#182843", "#243856", "#344c6b", "#4a6582");
const OURO = rampa("#3a1f1a", "#6b3f24", "#a86c30", "#dea344", "#ffd878", "#fff3c4");
const VELUDO = rampa("#22081a", "#3f0f28", "#66183a", "#902949", "#b8455c");
const FOGO = { y: hex("#ffd45a"), w: hex("#fffbe0"), o: hex("#ffae3c"), r: hex("#e2701f") };

const solido = mapa("1-9/2"), chao = massa(solido, { semente: 29, lado: 1.6, desce: 3, come: 2.5 });

// ------------------------------------------------------------ 1. o céu
const ceu = new Tela(W, H).cada((x, y) => {
  const v = 0.94 - 0.9 * smooth(0, 235, y) + 0.12 * fbm(x / 64, y / 26, 31) + 0.12 * Math.exp(-(((x - 390) / 90) ** 2) - ((y - 60) / 80) ** 2);
  return tom(CEU, degrau(clamp(v, 0, 0.999), 20, x, y));
});
const faixa = (alto, lista, r, { claro = 0.66, some = 0, sobe = 0 } = {}) => {
  const t = new Tela(W, alto);
  for (const [x, base, larg, h, n, s] of lista)
    nuvem((X, Y, k, a) => {
      const f = some ? degrau(clamp(a / some), 6, Math.floor(X), Math.floor(Y)) : 1, x = ((Math.floor(X) % W) + W) % W, y = Math.floor(Y - sobe * (X - x));
      if (f > 0.05) t.px(x, y, rgba(tom(r, k), Math.max(f, (t.ler(x, y) >>> 24) / 255)));
    }, x, base, larg, h, { n, semente: s, claro });
  return t;
};
const brasas = faixa(190, [[40, 58, 150, 40, 15, 41], [176, 34, 110, 26, 12, 42], [300, 60, 140, 36, 14, 43], [438, 48, 140, 42, 15, 44], [100, 112, 140, 34, 13, 45], [396, 116, 160, 40, 15, 46], [246, 128, 110, 24, 11, 47]], BRASA, { claro: 0.7, some: 0.55 });
const fumaca = faixa(110, [[20, 34, 170, 40, 14, 51], [446, 28, 190, 44, 15, 52], [250, 16, 130, 26, 11, 53], [350, 84, 100, 18, 9, 54], [120, 82, 90, 16, 9, 55]], FUMO, { claro: 0.5, some: 0.3 });

// ------------------------------------------------------------ 2. a fortaleza
const fundo = new Tela(W, H), LUZES = [], TOCHAS = [];
/** Quanto de fogo ilumina o ponto: o incêndio está à direita, ao pé da fortaleza. */
const aceso = (x, y) => clamp(1.15 * Math.exp(-(((x - 372) / 46) ** 2) - ((y - 128) / 62) ** 2) + 0.75 * Math.exp(-(((x - 398) / 40) ** 2) - ((y - 40) / 90) ** 2));
const cor = (k, x, y, longe) => {
  const a = degrau(aceso(x, y) * (1 - longe), 9, x, y);
  return mix(mix(tom(AZUL, k), tom(QUENTE, k + 0.2), a), hex("#31506f"), longe);
};
/** Uma torre com nervuras: cx, meia largura, topo, base. O sombreado dá volume e as nervuras, altura. */
function torre(cx, meia, topo, base, { longe = 0, passo = 7, agulha = 0, janelas = 0, s = 1, luz = 0 }) {
  for (let y = topo; y < base; y++)
    for (let x = Math.ceil(cx - meia); x < cx + meia; x++) {
      const u = (x + 0.5 - cx) / meia, n = (((x - cx) % passo) + passo) % passo, v = y - topo, faixa = v % 38, andar = Math.floor(v / 38);
      let k = 0.36 + luz + 0.14 * u + (n < 1 ? 0.2 : n > passo - 2 ? -0.16 : 0) + 0.05 * noise2(x / 5, y / 5, s) - 0.1 * Math.abs(u) ** 3;
      if (faixa < 2) k += 0.2 - 0.1 * faixa;
      else if (faixa < 4) k -= 0.16;
      const meio = Math.abs(n - passo / 2), vaoAlto = faixa > 11 && faixa < 27;
      if (janelas && meio < 1.6 && vaoAlto) {
        const acesa = rand(Math.floor((x - cx + 900) / passo), andar, s) < janelas;
        fundo.px(x, y, acesa ? mix(hex("#ffc676"), hex("#ff9a4c"), (faixa - 11) / 16) : cor(0.04, x, y, longe));
        continue;
      }
      fundo.px(x, y, cor(k, x, y, longe));
    }
  if (agulha) for (let v = 0; v < agulha; v++) {
    const w = (meia * v) / agulha;
    for (let u = Math.ceil(-w); u <= w; u++) fundo.px(cx + u, topo - agulha + v, cor(0.4 + luz + (0.22 * u) / (w + 1) + (v % 6 === 0 && Math.abs(u) > w - 1.5 ? 0.24 : 0), cx + u, topo - agulha + v, longe));
    if (v % 7 === 3 && w > 1.5) for (const l of [-1, 1]) fundo.px(cx + l * (Math.ceil(w) + 1), topo - agulha + v, cor(0.52, cx, topo - agulha + v, longe));
  }
}
const pinaculo = (cx, y, alto, meia, o = {}) => torre(cx, meia, y, y + alto, { agulha: meia * 6, passo: 4, ...o });
// torres distantes, na bruma
for (const [cx, topo, m, l] of [[14, 118, 7, 0.72], [52, 150, 6, 0.8], [126, 96, 7, 0.76], [150, 142, 6, 0.8], [440, 92, 8, 0.7], [466, 132, 7, 0.74]]) torre(cx, m, topo, 300, { longe: l, agulha: 34, janelas: 0.12, s: cx, passo: 5 });
// o morro que segura tudo
const morro = (x) => 176 - 34 * Math.exp(-(((x - 286) / 86) ** 2)) + 7 * noise(x / 17, 61) + 4 * noise(x / 6, 62) + 0.0016 * (x - 286) ** 2;
const pedras = new Tela(W, H);
rochas(pedras, [96, 120, W, 320], (x, y) => y > morro(x), { semente: 63, pedra: rampa(...["#0b1a33", "#11233f", "#182d4b", "#203757", "#2a4364", "#375273", "#486586"]), tam: [11, 9], base: 0.46 });
pedras.cada((x, y, c) => {
  if (c) fundo.px(x, y, rgba(mix(mix(c, hex("#d98f6c"), degrau(0.6 * aceso(x, y - 10), 8, x, y)), hex("#1f3a59"), 0.2 + 0.5 * smooth(170, 260, y)), 1 - degrau(smooth(214, 292, y), 10, x, y)));
});
// corpo da fortaleza, que passa do alto da tela
torre(236, 30, 40, 168, { s: 71, janelas: 0.2, luz: -0.04 });
torre(330, 36, 24, 164, { s: 72, janelas: 0.3 });
torre(284, 42, -20, 172, { s: 73, janelas: 0.24, passo: 8, luz: 0.02 });
torre(372, 22, 74, 170, { s: 74, janelas: 0.5, passo: 6, luz: 0.04 });
for (const [x, y, a, m] of [[208, 58, 110, 5], [262, 30, 130, 5], [306, 26, 130, 5], [348, 48, 116, 5], [392, 92, 80, 5], [224, 112, 58, 4], [358, 108, 62, 4]]) pinaculo(x, y, a, m, { s: x });
// ameias nos patamares
for (const [x0, x1, y] of [[206, 266, 40], [326, 366, 24], [352, 396, 74], [242, 326, 126]]) for (let x = x0; x < x1; x++) for (let v = -5; v < 5; v++) if (v >= 0 || Math.floor((x - x0) / 4) % 2 === 0) fundo.px(x, y + v, cor(v === -5 || v === 0 ? 0.66 : v > 3 ? 0.14 : 0.44, x, y, 0));
// casario em chamas ao pé da muralha
const RC = new Rng(81);
for (let i = 0; i < 26; i++) {
  const x = Math.round(RC.range(318, 424)), l = RC.int(5, 11), y = Math.round(morro(x) + RC.range(-4, 12)), a = RC.int(5, 12);
  for (let v = 0; v < a; v++) for (let u = 0; u < l; u++) fundo.px(x + u, y - v, cor(v > a - 3 ? 0.62 : u === 0 ? 0.6 : 0.3, x + u, y - 14, 0));
  if (RC.chance(0.75)) for (let v = 1; v < 4; v++) for (let u = 0; u < 2; u++) fundo.px(x + 2 + u, y - v, hex(v === 1 ? "#ff9040" : "#ffdc92"));
  if (i % 4 === 0) LUZES.push([x + 3, y - 6, 24]);
}
// a torre da bandeira e o trono vazio, atrás do terraço
torre(72, 25, 72, 330, { longe: 0.16, s: 82, janelas: 0.24, passo: 8 });
const trono = (x0, y1) => {
  for (let v = 0; v < 52; v++)
    for (let u = 0; u < 26; u++) {
      const topo = v < 10 && Math.hypot((u - 12.5) / 13, (v - 10) / 10) > 1, borda = u < 3 || u > 22 || (v < 12 && Math.hypot((u - 12.5) / 10, (v - 10) / 7.4) > 1), assento = v > 31 && v < 37, base = v >= 37;
      if (topo) continue;
      const botao = !borda && v < 30 && (u - 5) % 5 === 0 && (v - 3) % 6 === (((u - 5) / 5) % 2) * 3;
      fundo.px(x0 + u, y1 - 52 + v, borda ? tom(OURO, 0.66 - 0.018 * u + (u === 0 ? 0.16 : 0) - (u === 2 || u === 25 ? 0.3 : 0)) : assento ? tom(VELUDO, v === 32 ? 0.96 : 0.6) : base ? tom(OURO, v === 37 ? 0.7 : 0.2) : tom(VELUDO, botao ? 0.1 : 0.62 - 0.015 * u - 0.1 * ((v + u) % 6 === 0)));
    }
  for (const u of [0, 13, 25]) for (let v = 0; v < 5; v++) fundo.px(x0 + u, y1 - 56 + v + (u === 13 ? -4 : 6), tom(OURO, v === 0 ? 0.95 : 0.6));
};
trono(280, 96);
// fustes das colunas, que somem na bruma
for (const [x0, x1, y0] of [[236, 268, 262], [-10, 34, 206]])
  for (let y = y0; y < H; y++) for (let x = Math.max(0, x0); x < x1; x++) { const u = (x - x0) / (x1 - x0), g = ((x - x0) % 6) / 6; fundo.px(x, y, mix(tom(PEDRA, 0.3 + 0.24 * Math.sin(Math.PI * g) - 0.2 * Math.abs(u - 0.4)), hex("#1f3a59"), 0.34 + 0.5 * smooth(280, 360, y))); }
// postes de fogo na ponte e no terraço
const tocha = (x, y, alto = 26) => {
  for (let v = 0; v < alto; v++) for (let u = -1; u <= 1; u++) fundo.px(x + u, y - v, tom(PEDRA, 0.5 - 0.18 * u));
  for (let v = 0; v < 5; v++) for (let u = -4 + (v >> 1); u <= 4 - (v >> 1); u++) fundo.px(x + u, y - alto + v, tom(OURO, v === 0 ? 0.62 : 0.3 - 0.04 * u));
  TOCHAS.push([x - 3, y - alto - 8, +rand(x, y).toFixed(2)]);
  LUZES.push([x, y - alto - 4, 50]);
};
tocha(94, 299);
tocha(360, 299);
tocha(188, 95, 22);
tocha(462, 191, 22);

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), rochoso = (x, y) => y >= 324, dentro = (x, y) => chao.acima(x, y) > 0;
rochas(blocos, [0, 324, W, H], (x, y) => dentro(x, y), { semente: 91, pedra: ROCHA, tam: [14, 11], base: 0.42, luz: (x, y) => 0.12 * (dentro(x - 2, y) && dentro(x + 2, y) ? 0 : 1) - 0.1 });
/** Parede de blocos com o cimo claro. */
const parede = (x0, y0, x1, y1, s, luz = () => 0) => {
  alvenaria(blocos, [x0, y0, x1, y1], (x, y) => solido(x, y), { semente: s, pedra: PEDRA, fria: PEDRA, base: 0.42, alto: [5, 7], largo: [8, 15], junta: 0.08, luz });
  for (let x = x0; x < x1; x++) for (let v = 0; v < 5; v++) blocos.px(x, y0 + v, tom(PEDRA, [0.96, 0.8, 0.6, 0.5, 0.14][v] + luz(x, y0 + v) * 0.5 - ((x + s) % 17 === 0 && v > 0 ? 0.3 : 0)));
};
parede(420, 216, 480, 300, 92, (x, y) => 0.16 * smooth(434, 420, x) - 0.1 * smooth(440, 480, x) - 0.12 * smooth(228, 216, y));
parede(0, 300, 108, 324, 93, (x) => -0.1 * smooth(60, 0, x));
parede(348, 300, 480, 324, 94, (x) => -0.1 * smooth(400, 480, x));
/** Capitel: cimo, faixa de folhas entalhadas e uma saia que afina. */
const capitel = (x0, x1, y0) => {
  for (let v = 0; v < 24; v++)
    for (let x = x0; x < x1; x++) {
      const m = ((x - x0) % 12) - 5.5, luz = 0.14 * smooth(x1, x0, x) - 0.08, f = v > 8 && v < 20 && Math.abs(m) < 4.4 * Math.sqrt(1 - ((v - 9) / 11) ** 2);
      const k = v < 5 ? [0.98, 0.84, 0.62, 0.52, 0.12][v] : v < 8 ? 0.44 : f ? 0.34 + (Math.abs(m) < 1 ? 0.24 : 0) - 0.012 * v : v < 20 ? 0.1 : v === 20 ? 0.62 : 0.32 - 0.05 * (v - 20);
      blocos.px(x, y0 + v, tom(PEDRA, k + luz + 0.06 * noise2(x / 3, v / 2, 95)));
    }
};
capitel(228, 276, 240);
capitel(408, 480, 192);
capitel(36, 108, 48);
// ameias baixas, só de enfeite, atrás de quem pisa
for (const [x0, x1, y] of [[414, 480, 192], [36, 108, 48]]) for (let x = x0; x < x1; x++) for (let v = 1; v < 7; v++) if (Math.floor((x - x0) / 6) % 2 === 0 && (x < 60 || x > 90 || y > 100)) fundo.px(x, y - v, tom(PEDRA, v === 6 ? 0.7 : 0.4 + (x % 6 === 0 ? 0.14 : 0)));
// o terraço: balaústres atrás, piso claro e mísulas embaixo
for (let x = 180; x < 312; x++) for (let v = 1; v < 17; v++) { const u = (x - 180) % 11; if (x > 276 && x < 310) continue; if (v > 13 || v < 3 || Math.abs(u - 5) < 1.4 + 1.6 * Math.sin((Math.PI * (v - 3)) / 11)) fundo.px(x, 96 - v, tom(PEDRA, v === 16 ? 0.94 : v > 13 ? 0.68 : 0.56 - 0.07 * (u - 5))); }
for (let v = 0; v < 24; v++)
  for (let x = 180; x < 312; x++) {
    const m = ((x - 180) % 22) - 10.5, calor = 0.14 * smooth(270, 312, x), furo = v > 11 && Math.hypot(m / 7.4, Math.min(0, v - 21) / 9) < 1;
    const k = v < 5 ? [1, 0.86, 0.66, 0.54, 0.14][v] : v < 10 ? 0.42 + ((x - 180) % 22 === 0 ? -0.26 : 0) + (v === 5 ? 0.12 : 0) : v === 10 ? 0.7 : furo ? 0.04 : 0.36 + (Math.abs(m) > 9 ? 0.12 : 0) - 0.01 * v;
    blocos.px(x, 96 + v, mix(tom(PEDRA, k + 0.06 * noise2(x / 3, v / 2, 96)), hex("#e79a72"), degrau(calor, 6, x, v)));
  }
// lascas nas pontas da ponte e o que sobrou da mureta
const RL = new Rng(100);
for (const [x0, dir] of [[107, -1], [348, 1]]) for (let v = 5; v < 24; v++) for (let k = 0; k < 2.5 + 2.4 * noise(v / 3, 101 + dir); k++) blocos.px(x0 + dir * k, 300 + v, 0);
for (let x = 2; x < 106; x += 26) if (x !== 80) for (let v = 1; v < 9; v++) for (let u = 0; u < 14; u++) fundo.px(x + u, 300 - v, tom(PEDRA, v === 8 ? 0.72 : 0.4 - (u === 13 ? 0.2 : 0)));
for (let x = 376; x < 420; x += 24) for (let v = 1; v < 9; v++) for (let u = 0; u < 13; u++) fundo.px(x + u, 300 - v, tom(PEDRA, v === 8 ? 0.72 : 0.4 - (u === 12 ? 0.2 : 0)));
for (let v = 0; v < 22; v++) for (let u = 0; u < 9; u++) { const a = v < 4.5 && Math.hypot(u - 4, v - 4.5) > 4.7; if (!a) blocos.px(446 + u, 238 + v, u === 0 || u === 8 || v === 21 ? tom(PEDRA, 0.7) : u === 4 || v === 10 ? PEDRA[1] : mix(hex("#ffd98a"), hex("#ff9a48"), v / 22)); }
LUZES.push([450, 248, 34]);
for (const [x, y, r] of LUZES) {
  iluminar(blocos, x, y + 6, r * 1.15, hex("#ff9440"), 0.55, { base: 0.22 });
  iluminar(fundo, x, y, r, hex("#ff8c3a"), 0.34, { base: 0.16 });
}

// ------------------------------------------------------------ 4. o que se mexe
const vale = faixa(H, [[50, 262, 190, 44, 14, 111], [200, 280, 170, 36, 13, 112], [330, 266, 180, 40, 14, 113], [446, 284, 150, 36, 12, 114]], NEVOA, { claro: 0.6, some: 0.6 });
const mar = faixa(H, [[40, 376, 190, 40, 13, 121], [190, 372, 180, 34, 13, 122], [330, 378, 180, 40, 13, 123], [452, 374, 150, 36, 12, 124]], rampa("#0e1f3a", "#152a48", "#1d3656", "#284566", "#375878"), { claro: 0.56, some: 0.3 });
const CHAMA = [["..y..", "..y..", ".yw..", ".yww.", ".owo.", ".oro.", "..r.."], ["...y.", "..y..", "..yw.", ".yww.", ".owo.", ".oro.", "..r.."], [".....", "..y..", "..y..", ".wwy.", ".owo.", ".oro.", "..r.."]];
const chama = folhaDeQuadros(6, 6, [0, 0, 7, 9], (i) => {
  const t = new Tela(7, 9);
  CHAMA[[0, 1, 0, 2, 1, 2][i]].forEach((l, y) => [...l].forEach((ch, x) => ch !== "." && t.px(x + 1, y + 1, FOGO[ch])));
  return t;
});
const morcego = folhaDeQuadros(4, 4, [0, 0, 11, 8], (i) => {
  const t = new Tela(11, 8), a = [-3, 0, 2, 0][i], c = hex("#0d1830");
  for (const l of [-1, 1]) for (let k = 0; k < 5; k++) for (let v = 0; v < 3 - k / 3; v++) t.px(5 + l * k, 3 + (a * k) / 5 + v - (k === 2 ? 1 : 0), c);
  t.px(4, 2, c);
  t.px(6, 2, c);
  return t;
});
const ENXAME = [[0, 0], [15, 7], [-16, 5], [28, -4], [-27, 14], [8, 18]].map(([x, y], i) => [500 + x, 104 + y, +(i * 0.31).toFixed(2)]);

salvarCena("1-9/2", "Castelo do Rei Recursivo", { ceu, brasas, fumaca, vale, fundo, blocos, chama, mar, morcego }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "imagem", arquivo: "brasas", corre: 4 },
    { tipo: "imagem", arquivo: "vale", corre: 6 },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "quadros", arquivo: "morcego", quadros: 4, porSegundo: 11, em: ENXAME, voo: { x: -620, y: -40, dura: 14, pausa: 6, balanco: 12 } },
    { tipo: "imagem", arquivo: "fumaca", corre: 10 },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "chama", quadros: 6, porSegundo: 9, em: TOCHAS },
    { tipo: "luzes", cor: "ff8c3a", forca: 0.34, treme: 0.28, em: LUZES },
    { tipo: "imagem", arquivo: "mar", corre: -9 },
    { tipo: "particulas", soma: true, n: 46, semente: 9, area: [150, 0, 330, 300], vx: -9, vy: -16, balanco: [12, 5], tamanho: [1, 2], cores: ["ffb35a", "ff8a3c", "ffd99a"], pisca: 4, halo: 5, forca: 0.85 },
  ],
  frente: [{ tipo: "particulas", soma: true, n: 9, semente: 70, area: [0, 0, 480, 360], vx: -14, vy: -22, balanco: [14, 6], tamanho: [1, 2], cores: ["ffb35a", "ffd99a"], pisca: 3, halo: 6, forca: 0.8 }],
});

// ============================================================ o primeiro andar: o fosso e a ponte levadiça
{
  const [ultimo, segundo, torreao, esquerda, direita, primeiro] = pisos("1-9/1"), b = new Tela(W, H), f = fundo, AGUA_Y = 322, t0 = TOCHAS.length, l0 = LUZES.length;
  f.cada(() => 0); // a mesma tela do andar de cima, limpa: as torres são pintadas nela
  const nevoeiro = ceuEmFaixas(new Tela(W, H), [...CEU.slice(0, 1), ...NEVOA.slice(1)], { y1: 420, semente: 1201, ruido: 0.12, clarao: [230, 210, 130, 0.3] });
  // o castelo na névoa, do outro lado do fosso
  for (const [cx, m, topo, o] of [[70, 22, 96, { longe: 0.62, agulha: 80 }], [34, 14, 150, { longe: 0.6, agulha: 50 }], [116, 13, 142, { longe: 0.58, agulha: 56 }], [260, 30, 60, { longe: 0.6, agulha: 100 }], [216, 15, 130, { longe: 0.52, agulha: 60 }], [306, 15, 122, { longe: 0.5, agulha: 60 }], [446, 24, 80, { longe: 0.6, agulha: 86 }], [414, 13, 150, { longe: 0.55, agulha: 52 }]]) torre(cx, m, topo, AGUA_Y - 16, { passo: 7, janelas: 0.3, s: cx, ...o });
  alvenaria(f, [0, 226, W, AGUA_Y], (x, y) => y > 238 + (Math.floor(x / 9) % 2) * 6, { semente: 1211, pedra: AZUL, fria: AZUL, base: 0.36, alto: [8, 10], largo: [12, 20], luz: (x, y) => -0.18 * smooth(250, AGUA_Y, y) });
  // o portão fechado, com a ponte levadiça erguida pelas correntes
  const portal = vao(222, 262, 27, 28, AGUA_Y); aduelas(f, 222, 262, 27, 28, 8, 11, { semente: 1212, pedra: PEDRA, base: 0.56 }); for (let y = 230; y < AGUA_Y; y++) for (let x = 190; x < 254; x++) if (portal(x, y)) f.px(x, y, (x - 195) % 9 < 2 || (y - 230) % 14 < 2 ? tom(OURO, 0.3) : tom(QUENTE, 0.16 + 0.1 * noise2(x / 9, y / 2, 1213)));
  for (const x of [190, 254]) cabo(f, x, 240, x + (x < 222 ? 14 : -14), 292, (i) => tom(PEDRA, i % 4 < 2 ? 0.7 : 0.2));
  // a água parada espelha tudo, em riscos
  const inteiro = achata(nevoeiro, f), agua = new Tela(W, H); espelho(agua, AGUA_Y, H, (x, y) => inteiro.ler(x, y), NEVOA[1], { semente: 1221, forca: 0.5, treme: 3 }); for (let x = 0; x < W; x++) agua.px(x, AGUA_Y, mix(agua.ler(x, AGUA_Y), NEVOA[6], 0.5));
  // o que segura o jogador: um torreão inteiro e lajes que sobraram da ponte
  alvenaria(b, [torreao.x0, torreao.y, torreao.x1, H], () => true, { semente: 1231, pedra: PEDRA, fria: PEDRA, base: 0.5, alto: [9, 12], largo: [14, 22], luz: (x, y) => 0.14 - 0.34 * smooth(torreao.x0 + 16, torreao.x1, x) - 0.12 * smooth(260, H, y) });
  for (const [y, k] of [[torreao.y, 0.96], [torreao.y + 24, 0.74], [torreao.y + 124, 0.7]]) for (let v = 0; v < 6; v++) for (let x = torreao.x0; x < torreao.x1; x++) b.px(x, y + v, tom(PEDRA, k - [0, 0.1, 0.2, 0.32, 0.6, 0.66][v] - 0.2 * smooth(torreao.x0 + 20, torreao.x1, x)));
  for (const [x, y] of [[346, 186], [378, 186], [362, 232], [346, 290], [378, 290]]) { for (let v = 0; v < 20; v++) for (let u = -4; u <= 4; u++) if (v > 4 || Math.hypot(u, v - 4) < 4.5) b.px(x + u, y + v, Math.abs(u) === 4 ? PEDRA[1] : u === 0 || v === 11 ? PEDRA[2] : tom(OURO, 0.92 - v * 0.022)); LUZES.push([x, y + 9, 34]); }
  for (let x = torreao.x0; x < torreao.x1; x++) for (let v = 0; v < 8; v++) if (Math.floor((x - torreao.x0) / 6) % 2) f.px(x, torreao.y + 228 + v, PEDRA[1]);
  for (const [p, s] of [[ultimo, 1241], [segundo, 1242], [esquerda, 1243], [direita, 1244], [primeiro, 1245]]) { laje(b, f, p, { pedra: PEDRA, semente: s, claro: 0.52, luz: () => 0.05, misulas: p !== primeiro }); sombraDe(f, p, 0.35, 12, CEU[0]); }
  const viva = fundo; tocha(24, esquerda.y); tocha(218, ultimo.y); tocha(466, direita.y); tocha(140, segundo.y);
  for (const [x, y, s] of [[60, 240, 1], [204, 60, 2]]) for (let k = 0; k < 5; k++) for (let v = 0; v < 20 + 9 * k; v++) f.px(x + 3 - k * 4 + noise(v / 5, s + k), y + v, tom(PEDRA, 0.2));
  LUZES.slice(l0).forEach(([x, y, r]) => { iluminar(b, x, y, r * 1.2, hex("#ff8c3a"), 0.5); iluminar(viva, x, y, r * 1.2, hex("#ff8c3a"), 0.4); });
  salvarCena("1-9/1", "Castelo do Rei Recursivo", { ceu: nevoeiro, vale, fundo: f, agua, blocos: b, chama, morcego, mar }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "agua" },
      { tipo: "quadros", arquivo: "morcego", quadros: 4, porSegundo: 11, em: ENXAME.slice(0, 5), voo: { x: -620, y: -70, dura: 15, pausa: 9, balanco: 12 } },
      { tipo: "imagem", arquivo: "blocos" }, { tipo: "quadros", arquivo: "chama", quadros: 6, porSegundo: 9, em: TOCHAS.slice(t0) },
      { tipo: "luzes", cor: "ff8c3a", forca: 0.34, treme: 0.28, em: LUZES.slice(l0) },
      { tipo: "particulas", soma: true, n: 20, semente: 109, area: [0, 100, 480, 220], vx: -9, vy: -10, balanco: [12, 5], tamanho: [1, 2], cores: ["ffb35a", "ff8a3c", "ffd99a"], pisca: 4, halo: 5, forca: 0.8 },
    ],
    frente: [{ tipo: "imagem", arquivo: "mar", corre: -9, y: 18 }],
  });
}
