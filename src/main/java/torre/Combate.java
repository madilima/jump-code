package torre;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * A luta de uma subida: os inimigos do mundo, a espada, os poderes e a energia que eles gastam. Anda em passos, junto
 * com a física, e não depende do libGDX, então pode ser simulada nos testes.
 */
final class Combate {
    // Em passos de 1/60 s.
    static final int GOLPE = 22; // a espada vai e volta
    private static final int CORTA_DE = 3, CORTA_ATE = 12; // quando a lâmina acerta alguém
    private static final int PROTEGIDO = 80; // depois de um tranco ninguém mais o acerta por um tempo
    private static final int ESCUDO = 360, ENTRE_PODERES = 22, SEM_ENERGIA = 40;

    // Em pixels, a partir do meio do cavaleiro e do chão em que ele pisa.
    private static final double ALCANCE = 38, ATRAS = 6, ALTO = 44, BAIXO = 4, MAO = 12;
    private static final int RAIOS = 3;
    private static final int ENERGIA = 3; // o máximo com o primeiro poder; cada chefe depois do quarto dá mais 1

    /** Um desenho que toca uma vez e some, como a fumaça de quem foi vencido. */
    static final class Figura {
        final Efeito efeito;
        final double x, y;
        final int lado;
        int passos;

        private Figura(Efeito efeito, double x, double y, int lado) {
            this.efeito = efeito;
            this.x = x;
            this.y = y;
            this.lado = lado;
        }
    }

    /** Uma bola de fogo ou uma lança de gelo no ar. */
    static final class Tiro {
        private static final double RAIO = 4, ALCANCE = 330;

        final Poder poder;
        final int lado;
        final double y;
        double x, antesX;
        int passos;
        private final Set<Inimigo> atingidos = new HashSet<>();

        private Tiro(Poder poder, double x, double y, int lado) {
            this.poder = poder;
            this.x = antesX = x;
            this.y = y;
            this.lado = lado;
        }

        private double velocidade() {
            return poder == Poder.FOGO ? 4.2 : 5.4;
        }
    }

    /** O que um inimigo ou a chefe final atirou. A espada manda de volta, e aí acerta quem atirou. */
    static final class Disparo {
        static final double RAIO = 4;
        private static final double VELOCIDADE = 2.3, DE_VOLTA = 5.5, ALCANCE_DO_PO = 480;

        /** Se é o pó da chefe final. Rebatido, ele vai atrás dela, sem parar em parede nenhuma. */
        final boolean po;
        double x, y, antesX, antesY;
        private double vx, vy, resta;
        int passos;
        boolean rebatido;

        private Disparo(Inimigo i) {
            po = false;
            x = antesX = i.x;
            y = antesY = i.y;
            vx = i.olhando * VELOCIDADE;
            resta = Inimigo.ALCANCE_DO_TIRO;
        }

        /** Sai na direção do meio do cavaleiro, com um desvio em radianos. */
        private Disparo(Mariposa m, Jogador j, double desvio) {
            po = true;
            x = antesX = m.x;
            y = antesY = m.y;
            apontar(meio(j), j.y + Jogador.ALTURA / 2.0, desvio, VELOCIDADE);
            resta = ALCANCE_DO_PO;
        }

        private void apontar(double paraX, double paraY, double desvio, double velocidade) {
            double rumo = Math.atan2(paraY - y, paraX - x) + desvio;
            vx = Math.cos(rumo) * velocidade;
            vy = Math.sin(rumo) * velocidade;
        }

        /** Para que lado ele vai: -1 é a esquerda e 1 a direita. */
        int lado() {
            return vx < 0 ? -1 : 1;
        }

        private boolean toca(double x0, double y0, double largura, double altura) {
            return x + RAIO > x0 && x - RAIO < x0 + largura && y + RAIO > y0 && y - RAIO < y0 + altura;
        }
    }

