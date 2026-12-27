package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.awt.image.BufferedImage;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

class CombateTest {
    private static final List<Torre> MUNDOS = Torre.carregar();
    private static final Entrada NADA = new Entrada(false, false, false), DIREITA = new Entrada(false, true, false),
        PULO = new Entrada(false, false, true);
    private static final double CHAO = Torre.BLOCO;

    private final Progresso progresso = new Progresso(MUNDOS);
    private final Combate combate = new Combate(progresso);
    private Jogador jogador;

    /** Uma sala só com chão, o jogador numa coluna e inimigos em outras: "g20" é uma gosma na coluna 20, a partir de 0. */
    private void sala(int coluna, String... inimigos) {
        sala(1, coluna, 1, inimigos);
    }

    /** Uma sala de um certo mundo, com os inimigos algumas linhas acima do chão. */
    private void sala(int mundo, int coluna, int altura, String... inimigos) {
        char[] linha = ".".repeat(Torre.COLUNAS).toCharArray();
        linha[coluna] = 'P';
        char[] noAr = altura == 1 ? linha : ".".repeat(Torre.COLUNAS).toCharArray();
        for (String i : inimigos) noAr[Integer.parseInt(i.substring(1))] = i.charAt(0);
        List<String> tela = new ArrayList<>();
        for (int i = 0; i < Torre.LINHAS - 2; i++) tela.add(".".repeat(Torre.COLUNAS));
        tela.set(0, "B" + ".".repeat(Torre.COLUNAS - 1));
        tela.add(new String(linha));
        tela.add("#".repeat(Torre.COLUNAS));
        if (altura > 1) tela.set(Torre.LINHAS - 1 - altura, new String(noAr));
        Torre torre = new Torre(mundo, List.of(tela));
        jogador = new Jogador(torre);
        combate.entrar(torre);
    }

    private void passar(int passos, Entrada entrada) {
        for (int i = 0; i < passos; i++) {
            jogador.passo(combate.segurar(entrada, jogador));
            combate.passo(jogador);
        }
    }

    private Inimigo inimigo(int n) {
        return combate.inimigos().get(n);
    }

    /** Põe o jogador de frente para um inimigo, a esta distância do meio dele. */
    private void deFrente(int n, double distancia) {
        jogador.x = inimigo(n).x - distancia - Jogador.LARGURA / 2.0;
        jogador.olhando = distancia > 0 ? 1 : -1;
    }

    private void ganhar(int chefe) {
        progresso.vencer(chefe);
        combate.venceuChefe(chefe);
    }

    // ---- as criaturas

    @Test
    void asFolhasTemOsQuadrosQueOJogoEspera() throws Exception {
        for (Especie e : Especie.values()) conferir("inimigos/" + e.imagem, e.quadros, Criaturas.CORES);
        for (Efeito e : Efeito.values()) conferir("efeitos/" + e.imagem, e.quadros, e == Efeito.ORBE ? 3 : 1);
        for (Poder p : Poder.values()) List.of(p.nome, p.efeito).forEach(FonteTest::conferir);
    }

    private static void conferir(String nome, Quadros q, int fileiras) throws Exception {
        BufferedImage folha = ImageIO.read(CombateTest.class.getResource("/" + nome + ".png"));
        assertEquals(q.quantos() * q.largura(), folha.getWidth(), nome);
        assertEquals(fileiras * q.altura(), folha.getHeight(), nome);
        assertTrue(q.meio() > 0 && q.meio() < q.largura() && q.base() >= 0 && q.base() < q.altura(), nome);
    }

