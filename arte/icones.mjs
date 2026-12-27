// Desenha os ícones da interface e do mapa, de 16x16, lado a lado na ordem de Icone.java.
//   node arte/icones.mjs            grava icones.png, papel-1.png a papel-6.png e portal.png em src/main/resources/interface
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
  lampada: ["................", "......kkkk......", ".....kssssk.....", "....kssAAssk....", "...kkkkkkkkkk...", "...kYyywwyyYk...", "...kyywwwwyyk...", "...kyywoowyyk...", "...kyywoowyyk...", "...kYywrrwyYk...", "...kOYywwyYOk...", "...kkkkkkkkkk...", "....kssssssk....", "......kAsk......", ".....kAsssk.....", "....kkkkkkkk...."],
  lampadaApagada: ["................", "......kkkk......", ".....kssssk.....", "....kssAAssk....", "...kkkkkkkkkk...", "...kGGGggGGGk...", "...kGGggggGGk...", "...kGGgkkgGGk...", "...kGGgkkgGGk...", "...kGGgkkgGGk...", "...kGGGggGGGk...", "...kkkkkkkkkk...", "....kssssssk....", "......kAsk......", ".....kAsssk.....", "....kkkkkkkk...."],
};
for (const [n, linhas] of Object.entries(ICONES)) if (linhas.length !== LADO || linhas.some((l) => l.length !== LADO)) throw new Error(`o ícone ${n} não tem ${LADO}x${LADO}`);

const nomes = Object.keys(ICONES), folha = new Tela(LADO * nomes.length, LADO);
nomes.forEach((n, i) => desenho(folha, ICONES[n], COR, i * LADO, 0));
folha.salvar(join(PASTA, "icones.png"));

// o papel do mapa de cada mundo, manchado e com a beira gasta: um pergaminho, uma carta do céu, um sonho, uma folha de gelo, uma placa de circuito e um caderno
const papel = (cores) => new Tela(W, H).cada((x, y) => {
  const beira = Math.min(x + 5 * noise(y / 11, 1), W - 1 - x + 5 * noise(y / 13, 2), y + 5 * noise(x / 12, 3), H - 1 - y + 5 * noise(x / 10, 4));
  const k = 0.84 - 0.62 * smooth(26, 0, beira) - 0.16 * smooth(90, 20, beira) + 0.13 * fbm(x / 52, y / 46, 5) + 0.05 * noise2(x / 2.2, y / 2.2, 6) - (rand(x, y, 7) < 0.012 ? 0.09 : 0);
  return tom(cores, degrau(clamp(k, 0, 0.999), 16, x, y));
});
papel(rampa("#5a3b22", "#7a5530", "#9c7443", "#b98f58", "#cda76e", "#dab985", "#e4c897", "#ecd4a8")).salvar(join(PASTA, "papel-1.png"));

const ceu = papel(rampa("#0b0a1c", "#11112a", "#171938", "#1d2247", "#232b56", "#293462", "#2f3c6d", "#354577"));
// o jogo escreve ao lado de cada fase, sempre nas mesmas alturas: ali o papel fica quase limpo
const escrito = (y) => (y > 78 && y < 176) || y > 318;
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

const geada = papel(rampa("#3a6496", "#5a88b6", "#7ca8d0", "#98c0e2", "#b0d4ee", "#c4e2f4", "#d6eef9", "#e8f7fd"));
// cristais de gelo de seis pontas, cada um com os seus galhos
for (const [cx, cy, r, s] of [[72, 40, 34, 1], [418, 78, 60, 2], [52, 248, 58, 3], [128, 210, 24, 4], [436, 232, 40, 5], [366, 292, 50, 6], [352, 168, 22, 7], [110, 300, 28, 8], [458, 338, 26, 9]])
  for (let p = 0; p < 6; p++) {
    const a = (p * TAU) / 6 + 0.3 * rand(s, 21), linha = (x, y, w, c, f) => { for (let k = 0; k < c; k += 0.6) for (const [u, v] of [[0, 0], [1, 0]]) geada.tinge(x + k * Math.cos(w) + u, y + k * Math.sin(w) + v, hex(v || u ? "#ffffff" : "#4e86bc"), (escrito(y + k * Math.sin(w)) ? 0.14 : 0.42) * f); };
    linha(cx, cy, a, r, 1);
    for (let g = 1; g < 5; g++) for (const l of [-1, 1]) linha(cx + r * 0.2 * g * Math.cos(a), cy + r * 0.2 * g * Math.sin(a), a + l * 1.05, r * (0.12 + 0.26 * rand(g, s, 22)) * (1.2 - 0.16 * g), 0.8);
  }
