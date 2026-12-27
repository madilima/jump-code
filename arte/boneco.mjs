// Personagens feitos de volumes: bolas, ossos e tubos com profundidade viram poucos tons chapados, com um contorno escuro.
// É assim que são feitos o cavaleiro, os companheiros e os chefes, e é por isso que todos combinam.

import { Tela, clamp, hex, lerp, mix, rgba } from "./pincel.mjs";

export const TINTA = hex("#0a1318");
const LUZ = [-0.53, -0.7, 0.48], BRANCO = hex("#ffffff");
export const soma = (a, b) => a.map((v, i) => v + b[i]), vezes = (a, k) => a.map((v) => v * k), entre = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const cores = (...c) => c.map(hex);

/**
 * Um quadro. Os pés do boneco ficam na coluna "meio" e na linha "pe"; y cresce para baixo e z, para quem olha. Cada parte
 * tem um número ou um nome: onde duas partes se encontram, a de trás ganha uma linha escura.
 *
 * Os volumes aceitam, no fim, quantos tons escurecem ou um jeito mais completo:
 *   escurece: quantos tons a mais de sombra
 *   pelo:     [força, passo, ângulo] dos tufos que recortam a passagem de um tom para o outro
 *   lascas:   [força, lado] das lascas de pedra
 *   aceso:    a luz vem de dentro, como no fogo
 *   origem:   de onde se contam os tufos e as lascas; se ninguém disser, do meio do volume
 *   marca:    (...) => tons a mais, ou outra rampa, conforme o lugar da superfície
 */
