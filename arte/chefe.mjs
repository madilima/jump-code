// O que todos os chefes têm em comum: o ritmo dos quadros e a gravação das folhas. O corpo deles vem de boneco.mjs.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TAU, Tela, hex } from "./pincel.mjs";

const PASTA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/chefes");
export const QUADROS = 8;

/** Vai e volta uma vez (ou mais) enquanto os quadros passam, de -1 a 1. */
export const vai = (quadro, fase = 0, voltas = 1) => Math.sin(TAU * ((quadro * voltas) / QUADROS + fase));

/**
 * Grava a folha de cada chefe: oito quadros lado a lado e uma fileira para cada golpe que ele leva antes de cair.
 * chefes é { nome: [golpes, (quadro, golpe) => Tela] }. Todos olham para a direita; o jogo espelha para a esquerda.
 * Com previa, grava também uma imagem ampliada de todos.
 */
export function salvarChefes(chefes, previa) {
  const mostra = [];
  for (const [nome, [golpes, desenha]] of Object.entries(chefes)) {
    let folha;
    for (let g = 0; g < golpes; g++)
      for (let i = 0; i < QUADROS; i++) {
        const t = desenha(i, g);
        folha ??= new Tela(t.w * QUADROS, t.h * golpes);
        folha.colar(t, i * t.w, g * t.h);
        if (i === 1) mostra.push(t);
      }
    folha.salvar(join(PASTA, `${nome}.png`));
    console.log(nome, folha.w / QUADROS, folha.h / golpes);
  }
  if (!previa) return;
  const k = 3, t = new Tela(mostra.reduce((s, q) => s + q.w * k + 12, 0), Math.max(...mostra.map((q) => q.h)) * k).cada(() => hex("#4a4766"));
  let x0 = 0;
  for (const q of mostra) {
    for (let y = 0; y < q.h * k; y++) for (let x = 0; x < q.w * k; x++) { const c = q.ler(Math.floor(x / k), Math.floor(y / k)); if (c >>> 24) t.tinge(x0 + x, y + t.h - q.h * k, (c | 0xff000000) >>> 0, (c >>> 24) / 255); }
    x0 += q.w * k + 12;
  }
  t.salvar(previa);
}
