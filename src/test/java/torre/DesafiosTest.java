package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;

/** Se as respostas estão certas quem diz é desafios/confere.mjs. Aqui se testa o que o jogo faz com elas. */
class DesafiosTest {
    private static final Desafios DESAFIOS = new Desafios(new Random(1));

    private static Desafio problema(Linguagem linguagem, String... codigo) {
        return new Desafio(linguagem, 1, "?", List.of(codigo), List.of("mean"), "", "");
    }

    private static Desafio com(Linguagem linguagem, String resposta, String... codigo) {
        return new Desafio(linguagem, 1, "?", List.of(codigo), List.of(resposta), "", "");
    }

    /** A pior luta que ainda se vence com uma arma só: todos os acertos que ela pode dar e um erro a menos que as vidas. */
    @Test
    void cadaChefeTemProblemasParaAPiorLutaSemRepetir() {
        Desafios desafios = new Desafios(new Random(3));
        for (Linguagem l : Linguagem.values()) {
            for (Chefe c : Chefe.values()) {
                int porRodada = Linguagem.values().length * c.porArma, rodadas = (c.golpes + porRodada - 1) / porRodada;
                int pior = Math.min(c.golpes, rodadas * c.porArma) + Duelo.VIDAS - 1;
                Set<Desafio> vistos = new HashSet<>();
                for (int i = 0; i < pior; i++) vistos.add(desafios.sortear(l, c.ordinal() + 1, vistos));
                assertEquals(pior, vistos.size(), l + ", " + c);
            }
        }
    }

    @Test
    void osProblemasCabemNaTela() {
        for (Desafio d : DESAFIOS.todos()) {
            String qual = d.linguagem() + ", nível " + d.nivel() + ": " + d.pergunta();
            assertTrue(TelaDoDuelo.sobra(d) >= 0, "o texto passa " + -TelaDoDuelo.sobra(d) + " pixels do fim da janela. " + qual);
            for (String linha : d.codigo()) {
                int cheia = d.respostas().stream().mapToInt(r -> linha.replace(Desafio.LACUNA, r).length()).max().orElseThrow();
                assertTrue(cheia < TelaDoDuelo.COLUNAS, "linha de código larga demais: " + linha);
                FonteTest.conferir(linha);
            }
            for (String r : d.respostas()) assertTrue(r.length() <= Duelo.RESPOSTA_MAX, qual);
            List.of(d.pergunta(), d.dica(), d.explicacao(), d.respostas().get(0)).forEach(FonteTest::conferir);
        }
    }

    @Test
    void asRespostasDoArquivoSaoAceitasDeVariosJeitos() {
        for (Desafio d : DESAFIOS.todos()) {
            assertTrue(d.codigo().stream().filter(l -> l.contains(Desafio.LACUNA)).count() <= 1, "só cabe uma lacuna: " + d.pergunta());
            for (String r : d.respostas()) {
                assertEquals(Desafio.Nota.CERTO, d.corrigir(r), r);
                assertEquals(Desafio.Nota.CERTO, d.corrigir("  " + r.replace(" - ", "-") + " "), r);
                for (String linha : d.codigo()) {
                    if (linha.contains(Desafio.LACUNA)) assertEquals(Desafio.Nota.CERTO, d.corrigir(linha.replace(Desafio.LACUNA, r)), r);
                }
            }
            for (String errada : List.of("banana", "4321", "@")) assertEquals(Desafio.Nota.ERRADO, d.corrigir(errada), d.pergunta());
        }
    }

    @Test
    void parentesesPontoEAspasNaoFazemDiferenca() {
        Desafio metodo = problema(Linguagem.PYTHON, "print(saltos.____())  # 5.0");
        for (String r : List.of("mean", "mean()", ".mean", ".mean()", "print(saltos.mean())")) assertEquals(Desafio.Nota.CERTO, metodo.corrigir(r), r);
        assertEquals(Desafio.Nota.ERRADO, metodo.corrigir("median"));

        Desafio texto = com(Linguagem.PYTHON, "left", "a.merge(b, how=\"____\")");
        for (String r : List.of("left", "\"left\"", "'left'", "“left”")) assertEquals(Desafio.Nota.CERTO, texto.corrigir(r), r);
    }

    @Test
    void maiusculasSoNaoImportamEmSql() {
        assertEquals(Desafio.Nota.CERTO, com(Linguagem.SQL, "GROUP BY", "____ reino;").corrigir("group  by"));
        assertEquals(Desafio.Nota.QUASE, problema(Linguagem.R, "____(x)").corrigir("Mean"));
        assertEquals(Desafio.Nota.QUASE, com(Linguagem.JAVA, "false", "System.out.println(a == b);").corrigir("False"));
    }

    @Test
    void oQueApareceNaTelaPodeVirComOuSemEnfeites() {
        Desafio lista = com(Linguagem.PYTHON, "[8, 9]", "print(notas[1:3])");
        for (String r : List.of("[8, 9]", "[8,9]", "8, 9", "8 9")) assertEquals(Desafio.Nota.CERTO, lista.corrigir(r), r);
        for (String r : List.of("89", "[8, 9, 10]", "9, 8")) assertEquals(Desafio.Nota.ERRADO, lista.corrigir(r), r);
        Desafio texto = com(Linguagem.R, "\"floresta\"", "fases[1]");
        for (String r : List.of("floresta", "\"floresta\"", "[1] \"floresta\"")) assertEquals(Desafio.Nota.CERTO, texto.corrigir(r), r);
    }

    @Test
    void separaOCodigoEmCoresSemPerderNada() {
        for (Desafio d : DESAFIOS.todos()) {
            for (String linha : d.codigo()) {
                StringBuilder junto = new StringBuilder();
                Sintaxe.separar(d.linguagem(), linha).forEach(t -> junto.append(t.texto()));
                assertEquals(linha, junto.toString());
            }
        }
        assertEquals(List.of(new Sintaxe.Trecho("how", Sintaxe.Tipo.NORMAL), new Sintaxe.Trecho("=", Sintaxe.Tipo.NORMAL),
            new Sintaxe.Trecho("\"", Sintaxe.Tipo.TEXTO), new Sintaxe.Trecho("____", Sintaxe.Tipo.LACUNA),
            new Sintaxe.Trecho("\"", Sintaxe.Tipo.TEXTO)), Sintaxe.separar(Linguagem.PYTHON, "how=\"____\""));
        assertEquals(new Sintaxe.Trecho("-- 15", Sintaxe.Tipo.COMENTARIO), Sintaxe.separar(Linguagem.SQL, "FROM d;  -- 15").get(5));
    }
}