for (let i = 0; i < 240; i++) geada.tinge(rand(i, 1, 23) * W, rand(i, 2, 23) * H, hex("#ffffff"), 0.4 + 0.5 * rand(i, 3, 23));
geada.salvar(join(PASTA, "papel-4.png"));

const placa = papel(rampa("#04060f", "#070d1a", "#0a1424", "#0c1b2e", "#0f2338", "#122b42", "#15334c", "#193c57"));
// trilhas que andam reto, viram na diagonal e acabam num furo de solda
for (let i = 0; i < 46; i++) {
  const s = i % 2 ? 1 : -1, cor = hex(["#38c8c0", "#38c8c0", "#d458b0", "#e8a84c"][i % 4]), x0 = s < 0 ? 4 + 140 * rand(i, 31) : W - 4 - 140 * rand(i, 31), y0 = 6 + 7.6 * i;
  let [x, y, dx, dy] = [x0, y0, -s, 0];
  const furo = (cx, cy) => { for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const d = Math.hypot(u, v); if (d < 3.4 && d > 1.4) placa.tinge(cx + u, cy + v, cor, escrito(cy) ? 0.12 : 0.6); } };
  furo(x, y);
  for (let t = 0; t < 4; t++) {
    const c = Math.round(8 + 26 * rand(i, t, 32));
    for (let k = 0; k < c; k++) { x += dx; y += dy; if (k > 2 || t) placa.tinge(x, y, cor, escrito(y) ? 0.1 : 0.44); }
    [dx, dy] = dy ? [rand(i, t, 33) < 0.5 ? -s : s, 0] : [dx, rand(i, t, 34) < 0.5 ? 1 : -1];
  }
  furo(x, y);
}
for (let i = 0; i < 70; i++) placa.tinge(rand(i, 1, 35) * W, rand(i, 2, 35) * H, hex("#a8fff4"), 0.2 + 0.4 * rand(i, 3, 35));
placa.salvar(join(PASTA, "papel-5.png"));

// a folha do caderno de 1947: pautada, com a margem vermelha do verso, uma marca de copo e as fitas que a prendiam
const caderno = papel(rampa("#8c744e", "#a89064", "#c2aa7a", "#d6c090", "#e4d2a6", "#eee0ba", "#f4eaca", "#f8f1d8"));
for (let y = 20; y < H - 10; y += 14) for (let x = 14; x < W - 14; x++) caderno.tinge(x, y + Math.round(0.6 * noise(x / 60, y)), hex("#6c86b4"), escrito(y) ? 0.12 : 0.3);
for (let y = 10; y < H - 10; y++) for (const x of [434, 436]) caderno.tinge(x, y, hex("#c04848"), 0.4);
for (let y = 200; y < 316; y++) for (let x = 340; x < 456; x++) { const d = Math.abs(Math.hypot(x - 398, y - 258) - 48 - 1.4 * noise(Math.atan2(y - 258, x - 398) * 3, 41)); if (d < 3) caderno.tinge(x, y, hex("#8a5a34"), 0.34 * (1 - d / 3) * (0.6 + 0.4 * noise2(x / 9, y / 9, 42))); }
for (const [cx, cy, a] of [[26, 26, -0.7], [W - 26, 24, 0.7], [W - 24, H - 26, -0.7]]) for (let v = -9; v <= 9; v++) for (let u = -26; u <= 26; u++) caderno.tinge(cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a), hex("#d8bc6c"), Math.abs(u) === 26 || Math.abs(v) === 9 ? 0.2 : 0.42);
caderno.salvar(join(PASTA, "papel-6.png"));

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