    private final Progresso progresso;
    private Torre torre;
    private List<Inimigo> inimigos = List.of();
    private Mariposa mariposa; // null fora da arena dela e depois de vencida
    private final List<Tiro> tiros = new ArrayList<>();
    private final List<Disparo> disparos = new ArrayList<>();
    private final List<Figura> figuras = new ArrayList<>();
    private final Set<Object> cortados = new HashSet<>(); // cada golpe acerta cada um uma vez só

    private int golpe = -1; // há quantos passos a espada saiu da bainha, ou -1
    private int protegido, escudo, espera, semEnergia;
    private Poder poder; // o que está na mão, ou null
    private int energia, vencidos;

    Combate(Progresso progresso) {
        this.progresso = progresso;
    }

    /** Leva a luta para um mundo, com todos os inimigos dele no lugar. */
    void entrar(Torre mundo) {
        torre = mundo;
        inimigos = mundo.ninhos().stream().map(n -> new Inimigo(mundo, n)).toList();
        mariposa = mundo.chefeFinal() < 0 || progresso.venceu(mundo.chefeFinal()) ? null : new Mariposa(mundo);
        parar();
    }

    // ---- a cada passo da física

    /** O que chega ao jogador do que está sendo apertado: ele não anda nem se vira no meio de um golpe. */
    Entrada segurar(Entrada entrada, Jogador j) {
        return golpe < 0 || !j.noChao || entrada.pulo() || j.carga > 0 ? entrada : new Entrada(false, false, false);
    }

    /** Vem logo depois do passo do jogador. */
    void passo(Jogador j) {
        if (protegido > 0) protegido--;
        if (escudo > 0) escudo--;
        if (espera > 0) espera--;
        if (semEnergia > 0) semEnergia--;
        figuras.removeIf(f -> ++f.passos * Jogador.PASSO >= f.efeito.quadros.segundos());
        for (Inimigo i : inimigos) {
            boolean presa = i.congelada();
            i.passo(j);
            if (presa && !i.congelada()) figura(Efeito.ESTILHACO, i.meioX(), i.corpo()[1], 1);
            if (i.viva() && i.disparou()) disparos.add(new Disparo(i));
        }
        if (mariposa != null) {
            mariposa.passo(j);
            for (double desvio : mariposa.soltou()) disparos.add(new Disparo(mariposa, j, desvio));
        }
        j.sopro = mariposa == null ? 0 : mariposa.sopro();
        cortar(j);
        tiros.removeIf(this::acabou);
        disparos.removeIf(d -> acabou(d, j));
        encostar(j);
    }

    private void cortar(Jogador j) {
        if (golpe < 0) return;
        // Carregar um pulo ou ser arremessado interrompe o golpe.
        if (++golpe >= GOLPE || j.carga > 0 || j.arremessado()) {
            golpe = -1;
            return;
        }
        if (golpe < CORTA_DE || golpe > CORTA_ATE) return;
        double meio = meio(j), esquerda = j.olhando > 0 ? meio - ATRAS : meio - ALCANCE;
        for (Inimigo i : inimigos) {
            if (!i.toca(esquerda, j.y - BAIXO, ALCANCE + ATRAS, BAIXO + ALTO) || !cortados.add(i)) continue;
            figura(Efeito.FAISCA, i.meioX() - j.olhando * 6, i.meioY(), j.olhando);
            ferir(i, 1, j.olhando);
        }
        for (Disparo d : disparos) {
            if (d.rebatido || !d.toca(esquerda, j.y - BAIXO, ALCANCE + ATRAS, BAIXO + ALTO)) continue;
            figura(Efeito.FAISCA, d.x, d.y, j.olhando);
            d.rebatido = true;
            d.vx = j.olhando * Disparo.VELOCIDADE;
            d.vy = 0;
            d.resta = 2 * Inimigo.ALCANCE_DO_TIRO;
        }
        if (mariposa == null) return;
        if (mariposa.toca(esquerda, j.y - BAIXO, ALCANCE + ATRAS, BAIXO + ALTO) && cortados.add(mariposa)) {
            figura(Efeito.FAISCA, mariposa.x - j.olhando * 8, mariposa.y, j.olhando);
            mariposa.atordoar();
        }
        if (mariposa.tocaLampada(esquerda, j.y - BAIXO, ALCANCE + ATRAS, BAIXO + ALTO)) {
            acender(meio + j.olhando * 24, j.y + 20, j.olhando);
        }
    }

