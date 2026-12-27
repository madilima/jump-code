package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.awt.image.BufferedImage;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.stream.IntStream;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

class CompanheiroTest {
    private static final List<Torre> MUNDOS = Torre.carregar();
    private static final Entrada NADA = new Entrada(false, false, false), DIREITA = new Entrada(false, true, false),
        ESQUERDA = new Entrada(true, false, false), PULO = new Entrada(false, false, true);

    private Jogador jogador;
    private Companheiro bicho;

    /** Uma fase desenhada de cima para baixo; as linhas de cima que faltarem ficam vazias. */
    private void fase(String... embaixo) {
        comecar(new Torre(List.of(tela("B", embaixo))));
    }

    private static List<String> tela(String emCima, String... embaixo) {
        List<String> tela = new ArrayList<>(List.of((emCima + VAZIO).substring(0, Torre.COLUNAS)));
        for (int i = embaixo.length + 1; i < Torre.LINHAS; i++) tela.add(VAZIO);
        for (String linha : embaixo) tela.add((linha + VAZIO).substring(0, Torre.COLUNAS));
        return tela;
    }

    private void comecar(Torre torre) {
        jogador = new Jogador(torre);
        bicho = new Companheiro(Bicho.BIT, torre, jogador);
    }

    private static final String CHAO = "#".repeat(Torre.COLUNAS), VAZIO = ".".repeat(Torre.COLUNAS);

    private void passar(int passos, Entrada entrada) {
        for (int i = 0; i < passos; i++) {
            jogador.passo(entrada);
            bicho.passo(jogador);
        }
    }

    private void pular(int carga, Entrada direcao) {
        passar(carga, PULO);
        passar(1, direcao);
        while (!jogador.noChao) passar(1, NADA);
    }

    private double longe() {
        return bicho.x - (jogador.x + Jogador.LARGURA / 2.0);
    }

    // ---- as imagens

    @Test
    void asFolhasTemTodosOsQuadrosDeCadaAcao() throws Exception {
        for (Bicho b : Bicho.values()) {
            BufferedImage folha = ImageIO.read(CompanheiroTest.class.getResource("/companheiros/" + b.especie + ".png"));
            Companheiro.Acao[] acoes = Companheiro.Acao.values();
            assertEquals(acoes.length * Bichos.LADO, folha.getHeight(), b + ": uma linha para cada ação");
            for (Companheiro.Acao acao : acoes) {
                for (int coluna = 0; coluna < folha.getWidth() / Bichos.LADO; coluna++) {
                    assertEquals(coluna < acao.quadros, temDesenho(folha, coluna, acao.ordinal()), b + ", " + acao + ", quadro " + (coluna + 1));
                }
            }
        }
    }

    private static boolean temDesenho(BufferedImage folha, int coluna, int linha) {
        for (int y = 0; y < Bichos.LADO; y++) {
            for (int x = 0; x < Bichos.LADO; x++) {
                if (folha.getRGB(coluna * Bichos.LADO + x, linha * Bichos.LADO + y) >>> 24 != 0) return true;
            }
        }
        return false;
    }

    // ---- na mesma plataforma

    @Test
    void sentaAoLadoDeQuemParouEDepoisDorme() {
        fase("....................P...................", CHAO);
        passar(240, NADA);
        assertEquals(Companheiro.Acao.SENTADO, bicho.acao());
        assertEquals(29, Math.abs(longe()), 0.01, "fica do lado, sem tapar o cavaleiro");
        assertEquals(longe() < 0 ? 1 : -1, bicho.olhando, "olha para o jogador");
        passar(15 * 60, NADA);
        assertTrue(bicho.dormindo());
        passar(60, DIREITA);
        assertFalse(bicho.dormindo(), "acorda quando o jogador sai andando");
    }

    @Test
    void vaiAtrasDeQuemAndaENaoDisputaLugarComQuemVira() {
        fase("....................P...................", CHAO);
        passar(200, NADA);
        passar(80, DIREITA);
        assertTrue(longe() < 0 && longe() > -50, "vem logo atrás, a " + longe());
        double onde = bicho.x;
        passar(15, ESQUERDA);
        assertTrue(bicho.x >= onde, "espera o jogador passar por ele");
        passar(90, ESQUERDA);
        assertTrue(longe() > 0 && longe() < 50, "e volta para trás dele, a " + longe());
    }

    @Test
    void naoSaiDeUmaPlataformaEstreita() {
        fase("..P.....................................", ".###....................................", "........................................", CHAO);
        passar(300, NADA);
        assertEquals(jogador.y, bicho.y);
        assertTrue(bicho.x >= 12 && bicho.x <= 48, "continua em cima dos três blocos, em " + bicho.x);
        double onde = bicho.x;
        passar(100, NADA);
        assertEquals(onde, bicho.x, "e fica quieto");
    }

    // ---- entre plataformas

    @Test
    void repeteOPuloDoJogadorEPousaNaMesmaPlataforma() {
        fase("..............######....................", "........................................", "........................................",
            "........................................", "........................................", "......P.................................", CHAO);
        passar(120, NADA);
        pular(26, DIREITA);
        assertEquals(6 * Torre.BLOCO + 12, jogador.y, "o jogador subiu");
        assertNotEquals(jogador.y, bicho.y, "ele ainda está no ar");
        passar(75, NADA);
        assertEquals(jogador.y, bicho.y, "e chega logo depois");
        assertEquals(29, Math.abs(longe()), 10);
    }

