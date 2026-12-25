// Pinta o cenário da fase 3-9: um céu que gira a pinceladas por cima de uma cidade adormecida.
//   node arte/fase3-9.mjs            grava as camadas em src/main/resources/cenario/3-9
//   node arte/fase3-9.mjs previa.png grava também uma prévia

import { Tela, H, W, clamp, fbm, hex, iluminar, mapa, noise2, rgba, salvarCena } from "./pincel.mjs";
import { pinceladas, redemoinho } from "./encanto.mjs";
import { aguaRiscada, cidade, rochedos, tinta } from "./ventania.mjs";

const solido = mapa("3-9"), AGUA = 282;
const GRANDE = [128, 74, 92, 1], MEDIO = [332, 166, 66, -1], ASTROS = [[426, 60, 34, 1], [246, 226, 30, 1], [50, 206, 38, -1], [440, 236, 28, -1], [246, 44, 26, -1], [140, 232, 24, 1], [370, 24, 20, 1]];

// ------------------------------------------------------------ 1. o céu: azul embaixo, roxo no alto, com o miolo claro dos astros
const matiz = (x, y) => 0.2 + 0.42 * Math.exp(-(((x - 150) / 200) ** 2) - ((y - 60) / 130) ** 2) + 0.12 * fbm(x / 90, y / 70, 2801) - 0.12 * (y / AGUA);
const brilho = (x, y) => { let k = 0.4 + 0.1 * noise2(x / 34, y / 22, 2802); for (const [cx, cy, r] of [GRANDE, MEDIO, ...ASTROS]) { const d = Math.hypot(x - cx, y - cy) / r; k += 0.34 * Math.exp(-d * d * 5) + (d < 1.3 ? 0.09 * Math.sin(d * 15) : 0); } return k; };
const ceu = new Tela(W, H).cada((x, y) => tinta(matiz(x, y), brilho(x, y) - 0.1, x, y));
pinceladas(ceu, (x, y, k) => { const m = Math.min(...ASTROS.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) / r)); return m < 0.16 ? hex(k > 0 ? "#fff0b8" : "#ffd48a") : tinta(matiz(x, y), brilho(x, y) + 1.2 * k, x, y); }, [GRANDE, MEDIO, ...ASTROS], { semente: 2803, denso: 0.12, alto: AGUA + 6 });
aguaRiscada(ceu, AGUA, ceu.copia(), 2804);
cidade(ceu, AGUA, [[34, 58, 11], [58, 34, 9], [392, 42, 10], [410, 70, 12], [428, 38, 9], [214, 30, 9], [462, 32, 9]], 2805);

// ------------------------------------------------------------ 2. o que é sólido
const blocos = new Tela(W, H);
rochedos(blocos, solido, 2811, (x) => tinta(0.62 + 0.3 * clamp(1 - Math.abs(x - 140) / 260), 0.86, x, 0));
iluminar(blocos, GRANDE[0], GRANDE[1], 200, hex("#e080f0"), 0.4, { base: 0.14 });

// ------------------------------------------------------------ 3. os redemoinhos que rodam de verdade
const roda = (cx, cy) => (k, q) => { const c = tinta(matiz(cx, cy) + 0.24 * (1 - q), 0.34 + 0.5 * k + 0.24 * (1 - q), k * 40, q * 40); return q > 0.86 ? rgba(c, 0.7) : c; };
salvarCena("3-9", "Redemoinho de Estrelas", { ceu, grande: redemoinho(74, roda(GRANDE[0], GRANDE[1]), 2821, { m: 5, n: 12 }), medio: redemoinho(52, roda(MEDIO[0], MEDIO[1]), 2822, { m: 5, n: 12, gira: -1 }), blocos }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "quadros", arquivo: "grande", quadros: 12, colunas: 6, porSegundo: 6, em: [[GRANDE[0] - 74, GRANDE[1] - 74, 0]] },
    { tipo: "quadros", arquivo: "medio", quadros: 12, colunas: 6, porSegundo: 5, em: [[MEDIO[0] - 52, MEDIO[1] - 52, 0]] },
    { tipo: "luzes", cor: "ffd48a", forca: 0.5, treme: 0.14, em: ASTROS.map(([x, y, r]) => [x, y, r * 1.1]) },
    { tipo: "luzes", cor: "f088d0", forca: 0.3, treme: 0.06, em: [[GRANDE[0], GRANDE[1], 100]] },
    { tipo: "imagem", arquivo: "blocos" },
  ],
  frente: [{ tipo: "particulas", n: 44, semente: 221, area: [0, 0, 480, 340], vx: 16, vy: 4, balanco: [16, 14], tamanho: [1, 2], cores: ["ffd48a", "c4a2f0", "8aa4e8", "fcb8e0"], pisca: 3, halo: 5, forca: 0.8 }],
});
