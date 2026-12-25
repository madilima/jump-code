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
 * O mapa de um mundo: fases de 40x30 blocos empilhadas de baixo para cima, com salas secretas dos lados.
 *
 * A terceira fase do mundo 1 é o arquivo mapas/1-3.txt. Ao lado dela pode haver uma sala secreta, em
 * mapas/1-3-esquerda.txt ou mapas/1-3-direita.txt: a passagem fica onde a coluna da sala que encosta na fase não tem
 * bloco. Um mundo termina numa bandeira ou num portal para o mundo seguinte. Símbolos:
 *   #  bloco sólido
 *   P  onde o jogador começa (apoiado na base deste bloco)
 *   B  bandeira de chegada
 *   O  portal: abre quando todos os chefes do mundo foram vencidos
 *   C  chefe: aparece para quem pousa na plataforma embaixo deste bloco
 *   S  pergaminho
 *   .  vazio
 * As letras minúsculas são ninhos de inimigos, uma para cada Especie, e também contam como vazio.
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

    /** Um pergaminho. O número segue de um mundo para o outro, como o dos chefes. */
    public record Pergaminho(int numero, double x, double y) { }

    /** A plataforma que um chefe guarda: vai de x0 a x1, na altura y. */
    public record Covil(int chefe, int tela, double x0, double x1, double y) {
        /** Para que lado fica a beirada mais perto deste ponto. A que encosta na parede da torre não conta. */
        int saida(double x) {
            if (x0 <= 0) return 1;
            if (x1 >= LARGURA) return -1;
            return x < (x0 + x1) / 2 ? -1 : 1;
        }
    }

    /** Onde um inimigo mora. A linha é contada a partir da base do mundo. */
    public record Ninho(Especie especie, int tela, int coluna, int linha) { }

    /** Dá as linhas de texto de uma tela, ou null se ela não existe. */
    private interface Leitor {
        List<String> tela(int tela, int lado);
    }

    private final int mundo, telas;
    private final boolean[][][] solido; // [lado + 1][linha a partir da base][coluna]; null onde não há sala
    private Ponto inicio, bandeira, portal;
    private final List<Covil> covis = new ArrayList<>();
    private final List<Pergaminho> pergaminhos = new ArrayList<>();
    private final List<Ninho> ninhos = new ArrayList<>();

    /** Uma torre só com as fases, sem salas secretas. */
    public Torre(List<List<String>> fases) {
        this(1, fases.size(), (tela, lado) -> lado == 0 ? fases.get(tela) : null, 0, 0);
    }

    /** "chefes" e "rolos" dizem quantos chefes e pergaminhos existem nos mundos anteriores. */
    private Torre(int mundo, int telas, Leitor leitor, int chefes, int rolos) {
        this.mundo = mundo;
        this.telas = telas;
        solido = new boolean[LADOS.length][telas * LINHAS][];
        List<int[]> comChefe = new ArrayList<>();
        for (int t = 0; t < telas; t++) {
            for (int lado = -1; lado <= 1; lado++) {
                List<String> tela = leitor.tela(t, lado);
                if (tela != null) ler(tela, t, lado, comChefe, rolos);
            }
        }
        if (inicio == null || (bandeira == null) == (portal == null)) {
            throw new IllegalArgumentException("O mundo " + mundo + " precisa de um início (P) e de uma bandeira (B) ou um portal (O)");
        }
        for (int[] c : comChefe) covis.add(covil(chefes + covis.size(), c[0], c[1]));
    }

    private void ler(List<String> tela, int t, int lado, List<int[]> comChefe, int rolos) {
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
                    case 'O' -> portal = ponto(coluna, linha);
                    case 'C' -> comChefe.add(new int[] {coluna, linha});
                    case 'S' -> pergaminhos.add(
                        new Pergaminho(rolos + pergaminhos.size(), coluna * BLOCO, linha * BLOCO));
                    case '.' -> { }
                    default -> {
                        Especie especie = Especie.daLetra(texto.charAt(c));
                        if (especie == null || lado != 0) {
                            throw new IllegalArgumentException(nome + ", linha " + (i + 1) + ": "
                                + (especie == null ? "símbolo desconhecido" : "as salas secretas não têm inimigos, mas veio")
                                + " '" + texto.charAt(c) + "'");
                        }
                        ninhos.add(new Ninho(especie, t, c, linha));
                    }
                }
            }
        }
    }

    private static Ponto ponto(int coluna, int linha) {
        return new Ponto(coluna * BLOCO, linha * BLOCO);
    }

    private Covil covil(int chefe, int coluna, int linha) {
        if (!solido(coluna, linha - 1)) {
            throw new IllegalArgumentException(nome(linha / LINHAS, 0) + ": o chefe (C) precisa de um bloco embaixo");
        }
        int c0 = coluna, c1 = coluna + 1;
        while (solido(c0 - 1, linha - 1) && !solido(c0 - 1, linha)) c0--;
        while (solido(c1, linha - 1) && !solido(c1, linha)) c1++;
        return new Covil(chefe, linha / LINHAS, c0 * BLOCO, c1 * BLOCO, linha * BLOCO);
    }

    /** Todos os mundos, em ordem: o 1 é 1-1.txt, 1-2.txt... até não encontrar o próximo arquivo, e assim por diante. */
    public static List<Torre> carregar() {
        List<Torre> mundos = new ArrayList<>();
        int chefes = 0, rolos = 0;
        while (arquivo(nome(mundos.size() + 1, 0, 0)) != null) {
            int mundo = mundos.size() + 1, telas = 0;
            while (arquivo(nome(mundo, telas, 0)) != null) telas++;
            Torre torre = new Torre(mundo, telas, (tela, lado) -> arquivo(nome(mundo, tela, lado)), chefes, rolos);
            mundos.add(torre);
            chefes += torre.covis.size();
            rolos += torre.pergaminhos.size();
        }
        return mundos;
    }

    private static List<String> arquivo(String nome) {
        try (InputStream arquivo = Torre.class.getResourceAsStream("/mapas/" + nome + ".txt")) {
            if (arquivo == null) return null;
            BufferedReader leitor = new BufferedReader(new InputStreamReader(arquivo, StandardCharsets.UTF_8));
            return leitor.lines().filter(l -> !l.isBlank()).toList();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String nome(int mundo, int tela, int lado) {
        return mundo + "-" + (tela + 1) + LADOS[lado + 1];
    }

    /** O nome da tela nos arquivos de mapa e de cenário, e o da fase no jogo: "1-2" ou "1-2-direita", por exemplo. */
    public String nome(int tela, int lado) {
        return nome(mundo, tela, lado);
    }

    /** O número do mundo, a partir de 1. */
    public int mundo() { return mundo; }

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

    /** O lugar mais baixo de uma fase em que dá para ficar de pé. */
    public Ponto chao(int tela) {
        for (int l = tela * LINHAS; l < (tela + 1) * LINHAS; l++) {
            for (int c = 0; c < COLUNAS - 1; c++) {
                boolean livre = !colide(c * BLOCO, l * BLOCO, Jogador.LARGURA, Jogador.ALTURA);
                if (livre && solido(c, l - 1) && solido(c + 1, l - 1)) return ponto(c, l);
            }
        }
        throw new IllegalStateException(nome(tela, 0) + ": não há onde ficar de pé");
    }

    public Ponto inicio() { return inicio; }
    /** null no mundo que termina num portal, e o contrário para portal(). */
    public Ponto bandeira() { return bandeira; }
    public Ponto portal() { return portal; }
    /** Os covis dos chefes, de baixo para cima. */
    public List<Covil> covis() { return List.copyOf(covis); }
    /** Os pergaminhos escondidos, de baixo para cima. */
    public List<Pergaminho> pergaminhos() { return List.copyOf(pergaminhos); }
    /** Onde os inimigos moram, de baixo para cima. */
    public List<Ninho> ninhos() { return List.copyOf(ninhos); }
}
