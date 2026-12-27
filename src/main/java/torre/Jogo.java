package torre;

import com.badlogic.gdx.ApplicationAdapter;
import com.badlogic.gdx.Gdx;
import com.badlogic.gdx.Input.Keys;
import com.badlogic.gdx.InputAdapter;
import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.Pixmap;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.math.MathUtils;
import com.badlogic.gdx.utils.ScreenUtils;
import com.badlogic.gdx.utils.viewport.FitViewport;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Locale;
import java.util.Random;

public class Jogo extends ApplicationAdapter {
    private static final int PLACAR_ALTO = 18; // em pixels do jogo
    private static final float AVISO_DURA = 3;
    private static final float TRAVESSIA = 1.6f; // de um mundo para o outro, em segundos
    private static final float AMANHECER = 7, CLAREIA = 1.6f; // o dia nascendo, e o clarão antes dele
    private static final float HASTEAR = 3.5f; // a bandeira sobe devagar, para dar tempo de ver o dia nascer
    private static final int ATE_ELA = 100; // quantos passos na arena até a chefe final aparecer
    private static final int PORTAL_LARGO = 44, PORTAL_ALTO = 60;

    private static final Color OURO = new Color(1, 0.85f, 0.45f, 0.55f), VIOLETA = new Color(0.62f, 0.35f, 1, 0.6f),
        CLARAO = Color.valueOf("efe0ff"), AURORA = Color.valueOf("fff3d2");

    private final FitViewport visao = new FitViewport(Torre.LARGURA, Torre.ALTURA_TELA);

    private SpriteBatch lote;
    private Texture branco, espiral;
    private Painel painel;
    private Cavaleiro cavaleiro;
    private Criaturas criaturas;
    private Bichos bichos;
    private Retratos retratos;
    private Farol farol;
    private final List<Cenario> cenarios = new ArrayList<>(); // um para cada mundo
    private TelaDoDuelo telaDoDuelo;
    private TelaDaEscolha telaDaEscolha;
    private MapaDaTorre mapa;

    private final String comeco; // a fase em que o jogo começa, como "1-1"
    private List<Torre> mundos;
    private Torre torre; // o mundo em que o cavaleiro está
    protected Jogador jogador;
    private Jogador outro; // o que aparece no começo da torre quando o jogo acaba
    protected Progresso progresso;
    protected Combate combate;
    protected Companheiro companheiro; // null até o mundo 2
    protected Bicho escolha; // o que está para ser escolhido, ou null com a janela fechada
    protected Desafios desafios;
    protected Duelo duelo; // null fora dos encontros com chefes
    private Duelo ultimo; // o que acabou de jogar o cavaleiro longe; o chefe ainda está sumindo
    private float ultimoEm;
    private boolean mapaAberto;
    private float travessia = -1; // há quanto tempo o cavaleiro entrou no portal, ou -1 fora dele
    private float portalEm; // quando o portal se abriu
    private float luzEm; // quando a luz do farol voltou
    private Epilogo epilogo;
    private int passosAoChegar;
    private double xAnterior, yAnterior;
    private double sobra;
    private float relogio; // segundos desde que o jogo abriu, para as animações
    private int passos;
    private boolean venceu;

    private String aviso = "", avisoEmCima = "";
    private float avisoEm = -AVISO_DURA;
    private final Deque<String[]> depois = new ArrayDeque<>(); // os avisos que esperam o de agora sumir
    private int teclaAConfirmar;

    public Jogo() {
        this("1-1");
    }

    public Jogo(String comeco) {
        this.comeco = comeco;
    }

    @Override
    public void create() {
        Pixmap ponto = new Pixmap(1, 1, Pixmap.Format.RGBA8888);
        ponto.setColor(Color.WHITE);
        ponto.fill();
        branco = new Texture(ponto);
        ponto.dispose();

        lote = new SpriteBatch();
        painel = new Painel(lote, branco);
        cavaleiro = new Cavaleiro();
        criaturas = new Criaturas();
        bichos = new Bichos();
        retratos = new Retratos();
        farol = new Farol(painel, retratos, branco);
        espiral = new Texture("interface/portal.png");
        mundos = Torre.carregar();
        outro = new Jogador(mundos.get(0));
        for (Torre t : mundos) cenarios.add(new Cenario(t, branco));
        telaDoDuelo = new TelaDoDuelo(retratos, cavaleiro, bichos);
        telaDaEscolha = new TelaDaEscolha(bichos);
        mapa = new MapaDaTorre(mundos, cenarios);
        desafios = new Desafios(new Random());
        Gdx.input.setInputProcessor(teclas);
        reiniciar();
    }

