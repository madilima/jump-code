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
    public static final double TRANCO_X = 110, TRANCO_Y = 130; // o de um inimigo
    // No gelo e no vento a velocidade muda aos poucos: estes são em pixels por segundo, a cada segundo.
    public static final double GELO_ANDA = 360, GELO_FREIA = 180; // com e sem uma direção apertada
    public static final double GELO_POUSO = 0.5; // fração da velocidade mantida por quem pousa no gelo
    public static final double VENTO = 150, VENTO_MAX = 260; // e até que velocidade o vento leva alguém

    public static final int LARGURA = 18;
    public static final int ALTURA = 30;
    /** Quantos pixels do corpo precisam estar em cima de um bloco. Com menos, ele escorrega da quina e segue caindo. */
    public static final int APOIO = 6;

    private final Torre torre;

    double x, y, vx, vy;
    boolean noChao = true;
    int carga;
    int olhando = 1;
    boolean esborrachado;
    int pulos, quedas, quiques;
    /** O vento que a chefe final faz com as asas, na torre inteira: -1 é para a esquerda, 1 para a direita e 0 é nenhum. */
    int sopro;

    private boolean puloLiberado = true; // exige soltar o botão entre dois pulos
    private double picoY;
    private int telaDoPulo;
    private Torre.Covil lancadoDe; // de onde um chefe o jogou, enquanto ele não cai para fora de lá

    public Jogador(Torre torre) {
        this.torre = torre;
        x = torre.inicio().x();
        y = torre.inicio().y();
        picoY = y;
    }

    /** O mesmo cavaleiro, no começo de outro mundo: leva a conta dos pulos e das quedas. */
    public Jogador(Torre torre, Jogador antes) {
        this(torre);
        pulos = antes.pulos;
        quedas = antes.quedas;
        quiques = antes.quiques;
    }

    public Jogador(Jogador outro) {
        torre = outro.torre;
        x = outro.x; y = outro.y; vx = outro.vx; vy = outro.vy;
        noChao = outro.noChao; carga = outro.carga; olhando = outro.olhando;
        esborrachado = outro.esborrachado;
        pulos = outro.pulos; quedas = outro.quedas; quiques = outro.quiques;
        puloLiberado = outro.puloLiberado; picoY = outro.picoY; telaDoPulo = outro.telaDoPulo;
        lancadoDe = outro.lancadoDe; sopro = outro.sopro;
    }

    public void passo(Entrada entrada) {
        if (!entrada.pulo()) puloLiberado = true;

        if (noChao) controlarNoChao(entrada);
        // No ar não há controle nenhum: a graça do gênero está nisso.
        if (!noChao) {
            vy = Math.max(vy - GRAVIDADE * PASSO, -QUEDA_MAX);
            ventar();
        }

        moverHorizontal();
        moverVertical();
    }

    private void controlarNoChao(Entrada entrada) {
        int direcao = entrada.direcao();
        if (direcao != 0) olhando = direcao;
        if (direcao != 0 || entrada.pulo()) esborrachado = false;

        if (entrada.pulo() && puloLiberado) {
            andar(0);
            carga++;
            if (carga >= CARGA_MAX) saltar(direcao);
        } else if (carga > 0) {
            saltar(direcao);
        } else {
            andar(direcao);
        }
    }

    /** No chão comum ele anda e para na hora; no gelo, pega e perde velocidade aos poucos. */
    private void andar(int direcao) {
        double alvo = direcao * ANDAR, muda = (direcao == 0 ? GELO_FREIA : GELO_ANDA) * PASSO;
        if (!torre.gelado(x, y, LARGURA)) vx = alvo;
        else vx = vx < alvo ? Math.min(alvo, vx + muda) : Math.max(alvo, vx - muda);
    }

    private void ventar() {
        int vento = torre.vento((int) Math.floor((x + LARGURA / 2.0) / Torre.BLOCO), (int) Math.floor((y + ALTURA / 2.0) / Torre.BLOCO));
        if (vento == 0) vento = sopro;
        if (vento != 0 && vx * vento < VENTO_MAX) vx += vento * VENTO * PASSO;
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
            if (!apoiado(y - 1) && !preso(y - 1)) {
                carga = 0;
                vy = 0;
                sairDoChao(); // andou para fora da plataforma
            }
            return;
        }
        double novoY = y + vy * PASSO;
        if (vy < 0 && torre.colide(x, novoY, LARGURA, ALTURA) && !apoiado(novoY)) x = foraDaQuina(novoY);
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

    /** Se o que há embaixo segura o jogador: um bloco sob o meio do corpo, ou um de cada lado. */
    private boolean apoiado(double altura) {
        return torre.colide(x + APOIO, altura, LARGURA - 2 * APOIO, ALTURA)
            || torre.colide(x, altura, APOIO, ALTURA) && torre.colide(x + LARGURA - APOIO, altura, APOIO, ALTURA);
    }

    /** Se ele está só com a beirada do corpo numa quina, mas sem espaço para escorregar: fica ali de pé. */
    private boolean preso(double altura) {
        return torre.colide(x, altura, LARGURA, ALTURA) && foraDaQuina(altura) == x;
    }

    /** Onde o jogador passa rente ao bloco em que só a beirada do corpo encostou. Se não couber ali, fica onde está. */
    private double foraDaQuina(double altura) {
        double livre = torre.colide(x, altura, APOIO, ALTURA)
            ? Math.ceil(x / Torre.BLOCO) * Torre.BLOCO
            : Math.floor((x + LARGURA) / Torre.BLOCO) * Torre.BLOCO - LARGURA;
        return torre.colide(livre, altura, LARGURA, ALTURA) ? x : livre;
    }

    private void pousar() {
        noChao = true;
        // Uma parede ou o teto o trouxe de volta para o chefe: quica até sair, ou até perder a força.
        if (lancadoDe != null && noCovil(lancadoDe) && Math.abs(vx) > ANDAR / 4) {
            noChao = false;
            vy = ARREMESSO_Y / 2;
            return;
        }
        lancadoDe = null;
        vx = torre.gelado(x, y, LARGURA) ? vx * GELO_POUSO : 0;
        vy = 0;
        esborrachado = picoY - y > QUEDA_FEIA;
        if (tela() < telaDoPulo) quedas++;
    }

    /** Joga o jogador para longe, sem defesa: é o que um chefe faz com quem erra demais. */
    public void arremessar(Torre.Covil covil) {
        vx = covil.saida(x + LARGURA / 2.0) * ARREMESSO_X;
        vy = ARREMESSO_Y;
        carga = 0;
        lancadoDe = covil;
        sairDoChao();
    }

    /** O que a chefe final faz com quem erra demais: varre o cavaleiro para um lado, e ele cai até bater em algo. */
    void varrer(int lado) {
        vx = lado * ARREMESSO_X;
        vy = ARREMESSO_Y;
        carga = 0;
        sairDoChao();
    }

    /** Se um chefe o jogou longe e ele ainda não caiu. */
    public boolean arremessado() {
        return lancadoDe != null;
    }

    /** O tranco de quem encosta num inimigo: perde a carga do pulo e vai para trás. No ar, perde também a subida. */
    public void empurrar(int lado) {
        vx = lado * TRANCO_X * Rigor.doMundo(torre.mundo()).tranco();
        carga = 0;
        puloLiberado = false;
        if (!noChao) {
            vy = Math.min(vy, 0);
            return;
        }
        vy = TRANCO_Y;
        esborrachado = false;
        sairDoChao();
    }

    /** Se está de pé e não escorrega mais. */
    public boolean parado() {
        return noChao && vx == 0;
    }

    /** Fica de pé, se estava esborrachado no chão. */
    void levantar() {
        esborrachado = false;
    }

    /**
     * Tela em que o jogador está, contando de baixo a partir de 0. Só sobe quando ele sai inteiro por cima,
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

    /** O mundo em que o jogador está, a partir de 1. */
    public int mundo() {
        return torre.mundo();
    }

    public boolean chegou() {
        return em(torre.bandeira());
    }

    /** Se está de pé na frente do portal, aberto ou não. */
    public boolean noPortal() {
        return em(torre.portal());
    }

    private boolean em(Torre.Ponto p) {
        return p != null && pisa(p.x(), p.x() + Torre.BLOCO, p.y());
    }

    /** Se está de pé na plataforma que um chefe guarda. */
    public boolean noCovil(Torre.Covil covil) {
        return pisa(covil.x0(), covil.x1(), covil.y());
    }

    private boolean pisa(double x0, double x1, double altura) {
        return noChao && x < x1 && x + LARGURA > x0 && Math.abs(y - altura) < 1;
    }

    /** Se encosta no pergaminho, que ocupa um bloco. */
    public boolean alcanca(Torre.Pergaminho p) {
        return x < p.x() + Torre.BLOCO && x + LARGURA > p.x() && y < p.y() + Torre.BLOCO && y + ALTURA > p.y();
    }
}
