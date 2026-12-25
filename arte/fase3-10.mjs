// Pinta o cenário da fase 3-10, o fim da subida: o sol nasce num redemoinho cor-de-rosa, e há um gato esperando por ele.
//   node arte/fase3-10.mjs            grava as camadas em src/main/resources/cenario/3-10
//   node arte/fase3-10.mjs previa.png grava também uma prévia

import { Tela, H, W, fbm, hex, iluminar, mapa, noise2, rgba, salvarCena } from "./pincel.mjs";
import { gatoDeCostas, pinceladas, redemoinho } from "./encanto.mjs";
import { aguaRiscada, cidade, rochedos, tinta } from "./ventania.mjs";

const solido = mapa("3-10"), AGUA = 304;
const SOL = [262, 104, 128, 1], ROXO = [96, 96, 60, -1], ASTROS = [[40, 34, 26, 1], [58, 200, 36, 1], [170, 246, 30, -1], [420, 218, 46, -1], [452, 120, 24, 1], [330, 268, 26, 1], [170, 26, 22, -1]];

// ------------------------------------------------------------ 1. o céu: creme no meio do sol, rosa em volta, roxo e azul nas beiras
const dist = (x, y) => Math.hypot(x - SOL[0], (y - SOL[1]) * 1.12);
const matiz = (x, y) => 1.08 - dist(x, y) / 250 + 0.1 * fbm(x / 70, y / 60, 2901);
const brilho = (x, y) => { let k = 0.42 + 0.44 * Math.exp(-((dist(x, y) / 90) ** 2)) + 0.1 * noise2(x / 34, y / 22, 2902); for (const [cx, cy, r] of [ROXO, ...ASTROS]) { const d = Math.hypot(x - cx, y - cy) / r; k += 0.26 * Math.exp(-d * d * 5) + (d < 1.3 ? 0.08 * Math.sin(d * 15) : 0); } return k; };
const ceu = new Tela(W, H).cada((x, y) => tinta(matiz(x, y), brilho(x, y) - 0.08, x, y));
pinceladas(ceu, (x, y, k) => { const m = Math.min(...ASTROS.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) / r)); return m < 0.15 ? hex(k > 0 ? "#fff0b8" : "#ffd48a") : tinta(matiz(x, y), brilho(x, y) + 1.1 * k, x, y); }, [SOL, ROXO, ...ASTROS], { semente: 2903, denso: 0.12, alto: AGUA + 6 });
aguaRiscada(ceu, AGUA, ceu.copia(), 2904);
cidade(ceu, AGUA, [[24, 46, 10], [70, 64, 12], [88, 36, 9], [430, 44, 10], [452, 74, 13], [470, 40, 9], [300, 26, 8]], 2905, hex("#180c30"));

// ------------------------------------------------------------ 2. o que é sólido, com a luz do sol na beira
const blocos = new Tela(W, H);
rochedos(blocos, solido, 2911, (x) => tinta(0.98 - Math.abs(x - SOL[0]) / 900, 0.86, x, 0));
iluminar(blocos, SOL[0], SOL[1], 260, hex("#ff9ab8"), 0.5, { base: 0.16 });

const sol = redemoinho(84, (k, q) => { const c = tinta(1.1 - 0.42 * q, 0.5 + 0.34 * k + 0.24 * (1 - q), k * 40, q * 40); return q > 0.86 ? rgba(c, 0.7) : c; }, 2921, { m: 5, n: 12, achata: 0.94 });
const roxo = redemoinho(48, (k, q) => { const c = tinta(0.62 - 0.1 * q, 0.2 + 0.5 * k + 0.1 * (1 - q), k * 40, q * 40); return q > 0.86 ? rgba(c, 0.7) : c; }, 2922, { m: 5, n: 12, gira: -1 });

salvarCena("3-10", "Onde o Sol Gira", { ceu, sol, roxo, blocos, gato: gatoDeCostas(hex("#06050e"), hex("#ff9ac4")) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "quadros", arquivo: "sol", quadros: 12, colunas: 6, porSegundo: 6, em: [[SOL[0] - 84, SOL[1] - 79, 0]] },
    { tipo: "quadros", arquivo: "roxo", quadros: 12, colunas: 6, porSegundo: 5, em: [[ROXO[0] - 48, ROXO[1] - 48, 0]] },
    { tipo: "luzes", cor: "ffd8b0", forca: 0.24, treme: 0.05, em: [[SOL[0], SOL[1], 110]] },
    { tipo: "luzes", cor: "ffd48a", forca: 0.5, treme: 0.14, em: ASTROS.map(([x, y, r]) => [x, y, r * 1.1]) },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "gato", quadros: 8, porSegundo: 4, em: [[352, 27, 0]] },
  ],
  frente: [{ tipo: "particulas", n: 50, semente: 231, area: [0, 0, 480, 340], vx: -12, vy: -5, balanco: [16, 14], tamanho: [1, 2], cores: ["ffeccc", "ffaab4", "fcb8e0", "ffd48a"], pisca: 3, halo: 6, forca: 0.9 }],
});
