// Pinta o cenário da fase 3-2: um aqueduto à noite, meio afundado numa água verde em que moram as almas dos afogados.
//   node arte/fase3-2.mjs            grava as camadas em src/main/resources/cenario/3-2
//   node arte/fase3-2.mjs previa.png grava também uma prévia

import {
  H, Tela, W, aduelas, alvenaria, clamp, degrau, desenho, fbm, hera, hex, iluminar, mapa, massa, mix, noise, noise2, nuvem, rampa, rand, rgba, rochas, salvarCena,
  smooth, tom, vao,
} from "./pincel.mjs";
import { assombracao, chama, velas } from "./encanto.mjs";
import { mato } from "./mata.mjs";

const NOITE = rampa("#0f2233", "#13293c", "#173247", "#1c3d52", "#23495e", "#2e5a6c", "#42727f");
const PEDRA = rampa("#091420", "#0f1f2e", "#17303f", "#214454", "#2f5a68", "#44747e", "#64949a", "#94bcba");
const MATA = rampa("#0a1224", "#0d182e", "#121f3a", "#182947");
const TERRA = rampa("#030806", "#07110c", "#0d1d13", "#15301d", "#204a28", "#2f6b36");
const VERDE = rampa("#0c4a3c", "#11664c", "#17865c", "#1fae68", "#2bd673", "#58f28c", "#a8ffbc");
const CAPIM = rampa("#124650", "#1a666c", "#268e8c", "#3cbcae", "#74e4d0");
const CERA = rampa("#5a3a2c", "#8e5c3c", "#c48a58", "#eab884", "#ffe2b4");

const solido = mapa("3-2"), AGUA = 228;

// ------------------------------------------------------------ 1. a noite, o morro e a mata do outro lado
const ceu = new Tela(W, H).cada((x, y) => tom(NOITE, degrau(clamp(0.5 + 0.2 * smooth(40, 170, y) + 0.09 * fbm(x / 80, y / 30, 1601) + 0.26 * Math.exp(-(((x - 250) / 150) ** 2) - ((y - 150) / 60) ** 2), 0, 0.999), 18, x, y)));
for (let i = 0; i < 46; i++) ceu.px(rand(i, 1602) * W, rand(i, 1603) * 120, mix(NOITE[5], hex("#e8fff4"), rand(i, 1604)));
for (const [x, base, l, a, s] of [[90, 120, 170, 40, 1], [400, 110, 190, 46, 2], [250, 96, 120, 24, 3]]) nuvem((X, Y, k, q) => { const f = degrau(0.34 * clamp(q / 0.5), 5, X, Y); if (f > 0) ceu.px(X, Y, mix(ceu.ler(X, Y) || NOITE[3], tom(NOITE, k), f)); }, x, base, l, a, { n: 9, semente: 1605 + s });
const perfil = (y, cor) => { for (let x = 0; x < W; x++) for (let Y = Math.round(y(x)); Y < H; Y++) ceu.px(x, Y, cor(x, Y, y(x))); };
perfil((x) => 176 - 92 * Math.exp(-(((x - 250) / 82) ** 2)) - 20 * Math.exp(-(((x - 120) / 60) ** 2)) + 3 * noise(x / 9, 1611), (x, y, y0) => tom(NOITE, 0.3 + 0.14 * smooth(y0 + 5, y0, y) + 0.05 * noise2(x / 9, y / 5, 1612)));
perfil((x) => 176 + 12 * noise(x / 40, 1613) + 7 * Math.abs(noise(x / 8, 1614)) - 14 * smooth(300, 480, x), (x, y, y0) => tom(MATA, 0.66 - 0.4 * smooth(y0, y0 + 40, y) + (y < y0 + 2 ? 0.2 : 0)));

