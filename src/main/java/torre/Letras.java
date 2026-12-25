package torre;

import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/** As letras do jogo: 5x7 pixels, todas com a mesma largura. A imagem e a ordem das letras saem de arte/fonte.mjs. */
final class Letras {
    /** De uma letra à seguinte e de uma linha à seguinte, em pixels do jogo. */
    static final int PASSO = 6, LINHA = 12;
    private static final int COLUNAS = 16;

    private final Texture folha = new Texture("fonte/letras.png");
    private final String ordem = ordem();

    /** Todas as letras que existem na imagem, na ordem em que aparecem. */
    static String ordem() {
        try (InputStream arquivo = Letras.class.getResourceAsStream("/fonte/letras.txt")) {
            return new String(arquivo.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** Escreve uma linha na cor atual do lote. (x, topo) é o canto de cima à esquerda, com y crescendo para cima. */
    void escrever(SpriteBatch lote, String texto, float x, float topo, int escala) {
        for (int i = 0; i < texto.length(); i++) {
            int qual = ordem.indexOf(texto.charAt(i));
            if (qual < 0) qual = ordem.indexOf('?');
            lote.draw(folha, x + i * PASSO * escala, topo - LINHA * escala, PASSO * escala, LINHA * escala,
                qual % COLUNAS * PASSO, qual / COLUNAS * LINHA, PASSO, LINHA, false, false);
        }
    }

    /** Divide o texto em linhas de até "colunas" letras, sem cortar palavras que caibam numa linha. */
    static List<String> quebrar(String texto, int colunas) {
        List<String> linhas = new ArrayList<>();
        StringBuilder linha = new StringBuilder();
        for (String palavra : texto.trim().split("\\s+")) {
            if (!linha.isEmpty() && linha.length() + 1 + palavra.length() > colunas) {
                linhas.add(linha.toString());
                linha.setLength(0);
            }
            if (!linha.isEmpty()) linha.append(' ');
            linha.append(palavra);
            while (linha.length() > colunas) {
                linhas.add(linha.substring(0, colunas));
                linha.delete(0, colunas);
            }
        }
        linhas.add(linha.toString());
        return linhas;
    }

    void dispose() {
        folha.dispose();
    }
}
