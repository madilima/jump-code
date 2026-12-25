// Desenha os ícones da interface e do mapa, de 16x16, lado a lado na ordem de Icone.java.
//   node arte/icones.mjs            grava icones.png, papel-1.png a papel-3.png e portal.png em src/main/resources/interface
//   node arte/icones.mjs previa.png grava também uma prévia ampliada

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { H, TAU, Tela, W, cabo, clamp, degrau, desenho, fbm, folhaDeQuadros, hex, noise, noise2, rampa, rand, smooth, tom } from "./pincel.mjs";

const PASTA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/interface"), LADO = 16;
const COR = Object.fromEntries(Object.entries({
  k: "#1a1220", r: "#d8344a", R: "#8f1f3a", p: "#ff8a94", w: "#ffffff", g: "#4a4560", G: "#332f45", // corações
  c: "#f3e2b8", C: "#cfae78", d: "#8f6a3f", v: "#b83248", // pergaminho
  a: "#c9d6e2", A: "#8497ad", s: "#56657e", o: "#ffd25e", O: "#c98a2c", m: "#9a6238", M: "#6a3f24", // armas
  b: "#5fb6e8", B: "#2f6fa8", y: "#ffe58a", Y: "#d9a53a", e: "#7bd08a", E: "#3d8f5a",
}).map(([k, v]) => [k, hex(v)]));