export class Quadro {
  constructor(lado, meio, pe, alto = lado) {
    Object.assign(this, { lado, alto, meio, pe, nomes: new Map(), riscos: [] });
    const n = lado * alto;
    this.z = new Float32Array(n).fill(-1e9);
    this.parte = new Uint8Array(n);
    this.tom = new Uint8Array(n);
    this.rampa = new Array(n);
    this.fixa = new Uint32Array(n);
  }
  numero(parte) {
    if (typeof parte === "number") return parte;
    if (!this.nomes.has(parte)) this.nomes.set(parte, 64 + this.nomes.size);
    return this.nomes.get(parte);
  }
  ponto(x, y, z, parte, rampa, tom, fixa = 0) {
    const { lado, alto } = this;
    x = Math.round(x + this.meio);
    y = Math.round(y + this.pe);
    if (x < 1 || y < 1 || x >= lado - 1 || y >= alto - 1) return;
    const i = y * lado + x;
    if (z <= this.z[i]) return;
    this.z[i] = z;
    this.parte[i] = this.numero(parte);
    this.rampa[i] = rampa;
    this.tom[i] = clamp(tom, 0, 4);
    this.fixa[i] = fixa;
  }
  /** Um ponto de uma superfície que aponta para (nx, ny, nz). dx e dy são contados do meio do volume, e o desenho anda com ele. */
  superficie(x, y, z, parte, rampa, [nx, ny, nz], jeito, dx, dy, marca) {
    let l = jeito.aceso ? nz * 1.25 - 0.3 : nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2], tom = jeito.escurece ?? 0;
    if (jeito.pelo) {
      const [forca, passo, ang] = jeito.pelo, p = (dx * Math.cos(ang) + dy * Math.sin(ang)) / passo;
      l += forca * (Math.abs((((p % 1) + 1) % 1) - 0.5) * 4 - 1);
    }
    if (jeito.lascas) l += jeito.lascas[0] * (sorteio(Math.floor(dx / jeito.lascas[1] + 100), Math.floor(dy / jeito.lascas[1] + 100)) - 0.5);
    if (Array.isArray(marca)) rampa = marca;
    else if (marca) tom += marca;
    this.ponto(x, y, z, parte, rampa, (l > 0.88 ? 0 : l > 0.5 ? 1 : l > 0.05 ? 2 : 3) + tom);
  }
  bola([cx, cy, cz], r, parte, rampa, jeito) {
    this.ovo([cx, cy, cz], [r, r, r], parte, rampa, jeito);
  }
  /** Uma bola esticada, com um raio para cada lado, girada em radianos. */
  ovo([cx, cy, cz], [rx, ry, rz = Math.min(rx, ry)], parte, rampa, jeito = 0, ang = 0) {
    if (typeof jeito === "number") jeito = { escurece: jeito };
    const c = Math.cos(ang), s = Math.sin(ang), larga = Math.hypot(rx * c, ry * s), alta = Math.hypot(rx * s, ry * c);
    const [ox, oy] = jeito.origem ?? [cx, cy];
    parte = this.numero(parte);
    for (let y = Math.round(cy - alta); y <= Math.round(cy + alta); y++)
      for (let x = Math.round(cx - larga); x <= Math.round(cx + larga); x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const w = Math.sqrt(1 - d), a = u / rx, b = v / ry, n = Math.hypot(a, b, w / rz) || 1;
        this.superficie(x, y, cz + w * rz, parte, rampa, [(a * c - b * s) / n, (a * s + b * c) / n, w / rz / n], jeito, x - ox, y - oy, jeito.marca?.(u, v, w));
      }
  }
  osso(a, b, ra, rb, parte, rampa, jeito) {
    if (typeof jeito === "object") jeito = { origem: a, ...jeito };
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.35));
    for (let k = 0; k <= n; k++) this.bola(entre(a, b, k / n), lerp(ra, rb, k / n), parte, rampa, jeito);
  }
  /**
   * Um tubo que passa pelos pontos numa curva macia. raio: um número, uma lista espalhada por igual ou uma função de 0 a 1.
   * A marca dele recebe a distância desde o começo, o lado (de -1, à esquerda de quem anda, a 1) e a fração do caminho.
   */
  tubo(pontos, raio, parte, rampa, jeito = 0) {
    if (typeof jeito === "number") jeito = { escurece: jeito };
    const raioEm = typeof raio === "function" ? raio : Array.isArray(raio) ? (u) => naLista(raio, u) : () => raio, caminho = curvaEspacial(pontos), n = caminho.length - 1;
    parte = this.numero(parte);
    for (let k = 0; k <= n; k++) {
      const [cx, cy, cz] = caminho[k], [ax, ay] = caminho[Math.max(0, k - 1)], [bx, by] = caminho[Math.min(n, k + 1)], t = Math.hypot(bx - ax, by - ay) || 1, r = raioEm(k / n);
      for (let y = Math.round(cy - r); y <= Math.round(cy + r); y++)
        for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
          const dx = x - cx, dy = y - cy, d = dx * dx + dy * dy;
          if (d > r * r) continue;
          const dz = Math.sqrt(r * r - d);
          this.superficie(x, y, cz + dz, parte, rampa, [dx / r, dy / r, dz / r], jeito, x - pontos[0][0], y - pontos[0][1], jeito.marca?.(k * 0.5, ((bx - ax) * dy - (by - ay) * dx) / t / r, k / n));
        }
    }
    return caminho;
  }
  /**
   * Um pano que cai e abre, como uma saia ou um manto, de [x, y, meia largura] até [x, y, meia largura]. barra: (u) => quanto
   * a ponta desce em cada lugar, com u de -1 a 1. A marca recebe u, a fração da altura e o ponto.
   */
  pano([x0, y0, w0], [x1, y1, w1], z, parte, rampa, { dobras = 4, fase = 0, abre = 0.7, barra = () => 0, fundo = 8, vinco = 0.5, marca, ...jeito } = {}) {
    parte = this.numero(parte);
    for (let y = Math.round(y0); y <= y1 + 14; y++) {
      const v = clamp((y - y0) / (y1 - y0)), cx = lerp(x0, x1, v), w = lerp(w0, w1, v ** abre);
      for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
        const u = clamp((x - cx) / w, -1, 1);
        if (y > y1 + barra(u)) continue;
        const fundura = Math.sqrt(1 - u * u), dobra = Math.sin(6.2832 * ((Math.asin(u) / Math.PI) * dobras + fase)) * vinco * (0.35 + 0.65 * v), n = Math.hypot(u + dobra, 0.2, fundura + 0.25);
        this.superficie(x, y, z + fundura * fundo, parte, rampa, [(u + dobra) / n, -0.2 / n, (fundura + 0.25) / n], jeito, x - x0, y - y0, marca?.(u, v, x, y));
      }
    }
  }
  /** Uma chapa: um polígono cheio. O tom e a profundidade podem mudar com o lugar, como (x, y) => número. */
  placa(pontos, z, parte, rampa, tom = 1) {
    const xs = pontos.map((p) => p[0]), ys = pontos.map((p) => p[1]), n = pontos.length;
    parte = this.numero(parte);
    for (let y = Math.round(Math.min(...ys)); y <= Math.round(Math.max(...ys)); y++)
      for (let x = Math.round(Math.min(...xs)); x <= Math.round(Math.max(...xs)); x++) {
        let dentro = false;
        for (let i = 0, j = n - 1; i < n; j = i++) {
          const [xi, yi] = pontos[i], [xj, yj] = pontos[j];
          if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
        }
        if (dentro) this.ponto(x, y, typeof z === "function" ? z(x, y) : z, parte, rampa, typeof tom === "function" ? tom(x, y) : tom);
      }
  }
  /** Um pedaço desenhado com letras, com o canto de cima à esquerda em (x, y). Os números são tons da rampa. */
  letras(linhas, x, y, z, parte, rampa, letras = {}, espelha = false) {
    linhas.forEach((linha, v) => [...linha].forEach((ch, u) => {
      if (ch === "." || ch === " ") return;
      const cor = letras[ch];
      this.ponto(Math.round(x) + (espelha ? linha.length - 1 - u : u), Math.round(y) + v, z, parte, rampa, cor === undefined ? +ch : 0, cor ?? rampa[+ch]);
    }));
  }
  /**
   * Um olho. cores: a íris, do escuro ao claro. pupila: "fenda", "bola" ou nada; olha: para onde ela desvia. brabo inclina a
   * pálpebra de cima, abre vai de 0 (fechado) a 1, e branco dá a cor em volta da íris, com o tamanho dela em "iris".
   */
  olho([x, y, z], [rx, ry], { cores: iris, pupila = "bola", olha = [0, 0], brabo = 0, abre = 1, branco, tamanho = 0.62, brilho = true, contorno = TINTA }) {
    const p = this.numero("olhos"), nada = [];
    if (abre <= 0.15) {
      for (let u = -rx; u <= rx; u++) this.ponto(x + u, y + Math.round(ry * 0.35 * (1 - (u / rx) ** 2)), z, p, nada, 0, contorno);
      return;
    }
    const teto = (dx) => -ry * lerp(0.1, 1, abre) + brabo * dx + (brabo ? ry * 0.42 : 0), dentro = (dx, dy, f = 0) => (dx / (rx + f)) ** 2 + (dy / (ry + f)) ** 2 <= 1 && dy >= teto(dx) - f;
    for (let dy = -Math.ceil(ry) - 1; dy <= ry + 1; dy++)
      for (let dx = -Math.ceil(rx) - 1; dx <= rx + 1; dx++) {
        if (!dentro(dx, dy, 1)) continue;
        let cor = contorno;
        if (dentro(dx, dy)) {
          const ix = (dx - olha[0]) / (branco ? rx * tamanho : rx), iy = (dy - olha[1]) / (branco ? ry * tamanho : ry), d = Math.hypot(ix, iy);
          cor = branco && d > 1 ? (dy < teto(dx) + 1.5 ? mix(branco, iris[0], 0.35) : branco) : branco && d > 0.8 ? iris[0] : iy < -0.25 ? iris[1] : iris[2];
          if (pupila === "fenda" ? Math.abs(dx - olha[0]) <= rx * 0.16 + 0.3 && Math.abs(iy) < 0.85 : pupila === "bola" && Math.hypot(ix, iy) < 0.45) cor = contorno;
        }
        this.ponto(x + dx, y + dy, z, p, nada, 0, cor);
      }
    if (brilho) for (const [u, v] of rx > 3 ? [[0, 0], [1, 0], [0, 1]] : [[0, 0]]) if (dentro(Math.round(-rx * 0.45) + u, Math.round(-ry * 0.3) + v)) this.ponto(x + Math.round(-rx * 0.45) + u, y + Math.round(-ry * 0.3) + v, z + 0.1, p, nada, 0, BRANCO);
  }
  /** Uma linha fina por cima de tudo, ou só de algumas partes: rachaduras, costuras, bocas. */
  risco(pontos, cor, sobre) {
    this.riscos.push([pontos, cor, sobre && new Set([sobre].flat().map((p) => this.numero(p)))]);
  }
  /**
   * Junta tudo num desenho: tira pixels soltos, separa as partes e passa o contorno. sombra: até quantos pixels uma parte da
   * frente escurece a de trás, para baixo e para a direita.
   */
  pronto({ sombra = 0 } = {}) {
    const { lado, alto, parte, tom, rampa, z, fixa } = this, t = new Tela(lado, alto), vizinhos = [-1, 1, -lado, lado];
    if (sombra) {
      const cai = new Uint8Array(parte.length);
      for (let i = 0; i < parte.length; i++) {
        if (!parte[i] || fixa[i]) continue;
        for (let k = 1; k <= sombra && !cai[i]; k++) {
          const j = i - k * lado - Math.round(k * 0.6);
          if (j >= 0 && parte[j] && parte[j] !== parte[i] && z[j] - z[i] > 2.5 + k * 0.6) cai[i] = 1;
        }
      }
      for (let i = 0; i < parte.length; i++) if (cai[i]) tom[i] = Math.min(4, tom[i] + 1);
    }
    const limpo = tom.slice();
    for (let i = 0; i < parte.length; i++) {
      if (!parte[i] || fixa[i]) continue;
      const iguais = vizinhos.filter((d) => parte[i + d] === parte[i] && !fixa[i + d]).map((d) => tom[i + d]);
      if (iguais.length && !iguais.includes(tom[i])) limpo[i] = iguais.sort()[iguais.length >> 1];
    }
    for (let i = 0; i < parte.length; i++) if (parte[i]) t.d[i] = fixa[i] || rampa[i][limpo[i]];
    for (let i = 0; i < parte.length; i++) {
      if (!parte[i]) {
        if (vizinhos.some((d) => parte[i + d])) t.d[i] = TINTA;
        continue;
      }
      for (const d of [1, lado]) {
        const j = i + d;
        if (!parte[j] || parte[j] === parte[i]) continue;
        const longe = z[i] < z[j] ? i : j, salto = Math.abs(z[i] - z[j]);
        if (fixa[longe]) continue;
        if (salto > 1.9) t.d[longe] = TINTA;
        else if (salto > 0.5) t.d[longe] = rampa[longe][Math.min(4, limpo[longe] + 1)];
      }
    }
    for (const [pontos, cor, sobre] of this.riscos)
      for (let k = 1; k < pontos.length; k++) {
        const [x0, y0] = pontos[k - 1], [x1, y1] = pontos[k], n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let s = 0; s <= n; s++) {
          const i = Math.round(lerp(y0, y1, s / n) + this.pe) * lado + Math.round(lerp(x0, x1, s / n) + this.meio);
          if (parte[i] && (!sobre || sobre.has(parte[i]))) t.d[i] = cor;
        }
      }
    return t;
  }
}