    private void reiniciar() {
        progresso = new Progresso(mundos);
        combate = new Combate(progresso);
        companheiro = null;
        escolha = null;
        depois.clear();
        duelo = null;
        ultimo = null;
        sobra = 0;
        passos = 0;
        venceu = false;
        portalEm = -99;
        epilogo = new Epilogo(mundos);
        jogador = null;
        for (Torre t : mundos) {
            for (int fase = 0; fase < t.fases(); fase++) if (t.nome(fase, 0).equals(comeco)) comecar(t, t.primeira(fase));
        }
        if (jogador == null) throw new IllegalArgumentException("Não existe a fase " + comeco);
        observar();
    }

    /** Põe o cavaleiro numa fase, com tudo o que vem antes dela já vencido. */
    private void comecar(Torre t, int tela) {
        entrar(t, new Jogador(t));
        progresso.adiantar(t, tela);
        for (int chefe = 0; chefe < progresso.chefes(); chefe++) if (progresso.venceu(chefe)) combate.venceuChefe(chefe);
        if (tela == 0) return;
        jogador.x = xAnterior = t.chao(tela).x();
        jogador.y = yAnterior = t.chao(tela).y();
    }

    /** Leva o jogador, e quem estiver com ele, para o começo de um mundo. */
    private void entrar(Torre t, Jogador novo) {
        torre = t;
        jogador = novo;
        xAnterior = novo.x;
        yAnterior = novo.y;
        passosAoChegar = passos;
        combate.entrar(t);
        if (companheiro != null) companheiro.entrar(t, novo);
        for (Cenario c : cenarios) if (c != cenario()) c.soltar();
        cenario().carregar();
    }

    /** As teclas de andar e pular são lidas a cada passo da física; as outras chegam por aqui. */
    protected final InputAdapter teclas = new InputAdapter() {
        @Override
        public boolean keyDown(int tecla) {
            if (travessia >= 0) return true;
            if (epilogo.passando()) {
                if (tecla == Keys.ESCAPE) epilogo.acabar();
                else if (tecla == Keys.ENTER || tecla == Keys.NUMPAD_ENTER || tecla == Keys.SPACE) epilogo.adiante();
            } else if (emDuelo()) {
                switch (tecla) {
                    case Keys.ENTER, Keys.NUMPAD_ENTER -> {
                        duelo.confirmar();
                        if (duelo.solto()) avisarDaLampada();
                    }
                    case Keys.UP -> duelo.mover(-1);
                    case Keys.DOWN -> duelo.mover(1);
                    case Keys.TAB -> duelo.pedirDica();
                    case Keys.ESCAPE -> duelo.voltar();
                    default -> { }
                }
            } else if (escolha != null) {
                escolher(tecla);
            } else if (mapaAberto) {
                switch (tecla) {
                    case Keys.UP, Keys.W -> mapa.mover(1);
                    case Keys.DOWN, Keys.S -> mapa.mover(-1);
                    case Keys.LEFT, Keys.A -> mapa.virar(-1, progresso);
                    case Keys.RIGHT, Keys.D -> mapa.virar(1, progresso);
                    case Keys.M, Keys.TAB, Keys.ENTER, Keys.ESCAPE -> mapaAberto = false;
                    default -> { }
                }
            } else {
                switch (tecla) {
                    case Keys.M, Keys.TAB -> {
                        mapa.abrir(torre, jogador.tela());
                        mapaAberto = true;
                    }
                    case Keys.T -> {
                        if (companheiro != null) escolha = companheiro.bicho;
                    }
                    case Keys.R -> {
                        if (venceu || confirmou(tecla, "R de novo recomeça do zero")) reiniciar();
                    }
                    case Keys.ESCAPE -> {
                        if (venceu || confirmou(tecla, "ESC de novo fecha o jogo")) Gdx.app.exit();
                    }
                    default -> lutar(tecla);
                }
            }
            return true;
        }

        @Override
        public boolean keyTyped(char letra) {
            if (duelo != null) duelo.digitar(letra);
            return true;
        }
    };

    /** Se o jogo está parado por causa de um chefe. Na luta final ele anda, e as teclas são as de sempre. */
    private boolean emDuelo() {
        return duelo != null && !duelo.solto();
    }

    private void avisarDaLampada() {
        if (duelo.dados() == 0) avisar("A lâmpada que pisca atrai a mariposa", "Acenda com a espada: J ou X");
        else avisar("Ela fugiu da luz", duelo.golpes == 1 ? "Falta a lente, lá no alto" : "Suba até a próxima lâmpada");
    }

