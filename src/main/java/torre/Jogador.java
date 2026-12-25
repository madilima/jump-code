package torre;

/**
 * Física do jogador, em passos fixos de 1/60 s. Não depende do libGDX, então
 * pode ser simulada nos testes. Velocidades em pixels por segundo.
 */
public final class Jogador {
    // Ajuste a sensação do jogo por aqui e rode ./gradlew test para conferir
    // se a torre continua possível de vencer.
    public static final double PASSO = 1 / 60.0;
    public static final double GRAVIDADE = 990;
    public static final double QUEDA_MAX = 600;
    public static final double ANDAR = 90;
    public static final double PULO_HORIZONTAL = 210;
    public static final double PULO_MIN = 120;
    public static final double PULO_MAX = 540;
    public static final int CARGA_MAX = 36; // passos, ou seja, 0,6 s
    public static final double QUIQUE = 0.5; // fração da velocidade mantida na parede
    public static final double QUEDA_FEIA = 200; // pixels de queda para se esborrachar
    public static final double ARREMESSO_X = 300, ARREMESSO_Y = 270; // o empurrão de um chefe

    public static final int LARGURA = 18;
    public static final int ALTURA = 30;

    private final Torre torre;

    double x, y, vx, vy;
    boolean noChao = true;
    int carga;
    int olhando = 1;
    boolean esborrachado;
    int pulos, quedas, quiques;

    private boolean puloLiberado = true; // exige soltar o botão entre dois pulos
    private double picoY;
    private int telaDoPulo;

    public Jogador(Torre torre) {
        this.torre = torre;
        x = torre.inicio().x();
        y = torre.inicio().y();
        picoY = y;
    }

    public Jogador(Jogador outro) {
        torre = outro.torre;
        x = outro.x; y = outro.y; vx = outro.vx; vy = outro.vy;
        noChao = outro.noChao; carga = outro.carga; olhando = outro.olhando;
        esborrachado = outro.esborrachado;
        pulos = outro.pulos; quedas = outro.quedas; quiques = outro.quiques;
        puloLiberado = outro.puloLiberado; picoY = outro.picoY; telaDoPulo = outro.telaDoPulo;
    }

    public void passo(Entrada entrada) {
        if (!entrada.pulo()) puloLiberado = true;

        if (noChao) controlarNoChao(entrada);
        // No ar não há controle nenhum: a graça do gênero está nisso.
        if (!noChao) vy = Math.max(vy - GRAVIDADE * PASSO, -QUEDA_MAX);

        moverHorizontal();
        moverVertical();
    }

    private void controlarNoChao(Entrada entrada) {
        int direcao = entrada.direcao();
        if (direcao != 0) olhando = direcao;
        if (direcao != 0 || entrada.pulo()) esborrachado = false;

        if (entrada.pulo() && puloLiberado) {
            vx = 0;
            carga++;
            if (carga >= CARGA_MAX) saltar(direcao);
        } else if (carga > 0) {
            saltar(direcao);
        } else {
            vx = direcao * ANDAR;
        }
    }

    private void saltar(int direcao) {
        vy = PULO_MIN + (PULO_MAX - PULO_MIN) * carga / CARGA_MAX;
        vx = direcao * PULO_HORIZONTAL;
        carga = 0;
        puloLiberado = false;
        pulos++;
        sairDoChao();
    }

    private void sairDoChao() {
        noChao = false;
        picoY = y;
        telaDoPulo = tela();
    }

    private void moverHorizontal() {
        double novoX = x + vx * PASSO;
        if (vx == 0 || !torre.colide(novoX, y, LARGURA, ALTURA)) {
            x = novoX;
            return;
        }
        // Encosta na parede antes de reagir a ela.
        x = vx > 0
            ? Math.floor((novoX + LARGURA) / Torre.BLOCO) * Torre.BLOCO - LARGURA
            : Math.ceil(novoX / Torre.BLOCO) * Torre.BLOCO;
        if (noChao) {
            vx = 0;
        } else {
            vx = -vx * QUIQUE; // volta de costas: continua olhando para a parede
            quiques++;
        }
    }

    private void moverVertical() {
        if (noChao) {
            if (!torre.colide(x, y - 1, LARGURA, ALTURA)) {
                carga = 0;
                vy = 0;
                sairDoChao(); // andou para fora da plataforma
            }
            return;
        }
        double novoY = y + vy * PASSO;
        if (!torre.colide(x, novoY, LARGURA, ALTURA)) {
            y = novoY;
            picoY = Math.max(picoY, y);
        } else if (vy > 0) {
            y = Math.floor((novoY + ALTURA) / Torre.BLOCO) * Torre.BLOCO - ALTURA;
            vy = 0; // cabeçada no teto
        } else {
            y = Math.ceil(novoY / Torre.BLOCO) * Torre.BLOCO;
            pousar();
        }
    }

    private void pousar() {
        noChao = true;
        vx = 0;
        vy = 0;
        esborrachado = picoY - y > QUEDA_FEIA;
        if (tela() < telaDoPulo) quedas++;
    }

    /** Joga o jogador para longe, sem defesa: é o que um chefe faz com quem erra demais. */
    public void arremessar(int direcao) {
        vx = direcao * ARREMESSO_X;
        vy = ARREMESSO_Y;
        carga = 0;
        sairDoChao();
    }

    /**
     * Fase em que o jogador está, contando de baixo a partir de 0. Só sobe quando ele sai inteiro por cima,
     * para um pulo que raspa a divisa não piscar a tela de cima.
     */
    public int tela() {
        int t = (int) Math.floor(y / Torre.ALTURA_TELA);
        return Math.max(0, Math.min(t, torre.telas() - 1));
    }

    /** 0 dentro da torre; -1 e 1 nas salas secretas da esquerda e da direita. */
    public int lado() {
        return Math.floorDiv((int) Math.floor(x + LARGURA / 2.0), Torre.LARGURA);
    }

    public boolean chegou() {
        return pisa(torre.bandeira().x(), torre.bandeira().x() + Torre.BLOCO, torre.bandeira().y());
    }

    /** Se está de pé na plataforma que um chefe guarda. */
    public boolean noCovil(Torre.Covil covil) {
        return pisa(covil.x0(), covil.x1(), covil.y());
    }

    private boolean pisa(double x0, double x1, double altura) {
        return noChao && x < x1 && x + LARGURA > x0 && Math.abs(y - altura) < 1;
    }

    /** Se encosta no pergaminho, que ocupa um bloco. */
    public boolean alcanca(Torre.Ponto p) {
        return x < p.x() + Torre.BLOCO && x + LARGURA > p.x() && y < p.y() + Torre.BLOCO && y + ALTURA > p.y();
    }
}
