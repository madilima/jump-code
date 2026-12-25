package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

/** O desenho do personagem sai de um script: este teste confere se a imagem tem os quadros que o jogo procura. */
class CavaleiroTest {
    @Test
    void aImagemTemTodosOsQuadrosDeCadaAcao() throws Exception {
        BufferedImage folha = ImageIO.read(CavaleiroTest.class.getResource("/personagem/cavaleiro.png"));
        Cavaleiro.Acao[] acoes = Cavaleiro.Acao.values();
        assertEquals(acoes.length * Cavaleiro.LADO, folha.getHeight(), "uma linha para cada ação");
        for (Cavaleiro.Acao acao : acoes) {
            for (int coluna = 0; coluna < folha.getWidth() / Cavaleiro.LADO; coluna++) {
                assertEquals(coluna < acao.quadros, temDesenho(folha, coluna, acao.ordinal()),
                    acao + ", quadro " + (coluna + 1));
            }
        }
    }

    private static boolean temDesenho(BufferedImage folha, int coluna, int linha) {
        for (int y = 0; y < Cavaleiro.LADO; y++) {
            for (int x = 0; x < Cavaleiro.LADO; x++) {
                if (folha.getRGB(coluna * Cavaleiro.LADO + x, linha * Cavaleiro.LADO + y) >>> 24 != 0) return true;
            }
        }
        return false;
    }
}