    /** As teclas da espada e dos poderes. Depois da bandeira não há mais com quem lutar. */
    private void lutar(int tecla) {
        if (venceu) return;
        switch (tecla) {
            case Keys.J, Keys.X -> combate.golpear(jogador);
            case Keys.K, Keys.C -> combate.usarPoder(jogador);
            case Keys.L, Keys.V -> combate.trocarPoder();
            case Keys.NUM_1, Keys.NUM_2, Keys.NUM_3, Keys.NUM_4 -> combate.escolherPoder(tecla - Keys.NUM_1);
            default -> { }
        }
    }

    /** As teclas da janela em que se escolhe o companheiro. */
    private void escolher(int tecla) {
        switch (tecla) {
            case Keys.LEFT, Keys.A -> escolha = Bicho.BIT;
            case Keys.RIGHT, Keys.D -> escolha = Bicho.BYTE;
            case Keys.ESCAPE, Keys.T -> {
                if (companheiro != null) escolha = null;
            }
            case Keys.ENTER, Keys.NUMPAD_ENTER -> {
                if (companheiro == null) {
                    companheiro = new Companheiro(escolha, torre, jogador);
                    avisar(escolha.nome + " vai com você", "T troca de companheiro");
                } else {
                    companheiro.trocar(escolha);
                }
                escolha = null;
            }
            default -> { }
        }
    }

    /** Como perder a subida inteira por um toque sem querer seria cruel, sair e recomeçar pedem a tecla duas vezes. */
    private boolean confirmou(int tecla, String pergunta) {
        boolean confirmada = tecla == teclaAConfirmar && relogio - avisoEm < AVISO_DURA;
        if (!confirmada) avisar("", pergunta);
        teclaAConfirmar = confirmada ? 0 : tecla;
        return confirmada;
    }

    private void avisar(String emCima, String texto) {
        avisoEmCima = emCima;
        aviso = texto;
        avisoEm = relogio;
        teclaAConfirmar = 0;
    }

    protected Entrada lerEntrada() {
        return new Entrada(
            Gdx.input.isKeyPressed(Keys.LEFT) || Gdx.input.isKeyPressed(Keys.A),
            Gdx.input.isKeyPressed(Keys.RIGHT) || Gdx.input.isKeyPressed(Keys.D),
            Gdx.input.isKeyPressed(Keys.SPACE));
    }

    @Override
    public void render() {
        float delta = Gdx.graphics.getDeltaTime();
        relogio += delta;
        if (!mapaAberto) epilogo.passar(delta);
        if (travessia >= 0) atravessar(delta);
        else if (emDuelo()) passarDuelo(delta);
        else if (!mapaAberto && companheiro == null && escolha == null && torre.mundo() > 1) escolha = Bicho.BIT;
        if (!mapaAberto && escolha == null) {
            // Física em passo fixo: o pulo é igual em qualquer taxa de quadros.
            // O limite evita que uma travada longa vire uma avalanche de passos.
            sobra += Math.min(delta, 0.1f);
            while (sobra >= Jogador.PASSO) {
                sobra -= Jogador.PASSO;
                if (!venceu && !emDuelo() && travessia < 0) avancar();
                // Num duelo, no portal e depois da bandeira só o companheiro ainda se mexe, até chegar perto.
                else if (companheiro != null) companheiro.passo(jogador);
            }
        }
        desenhar();
    }

    private void avancar() {
        xAnterior = jogador.x;
        yAnterior = jogador.y;
        jogador.passo(combate.segurar(lerEntrada(), jogador));
        combate.passo(jogador);
        if (companheiro != null) companheiro.passo(jogador);
        passos++;
        observar();
        int chefe = progresso.chefeNoCaminho(jogador);
        if (jogador.chegou() && progresso.temBandeira(torre) && hasteada() == 1) venceu = true;
        else if (chefe >= 0) duelo = new Duelo(chefe, desafios, progresso);
        else if (jogador.noPortal() && progresso.portalAberto(torre)) travessia = 0;
        else if (combate.mariposa() != null) enfrentar(combate.mariposa());
        if (venceu || emDuelo() || travessia >= 0) {
            xAnterior = jogador.x;
            yAnterior = jogador.y;
            combate.parar();
            if (venceu) epilogo.comecar();
            if (companheiro != null && venceu) companheiro.alegrar();
            if (companheiro != null && duelo != null) companheiro.assustar();
        }
    }