    @Test
    void cadaFaseTemInimigosLongeDosLugaresImportantes() {
        for (Torre torre : MUNDOS) {
            if (torre.chefeFinal() >= 0) {
                assertTrue(torre.ninhos().isEmpty(), "na arena, a chefe final luta sozinha");
                continue;
            }
            List<Integer> comInimigo = torre.ninhos().stream().map(Torre.Ninho::tela).distinct().sorted().toList();
            assertEquals(torre.telas(), comInimigo.size(), "o mundo " + torre.mundo() + " tem andares sem inimigos");
            for (Torre.Ninho n : torre.ninhos()) {
                double[] z = new Inimigo(torre, n).perigo();
                String onde = n.especie() + " da fase " + torre.nome(torre.fase(n.tela()), 0);
                assertEquals(n.tela(), (int) (z[1] + 3) / Torre.ALTURA_TELA, onde + " desce para outra tela");
                assertEquals(n.tela(), (int) (z[3] - 1) / Torre.ALTURA_TELA, onde + " sobe para outra tela");
                for (Torre.Covil c : torre.covis()) assertFalse(alcanca(z, c.x0(), c.x1(), c.y()), onde + " alcança o chefe");
                for (Torre.Ponto p : new Torre.Ponto[] {torre.inicio(), torre.bandeira(), torre.portal()}) {
                    if (p != null) assertFalse(alcanca(z, p.x() - 30, p.x() + 40, p.y()), onde + " alcança o começo ou o fim do mundo");
                }
            }
        }
    }

    /** Se a zona encosta em alguém de pé entre x0 e x1, na altura y. */
    private static boolean alcanca(double[] z, double x0, double x1, double y) {
        return z[0] < x1 && z[2] > x0 && z[1] < y + Jogador.ALTURA && z[3] > y;
    }

    @Test
    void nenhumInimigoSaiDoPedacoQueGuarda() {
        // É com isso que o teste da torre conta para saber onde alguém pode levar um tranco.
        Random sorte = new Random(7);
        for (Torre torre : MUNDOS) {
            for (Torre.Ninho n : torre.ninhos()) {
                Inimigo i = new Inimigo(torre, n);
                double[] z = i.zona();
                Jogador j = new Jogador(torre);
                for (int passo = 0; passo < 6000; passo++) {
                    if (passo % 90 == 0) {
                        j.x = sorte.nextInt(Torre.LARGURA - Jogador.LARGURA);
                        j.y = n.tela() * Torre.ALTURA_TELA + sorte.nextInt(Torre.ALTURA_TELA);
                    }
                    if (passo % 400 == 399 && !i.ferir(1, passo % 800 < 400 ? 1 : -1)) i.congelar();
                    i.passo(j);
                    double[] c = i.corpo();
                    assertTrue(c[0] >= z[0] && c[1] >= z[1] && c[2] <= z[2] && c[3] <= z[3],
                        n.especie() + " saiu do lugar na fase " + torre.nome(torre.fase(n.tela()), 0));
                }
            }
        }
    }

    @Test
    void quemFoiVencidoSoVoltaQuandoNinguemEstaOlhando() {
        sala(5, "g20");
        Inimigo gosma = inimigo(0);
        assertTrue(gosma.ferir(1, 1));
        passar(4000, NADA);
        assertFalse(gosma.viva(), "voltou na frente do jogador");
        jogador.y += Torre.ALTURA_TELA;
        jogador.x += Torre.LARGURA; // fora da fase, numa sala ao lado
        for (int i = 0; i < 1600; i++) gosma.passo(jogador);
        assertTrue(gosma.viva());
    }

    // ---- a espada

    @Test
    void aEspadaAcertaUmaVezPorGolpeESoNaFrente() {
        sala(5, "c20");
        passar(1, NADA);
        deFrente(0, 60);
        double antes = jogador.x;
        combate.golpear(jogador);
        passar(Combate.GOLPE, DIREITA);
        assertEquals(antes, jogador.x, "ele não anda no meio do golpe");
        assertEquals(0, combate.vencidos());
        assertTrue(inimigo(0).tonta(), "a cobra aguenta um golpe");
        for (int i = 0; i < 40 && inimigo(0).tonta(); i++) passar(1, NADA);
        deFrente(0, 60);
        combate.golpear(jogador);
        passar(Combate.GOLPE, NADA);
        assertEquals(1, combate.vencidos(), "mas não dois");

        sala(5, "g20");
        passar(1, NADA);
        deFrente(0, 30);
        jogador.olhando = -1;
        combate.golpear(jogador);
        passar(4, NADA);
        assertTrue(inimigo(0).viva() && !inimigo(0).tonta(), "de costas, não acerta");
    }

