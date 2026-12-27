package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/** As perguntas sobre cada mundo inteiro se respondem seguindo os caminhos que a Exploracao encontra nele. */
class TorreVencivelTest {
    private static final List<Torre> MUNDOS = Torre.carregar();
    /** Os mundos de subir. Na arena da chefe final, o caminho é o das lâmpadas: veja LutaFinalTest. */
    private static final List<Torre> SUBIDAS = MUNDOS.stream().filter(t -> t.chefeFinal() < 0).toList();
    private static List<Exploracao> tudo;

    /** Não pode ser feito ao criar a classe: as outras threads esperariam por ela, e ela por elas. */
    @BeforeAll
    static void explorarOsMundos() {
        tudo = MUNDOS.stream().map(Exploracao::new).toList();
    }

    @Test
    void daParaChegarAoFimDeCadaMundoDeQualquerLugar() {
        for (Torre torre : MUNDOS) {
            Exploracao e = tudo.get(torre.mundo() - 1);
            assertFalse(e.chegadas.isEmpty(), "o fim do mundo " + torre.mundo() + " é inalcançável");
            Set<Exploracao.Lugar> presos = new HashSet<>(e.saidas.keySet());
            presos.removeAll(e.chegamA(e.chegadas));
            assertTrue(presos.isEmpty(), "lugares sem saída no mundo " + torre.mundo() + ": " + presos);
        }
    }

    @Test
    void daParaEntrarEmTodasAsFasesESalasEPegarOsPergaminhos() {
        for (Torre torre : MUNDOS) {
            Exploracao e = tudo.get(torre.mundo() - 1);
            for (int tela = 0; tela < torre.telas(); tela++) {
                for (int lado = -1; lado <= 1; lado++) {
                    int fase = torre.fase(tela);
                    if (torre.existe(tela, lado)) assertTrue(e.telas.contains(tela + "/" + lado),
                        "não dá para entrar em " + torre.nome(fase, lado) + ", andar " + (tela - torre.primeira(fase) + 1));
                }
            }
            assertEquals(torre.pergaminhos().size(), e.pergaminhos.size(), "pergaminhos fora do alcance no mundo " + torre.mundo());
        }
    }

    @Test
    void quemParaEstaEmCimaDeAlgumaCoisa() {
        for (Torre torre : MUNDOS) {
            for (Exploracao.Lugar l : tudo.get(torre.mundo() - 1).saidas.keySet()) {
                int linha = l.y() / Torre.BLOCO - 1, pes = 0;
                for (int x = l.x(); x < l.x() + Jogador.LARGURA; x++) if (torre.solido(Math.floorDiv(x, Torre.BLOCO), linha)) pes++;
                assertTrue(pes >= Jogador.APOIO, "parado no ar no mundo " + torre.mundo() + ", em " + l);
            }
        }
    }

    @Test
    void precisaQuicarNaParedeParaVencer() {
        for (Torre torre : SUBIDAS) {
            Exploracao e = tudo.get(torre.mundo() - 1);
            Set<Exploracao.Lugar> semQuicar = e.alcance((de, c) -> c.motivo() == Exploracao.Motivo.QUIS && !c.quicou());
            assertTrue(semQuicar.stream().noneMatch(e.chegadas::contains), "o mundo " + torre.mundo() + " dá para vencer sem quicar");
        }
    }

    @Test
    void osPulosPedemMaisPontariaACadaMundoAPartirDoTerceiro() {
        // A folga de um pulo é quantas forças seguidas acertam. As muito grandes contam como 12: ali ninguém erra.
        double maisDificil = Double.MAX_VALUE;
        for (Torre torre : SUBIDAS) {
            Exploracao e = tudo.get(torre.mundo() - 1);
            List<Integer> folgas = e.caminhoMaisFacil(e.chegadas).stream().map(Exploracao.Pulo::folga).toList();
            double media = folgas.stream().mapToInt(f -> Math.min(f, 12)).average().orElseThrow();
            int mundo = torre.mundo(), menor = folgas.stream().mapToInt(f -> f).min().orElseThrow();
            String quais = "no mundo " + mundo + ", com folga média " + media + ": " + folgas;
            assertTrue(menor >= (mundo <= 2 ? 5 : 3), "um pulo pede pontaria demais " + quais);
            if (mundo > 2) assertTrue(media < maisDificil, "os pulos deviam ser mais difíceis que os de antes " + quais);
            maisDificil = Math.min(maisDificil, media);
        }
    }

    @Test
    void haUmChefeACadaTresFasesENaoDaParaPassarSemVencer() {
        for (Torre torre : SUBIDAS) {
            Set<Integer> fases = new TreeSet<>();
            for (int fase = 2; fase < torre.fases(); fase += 3) fases.add(fase);
            fases.add(torre.fases() - 1); // o do alto do mundo guarda o portal
            assertEquals(List.copyOf(fases), torre.covis().stream().map(c -> torre.fase(c.tela())).toList(), "as fases com chefe, contando de 0");
            for (Torre.Covil covil : torre.covis()) semPassar(torre, covil);
        }
    }

    /** Este chefe arremessa todo mundo; os outros não atrapalham. */
    private static void semPassar(Torre torre, Torre.Covil covil) {
        Exploracao e = tudo.get(torre.mundo() - 1);
        Set<Exploracao.Lugar> alcance = e.alcance((de, c) -> c.motivo() == Exploracao.Motivo.ARREMESSO == covil.equals(e.covis.get(de)));
        int maisAlta = alcance.stream().mapToInt(l -> l.y() / Torre.ALTURA_TELA).max().orElseThrow();
        String fase = torre.nome(torre.fase(covil.tela()), 0);
        assertEquals(covil.tela(), maisAlta, "dá para passar da fase " + fase + " sem vencer o chefe");
    }

    @Test
    void quemEArremessadoCaiForaDoCovil() {
        for (Torre torre : MUNDOS) {
            for (Torre.Covil covil : torre.covis()) {
                for (double x = covil.x0() - Jogador.LARGURA + 1; x < covil.x1(); x++) {
                    Jogador j = new Jogador(torre);
                    j.x = x;
                    j.y = covil.y();
                    if (torre.colide(x, j.y, Jogador.LARGURA, Jogador.ALTURA)) continue;
                    String fase = torre.nome(torre.fase(covil.tela()), 0);
                    assertFalse(Exploracao.arremessado(j, covil).noCovil(covil), "volta para o chefe da fase " + fase + ", de x=" + x);
                }
            }
        }
    }
}
