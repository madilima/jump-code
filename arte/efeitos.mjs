// Os efeitos do combate, tirados do pixelfx: o corte da espada, os quatro poderes, o que acontece quando acertam e os tiros dos inimigos.
//   node arte/efeitos.mjs            grava um PNG para cada um e as medidas deles em src/main/resources/efeitos
//   node arte/efeitos.mjs previa.png grava também uma prévia
//
// Cada linha diz que efeito é, em que instantes ele é fotografado e o recorte, a partir da origem do próprio efeito. Com
// "cores", a folha tem uma fileira para cada paleta: as dos mundos 3, 4 e 5, que é onde os inimigos atiram.

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { hex } from "./pincel.mjs";
import { fileiras, instante, previa } from "./pixelfx.mjs";

const PASTA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/efeitos");
/** n quadros entre dois instantes. Num efeito que se repete, o último não é igual ao primeiro. */
const entre = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / n);

const EFEITOS = {
  corte: { fonte: "melee/sword-slash", em: entre(0.02, 0.36, 9), opcoes: { radius: 30 }, recorte: [-26, -74, 86, 80] },
  faisca: { fonte: "impacts/hit-spark", em: entre(0.01, 0.42, 9), recorte: [-26, -40, 76, 44] },
  fumaca: { fonte: "spawn/poof", em: entre(0.02, 1, 13), recorte: [-34, -52, 68, 58] },
  fogo: { fonte: "fire/fireball", em: entre(0, 1.2, 14), opcoes: { radius: 4 }, recorte: [-58, -22, 78, 44] },
  explosao: { fonte: "explosions/small-explosion", em: entre(0.02, 0.75, 11), opcoes: { size: 0.34 }, recorte: [-34, -44, 68, 56] },
  gelo: { fonte: "ice/ice-lance", em: entre(0, 0.8, 10), opcoes: { length: 24 }, recorte: [-62, -14, 78, 28] },
  bloco: { fonte: "ice/freeze", em: entre(1.4, 2.4, 6), recorte: [-26, -54, 52, 58] },
  estilhaco: { fonte: "ice/ice-shatter", em: entre(0.72, 1.5, 11), recorte: [-46, -70, 118, 78] },
  raio: { fonte: "lightning/lightning-strike", em: entre(0.95, 1.62, 11), recorte: [-44, -228, 88, 240] },
  orbe: { fonte: "projectiles/plasma-shot", em: entre(0, 0.8, 10), opcoes: { size: 4 }, recorte: [-34, -19, 54, 38], cores: [
    ["#1a0816", "#43113a", "#7c1c66", "#c4309a", "#f45cc4", "#ff9ce0", "#ffe0f6", "#ffffff"],
    ["#04142c", "#0a3464", "#1464ac", "#2c9ce8", "#74ccff", "#b8ecff", "#ecfaff", "#ffffff"],
    ["#2c0410", "#700c24", "#c01838", "#ff3454", "#ff7c80", "#ffb8a8", "#ffece0", "#ffffff"],
  ] },
  escudo: { fonte: "holy/divine-shield", em: entre(0, 2.4, 20), opcoes: { radius: 25 }, recorte: [-31, -56, 62, 66], brilho: 0.8 },
};

const folhas = await Promise.all(Object.entries(EFEITOS).map(async ([nome, { fonte, em, opcoes, recorte: [x, y, w, h], brilho = 0.6, cores }]) => {
  const efeito = await import(`./pixelfx/src/fx/${fonte}.js`), [ox, oy] = efeito.meta.origin, n = em.length;
  const folha = fileiras((cores ?? [efeito.meta.options.palette]).map((palette) => em.map((t) => instante(efeito, t, { opcoes: { ...opcoes, ...(cores && { palette }) }, brilho }))), [ox + x, oy + y, w, h]);
  folha.salvar(join(PASTA, `${nome}.png`));
  // meio e base: onde fica a origem do efeito, a partir da esquerda e de baixo do quadro
  return { nome, folha, medidas: { quadros: n, porSegundo: +((n - 1) / (em[n - 1] - em[0])).toFixed(2), largura: w, altura: h, meio: -x, base: y + h } };
}));
writeFileSync(join(PASTA, "efeitos.json"), "{\n" + folhas.map((f) => `  "${f.nome}": ${JSON.stringify(f.medidas)}`).join(",\n") + "\n}\n");
if (process.argv[2]) previa(folhas.map((f) => f.folha), process.argv[2], hex("#3a4a5c"), 1);