    /** A luta final: ela aparece pouco depois da chegada, e para a conversa quando uma lâmpada a atrai. */
    private void enfrentar(Mariposa mariposa) {
        if (duelo != null) duelo.acompanhar(jogador);
        else if (passos - passosAoChegar > ATE_ELA && jogador.parado()) {
            duelo = new Duelo(torre.chefeFinal(), desafios, progresso, mariposa);
        }
    }

    /** Vê se o cavaleiro chegou a um lugar novo ou achou alguma coisa. */
    private void observar() {
        int tela = jogador.tela(), lado = jogador.lado();
        if (progresso.visitar(torre, tela, lado)) {
            avisar(lado == 0 ? "Fase " + torre.nome(torre.fase(tela), 0) : "Sala secreta", cenario().nome(tela, lado));
        }
        if (progresso.recolher(jogador)) {
            avisar("Você achou um pergaminho", "Vale uma dica contra um chefe");
            if (companheiro != null) companheiro.alegrar();
        }
    }

    /** O covil de um chefe, ou null se ele é de outro mundo. */
    private Torre.Covil covil(int chefe) {
        return torre.covis().stream().filter(c -> c.chefe() == chefe).findFirst().orElse(null);
    }

    private Cenario cenario() {
        return cenarios.get(torre.mundo() - 1);
    }

    /** O clarão do portal cobre a tela; por trás dele o cavaleiro muda de mundo, e o que aparece é o mapa novo. */
    private void atravessar(float delta) {
        boolean antes = travessia < TRAVESSIA / 2;
        travessia += delta;
        if (antes && travessia >= TRAVESSIA / 2) {
            Torre proxima = mundos.get(torre.mundo());
            entrar(proxima, new Jogador(proxima, jogador));
            progresso.visitar(proxima, 0, 0);
            mapa.apresentar(proxima);
            mapaAberto = true;
            avisar("Fase " + proxima.nome(0, 0), cenario().nome(0, 0));
        }
        if (travessia >= TRAVESSIA) travessia = -1;
    }

    private void passarDuelo(float delta) {
        duelo.passar(delta);
        if (!duelo.acabou()) return;
        if (duelo.comLampadas()) {
            acabarLutaFinal();
            return;
        }
        if (duelo.etapa == Duelo.Etapa.VENCIDO) {
            progresso.vencer(duelo.qual);
            combate.venceuChefe(duelo.qual);
            if (progresso.portalAberto(torre)) {
                portalEm = relogio;
                boolean ultimo = mundos.get(torre.mundo()).chefeFinal() >= 0;
                avisar("O portal se abriu", ultimo ? "Entre para a luta final" : "Entre para chegar ao mundo " + (torre.mundo() + 1));
            } else {
                avisar("Caminho livre", duelo.chefe.nome + " saiu da frente");
            }
            premiar(duelo.qual);
            if (companheiro != null) companheiro.alegrar();
        } else {
            jogador.arremessar(covil(duelo.qual));
            ultimo = duelo;
            ultimoEm = relogio;
            avisar("Você foi arremessado", "Suba para tentar de novo");
        }
        duelo = null;
    }

    /** Vencida, a mariposa vira luz e o dia nasce. Vencedora, ela apaga tudo, e a luta recomeça da primeira lâmpada. */
    private void acabarLutaFinal() {
        if (duelo.etapa == Duelo.Etapa.VENCIDO) {
            progresso.vencer(duelo.qual);
            combate.venceuChefe(duelo.qual);
            luzEm = relogio;
            avisar("A luz da torre voltou", "Toque na bandeira");
            if (companheiro != null) companheiro.alegrar();
            duelo = null;
        } else {
            jogador.varrer(combate.mariposa().x > jogador.x + Jogador.LARGURA / 2.0 ? -1 : 1);
            duelo = duelo.deNovo();
            avisar("Ela apagou todas as lâmpadas", "Recomece da primeira");
        }
    }

    /** Conta o que o chefe deixou: um poder, ou mais energia para os que o jogador já tem. */
    private void premiar(int chefe) {
        Poder poder = Combate.poderDo(chefe);
        if (poder == null) {
            depois.add(new String[] {"Vencer este chefe deixou você mais forte", "Energia máxima: " + combate.energiaMaxima()});
            return;
        }
        depois.add(new String[] {"Novo poder: " + poder.efeito, poder.nome + ": aperte K ou C"});
        if (poder == Poder.GELO) depois.add(new String[] {"Agora você tem mais de um poder", "L ou V troca de poder"});
    }

