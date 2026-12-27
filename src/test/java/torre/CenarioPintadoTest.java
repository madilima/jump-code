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
 * Cada fase é uma pintura, e quem segura o jogador é o mapa. Se um dos dois mudar sozinho, aparecem paredes
 * invisíveis ou blocos que não seguram ninguém: estes testes comparam os dois em todo lugar que o jogador alcança.
 */
class CenarioPintadoTest {
    private static final List<Torre> MUNDOS = Torre.carregar();

    /** A pasta da pintura de cada andar de um mundo e de cada sala secreta. */
    private static List<String> lugares(Torre torre) {
        List<String> lugares = new ArrayList<>();
        for (int tela = 0; tela < torre.telas(); tela++) {
            for (int lado = -1; lado <= 1; lado++) if (torre.existe(tela, lado)) lugares.add(torre.pintura(tela, lado));
        }
        return lugares;
    }

    private static List<String> lugares() {
        return MUNDOS.stream().flatMap(t -> lugares(t).stream()).toList();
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
        for (String lugar : lugares(torre)) {
            URL imagem = recurso(lugar, "blocos.png");
            assertNotNull(imagem, "falta pintar " + lugar + ": veja a seção A arte do README");
            BufferedImage pintura = ImageIO.read(imagem);
            assertEquals(Torre.LARGURA, pintura.getWidth(), imagem.toString());
            assertEquals(Torre.ALTURA_TELA, pintura.getHeight(), imagem.toString());
            pinturas.put(lugar, pintura);
        }

        Set<List<Integer>> visto = new HashSet<>();
        ArrayDeque<List<Integer>> fila = new ArrayDeque<>();
        fila.add(List.of((int) torre.inicio().x() / Torre.BLOCO, (int) torre.inicio().y() / Torre.BLOCO));
        while (!fila.isEmpty()) {
            List<Integer> lugar = fila.poll();
            int coluna = lugar.get(0), linha = lugar.get(1);
            int lado = Math.floorDiv(coluna, Torre.COLUNAS), tela = Math.floorDiv(linha, Torre.LINHAS);
            if (!torre.existe(tela, Math.abs(lado) > 1 ? 9 : lado) || !visto.add(lugar)) continue;
            int daEsquerda = coluna - lado * Torre.COLUNAS, doTopo = Torre.LINHAS - 1 - linha % Torre.LINHAS;
            boolean solido = torre.solido(coluna, linha);
            double cheio = pintado(pinturas.get(torre.pintura(tela, lado)), daEsquerda, doTopo);
            int acima = torre.primeira(torre.fase(tela) + 1) - 1 - tela; // andares da fase por cima deste
            String onde = torre.nome(torre.fase(tela), lado) + ".txt, linha " + (acima * Torre.LINHAS + doTopo + 1) + ", coluna "
                + (daEsquerda + 1) + ": ";
            if (solido && cheio < 0.7) erros.add(onde + "segura o jogador no mapa, mas está quase sem pintura");
            if (!solido && cheio > 0.35) erros.add(onde + "é vazio no mapa, mas está pintado como se fosse sólido");
            if (solido) continue;
            fila.add(List.of(coluna + 1, linha));
            fila.add(List.of(coluna - 1, linha));
            fila.add(List.of(coluna, linha + 1));
            fila.add(List.of(coluna, linha - 1));
        }
    }

    @Test
    void asCenasPedemImagensQueExistem() throws IOException {
        for (String lugar : lugares()) {
            JsonValue cena = cena(lugar);
            for (String parte : List.of("fundo", "atras", "frente")) {
                if (parte.equals("fundo") && !cena.has(parte)) continue; // só a arena da chefe final tem
                for (JsonValue camada : cena.get(parte)) {
                    if (!camada.has("arquivo")) continue;
                    String nome = camada.getString("arquivo") + ".png", onde = lugar + "/" + nome;
                    URL imagem = recurso(lugar, nome);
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
        for (String lugar : lugares()) {
            JsonValue cena = cena(lugar);
            assertFalse(cena.getString("nome").isBlank(), lugar);
            FonteTest.conferir(cena.getString("nome"));
            if (!lugar.contains("-esquerda") && !lugar.contains("-direita")) continue;
            String pista = cena.getString("pista", "");
            assertFalse(pista.isBlank(), lugar + "/cena.json: falta a pista");
            assertTrue(Letras.quebrar(pista, MapaDaTorre.COLUNAS_DA_PISTA).size() <= 5, lugar + ": pista comprida demais");
            FonteTest.conferir(pista);
        }
    }

    private static JsonValue cena(String lugar) throws IOException {
        try (InputStream arquivo = recurso(lugar, "cena.json").openStream()) {
            return new JsonReader().parse(arquivo);
        }
    }

    private static URL recurso(String lugar, String nome) {
        return CenarioPintadoTest.class.getResource("/cenario/" + lugar + "/" + nome);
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
