// Pinta o cenário da fase 3-9: um céu que gira a pinceladas por cima de uma cidade adormecida.
//   node arte/fase3-9.mjs            grava as camadas em src/main/resources/cenario/3-9
//   node arte/fase3-9.mjs previa.png grava também uma prévia

import { clamp, fbm, H, hex, iluminar, mapa, noise, noise2, pisos, rampa, rgba, salvarCena, smooth, Tela, tom, W } from "./pincel.mjs";
import { pinceladas, redemoinho } from "./encanto.mjs";
import { aguaRiscada, cidade, rochedos, tinta } from "./ventania.mjs";
import { sombraDe, telhado } from "./pecas.mjs";

const solido = mapa("3-9/2"), AGUA = 282;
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
salvarCena("3-9/2", "Redemoinho de Estrelas", { ceu, grande: redemoinho(74, roda(GRANDE[0], GRANDE[1]), 2821, { m: 5, n: 12 }), medio: redemoinho(52, roda(MEDIO[0], MEDIO[1]), 2822, { m: 5, n: 12, gira: -1 }), blocos }, {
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

// ============================================================ o primeiro andar: os telhados da cidade adormecida
{
  const P = pisos("3-9/1"), [torre1, sacada, varanda, sobrado, casa, venda] = P, f = new Tela(W, H), b = new Tela(W, H), LUA = [396, 74, 74, 1], GIRA = [90, 96, 78, -1], LONGE = [[250, 30, 30, 1], [320, 170, 34, -1], [30, 190, 26, 1], [180, 160, 24, -1], [460, 160, 24, 1]];
  const matiz2 = (x, y) => 0.16 + 0.3 * Math.exp(-(((x - LUA[0]) / 130) ** 2) - ((y - LUA[1]) / 110) ** 2) + 0.12 * fbm(x / 90, y / 70, 2831) + 0.1 * smooth(160, 300, y), brilho2 = (x, y) => { let k = 0.36 + 0.1 * noise2(x / 34, y / 22, 2832); for (const [cx, cy, r] of [LUA, GIRA, ...LONGE]) { const d = Math.hypot(x - cx, y - cy) / r; k += 0.34 * Math.exp(-d * d * 5) + (d < 1.3 ? 0.09 * Math.sin(d * 15) : 0); } return k; };
  const noite = new Tela(W, H).cada((x, y) => tinta(matiz2(x, y), brilho2(x, y) - 0.1, x, y));
  pinceladas(noite, (x, y, k) => (Math.min(...LONGE.map(([cx, cy, r]) => Math.hypot(x - cx, y - cy) / r)) < 0.16 ? hex(k > 0 ? "#fff0b8" : "#ffd48a") : tinta(matiz2(x, y), brilho2(x, y) + 1.2 * k, x, y)), [LUA, GIRA, ...LONGE], { semente: 2833, denso: 0.12, alto: H });
  for (let v = -26; v < 26; v++) for (let u = -26; u < 26; u++) if (Math.hypot(u, v) < 24 && Math.hypot(u + 11, v + 5) > 20) noite.px(LUA[0] + u, LUA[1] + v, hex(noise2(u / 4, v / 3, 2834) > 0 ? "#fff0b8" : "#ffd88a"));
  cidade(noite, 300, [[40, 60, 12], [120, 44, 10], [190, 90, 16], [300, 50, 10], [330, 74, 12], [410, 46, 10]], 2835, hex("#101436"));
  // as casas: paredes tortas com janelas acesas, atrás dos telhados em que se pisa
  const PAREDE = rampa("#0a0c26", "#141a40", "#1f2a5c", "#2e3e7a", "#445a9a", "#6480b8"), ACESAS = [];
  const muro2 = (x0, x1, y0, k, s, janelas) => {
    for (let y = y0; y < H; y++) for (let x = Math.round(x0 + 1.5 * noise(y / 21, s)); x < x1 + 1.5 * noise(y / 19, s + 1); x++) f.px(x, y, tom(PAREDE, clamp(k + 0.22 * noise2(x / 9 + y / 30, y / 3, s + 2) - 0.2 * ((x - x0) / (x1 - x0)) - (x % 19 < 1 ? 0.06 : 0), 0, 0.999)));
    for (const [x, y] of janelas) { ACESAS.push([x, y, 18]); for (let v = -8; v < 8; v++) for (let u = -5; u < 6; u++) f.px(x + u, y + v, Math.abs(u) > 4 || v < -6 || v > 6 ? PAREDE[0] : u === 0 || v === -1 ? hex("#8a4a2c") : hex(v < 0 ? "#ffe9a0" : "#ffc060")); }
  };
  muro2(torre1.x0 + 8, torre1.x1 - 8, torre1.base, 0.34, 2841, [[166, 104], [182, 148], [166, 214], [182, 280]]); muro2(sacada.x0 + 6, sacada.x1 - 4, sacada.base, 0.42, 2844, [[246, 176], [270, 176], [246, 262], [270, 262], [258, 316]]); muro2(sobrado.x0 + 8, W, sobrado.base, 0.36, 2847, [[444, 262], [466, 262], [444, 318]]);
  // o cipreste, que sobe como uma chama escura
  for (let v = 0; v < 250; v++) { const y = H - v, m = 24 * Math.sin(Math.PI * clamp((v + 40) / 290) ** 0.8) * (1 + 0.18 * noise(v / 9, 2851)), c = 318 + 6 * Math.sin(v / 30); for (let u = -m; u < m; u++) f.px(c + u, y, tinta(0.08, clamp(0.1 + 0.3 * noise2(u / 3 + v / 14, v / 11, 2852) + 0.1 * (u / m), 0, 0.5), Math.abs(c + u), y)); }
  // o que é sólido: a casa inteira da esquerda e os telhados
  for (let y = casa.y; y < H; y++) for (let x = casa.x0; x < casa.x1; x++) { const viga = (y - casa.y) % 44 < 5 || x > casa.x1 - 6 || Math.abs(((x + 13) % 36) - 3) < 3; b.px(x, y, tom(PAREDE, clamp((viga ? 0.14 : 0.56) + 0.14 * noise2(x / 7, y / 3, 2861) - 0.12 * smooth(60, 0, x), 0, 0.999))); }
  for (const [x, y] of [[26, 274], [62, 274], [26, 318], [62, 318]]) { ACESAS.push([x, y, 20]); for (let v = -8; v < 9; v++) for (let u = -7; u < 8; u++) b.px(x + u, y + v, Math.abs(u) > 5 || Math.abs(v) > 6 ? PAREDE[0] : u === 0 || v === 0 ? hex("#8a4a2c") : hex(v < 0 ? "#ffe9a0" : "#ffc060")); }
  const TELHA = rampa("#12103a", "#241c58", "#3c2e7c", "#5a489e", "#8068bc", "#b094d8", "#e4c8f0"); telhado(b, { ...casa, base: casa.y + 24 }, { telha: TELHA, semente: 2871, beiral: 0, claro: 0.5 });
  [torre1, sacada, varanda, sobrado, venda].forEach((p, i) => { telhado(b, p, { telha: i % 2 ? rampa("#1c0e34", "#3a1a50", "#64286a", "#94407c", "#c4648c", "#e898a0", "#fcd0b8") : TELHA, semente: 2872 + i, beiral: 0, claro: 0.5 }); sombraDe(f, p, 0.4, 12, hex("#070820")); });
  muro2(venda.x0 + 6, venda.x1 - 6, venda.base, 0.4, 2850, [[366, 350]]);
  for (const t of [f, b]) { iluminar(t, LUA[0], LUA[1], 210, hex("#ffe0a0"), 0.3, { base: 0.08 }); for (const [x, y, r] of ACESAS) iluminar(t, x, y, r * 1.8, hex("#ffc060"), 0.36, { base: 0.08 }); }
  salvarCena("3-9/1", "Redemoinho de Estrelas", { ceu: noite, gira: redemoinho(62, (k, q) => { const c = tinta(0.42 + 0.24 * (1 - q), 0.34 + 0.5 * k + 0.24 * (1 - q), k * 40, q * 40); return q > 0.86 ? rgba(c, 0.7) : c; }, 2881, { m: 5, n: 12, gira: -1 }), fundo: f, blocos: b }, {
    atras: [
      { tipo: "imagem", arquivo: "ceu" }, { tipo: "quadros", arquivo: "gira", quadros: 12, colunas: 6, porSegundo: 6, em: [[GIRA[0] - 62, GIRA[1] - 62, 0]] }, { tipo: "luzes", cor: "ffd48a", forca: 0.5, treme: 0.14, em: [[LUA[0], LUA[1], 60], ...LONGE.map(([x, y, r]) => [x, y, r * 1.1])] },
      { tipo: "imagem", arquivo: "fundo" }, { tipo: "imagem", arquivo: "blocos" }, { tipo: "luzes", cor: "ffc060", forca: 0.36, treme: 0.14, em: ACESAS },
    ],
    frente: [{ tipo: "particulas", n: 34, semente: 222, area: [0, 0, 480, 340], vx: 14, vy: 3, balanco: [16, 12], tamanho: [1, 2], cores: ["ffd48a", "c4a2f0", "8aa4e8"], pisca: 3, halo: 5, forca: 0.8 }],
  });
}
