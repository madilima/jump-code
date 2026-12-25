package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.BiPredicate;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/**
 * Explora todas as posições em que dá para ficar parado, tentando andar e pular com cada carga e direção a partir de
 * cada uma, e levando um tranco em cada lugar que um inimigo alcança. As perguntas sobre a torre se respondem depois,
 * seguindo só os caminhos que interessam a cada uma.
 */
class TorreVencivelTest {
    private static final List<Torre> MUNDOS = Torre.carregar();
    private static List<Exploracao> tudo;

    /** Depois de um tranco, quantos passos leva até poder levar outro, com alguma folga para menos. */
    private static final int PROTEGIDO = 75;

    record Lugar(long x, long y) { }

    /** Por que o jogador foi parar em outro lugar: porque quis, por causa de um inimigo ou por causa de um chefe. */
    enum Motivo { QUIS, TRANCO, ARREMESSO }

    record Caminho(Lugar para, Motivo motivo, boolean quicou) { }

    static final class Exploracao {
        final Map<Lugar, Set<Caminho>> saidas = new HashMap<>();
        final Map<Lugar, Torre.Covil> covis = new HashMap<>();
        final Set<Lugar> chegadas = new HashSet<>();
        final Set<String> telas = new HashSet<>();
        final Set<Integer> pergaminhos = new HashSet<>();
        Lugar inicio;

        /** Aonde dá para chegar a partir do começo do mundo, só por certos caminhos. */
        Set<Lugar> alcance(BiPredicate<Lugar, Caminho> vale) {
            Set<Lugar> visto = new HashSet<>(Set.of(inicio));
            ArrayDeque<Lugar> fila = new ArrayDeque<>(visto);
            while (!fila.isEmpty()) {
                Lugar de = fila.poll();
                for (Caminho c : saidas.get(de)) if (vale.test(de, c) && visto.add(c.para)) fila.add(c.para);
            }
            return visto;
        }
    }

    /** Não pode ser feito ao criar a classe: as outras threads esperariam por ela, e ela por elas. */
    @BeforeAll
    static void explorarOsMundos() {
        tudo = MUNDOS.stream().map(TorreVencivelTest::explorar).toList();
    }

    private static Lugar lugar(Jogador j) {
        return new Lugar(Math.round(j.x), Math.round(j.y));
    }

    private static Exploracao explorar(Torre torre) {
        Exploracao e = new Exploracao();
        List<double[]> zonas = torre.ninhos().stream().map(n -> new Inimigo(torre, n).zona()).toList();
        Jogador inicio = new Jogador(torre);
        e.inicio = lugar(inicio);
        Map<Lugar, Jogador> novos = Map.of(e.inicio, inicio);
        while (!novos.isEmpty()) {
            Map<Lugar, Jogador> seguintes = new HashMap<>();
            for (Map.Entry<Lugar, Jogador> n : novos.entrySet()) anotar(e, torre, n.getKey(), n.getValue());
            List<Map.Entry<Lugar, Map<Caminho, Jogador>>> passos = novos.entrySet().parallelStream()
                .map(n -> Map.entry(n.getKey(), e.chegadas.contains(n.getKey()) ? Map.<Caminho, Jogador>of()
                    : saidas(n.getValue(), e.covis.get(n.getKey()), zonas))).toList();
            for (var p : passos) {
                e.saidas.put(p.getKey(), Set.copyOf(p.getValue().keySet()));
                p.getValue().forEach((caminho, j) -> seguintes.putIfAbsent(caminho.para, j));
            }
            seguintes.keySet().removeAll(e.saidas.keySet());
            novos = seguintes;
        }
        return e;
    }

    private static void anotar(Exploracao e, Torre torre, Lugar onde, Jogador j) {
        e.telas.add(torre.nome(j.tela(), j.lado()));
        for (int i = 0; i < torre.pergaminhos().size(); i++) {
            if (j.alcanca(torre.pergaminhos().get(i))) e.pergaminhos.add(i);
        }
        for (Torre.Covil c : torre.covis()) if (j.noCovil(c)) e.covis.put(onde, c);
        if (j.chegou() || j.noPortal()) e.chegadas.add(onde);
    }

    /** Tudo o que pode acontecer com quem está parado aqui, até parar em outro lugar. */
    private static Map<Caminho, Jogador> saidas(Jogador atual, Torre.Covil covil, List<double[]> zonas) {
        Map<Caminho, Jogador> saidas = new HashMap<>();
        if (covil != null) chegar(saidas, atual, arremessado(atual, covil), Motivo.ARREMESSO);
        levarTrancos(saidas, atual, atual, zonas, 1);
        for (int dir = -1; dir <= 1; dir++) {
            Entrada solto = new Entrada(dir < 0, dir > 0, false), segurando = new Entrada(dir < 0, dir > 0, true);
            if (dir != 0) cair(saidas, atual, new Jogador(atual), solto, zonas);
            for (int carga = 1; carga <= Jogador.CARGA_MAX; carga++) {
                Jogador j = new Jogador(atual);
                for (int i = 0; i < carga; i++) j.passo(segurando);
                cair(saidas, atual, j, solto, zonas);
            }
        }
        return saidas;
    }

