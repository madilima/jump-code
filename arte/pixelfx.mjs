// Passa os efeitos do pixelfx para folhas de quadros do jogo, com transparência.

import { Tela, clamp, rgba } from "./pincel.mjs";
import { createFrame, createFx } from "./pixelfx/src/core/index.js";

/**
 * Um efeito do pixelfx parado no instante t, em segundos. camada: "front" tira o que ele desenha atrás do corpo, como a
 * sombra no chão. O brilho vira uma cor meio transparente, mais fraca ou mais forte conforme "brilho".
 */
export function instante(efeito, t, { opcoes = {}, camada, brilho = 0.7 } = {}) {
  const [w, h] = efeito.meta.size, [x, y] = efeito.meta.origin, fx = createFx(efeito, { x, y, ...opcoes }), quadro = createFrame(w, h);
  for (let s = 0; s < t - 1e-6; s += 1 / 60) fx.update(Math.min(1 / 60, t - s));
  fx.draw(quadro, camada);
  return new Tela(w, h).cada((u, v) => {
    const c = quadro.color[v * w + u], l = quadro.light[v * w + u], luz = [l & 255, (l >>> 8) & 255, (l >>> 16) & 255], mais = Math.max(...luz);
    if (c >>> 24) return rgba([0, 8, 16].reduce((n, k, i) => (n | (Math.min(255, ((c >>> k) & 255) + luz[i]) << k)) >>> 0, 0), (c >>> 24) / 255);
    // poucos tons bastam para o brilho, e a imagem fica bem menor. O mais fraco não entra: a borda do quadro o cortaria
    // reto, e num céu claro ele viraria um quadrado em volta do bicho
    const a = Math.round((mais / 255) * brilho * 16) / 16;
    return a > 1 / 16 ? rgba(luz.reduce((n, k, i) => (n | (Math.min(255, Math.round((k * 8) / mais) * 32) << (8 * i))) >>> 0, 0), clamp(a)) : 0;
  });
}

/** O menor retângulo com tudo o que aparece nas telas, como [x0, y0, largura, altura]. */
export function contido(telas, minimo = 16) {
  let [x0, y0, x1, y1] = [1e9, 1e9, -1, -1];
  for (const t of telas) for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (t.ler(x, y) >>> 24 >= minimo) (x0 = Math.min(x0, x)), (y0 = Math.min(y0, y)), (x1 = Math.max(x1, x)), (y1 = Math.max(y1, y));
  return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
}

/** Uma fileira de quadros por lista de telas, todas com o mesmo recorte. */
export function fileiras(listas, [x0, y0, w, h]) {
  const folha = new Tela(w * listas[0].length, h * listas.length);
  listas.forEach((telas, f) => telas.forEach((t, i) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) folha.px(i * w + x, f * h + y, t.ler(x0 + x, y0 + y)); }));
  return folha;
}

/** A prévia ampliada de várias folhas, uma embaixo da outra, sobre um fundo escuro. */
export function previa(folhas, arquivo, fundo, k = 2) {
  const p = new Tela(Math.max(...folhas.map((f) => f.w)) * k, folhas.reduce((n, f) => n + f.h * k + 6, 0)).cada(() => fundo); let topo = 0;
  for (const f of folhas) { for (let y = 0; y < f.h * k; y++) for (let x = 0; x < f.w * k; x++) { const c = f.ler(Math.floor(x / k), Math.floor(y / k)); if (c) p.tinge(x, topo + y, (c | 0xff000000) >>> 0, (c >>> 24) / 255); } topo += f.h * k + 6; }
  p.salvar(arquivo);
}