// ------------------------------------------------------------ 2. atrás: o rochedo, os pilares e os arcos
const fundo = new Tela(W, H), luar = (x) => 0.1 * smooth(480, 0, x);
const rochedo = (x, y) => y > 74 + 150 * ((x - 76) / 74) ** 2 + 7 * noise(x / 9, 1621) && Math.abs(x - 72) < 52 + 7 * noise(y / 14, 1622);
rochas(fundo, [0, 60, 150, H], rochedo, { semente: 1623, pedra: PEDRA, tam: [15, 13], base: 0.44, luz: (x, y) => (rochedo(x - 2, y - 2) ? 0 : 0.24) - 0.14 * smooth(120, 220, y) });
const alto = (x, y) => y > 60 && x > 392 + 60 * smooth(156, 70, y) + 6 * noise(y / 9, 1624) + 8 * noise(y / 31, 1625);
rochas(fundo, [380, 40, W, 160], alto, { semente: 1626, pedra: PEDRA, tam: [15, 13], base: 0.5, luz: (x, y) => (alto(x - 2, y - 2) ? 0 : 0.22) });
const pilar = (x0, x1, y0, s, base = 0.36) => alvenaria(fundo, [x0, y0, x1, H], (x) => x >= x0 + 1.4 * noise(x0, 1) && x < x1, { semente: s, pedra: PEDRA, fria: PEDRA, base, alto: [10, 13], largo: [14, 24], luz: (x, y) => luar(x) + 0.14 * smooth(x0 + 7, x0, x) - 0.16 * smooth(x1 - 12, x1, x) - 0.1 * smooth(190, 260, y) });
pilar(152, 196, 62, 1631); pilar(0, 40, 190, 1632); pilar(138, 176, 240, 1636, 0.42);
// a parede dos arcos, com os vãos recortados
const vaos = [vao(350, 246, 54, 46, H), vao(212, 262, 24, 62, H), vao(58, 246, 20, 46, H)], fora = (x, y) => vaos.every((v) => !v(x, y));
alvenaria(fundo, [196, 190, W, H], (x, y) => fora(x, y) && x > 208, { semente: 1633, pedra: PEDRA, fria: PEDRA, base: 0.34, alto: [10, 13], largo: [16, 25], luz: (x, y) => luar(x) - 0.14 * smooth(200, 262, y) });
for (let y = 190; y < 212; y++) for (let x = 196; x < 208; x++) fundo.px(x, y, 0);
aduelas(fundo, 350, 246, 54, 46, 13, 13, { semente: 1634, pedra: PEDRA, base: 0.5, luz: (x) => luar(x) });
for (const [x, s] of [[250, 1], [424, 2], [16, 3]]) { // os rostos gravados nos pilares
  const c = tom(PEDRA, 0.5); for (let a = 0.2; a < 2.95; a += 0.12) fundo.px(x + 8 * Math.cos(a), 222 + 6 * Math.sin(a), c); fundo.px(x - 5, 219, c); fundo.px(x + 5, 219, c); fundo.px(x, 216 + s, c);
}
hera(fundo, [130, 60, 480, 230], (x, y) => 0.4 * smooth(0.1, 0.7, noise2(x / 30, y / 40, 1635)) - 0.36, rampa("#0a1c26", "#103038", "#184a4c", "#246660", "#3a8a78"), { semente: 1637, base: 0.4 });
// a porta escondida atrás do pilar da direita
const porta = vao(474, 222, 16, 16, 252); for (let y = 200; y < 252; y++) for (let x = 456; x < W; x++) if (porta(x, y)) fundo.px(x, y, mix(hex("#04100e"), VERDE[2], degrau(0.8 * smooth(456, 484, x) * smooth(206, 252, y), 6, x, y)));
aduelas(fundo, 474, 222, 16, 16, 6, 9, { semente: 1638, pedra: PEDRA, base: 0.56, chave: false });
// o fundo do lago: barrancos com capim, e o que a água verde faz com tudo o que está dentro dela
const barranco = (x) => 332 - 22 * smooth(150, 40, x) - 26 * smooth(360, 470, x) + 12 * Math.exp(-(((x - 236) / 40) ** 2)) + 5 * noise(x / 13, 1641);
const poco = (x, y, c) => { const d = (y - AGUA) / (H - AGUA), v = tom(VERDE, degrau(clamp(0.1 + 0.62 * d ** 0.8 + 0.12 * noise2(x / 40, y / 24, 1642), 0, 0.8), 18, x, y)); return c ? mix(c, v, 0.42 + 0.34 * d) : v; };
const agua = new Tela(W, H);
for (let y = AGUA; y < H; y++) for (let x = 0; x < W; x++) agua.px(x, y, poco(x, y, fundo.ler(x, y)));
for (let x = 0; x < W; x++) for (let y = Math.round(barranco(x)); y < H; y++) { const v = y - barranco(x); agua.px(x, y, tom(TERRA, clamp(0.86 - 0.09 * v + 0.16 * noise2(x / 5, y / 3, 1643) + (v < 2 ? 0.12 : 0), 0, 0.999))); }
mato(agua, 0, W, barranco, 17, (k) => tom(TERRA, 0.4 + 0.5 * k), { semente: 1644, falha: 0.3 });
for (let x = 0; x < W; x++) { const f = noise(x / 13, 1645) + 0.5 * noise(x / 4, 1646); agua.px(x, AGUA, f > -0.5 ? VERDE[f > 0.3 ? 5 : 4] : CAPIM[2]); if (f > 0.1) agua.px(x, AGUA + 1, CAPIM[2]); }
fundo.cada((x, y, c) => (y >= AGUA ? 0 : c));