    @Test
    void golpearNoArNaoMudaOPulo() {
        for (int quando = 1; quando < 40; quando += 6) {
            sala(5);
            Jogador sem = new Jogador(jogador);
            for (int i = 0; i < 90; i++) {
                Entrada e = i < 20 ? PULO : i == 20 ? DIREITA : NADA;
                if (i == 20 + quando) combate.golpear(jogador);
                passar(1, e);
                sem.passo(e);
                assertEquals(sem.x, jogador.x);
                assertEquals(sem.y, jogador.y);
            }
        }
    }

    @Test
    void naoGolpeiaCarregandoUmPuloECarregarInterrompeOGolpe() {
        sala(5);
        passar(5, PULO);
        combate.golpear(jogador);
        assertEquals(-1, combate.golpe());
        passar(60, NADA);
        combate.golpear(jogador);
        passar(3, NADA);
        assertTrue(combate.golpe() > 0);
        passar(2, PULO);
        assertEquals(-1, combate.golpe());
        assertTrue(jogador.carga > 0);
    }

    // ---- o tranco

    @Test
    void quemEncostaNumInimigoPerdeACargaEVaiParaTras() {
        sala(5, "g20");
        passar(1, NADA);
        deFrente(0, 40);
        passar(10, PULO);
        assertTrue(jogador.carga > 0);
        deFrente(0, 20);
        double antes = jogador.x;
        passar(1, PULO);
        assertEquals(0, jogador.carga);
        assertFalse(jogador.noChao);
        assertTrue(combate.protegido());
        while (!jogador.noChao) passar(1, NADA);
        assertTrue(jogador.x < antes - 15, "deveria ir para longe dela");
        assertEquals(CHAO, jogador.y);
        jogador.x = inimigo(0).x - Jogador.LARGURA / 2.0;
        passar(1, NADA);
        assertTrue(jogador.noChao, "logo depois de um tranco ninguém o acerta de novo");
    }

    @Test
    void noArOTrancoAcabaComASubida() {
        sala(5);
        passar(30, PULO);
        passar(5, NADA);
        double altura = jogador.y;
        assertTrue(jogador.vy > 0);
        jogador.empurrar(-1);
        passar(1, NADA);
        assertTrue(jogador.y < altura);
        assertEquals(-Jogador.TRANCO_X, jogador.vx);
    }

    // ---- os poderes

    @Test
    void osPoderesVemDosChefes() {
        sala(5, "g20");
        assertNull(combate.poder());
        combate.usarPoder(jogador);
        combate.trocarPoder();
        combate.escolherPoder(2);
        assertNull(combate.poder());
        assertTrue(combate.tiros().isEmpty());
        for (Poder p : Poder.values()) {
            ganhar(p.ordinal());
            assertEquals(p, combate.poder(), "o poder novo já vem na mão");
            assertEquals(3, combate.energia());
        }
        combate.trocarPoder();
        assertEquals(Poder.FOGO, combate.poder(), "depois do último volta ao primeiro");
        combate.escolherPoder(2);
        assertEquals(Poder.RAIO, combate.poder());
        for (int chefe = Poder.values().length; chefe < progresso.chefes(); chefe++) {
            assertNull(Combate.poderDo(chefe));
            ganhar(chefe);
        }
        assertEquals(3 + progresso.chefes() - Poder.values().length, combate.energiaMaxima());
        assertEquals(combate.energiaMaxima(), combate.energia());
        assertEquals(Poder.RAIO, combate.poder());
    }

