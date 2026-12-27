package torre;

/** Uma criatura e o pedaço da torre que ela guarda. Ela nunca sai dele: é com isso que os testes contam. */
final class Inimigo {
    private static final int TONTO = 24, CONGELADO = 300, VOLTA = 1500; // em passos
    private static final int FOLGA = 2; // pixels do cavaleiro que podem raspar numa criatura sem problema
    private static final int MIRA = 40, RECARGA = 130, MERGULHO = 84; // em passos
    /** Até onde vai o tiro de um olho, em pixels. */
    static final int ALCANCE_DO_TIRO = 150;

    final Especie especie;
    final Torre.Ninho ninho;
    private final Torre torre;
    private final Rigor rigor;
    private double x0, x1, y0, y1; // até onde vai a origem do desenho: os pés de quem anda, o meio de quem voa

    double x, y, antesX, antesY; // antes: no passo anterior, para o desenho não andar aos trancos
    int olhando;
    private double base, altura; // onde ela estaria sem os empurrões
    private double recuo, impulso;
    private double tempo; // em segundos: move as asas, os pulos e o voo
    private int volta; // quantas vezes a animação já se repetiu
    private int vida, tonto, gelo, sumido;
    private int mira, recarga; // de quem atira: quantos passos faltam para o tiro sair, e para poder mirar de novo
    private int mergulho; // do pássaro: quantos passos faltam para ele voltar ao alto

    Inimigo(Torre torre, Torre.Ninho ninho) {
        this.torre = torre;
        this.ninho = ninho;
        especie = ninho.especie();
        rigor = Rigor.doMundo(torre.mundo());
        if (especie.anda) medirPlataforma();
        else medirCeu();
        nascer();
    }

    private void nascer() {
        vida = especie.vida + rigor.vida();
        tonto = gelo = sumido = mira = mergulho = 0;
        recarga = RECARGA / 2;
        recuo = impulso = 0;
        // Cada uma começa num ponto diferente da animação, para não andarem juntas.
        volta = 0;
        tempo = (ninho.coluna() * 7 + ninho.linha() * 3) % 10 / 10.0 * especie.quadros.segundos();
        olhando = ninho.coluna() % 2 == 0 ? 1 : -1;
        x = base = Math.max(x0, Math.min(x1, (ninho.coluna() + 0.5) * Torre.BLOCO));
        y = altura = (y0 + y1) / 2;
        antesX = x;
        antesY = y;
    }

    // ---- o pedaço que ela guarda

    private void medirPlataforma() {
        int linha = ninho.linha(), a = ninho.coluna(), b = a;
        while (pisa(a - 1, linha)) a--;
        while (pisa(b + 1, linha)) b++;
        double meio = (ninho.coluna() + 0.5) * Torre.BLOCO, lado = especie.espaco()[2];
        double alcance = especie == Especie.COBRA ? 96 : 66;
        x0 = Math.max(a * Torre.BLOCO + lado, meio - alcance);
        x1 = Math.min((b + 1) * Torre.BLOCO - lado, meio + alcance);
        if (x0 > x1) throw new IllegalArgumentException(fase() + ": a plataforma é estreita demais para " + especie);
        y0 = y1 = linha * Torre.BLOCO;
    }

    private String fase() {
        return torre.nome(torre.fase(ninho.tela()), 0);
    }

    private boolean pisa(int coluna, int linha) {
        return coluna >= 0 && coluna < Torre.COLUNAS && torre.solido(coluna, linha - 1) && !torre.solido(coluna, linha)
            && !torre.solido(coluna, linha + 1);
    }

    private void medirCeu() {
        x0 = x1 = (ninho.coluna() + 0.5) * Torre.BLOCO;
        y0 = y1 = (ninho.linha() + 0.5) * Torre.BLOCO;
        if (!cabe()) throw new IllegalArgumentException(fase() + ": não há espaço para " + especie + " em volta do ninho");
        int[] alcance = switch (especie) { // para os lados, para cima e para baixo
            case MORCEGO -> new int[] {84, 14};
            case FANTASMA -> new int[] {66, 40};
            case OLHO -> new int[] {54, 36};
            case CAVEIRA -> new int[] {78, 30};
            case AGUAVIVA -> new int[] {10, 48};
            case PASSARO -> new int[] {90, 34};
            case CENTELHA -> new int[] {46, 46};
            default -> new int[] {40, 30};
        };
        boolean deLadoAntes = especie != Especie.AGUAVIVA;
        for (int i = 0; i < 2; i++) {
            boolean deLado = deLadoAntes == (i == 0);
            for (int n = 0; n < alcance[deLado ? 0 : 1]; n++) {
                if (deLado) {
                    x0--;
                    if (!cabe()) x0++;
                    x1++;
                    if (!cabe()) x1--;
                } else {
                    y0--;
                    if (!cabe()) y0++;
                    y1++;
                    if (!cabe()) y1--;
                }
            }
        }
    }

