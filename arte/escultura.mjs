// As formas com volume de que são feitos os chefes, e a gravação das folhas de quadros deles.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Tela, clamp, hex, lerp, mix, tom } from "./pincel.mjs";

const PASTA = join(dirname(fileURLToPath(import.meta.url)), "../src/main/resources/chefes");
export const QUADROS = 8;

// Uma forma diz, para cada ponto de dentro, para onde a superfície aponta; esculpe() pinta conforme a luz que bate.
export const elipse = (cx, cy, rx, ry, ang = 0) => {
  const c = Math.cos(ang), s = Math.sin(ang), m = Math.max(rx, ry) + 1;
  return { caixa: [cx - m, cy - m, cx + m, cy + m], em: (x, y) => {
    const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry, d = u * u + v * v;
    return d < 1 ? [u * c - v * s, u * s + v * c, Math.sqrt(1 - d)] : null;
  } };
};
/** Um membro que muda de grossura, passando por [x, y, raio]... */
export const membro = (...pontos) => {
  const xs = pontos.flatMap(([x, , r]) => [x - r, x + r]), ys = pontos.flatMap(([, y, r]) => [y - r, y + r]);
  return { caixa: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], em: (x, y) => {
    let perto = 1, n = null;
    for (let i = 0; i + 1 < pontos.length; i++) {
      const [x0, y0, r0] = pontos[i], [x1, y1, r1] = pontos[i + 1], dx = x1 - x0, dy = y1 - y0;
      const k = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)), r = lerp(r0, r1, k);
      const u = (x - x0 - k * dx) / r, v = (y - y0 - k * dy) / r, d = u * u + v * v;
      if (d < perto) ((perto = d), (n = [u, v, Math.sqrt(1 - d)]));
    }
    return n;
  } };
};
const LUZ = [-0.45, -0.68, 0.58];
export function esculpe(t, { caixa: [x0, y0, x1, y1], em }, r, { base = 0.14, forca = 0.72, luz = LUZ, textura = () => 0 } = {}) {
  for (let y = Math.floor(y0); y <= y1; y++)
    for (let x = Math.floor(x0); x <= x1; x++) {
      const n = em(x + 0.5, y + 0.5);
      if (!n) continue;
      const l = Math.max(0, n[0] * luz[0] + n[1] * luz[1] + n[2] * luz[2]), beira = !em(x + 0.5, y + 1.5) || !em(x + 1.5, y + 0.5);
      t.px(x, y, tom(r, base + forca * l + textura(x, y, n) - (beira ? 0.12 : 0)));
    }
}
export const cheio = (t, x, y) => x >= 0 && y >= 0 && x < t.w && y < t.h && t.ler(x, y) >>> 24 > 127;
/** Luz que vem de trás e acende a beira de cima. */
export function aro(t, cor, forca, lados = [[0, -1], [-1, 0]]) {
  const c = new Tela(t.w, t.h).colar(t);
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (cheio(c, x, y) && lados.some(([a, b]) => !cheio(c, x + a, y + b))) t.px(x, y, mix(c.ler(x, y), cor, forca));
}
export function contorno(t, cor) {
  const c = new Tela(t.w, t.h).colar(t);
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) if (!cheio(c, x, y) && (cheio(c, x + 1, y) || cheio(c, x - 1, y) || cheio(c, x, y + 1) || cheio(c, x, y - 1))) t.px(x, y, cor);
}
export const linha = (t, pontos, cor) => pontos.slice(1).forEach(([x1, y1], i) => {
  const [x0, y0] = pontos[i], n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
  for (let k = 0; k <= n; k++) t.px(Math.round(lerp(x0, x1, k / n)), Math.round(lerp(y0, y1, k / n)), cor);
});

/**
 * Grava a folha de cada chefe: oito quadros lado a lado e uma fileira para cada golpe que ele leva antes de cair.
 * chefes é { nome: [golpes, (quadro, golpe) => Tela] }. Com previa, grava também uma imagem ampliada de todos.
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
  }
  if (!previa) return;
  const k = 3, t = new Tela(mostra.reduce((s, q) => s + q.w * k + 12, 0), Math.max(...mostra.map((q) => q.h)) * k).cada(() => hex("#4a4766"));
  let x0 = 0;
  for (const q of mostra) {
    for (let y = 0; y < q.h * k; y++) for (let x = 0; x < q.w * k; x++) { const c = q.ler(Math.floor(x / k), Math.floor(y / k)); if (c >>> 24) t.px(x0 + x, y, c); }
    x0 += q.w * k + 12;
  }
  t.salvar(previa);
}