    private void desenhar() {
        ScreenUtils.clear(Color.BLACK);
        cenario().clarear(dia());
        if (mapaAberto) mapa.desenhar(painel, progresso, jogador, this::desenharNoMapa, Gdx.graphics.getDeltaTime(), relogio);
        else if (epilogo.passando()) desenharEpilogo();
        else desenharJogo();
        float clarao = clarao();
        if (clarao <= 0) return;
        painel.comecar();
        painel.opacidade(clarao);
        painel.caixa(0, 0, Painel.LARGURA, Painel.ALTURA, travessia >= 0 ? CLARAO : AURORA);
        painel.opacidade(1);
        painel.acabar();
    }

    /** O que cobre a tela, de 0 a 1: o portal, no meio da travessia, ou a luz em que a mariposa se desfaz. */
    private float clarao() {
        if (travessia >= 0) return 1 - Math.abs(travessia / (TRAVESSIA / 2) - 1);
        if (mapaAberto) return 0;
        if (duelo != null && duelo.comLampadas() && duelo.etapa == Duelo.Etapa.DESPEDIDA) {
            return 1 - (duelo.despedida() - duelo.tempo) / 0.9f;
        }
        return amanheceu() ? 1 - (relogio - luzEm) / CLAREIA : 0;
    }

    /** Se a chefe final já foi vencida. */
    private boolean amanheceu() {
        return torre.chefeFinal() >= 0 && progresso.venceu(torre.chefeFinal());
    }

    /** Quanto do dia já nasceu, de 0 a 1. */
    private float dia() {
        return amanheceu() ? MathUtils.clamp((relogio - luzEm) / AMANHECER, 0, 1) : 0;
    }

    /** Quanto a bandeira já subiu, de 0 a 1. Antes de chegar lá em cima, ela não vale. */
    private float hasteada() {
        return MathUtils.clamp((relogio - luzEm - CLAREIA) / (HASTEAR - CLAREIA), 0, 1);
    }

    /** Põe a câmera numa tela. "sobe" é quantos pixels a cena sobe na janela. */
    private void olhar(int tela, int lado, int sobe) {
        visao.apply();
        visao.getCamera().position.set((lado + 0.5f) * Torre.LARGURA, (tela + 0.5f) * Torre.ALTURA_TELA - sobe, 0);
        visao.getCamera().update();
        lote.setProjectionMatrix(visao.getCamera().combined);
    }

    private void desenharEpilogo() {
        Torre t = epilogo.torre();
        olhar(epilogo.tela(), 0, epilogo.noComeco() ? 30 : 0); // para a tarja não cobrir quem está no chão
        lote.begin();
        desenharNoMapa(t, epilogo.tela(), 0);
        if (epilogo.noComeco()) cavaleiro.desenhar(lote, outro, (float) outro.x, (float) outro.y, relogio, -1);
        lote.end();
        painel.comecar();
        epilogo.desenhar(painel, farol.feixe());
        painel.acabar();
    }

    private void desenharJogo() {
        // A câmera não segue o jogador: troca de tela inteira quando ele muda de andar ou de fase.
        int tela = jogador.tela(), lado = jogador.lado();
        // A física anda em passos; entre um e outro, tudo é desenhado no meio do caminho.
        float t = (float) (sobra / Jogador.PASSO);
        Mariposa mariposa = combate.mariposa();
        olhar(tela, lado, 0);
        lote.begin();
        desenharCeu(torre, tela, lado);
        farol.mariposa(lote, mariposa, duelo, false, t, relogio);
        cenario().desenharAtras(lote, tela, lado, relogio);
        cenario().desenharVento(lote, tela, lado, relogio);
        if (mariposa != null && mariposa.acao == Mariposa.Acao.VENTA) {
            cenario().desenharSopro(lote, tela, mariposa.rumo, mariposa.sopro() != 0 ? 1 : 0.35f * (float) mariposa.ameaca(), relogio);
        }
        desenharObjetos(torre);
        float x = (float) (xAnterior + (jogador.x - xAnterior) * t), y = (float) (yAnterior + (jogador.y - yAnterior) * t);
        if (lado == 0) {
            criaturas.inimigos(lote, combate, torre.mundo(), tela, t, relogio);
            desenharChefe(tela);
            farol.aviso(lote, mariposa, relogio);
            farol.mariposa(lote, mariposa, duelo, true, t, relogio);
        }
        if (companheiro != null) bichos.desenhar(lote, companheiro, t);
        desenharJogador(x, y);
        criaturas.efeitos(lote, combate, jogador, torre.mundo(), x, y, t, relogio);
        cenario().desenharNaFrente(lote, tela, lado, relogio);
        farol.aurora(lote, tela, dia());
        lote.end();

        painel.comecar();
        Bicho junto = companheiro == null ? null : companheiro.bicho;
        if (emDuelo()) telaDoDuelo.desenhar(painel, duelo, progresso, jogador, junto, relogio);
        else if (escolha != null) telaDaEscolha.desenhar(painel, escolha, companheiro == null, relogio);
        else desenharTexto();
        painel.acabar();
    }

