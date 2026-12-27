package torre;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;

/**
 * O mapa de um mundo: fases empilhadas de baixo para cima, com salas secretas dos lados. Uma fase tem um ou mais
 * andares de 40x30 blocos, e cada andar enche uma tela.
 *
 * A terceira fase do mundo 1 é o arquivo mapas/1-3.txt. Ao lado dela pode haver uma sala secreta, em
 * mapas/1-3-esquerda.txt ou mapas/1-3-direita.txt: ela começa na mesma altura, pode ter menos andares, e a passagem
 * fica onde a coluna da sala que encosta na fase não tem bloco. Um mundo termina numa bandeira ou num portal para o
 * mundo seguinte. Símbolos:
 *   #  bloco sólido
 *   =  bloco de gelo: quem pisa nele escorrega
 *   <  vento para a esquerda, que empurra quem está no ar; > é para a direita
 *   P  onde o jogador começa (apoiado na base deste bloco)
 *   B  bandeira de chegada
 *   O  portal: abre quando todos os chefes do mundo foram vencidos
 *   C  chefe: aparece para quem pousa na plataforma embaixo deste bloco
 *   L  lâmpada: acesa com a espada, chama a chefe final. O mundo que tem lâmpadas é a arena dela
 *   S  pergaminho
 *   .  vazio
 * As letras minúsculas são ninhos de inimigos, uma para cada Especie. Elas contam como vazio ou, no meio de uma
 * ventania, como o vento do bloco ao lado.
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

    /** Dá as linhas de texto de uma fase ou de uma sala, ou null se ela não existe. */
    private interface Leitor {
        List<String> fase(int fase, int lado);
    }

    private final int mundo;
    private final int[] primeiras; // a primeira tela de cada fase e, no fim, quantas telas há
    private final char[][][] celulas; // [lado + 1][linha a partir da base][coluna]; null onde não há sala
    private Ponto inicio, bandeira, portal;
    private final List<Covil> covis = new ArrayList<>();
    private final List<Ponto> lampadas = new ArrayList<>();
    private final int chefeFinal;
    private final List<Pergaminho> pergaminhos = new ArrayList<>();
    private final List<Ninho> ninhos = new ArrayList<>();

    /** Uma torre só com as fases, sem salas secretas. */
    public Torre(List<List<String>> fases) {
        this(1, fases);
    }

    Torre(int mundo, List<List<String>> fases) {
        this(mundo, fases.size(), (fase, lado) -> lado == 0 ? fases.get(fase) : null, 0, 0);
    }

    /** "chefes" e "rolos" dizem quantos chefes e pergaminhos existem nos mundos anteriores. */
    private Torre(int mundo, int fases, Leitor leitor, int chefes, int rolos) {
        this.mundo = mundo;
        primeiras = new int[fases + 1];
        for (int f = 0; f < fases; f++) primeiras[f + 1] = primeiras[f] + leitor.fase(f, 0).size() / LINHAS;
        celulas = new char[LADOS.length][telas() * LINHAS][];
        List<int[]> comChefe = new ArrayList<>();
        for (int f = 0; f < fases; f++) {
            for (int lado = -1; lado <= 1; lado++) {
                List<String> linhas = leitor.fase(f, lado);
                if (linhas != null) ler(linhas, f, lado, comChefe, rolos);
            }
        }
        if (inicio == null || (bandeira == null) == (portal == null)) {
            throw new IllegalArgumentException("O mundo " + mundo + " precisa de um início (P) e de uma bandeira (B) ou um portal (O)");
        }
        for (int[] c : comChefe) covis.add(covil(chefes + covis.size(), c[0], c[1]));
        lampadas.sort(Comparator.comparingDouble(Ponto::y));
        chefeFinal = lampadas.isEmpty() ? -1 : chefes + covis.size();
    }

    private void ler(List<String> linhas, int fase, int lado, List<int[]> comChefe, int rolos) {
        String nome = nome(fase, lado);
        if (linhas.isEmpty() || linhas.size() % LINHAS != 0) {
            throw new IllegalArgumentException(nome + ": esperava " + LINHAS + " linhas para cada andar, veio " + linhas.size());
        }
        if (linhas.size() / LINHAS > primeira(fase + 1) - primeira(fase)) {
            throw new IllegalArgumentException(nome + ": a sala tem mais andares que a fase");
        }
        for (int i = 0; i < linhas.size(); i++) {
            String texto = linhas.get(i);
            if (texto.length() != COLUNAS) {
                throw new IllegalArgumentException(nome + ", linha " + (i + 1) + ": esperava " + COLUNAS
                    + " colunas, veio " + texto.length());
            }
            int linha = primeira(fase) * LINHAS + linhas.size() - 1 - i;
            char[] celula = celulas[lado + 1][linha] = new char[COLUNAS];
            Arrays.fill(celula, '.');
            for (int c = 0; c < COLUNAS; c++) {
                int coluna = lado * COLUNAS + c;
                switch (texto.charAt(c)) {
                    case '#', '=', '<', '>' -> celula[c] = texto.charAt(c);
                    case 'P' -> inicio = ponto(coluna, linha);
                    case 'B' -> bandeira = ponto(coluna, linha);
                    case 'O' -> portal = ponto(coluna, linha);
                    case 'C' -> comChefe.add(new int[] {coluna, linha});
                    case 'L' -> lampadas.add(ponto(coluna, linha));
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
                        ninhos.add(new Ninho(especie, linha / LINHAS, c, linha));
                        celula[c] = ventoAoLado(texto, c);
                    }
                }
            }
        }
    }

    private static char ventoAoLado(String linha, int coluna) {
        for (int c : new int[] {coluna - 1, coluna + 1}) {
            if (c >= 0 && c < COLUNAS && (linha.charAt(c) == '<' || linha.charAt(c) == '>')) return linha.charAt(c);
        }
        return '.';
    }

    private static Ponto ponto(int coluna, int linha) {
        return new Ponto(coluna * BLOCO, linha * BLOCO);
    }

    private Covil covil(int chefe, int coluna, int linha) {
        if (!solido(coluna, linha - 1)) {
            throw new IllegalArgumentException(nome(fase(linha / LINHAS), 0) + ": o chefe (C) precisa de um bloco embaixo");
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
            int mundo = mundos.size() + 1, fases = 0;
            while (arquivo(nome(mundo, fases, 0)) != null) fases++;
            Torre torre = new Torre(mundo, fases, (fase, lado) -> arquivo(nome(mundo, fase, lado)), chefes, rolos);
            mundos.add(torre);
            chefes += torre.chefes();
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

    private static String nome(int mundo, int fase, int lado) {
        return mundo + "-" + (fase + 1) + LADOS[lado + 1];
    }

    /** O nome da fase, no jogo e nos arquivos de mapa e de cenário, ou o da sala ao lado dela: "1-2" ou "1-2-direita". */
    public String nome(int fase, int lado) {
        return nome(mundo, fase, lado);
    }

    /** Onde fica a pintura de uma tela na pasta cenario: "1-2/1" é o primeiro andar da fase 1-2, contando de baixo. */
    String pintura(int tela, int lado) {
        return nome(fase(tela), lado) + "/" + (tela - primeira(fase(tela)) + 1);
    }

    /** O número do mundo, a partir de 1. */
    public int mundo() { return mundo; }

    /** Quantas fases há. */
    public int fases() { return primeiras.length - 1; }

    /** Quantas telas há de baixo até em cima, somando os andares das fases. */
    public int telas() { return primeiras[fases()]; }

    /** A fase de uma tela, a partir de 0. */
    public int fase(int tela) {
        int fase = 0;
        while (primeiras[fase + 1] <= tela) fase++;
        return fase;
    }

    /** A tela em que uma fase começa. Depois da última fase vem o número de telas. */
    public int primeira(int fase) { return primeiras[fase]; }

    /** Se há uma tela ali: lado 0 é a própria fase; -1 e 1, as salas secretas dos lados. */
    public boolean existe(int tela, int lado) {
        return tela >= 0 && tela < telas() && Math.abs(lado) <= 1 && celulas[lado + 1][tela * LINHAS] != null;
    }

    /** O que há num lugar. Onde não há fase nem sala é tudo sólido, menos o céu acima da última fase. */
    private char celula(int coluna, int linha) {
        int lado = Math.floorDiv(coluna, COLUNAS);
        if (linha < 0 || Math.abs(lado) > 1) return '#';
        if (linha >= celulas[0].length) return lado == 0 ? '.' : '#';
        char[] celula = celulas[lado + 1][linha];
        return celula == null ? '#' : celula[Math.floorMod(coluna, COLUNAS)];
    }

    public boolean solido(int coluna, int linha) {
        char c = celula(coluna, linha);
        return c == '#' || c == '=';
    }

    public boolean gelo(int coluna, int linha) {
        return celula(coluna, linha) == '=';
    }

    /** Para onde o vento sopra num lugar: -1 é a esquerda, 1 a direita e 0, onde não há vento. */
    public int vento(int coluna, int linha) {
        char c = celula(coluna, linha);
        return c == '<' ? -1 : c == '>' ? 1 : 0;
    }

    /** Se quem está de pé aqui, com esta largura, só tem gelo embaixo. */
    public boolean gelado(double x, double y, double largura) {
        int linha = (int) Math.floor(y / BLOCO + 1e-6) - 1, c1 = (int) Math.floor((x + largura - 1e-6) / BLOCO);
        boolean gelo = false;
        for (int c = (int) Math.floor((x + 1e-6) / BLOCO); c <= c1; c++) {
            if (celula(c, linha) == '#') return false;
            gelo |= celula(c, linha) == '=';
        }
        return gelo;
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

    /** O lugar mais baixo de uma tela em que dá para ficar de pé. */
    public Ponto chao(int tela) {
        for (int l = tela * LINHAS; l < (tela + 1) * LINHAS; l++) {
            for (int c = 0; c < COLUNAS - 1; c++) {
                boolean livre = !colide(c * BLOCO, l * BLOCO, Jogador.LARGURA, Jogador.ALTURA);
                if (livre && solido(c, l - 1) && solido(c + 1, l - 1)) return ponto(c, l);
            }
        }
        throw new IllegalStateException(nome(fase(tela), 0) + ": não há onde ficar de pé");
    }

    public Ponto inicio() { return inicio; }
    /** null no mundo que termina num portal, e o contrário para portal(). */
    public Ponto bandeira() { return bandeira; }
    public Ponto portal() { return portal; }
    /** Os covis dos chefes, de baixo para cima. */
    public List<Covil> covis() { return List.copyOf(covis); }
    /** As lâmpadas da arena da chefe final, de baixo para cima. Nos outros mundos não há nenhuma. */
    public List<Ponto> lampadas() { return List.copyOf(lampadas); }
    /** O número da chefe que as lâmpadas chamam, ou -1. */
    public int chefeFinal() { return chefeFinal; }
    /** Quantos chefes há neste mundo. */
    public int chefes() { return covis.size() + (chefeFinal < 0 ? 0 : 1); }
    /** Os pergaminhos escondidos, de baixo para cima. */
    public List<Pergaminho> pergaminhos() { return List.copyOf(pergaminhos); }
    /** Onde os inimigos moram, de baixo para cima. */
    public List<Ninho> ninhos() { return List.copyOf(ninhos); }
}
