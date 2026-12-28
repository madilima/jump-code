package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.util.List;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

/** As letras e os desenhos da interface saem de scripts: estes testes conferem se batem com o que o jogo procura. */
class FonteTest {
    private static final String LETRAS = Letras.ordem();

    /** Falha se o texto usa uma letra que a fonte do jogo não tem. */
    static void conferir(String texto) {
        for (char c : texto.toCharArray()) {
            assertTrue(LETRAS.indexOf(c) >= 0, "falta a letra '" + c + "' em arte/fonte.mjs: " + texto);
        }
    }

    private static BufferedImage imagem(String nome) throws IOException {
        return ImageIO.read(FonteTest.class.getResource("/" + nome));
    }

    @Test
    void aFonteTemUmaCelulaParaCadaLetra() throws IOException {
        BufferedImage folha = imagem("fonte/letras.png");
        assertEquals(16 * Letras.PASSO, folha.getWidth());
        assertEquals((LETRAS.length() + 15) / 16 * Letras.LINHA, folha.getHeight());
        assertEquals(LETRAS.length(), LETRAS.chars().distinct().count(), "letra repetida");
    }

    @Test
    void osChefesTemOTamanhoQueOJogoEspera() throws IOException {
        for (Chefe c : Chefe.values()) {
            BufferedImage folha = imagem("chefes/" + c.imagem + ".png");
            assertEquals(c.quadros * c.largura, folha.getWidth(), c.nome);
            int fileiras = folha.getHeight() / c.altura;
            assertEquals(fileiras * c.altura, folha.getHeight(), c.nome);
            assertTrue(fileiras == 1 || fileiras == c.golpes, c.nome + ": uma fileira só, ou uma para cada golpe");
            // Os 4 pixels embaixo dos pés são vazios e podem passar da beirada da tela.
            assertTrue(c.x >= 0 && c.x + c.largura <= Torre.LARGURA && c.y >= -4 && c.y + c.altura <= Torre.ALTURA_TELA, c.nome);
            List.of(c.nome, c.despedida).forEach(FonteTest::conferir);
            for (int golpe = 0; golpe < c.golpes; golpe++) conferir(c.fala(golpe));
        }
        assertEquals(Icone.values().length * Icone.LADO, imagem("interface/icones.png").getWidth());
    }

    @Test
    void quebraOTextoSemCortarPalavras() {
        assertEquals(List.of("um dois", "três"), Letras.quebrar("um dois três", 8));
        assertEquals(List.of("um dois três"), Letras.quebrar("  um  dois três ", 12));
        assertEquals(List.of("compri", "da"), Letras.quebrar("comprida", 6), "só corta o que não cabe numa linha");
        assertEquals(List.of(""), Letras.quebrar("", 6));
    }
}
