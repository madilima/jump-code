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
 * O mapa: fases de 40x30 blocos empilhadas de baixo para cima, com salas secretas dos lados.
 *
 * A fase N é o arquivo mapas/telaN.txt. Ao lado dela pode haver uma sala secreta, em mapas/telaN-esquerda.txt ou
 * mapas/telaN-direita.txt: a passagem fica onde a coluna da sala que encosta na fase não tem bloco. Símbolos:
 *   #  bloco sólido
 *   P  onde o jogador começa (apoiado na base deste bloco)
 *   B  bandeira de chegada
 *   C  chefe: aparece para quem pousa na plataforma embaixo deste bloco
 *   S  pergaminho
 *   .  vazio
 */
public final class Torre {
    public static final int BLOCO = 12;
    public static final int COLUNAS = 40;
    public static final int LINHAS = 30;
    public static final int LARGURA = COLUNAS * BLOCO;
    public static final int ALTURA_TELA = LINHAS * BLOCO;

    /** As três posições de uma tela na mesma altura, da esquerda para a direita, e o fim do nome do arquivo. */
    private static final String[] LADOS = {"-esquerda", "", "-direita"};

    /** Um lugar do mundo, em pixels a partir do canto de baixo da primeira fase. */
    public record Ponto(double x, double y) { }

    /** A plataforma que um chefe guarda: vai de x0 a x1, na altura y. */
    public record Covil(int tela, double x0, double x1, double y) { }

    /** Dá as linhas de texto de uma tela, ou null se ela não existe. */
    private interface Leitor {
        List<String> tela(int tela, int lado);
    }

    private final int telas;
    private final boolean[][][] solido; // [lado + 1][linha a partir da base][coluna]; null onde não há sala
    private Ponto inicio, bandeira;
    private final List<Covil> covis = new ArrayList<>();
    private final List<Ponto> pergaminhos = new ArrayList<>();

    /** Uma torre só com as fases, sem salas secretas. */
    public Torre(List<List<String>> fases) {
        this(fases.size(), (tela, lado) -> lado == 0 ? fases.get(tela) : null);
    }

    private Torre(int telas, Leitor leitor) {
        this.telas = telas;
        solido = new boolean[LADOS.length][telas * LINHAS][];
        List<int[]> chefes = new ArrayList<>();
        for (int t = 0; t < telas; t++) {
            for (int lado = -1; lado <= 1; lado++) {
                List<String> tela = leitor.tela(t, lado);
                if (tela != null) ler(tela, t, lado, chefes);
            }
        }
        if (inicio == null || bandeira == null) {
            throw new IllegalArgumentException("O mapa precisa de um início (P) e uma bandeira (B)");
        }
        for (int[] c : chefes) covis.add(covil(c[0], c[1]));
    }

    private void ler(List<String> tela, int t, int lado, List<int[]> chefes) {
        String nome = nome(t, lado);
        if (tela.size() != LINHAS) {
            throw new IllegalArgumentException(nome + ": esperava " + LINHAS + " linhas, veio " + tela.size());
        }
        for (int i = 0; i < LINHAS; i++) {
            String texto = tela.get(i);
            if (texto.length() != COLUNAS) {
                throw new IllegalArgumentException(nome + ", linha " + (i + 1) + ": esperava " + COLUNAS
                    + " colunas, veio " + texto.length());
            }
            int linha = t * LINHAS + (LINHAS - 1 - i);
            solido[lado + 1][linha] = new boolean[COLUNAS];
            for (int c = 0; c < COLUNAS; c++) {
                int coluna = lado * COLUNAS + c;
                switch (texto.charAt(c)) {
                    case '#' -> solido[lado + 1][linha][c] = true;
                    case 'P' -> inicio = ponto(coluna, linha);
                    case 'B' -> bandeira = ponto(coluna, linha);
                    case 'C' -> chefes.add(new int[] {coluna, linha});
                    case 'S' -> pergaminhos.add(ponto(coluna, linha));
                    case '.' -> { }
                    default -> throw new IllegalArgumentException(nome + ", linha " + (i + 1)
                        + ": símbolo desconhecido '" + texto.charAt(c) + "'");
                }
            }
        }
    }

    private static Ponto ponto(int coluna, int linha) {
        return new Ponto(coluna * BLOCO, linha * BLOCO);
    }

    private Covil covil(int coluna, int linha) {
        if (!solido(coluna, linha - 1)) {
            throw new IllegalArgumentException(nome(linha / LINHAS, 0) + ": o chefe (C) precisa de um bloco embaixo");
        }
        int c0 = coluna, c1 = coluna + 1;
        while (solido(c0 - 1, linha - 1) && !solido(c0 - 1, linha)) c0--;
        while (solido(c1, linha - 1) && !solido(c1, linha)) c1++;
        return new Covil(linha / LINHAS, c0 * BLOCO, c1 * BLOCO, linha * BLOCO);
    }

    /** Lê tela1.txt, tela2.txt... até não encontrar a próxima, com as salas secretas que houver em cada fase. */
    public static Torre carregar() {
        int telas = 0;
        while (arquivo(telas, 0) != null) telas++;
        return new Torre(telas, Torre::arquivo);
    }

    private static List<String> arquivo(int tela, int lado) {
        try (InputStream arquivo = Torre.class.getResourceAsStream("/mapas/" + nome(tela, lado) + ".txt")) {
            if (arquivo == null) return null;
            BufferedReader leitor = new BufferedReader(new InputStreamReader(arquivo, StandardCharsets.UTF_8));
            return leitor.lines().filter(l -> !l.isBlank()).toList();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    /** O nome da tela nos arquivos de mapa e de cenário: "tela2" ou "tela2-direita", por exemplo. */
    static String nome(int tela, int lado) {
        return "tela" + (tela + 1) + LADOS[lado + 1];
    }

    /** Quantas fases há, sem contar as salas secretas. */
    public int telas() { return telas; }

    /** Se há uma tela ali: lado 0 é a própria fase; -1 e 1, as salas secretas dos lados. */
    public boolean existe(int tela, int lado) {
        return tela >= 0 && tela < telas && Math.abs(lado) <= 1 && solido[lado + 1][tela * LINHAS] != null;
    }

    /** Onde não há fase nem sala é tudo sólido, menos o céu acima da última fase. */
    public boolean solido(int coluna, int linha) {
        int lado = Math.floorDiv(coluna, COLUNAS);
        if (linha < 0 || Math.abs(lado) > 1) return true;
        if (linha >= telas * LINHAS) return lado != 0;
        boolean[] blocos = solido[lado + 1][linha];
        return blocos == null || blocos[Math.floorMod(coluna, COLUNAS)];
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

    public Ponto inicio() { return inicio; }
    public Ponto bandeira() { return bandeira; }
    /** Os covis dos chefes, de baixo para cima. */
    public List<Covil> covis() { return List.copyOf(covis); }
    /** Os pergaminhos escondidos, de baixo para cima. */
    public List<Ponto> pergaminhos() { return List.copyOf(pergaminhos); }
}
