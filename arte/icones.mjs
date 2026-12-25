// Desenha os ícones da interface e do mapa, de 16x16, lado a lado na ordem de Icone.java.
//   node arte/icones.mjs            grava src/main/resources/interface/icones.png e papel.png
//   node arte/icones.mjs previa.png grava também uma prévia ampliada

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { H, Tela, W, clamp, degrau, desenho, fbm, hex, noise, noise2, rampa, rand, smooth, tom } from "./pincel.mjs";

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
};

const nomes = Object.keys(ICONES), folha = new Tela(LADO * nomes.length, LADO);
nomes.forEach((n, i) => desenho(folha, ICONES[n], COR, i * LADO, 0));
folha.salvar(join(PASTA, "icones.png"));

// o papel do mapa: pergaminho manchado, com a beira escura e queimada
const PAPEL = rampa("#5a3b22", "#7a5530", "#9c7443", "#b98f58", "#cda76e", "#dab985", "#e4c897", "#ecd4a8");
const papel = new Tela(W, H).cada((x, y) => {
  const beira = Math.min(x + 5 * noise(y / 11, 1), W - 1 - x + 5 * noise(y / 13, 2), y + 5 * noise(x / 12, 3), H - 1 - y + 5 * noise(x / 10, 4));
  const k = 0.84 - 0.62 * smooth(26, 0, beira) - 0.16 * smooth(90, 20, beira) + 0.13 * fbm(x / 52, y / 46, 5) + 0.05 * noise2(x / 2.2, y / 2.2, 6) - (rand(x, y, 7) < 0.012 ? 0.09 : 0);
  return tom(PAPEL, degrau(clamp(k, 0, 0.999), 16, x, y));
});
papel.salvar(join(PASTA, "papel.png"));

if (process.argv[2]) {
  const k = 5, t = new Tela(folha.w * k, LADO * k).cada((x, y) => folha.ler(x / k, y / k) || hex("#6a6584"));
  t.salvar(process.argv[2]);
}
