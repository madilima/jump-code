package torre;

import static org.junit.jupiter.api.Assertions.*;

import com.badlogic.gdx.utils.JsonReader;
import com.badlogic.gdx.utils.JsonValue;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.List;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

/**
 * Cada tela é uma pintura, e quem segura o jogador é o mapa. Se um dos dois mudar sozinho, aparecem paredes
 * invisíveis ou blocos que não seguram ninguém: estes testes comparam os dois em todo lugar que o jogador alcança.
 * Telas sem pintura ficam de fora, porque o jogo as desenha a partir do próprio mapa.
 */
class CenarioPintadoTest {
    @Test
    void asPinturasCombinamComOMapa() throws IOException {
        Torre torre = Torre.carregar();
        BufferedImage[] pinturas = new BufferedImage[torre.telas()];
        for (int t = 0; t < pinturas.length; t++) {
            URL imagem = recurso(t, "blocos.png");
            if (imagem == null) continue;
            pinturas[t] = ImageIO.read(imagem);
            assertEquals(Torre.LARGURA, pinturas[t].getWidth(), imagem.toString());
            assertEquals(Torre.ALTURA_TELA, pinturas[t].getHeight(), imagem.toString());
        }

        int linhas = torre.telas() * Torre.LINHAS;
        boolean[][] visto = new boolean[linhas][Torre.COLUNAS];
        ArrayDeque<int[]> fila = new ArrayDeque<>();
        fila.add(new int[] {(int) torre.inicioX() / Torre.BLOCO, (int) torre.inicioY() / Torre.BLOCO});
        List<String> erros = new ArrayList<>();
        while (!fila.isEmpty()) {
            int coluna = fila.peek()[0], linha = fila.poll()[1];
            if (coluna < 0 || coluna >= Torre.COLUNAS || linha < 0 || linha >= linhas) continue;
            if (visto[linha][coluna]) continue;
            visto[linha][coluna] = true;
            int tela = linha / Torre.LINHAS, doTopo = Torre.LINHAS - 1 - linha % Torre.LINHAS;
            boolean solido = torre.solido(coluna, linha);
            if (pinturas[tela] != null) {
                double cheio = pintado(pinturas[tela], coluna, doTopo);
                String onde = "tela" + (tela + 1) + ".txt, linha " + (doTopo + 1) + ", coluna " + (coluna + 1) + ": ";
                if (solido && cheio < 0.7) erros.add(onde + "segura o jogador no mapa, mas está quase sem pintura");
                if (!solido && cheio > 0.35) erros.add(onde + "é vazio no mapa, mas está pintado como se fosse sólido");
            }
            if (solido) continue;
            fila.add(new int[] {coluna + 1, linha});
            fila.add(new int[] {coluna - 1, linha});
            fila.add(new int[] {coluna, linha + 1});
            fila.add(new int[] {coluna, linha - 1});
        }
        assertTrue(erros.isEmpty(), "O mapa e a pintura não combinam. Para a tela N, ajuste arte/faseN.mjs e rode "
            + "'node arte/faseN.mjs', ou desfaça a mudança no mapa.\n" + String.join("\n", erros));
    }

    @Test
    void asCenasPedemImagensQueExistem() throws IOException {
        for (int t = 0; t < Torre.carregar().telas(); t++) {
            URL cena = recurso(t, "cena.json");
            if (cena == null) continue;
            JsonValue raiz;
            try (InputStream arquivo = cena.openStream()) {
                raiz = new JsonReader().parse(arquivo);
            }
            for (String lado : List.of("atras", "frente")) {
                for (JsonValue camada : raiz.get(lado)) {
                    if (!camada.has("arquivo")) continue;
                    String nome = camada.getString("arquivo") + ".png", onde = "tela" + (t + 1) + "/" + nome;
                    URL imagem = recurso(t, nome);
                    assertNotNull(imagem, "cena.json pede uma imagem que não existe: " + onde);
                    if (!camada.getString("tipo").equals("quadros")) continue;
                    BufferedImage folha = ImageIO.read(imagem);
                    int quadros = camada.getInt("quadros"), colunas = camada.getInt("colunas", quadros);
                    assertEquals(0, folha.getWidth() % colunas, onde + " não divide em " + colunas + " colunas");
                    int fileiras = (quadros + colunas - 1) / colunas;
                    assertEquals(0, folha.getHeight() % fileiras, onde + " não divide em " + fileiras + " fileiras");
                }
            }
        }
    }

    private static URL recurso(int tela, String nome) {
        return CenarioPintadoTest.class.getResource("/cenario/tela" + (tela + 1) + "/" + nome);
    }

    /** Quanto da célula tem pintura opaca, de 0 a 1. */
    private static double pintado(BufferedImage pintura, int coluna, int linhaDoTopo) {
        int cheios = 0;
        for (int y = 0; y < Torre.BLOCO; y++) {
            for (int x = 0; x < Torre.BLOCO; x++) {
                if (pintura.getRGB(coluna * Torre.BLOCO + x, linhaDoTopo * Torre.BLOCO + y) >>> 24 > 127) cheios++;
            }
        }
        return cheios / (double) (Torre.BLOCO * Torre.BLOCO);
    }
}
