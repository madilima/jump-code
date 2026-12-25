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
        Jogador j = new Jogador(Torre.carregar());
        j.y = Torre.ALTURA_TELA - 1;
        assertEquals(0, j.tela());
        j.y = Torre.ALTURA_TELA;
        assertEquals(1, j.tela());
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
}
