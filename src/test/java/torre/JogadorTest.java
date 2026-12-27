package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class JogadorTest {
    private static final Entrada NADA = new Entrada(false, false, false);
    private static final Entrada DIREITA = new Entrada(false, true, false);
    private static final Entrada PULO = new Entrada(false, false, true);

    /** Uma sala vazia, só com chão, começando na coluna dada. */
    private static Jogador emSalaVazia(int coluna) {
        List<String> tela = new ArrayList<>();
        for (int i = 0; i < Torre.LINHAS - 2; i++) tela.add(".".repeat(Torre.COLUNAS));
        tela.set(0, "B" + ".".repeat(Torre.COLUNAS - 1));
        tela.add(".".repeat(coluna) + "P" + ".".repeat(Torre.COLUNAS - 1 - coluna));
        tela.add("#".repeat(Torre.COLUNAS));
        return new Jogador(new Torre(List.of(tela)));
    }

    /** Um cavaleiro parado no ar, prestes a cair, num mundo de telas vazias com os blocos dados: {coluna, linha a partir do chão}. */
    private static Jogador caindo(int telas, double x, double y, int[]... blocos) {
        List<StringBuilder> linhas = new ArrayList<>();
        for (int i = 0; i < telas * Torre.LINHAS; i++) linhas.add(new StringBuilder(".".repeat(Torre.COLUNAS)));
        linhas.set(linhas.size() - 1, new StringBuilder("#".repeat(Torre.COLUNAS)));
        linhas.get(linhas.size() - 2).setCharAt(0, 'P');
        linhas.get(0).setCharAt(0, 'B');
        for (int[] b : blocos) linhas.get(linhas.size() - 1 - b[1]).setCharAt(b[0], '#');
        List<List<String>> fases = new ArrayList<>();
        for (int t = telas - 1; t >= 0; t--) {
            fases.add(linhas.subList(t * Torre.LINHAS, (t + 1) * Torre.LINHAS).stream().map(StringBuilder::toString).toList());
        }
        Jogador j = new Jogador(new Torre(fases));
        j.x = x;
        j.y = y;
        j.noChao = false;
        return j;
    }

    private static Jogador ateParar(Jogador j) {
        for (int i = 0; !j.noChao; i++) {
            assertTrue(i < 2000, "nunca parou de cair");
            j.passo(NADA);
        }
        return j;
    }

    private static double alturaDoPulo(int passosSegurando) {
        Jogador j = emSalaVazia(20);
        double chao = j.y, pico = j.y;
        for (int i = 0; i < 200; i++) {
            j.passo(i < passosSegurando ? PULO : NADA);
            pico = Math.max(pico, j.y);
        }
        assertEquals(chao, j.y, "deveria ter voltado ao chão");
        assertEquals(1, j.pulos);
        return pico - chao;
    }

    @Test
    void segurarMaisPulaMaisAlto() {
        assertTrue(alturaDoPulo(5) < alturaDoPulo(15));
        assertTrue(alturaDoPulo(15) < alturaDoPulo(35));
    }

    @Test
    void cargaCheiaPulaSozinhaUmaVezSo() {
        // Continuar segurando não aumenta o pulo nem emenda outro.
        assertEquals(alturaDoPulo(Jogador.CARGA_MAX), alturaDoPulo(200));
    }

    @Test
    void soTrocaDeTelaQuandoSaiInteiroPorCima() {
        Jogador j = new Jogador(Torre.carregar().get(0));
        j.y = Torre.ALTURA_TELA - 1;
        assertEquals(0, j.tela());
        j.y = Torre.ALTURA_TELA;
        assertEquals(1, j.tela());
    }

    @Test
    void caiDeFaseEmFaseAteBaterEmAlgo() {
        assertEquals(Torre.BLOCO, ateParar(caindo(4, 200, 3.5 * Torre.ALTURA_TELA)).y, "só o chão da primeira fase segura");
        // Um bloco bem embaixo, três fases abaixo, é a primeira coisa em que ele bate.
        int[] bloco = {17, Torre.LINHAS / 2};
        assertEquals((bloco[1] + 1) * Torre.BLOCO, ateParar(caindo(4, 200, 3.5 * Torre.ALTURA_TELA, bloco)).y);
    }

    @Test
    void naoFicaPresoNaQuinaDeUmBloco() {
        int[] bloco = {20, 15};
        double esquerda = 20 * Torre.BLOCO, direita = 21 * Torre.BLOCO, emCima = 16 * Torre.BLOCO;
        for (int encostado = 1; encostado < Jogador.LARGURA + Torre.BLOCO; encostado++) {
            Jogador j = ateParar(caindo(1, esquerda - Jogador.LARGURA + encostado, 300, bloco));
            boolean segura = encostado > Jogador.APOIO && encostado < Jogador.LARGURA + Torre.BLOCO - Jogador.APOIO;
            assertEquals(segura ? emCima : Torre.BLOCO, j.y, encostado + " pixels depois da beirada");
            if (!segura) assertTrue(j.x + Jogador.LARGURA <= esquerda || j.x >= direita, "atravessou o bloco");
        }
    }

    @Test
    void numVaoEstreitoOsDoisLadosSeguram() {
        // O vão tem um bloco de largura e o cavaleiro, um e meio: ele não cabe, então para em cima.
        int[][] blocos = {{19, 15}, {21, 15}};
        for (double x = 19 * Torre.BLOCO; x < 21 * Torre.BLOCO; x++) {
            assertEquals(16 * Torre.BLOCO, ateParar(caindo(1, x, 300, blocos)).y, "x=" + x);
        }
    }

    @Test
    void naQuinaDeUmBlocoEncostadoNaParedeFicaDePe() {
        // Entre a parede e o bloco falta espaço para escorregar: ele não pode ficar tremendo entre cair e pousar.
        Jogador j = caindo(1, 0, 200, new int[] {1, 10}, new int[] {2, 10});
        while (!j.noChao) j.passo(NADA);
        assertEquals(11 * Torre.BLOCO, j.y);
        for (int i = 0; i < 60; i++) {
            j.passo(NADA);
            assertTrue(j.noChao);
        }
        for (int i = 0; i < 20; i++) j.passo(PULO);
        assertEquals(20, j.carga, "dali também dá para pular");
    }

    @Test
    void andandoPelaBeiradaCaiQuandoOMeioDoCorpoFicaSemApoio() {
        Jogador j = ateParar(caindo(1, 20 * Torre.BLOCO, 300, new int[][] {{20, 15}, {21, 15}}));
        double beirada = 22 * Torre.BLOCO;
        while (j.noChao) j.passo(DIREITA);
        assertTrue(j.x + Jogador.APOIO >= beirada && j.x + Jogador.APOIO < beirada + 3, "caiu cedo ou tarde demais: " + j.x);
        assertEquals(Torre.BLOCO, ateParar(j).y);
    }

    @Test
    void quemEArremessadoEntreDuasParedesNaoQuicaParaSempre() {
        List<int[]> paredes = new ArrayList<>();
        for (int linha = 1; linha < 20; linha++) {
            paredes.add(new int[] {10, linha});
            paredes.add(new int[] {18, linha});
        }
        Jogador j = caindo(1, 14 * Torre.BLOCO, Torre.BLOCO, paredes.toArray(new int[0][]));
        j.arremessar(new Torre.Covil(0, 0, 11 * Torre.BLOCO, 18 * Torre.BLOCO, Torre.BLOCO));
        assertEquals(Torre.BLOCO, ateParar(j).y);
    }

    @Test
    void naoAndaEnquantoCarrega() {
        Jogador j = emSalaVazia(20);
        double x = j.x;
        for (int i = 0; i < 20; i++) j.passo(new Entrada(false, true, true));
        assertEquals(x, j.x);
    }

    @Test
    void naoHaControleNoAr() {
        Jogador j = emSalaVazia(20);
        double x = j.x;
        for (int i = 0; i < 20; i++) j.passo(PULO);
        j.passo(NADA);
        assertFalse(j.noChao);
        while (!j.noChao) j.passo(DIREITA);
        assertEquals(x, j.x);
    }

    @Test
    void quicaNaParedeNoArMasNaoNoChao() {
        Jogador j = emSalaVazia(36);
        for (int i = 0; i < 30; i++) j.passo(PULO);
        j.passo(DIREITA);
        while (j.quiques == 0) j.passo(NADA);
        assertEquals(-Jogador.PULO_HORIZONTAL * Jogador.QUIQUE, j.vx);
        assertEquals(1, j.olhando, "deveria voltar de costas, olhando para a parede");

        Jogador andando = emSalaVazia(36);
        for (int i = 0; i < 100; i++) andando.passo(DIREITA);
        assertEquals(Torre.LARGURA - Jogador.LARGURA, andando.x);
        assertEquals(0, andando.quiques);
    }

    // ---- gelo e vento

    /** Um salão com o chão deste material e, no resto, este símbolo. */
    private static Jogador emSalao(char chao, char ar) {
        List<String> tela = new ArrayList<>();
        for (int i = 0; i < Torre.LINHAS - 2; i++) tela.add(String.valueOf(ar).repeat(Torre.COLUNAS));
        tela.set(0, "B" + ".".repeat(Torre.COLUNAS - 1));
        tela.add(String.valueOf(ar).repeat(10) + "P" + String.valueOf(ar).repeat(Torre.COLUNAS - 11));
        tela.add(String.valueOf(chao).repeat(Torre.COLUNAS));
        return new Jogador(new Torre(List.of(tela)));
    }

    @Test
    void noGeloEleDemoraParaPegarEParaPerderVelocidade() {
        Jogador gelo = emSalao('=', '.'), pedra = emSalao('#', '.');
        for (int i = 0; i < 30; i++) {
            gelo.passo(DIREITA);
            pedra.passo(DIREITA);
        }
        assertTrue(gelo.x < pedra.x && gelo.x > 10 * Torre.BLOCO);
        double solto = gelo.x;
        pedra.passo(NADA);
        assertTrue(pedra.parado());
        gelo.passo(NADA);
        assertFalse(gelo.parado(), "ele ainda escorrega");
        for (int i = 0; i < 120 && !gelo.parado(); i++) gelo.passo(NADA);
        assertTrue(gelo.parado() && gelo.x > solto + 8, "e para sozinho mais adiante");
    }

    @Test
    void quemPousaNoGeloEscorregaMasPodeCarregarUmPulo() {
        Jogador j = emSalao('=', '.');
        for (int i = 0; i < 20; i++) j.passo(PULO);
        j.passo(DIREITA);
        while (!j.noChao) j.passo(NADA);
        double pousou = j.x;
        assertTrue(j.vx > 0);
        for (int i = 0; i < 10; i++) j.passo(PULO);
        assertEquals(10, j.carga);
        assertTrue(j.x > pousou);
    }

    @Test
    void oVentoSoEmpurraQuemEstaNoAr() {
        Jogador vento = emSalao('#', '>'), calmo = emSalao('#', '.');
        double x = vento.x;
        for (int i = 0; i < 60; i++) vento.passo(NADA);
        assertEquals(x, vento.x, "de pé, o vento não o leva");
        for (int i = 0; i < 20; i++) {
            vento.passo(PULO);
            calmo.passo(PULO);
        }
        do {
            vento.passo(NADA);
            calmo.passo(NADA);
            assertTrue(vento.vx <= Jogador.VENTO_MAX + 5);
        } while (!vento.noChao);
        assertEquals(x, calmo.x);
        assertTrue(vento.x > x + 20);
        assertTrue(vento.parado(), "e ele para ao pousar");
    }
}
