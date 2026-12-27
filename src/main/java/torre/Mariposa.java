package torre;

import java.util.List;

/**
 * A chefe final enquanto voa: o que ela faz para derrubar o cavaleiro e quais lâmpadas estão acesas. Nada a vence no
 * ar. A espada acende uma lâmpada, a luz a atrai, e ali quem decide é o Duelo. Anda em passos, junto com a física, e
 * não depende do libGDX, então pode ser simulada nos testes.
 */
final class Mariposa {
    /**
     * Ela ESPERA até a luta começar. Depois, em MIRA solta o pó das asas em cima do cavaleiro, em VENTA empurra quem está
     * no ar e em ESPREITA se põe na altura dele para, em INVESTE, atravessar a tela. TONTA, ela não faz nada.
     */
    enum Acao { ESPERA, VOA, MIRA, VENTA, ESPREITA, INVESTE, TONTA, VAI_A_LUZ, NA_LUZ }

    // Em passos de 1/60 s.
    static final int MIRAR = 42, JUNTAR_VENTO = 50, SOPRAR = 110, ESPREITAR = 90, TONTURA = 150;
    /** No fim de ESPREITAR ela já não muda de altura: é o tempo que o jogador tem para sair da frente. */
    static final int TRAVADA = 46;
    private static final int FIRME = 200; // depois de uma tontura, por quanto tempo nada a atordoa de novo
    private static final int TREGUA = 80; // do começo da luta, ou de um golpe, até o ataque seguinte

    /** O que ela faz entre uma lâmpada e a seguinte, na ordem e de novo, e quanto descansa entre os ataques. */
    private static final Acao[][] ATAQUES = {
        {Acao.MIRA},
        {Acao.MIRA, Acao.VENTA, Acao.MIRA},
        {Acao.ESPREITA, Acao.MIRA, Acao.VENTA},
        {Acao.MIRA, Acao.ESPREITA, Acao.MIRA, Acao.VENTA},
        {Acao.ESPREITA, Acao.MIRA, Acao.VENTA, Acao.MIRA},
    };
    private static final int[] DESCANSO = {170, 150, 130, 115, 100};
    /** Para onde vai cada nuvem de pó, em radianos a partir da mira. Nas duas últimas lâmpadas são três de uma vez. */
    private static final double[] UMA = {0}, TRES = {-0.3, 0, 0.3}, NADA = {};

    // Em pixels, a partir do meio do corpo dela.
    private static final double MEIA_LARGURA = 17, MEIA_ALTURA = 24, INVESTINDO_X = 34, INVESTINDO_Y = 15;
    private static final double INVESTIDA = 5.4; // pixels por passo
    private static final double ACIMA_DA_LUZ = 84; // onde ela para, acima da base da lâmpada
    private static final double ABAIXO_DO_TETO = 72; // e, ali, até onde ela cabe na tela
    private static final int LAMPADA = 18, LAMPADA_ALTA = 34, LENTE = 44, LENTE_ALTA = 72; // a última é a lente do farol

    private final List<Torre.Ponto> lampadas;
    Acao acao = Acao.ESPERA;
    int tempo; // passos desde o começo da ação
    double x, y, antesX, antesY; // o meio do corpo; antes: no passo anterior, para o desenho não andar aos trancos
    private double vx, vy;
    /** De que lado da tela ela fica, e para que lado sopra ou investe: -1 é a esquerda e 1 a direita. */
    int lado = 1, rumo = 1;
    private int acesas, espera, vez, firme, passos;

    Mariposa(Torre arena) {
        lampadas = arena.lampadas();
        x = antesX = Torre.LARGURA / 2.0 + 40;
        y = antesY = 0.66 * Torre.ALTURA_TELA;
    }

    // ---- o que ela faz

    void passo(Jogador j) {
        antesX = x;
        antesY = y;
        tempo++;
        passos++;
        if (firme > 0) firme--;
        double meio = j.x + Jogador.LARGURA / 2.0, base = j.tela() * Torre.ALTURA_TELA;
        switch (acao) {
            case ESPERA -> { }
            case VOA -> {
                rondar(meio, base, 0.03);
                if (--espera <= 0) atacar(meio);
            }
            case MIRA -> {
                rondar(meio, base, 0.012);
                if (tempo > MIRAR) descansar();
            }
            case VENTA -> {
                rondar(meio, base, 0.02);
                if (tempo > JUNTAR_VENTO + SOPRAR) descansar();
            }
            case ESPREITA -> {
                boolean travou = tempo > ESPREITAR - TRAVADA;
                irPara(lado < 0 ? 34 : Torre.LARGURA - 34, travou ? y : j.y + Jogador.ALTURA / 2.0, 0.1);
                if (travou) vy = 0;
                if (tempo > ESPREITAR) mudar(Acao.INVESTE);
            }
            case INVESTE -> {
                x += rumo * INVESTIDA;
                if (rumo > 0 ? x > Torre.LARGURA + 40 : x < -40) descansar();
            }
            case TONTA -> {
                irPara(x + 0.4 * Math.sin(tempo * 0.21), Math.max(base + 60, y - 6), 0.05);
                if (tempo > TONTURA) descansar();
            }
            case VAI_A_LUZ, NA_LUZ -> {
                Torre.Ponto l = lampadas.get(acesas);
                double teto = (Math.floor(l.y() / Torre.ALTURA_TELA) + 1) * Torre.ALTURA_TELA - ABAIXO_DO_TETO;
                double luzX = l.x() + Torre.BLOCO / 2.0, luzY = Math.min(l.y() + ACIMA_DA_LUZ, teto);
                irPara(luzX + 5 * Math.sin(passos * 0.05), luzY + 4 * Math.sin(passos * 0.083), 0.06);
                if (acao == Acao.VAI_A_LUZ && Math.hypot(x - luzX, y - luzY) < 12) mudar(Acao.NA_LUZ);
            }
        }
    }

