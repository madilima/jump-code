package torre;

import java.util.ArrayDeque;
import java.util.Deque;

/**
 * O bicho que segue o jogador. Na mesma plataforma, ele anda até ficar ao lado. Quando o jogador pula, ele corre até o
 * mesmo lugar e repete o pulo, passo por passo: por onde o cavaleiro coube, ele também cabe. Não muda nada na subida:
 * nenhum inimigo o acerta. Não depende do libGDX, então pode ser simulado nos testes.
 */
final class Companheiro {
    /** As linhas da imagem, na ordem em que o script as grava, quantos quadros cada uma tem e quantos passam por segundo. */
    enum Acao {
        PARADO(6, 6), ANDANDO(8, 0), CORRENDO(8, 0), SENTADO(8, 5), PISCANDO(8, 5), PREPARANDO(4, 14), SUBINDO(2, 8),
        CAINDO(2, 10), DORMINDO(4, 1.6), FELIZ(6, 9), SUSTO(2, 12);

        final int quadros;
        final double porSegundo; // 0 em quem segue a distância, e não o tempo

        Acao(int quadros, double porSegundo) {
            this.quadros = quadros;
            this.porSegundo = porSegundo;
        }
    }

    // Em pixels, entre o meio dele e o do jogador. Entre PERTO e LONGE ele fica quieto.
    private static final double PERTO = 20, AO_LADO = 29, LONGE = 42;
    private static final double BEIRADA = 7; // quanto do corpo precisa de chão embaixo
    private static final double CORRER = 190, PASSEAR = 60; // em pixels por segundo; mais que PASSEAR já é corrida
    private static final double PASSO_CURTO = 13, PASSADA = 26; // pixels percorridos em uma volta das patas

    // Em passos de 1/60 s.
    private static final int PREPARO = 9, POUSO = 6, ATRASADO = 110;
    private static final int SENTA = 45, DORME = 15 * 60, SUSTO = 55, ALEGRIA = 100;

    /** Por onde o jogador passou: o meio dele e o chão, ou os pés no ar. */
    private record Rastro(double x, double y, boolean noChao, int olhando) { }

    Bicho bicho;
    private Torre torre;

    double x, y, antesX, antesY; // o meio das patas; antes: no passo anterior, para o desenho não andar aos trancos
    int olhando = 1;
    private boolean noAr;
    private boolean aCaminho; // já saiu do lugar para ficar ao lado do jogador, e vai até o fim

    /** O caminho até o jogador. De cada plataforma ficam só onde ele pousou e onde está, ou de onde saltou. */
    private final Deque<Rastro> trilha = new ArrayDeque<>();
    private int noChaoSeguidos;

    private Acao acao = Acao.PARADO;
    private int preparo, pouso, susto, alegria, quieto, naAcao;
    private double percorrido;

    Companheiro(Bicho bicho, Torre torre, Jogador jogador) {
        this.bicho = bicho;
        entrar(torre, jogador);
    }

    /** Aparece junto do jogador, que acabou de chegar a este mundo. */
    void entrar(Torre mundo, Jogador j) {
        torre = mundo;
        x = antesX = meio(j);
        y = antesY = j.y;
        olhando = j.olhando;
        trilha.clear();
        noChaoSeguidos = 0;
        noAr = !j.noChao;
        aCaminho = false;
        quieto = susto = preparo = pouso = 0;
        alegrar();
    }

    /** O outro vem no lugar dele. */
    void trocar(Bicho novo) {
        if (novo != bicho) alegrar();
        bicho = novo;
    }

    /** Vem logo depois do passo do jogador. */
    void passo(Jogador j) {
        antesX = x;
        antesY = y;
        lembrar(j);
        if (susto > 0) susto--;
        if (alegria > 0) alegria--;
        if (pouso > 0) pouso--;
        boolean junto = !noAr && junto(j);
        if (junto) {
            trilha.clear();
            noChaoSeguidos = 0;
            lembrar(j);
            preparo = 0;
            caminhar(aoLado(j));
        } else if (noAr) {
            voar();
        } else {
            seguir();
        }
        if (junto && x == antesX) olhando = meio(j) < x ? -1 : 1;
        agir();
    }

