// Os inimigos da torre, desenhados pelas criaturas do pixelfx. Cada um tem uma folha com uma fileira de cor para cada mundo.
//   node arte/inimigos.mjs            grava as folhas e inimigos.json em src/main/resources/inimigos
//   node arte/inimigos.mjs previa.png grava também uma prévia ampliada
//
// O jeito de se mexer, a vida e a letra de cada um no mapa ficam em Especie.java. Aqui se decide a cara, e do desenho sai
// onde cada quadro tem corpo: é isso que encosta no cavaleiro.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TAU, Tela, hex } from "./pincel.mjs";
import { contido, fileiras, instante, previa } from "./pixelfx.mjs";

const PASTA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/inimigos"), POR_SEGUNDO = 12;

/**
 * cores: as opções de cada mundo, por cima das que a criatura já tem. corpo: quanto da silhueta conta de verdade, como
 * [esquerda, cima, direita, baixo] em frações; chamas, rabos e tentáculos ficam de fora. chao: se anda no chão. passeio:
 * por onde o efeito anda dentro do próprio quadro, numa volta de 0 a TAU. É descontado, porque quem o move é o jogo, e a
 * luz que ele joga no chão fica de fora.
 */
const ESPECIES = {
  gosma: { fonte: "slime", chao: true, corpo: [0.1, 0.12, 0.9, 1], opcoes: { hop: 15 }, cores: [
    {},
    { palette: ["#1a0806", "#3f120a", "#7a2410", "#c2481a", "#f08a2c", "#ffd25e", "#fff6d0"] },
    { palette: ["#120618", "#2c0f3e", "#55206e", "#9038aa", "#d060d0", "#ffa0e8", "#ffe4ff"] },
    { palette: ["#06182c", "#0e3a5c", "#1c6a98", "#3c9ccc", "#7ccce8", "#c0ecf8", "#ffffff"] },
    { palette: ["#1a0420", "#480a50", "#8c148c", "#d824b8", "#ff5cd0", "#ffa8ec", "#fff0ff"] },
  ] },
  ra: { fonte: "frog", chao: true, corpo: [0.1, 0.1, 0.9, 1], cores: [
    {},
    { palette: ["#180a06", "#3c1a0c", "#6a3014", "#a04c1c", "#d0762c", "#f4b454", "#ffe8a8"] },
    { palette: ["#060a20", "#0e1a4a", "#163080", "#2456c4", "#3a8cf0", "#7cd0ff", "#e0f8ff"], belly: ["#4a1c5e", "#a04cb0", "#f0b0f0"] },
    { palette: ["#0a1820", "#1c3c4c", "#3c6c7c", "#6ca0a8", "#a4d0d0", "#d8f0ec", "#ffffff"], belly: ["#4c6c94", "#a8c8e4", "#f0f8ff"] },
    { palette: ["#041c14", "#083c2c", "#0c7850", "#14c078", "#50f0a0", "#a8ffd0", "#f0fff8"], belly: ["#04304a", "#0c80b0", "#7ce8ff"] },
  ] },
  cobra: { fonte: "snake", chao: true, corpo: [0.06, 0.1, 0.98, 1], cores: [
    {},
    { palette: ["#04181a", "#0a3c40", "#10686a", "#1c9c94", "#48d0b8", "#a0f4d8", "#e8fff4"] },
    { palette: ["#0e0618", "#281044", "#481e74", "#7434ac", "#a45cdc", "#d49cf8", "#f8e4ff"] },
    { palette: ["#0c1430", "#1c2c5c", "#34509c", "#5c80cc", "#94b4ec", "#cce0fc", "#ffffff"] },
    { palette: ["#1c0a04", "#4c1c08", "#9c3c0c", "#f0701c", "#ffa848", "#ffdc94", "#fff8e8"] },
  ] },
  morcego: { fonte: "bat", corpo: [0.22, 0.2, 0.78, 0.9], cores: [
    {},
    { palette: ["#041420", "#0a3048", "#105878", "#1c8cac", "#4cc4dc", "#a0ecf4", "#e8ffff"], eyes: ["#7a1010", "#ff4a3c", "#ffa88a", "#fff0e0"] },
    { palette: ["#060a1c", "#0f1c44", "#1c3878", "#3462b0", "#5c96dc", "#9cccf8", "#e8f8ff"], eyes: ["#7a1060", "#ff50c8", "#ffa8e8", "#fff0fc"] },
    { palette: ["#10182c", "#24344c", "#445c78", "#7490a8", "#a8c0d0", "#dcecf4", "#ffffff"], eyes: ["#0c3c6c", "#38b0ff", "#a8e4ff", "#f0fcff"] },
    { palette: ["#0c0420", "#240c4c", "#481c8c", "#7c38d8", "#b070ff", "#dcb8ff", "#fbf0ff"], eyes: ["#044c3c", "#20ffb0", "#b0ffe0", "#f0fff8"] },
  ] },
  fantasma: { fonte: "ghost", corpo: [0.14, 0.08, 0.86, 0.86], cores: [
    {},
    { palette: ["#1c0c14", "#48182c", "#84304a", "#c05c70", "#e89c9c", "#fcd8cc", "#ffffff"] },
    { palette: ["#041a14", "#0a3a2c", "#146a50", "#2ca47c", "#6cd8a8", "#bcf8d8", "#ffffff"] },
    { palette: ["#0c1c34", "#1c3c64", "#3c6ca0", "#74a4d0", "#b0d4f0", "#e4f4ff", "#ffffff"] },
    { palette: ["#20040c", "#580c24", "#a81848", "#f43878", "#ff84a8", "#ffc8d8", "#ffffff"] },
  ] },
  olho: { fonte: "eyeball", corpo: [0.1, 0.04, 0.9, 0.62], opcoes: { hover: 48 }, cores: [
    {},
    { iris: ["#3a1404", "#8a3408", "#d86414", "#ffa83c", "#fff0a0"], palette: ["#241018", "#5e2c34", "#a86c60", "#dcb49c", "#f8ecd4", "#ffffff"] },
    { iris: ["#2a0838", "#641c84", "#a83cc8", "#e884f4", "#ffe0ff"], flesh: ["#0c1024", "#1c2c58", "#30508c", "#5484c0", "#8cbce8"], palette: ["#1a1834", "#4c4878", "#9c94bc", "#d4cce4", "#f0ecfa", "#ffffff"] },
    { iris: ["#04203c", "#0c5c94", "#24a8e0", "#88e0ff", "#f0ffff"], flesh: ["#141c34", "#2c3c64", "#4c6c9c", "#80a4cc", "#bcd8f0"], palette: ["#1c2438", "#506084", "#90a4c4", "#ccdcec", "#f0f8ff", "#ffffff"] },
    { iris: ["#3c0418", "#a00c3c", "#ff2c68", "#ff90a8", "#ffe8e8"], flesh: ["#0c0c1c", "#1c2038", "#34405c", "#5c7090", "#94acc4"], palette: ["#101018", "#303848", "#5c6c84", "#98acc0", "#d4e4ec", "#ffffff"] },
  ] },
  caveira: { fonte: "flying-skull", corpo: [0.14, 0.52, 0.86, 1], opcoes: { floor: false }, cores: [
    {},
    { palette: ["#0c2a1c", "#125a34", "#1c9048", "#3cc860", "#84ec70", "#c4fc84", "#e8ffa8", "#f8ffd8", "#ffffff"] },
    { palette: ["#1c0c4a", "#38189c", "#5c34dc", "#8c5cf8", "#b88cff", "#d8b8ff", "#ecd8ff", "#f8f0ff", "#ffffff"] },
    { palette: ["#041c3c", "#0c4484", "#1878c8", "#3cacf0", "#7cd4ff", "#b4ecff", "#dcf8ff", "#f4fdff", "#ffffff"] },
    { palette: ["#2c0430", "#6c0c74", "#b41cac", "#f044d4", "#ff84e8", "#ffb4f4", "#ffd8fa", "#fff0fe", "#ffffff"] },
  ] },
  aguaviva: { fonte: "jellyfish", corpo: [0.1, 0.02, 0.9, 0.5], cores: [
    { palette: ["#061c30", "#0c3a5c", "#14689c", "#24a0d4", "#5cd0f0", "#a0f0fc", "#dcfcff", "#ffffff"], glow: ["#0c3a30", "#1c9c78", "#5ce8b4", "#ccffe8"] },
    {},
    { palette: ["#30081c", "#641440", "#a8286c", "#e4509c", "#fc8cc0", "#ffc4dc", "#ffe8f0", "#ffffff"], glow: ["#4a3408", "#b8841c", "#fcd05c", "#fff4c0"] },
    { palette: ["#0c1434", "#1c2c68", "#3450a8", "#5c84dc", "#94b8f8", "#c8e0ff", "#ecf8ff", "#ffffff"], glow: ["#0c3a50", "#1c8cb0", "#5ce0f8", "#ccf8ff"] },
    { palette: ["#042018", "#0c4830", "#14805c", "#24c890", "#5cf8c0", "#a8ffe0", "#dcfff4", "#ffffff"], glow: ["#4a0840", "#c01c98", "#ff5cd8", "#ffc8f4"] },
  ] },
  boitata: { fonte: "wisp", corpo: [0.2, 0.36, 0.8, 1], cores: [
    {},
    { palette: ["#1c0e34", "#38206c", "#6440b4", "#946ce8", "#c0a0ff", "#e4d0ff", "#ffffff"] },
    { palette: ["#340c20", "#6c1840", "#bc306c", "#f45c98", "#ff9cbc", "#ffd4dc", "#ffffff"] },
    { palette: ["#0c2040", "#1c4c88", "#3c88d0", "#74c0f8", "#b0e4ff", "#e0f8ff", "#ffffff"] },
    { palette: ["#1c2c04", "#40600c", "#7cac10", "#b8f020", "#dcff70", "#f4ffc0", "#ffffff"] },
  ] },
  passaro: { fonte: "bird", corpo: [0.2, 0.2, 0.86, 0.86], cores: [
    {},
    { palette: ["#1c0e08", "#3c2010", "#6c3c1c", "#a4642c", "#d49848", "#f4cc88", "#fff4dc"], breast: ["#5c1c0c", "#b04018", "#ec8038", "#ffc080"] },
    { palette: ["#200410", "#540c24", "#9c1c3c", "#dc3c50", "#ff8078", "#ffc4b0", "#fff0e8"], breast: ["#38102c", "#80306c", "#d060a8", "#ffb0dc"] },
    { palette: ["#141c2c", "#34445c", "#6c84a0", "#a4bccc", "#d8e8f0", "#f4fcff", "#ffffff"], breast: ["#1c3c64", "#3c80bc", "#84c8f0", "#d8f4ff"] },
    { palette: ["#14081c", "#341048", "#6c1c80", "#b830b8", "#f85ce0", "#ffb0f0", "#fff0ff"], breast: ["#043c4c", "#0c8cac", "#34dcf8", "#b8f8ff"] },
  ] },
  centelha: { fonte: "../lightning/ball-lightning", quadros: 16, passeio: (a) => [38 * Math.sin(a) + 9 * Math.sin(2 * a + 1), -42 + 13 * Math.sin(2 * a + 0.4) + 6 * Math.sin(3 * a + 0.5)], cores: [
    {},
    { palette: ["#1c0c04", "#4c1c08", "#943c0c", "#dc701c", "#ffa83c", "#ffd880", "#fff4d0", "#ffffff"] },
    { palette: ["#14082c", "#301464", "#5c28b0", "#9050f0", "#bc88ff", "#dcbcff", "#f4e8ff", "#ffffff"] },
    { palette: ["#04142c", "#0c3464", "#1c68a8", "#3ca4e0", "#7cd4fc", "#bcf0ff", "#ecfcff", "#ffffff"] },
    { palette: ["#2c0428", "#640c5c", "#b01c98", "#f03ccc", "#ff80e4", "#ffb8f4", "#ffe4fc", "#ffffff"], sparks: ["#04304c", "#0c84b8", "#40e0ff", "#d0fcff"] },
  ] },
};

