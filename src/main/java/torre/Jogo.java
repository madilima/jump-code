package torre;

import com.badlogic.gdx.ApplicationAdapter;
import com.badlogic.gdx.Gdx;
import com.badlogic.gdx.Input.Keys;
import com.badlogic.gdx.InputAdapter;
import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.Pixmap;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.utils.ScreenUtils;
import com.badlogic.gdx.utils.viewport.FitViewport;
import java.util.List;
import java.util.Locale;
import java.util.Random;

public class Jogo extends ApplicationAdapter {
    private static final int PLACAR_ALTO = 18; // em pixels do jogo
    private static final float AVISO_DURA = 3;

    private final FitViewport visao = new FitViewport(Torre.LARGURA, Torre.ALTURA_TELA);

    private SpriteBatch lote;
    private Texture branco;
    private Painel painel;
    private Cavaleiro cavaleiro;
    private Retratos retratos;
    private Cenario cenario;
    private TelaDoDuelo telaDoDuelo;
    private MapaDaTorre mapa;

    private Torre torre;
    protected Jogador jogador;
    protected Progresso progresso;
    protected Desafios desafios;
    protected Duelo duelo; // null fora dos encontros com chefes
    private Duelo ultimo; // o que acabou de jogar o cavaleiro longe; o chefe ainda está sumindo
    private float ultimoEm;
    private boolean mapaAberto;
    private double xAnterior, yAnterior;
    private double sobra;
    private float relogio; // segundos desde que o jogo abriu, para as animações
    private int passos;
    private boolean venceu;