    /** Uma faísca acendeu a lâmpada: daqui em diante a mariposa só tem olhos para a luz. */
    private void acender(double x, double y, int lado) {
        figura(Efeito.FAISCA, x, y, lado);
        mariposa.acender();
        disparos.clear();
    }

    /** Leva adiante o que um inimigo atirou. Devolve true quando se desfaz. */
    private boolean acabou(Disparo d, Jogador j) {
        d.passos++;
        d.antesX = d.x;
        d.antesY = d.y;
        boolean perseguindo = d.po && d.rebatido;
        if (perseguindo) d.apontar(mariposa.x, mariposa.y, 0, Disparo.DE_VOLTA);
        d.x += d.vx;
        d.y += d.vy;
        d.resta -= Math.hypot(d.vx, d.vy);
        if (perseguindo) {
            if (!mariposa.toca(d.x - Disparo.RAIO, d.y - Disparo.RAIO, 2 * Disparo.RAIO, 2 * Disparo.RAIO)) return d.resta <= 0;
            figura(Efeito.EXPLOSAO, d.x, d.y - 8, d.lado());
            if (mariposa.atordoar()) energia = Math.min(energiaMaxima(), energia + 1);
            return true;
        } else if (d.rebatido) {
            for (Inimigo i : inimigos) {
                if (!i.toca(d.x - Disparo.RAIO, d.y - Disparo.RAIO, 2 * Disparo.RAIO, 2 * Disparo.RAIO)) continue;
                figura(Efeito.FAISCA, d.x, d.y, d.lado());
                ferir(i, 2, d.lado());
                return true;
            }
        } else if (!j.arremessado() && d.toca(j.x, j.y, Jogador.LARGURA, Jogador.ALTURA)) {
            figura(Efeito.FAISCA, d.x, d.y, d.lado());
            if (escudo == 0 && protegido == 0) atingir(j, d.lado());
            return true;
        }
        boolean parede = torre.colide(d.x - Disparo.RAIO, d.y - Disparo.RAIO, 2 * Disparo.RAIO, 2 * Disparo.RAIO);
        if (parede) figura(Efeito.FAISCA, d.x, d.y, -d.lado());
        return parede || d.resta <= 0;
    }

    /** Leva um tiro do jogador adiante. Devolve true quando ele se desfaz. */
    private boolean acabou(Tiro t) {
        t.passos++;
        t.antesX = t.x;
        t.x += t.lado * t.velocidade();
        boolean fogo = t.poder == Poder.FOGO;
        for (Inimigo i : inimigos) {
            if (!i.toca(t.x - Tiro.RAIO, t.y - Tiro.RAIO, 2 * Tiro.RAIO, 2 * Tiro.RAIO) || !t.atingidos.add(i)) continue;
            if (!ferir(i, fogo ? 2 : 1, t.lado) && !fogo) i.congelar();
            if (fogo) {
                figura(Efeito.EXPLOSAO, t.x, t.y - 8, t.lado);
                return true;
            }
        }
        if (mariposa != null && noFarol(t, fogo)) return true;
        boolean parede = torre.colide(t.x - Tiro.RAIO, t.y - Tiro.RAIO, 2 * Tiro.RAIO, 2 * Tiro.RAIO);
        if (parede) figura(fogo ? Efeito.EXPLOSAO : Efeito.FAISCA, t.x, t.y - 8, -t.lado);
        return parede || t.passos * t.velocidade() > Tiro.ALCANCE;
    }

