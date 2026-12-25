package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/**
 * Explora todas as posições em que dá para ficar parado, tentando andar e
 * pular com cada carga e direção a partir de cada uma.
 */
class TorreVencivelTest {
    private static final List<Torre> MUNDOS = Torre.carregar();
    private static List<Exploracao> tudo;

    record Lugar(long x, long y) { }

    static final class Exploracao {
        final Map<Lugar, Set<Lugar>> vemDe = new HashMap<>();
        final Set<Lugar> chegadas = new HashSet<>();
        final Set<String> telas = new HashSet<>();
        final Set<Integer> pergaminhos = new HashSet<>();
        int maisAlta;
    }

    /** Não pode ser feito ao criar a classe: as outras threads esperariam por ela, e ela por elas. */
    @BeforeAll
    static void explorarOsMundos() {
        tudo = MUNDOS.parallelStream().map(t -> explorar(t, true, null)).toList();
    }

    private static Lugar lugar(Jogador j) {
        return new Lugar(Math.round(j.x), Math.round(j.y));
    }

    /** "invencivel": um chefe de quem ninguém passa, ou null. Os outros não atrapalham. */
    private static Exploracao explorar(Torre torre, boolean permiteQuique, Torre.Covil invencivel) {
        Exploracao e = new Exploracao();
        ArrayDeque<Jogador> fila = new ArrayDeque<>();
        Jogador inicio = new Jogador(torre);
        e.vemDe.put(lugar(inicio), new HashSet<>());
        fila.add(inicio);
        while (!fila.isEmpty()) {
            Jogador atual = fila.poll();
            e.telas.add(torre.nome(atual.tela(), atual.lado()));
            e.maisAlta = Math.max(e.maisAlta, atual.tela());
            for (int i = 0; i < torre.pergaminhos().size(); i++) {
                if (atual.alcanca(torre.pergaminhos().get(i))) e.pergaminhos.add(i);
            }
            if (atual.chegou() || atual.noPortal()) {
                e.chegadas.add(lugar(atual));
                continue;
            }
            List<Jogador> proximos = new ArrayList<>();
            if (invencivel != null && atual.noCovil(invencivel)) {
                proximos.add(arremessado(atual, invencivel));
            } else {
                for (int dir = -1; dir <= 1; dir++) {
                    Entrada solto = new Entrada(dir < 0, dir > 0, false);
                    Entrada segurando = new Entrada(dir < 0, dir > 0, true);
                    if (dir != 0) proximos.add(cair(atual, solto));
                    for (int carga = 1; carga <= Jogador.CARGA_MAX; carga++) {
                        Jogador j = new Jogador(atual);
                        for (int i = 0; i < carga; i++) j.passo(segurando);
                        proximos.add(cair(j, solto));
                    }
                }
            }
            for (Jogador j : proximos) {
                if (!permiteQuique && j.quiques > atual.quiques) continue;
                Set<Lugar> origens = e.vemDe.get(lugar(j));
                if (origens == null) {
                    origens = new HashSet<>();
                    e.vemDe.put(lugar(j), origens);
                    fila.add(j);
                }
                origens.add(lugar(atual));
            }
        }
        return e;
    }

    private static Jogador cair(Jogador origem, Entrada primeira) {
        Jogador j = new Jogador(origem);
        j.passo(primeira);
        while (!j.noChao) j.passo(new Entrada(false, false, false));
        return j;
    }

    private static Jogador arremessado(Jogador origem, Torre.Covil covil) {
        Jogador j = new Jogador(origem);
        j.arremessar(covil);
        return cair(j, new Entrada(false, false, false));
    }

    @Test
    void daParaChegarAoFimDeCadaMundoDeQualquerLugar() {
        for (Torre torre : MUNDOS) {
            Exploracao e = tudo.get(torre.mundo() - 1);
            assertFalse(e.chegadas.isEmpty(), "o fim do mundo " + torre.mundo() + " é inalcançável");

            // De trás para frente a partir do fim: quem ficar de fora é um beco sem saída.
            Set<Lugar> vence = new HashSet<>(e.chegadas);
            ArrayDeque<Lugar> fila = new ArrayDeque<>(e.chegadas);
            while (!fila.isEmpty()) {
                for (Lugar origem : e.vemDe.get(fila.poll())) {
                    if (vence.add(origem)) fila.add(origem);
                }
            }
            Set<Lugar> presos = new HashSet<>(e.vemDe.keySet());
            presos.removeAll(vence);
            assertTrue(presos.isEmpty(), "lugares sem saída no mundo " + torre.mundo() + ": " + presos);
        }
    }

    @Test
    void daParaEntrarEmTodasAsFasesESalasEPegarOsPergaminhos() {
        for (Torre torre : MUNDOS) {
            Exploracao e = tudo.get(torre.mundo() - 1);
            for (int tela = 0; tela < torre.telas(); tela++) {
                for (int lado = -1; lado <= 1; lado++) {
                    if (!torre.existe(tela, lado)) continue;
                    assertTrue(e.telas.contains(torre.nome(tela, lado)), "não dá para entrar em " + torre.nome(tela, lado));
                }
            }
            assertEquals(torre.pergaminhos().size(), e.pergaminhos.size(), "pergaminhos fora do alcance no mundo " + torre.mundo());
        }
    }

    @Test
    void quemParaEstaEmCimaDeAlgumaCoisa() {
        for (Torre torre : MUNDOS) {
            for (Lugar l : tudo.get(torre.mundo() - 1).vemDe.keySet()) {
                int linha = (int) l.y() / Torre.BLOCO - 1, pes = 0;
                for (long x = l.x(); x < l.x() + Jogador.LARGURA; x++) {
                    if (torre.solido((int) Math.floorDiv(x, (long) Torre.BLOCO), linha)) pes++;
                }
                assertTrue(pes >= Jogador.APOIO, "parado no ar no mundo " + torre.mundo() + ", em " + l);
            }
        }
    }

    @Test
    void precisaQuicarNaParedeParaVencer() {
        for (Torre torre : MUNDOS) {
            assertTrue(explorar(torre, false, null).chegadas.isEmpty(), "o mundo " + torre.mundo() + " dá para vencer sem quicar");
        }
    }

    @Test
    void haUmChefeACadaTresFasesENaoDaParaPassarSemVencer() {
        MUNDOS.stream().flatMap(t -> t.covis().stream().map(c -> Map.entry(t, c))).parallel().forEach(e -> semPassar(e.getKey(), e.getValue()));
        for (Torre torre : MUNDOS) {
            List<Integer> fases = new ArrayList<>();
            for (int tela = 2; tela < torre.telas(); tela += 3) fases.add(tela);
            if (torre.portal() != null) fases.add(torre.telas() - 1); // o chefe final guarda o portal
            assertEquals(fases, torre.covis().stream().map(Torre.Covil::tela).toList(), "as fases com chefe, contando de 0");
        }
    }

    private static void semPassar(Torre torre, Torre.Covil covil) {
        Exploracao e = explorar(torre, true, covil);
        String fase = torre.nome(covil.tela(), 0);
        assertEquals(covil.tela(), e.maisAlta, "dá para passar da fase " + fase + " sem vencer o chefe");
        if (torre.bandeira() != null) assertTrue(e.chegadas.isEmpty(), "dá para chegar à bandeira sem vencer o chefe da fase " + fase);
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
                    assertFalse(arremessado(j, covil).noCovil(covil), "volta para o chefe da fase " + torre.nome(covil.tela(), 0) + ", de x=" + x);
                }
            }
        }
    }
}