    /** Se tudo o que ela alcança está livre e dentro da tela. O fantasma atravessa as paredes. */
    private boolean cabe() {
        double[] z = zona();
        double chao = ninho.tela() * Torre.ALTURA_TELA;
        if (z[0] < 0 || z[2] > Torre.LARGURA || z[1] < chao || z[3] > chao + Torre.ALTURA_TELA) return false;
        return especie == Especie.FANTASMA || !torre.colide(z[0], z[1], z[2] - z[0], z[3] - z[1]);
    }

    /** Todo lugar em que o corpo dela pode estar: esquerda, baixo, direita, cima. */
    double[] zona() {
        int[] e = especie.espaco();
        return new double[] {x0 + e[0], y0 + e[1], x1 + e[2], y1 + e[3]};
    }

    /** Todo lugar em que ela pode acertar alguém: onde o corpo chega e, se ela atira, até onde vai o tiro. */
    double[] perigo() {
        double[] z = zona();
        if (!atira()) return z;
        double longe = ALCANCE_DO_TIRO + Combate.Disparo.RAIO;
        return new double[] {Math.max(0, x0 - longe), z[1], Math.min(Torre.LARGURA, x1 + longe), z[3]};
    }

    private boolean atira() {
        return especie == Especie.OLHO && rigor.atira();
    }

    // ---- o que ela faz

    void passo(Jogador j) {
        boolean naTela = j.tela() == ninho.tela() && j.lado() == 0;
        antesX = x;
        antesY = y;
        if (sumido > 0) {
            // Só volta enquanto ninguém está olhando.
            if (!naTela && --sumido == 0) nascer();
            return;
        }
        if (gelo > 0) {
            gelo--;
            return;
        }
        recuo = recuo * 0.92 + impulso;
        impulso *= 0.8;
        if (tonto > 0) {
            tonto--;
            mira = 0;
        } else {
            tempo += Jogador.PASSO * rigor.ritmo();
            if (!mirar(j, naTela)) mover(j, naTela);
        }
        x = Math.max(x0, Math.min(x1, base + recuo));
        y = Math.max(y0, Math.min(y1, altura));
    }

    /** Quem atira para e encara o cavaleiro antes de cada tiro. Devolve se está fazendo isso. */
    private boolean mirar(Jogador j, boolean naTela) {
        if (!atira()) return false;
        if (mira > 0) {
            mira--;
            return true;
        }
        if (recarga > 0) recarga--;
        double longe = j.x + Jogador.LARGURA / 2.0 - x;
        boolean naFrente = naTela && y > j.y && y < j.y + Jogador.ALTURA && Math.abs(longe) > 30 && Math.abs(longe) < ALCANCE_DO_TIRO;
        if (recarga > 0 || !naFrente) return false;
        olhando = longe < 0 ? -1 : 1;
        mira = MIRA;
        recarga = (int) (RECARGA / rigor.ritmo());
        return true;
    }

    /** Se o tiro sai neste passo, para o lado em que ela olha. */
    boolean disparou() {
        return mira == 1 && gelo == 0 && tonto == 0;
    }

    /** Quanto falta para o tiro sair, de 0, quando começa a mirar, a 1. */
    double pontaria() {
        return mira == 0 ? 0 : 1 - (double) mira / MIRA;
    }