const sorteio = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const naLista = (lista, u) => { const p = clamp(u) * (lista.length - 1), i = Math.min(lista.length - 2, Math.floor(p)); return lerp(lista[i], lista[i + 1], p - i); };

/** Os pontos de uma curva que passa por todos os pedidos, a cada meio pixel. */
function curvaEspacial(p) {
  const p3 = p.map(([x, y, z = 0]) => [x, y, z]), fino = [];
  for (let i = 0; i + 1 < p3.length; i++) {
    const a = p3[Math.max(0, i - 1)], b = p3[i], c = p3[i + 1], d = p3[Math.min(p3.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) { const u = k / 24; fino.push(b.map((v, e) => 0.5 * (2 * v + (c[e] - a[e]) * u + (2 * a[e] - 5 * v + 4 * c[e] - d[e]) * u * u + (3 * v - a[e] - 3 * c[e] + d[e]) * u ** 3))); }
  }
  fino.push(p3.at(-1));
  const saida = [fino[0]]; let falta = 0.5;
  for (let i = 1; i < fino.length; i++) {
    let a = fino[i - 1], d = Math.hypot(...fino[i].map((v, e) => v - a[e]));
    while (d >= falta) { a = entre(a, fino[i], falta / d); saida.push(a); d -= falta; falta = 0.5; }
    falta -= d;
  }
  return saida;
}

/** Uma luz em volta de (x, y), em degraus, como a dos inimigos. Ela clareia o corpo e, com "fora", aparece também em volta dele. */
export function brilho(t, x, y, r, cor, forca = 0.5, fora = false) {
  for (let v = Math.floor(y - r); v <= y + r; v++)
    for (let u = Math.floor(x - r); u <= x + r; u++) {
      const d = Math.hypot(u - x, v - y) / r;
      if (d >= 1 || u < 0 || v < 0 || u >= t.w || v >= t.h) continue;
      const f = Math.ceil((1 - d) ** 1.4 * forca * 8) / 8, c = t.ler(u, v), a = (c >>> 24) / 255;
      if (a > 0.99) t.px(u, v, mix(c, cor, f * 0.55));
      else if (fora && f > a) t.px(u, v, rgba(cor, f));
    }
}