/** O maior pedaço ligado de um quadro, sem as gotas e faíscas soltas em volta, como [x0, y0, x1, y1]. */
function silhueta(t) {
  const visto = new Uint8Array(t.w * t.h); let maior = null, conta = 0;
  for (let i = 0; i < visto.length; i++) {
    if (visto[i] || t.d[i] >>> 24 < 200) continue;
    const fila = [i]; visto[i] = 1; let [x0, y0, x1, y1, n] = [1e9, 1e9, -1, -1, 0];
    while (fila.length) { const k = fila.pop(), x = k % t.w, y = (k / t.w) | 0; n++; (x0 = Math.min(x0, x)), (y0 = Math.min(y0, y)), (x1 = Math.max(x1, x + 1)), (y1 = Math.max(y1, y + 1)); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a = x + u, b = y + v, j = b * t.w + a; if (a >= 0 && b >= 0 && a < t.w && b < t.h && !visto[j] && t.d[j] >>> 24 >= 200) (visto[j] = 1), fila.push(j); } }
    if (n > conta) (conta = n), (maior = [x0, y0, x1, y1]);
  }
  return maior;
}

const folhas = [], dados = {};
mkdirSync(PASTA, { recursive: true });
await Promise.all(Object.entries(ESPECIES).map(async ([nome, e]) => {
  const efeito = await import(`./pixelfx/src/fx/critters/${e.fonte}.js`), { duration, origin } = efeito.meta, n = e.quadros ?? Math.round(duration * POR_SEGUNDO);
  const quando = (i) => (e.quadros ? i / POR_SEGUNDO : (i * duration) / n), centro = (t, q) => { const [x, y] = e.passeio((q / duration) * TAU).map(Math.round); return new Tela(48, 48).cada((u, v) => { const c = t.ler(origin[0] + x - 24 + u, origin[1] + y - 24 + v); return c >>> 24 < 128 && Math.hypot(u - 24, v - 24) > 15 ? 0 : c; }); };
  const mundos = e.cores.map((c) => Array.from({ length: n }, (_, i) => { const t = instante(efeito, quando(i), { opcoes: { ...e.opcoes, ...c }, camada: e.chao ? undefined : "front", brilho: 0.55 }); return e.passeio ? centro(t, quando(i)) : t; }));
  const corpos = e.passeio ? mundos[0].map(() => [17, 17, 31, 31]) : mundos[0].map(silhueta).map(([x0, y0, x1, y1]) => { const [a, b, c, d] = e.corpo, w = x1 - x0, h = y1 - y0; return [x0 + a * w, y0 + b * h, x0 + c * w, y0 + d * h]; });
  // quem voa é medido a partir do meio do corpo; quem anda, a partir de onde pisa
  const media = (f) => corpos.reduce((s, c) => s + f(c), 0) / n, meio = [Math.round(e.chao ? origin[0] : media((c) => (c[0] + c[2]) / 2)), Math.round(e.chao ? origin[1] : media((c) => (c[1] + c[3]) / 2))];
  const caixa = contido(mundos.flat(), 24), folha = fileiras(mundos, caixa), pe = Math.max(...corpos.map((c) => c[3]));
  folha.salvar(join(PASTA, `${nome}.png`)); folhas.push([nome, folha]);
  dados[nome] = {
    quadros: n, porSegundo: POR_SEGUNDO, largura: caixa[2], altura: caixa[3], meio: meio[0] - caixa[0], base: caixa[1] + caixa[3] - meio[1],
    // em que quadros os pés saem do chão: é quando quem pula avança
    noAr: e.chao ? corpos.map((c) => (c[3] < pe - 1.5 ? 1 : 0)) : undefined,
    // o corpo em cada quadro, a partir do meio e de onde pisa, com y para cima
    corpos: corpos.map((c) => [c[0] - meio[0], meio[1] - c[3], c[2] - meio[0], meio[1] - c[1]].map((v) => Math.round(v))),
  };
}));
writeFileSync(join(PASTA, "inimigos.json"), "{\n" + Object.keys(ESPECIES).map((n) => `  "${n}": ${JSON.stringify(dados[n])}`).join(",\n") + "\n}\n");
if (process.argv[2]) previa(Object.keys(ESPECIES).map((n) => folhas.find((f) => f[0] === n)[1]), process.argv[2], hex("#3a4a5c"), 1);