    private void lembrar(Jogador j) {
        if (j.noChao && noChaoSeguidos == 2) trilha.removeLast();
        noChaoSeguidos = j.noChao ? Math.min(2, noChaoSeguidos + 1) : 0;
        trilha.addLast(new Rastro(meio(j), j.y, j.noChao, j.olhando));
    }

    // ---- na mesma plataforma

    private boolean junto(Jogador j) {
        return j.noChao && naPlataforma(plataforma(), meio(j), j.y);
    }

    private boolean naPlataforma(double[] chao, double px, double py) {
        return Math.abs(py - y) < 1 && px > chao[0] - Jogador.LARGURA / 2.0 && px < chao[1] + Jogador.LARGURA / 2.0;
    }

    /** De onde até onde dá para andar sem pular nem cair. Um buraco de um bloco só ele atravessa, como o jogador. */
    private double[] plataforma() {
        int linha = (int) Math.round(y / Torre.BLOCO), c0 = (int) Math.floor(x / Torre.BLOCO);
        // Quem pousa numa quina pode estar com o meio do corpo fora dela.
        if (!pisa(c0, linha)) c0 += x - c0 * Torre.BLOCO < Torre.BLOCO / 2.0 ? -1 : 1;
        int c1 = c0;
        while (pisa(c0 - 1, linha) || cabe(c0 - 1, linha) && pisa(c0 - 2, linha)) c0--;
        while (pisa(c1 + 1, linha) || cabe(c1 + 1, linha) && pisa(c1 + 2, linha)) c1++;
        return new double[] {c0 * Torre.BLOCO, (c1 + 1) * Torre.BLOCO};
    }

    private boolean pisa(int coluna, int linha) {
        return cabe(coluna, linha) && torre.solido(coluna, linha - 1);
    }

    private boolean cabe(int coluna, int linha) {
        return !torre.solido(coluna, linha) && !torre.solido(coluna, linha + 1);
    }

    /** Onde ele quer estar: atrás de quem anda, ou de um lado de quem parou. */
    private double aoLado(Jogador j) {
        double meio = meio(j), longe = x - meio;
        double[] chao = plataforma();
        if (j.vx != 0) {
            int para = j.vx > 0 ? 1 : -1;
            // Quem está na frente espera o jogador passar.
            return longe * para > -AO_LADO ? x : dentro(chao, meio - para * AO_LADO);
        }
        if (!aCaminho && Math.abs(longe) >= PERTO && Math.abs(longe) <= LONGE) return x;
        int lado = Math.abs(longe) > 3 ? (int) Math.signum(longe) : -j.olhando; // na dúvida, atrás dele
        double deste = dentro(chao, meio + lado * AO_LADO), doOutro = dentro(chao, meio - lado * AO_LADO);
        return Math.abs(deste - meio) >= PERTO || Math.abs(deste - meio) >= Math.abs(doOutro - meio) ? deste : doOutro;
    }

    private static double dentro(double[] chao, double onde) {
        double de = chao[0] + BEIRADA, ate = chao[1] - BEIRADA;
        return de > ate ? (de + ate) / 2 : Math.max(de, Math.min(ate, onde));
    }

    /** Chega mais devagar quanto mais perto está. */
    private void caminhar(double alvo) {
        double d = alvo - x, v = Math.min(CORRER, Math.max(45, Math.abs(d) * 8)) * Jogador.PASSO;
        aCaminho = Math.abs(d) > v;
        if (d == 0) return;
        x = aCaminho ? x + Math.signum(d) * v : alvo;
        olhando = d > 0 ? 1 : -1;
    }

    // ---- atrás de quem saiu da plataforma