    /** Fica no alto da tela do cavaleiro, do lado oposto ao dele. */
    private void rondar(double meio, double base, double pressa) {
        double centro = Torre.LARGURA / 2.0;
        if (Math.abs(meio - centro) > 36) lado = meio < centro ? 1 : -1;
        irPara(centro + lado * (112 + 38 * Math.sin(passos * 0.019)), base + 238 + 26 * Math.sin(passos * 0.033), pressa);
    }

    /** Chega mais devagar quanto mais perto está, sem mudar de velocidade de repente. */
    private void irPara(double paraX, double paraY, double pressa) {
        vx += ((paraX - x) * pressa - vx) * 0.14;
        vy += ((paraY - y) * pressa - vy) * 0.14;
        x += vx;
        y += vy;
    }

    private void atacar(double meio) {
        Acao[] lista = ATAQUES[Math.min(acesas, ATAQUES.length - 1)];
        mudar(lista[vez++ % lista.length]);
        rumo = acao == Acao.ESPREITA ? -lado : meio < x ? -1 : 1; // o vento sopra para longe dela
    }

    private void descansar() {
        mudar(Acao.VOA);
        espera = DESCANSO[Math.min(acesas, DESCANSO.length - 1)];
    }

    private void mudar(Acao nova) {
        acao = nova;
        tempo = 0;
    }

    /** As nuvens de pó que saem neste passo: o desvio de cada uma. Quase sempre, nenhuma. */
    double[] soltou() {
        return acao != Acao.MIRA || tempo != MIRAR ? NADA : acesas < 3 ? UMA : TRES;
    }

    /** Para onde o vento das asas dela empurra agora, ou 0. */
    int sopro() {
        return acao == Acao.VENTA && tempo > JUNTAR_VENTO ? rumo : 0;
    }

    /** Quanto ela já se preparou para atacar, de 0 a 1. É quando os olhos das asas se acendem. */
    double ameaca() {
        return switch (acao) {
            case MIRA -> Math.min(1, tempo / (double) MIRAR);
            case VENTA -> Math.min(1, tempo / (double) JUNTAR_VENTO);
            case ESPREITA -> Math.min(1, tempo / (double) ESPREITAR);
            case INVESTE -> 1;
            default -> 0;
        };
    }

    /** Se ela já escolheu a altura em que vai atravessar a tela. */
    boolean travou() {
        return acao == Acao.ESPREITA && tempo > ESPREITAR - TRAVADA;
    }

    // ---- o que fazem com ela

    boolean toca(double esquerda, double baixo, double largura, double altura) {
        boolean investe = acao == Acao.INVESTE;
        double mx = investe ? INVESTINDO_X : MEIA_LARGURA, my = investe ? INVESTINDO_Y : MEIA_ALTURA;
        return x - mx < esquerda + largura && x + mx > esquerda && y - my < baixo + altura && y + my > baixo;
    }

    /** Só machuca quem fica na frente dela quando ela atravessa a tela. */
    boolean machuca(Jogador j) {
        return acao == Acao.INVESTE && toca(j.x + 2, j.y + 2, Jogador.LARGURA - 4, Jogador.ALTURA - 4);
    }

    /** Se um golpe agora a deixaria tonta. */
    boolean fraqueja() {
        return firme == 0 && acao != Acao.ESPERA && !atraida();
    }

    /** Um golpe, um poder ou o próprio pó de volta a deixam tonta. Devolve se deu certo. */
    boolean atordoar() {
        if (!fraqueja()) return false;
        mudar(Acao.TONTA);
        firme = TONTURA + FIRME;
        return true;
    }

    // ---- as lâmpadas

    /** Quantas lâmpadas já ficaram acesas de vez. */
    int acesas() {
        return acesas;
    }

    /** Se uma lâmpada está com luz: as que já valeram e a que está atraindo a mariposa. */
    boolean acesa(int lampada) {
        return lampada < acesas || lampada == acesas && atraida();
    }

    /** Se é a lâmpada da vez: a que pisca, esperando um golpe. */
    boolean chama(int lampada) {
        return lampada == acesas && acao != Acao.ESPERA && !atraida();
    }

    /** Se ela viu a luz: vai até lá e fica, sem atacar ninguém. */
    boolean atraida() {
        return acao == Acao.VAI_A_LUZ || acao == Acao.NA_LUZ;
    }

    /** Se um golpe neste retângulo acende a próxima lâmpada. Uma por vez, de baixo para cima. */
    boolean tocaLampada(double esquerda, double baixo, double largura, double altura) {
        if (acao == Acao.ESPERA || atraida() || acesas == lampadas.size()) return false;
        Torre.Ponto l = lampadas.get(acesas);
        boolean lente = acesas == lampadas.size() - 1;
        double larga = lente ? LENTE : LAMPADA, alta = lente ? LENTE_ALTA : LAMPADA_ALTA, x0 = l.x() + (Torre.BLOCO - larga) / 2;
        return x0 < esquerda + largura && x0 + larga > esquerda && l.y() < baixo + altura && l.y() + alta > baixo;
    }

    void acender() {
        mudar(Acao.VAI_A_LUZ);
    }

    /** Volta para a luta, com tantas lâmpadas acesas de vez: uma para cada problema já resolvido. */
    void lutar(int acesas) {
        this.acesas = acesas;
        mudar(Acao.VOA);
        espera = TREGUA;
        vez = 0;
        firme = 0;
    }

    /** O jogo parou: entre um quadro e outro ela não anda mais. */
    void parar() {
        antesX = x;
        antesY = y;
    }
}
