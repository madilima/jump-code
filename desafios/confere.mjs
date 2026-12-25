// Confere os problemas dos chefes: roda cada resposta aceita na linguagem de verdade e compara o que ela mostra.
//   node desafios/confere.mjs           confere todos
//   node desafios/confere.mjs sql r     só os dessas linguagens
// Usa java, sqlite3, python3 (com pandas) e Rscript (com dplyr e ggplot2). O que não estiver instalado é pulado, com aviso.
//
// Em "prova", "saida" é o que o programa completo deve mostrar, e "modelo" é o que falta em volta do código do
// problema, que entra no lugar de @@. Quando o código não tem lacuna, a pergunta é o que ele mostra, e a saída de
// verdade é comparada com a própria resposta.

import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const LACUNA = "____";
const LINGUAGENS = {
  java: {
    arquivo: "Prova.java", comando: (a) => ["java", [a]],
    modelo: ["import java.util.*;", "import java.util.stream.*;", "public class Prova {", "    public static void main(String[] args) {", "@@", "    }", "}"],
  },
  sql: { arquivo: "prova.sql", comando: (a) => ["sqlite3", ["-bail", ":memory:", `.read '${a}'`]] },
  python: { arquivo: "prova.py", comando: (a) => ["python3", ["-I", a]], falta: /No module named '?(\w+)/ },
  r: { arquivo: "prova.R", comando: (a) => ["Rscript", ["--vanilla", a]], falta: /there is no package called .(\w+)/ },
};
const pasta = join(fileURLToPath(new URL(".", import.meta.url)), "../src/main/resources/desafios");
const temporaria = mkdtempSync(join(tmpdir(), "desafios-"));

const enxuto = (texto) => texto.split("\n").map((l) => l.trimEnd()).join("\n").trim();
/** Só os valores: sem colchetes, vírgulas, aspas e o [1] que o R põe na frente. O jogo compara do mesmo jeito. */
const valores = (texto) => texto.trim().replace(/^\[1\]/, "").replace(/[[\](),'"]/g, " ").replace(/\s+/g, " ").trim();

function rodar(linguagem, programa, nome) {
  const l = LINGUAGENS[linguagem], dir = mkdtempSync(join(temporaria, nome)), arquivo = join(dir, l.arquivo);
  writeFileSync(arquivo, programa);
  const [comando, argumentos] = l.comando(arquivo);
  return new Promise((fim) => execFile(comando, argumentos, { cwd: dir, timeout: 60000 }, (erro, saida, avisos) => {
    const falta = erro?.code === "ENOENT" ? comando : erro && avisos.match(l.falta ?? /$^/)?.[1];
    fim({ saida: enxuto(saida), falta, erro: erro && avisos.trim().split("\n").slice(-3).join("\n") });
  }));
}

const pedidas = process.argv.slice(2), tarefas = [];
for (const linguagem of Object.keys(LINGUAGENS)) {
  if (pedidas.length && !pedidas.includes(linguagem)) continue;
  JSON.parse(readFileSync(join(pasta, `${linguagem}.json`), "utf8")).forEach((d, i) => {
    const codigo = d.codigo.join("\n"), comLacuna = codigo.includes(LACUNA);
    for (const resposta of comLacuna ? d.respostas : [d.respostas[0]])
      tarefas.push(async () => {
        const modelo = (d.prova.modelo ?? LINGUAGENS[linguagem].modelo ?? ["@@"]).join("\n");
        const r = await rodar(linguagem, modelo.replace("@@", () => codigo.replace(LACUNA, () => resposta)), `${linguagem}${i}-`);
        const certo = comLacuna ? r.saida === d.prova.saida : d.respostas.every((x) => valores(x) === valores(r.saida));
        const onde = `${linguagem}.json, problema ${i + 1} (nível ${d.nivel}), resposta ${resposta}`;
        return r.falta ? { pulado: r.falta, onde } : { certo, onde, r, d };
      });
  });
}

const resultados = [];
await Promise.all(Array.from({ length: Math.max(2, cpus().length - 1) }, async () => {
  while (tarefas.length) resultados.push(await tarefas.shift()());
}));
rmSync(temporaria, { recursive: true });

const errados = resultados.filter((r) => !r.pulado && !r.certo), pulados = resultados.filter((r) => r.pulado);
for (const { onde, r, d } of errados) console.log(`ERRADO  ${onde}\n  esperava: ${d.prova.saida ?? d.respostas}\n  veio:     ${r.saida || r.erro}`);
for (const [falta, n] of Object.entries(pulados.reduce((t, r) => ({ ...t, [r.pulado]: (t[r.pulado] ?? 0) + 1 }), {}))) console.log(`PULEI ${n}: falta instalar ${falta}`);
console.log(`${resultados.length - errados.length - pulados.length} respostas certas, ${errados.length} erradas, ${pulados.length} puladas`);
process.exitCode = errados.length ? 1 : 0;