    private void seguir() {
        cortarVoltas();
        Rastro daqui = trilha.getFirst();
        if (!daqui.noChao) {
            noAr = true;
            voar();
            return;
        }
        double d = daqui.x - x, v = CORRER * Jogador.PASSO;
        if (Math.abs(d) > v) {
            preparo = 0;
            x += Math.signum(d) * v;
            olhando = d > 0 ? 1 : -1;
            return;
        }
        x = daqui.x;
        if (trilha.size() == 1) return; // o jogador ainda está logo ali
        olhando = daqui.olhando;
        // Agacha antes de pular, menos se já ficou para trás.
        if (++preparo < PREPARO && trilha.size() < ATRASADO) return;
        trilha.removeFirst();
        preparo = 0;
        noAr = true;
        voar();
    }

    /** Se o jogador foi, voltou a esta plataforma e saiu de novo, só a última saída interessa. */
    private void cortarVoltas() {
        double[] chao = plataforma();
        int n = 0, ultima = 0;
        for (Rastro r : trilha) {
            if (r.noChao && naPlataforma(chao, r.x, r.y)) ultima = n;
            n++;
        }
        for (int i = 0; i < ultima; i++) trilha.removeFirst();
    }

    /** Repete o pulo do jogador. Quem ficou muito para trás vai no dobro da velocidade. */
    private void voar() {
        for (int n = trilha.size() > ATRASADO ? 2 : 1; n > 0 && noAr && !trilha.isEmpty(); n--) {
            Rastro r = trilha.removeFirst();
            x = r.x;
            y = r.y;
            olhando = r.olhando;
            if (r.noChao) {
                noAr = false;
                pouso = POUSO;
            }
        }
        if (trilha.isEmpty()) noChaoSeguidos = 0;
    }

    // ---- o que ele parece estar fazendo

    /** Leva um susto, com a chegada de um chefe, por exemplo. */
    void assustar() {
        susto = SUSTO;
        alegria = 0;
    }

    /** Fica feliz por um tempo. */
    void alegrar() {
        alegria = ALEGRIA;
        susto = 0;
    }

    private void agir() {
        double andou = Math.abs(x - antesX);
        percorrido += andou;
        boolean mexendo = noAr || andou > 0 || preparo > 0 || pouso > 0;
        quieto = mexendo || susto > 0 || alegria > 0 ? 0 : quieto + 1;
        Acao nova;
        if (noAr) nova = y >= antesY ? Acao.SUBINDO : Acao.CAINDO;
        else if (andou > 0) nova = andou > PASSEAR * Jogador.PASSO ? Acao.CORRENDO : Acao.ANDANDO;
        else if (preparo > 0 || pouso > 0) nova = Acao.PREPARANDO;
        else if (susto > 0) nova = Acao.SUSTO;
        else if (alegria > 0) nova = Acao.FELIZ;
        else if (quieto < SENTA) nova = Acao.PARADO;
        else if (quieto >= DORME) nova = Acao.DORMINDO;
        else nova = quieto % 210 < 9 ? Acao.PISCANDO : Acao.SENTADO;
        // Piscar não recomeça o balanço do rabo.
        boolean mesmo = nova == acao || nova == Acao.PISCANDO || nova == Acao.SENTADO && acao == Acao.PISCANDO;
        naAcao = mesmo ? naAcao + 1 : 0;
        acao = nova;
    }

    Acao acao() {
        return acao;
    }

    /** Qual quadro da ação aparece agora. */
    int quadro() {
        double volta = acao == Acao.ANDANDO ? PASSO_CURTO : PASSADA;
        double n = acao.porSegundo == 0 ? percorrido / volta * acao.quadros : naAcao * Jogador.PASSO * acao.porSegundo;
        return (int) n % acao.quadros;
    }

    boolean dormindo() {
        return acao == Acao.DORMINDO;
    }

    /** Fase em que ele está, contando de baixo a partir de 0. */
    int tela() {
        return Math.max(0, Math.min((int) Math.floor(y / Torre.ALTURA_TELA), torre.telas() - 1));
    }

    private static double meio(Jogador j) {
        return j.x + Jogador.LARGURA / 2.0;
    }
}