    @Test
    void oFogoVenceDeLongeECadaInimigoDevolveEnergia() {
        sala(5, "c24");
        ganhar(0);
        jogador.olhando = 1;
        combate.usarPoder(jogador);
        assertEquals(2, combate.energia());
        passar(80, NADA);
        assertEquals(1, combate.vencidos());
        assertEquals(3, combate.energia());
        assertTrue(combate.tiros().isEmpty());
        for (int i = 0; i < 5; i++) {
            combate.usarPoder(jogador);
            passar(30, NADA);
        }
        assertEquals(0, combate.energia());
        assertTrue(combate.semEnergia(), "o placar avisa quando falta energia");
    }

    @Test
    void oGeloAtravessaECongela() {
        sala(3, "c14", "c30");
        ganhar(0);
        ganhar(1);
        jogador.olhando = 1;
        combate.usarPoder(jogador);
        passar(75, NADA);
        assertTrue(inimigo(0).congelada() && inimigo(1).congelada());
        double x = inimigo(0).x;
        deFrente(0, 10);
        passar(30, NADA);
        assertEquals(x, inimigo(0).x, "congelada, ela não anda");
        assertFalse(combate.protegido(), "nem machuca");
        combate.golpear(jogador);
        passar(Combate.GOLPE, NADA);
        assertEquals(1, combate.vencidos(), "e se parte com um golpe");
        passar(300, NADA);
        assertFalse(inimigo(1).congelada(), "o gelo derrete");
    }

    @Test
    void oRaioCaiNosTresMaisPertoENaoSeGastaAToa() {
        sala(3, "g10", "g17", "g24", "g31");
        for (int chefe = 0; chefe < 3; chefe++) ganhar(chefe);
        combate.usarPoder(jogador);
        assertEquals(3, combate.vencidos());
        assertTrue(inimigo(3).viva());
        assertEquals(3, combate.energia(), "gastou 2 e ganhou 3, mas só cabem 3");
        passar(30, NADA);
        combate.usarPoder(jogador);
        assertEquals(4, combate.vencidos());
        passar(30, NADA);
        int antes = combate.energia();
        combate.usarPoder(jogador);
        assertEquals(antes, combate.energia(), "sem ninguém na tela, a energia fica");
    }

    @Test
    void oEscudoMachucaQuemEncosta() {
        sala(5, "g20");
        for (int chefe = 0; chefe < 4; chefe++) ganhar(chefe);
        combate.usarPoder(jogador);
        assertTrue(combate.escudo() > 0);
        passar(1, NADA);
        deFrente(0, 15);
        passar(2, NADA);
        assertEquals(1, combate.vencidos());
        assertTrue(jogador.noChao, "com o escudo não há tranco");
        passar(400, NADA);
        assertEquals(0, combate.escudo());
    }

    // ---- a partir do mundo 3

    @Test
    void osInimigosFicamMaisDurosAPartirDoMundo3() {
        Rigor facil = Rigor.doMundo(2), antes = facil;
        for (Torre torre : MUNDOS) {
            int mundo = torre.mundo();
            if (mundo < 3 || torre.chefeFinal() >= 0) continue; // na arena o tranco é mais fraco de propósito
            Rigor r = Rigor.doMundo(mundo);
            assertTrue(r.ritmo() > antes.ritmo() && r.tranco() > antes.tranco() && r.vida() >= antes.vida() && r.atira(), "mundo " + mundo);
            antes = r;
        }
        assertTrue(antes.vida() > facil.vida() && !facil.atira());

        double[] longe = new double[2];
        for (int i = 0; i < 2; i++) {
            sala(1 + 3 * i, 5, 1, "g20");
            double x = 0;
            while (!combate.protegido()) {
                deFrente(0, 12);
                x = jogador.x;
                passar(1, NADA);
            }
            while (!jogador.noChao) passar(1, NADA);
            longe[i] = Math.abs(jogador.x - x);
        }
        assertTrue(longe[1] > longe[0] * 1.2, "no mundo 4 o tranco leva mais longe");
    }

