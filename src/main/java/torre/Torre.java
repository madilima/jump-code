package torre;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * O mapa: telas de 40x30 blocos empilhadas de baixo para cima.
 *
 * Cada tela é um arquivo mapas/telaN.txt, em que:
 *   #  bloco sólido
 *   P  onde o jogador começa (apoiado na base deste bloco)
 *   B  bandeira de chegada
 *   .  vazio
 */
public final class Torre {
    public static final int BLOCO = 12;
    public static final int COLUNAS = 40;
    public static final int LINHAS = 30;
    public static final int LARGURA = COLUNAS * BLOCO;
    public static final int ALTURA_TELA = LINHAS * BLOCO;

    private final boolean[][] solido; // [linha a partir da base][coluna]
    private int inicioColuna = -1, inicioLinha = -1;
    private int bandeiraColuna = -1, bandeiraLinha = -1;

    public Torre(List<List<String>> telas) {
        solido = new boolean[telas.size() * LINHAS][COLUNAS];
        for (int t = 0; t < telas.size(); t++) {
            List<String> tela = telas.get(t);
            if (tela.size() != LINHAS) {
                throw new IllegalArgumentException(
                    "tela" + (t + 1) + ": esperava " + LINHAS + " linhas, veio " + tela.size());
            }
            for (int i = 0; i < LINHAS; i++) {
                String texto = tela.get(i);
                if (texto.length() != COLUNAS) {
                    throw new IllegalArgumentException("tela" + (t + 1) + ", linha " + (i + 1)
                        + ": esperava " + COLUNAS + " colunas, veio " + texto.length());
                }
                int linha = t * LINHAS + (LINHAS - 1 - i);
                for (int coluna = 0; coluna < COLUNAS; coluna++) {
                    switch (texto.charAt(coluna)) {
                        case '#' -> solido[linha][coluna] = true;
                        case 'P' -> { inicioColuna = coluna; inicioLinha = linha; }
                        case 'B' -> { bandeiraColuna = coluna; bandeiraLinha = linha; }
                        case '.' -> { }
                        default -> throw new IllegalArgumentException("tela" + (t + 1) + ", linha "
                            + (i + 1) + ": símbolo desconhecido '" + texto.charAt(coluna) + "'");
                    }
                }
            }
        }
        if (inicioColuna < 0 || bandeiraColuna < 0) {
            throw new IllegalArgumentException("O mapa precisa de um início (P) e uma bandeira (B)");
        }
    }

    /** Lê tela1.txt, tela2.txt... até não encontrar a próxima. */
    public static Torre carregar() {
        List<List<String>> telas = new ArrayList<>();
        while (true) {
            String nome = "/mapas/tela" + (telas.size() + 1) + ".txt";
            try (InputStream arquivo = Torre.class.getResourceAsStream(nome)) {
                if (arquivo == null) break;
                BufferedReader leitor = new BufferedReader(
                    new InputStreamReader(arquivo, StandardCharsets.UTF_8));
                telas.add(leitor.lines().filter(l -> !l.isBlank()).toList());
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
        }
        return new Torre(telas);
    }

    public int telas() { return solido.length / LINHAS; }

    /** As laterais e o chão do mundo são sólidos; acima do topo é céu aberto. */
    public boolean solido(int coluna, int linha) {
        if (coluna < 0 || coluna >= COLUNAS || linha < 0) return true;
        return linha < solido.length && solido[linha][coluna];
    }

    /** Se um retângulo (em pixels) encosta em algum bloco sólido. */
    public boolean colide(double x, double y, double largura, double altura) {
        final double folga = 1e-6;
        int c0 = (int) Math.floor((x + folga) / BLOCO);
        int c1 = (int) Math.floor((x + largura - folga) / BLOCO);
        int l0 = (int) Math.floor((y + folga) / BLOCO);
        int l1 = (int) Math.floor((y + altura - folga) / BLOCO);
        for (int l = l0; l <= l1; l++) {
            for (int c = c0; c <= c1; c++) {
                if (solido(c, l)) return true;
            }
        }
        return false;
    }

    public double inicioX() { return inicioColuna * BLOCO; }
    public double inicioY() { return inicioLinha * BLOCO; }
    public double bandeiraX() { return bandeiraColuna * BLOCO; }
    public double bandeiraY() { return bandeiraLinha * BLOCO; }
}