    /** Uma tela para o mapa: a mesma cena, com o vulto dos chefes que ainda esperam. */
    private void desenharNoMapa(Torre t, int tela, int lado) {
        Cenario c = cenarios.get(t.mundo() - 1);
        desenharCeu(t, tela, lado);
        Mariposa m = t == torre ? combate.mariposa() : null;
        if (m != null) {
            Chefe chefe = Chefe.da(t.chefeFinal());
            retratos.vulto(lote, chefe, (float) m.x - chefe.largura / 2f, (float) m.y - chefe.altura / 2f, -m.lado, relogio);
        }
        c.desenharAtras(lote, tela, lado, relogio);
        c.desenharVento(lote, tela, lado, relogio);
        desenharObjetos(t);
        if (t == torre && companheiro != null) bichos.desenhar(lote, companheiro, 1);
        if (t == torre && jogador.tela() == tela && jogador.lado() == lado) desenharJogador((float) jogador.x, (float) jogador.y);
        for (Torre.Covil covil : t.covis()) {
            if (lado == 0 && covil.tela() == tela && !progresso.venceu(covil.chefe())) {
                retratos.vulto(lote, Chefe.da(covil.chefe()), tela, relogio);
            }
        }
        c.desenharNaFrente(lote, tela, lado, relogio);
    }

    /** O fundo da arena da chefe final, que fica mais claro a cada lâmpada. Os outros lugares têm o deles na pintura. */
    private void desenharCeu(Torre t, int tela, int lado) {
        cenarios.get(t.mundo() - 1).desenharFundo(lote, tela, lado, relogio);
        if (t.chefeFinal() < 0) return;
        boolean vencida = progresso.venceu(t.chefeFinal());
        int acesas = vencida ? t.lampadas().size() : t == torre && combate.mariposa() != null ? combate.mariposa().acesas() : 0;
        farol.trevas(lote, tela, acesas, t.lampadas().size());
    }

    private void desenharObjetos(Torre t) {
        desenharPergaminhos(t);
        if (t.chefeFinal() >= 0) {
            boolean vencida = progresso.venceu(t.chefeFinal());
            farol.lampadas(lote, t, t == torre ? combate.mariposa() : null, vencida, relogio);
            if (vencida) farol.feixes(lote, t.lampadas().get(t.lampadas().size() - 1), MathUtils.clamp((relogio - luzEm) / 2, 0, 1), relogio);
        }
        if (progresso.temBandeira(t)) desenharBandeira(t.bandeira());
        if (progresso.portalAberto(t)) desenharPortal(t.portal(), (relogio - portalEm) / 1.2f);
        // O portal por onde o cavaleiro chegou se fecha atrás dele.
        if (t == torre && t.mundo() > 1) desenharPortal(t.inicio(), 1.6f - (passos - passosAoChegar) / 60f);
    }

    private void desenharChefe(int tela) {
        if (duelo != null && duelo.comLampadas()) return; // esta voa, e quem a desenha é o Farol
        if (duelo != null) {
            if (TelaDoDuelo.naCena(duelo)) desenharChefe(duelo, tela, TelaDoDuelo.inteiro(duelo));
        } else if (ultimo != null && covil(ultimo.qual) != null && covil(ultimo.qual).tela() == tela) {
            desenharChefe(ultimo, tela, 1.2f - (relogio - ultimoEm));
        }
    }

    private void desenharChefe(Duelo d, int tela, float inteiro) {
        retratos.naTorre(lote, d.chefe, tela, inteiro, d.dados(), relogio);
    }

    private void desenharPergaminhos(Torre t) {
        for (Torre.Pergaminho p : t.pergaminhos()) {
            if (progresso.temPergaminho(p.numero())) continue;
            float boia = Math.round(1.5 * Math.sin(relogio * 2.4)) + 3;
            painel.brilho((float) p.x() + 6, (float) p.y() + 10 + boia, 20, OURO, relogio);
            painel.iconeNaTorre(Icone.PERGAMINHO, (float) p.x() - 2, (float) p.y() + boia);
        }
    }