    private static void chegar(Map<Caminho, Jogador> saidas, Jogador de, Jogador j, Motivo motivo) {
        saidas.putIfAbsent(new Caminho(lugar(j), motivo, j.quiques > de.quiques), j);
    }

    private static void cair(Map<Caminho, Jogador> saidas, Jogador de, Jogador j, Entrada primeira, List<double[]> zonas) {
        j.passo(primeira);
        for (int n = 0; !j.noChao; n++) {
            if (n % 2 == 0) levarTrancos(saidas, de, j, zonas, 1);
            j.passo(NADA);
        }
        chegar(saidas, de, j, Motivo.QUIS);
    }

    /** Se um inimigo pode estar aqui, ele empurra para um lado ou para o outro. Numa queda longa, outro pode vir depois. */
    private static void levarTrancos(Map<Caminho, Jogador> saidas, Jogador de, Jogador j, List<double[]> zonas, int vez) {
        if (!perigoso(j, zonas)) return;
        for (int lado = -1; lado <= 1; lado += 2) {
            Jogador k = new Jogador(j);
            k.empurrar(lado);
            k.passo(NADA);
            for (int n = 0; !k.noChao; n++) {
                if (vez < 3 && n >= PROTEGIDO && n % 8 == 0) levarTrancos(saidas, de, k, zonas, vez + 1);
                k.passo(NADA);
            }
            chegar(saidas, de, k, Motivo.TRANCO);
        }
    }

    private static boolean perigoso(Jogador j, List<double[]> zonas) {
        for (double[] z : zonas) {
            if (j.x < z[2] && j.x + Jogador.LARGURA > z[0] && j.y < z[3] && j.y + Jogador.ALTURA > z[1]) return true;
        }
        return false;
    }

    private static final Entrada NADA = new Entrada(false, false, false);

    private static Jogador arremessado(Jogador origem, Torre.Covil covil) {
        Jogador j = new Jogador(origem);
        j.arremessar(covil);
        do j.passo(NADA); while (!j.noChao);
        return j;
    }

    @Test
    void daParaChegarAoFimDeCadaMundoDeQualquerLugar() {
        for (Torre torre : MUNDOS) {
            Exploracao e = tudo.get(torre.mundo() - 1);
            assertFalse(e.chegadas.isEmpty(), "o fim do mundo " + torre.mundo() + " é inalcançável");

            // De trás para frente a partir do fim, sem contar com a ajuda de um tranco: quem ficar de fora é um beco sem saída.
            Map<Lugar, List<Lugar>> vemDe = new HashMap<>();
            e.saidas.forEach((de, caminhos) -> caminhos.stream().filter(c -> c.motivo == Motivo.QUIS)
                .forEach(c -> vemDe.computeIfAbsent(c.para, l -> new ArrayList<>()).add(de)));
            Set<Lugar> vence = new HashSet<>(e.chegadas);
            ArrayDeque<Lugar> fila = new ArrayDeque<>(e.chegadas);
            while (!fila.isEmpty()) {
                for (Lugar origem : vemDe.getOrDefault(fila.poll(), List.of())) {
                    if (vence.add(origem)) fila.add(origem);
                }
            }
            Set<Lugar> presos = new HashSet<>(e.saidas.keySet());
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
            for (Lugar l : tudo.get(torre.mundo() - 1).saidas.keySet()) {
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
            Exploracao e = tudo.get(torre.mundo() - 1);
            Set<Lugar> semQuicar = e.alcance((de, c) -> c.motivo == Motivo.QUIS && !c.quicou);
            assertTrue(semQuicar.stream().noneMatch(e.chegadas::contains), "o mundo " + torre.mundo() + " dá para vencer sem quicar");
        }
    }

    @Test
    void haUmChefeACadaTresFasesENaoDaParaPassarSemVencer() {
        for (Torre torre : MUNDOS) {
            List<Integer> fases = new ArrayList<>();
            for (int tela = 2; tela < torre.telas(); tela += 3) fases.add(tela);
            if (torre.portal() != null) fases.add(torre.telas() - 1); // o chefe final guarda o portal
            assertEquals(fases, torre.covis().stream().map(Torre.Covil::tela).toList(), "as fases com chefe, contando de 0");
            for (Torre.Covil covil : torre.covis()) semPassar(torre, covil);
        }
    }

    /** Este chefe arremessa todo mundo; os outros não atrapalham. */
    private static void semPassar(Torre torre, Torre.Covil covil) {
        Exploracao e = tudo.get(torre.mundo() - 1);
        Set<Lugar> alcance = e.alcance((de, c) -> c.motivo == Motivo.ARREMESSO == covil.equals(e.covis.get(de)));
        long maisAlta = alcance.stream().mapToLong(l -> l.y() / Torre.ALTURA_TELA).max().orElseThrow();
        String fase = torre.nome(covil.tela(), 0);
        assertEquals(covil.tela(), maisAlta, "dá para passar da fase " + fase + " sem vencer o chefe");
        if (torre.bandeira() != null) {
            assertTrue(alcance.stream().noneMatch(e.chegadas::contains), "dá para chegar à bandeira sem vencer o chefe da fase " + fase);
        }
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