    @Test
    void naoPulaAtrasDeQuemVoltouParaOMesmoLugar() {
        fase("....................P...................", CHAO);
        passar(120, NADA);
        pular(4, NADA);
        passar(60, NADA);
        assertEquals(Torre.BLOCO, bicho.y);
        assertEquals(29, Math.abs(longe()), 14);
    }

    @Test
    void caiJuntoVariasFases() {
        comecar(new Torre(List.of(tela(".", CHAO), tela("."), tela("B", ".................P......................", "...............#####...................."))));
        passar(120, NADA);
        assertEquals(2, bicho.tela());
        passar(60, DIREITA);
        while (!jogador.noChao) passar(1, NADA);
        assertEquals(0, jogador.tela(), "o jogador passou direto pela fase do meio");
        passar(60, NADA);
        assertEquals(jogador.y, bicho.y);
        assertEquals(29, Math.abs(longe()), 14);
    }

    // ---- na torre de verdade

    /** Joga ao acaso em todas as fases dos três mundos. O companheiro nunca some, flutua nem entra na parede. */
    @Test
    void acompanhaQualquerSubida() {
        IntStream.range(0, 240).parallel().forEach(n -> new Passeio(n).jogar());
    }

    private static final class Passeio {
        final Random sorte;
        final Torre torre;
        final Jogador j;
        final Companheiro c;
        final String onde;
        int sozinho; // há quantos passos o jogador está parado e ele não chegou

        Passeio(int n) {
            sorte = new Random(n);
            torre = MUNDOS.get(n % MUNDOS.size());
            j = new Jogador(torre);
            int tela = n / MUNDOS.size() % torre.telas();
            j.x = torre.chao(tela).x();
            j.y = torre.chao(tela).y();
            c = new Companheiro(n % 2 == 0 ? Bicho.BIT : Bicho.BYTE, torre, j);
            onde = "partida " + n + ", a partir da fase " + torre.nome(torre.fase(tela), 0);
        }

        void jogar() {
            Set<Companheiro.Acao> vistas = EnumSet.noneOf(Companheiro.Acao.class);
            for (int lance = 0; lance < 60; lance++) {
                int direcao = sorte.nextInt(3) - 1;
                Entrada andar = new Entrada(direcao < 0, direcao > 0, false);
                if (sorte.nextInt(3) > 0) passo(sorte.nextInt(80), andar, vistas);
                if (sorte.nextInt(12) == 0) j.empurrar(sorte.nextBoolean() ? 1 : -1); // um inimigo
                passo(1 + sorte.nextInt(Jogador.CARGA_MAX), new Entrada(andar.esquerda(), andar.direita(), true), vistas);
                passo(1, andar, vistas);
                for (int i = 0; !j.noChao; i++) {
                    assertTrue(i < 3000, onde);
                    passo(1, NADA, vistas);
                }
                if (sorte.nextInt(4) == 0) descansar(vistas);
            }
            descansar(vistas);
            assertTrue(vistas.containsAll(Set.of(Companheiro.Acao.CORRENDO, Companheiro.Acao.PREPARANDO,
                Companheiro.Acao.SUBINDO, Companheiro.Acao.CAINDO)), onde + ": " + vistas);
        }

        /** O jogador para. O companheiro tem de chegar, e ficar quieto na mesma plataforma. */
        private void descansar(Set<Companheiro.Acao> vistas) {
            passo(420, NADA, vistas);
            String aqui = onde + ", com o jogador em " + j.x + ", " + j.y;
            assertEquals(j.y, c.y, aqui);
            assertTrue(Math.abs(c.x - j.x - Jogador.LARGURA / 2.0) <= 42, aqui + " e ele em " + c.x);
            double x = c.x;
            passo(20, NADA, vistas);
            assertEquals(x, c.x, aqui + ": não para quieto");
            assertEquals(Companheiro.Acao.SENTADO, c.acao() == Companheiro.Acao.PISCANDO ? Companheiro.Acao.SENTADO : c.acao(), aqui);
        }

        private void passo(int passos, Entrada entrada, Set<Companheiro.Acao> vistas) {
            for (int i = 0; i < passos; i++) {
                j.passo(entrada);
                c.passo(j);
                vistas.add(c.acao());
                String aqui = onde + ", com ele em " + c.x + ", " + c.y;
                double pulo = Math.hypot(c.x - c.antesX, c.y - c.antesY);
                assertTrue(pulo < 25, aqui + ": saltou " + pulo + " pixels de uma vez");
                assertFalse(torre.colide(c.x - 1, c.y + 1, 2, 12), aqui + ": dentro da parede");
                boolean noChao = c.acao() != Companheiro.Acao.SUBINDO && c.acao() != Companheiro.Acao.CAINDO;
                if (noChao) assertTrue(torre.colide(c.x - 9, c.y - 1, 18, 1), aqui + ": flutuando, " + c.acao());
            }
        }
    }
}
