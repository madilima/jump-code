package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

/**
 * Explora todas as posições em que dá para ficar parado, tentando andar e
 * pular com cada carga e direção a partir de cada uma.
 */
class TorreVencivelTest {
    record Lugar(long x, long y) { }

    static final class Exploracao {
        final Map<Lugar, Set<Lugar>> vemDe = new HashMap<>();
        final Set<Lugar> chegadas = new HashSet<>();
        final Set<String> telas = new HashSet<>();
        final Set<Integer> pergaminhos = new HashSet<>();
        int maisAlta;
    }

    private static Lugar lugar(Jogador j) {
        return new Lugar(Math.round(j.x), Math.round(j.y));
    }

    /** "invencivel": um chefe de quem ninguém passa, ou null. Os outros não atrapalham. */
    static Exploracao explorar(Torre torre, boolean permiteQuique, Torre.Covil invencivel) {
        Exploracao e = new Exploracao();
        ArrayDeque<Jogador> fila = new ArrayDeque<>();
        Jogador inicio = new Jogador(torre);
        e.vemDe.put(lugar(inicio), new HashSet<>());
        fila.add(inicio);
        while (!fila.isEmpty()) {
            Jogador atual = fila.poll();
            e.telas.add(Torre.nome(atual.tela(), atual.lado()));
            e.maisAlta = Math.max(e.maisAlta, atual.tela());
            for (int i = 0; i < torre.pergaminhos().size(); i++) {
                if (atual.alcanca(torre.pergaminhos().get(i))) e.pergaminhos.add(i);
            }
            if (atual.chegou()) {
                e.chegadas.add(lugar(atual));
                continue;
            }
            List<Jogador> proximos = new ArrayList<>();
            if (invencivel != null && atual.noCovil(invencivel)) {
                proximos.add(arremessado(atual));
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

    private static Jogador arremessado(Jogador origem) {
        Jogador j = new Jogador(origem);
        j.arremessar(1);
        return cair(j, new Entrada(false, false, false));
    }

    @Test
    void daParaChegarNaBandeiraDeQualquerLugar() {
        Torre torre = Torre.carregar();
        Exploracao e = explorar(torre, true, null);
        assertFalse(e.chegadas.isEmpty(), "a bandeira é inalcançável");

        // De trás para frente a partir da bandeira: quem ficar de fora é um beco sem saída.
        Set<Lugar> vence = new HashSet<>(e.chegadas);
        ArrayDeque<Lugar> fila = new ArrayDeque<>(e.chegadas);
        while (!fila.isEmpty()) {
            for (Lugar origem : e.vemDe.get(fila.poll())) {
                if (vence.add(origem)) fila.add(origem);
            }
        }
        Set<Lugar> presos = new HashSet<>(e.vemDe.keySet());
        presos.removeAll(vence);
        assertTrue(presos.isEmpty(), "lugares sem saída: " + presos);
    }

    @Test
    void daParaEntrarEmTodasAsFasesESalasEPegarOsPergaminhos() {
        Torre torre = Torre.carregar();
        Exploracao e = explorar(torre, true, null);
        for (int tela = 0; tela < torre.telas(); tela++) {
            for (int lado = -1; lado <= 1; lado++) {
                if (!torre.existe(tela, lado)) continue;
                assertTrue(e.telas.contains(Torre.nome(tela, lado)), "não dá para entrar em " + Torre.nome(tela, lado));
            }
        }
        assertEquals(torre.pergaminhos().size(), e.pergaminhos.size(), "pergaminhos fora do alcance");
    }

    @Test
    void precisaQuicarNaParedeParaVencer() {
        assertTrue(explorar(Torre.carregar(), false, null).chegadas.isEmpty());
    }

    @Test
    void haUmChefeACadaTresFasesENaoDaParaPassarSemVencer() {
        Torre torre = Torre.carregar();
        assertEquals(torre.telas() / 3, torre.covis().size(), "chefes");
        for (int i = 0; i < torre.covis().size(); i++) {
            Torre.Covil covil = torre.covis().get(i);
            assertEquals(3 * i + 2, covil.tela(), "a fase do " + (i + 1) + "º chefe, contando de 0");
            Exploracao e = explorar(torre, true, covil);
            assertEquals(covil.tela(), e.maisAlta, "dá para passar da fase " + (covil.tela() + 1) + " sem vencer o chefe");
            assertTrue(e.chegadas.isEmpty(), "dá para chegar à bandeira sem vencer o chefe " + (i + 1));
        }
    }

    @Test
    void quemEArremessadoCaiForaDoCovil() {
        Torre torre = Torre.carregar();
        for (Torre.Covil covil : torre.covis()) {
            for (double x = covil.x0() - Jogador.LARGURA + 1; x < covil.x1(); x++) {
                Jogador j = new Jogador(torre);
                j.x = x;
                j.y = covil.y();
                if (torre.colide(x, j.y, Jogador.LARGURA, Jogador.ALTURA)) continue;
                assertFalse(arremessado(j).noCovil(covil), "volta para o chefe da fase " + (covil.tela() + 1) + ", de x=" + x);
            }
        }
    }
}
