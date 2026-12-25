// Bonecos pequenos feitos de volumes: bolas e ossos com profundidade viram poucos tons chapados, com um contorno escuro.
// É assim que são feitos o cavaleiro e os companheiros.

import { Tela, clamp, hex, lerp } from "./pincel.mjs";

const TINTA = hex("#0a1318"), LUZ = [-0.53, -0.7, 0.48];
export const soma = (a, b) => a.map((v, i) => v + b[i]), vezes = (a, k) => a.map((v) => v * k), entre = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

/** Um quadro quadrado. Os pés do boneco ficam na coluna "meio" e na linha "pe"; y cresce para baixo e z, para quem olha. */
export class Quadro {
  constructor(lado, meio, pe) {
    Object.assign(this, { lado, meio, pe });
    const n = lado * lado;
    this.z = new Float32Array(n).fill(-1e9);
    this.parte = new Uint8Array(n);
    this.tom = new Uint8Array(n);
    this.rampa = new Array(n);
    this.fixa = new Uint32Array(n);
  }
  ponto(x, y, z, parte, rampa, tom, fixa = 0) {
    const { lado } = this;
    x = Math.round(x + this.meio);
    y = Math.round(y + this.pe);
    if (x < 1 || y < 1 || x >= lado - 1 || y >= lado - 1) return;
    const i = y * lado + x;
    if (z <= this.z[i]) return;
    this.z[i] = z;
    this.parte[i] = parte;
    this.rampa[i] = rampa;
    this.tom[i] = clamp(tom, 0, 4);
    this.fixa[i] = fixa;
  }
  bola([cx, cy, cz], r, parte, rampa, escurece = 0) {
    for (let y = Math.round(cy - r); y <= Math.round(cy + r); y++)
      for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
        const dx = x - cx, dy = y - cy, d = dx * dx + dy * dy;
        if (d > r * r) continue;
        const dz = Math.sqrt(r * r - d), l = (dx * LUZ[0] + dy * LUZ[1] + dz * LUZ[2]) / r;
        this.ponto(x, y, cz + dz, parte, rampa, (l > 0.88 ? 0 : l > 0.5 ? 1 : l > 0.05 ? 2 : 3) + escurece);
      }
  }
  osso(a, b, ra, rb, parte, rampa, escurece) {
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.35));
    for (let k = 0; k <= n; k++) this.bola(entre(a, b, k / n), lerp(ra, rb, k / n), parte, rampa, escurece);
  }
  /** Junta tudo num desenho: tira pixels soltos, separa as partes e passa o contorno. */
  pronto() {
    const { lado, parte, tom, rampa, z, fixa } = this, t = new Tela(lado, lado), vizinhos = [-1, 1, -lado, lado];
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
    return t;
  }
}
