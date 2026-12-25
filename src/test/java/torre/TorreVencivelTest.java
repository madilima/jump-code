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
        final Set<Integer> telas = new HashSet<>();
    }

    private static Lugar lugar(Jogador j) {
        return new Lugar(Math.round(j.x), Math.round(j.y));
    }

    static Exploracao explorar(Torre torre, boolean permiteQuique) {
        Exploracao e = new Exploracao();
        ArrayDeque<Jogador> fila = new ArrayDeque<>();
        Jogador inicio = new Jogador(torre);
        e.vemDe.put(lugar(inicio), new HashSet<>());
        fila.add(inicio);
        while (!fila.isEmpty()) {
            Jogador atual = fila.poll();
            e.telas.add(atual.tela());
            if (atual.chegou()) {
                e.chegadas.add(lugar(atual));
                continue;
            }
            List<Jogador> proximos = new ArrayList<>();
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

    @Test
    void daParaChegarNaBandeiraDeQualquerLugar() {
        Torre torre = Torre.carregar();
        Exploracao e = explorar(torre, true);
        assertEquals(torre.telas(), e.telas.size(), "telas alcançadas: " + e.telas);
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
    void precisaQuicarNaParedeParaVencer() {
        assertTrue(explorar(Torre.carregar(), false).chegadas.isEmpty());
    }
}
