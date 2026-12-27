// Pinta o cenário da fase 3-10, o fim da subida: o sol nasce num redemoinho cor-de-rosa, e há um gato esperando por ele.
//   node arte/fase3-10.mjs            grava as camadas em src/main/resources/cenario/3-10
//   node arte/fase3-10.mjs previa.png grava também uma prévia

import { fbm, H, hex, iluminar, mapa, noise2, rampa, rgba, salvarCena, Tela, W } from "./pincel.mjs";
import { gatoDeCostas, pinceladas, redemoinho } from "./encanto.mjs";
import { arcoDoPortal, riscaRunas } from "./mata.mjs";
import { aguaRiscada, cidade, rochedos, tinta } from "./ventania.mjs";

const solido = mapa("3-10/2"), AGUA = 304;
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

// o portal: um arco de pedra roxa, na ponta da rocha mais alta
const fundo = new Tela(W, H), runas = new Tela(W, H), ARCO = rampa("#160c30", "#2a1a4c", "#442c6c", "#64448c", "#8a64ac", "#b48cc8", "#e0bce0");
const RUNAS = arcoDoPortal(fundo, 438, 72, { pedra: ARCO, fria: ARCO, semente: 2915, luz: -1 }); riscaRunas(RUNAS, (x, y) => { fundo.px(x, y, ARCO[2]); runas.px(x, y, hex("#ffd48a")); }); iluminar(fundo, SOL[0], SOL[1], 260, hex("#ff9ab8"), 0.4, { base: 0.12 });

const sol = redemoinho(84, (k, q) => { const c = tinta(1.1 - 0.42 * q, 0.5 + 0.34 * k + 0.24 * (1 - q), k * 40, q * 40); return q > 0.86 ? rgba(c, 0.7) : c; }, 2921, { m: 5, n: 12, achata: 0.94 });
const roxo = redemoinho(48, (k, q) => { const c = tinta(0.62 - 0.1 * q, 0.2 + 0.5 * k + 0.1 * (1 - q), k * 40, q * 40); return q > 0.86 ? rgba(c, 0.7) : c; }, 2922, { m: 5, n: 12, gira: -1 });

salvarCena("3-10/2", "Onde o Sol Gira", { ceu, sol, roxo, fundo, runas, blocos, gato: gatoDeCostas(hex("#06050e"), hex("#ff9ac4")) }, {
  atras: [
    { tipo: "imagem", arquivo: "ceu" },
    { tipo: "quadros", arquivo: "sol", quadros: 12, colunas: 6, porSegundo: 6, em: [[SOL[0] - 84, SOL[1] - 79, 0]] },
    { tipo: "quadros", arquivo: "roxo", quadros: 12, colunas: 6, porSegundo: 5, em: [[ROXO[0] - 48, ROXO[1] - 48, 0]] },
    { tipo: "luzes", cor: "ffd8b0", forca: 0.24, treme: 0.05, em: [[SOL[0], SOL[1], 110]] },
    { tipo: "luzes", cor: "ffd48a", forca: 0.5, treme: 0.14, em: ASTROS.map(([x, y, r]) => [x, y, r * 1.1]) },
    { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "runas", soma: true, pulso: [0.2, 1, 3] },
    { tipo: "imagem", arquivo: "blocos" },
    { tipo: "quadros", arquivo: "gato", quadros: 8, porSegundo: 4, em: [[6, 183, 0]] },
  ],
  frente: [{ tipo: "particulas", n: 50, semente: 231, area: [0, 0, 480, 340], vx: -12, vy: -5, balanco: [16, 14], tamanho: [1, 2], cores: ["ffeccc", "ffaab4", "fcb8e0", "ffd48a"], pisca: 3, halo: 6, forca: 0.9 }],
});

// ============================================================ o primeiro andar: o céu que gira
{
  const cheio = mapa("3-10/1"), b = new Tela(W, H), OLHO = [214, 190, 170, 1], OUTROS = [[430, 70, 70, -1], [60, 60, 60, 1], [410, 270, 60, 1], [60, 300, 56, -1], [320, 40, 30, 1], [300, 320, 34, -1]];
  const dist2 = (x, y) => Math.hypot(x - OLHO[0], (y - OLHO[1]) * 1.1), matiz2 = (x, y) => 0.92 - dist2(x, y) / 330 + 0.1 * fbm(x / 70, y / 60, 2931), brilho2 = (x, y) => { let k = 0.34 + 0.36 * Math.exp(-((dist2(x, y) / 100) ** 2)) + 0.1 * noise2(x / 34, y / 22, 2932); for (const [cx, cy, r] of OUTROS) { const d = Math.hypot(x - cx, y - cy) / r; k += 0.26 * Math.exp(-d * d * 5) + (d < 1.3 ? 0.08 * Math.sin(d * 15) : 0); } return k + 0.07 * Math.sin(dist2(x, y) / 9 - 2 * Math.atan2(y - OLHO[1], x - OLHO[0])); };
  const giro = new Tela(W, H).cada((x, y) => tinta(matiz2(x, y), brilho2(x, y) - 0.08, x, y));
  pinceladas(giro, (x, y, k) => (Math.min(...OUTROS.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) / r)) < 0.12 ? hex(k > 0 ? "#fff0b8" : "#ffd48a") : tinta(matiz2(x, y), brilho2(x, y) + 1.1 * k, x, y)), [OLHO, ...OUTROS], { semente: 2933, denso: 0.12, alto: H });
  rochedos(b, cheio, 2941, (x) => tinta(0.96 - Math.abs(x - OLHO[0]) / 700, 0.86, x, 0)); iluminar(b, OLHO[0], OLHO[1], 260, hex("#ff9ab8"), 0.5, { base: 0.16 });
  const roda2 = (r, h, s, g) => redemoinho(r, (k, q) => { const c = tinta(h - 0.3 * q, 0.44 + 0.4 * k + 0.24 * (1 - q), k * 40, q * 40); return q > 0.86 ? rgba(c, 0.7) : c; }, s, { m: 5, n: 12, gira: g });
  salvarCena("3-10/1", "Onde o Sol Gira", { ceu: giro, olho: roda2(96, 0.98, 2951, 1), outro: roda2(44, 0.66, 2952, -1), blocos: b }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "olho", quadros: 12, colunas: 6, porSegundo: 7, em: [[OLHO[0] - 96, OLHO[1] - 96, 0]] }, { tipo: "quadros", arquivo: "outro", quadros: 12, colunas: 6, porSegundo: 5, em: [[OUTROS[0][0] - 44, OUTROS[0][1] - 44, 0], [OUTROS[3][0] - 44, OUTROS[3][1] - 44, 0.6]] },
      { tipo: "luzes", cor: "ffd8b0", forca: 0.26, treme: 0.05, em: [[OLHO[0], OLHO[1], 120]] }, { tipo: "luzes", cor: "ffd48a", forca: 0.5, treme: 0.14, em: OUTROS.map(([x, y, r]) => [x, y, r * 0.8]) }, { tipo: "imagem", arquivo: "blocos" },
    ],
    frente: [{ tipo: "particulas", n: 50, semente: 232, area: [0, 0, 480, 360], vx: 12, vy: -8, balanco: [18, 16], tamanho: [1, 2], cores: ["ffeccc", "ffaab4", "fcb8e0", "ffd48a"], pisca: 3, halo: 6, forca: 0.9 }],
  });
}