    /** Espera o olho mirar e atirar. */
    private void esperarOTiro() {
        boolean mirou = false;
        for (int i = 0; i < 900 && combate.disparos().isEmpty(); i++) {
            jogador.x = inimigo(0).x - 90;
            jogador.olhando = 1;
            passar(1, NADA);
            mirou |= inimigo(0).pontaria() > 0;
        }
        assertEquals(1, combate.disparos().size(), "o olho não atirou");
        assertTrue(mirou, "atirou sem mirar antes");
    }

    @Test
    void oOlhoAtiraEOTiroEmpurra() {
        sala(2, 5, 3, "o20");
        for (int i = 0; i < 900; i++) {
            jogador.x = inimigo(0).x - 90;
            passar(1, NADA);
            assertTrue(combate.disparos().isEmpty(), "no mundo 2 ele ainda não atira");
        }
        sala(3, 5, 3, "o20");
        esperarOTiro();
        for (int i = 0; i < 60 && !combate.protegido(); i++) passar(1, NADA);
        assertTrue(combate.protegido() && !jogador.noChao, "o tiro não empurrou ninguém");
        assertTrue(jogador.vx < 0, "empurra para longe do olho");
        assertTrue(combate.disparos().isEmpty());
    }

    @Test
    void aEspadaMandaOTiroDeVolta() {
        sala(3, 5, 3, "o20");
        esperarOTiro();
        for (int i = 0; i < 180 && !combate.disparos().isEmpty(); i++) {
            Combate.Disparo tiro = combate.disparos().get(0);
            if (!tiro.rebatido && tiro.x - jogador.x < 60) combate.golpear(jogador);
            passar(1, NADA);
        }
        assertTrue(inimigo(0).tonta() || !inimigo(0).viva(), "o tiro rebatido não acertou o olho");
        assertFalse(combate.protegido());
    }

    @Test
    void oEscudoSeguraOTiro() {
        sala(3, 5, 3, "o20");
        for (int chefe = 0; chefe < 4; chefe++) ganhar(chefe);
        esperarOTiro();
        combate.usarPoder(jogador);
        for (int i = 0; i < 90 && !combate.disparos().isEmpty(); i++) passar(1, NADA);
        assertTrue(jogador.noChao && !combate.protegido() && combate.disparos().isEmpty());
    }

    @Test
    void oPassaroMergulhaEmQuemPassaEmbaixo() {
        sala(4, 5, 8, "p20");
        jogador.x = 0;
        double alto = 0;
        for (int i = 0; i < 300; i++) {
            passar(1, NADA);
            alto = Math.max(alto, inimigo(0).y);
        }
        assertEquals(alto, inimigo(0).y, 1e-6, "sem ninguém embaixo, fica no alto");
        double baixo = alto;
        for (int i = 0; i < 200; i++) {
            jogador.x = inimigo(0).x - Jogador.LARGURA / 2.0;
            passar(1, NADA);
            baixo = Math.min(baixo, inimigo(0).y);
        }
        assertTrue(baixo < alto - 50);
    }

    @Test
    void aCentelhaDaAVoltaNoQuadrado() {
        sala(5, 5, 12, "e20");
        double[] z = inimigo(0).zona(), visto = {1e9, 1e9, 0, 0};
        double x = inimigo(0).x, y = inimigo(0).y, maior = 0;
        for (int i = 0; i < 900; i++) {
            passar(1, NADA);
            Inimigo c = inimigo(0);
            maior = Math.max(maior, i == 0 ? 0 : Math.hypot(c.x - x, c.y - y));
            x = c.x;
            y = c.y;
            visto = new double[] {Math.min(visto[0], c.corpo()[0]), Math.min(visto[1], c.corpo()[1]),
                Math.max(visto[2], c.corpo()[2]), Math.max(visto[3], c.corpo()[3])};
        }
        assertArrayEquals(z, visto, 3, "passa pelos quatro lados");
        assertTrue(maior < 3, "e nunca pula de um lugar para outro");
    }
}