    /** O que um tiro faz na luta final: os dois atordoam a mariposa, e o fogo também acende a lâmpada. */
    private boolean noFarol(Tiro t, boolean fogo) {
        double x = t.x - Tiro.RAIO, y = t.y - Tiro.RAIO, lado = 2 * Tiro.RAIO;
        boolean acendeu = fogo && mariposa.tocaLampada(x, y, lado, lado);
        if (acendeu) acender(t.x, t.y, t.lado);
        else if (!mariposa.toca(x, y, lado, lado) || !mariposa.atordoar()) return false;
        figura(fogo ? Efeito.EXPLOSAO : Efeito.ESTILHACO, t.x, t.y - 8, t.lado);
        return true;
    }

    private void encostar(Jogador j) {
        if (j.arremessado()) return;
        if (mariposa != null && mariposa.machuca(j)) {
            if (escudo > 0) {
                figura(Efeito.FAISCA, (meio(j) + mariposa.x) / 2, j.y + 16, -mariposa.rumo);
                mariposa.atordoar();
            } else if (protegido == 0) {
                figura(Efeito.FAISCA, (meio(j) + mariposa.x) / 2, j.y + 16, mariposa.rumo);
                atingir(j, mariposa.rumo);
            }
        }
        for (Inimigo i : inimigos) {
            if (!i.machuca(j)) continue;
            int lado = meio(j) == i.meioX() ? -j.olhando : meio(j) < i.meioX() ? -1 : 1;
            if (escudo > 0) {
                figura(Efeito.FAISCA, i.meioX() + lado * 6, i.meioY(), -lado);
                ferir(i, 1, -lado);
            } else if (protegido == 0) {
                figura(Efeito.FAISCA, (meio(j) + i.meioX()) / 2, j.y + 16, lado);
                atingir(j, lado);
            }
        }
    }

    private void atingir(Jogador j, int lado) {
        j.empurrar(lado);
        protegido = PROTEGIDO;
        golpe = -1;
    }

    private boolean ferir(Inimigo i, int dano, int lado) {
        boolean congelada = i.congelada();
        double x = i.meioX(), pes = i.corpo()[1];
        boolean fim = i.ferir(dano, lado);
        if (congelada) figura(Efeito.ESTILHACO, x, pes, lado);
        if (!fim) return false;
        figura(Efeito.FUMACA, x, pes, 1);
        vencidos++;
        energia = Math.min(energiaMaxima(), energia + 1);
        return true;
    }

    private void figura(Efeito efeito, double x, double y, int lado) {
        figuras.add(new Figura(efeito, x, y, lado));
    }

    private static double meio(Jogador j) {
        return j.x + Jogador.LARGURA / 2.0;
    }

    /** Interrompe a luta, quando um chefe ou o portal aparece no meio dela. */
    void parar() {
        golpe = -1;
        tiros.clear();
        disparos.clear();
        figuras.clear();
        inimigos.forEach(Inimigo::parar);
        if (mariposa != null) mariposa.parar();
    }

    // ---- o que o jogador pede

    /** Tira a espada da bainha. Não dá no meio de outro golpe, nem carregando um pulo. */
    void golpear(Jogador j) {
        if (golpe >= 0 || j.carga > 0 || j.arremessado()) return;
        golpe = 0;
        cortados.clear();
        j.levantar();
    }