    private String aviso = "", avisoEmCima = "";
    private float avisoEm = -AVISO_DURA;
    private int teclaAConfirmar;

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
        retratos = new Retratos();
        torre = Torre.carregar();
        cenario = new Cenario(torre, branco);
        telaDoDuelo = new TelaDoDuelo(retratos, cavaleiro);
        mapa = new MapaDaTorre(torre, cenario);
        desafios = new Desafios(new Random());
        Gdx.input.setInputProcessor(teclas);
        reiniciar();
    }

    private void reiniciar() {
        jogador = new Jogador(torre);
        progresso = new Progresso(torre);
        duelo = null;
        ultimo = null;
        xAnterior = jogador.x;
        yAnterior = jogador.y;
        sobra = 0;
        passos = 0;
        venceu = false;
        observar();
    }

    /** As teclas de andar e pular são lidas a cada passo da física; as outras chegam por aqui. */
    protected final InputAdapter teclas = new InputAdapter() {
        @Override
        public boolean keyDown(int tecla) {
            if (duelo != null) {
                switch (tecla) {
                    case Keys.ENTER, Keys.NUMPAD_ENTER -> duelo.confirmar();
                    case Keys.UP -> duelo.mover(-1);
                    case Keys.DOWN -> duelo.mover(1);
                    case Keys.TAB -> duelo.pedirDica();
                    case Keys.ESCAPE -> duelo.voltar();
                    default -> { }
                }
            } else if (mapaAberto) {
                switch (tecla) {
                    case Keys.UP, Keys.W -> mapa.mover(1);
                    case Keys.DOWN, Keys.S -> mapa.mover(-1);
                    case Keys.M, Keys.TAB, Keys.ESCAPE -> mapaAberto = false;
                    default -> { }
                }
            } else {
                switch (tecla) {
                    case Keys.M, Keys.TAB -> {
                        mapa.abrir(jogador.tela());
                        mapaAberto = true;
                    }
                    case Keys.R -> {
                        if (venceu || confirmou(tecla, "R de novo recomeça do zero")) reiniciar();
                    }
                    case Keys.ESCAPE -> {
                        if (venceu || confirmou(tecla, "ESC de novo fecha o jogo")) Gdx.app.exit();
                    }
                    default -> { }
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
        if (duelo != null) {
            passarDuelo(delta);
        } else if (!mapaAberto) {
            // Física em passo fixo: o pulo é igual em qualquer taxa de quadros.
            // O limite evita que uma travada longa vire uma avalanche de passos.
            sobra += Math.min(delta, 0.1f);
            while (sobra >= Jogador.PASSO) {
                sobra -= Jogador.PASSO;
                if (!venceu && duelo == null) avancar();
            }
        }
        desenhar();
    }

    private void avancar() {
        xAnterior = jogador.x;
        yAnterior = jogador.y;
        jogador.passo(lerEntrada());
        passos++;
        observar();
        int chefe = progresso.chefeNoCaminho(jogador);
        if (jogador.chegou()) venceu = true;
        else if (chefe >= 0) duelo = new Duelo(chefe, desafios, progresso);
        if (venceu || duelo != null) {
            xAnterior = jogador.x;
            yAnterior = jogador.y;
        }
    }

    /** Vê se o cavaleiro chegou a um lugar novo ou achou alguma coisa. */
    private void observar() {
        int tela = jogador.tela(), lado = jogador.lado();
        if (progresso.visitar(tela, lado)) {
            avisar(lado == 0 ? "Fase " + (tela + 1) : "Sala secreta", cenario.nome(tela, lado));
        }
        if (progresso.recolher(jogador)) avisar("Você achou um pergaminho", "Vale uma dica contra um chefe");
    }

    private void passarDuelo(float delta) {
        duelo.passar(delta);
        if (!duelo.acabou()) return;
        if (duelo.etapa == Duelo.Etapa.VENCIDO) {
            progresso.vencer(duelo.qual);
            avisar("Caminho livre", duelo.chefe.nome + " saiu da frente");
        } else {
            jogador.arremessar(1);
            ultimo = duelo;
            ultimoEm = relogio;
            avisar("Você foi arremessado", "Suba para tentar de novo");
        }
        duelo = null;
    }

    private void desenhar() {
        if (mapaAberto) {
            ScreenUtils.clear(Color.BLACK);
            mapa.desenhar(painel, progresso, jogador, this::desenharNoMapa, Gdx.graphics.getDeltaTime(), relogio);
            return;
        }
        ScreenUtils.clear(Color.BLACK);

        // A câmera não segue o jogador: troca de tela inteira quando ele muda de tela.
        int tela = jogador.tela(), lado = jogador.lado();
        visao.apply();
        visao.getCamera().position.set((lado + 0.5f) * Torre.LARGURA, (tela + 0.5f) * Torre.ALTURA_TELA, 0);
        visao.getCamera().update();
        lote.setProjectionMatrix(visao.getCamera().combined);
        lote.begin();
        cenario.desenharAtras(lote, tela, lado, relogio);
        desenharPergaminhos();
        desenharBandeira();
        desenharJogador();
        if (lado == 0) desenharChefe(tela);
        cenario.desenharNaFrente(lote, tela, lado, relogio);
        lote.end();

        painel.comecar();
        if (duelo != null) telaDoDuelo.desenhar(painel, duelo, progresso, jogador, relogio);
        else desenharTexto();
        painel.acabar();
    }

    /** Uma tela para o mapa: a mesma cena, com o vulto dos chefes que ainda esperam. */
    private void desenharNoMapa(int tela, int lado) {
        cenario.desenharAtras(lote, tela, lado, relogio);
        desenharPergaminhos();
        desenharBandeira();
        if (jogador.tela() == tela && jogador.lado() == lado) desenharJogador();
        for (int i = 0; i < torre.covis().size(); i++) {
            if (lado == 0 && torre.covis().get(i).tela() == tela && !progresso.venceu(i)) {
                retratos.vulto(lote, Chefe.da(i), tela, relogio);
            }
        }
        cenario.desenharNaFrente(lote, tela, lado, relogio);
    }

    private void desenharChefe(int tela) {
        if (duelo != null) {
            if (TelaDoDuelo.naCena(duelo)) retratos.naTorre(lote, duelo.chefe, tela, TelaDoDuelo.inteiro(duelo), relogio);
        } else if (ultimo != null && torre.covis().get(ultimo.qual).tela() == tela) {
            retratos.naTorre(lote, ultimo.chefe, tela, 1.2f - (relogio - ultimoEm), relogio);
        }
    }

    private void desenharPergaminhos() {
        List<Torre.Ponto> lugares = torre.pergaminhos();
        for (int i = 0; i < lugares.size(); i++) {
            if (progresso.temPergaminho(i)) continue;
            float boia = Math.round(1.5 * Math.sin(relogio * 2.4)) + 3;
            painel.brilho((float) lugares.get(i).x() + 6, (float) lugares.get(i).y() + 10 + boia, relogio);
            painel.iconeNaTorre(Icone.PERGAMINHO, (float) lugares.get(i).x() - 2, (float) lugares.get(i).y() + boia);
        }
    }

    private void desenharBandeira() {
        float x = (float) torre.bandeira().x() + 5, y = (float) torre.bandeira().y();
        retangulo("e8e4d8", x, y, 2, 47); // alta o bastante para aparecer acima do penacho
        int balanco = passos / 20 % 2;
        retangulo("e4483c", x + 2, y + 35 + balanco, 9, 11);
        retangulo("e4483c", x + 11, y + 36 - balanco, 8, 9);
    }

    private void desenharJogador() {
        float t = (float) (sobra / Jogador.PASSO);
        float x = (float) (xAnterior + (jogador.x - xAnterior) * t);
        float y = (float) (yAnterior + (jogador.y - yAnterior) * t);
        cavaleiro.desenhar(lote, jogador, x, y, relogio);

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

    private void desenharTexto() {
        if (venceu) {
            painel.caixa(0, 122, Painel.LARGURA, 116, Painel.SOMBRA);
            painel.centrado("Você chegou ao topo!", 0, Painel.LARGURA, 134, Painel.OURO, 3);
            painel.centrado(String.format(Locale.ROOT, "Tempo %s    Pulos %d    Quedas %d    Pergaminhos %d/%d", tempo(),
                jogador.pulos, jogador.quedas, progresso.achados(), torre.pergaminhos().size()), 0, Painel.LARGURA, 184, Painel.CLARO, 1);
            painel.centrado("R joga de novo   M abre o mapa", 0, Painel.LARGURA, 208, Painel.FRACO, 1);
            return;
        }
        if (jogador.pulos == 0) {
            painel.caixa(0, 0, Painel.LARGURA, 38, Painel.SOMBRA);
            painel.centrado("← → ou A e D andam. Segure ESPAÇO para carregar o pulo", 0, Painel.LARGURA, 6, Painel.CLARO, 1);
            painel.centrado("e solte com a direção apertada. M abre o mapa.", 0, Painel.LARGURA, 20, Painel.CLARO, 1);
        } else if (!sobOPlacar()) {
            int x = inicioDoPlacar();
            painel.caixa(x, 0, larguraDoPlacar(), PLACAR_ALTO, Painel.SOMBRA);
            painel.texto(placar(), x + 8, 3, Painel.CLARO);
            for (int i = 0; i < torre.pergaminhos().size(); i++) {
                painel.icone(progresso.temPergaminho(i) ? Icone.PERGAMINHO : Icone.PERGAMINHO_VAZIO,
                    x + 16 + Painel.largura(placar()) + 17 * i, 1);
            }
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
        return String.format(Locale.ROOT, "%s  Pulos %d  Quedas %d", tempo(), jogador.pulos, jogador.quedas);
    }

    /** O placar fica à esquerda, menos na tela da bandeira, que está desse lado. */
    private int inicioDoPlacar() {
        boolean comBandeira = jogador.lado() == 0 && jogador.tela() == (int) (torre.bandeira().y() / Torre.ALTURA_TELA);
        return comBandeira ? Painel.LARGURA - larguraDoPlacar() : 0;
    }

    private int larguraDoPlacar() {
        return 20 + Painel.largura(placar()) + 17 * torre.pergaminhos().size();
    }

    /** O placar some quando o jogador, ou a barra de carga dele, passa por trás. */
    private boolean sobOPlacar() {
        double topo = jogador.y + Jogador.ALTURA + 8 - jogador.tela() * Torre.ALTURA_TELA;
        double x = jogador.x - jogador.lado() * Torre.LARGURA - inicioDoPlacar();
        return x > -Jogador.LARGURA && x < larguraDoPlacar() && topo > Torre.ALTURA_TELA - PLACAR_ALTO;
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
        painel.dispose();
        cavaleiro.dispose();
        retratos.dispose();
        cenario.dispose();
        mapa.dispose();
    }
}