// ------------------------------------------------------------ 3. o que é sólido
const blocos = new Tela(W, H), viva = massa(solido, { semente: 1651, lado: 1.6, desce: 3, come: 1.8 }), dentro = (x, y) => viva.acima(x, y) > 0;
alvenaria(blocos, [0, 90, W, 196], dentro, { semente: 1652, pedra: PEDRA, fria: PEDRA, base: 0.56, alto: [9, 12], largo: [16, 26], junta: 0.08, luz: (x, y) => luar(x) + (viva.acima(x, y) < 3 ? 0.16 : 0) - 0.16 * smooth(4, 1, viva.abaixo(x, y)) });
alvenaria(blocos, [140, 40, 210, 80], dentro, { semente: 1653, pedra: PEDRA, fria: PEDRA, base: 0.6, alto: [8, 11], largo: [13, 20], luz: (x, y) => (viva.acima(x, y) < 3 ? 0.18 : 0) - 0.14 * smooth(5, 1, viva.abaixo(x, y)) });
rochas(blocos, [40, 220, W, H], dentro, { semente: 1654, pedra: PEDRA, tam: [15, 12], base: 0.62, luz: (x, y) => (viva.acima(x, y) < 3 ? 0.24 : 0) - 0.12 * smooth(8, 1, viva.abaixo(x, y)) });
blocos.cada((x, y, c) => (c && y > AGUA + 2 ? mix(c, tom(VERDE, 0.42 + 0.4 * smooth(AGUA, H, y)), 0.36) : undefined));
for (let x = 0; x < W; x++) for (let y = AGUA; y < H; y++) { const a = viva.acima(x, y); if (a && a < 4 && y < 340) blocos.px(x, y, mix(blocos.ler(x, y), VERDE[6], [0, 0.8, 0.5, 0.2][a])); } // o alto das pedras, para se ver onde pisar
const flores = new Tela(W, H);
for (const [x0, x1, y] of [[206, 478, 156], [0, 58, 156], [146, 202, 48], [314, 382, 96]]) {
  mato(flores, x0, x1, () => y - 1, 13, (k) => tom(CAPIM, 0.2 + 0.72 * k), { semente: 1660 + x0, falha: 0.52, inclina: 0.5, tufo: 9 });
  for (let x = x0; x < x1; x++) { const n = 1 + 2 * noise(x / 5, 1661) + 1.4 * rand(x, 1662); for (let v = 0; v < n; v++) blocos.px(x, y + v, tom(CAPIM, 0.62 - 0.16 * v)); }
  for (let i = 0; i < (x1 - x0) / 34; i++) { const x = Math.round(x0 + 8 + rand(i, x0, 1663) * (x1 - x0 - 16)), h = 9 + 7 * rand(i, x0, 1664); for (let v = 0; v < h; v++) flores.px(x, y - 1 - v, CAPIM[2]); for (const [u, v] of [[0, 0], [-1, 1], [1, 1], [0, 1], [0, 2]]) flores.px(x + u, y - h - 2 + v, hex(u || v !== 1 ? "#8ab4ff" : "#ffffff")); }
}
for (const [x, w] of [[262, 14], [300, 10], [404, 16], [24, 11]]) for (let a = 0.1; a < 3.05; a += 0.08) blocos.px(x + w * Math.cos(a), 158 + w * 0.9 * Math.sin(a), CAPIM[3]); // alças de raiz caídas na beira