    /** Solta o poder que está na mão, se houver energia para ele. */
    void usarPoder(Jogador j) {
        if (poder == null || espera > 0 || j.arremessado()) return;
        List<Inimigo> perto = poder == Poder.RAIO ? naTela(j) : List.of();
        boolean nela = mariposa != null && mariposa.fraqueja() && Math.floor(mariposa.y / Torre.ALTURA_TELA) == j.tela();
        boolean emNinguem = poder == Poder.RAIO && perto.isEmpty() && !nela;
        if (energia < poder.custo || emNinguem || poder == Poder.ESCUDO && escudo > 0) {
            semEnergia = SEM_ENERGIA;
            return;
        }
        energia -= poder.custo;
        espera = ENTRE_PODERES;
        j.levantar();
        switch (poder) {
            case FOGO, GELO -> tiros.add(new Tiro(poder, meio(j) + j.olhando * 8, j.y + MAO, j.olhando));
            case RAIO -> {
                for (Inimigo i : perto.subList(0, Math.min(RAIOS, perto.size()))) {
                    figura(Efeito.RAIO, i.meioX(), i.corpo()[1], 1);
                    ferir(i, 2, meio(j) < i.meioX() ? 1 : -1);
                }
                if (nela) {
                    figura(Efeito.RAIO, mariposa.x, mariposa.y - 20, 1);
                    mariposa.atordoar();
                }
            }
            case ESCUDO -> escudo = ESCUDO;
        }
    }

    /** Os inimigos da tela do jogador, do mais perto para o mais longe. */
    private List<Inimigo> naTela(Jogador j) {
        if (j.lado() != 0) return List.of();
        return inimigos.stream().filter(i -> i.viva() && i.ninho.tela() == j.tela())
            .sorted(Comparator.comparingDouble(i -> Math.hypot(i.meioX() - meio(j), i.meioY() - j.y))).toList();
    }

    /** Passa para o próximo poder, entre os que já foram ganhos. */
    void trocarPoder() {
        for (int n = 1; poder != null && n <= Poder.values().length; n++) {
            Poder p = Poder.values()[(poder.ordinal() + n) % Poder.values().length];
            if (tem(p)) {
                poder = p;
                return;
            }
        }
    }

    /** Põe um poder na mão, a partir de 0, se ele já foi ganho. */
    void escolherPoder(int numero) {
        if (numero < Poder.values().length && tem(Poder.values()[numero])) poder = Poder.values()[numero];
    }

    // ---- os chefes vencidos

    /** O poder que um chefe guarda, ou null: só os quatro primeiros têm um. */
    static Poder poderDo(int chefe) {
        return chefe < Poder.values().length ? Poder.values()[chefe] : null;
    }

    boolean tem(Poder p) {
        return progresso.venceu(p.ordinal());
    }

    /** Vencer um chefe enche a energia e põe na mão o poder que ele guardava. */
    void venceuChefe(int chefe) {
        if (poderDo(chefe) != null) poder = poderDo(chefe);
        energia = energiaMaxima();
        if (chefe == torre.chefeFinal()) mariposa = null;
    }

    int energiaMaxima() {
        int maxima = poder == null ? 0 : ENERGIA;
        for (int chefe = Poder.values().length; chefe < progresso.chefes(); chefe++) if (progresso.venceu(chefe)) maxima++;
        return maxima;
    }

    // ---- para o desenho e o placar

    List<Inimigo> inimigos() { return inimigos; }
    /** A chefe final, ou null fora da arena dela e depois de vencida. */
    Mariposa mariposa() { return mariposa; }
    List<Tiro> tiros() { return tiros; }
    /** O que os inimigos e a chefe final atiraram e ainda está no ar. */
    List<Disparo> disparos() { return disparos; }
    List<Figura> figuras() { return figuras; }
    int energia() { return energia; }
    /** null antes do primeiro chefe. */
    Poder poder() { return poder; }
    /** Quantos inimigos o jogador já venceu nesta subida. */
    int vencidos() { return vencidos; }
    /** Há quantos passos a espada saiu da bainha, ou -1. */
    int golpe() { return golpe; }
    boolean protegido() { return protegido > 0; }
    /** Quantos passos de escudo ainda restam. */
    int escudo() { return escudo; }
    /** Se ele acabou de pedir um poder que não podia usar. */
    boolean semEnergia() { return semEnergia > 0; }
}