const ICONES = {
  vida: ["................", "................", "...kkk...kkk....", "..krrrk.krrrk...", ".krpprrkrrrrrk..", ".krpwrrrrrrrRk..", ".krprrrrrrrrRk..", ".krrrrrrrrrrRk..", "..krrrrrrrrRk...", "...krrrrrrRk....", "....krrrrRk.....", ".....krrRk......", "......kRk.......", ".......k........", "................", "................"],
  vidaPerdida: ["................", "................", "...kkk...kkk....", "..kgggk.kgggk...", ".kgGGggkggGGgk..", ".kgGGGggGGGGgk..", ".kgGGGGkGGGGgk..", ".kgGGGkGGGGGgk..", "..kgGGGkGGGgk...", "...kgGkGGGgk....", "....kgGkGgk.....", ".....kgGgk......", "......kgk.......", ".......k........", "................", "................"],
  pergaminho: ["................", ".kkkkkkkkkkkkk..", "kcccccccccccCCk.", "kCdkkkkkkkkkdCk.", ".kkcccccccccckk.", "..kcddddcddcck..", "..kcccccccccck..", "..kcdddcddddck..", "..kcccccccccck..", "..kcddcdddcvvk..", "..kccccccccvvk..", ".kkcccccccccckk.", "kcCkkkkkkkkkcCk.", "kCCCCCCCCCCCCdk.", ".kkkkkkkkkkkkk..", "................"],
  pergaminhoVazio: ["................", ".kkkkkkkkkkkkk..", "kGGGGGGGGGGGGGk.", "kGGkkkkkkkkkGGk.", ".kkG........Gkk.", "..kG........Gk..", "..kG........Gk..", "..kG........Gk..", "..kG........Gk..", "..kG........Gk..", "..kG........Gk..", ".kkG........Gkk.", "kGGkkkkkkkkkGGk.", "kGGGGGGGGGGGGGk.", ".kkkkkkkkkkkkk..", "................"],
  martelo: ["................", "...kkkkkkkkkk...", "..kaaaaaaaaAAk..", "..kawwaaaaaAsk..", "..kaaaaaaaaAsk..", "..kaaoooooaAsk..", "..kAAOOOOOAssk..", "..kssssssssssk..", "...kkkkmMkkkk...", "......kmMk......", "......kmMk......", "......kmMk......", "......kmMk......", "......kmMk......", "......kOOk......", ".......kk......."],
  lanca: ["............kkk.", "...........kwak.", "..........kwaAk.", ".........kwaaAk.", ".........kaaAk..", "........kkkAk...", ".......kbkkk....", "......kbBk......", ".....kmkk.......", "....kmMk........", "...kmMk.........", "..kmMk..........", ".kmMk...........", "kmMk............", "kMk.............", ".k.............."],
  adaga: ["............kk..", "...........kwk..", "..........kwak..", ".........kwaAk..", "........kwaAk...", ".......kwaAk....", "......kwaAk.....", ".kk..kwaAk......", "kyYkkwaAk.......", ".kyYkaAk........", "..kyYkk.........", "..kekyYk........", ".keEkkyYk.......", "keEk..kkk.......", "kEk.............", ".k.............."],
  arco: ["....kkkkk.......", "...kmmmmMkk.....", "....kkkkmmMk....", "....ka..kkmMk...", "....k.a...kmMk..", "kk..k..a..kkmMk.", "kykkkkkkakkkkmk.", "kooooooooooooowk", "kykkkkkkakkkkmk.", "kk..k..a..kkmMk.", "....k.a...kmMk..", "....ka..kkmMk...", "....kkkkmmMk....", "...kmmmmMkk.....", "....kkkkk.......", "................"],
  cavaleiro: ["................", ".....kkkkk......", "....krrrrrk.....", "...krrkkkrRk....", "...kkkaaakkk....", "...kaaaaaaAk....", "..kawaaaaaaAk...", "..kaaaaaaaaAk...", "..kakkkkkkkkk...", "..kakwwkwwkAk...", "..kakkkkkkkAk...", "..kaaakakakAk...", "...kaaakakAk....", "....kAAAAAk.....", ".....kkkkk......", "................"],
  chefe: ["................", ".kk.........kk..", "kvvk.......kvvk.", "kvpvkkkkkkkvpvk.", ".kvvvvvvvvvvvk..", "..kvvvvvvvvvk...", ".kvvvvvvvvvvvk..", ".kvkkvvvvvkkvk..", ".kvkykvvvkykvk..", ".kvkkkvvvkkkvk..", ".kvvvvvvvvvvvk..", "..kvkwkwkwkvk...", "...kvwvwvwvk....", "....kvvvvvk.....", ".....kkkkk......", "................"],
  vencido: ["................", ".............kk.", "............keek", "...........keeEk", "..........keeEk.", "..kk.....keeEk..", ".keek...keeEk...", ".keeek.keeEk....", "..keeekeeEk.....", "...keeeeEk......", "....keeEk.......", ".....kEk........", "......k.........", "................", "................", "................"],
  fogo: ["................", ".......k........", "......kok.......", "......kook......", ".....koork......", "....kkorrkk.....", "...krkrrrkrk....", "...krrrrrrrk....", "..krrorrrorrk...", "..krooroorork...", "..kroyoooyork...", "..kroyyyyyork...", "..kRroywyyork...", "...kRrowyork....", "....kkrrrkk.....", "......kkk......."],
  gelo: [".......kk.......", "......kwbk......", "..kk..kwbk..kk..", "..kwk.kwbk.kbk..", "...kwkkwbkkbk...", "....kwbwbbbk....", ".kkkkkbwbbkkkkk.", "kwwwwwwwwwwwwwbk", "kbbbbbbwbbbbbbBk", ".kkkkkbwbBkkkkk.", "....kwbwbBbk....", "...kwkkwbkkbk...", "..kwk.kwbk.kbk..", "..kk..kwbk..kk..", "......kbBk......", ".......kk......."],
  raio: ["........kkkkkk..", ".......kyyyyyk..", "......kywyyYk...", ".....kywyyYk....", "....kywyyYk.....", "...kywyyYkkkk...", "...kyyyyyyyyk...", "...kkkkkyyYk....", "......kyyYk.....", ".....kyyYk......", ".....kyYk.......", "....kyYk........", "....kYk.........", "...kkk..........", "...k............", "................"],
  escudo: ["................", "..kkkkkkkkkkkk..", "..kooooooooook..", "..kobbbbBBBBok..", "..kobwbbBBBBok..", "..kobbbbBBBBok..", "..kobbbbBBBBok..", "..koooooooooOk..", "..koBBBBbbbbOk..", "..koBBBBbbbbOk..", "...koBBBbbbOk...", "...koOBBbbOOk...", "....koOBbOOk....", ".....kooOOk.....", "......kkkk......", "................"],
};
for (const [n, linhas] of Object.entries(ICONES)) if (linhas.length !== LADO || linhas.some((l) => l.length !== LADO)) throw new Error(`o ícone ${n} não tem ${LADO}x${LADO}`);

const nomes = Object.keys(ICONES), folha = new Tela(LADO * nomes.length, LADO);
nomes.forEach((n, i) => desenho(folha, ICONES[n], COR, i * LADO, 0));
folha.salvar(join(PASTA, "icones.png"));

// o papel do mapa de cada mundo, manchado e com a beira gasta: um pergaminho, uma carta do céu e um sonho
const papel = (cores) => new Tela(W, H).cada((x, y) => {
  const beira = Math.min(x + 5 * noise(y / 11, 1), W - 1 - x + 5 * noise(y / 13, 2), y + 5 * noise(x / 12, 3), H - 1 - y + 5 * noise(x / 10, 4));
  const k = 0.84 - 0.62 * smooth(26, 0, beira) - 0.16 * smooth(90, 20, beira) + 0.13 * fbm(x / 52, y / 46, 5) + 0.05 * noise2(x / 2.2, y / 2.2, 6) - (rand(x, y, 7) < 0.012 ? 0.09 : 0);
  return tom(cores, degrau(clamp(k, 0, 0.999), 16, x, y));
});
papel(rampa("#5a3b22", "#7a5530", "#9c7443", "#b98f58", "#cda76e", "#dab985", "#e4c897", "#ecd4a8")).salvar(join(PASTA, "papel-1.png"));