    /** "aberto" vai de 0, fechado, a 1; fora disso vale o mais perto. */
    private void desenharPortal(Torre.Ponto onde, float aberto) {
        float a = Math.max(0, Math.min(1, aberto)), largo = PORTAL_LARGO * a, alto = PORTAL_ALTO * a;
        if (a == 0) return;
        float x = (float) onde.x() + Torre.BLOCO / 2f, y = (float) onde.y() + PORTAL_ALTO / 2f;
        painel.brilho(x, y, 58 * a, VIOLETA, relogio);
        lote.draw(espiral, x - largo / 2, y - alto / 2, largo, alto,
            (int) (relogio * 10) % 8 * PORTAL_LARGO, 0, PORTAL_LARGO, PORTAL_ALTO, false, false);
    }

    private void desenharBandeira(Torre.Ponto onde) {
        float x = (float) onde.x() + 5, y = (float) onde.y();
        retangulo("e8e4d8", x, y, 2, 47); // alta o bastante para aparecer acima do penacho
        int balanco = passos / 20 % 2, sobe = Math.round(27 * hasteada());
        retangulo("e4483c", x + 2, y + 8 + sobe + balanco, 9, 11);
        retangulo("e4483c", x + 11, y + 9 + sobe - balanco, 8, 9);
    }

    private void desenharJogador(float x, float y) {
        // Pisca enquanto ninguém pode acertá-lo de novo.
        if (combate.protegido() && passos / 5 % 2 == 0) lote.setColor(1, 1, 1, 0.45f);
        cavaleiro.desenhar(lote, jogador, x, y, relogio, combate.golpe());
        lote.setColor(Color.WHITE);

        if (jogador.carga > 0) {
            float carga = jogador.carga / (float) Jogador.CARGA_MAX;
            retangulo("16161d", x - 2, y + Jogador.ALTURA + 3, 22, 5);
            retangulo(carga > 0.8f ? "e4483c" : "ffd75e",
                x - 1, y + Jogador.ALTURA + 4, 20 * carga, 3);
        }
    }

    private void retangulo(String cor, float x, float y, float largura, float altura) {
        lote.setColor(Color.valueOf(cor));
        lote.draw(branco, x, y, largura, altura);
        lote.setColor(Color.WHITE);
    }

    /** O "z" que sobe de quem pegou no sono. */
    private void desenharSono() {
        float x = (float) companheiro.x - jogador.lado() * Torre.LARGURA + companheiro.olhando * 6;
        float y = Torre.ALTURA_TELA - (float) (companheiro.y - jogador.tela() * Torre.ALTURA_TELA) - 26;
        for (int i = 0; i < 2; i++) {
            float sobe = (relogio * 0.45f + i * 0.5f) % 1;
            painel.opacidade(Math.min(1, Math.min(sobe * 5, (1 - sobe) * 3)));
            float balanco = companheiro.olhando * 9 * sobe + MathUtils.sin(sobe * 9) * 2;
            painel.texto("z", Math.round(x + balanco), Math.round(y - 20 * sobe), Painel.CLARO);
        }
        painel.opacidade(1);
    }

