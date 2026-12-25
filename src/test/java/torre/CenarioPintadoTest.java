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
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

/**
 * Cada tela é uma pintura, e quem segura o jogador é o mapa. Se um dos dois mudar sozinho, aparecem paredes
 * invisíveis ou blocos que não seguram ninguém: estes testes comparam os dois em todo lugar que o jogador alcança.
 * Telas sem pintura ficam de fora, porque o jogo as desenha a partir do próprio mapa.
 */
class CenarioPintadoTest {
    private static final List<Torre> MUNDOS = Torre.carregar();

    /** O nome de cada tela de um mundo, incluindo as salas secretas. */
    private static List<String> telas(Torre torre) {
        List<String> nomes = new ArrayList<>();
        for (int tela = 0; tela < torre.telas(); tela++) {
            for (int lado = -1; lado <= 1; lado++) if (torre.existe(tela, lado)) nomes.add(torre.nome(tela, lado));
        }
        return nomes;
    }

    private static List<String> telas() {
        return MUNDOS.stream().flatMap(t -> telas(t).stream()).toList();
    }

    @Test
    void asPinturasCombinamComOMapa() throws IOException {
        List<String> erros = new ArrayList<>();
        for (Torre torre : MUNDOS) comparar(torre, erros);
        assertTrue(erros.isEmpty(), "O mapa e a pintura não combinam. Para a fase 1-1, ajuste arte/fase1-1.mjs e rode "
            + "'node arte/fase1-1.mjs', ou desfaça a mudança no mapa.\n" + String.join("\n", erros));
    }

    private static void comparar(Torre torre, List<String> erros) throws IOException {
        Map<String, BufferedImage> pinturas = new HashMap<>();
        for (String tela : telas(torre)) {
            URL imagem = recurso(tela, "blocos.png");
            if (imagem == null) continue;
            BufferedImage pintura = ImageIO.read(imagem);
            assertEquals(Torre.LARGURA, pintura.getWidth(), imagem.toString());
            assertEquals(Torre.ALTURA_TELA, pintura.getHeight(), imagem.toString());
            pinturas.put(tela, pintura);
        }

        Set<List<Integer>> visto = new HashSet<>();
        ArrayDeque<List<Integer>> fila = new ArrayDeque<>();
        fila.add(List.of((int) torre.inicio().x() / Torre.BLOCO, (int) torre.inicio().y() / Torre.BLOCO));
        while (!fila.isEmpty()) {
            List<Integer> lugar = fila.poll();
            int coluna = lugar.get(0), linha = lugar.get(1);
            int lado = Math.floorDiv(coluna, Torre.COLUNAS), tela = Math.floorDiv(linha, Torre.LINHAS);
            if (!torre.existe(tela, Math.abs(lado) > 1 ? 9 : lado) || !visto.add(lugar)) continue;
            String nome = torre.nome(tela, lado);
            int daEsquerda = coluna - lado * Torre.COLUNAS, doTopo = Torre.LINHAS - 1 - linha % Torre.LINHAS;
            boolean solido = torre.solido(coluna, linha);
            if (pinturas.containsKey(nome)) {
                double cheio = pintado(pinturas.get(nome), daEsquerda, doTopo);
                String onde = nome + ".txt, linha " + (doTopo + 1) + ", coluna " + (daEsquerda + 1) + ": ";
                if (solido && cheio < 0.7) erros.add(onde + "segura o jogador no mapa, mas está quase sem pintura");
                if (!solido && cheio > 0.35) erros.add(onde + "é vazio no mapa, mas está pintado como se fosse sólido");
            }
            if (solido) continue;
            fila.add(List.of(coluna + 1, linha));
            fila.add(List.of(coluna - 1, linha));
            fila.add(List.of(coluna, linha + 1));
            fila.add(List.of(coluna, linha - 1));
        }
    }

    @Test
    void asCenasPedemImagensQueExistem() throws IOException {
        for (String tela : telas()) {
            JsonValue cena = cena(tela);
            if (cena == null) continue;
            for (String parte : List.of("atras", "frente")) {
                for (JsonValue camada : cena.get(parte)) {
                    if (!camada.has("arquivo")) continue;
                    String nome = camada.getString("arquivo") + ".png", onde = tela + "/" + nome;
                    URL imagem = recurso(tela, nome);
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

    @Test
    void asSalasSecretasTemUmaPistaParaOMapa() throws IOException {
        for (String tela : telas()) {
            JsonValue cena = cena(tela);
            if (cena == null) continue;
            assertFalse(cena.getString("nome").isBlank(), tela);
            FonteTest.conferir(cena.getString("nome"));
            if (!tela.endsWith("-esquerda") && !tela.endsWith("-direita")) continue;
            String pista = cena.getString("pista", "");
            assertFalse(pista.isBlank(), tela + "/cena.json: falta a pista");
            assertTrue(Letras.quebrar(pista, MapaDaTorre.COLUNAS_DA_PISTA).size() <= 5, tela + ": pista comprida demais");
            FonteTest.conferir(pista);
        }
    }

    private static JsonValue cena(String tela) throws IOException {
        URL cena = recurso(tela, "cena.json");
        if (cena == null) return null;
        try (InputStream arquivo = cena.openStream()) {
            return new JsonReader().parse(arquivo);
        }
    }

    private static URL recurso(String tela, String nome) {
        return CenarioPintadoTest.class.getResource("/cenario/" + tela + "/" + nome);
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