const ceu = papel(rampa("#0b0a1c", "#11112a", "#171938", "#1d2247", "#232b56", "#293462", "#2f3c6d", "#354577"));
// o jogo escreve ao lado de cada fase, sempre nas mesmas alturas: ali o céu fica quase limpo
const escrito = (y) => [20, 140, 260].some((alto) => y > alto && y < alto + 58);
const risca = (x, y, a) => ceu.tinge(x, y, hex("#8fb4e8"), escrito(y) ? a * 0.3 : a);
for (const [cx, cy, r] of [[70, 92, 58], [70, 92, 40], [412, 262, 74], [412, 262, 52], [396, 60, 34], [84, 300, 46]])
  for (let a = 0; a < 720; a++) if (a % 12 < 8) risca(cx + r * Math.cos((a * Math.PI) / 360), cy + r * Math.sin((a * Math.PI) / 360), 0.22);
for (const pontos of [[[24, 116], [48, 92], [78, 108], [106, 86], [134, 124]], [[342, 226], [374, 208], [402, 246], [436, 216], [460, 250]], [[346, 88], [380, 122], [428, 90], [456, 128]], [[26, 212], [60, 246], [100, 210], [138, 240]]]) {
  pontos.slice(1).forEach(([x, y], i) => cabo(ceu, ...pontos[i], x, y, () => hex("#46598f")));
  for (const [x, y] of pontos) for (const [u, v, c] of [[0, 0, "#ffffff"], [1, 0, "#a9c8f5"], [-1, 0, "#a9c8f5"], [0, 1, "#a9c8f5"], [0, -1, "#a9c8f5"]]) ceu.px(x + u, y + v, hex(c));
}
for (let i = 0; i < 260; i++) risca(rand(i, 1, 9) * W, rand(i, 2, 9) * H, 0.25 + 0.5 * rand(i, 3, 9));
ceu.salvar(join(PASTA, "papel-2.png"));

const sonho = papel(rampa("#14081a", "#1e0d28", "#2a1436", "#361c44", "#422450", "#4c2c5a", "#563464", "#603c6e"));
// pinceladas que giram em volta de cada redemoinho, como o céu das últimas fases
for (const [cx, cy, r, s] of [[66, 100, 62, 1], [418, 106, 70, -1], [60, 318, 46, -1], [420, 322, 56, 1]])
  for (let i = 0; i < r * 5; i++) {
    const d = r * Math.sqrt(rand(i, cx, 11)), a0 = TAU * rand(i, cy, 12), c = 0.9 * (0.3 + 0.7 * rand(i, r, 13)) * (1 - d / (r * 1.5)), cor = hex(["#c86fa8", "#8f6fd0", "#e8a878", "#6f8fd8"][i % 4]);
    for (let k = 0; k < 9; k++) { const a = a0 + s * (c * k) / 9, q = d * (1 - k * 0.012), x = cx + q * Math.cos(a), y = cy + q * 0.86 * Math.sin(a); sonho.tinge(x, y, cor, (escrito(y) ? 0.1 : 0.24) * (1 - k / 12)); }
  }
for (let i = 0; i < 90; i++) sonho.tinge(rand(i, 1, 14) * W, rand(i, 2, 14) * H, hex("#ffe6b8"), 0.2 + 0.4 * rand(i, 3, 14));
sonho.salvar(join(PASTA, "papel-3.png"));

// o portal aberto: uma espiral de luz em oito quadros
const LUZ = rampa("#1c0f45", "#371c7c", "#5a2fb8", "#8649e6", "#b678ff", "#e0b4ff", "#ffffff");
folhaDeQuadros(8, 8, [0, 0, 44, 60], (i) => new Tela(44, 60).cada((x, y) => {
  const u = (x - 21.5) / 20, v = (y - 29.5) / 28, r = Math.hypot(u, v), a = Math.atan2(v, u);
  if (r > 1 + 0.03 * Math.sin(a * 5 + (TAU * i) / 8)) return 0;
  const braco = 0.5 + 0.5 * Math.sin(a * 2 + 7.5 * Math.sqrt(r) - (TAU * i) / 8);
  return tom(LUZ, clamp(degrau(0.2 + 0.5 * braco * (1 - 0.35 * r) + 0.5 * smooth(0.4, 0, r) + 0.42 * smooth(0.86, 1, r), 12, x, y), 0, 0.999));
})).salvar(join(PASTA, "portal.png"));

if (process.argv[2]) {
  const k = 5, t = new Tela(folha.w * k, LADO * k).cada((x, y) => folha.ler(x / k, y / k) || hex("#6a6584"));
  t.salvar(process.argv[2]);
}