    private void desenharTexto() {
        if (companheiro != null && companheiro.dormindo()) desenharSono();
        if (venceu) {
            painel.caixa(0, 122, Painel.LARGURA, 116, Painel.SOMBRA);
            painel.centrado("A torre está acesa!", 0, Painel.LARGURA, 134, Painel.OURO, 3);
            painel.centrado(String.format(Locale.ROOT, "Tempo %s   Pulos %d   Quedas %d   Inimigos %d   Pergaminhos %d/%d",
                tempo(), jogador.pulos, jogador.quedas, combate.vencidos(), progresso.achados(), progresso.pergaminhos()),
                0, Painel.LARGURA, 184, Painel.CLARO, 1);
            painel.centrado("R joga de novo   M abre o mapa", 0, Painel.LARGURA, 208, Painel.FRACO, 1);
            return;
        }
        if (duelo != null && jogador.pulos > 0 && !atrasDe(Farol.inicioDoPlacar(), Painel.LARGURA)) {
            farol.placar(painel, duelo, combate.mariposa(), torre, jogador.tela(), relogio);
        }
        if (jogador.pulos == 0) {
            boolean comPoder = combate.poder() != null;
            painel.caixa(0, 0, Painel.LARGURA, comPoder ? 52 : 38, Painel.SOMBRA);
            painel.centrado("← → ou A e D andam. Segure ESPAÇO para carregar o pulo", 0, Painel.LARGURA, 6, Painel.CLARO, 1);
            painel.centrado("e solte com a direção apertada. J ou X usa a espada. M abre o mapa.", 0, Painel.LARGURA, 20, Painel.CLARO, 1);
            if (comPoder) painel.centrado("K ou C solta o poder. L ou V troca de poder.", 0, Painel.LARGURA, 34, Painel.CLARO, 1);
        } else if (!atrasDe(inicioDoPlacar(), inicioDoPlacar() + larguraDoPlacar())) {
            int x = inicioDoPlacar();
            painel.caixa(x, 0, larguraDoPlacar(), PLACAR_ALTO, Painel.SOMBRA);
            painel.texto(placar(), x + 8, 3, Painel.CLARO);
            for (int i = 0; i < torre.pergaminhos().size(); i++) {
                boolean achado = progresso.temPergaminho(torre.pergaminhos().get(i).numero());
                painel.icone(achado ? Icone.PERGAMINHO : Icone.PERGAMINHO_VAZIO,
                    x + 16 + Painel.largura(placar()) + 17 * i, 1);
            }
            if (combate.poder() != null) {
                int fim = x + larguraDoPlacar() - 8 - Painel.largura(energia());
                painel.icone(combate.poder().icone, fim - 18, 1);
                painel.texto(energia(), fim, 3, combate.semEnergia() ? Painel.VERMELHO : Painel.OURO);
            }
        }
        if (relogio - avisoEm >= AVISO_DURA && !depois.isEmpty()) {
            String[] proximo = depois.poll();
            avisar(proximo[0], proximo[1]);
        }
        float idade = relogio - avisoEm;
        if (idade >= AVISO_DURA) return;
        painel.opacidade(Math.min(1, Math.min(idade * 4, (AVISO_DURA - idade) * 2)));
        painel.caixa(0, 62, Painel.LARGURA, 48, Painel.SOMBRA);
        painel.centrado(avisoEmCima, 0, Painel.LARGURA, 67, Painel.OURO, 1);
        painel.centrado(aviso, 0, Painel.LARGURA, avisoEmCima.isEmpty() ? 75 : 81, Painel.CLARO, 2);
        painel.opacidade(1);
    }

    private String placar() {
        return String.format(Locale.ROOT, "%s  %s  Pulos %d  Quedas %d", torre.nome(torre.fase(jogador.tela()), 0), tempo(),
            jogador.pulos, jogador.quedas);
    }

    /** O placar fica à esquerda, menos quando a bandeira ou o portal estão desse lado. */
    private int inicioDoPlacar() {
        Torre.Ponto b = torre.bandeira() != null ? torre.bandeira() : torre.portal();
        boolean naFrente = duelo == null && b.x() < larguraDoPlacar() && jogador.lado() == 0
            && jogador.tela() == (int) (b.y() / Torre.ALTURA_TELA);
        return naFrente ? Painel.LARGURA - larguraDoPlacar() : 0;
    }

    private int larguraDoPlacar() {
        int poder = combate.poder() == null ? 0 : 26 + Painel.largura(energia());
        return 20 + Painel.largura(placar()) + 17 * torre.pergaminhos().size() + poder;
    }

    /** Quanta energia há para os poderes, e o máximo que cabe. */
    private String energia() {
        return combate.energia() + "/" + combate.energiaMaxima();
    }

    /** Um placar, de x0 a x1, some quando o jogador, ou a barra de carga dele, passa por trás. */
    private boolean atrasDe(int x0, int x1) {
        double topo = jogador.y + Jogador.ALTURA + 8 - jogador.tela() * Torre.ALTURA_TELA;
        double x = jogador.x - jogador.lado() * Torre.LARGURA;
        return x > x0 - Jogador.LARGURA && x < x1 && topo > Torre.ALTURA_TELA - PLACAR_ALTO;
    }

    private String tempo() {
        int segundos = (int) (passos * Jogador.PASSO);
        return String.format(Locale.ROOT, "%d:%02d", segundos / 60, segundos % 60);
    }

    @Override
    public void resize(int largura, int altura) {
        visao.update(largura, altura);
        painel.redimensionar(largura, altura);
    }

    @Override
    public void dispose() {
        lote.dispose();
        branco.dispose();
        espiral.dispose();
        painel.dispose();
        cavaleiro.dispose();
        criaturas.dispose();
        bichos.dispose();
        retratos.dispose();
        farol.dispose();
        cenarios.forEach(Cenario::dispose);
        mapa.dispose();
    }
}
