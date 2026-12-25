// O céu a pinceladas do fim do mundo 3, em azul, roxo e rosa, e as pedras escuras com a beira acesa.

import { W, clamp, degrau, hex, massa, mix, noise, noise2, rampa, rochas, smooth, tom } from "./pincel.mjs";

// do azul da noite ao creme de onde o sol nasce
export const TINTAS = [
  rampa("#0c1034", "#141a50", "#1e2a72", "#2c3e98", "#4058ba", "#5e7ad4", "#8aa4e8"),
  rampa("#1c1046", "#2e1a68", "#44288c", "#5c3aae", "#7a52c8", "#9c74dc", "#c4a2f0"),
  rampa("#381048", "#5a1a6c", "#842890", "#b03cac", "#d65cc0", "#f088d0", "#fcb8e0"),
  rampa("#6a2060", "#a83880", "#de5c9c", "#f884ac", "#ffaab4", "#ffccbc", "#ffeccc"),
];
/** A cor de um lugar do céu: h vai de 0, azul, a 1, creme; k é o tom. A passagem de uma tinta à outra é em trama. */
export const tinta = (h, k, x, y) => tom(TINTAS[Math.floor(clamp(degrau(clamp(h, 0, 0.999) * (TINTAS.length - 1), 3, Math.floor(Math.abs(x)), Math.floor(Math.abs(y))) + 0.3, 0, TINTAS.length - 0.01))], clamp(k, 0, 0.999));

const PEDRA = rampa("#05050e", "#0b0a1a", "#141228", "#1f1a38", "#2e264c", "#443664", "#644c84");
/** As plataformas: pedra quase preta, com o alto aceso pela luz do céu. acesa(x) dá a cor da beira. */
export function rochedos(t, solido, semente, acesa) {
  const viva = massa(solido, { semente, lado: 2, desce: 5, come: 2 }), dentro = (x, y) => viva.acima(x, y) > 0;
  rochas(t, [0, 0, W, t.h], dentro, { semente: semente + 1, pedra: PEDRA, tam: [17, 12], base: 0.46, luz: (x, y) => 0.14 * smooth(9, 1, viva.acima(x, y)) - 0.16 * smooth(8, 1, viva.abaixo(x, y)) });
  t.cada((x, y, c) => { if (!c) return; const a = viva.acima(x, y); return a === 1 ? acesa(x) : a === 2 ? mix(c, acesa(x), 0.7) : a < 6 && noise2(x / 3, y / 2, semente + 2) > 0.1 ? mix(c, acesa(x), 0.3) : !dentro(x - 1, y) || !dentro(x + 1, y) ? mix(c, acesa(x), 0.34) : undefined; });
  return viva;
}
/** A cidade adormecida na beira da água: um recorte de telhados e torres, com umas janelas acesas. */
export function cidade(t, y0, torres, semente, escuro = hex("#0a0a20")) {
  for (let x = 0; x < W; x++) { const a = 5 + 7 * Math.floor(2.4 * (0.5 + 0.5 * noise(Math.floor(x / 9), semente))); for (let y = y0 - a; y < y0; y++) t.px(x, y, escuro); }
  for (const [x, a, l] of torres) { for (let v = 0; v < a; v++) { const m = v < a * 0.55 ? (l * v) / (a * 0.55) / 2 : l / 2; for (let u = -m; u <= m; u++) t.px(x + u, y0 - a + v, escuro); } for (let v = 0; v < 6; v++) t.px(x, y0 - a - v, escuro); }
  for (let i = 0; i < 70; i++) { const x = Math.floor(W * (0.5 + 0.5 * Math.sin(i * 12.9898 + semente))), y = y0 - 2 - ((i * 7) % 16); if (t.ler(x, y) === escuro && t.ler(x, y - 2) === escuro) t.px(x, y, hex(i % 3 ? "#ffd88a" : "#ffb4c8")); }
}
/** O reflexo do céu na água, em riscos que descem. */
export function aguaRiscada(t, y0, ceu, semente) {
  for (let x = 0; x < W; x++) { const d = 26 * noise(x / 3, semente) + 10 * noise(x / 1.3, semente + 1); for (let y = y0; y < t.h; y++) { const c = ceu.ler(x, clamp(y0 - 20 - (y - y0) * 1.6 + d, 0, y0 - 1)), f = clamp(0.24 + 0.5 * ((y - y0) / (t.h - y0)) + 0.24 * noise(x / 2.2, semente + 2)); t.px(x, y, mix(c, hex("#0b0b24"), f)); } }
}
