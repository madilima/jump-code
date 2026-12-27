package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class TorreTest {
    private static final List<Torre> MUNDOS = Torre.carregar();

    /** Uma fase vazia com tantas linhas, com um chão embaixo e estes símbolos na coluna 5, contando as linhas de baixo. */
    private static List<String> fase(int linhas, Object... simbolos) {
        List<String> fase = new ArrayList<>();
        for (int i = 1; i < linhas; i++) fase.add(".".repeat(Torre.COLUNAS));
        fase.add("#".repeat(Torre.COLUNAS));
        for (int i = 0; i < simbolos.length; i += 2) {
            int linha = linhas - 1 - (int) simbolos[i];
            fase.set(linha, "....." + simbolos[i + 1] + ".".repeat(Torre.COLUNAS - 6));
        }
        return fase;
    }

    @Test
    void umaFasePodeTerVariosAndares() {
        Torre t = new Torre(List.of(fase(60, 1, 'P'), fase(30), fase(90, 80, 'B')));
        assertEquals(3, t.fases());
        assertEquals(6, t.telas());
        assertArrayEquals(new int[] {0, 0, 1, 2, 2, 2}, java.util.stream.IntStream.range(0, 6).map(t::fase).toArray());
        assertEquals(3, t.primeira(2));
        assertEquals("1-1/2", t.pintura(1, 0));
        assertEquals("1-3/3", t.pintura(5, 0));
        assertEquals((90 + 80) * Torre.BLOCO, t.bandeira().y());
        assertThrows(IllegalArgumentException.class, () -> new Torre(List.of(fase(45, 1, 'P', 40, 'B'))));
    }

    @Test
    void todaFaseTemMaisDeUmaTela() {
        for (Torre t : MUNDOS) {
            if (t.chefeFinal() < 0) assertTrue(t.fases() >= 10, "o mundo " + t.mundo() + " só tem " + t.fases() + " fases");
            for (int f = 0; f < t.fases(); f++) assertTrue(t.primeira(f + 1) - t.primeira(f) >= 2, t.nome(f, 0) + " só tem um andar");
        }
    }

    @Test
    void oGeloSoValeSemPedraEmbaixo() {
        List<String> fase = fase(30, 1, 'P', 28, 'B');
        fase.set(19, "....==#..." + ".".repeat(30));
        Torre t = new Torre(List.of(fase));
        double chao = 11 * Torre.BLOCO;
        assertTrue(t.gelado(4 * Torre.BLOCO, chao, Jogador.LARGURA));
        assertFalse(t.gelado(5 * Torre.BLOCO, chao, Jogador.LARGURA), "com um pé na pedra ele não escorrega");
        assertFalse(t.gelado(0, Torre.BLOCO, Jogador.LARGURA));
        assertTrue(t.solido(4, 10));
    }
}