// ------------------------------------------------------------ 4. a leitura de alguém: livros, tinteiro e velas
const LIVRO = { b: hex("#2c4a7c"), B: hex("#1c3058"), p: hex("#d8d4c0"), P: hex("#a8a898"), c: hex("#54687c"), C: hex("#38485a"), v: hex("#c0404c"), w: hex("#fbf6e2"), y: hex("#d8cfa8"), t: hex("#8a4a3a"), i: hex("#3c84c8"), k: hex("#10202c") };
desenho(flores, ["....bbbbbbbbbbbbbb....", "...bbbbbbbbbbbbbbBB...", "...ppppppppppppppBB...", "...PpPpPpPpPpPpPpBB...", "..cccccccccccccccccc..", ".ccccccccccccccccCCCc.", ".pppppppvppppppppCCCc.", ".PpPpPpPvpPpPpPpPCCCC."], LIVRO, 222, 148);
desenho(flores, ["..ww......", ".wwwy.....", ".wwyy...w.", "..wwy..wwy", "..wwy.wwyy", "...wyywyy.", "...kykyk..", ".kttttttk.", ".kiiiiiik.", ".tiwiiiit.", ".tiiiiiit.", ".ktttttt.k", "..kkkkkk.."].map((l) => l.slice(0, 10)), LIVRO, 248, 143);
const CHAMAS = velas(flores, 276, 156, [7, 13, 9], CERA);
for (const t of [blocos, fundo, flores]) iluminar(t, 282, 142, 78, hex("#ffa64a"), 0.7, { base: 0.16 });
for (const t of [blocos, fundo]) iluminar(t, 240, H, 210, hex("#2bff86"), 0.3, { base: 0.1 });
const superficie = new Tela(W, H); // por cima do cavaleiro, quando ele está dentro da água
for (let y = AGUA; y < H; y++) for (let x = 0; x < W; x++) superficie.px(x, y, rgba(tom(VERDE, 0.5 + 0.2 * smooth(AGUA, H, y)), y < AGUA + 2 ? 0.5 : 0.24));

const ALMA = VERDE.slice(1);
salvarCena("3-2", "Aqueduto dos Afogados", { ceu, agua, fundo, alma: assombracao(ALMA, 1671), flechada: assombracao(ALMA, 1672, true), blocos, flores, chama: chama(["#ff8a2a", "#ffc24a", "#fff2b0"]), superficie }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "particulas", n: 14, semente: 121, area: [0, 0, 480, 110], vx: 0, vy: 0, balanco: [0, 0], tamanho: [1, 2], cores: ["e8fff4", "a8e0d8"], pisca: 3 },
    { tipo: "imagem", arquivo: "agua" },
    { tipo: "quadros", arquivo: "alma", quadros: 8, porSegundo: 5, em: [[186, 262, 0]], voo: { x: 26, y: 0, dura: 26, pausa: 0, balanco: 5 } },
    { tipo: "quadros", arquivo: "flechada", quadros: 8, porSegundo: 5, em: [[372, 258, 4]], voo: { x: -34, y: 0, dura: 31, pausa: 0, balanco: 4 } },
    { tipo: "luzes", cor: "2bff86", forca: 0.32, treme: 0.1, em: [[214, 290, 58], [380, 288, 58], [90, 340, 70]] },
    { tipo: "imagem", arquivo: "fundo" },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "imagem", arquivo: "flores" },
    { tipo: "quadros", arquivo: "chama", quadros: 4, porSegundo: 8, em: CHAMAS.map(([x, y], i) => [x - 2, y - 5, i * 0.3]) },
    { tipo: "luzes", cor: "ffa64a", forca: 0.5, treme: 0.24, em: [[282, 140, 46]] },
  ],
  frente: [
    { tipo: "imagem", arquivo: "superficie", pulso: [0.8, 1, 5] },
    { tipo: "particulas", n: 40, semente: 122, area: [0, 232, 480, 120], vx: 0, vy: -7, balanco: [5, 2], tamanho: [1, 2], cores: ["58f28c", "a8ffbc", "2bd673"], pisca: 3, halo: 5, forca: 0.9 },
  ],
});