    private void mover(Jogador j, boolean naTela) {
        double meio = (x0 + x1) / 2, ax = (x1 - x0) / 2, meioY = (y0 + y1) / 2, ay = (y1 - y0) / 2;
        double longe = j.x + Jogador.LARGURA / 2.0 - base, acima = j.y - altura; // do cavaleiro até ela
        boolean noChaoDela = naTela && Math.abs(acima) < 40 && longe > x0 - base - 60 && longe < x1 - base + 60;
        int repeticao = (int) (tempo / especie.quadros.segundos());
        boolean novoPulo = repeticao != volta;
        volta = repeticao;
        switch (especie) {
            case GOSMA -> {
                if (novoPulo && semEspaco(20)) olhando = -olhando;
                if (especie.noAr(quadro())) base += olhando * 0.9;
            }
            case RA -> {
                if (novoPulo && noChaoDela && Math.abs(longe) > 8) olhando = longe < 0 ? -1 : 1;
                if (novoPulo && semEspaco(12)) olhando = -olhando;
                if (especie.noAr(quadro())) base += olhando * 1.5;
            }
            case COBRA -> {
                boolean caca = noChaoDela && Math.abs(acima) < 14;
                if (caca && Math.abs(longe) > 10) olhando = longe < 0 ? -1 : 1;
                else if (!caca && semEspaco(1)) olhando = -olhando;
                base += olhando * rigor.ritmo() * (caca ? 1 : 0.45);
                if (caca) tempo += Jogador.PASSO;
            }
            case MORCEGO -> voar(meio + ax * Math.sin(tempo * 1.3), meioY + ay * Math.sin(tempo * 2.9));
            case FANTASMA -> {
                boolean persegue = naTela && Math.abs(longe) < 150 && Math.abs(acima) < 120;
                double dx = persegue ? longe : meio - base, dy = (persegue ? j.y + Jogador.ALTURA / 2.0 : meioY) - altura;
                double d = Math.hypot(dx, dy), v = Math.min(d, 0.42 * rigor.ritmo());
                if (d > 1) voar(base + dx / d * v, altura + dy / d * v);
            }
            case OLHO -> {
                double alvo = naTela ? j.y + Jogador.ALTURA / 2.0 : meioY;
                voar(meio + ax * Math.sin(tempo * 0.8), altura + Math.max(-0.5, Math.min(0.5, alvo - altura)));
            }
            case CAVEIRA -> voar(meio + ax * Math.sin(tempo * 1.05), meioY + ay * Math.sin(tempo * 3.3));
            case AGUAVIVA -> voar(meio + ax * Math.sin(tempo * 0.5), meioY + ay * Math.sin(tempo * 1.1));
            case BOITATA -> voar(meio + ax * Math.cos(tempo * 1.9), meioY + ay * Math.sin(tempo * 1.9));
            case PASSARO -> {
                // Passeia no alto e mergulha quando o cavaleiro passa embaixo.
                if (mergulho > 0) mergulho--;
                else if (naTela && Math.abs(longe) < 50 && acima < 0) mergulho = MERGULHO;
                voar(meio + ax * Math.sin(tempo * 0.9), y1 - 2 * ay * Math.sin(Math.PI * mergulho / MERGULHO));
            }
            case CENTELHA -> {
                // Dá a volta no quadrado que ela guarda, sempre na mesma velocidade.
                double lados = 4 * (ax + ay), onde = tempo * 62 % Math.max(1, lados);
                double x = Math.min(onde, 2 * ax) - Math.max(0, Math.min(onde - 2 * ax - 2 * ay, 2 * ax));
                double y = Math.max(0, Math.min(onde - 2 * ax, 2 * ay)) - Math.max(0, onde - 4 * ax - 2 * ay);
                voar(x0 + x, y0 + y);
            }
        }
        base = Math.max(x0, Math.min(x1, base));
        altura = Math.max(y0, Math.min(y1, altura));
    }

    private void voar(double paraX, double paraY) {
        if (Math.abs(paraX - base) > 0.05) olhando = paraX < base ? -1 : 1;
        base = paraX;
        altura = paraY;
    }

    /** Se faltam menos do que estes pixels para acabar o pedaço dela, para o lado que ela olha. */
    private boolean semEspaco(double pixels) {
        return olhando > 0 ? base + pixels > x1 : base - pixels < x0;
    }

    int quadro() {
        return especie.quadros.em(tempo);
    }

    // ---- o que fazem com ela

    /** O jogo parou: entre um quadro e outro ela não anda mais. */
    void parar() {
        antesX = x;
        antesY = y;
    }

    boolean viva() { return sumido == 0; }
    boolean congelada() { return gelo > 0; }
    /** Acabou de levar um golpe: não machuca ninguém e pisca. */
    boolean tonta() { return tonto > 0; }

    double meioX() {
        double[] c = corpo();
        return (c[0] + c[2]) / 2;
    }

    double meioY() {
        double[] c = corpo();
        return (c[1] + c[3]) / 2;
    }

    /** Onde o corpo está agora: esquerda, baixo, direita, cima. */
    double[] corpo() {
        int[] c = especie.corpo(quadro());
        return new double[] {x + (olhando < 0 ? -c[2] : c[0]), y + c[1], x + (olhando < 0 ? -c[0] : c[2]), y + c[3]};
    }

    boolean toca(double esquerda, double baixo, double largura, double alturaDele) {
        double[] c = corpo();
        return viva() && c[0] < esquerda + largura && c[2] > esquerda && c[1] < baixo + alturaDele && c[3] > baixo;
    }

    /** Se machuca o cavaleiro agora. */
    boolean machuca(Jogador j) {
        return !congelada() && !tonta()
            && toca(j.x + FOLGA, j.y + FOLGA, Jogador.LARGURA - 2 * FOLGA, Jogador.ALTURA - 2 * FOLGA);
    }

    /** Leva um golpe que a joga para um lado. Congelada, ela se parte com o dobro do dano. Devolve se foi o fim dela. */
    boolean ferir(int dano, int lado) {
        vida -= gelo > 0 ? 2 * dano : dano;
        gelo = 0;
        tonto = TONTO;
        impulso = lado * 3.4;
        if (vida > 0) return false;
        sumido = VOLTA;
        return true;
    }

    void congelar() {
        gelo = CONGELADO;
        mira = 0;
    }
}
