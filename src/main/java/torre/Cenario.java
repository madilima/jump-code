package torre;

import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.math.Matrix4;

/**
 * O que se vê em volta do jogador num mundo. Cada andar de uma fase tem a sua pintura, e cada sala secreta também. Um
 * andar novo, enquanto não tem, aparece com blocos simples desenhados a partir do mapa.
 */
final class Cenario {
    private static final Color CEU_ALTO = Color.valueOf("2b4a7a"), CEU_BAIXO = Color.valueOf("88b4d0");
    private static final Color PEDRA = Color.valueOf("7f8fa6"), GELO = Color.valueOf("9adcf0"), SOMBRA = Color.valueOf("5c6b84"),
        TOPO = Color.valueOf("f4f7fa");
    private static final int FAIXAS = 12;

    private final Torre torre;
    private final Texture branco;
    private final Pintura[][] pinturas; // [tela][lado + 1]; null onde não há
    private final Matrix4 lugar = new Matrix4();

    Cenario(Torre torre, Texture branco) {
        this.torre = torre;
        this.branco = branco;
        pinturas = new Pintura[torre.telas()][3];
        for (int tela = 0; tela < torre.telas(); tela++) {
            for (int lado = -1; lado <= 1; lado++) {
                String nome = torre.pintura(tela, lado);
                if (torre.existe(tela, lado) && Pintura.existe(nome)) pinturas[tela][lado + 1] = new Pintura(nome, branco);
            }
        }
    }

    /** Lê as imagens do mundo todo de uma vez, para nenhuma fase engasgar na chegada do jogador. */
    void carregar() {
        for (Pintura[] tela : pinturas) for (Pintura p : tela) if (p != null) p.carregar();
    }

    /** Devolve a memória das imagens. Se alguém pedir para desenhar, elas são lidas de novo. */
    void soltar() {
        for (Pintura[] tela : pinturas) for (Pintura p : tela) if (p != null) p.soltar();
    }

    /** De 0, noite, a 1, dia: só o alto da torre amanhece, no fim do jogo. */
    void clarear(float dia) {
        for (Pintura[] tela : pinturas) for (Pintura p : tela) if (p != null) p.dia = dia;
    }

    /** O que fica atrás de quem voa por trás das plataformas: só existe na arena da chefe final. */
    void desenharFundo(SpriteBatch lote, int tela, int lado, float tempo) {
        Pintura p = pinturas[tela][lado + 1];
        if (p == null) return;
        irPara(lote, tela, lado);
        p.desenharFundo(lote, tempo);
        irPara(lote, 0, 0);
    }

    void desenharAtras(SpriteBatch lote, int tela, int lado, float tempo) {
        Pintura p = pinturas[tela][lado + 1];
        if (p == null) {
            desenharSimples(lote, tela, lado);
            return;
        }
        irPara(lote, tela, lado);
        p.desenharAtras(lote, tempo);
        irPara(lote, 0, 0);
    }

    void desenharNaFrente(SpriteBatch lote, int tela, int lado, float tempo) {
        Pintura p = pinturas[tela][lado + 1];
        if (p == null) return;
        irPara(lote, tela, lado);
        p.desenharNaFrente(lote, tempo);
        irPara(lote, 0, 0);
    }

    /** Riscos que correm por onde o vento sopra, para o jogador ver até onde ele vai. */
    void desenharVento(SpriteBatch lote, int tela, int lado, float tempo) {
        int c0 = lado * Torre.COLUNAS, c1 = c0 + Torre.COLUNAS;
        for (int l = tela * Torre.LINHAS; l < (tela + 1) * Torre.LINHAS; l++) {
            for (int c = c0; c < c1; c++) {
                int vento = torre.vento(c, l), de = c;
                if (vento == 0) continue;
                while (c < c1 && torre.vento(c, l) == vento) c++;
                for (int i = 0; i < 2; i++) risco(lote, de * Torre.BLOCO, c * Torre.BLOCO, l * Torre.BLOCO, vento, sorteio(l * 2 + i, de), 1, tempo);
            }
        }
        lote.setColor(Color.WHITE);
    }

    /** O vento que a chefe final faz: riscos na tela inteira, mais ou menos fortes. */
    void desenharSopro(SpriteBatch lote, int tela, int sopro, float forca, float tempo) {
        for (int l = tela * Torre.LINHAS; l < (tela + 1) * Torre.LINHAS; l++) {
            for (int i = 0; i < 2; i++) risco(lote, 0, Torre.LARGURA, l * Torre.BLOCO, sopro, sorteio(l * 2 + i, 91), forca, tempo);
        }
        lote.setColor(Color.WHITE);
    }

    private void risco(SpriteBatch lote, int x0, int x1, int y, int vento, int acaso, float forca, float tempo) {
        int comprido = 12 + acaso % 22, caminho = x1 - x0 + comprido;
        float andou = (tempo * (150 + acaso / 22 % 90) + acaso / 7 % 997) % (caminho * 1.6f);
        if (andou > caminho) return;
        float ponta = vento > 0 ? x0 + andou : x1 - andou, de = Math.max(x0, Math.min(ponta, ponta - vento * comprido));
        float ate = Math.min(x1, Math.max(ponta, ponta - vento * comprido)), altura = y + acaso / 3 % Torre.BLOCO;
        if (ate <= de) return;
        lote.setColor(1, 1, 1, 0.34f * forca);
        lote.draw(branco, Math.round(de), altura, Math.round(ate - de), 1);
        float frente = vento > 0 ? Math.max(de, ate - 5) : de;
        lote.draw(branco, Math.round(frente), altura, Math.round(Math.min(5, ate - de)), 1); // a ponta é mais clara
    }

    String nome(int tela, int lado) {
        Pintura p = pinturas[tela][lado + 1];
        return p != null ? p.nome : "Ainda sem pintura";
    }

    /** Uma pista de onde fica a entrada de uma sala secreta. */
    String pista(int tela, int lado) {
        Pintura p = pinturas[tela][lado + 1];
        return p != null ? p.pista : "";
    }

    /** Cada pintura desenha como se fosse a primeira do mundo; aqui ela é levada para a tela dela. */
    private void irPara(SpriteBatch lote, int tela, int lado) {
        lote.setTransformMatrix(lugar.setToTranslation(lado * Torre.LARGURA, tela * Torre.ALTURA_TELA, 0));
    }

    private void desenharSimples(SpriteBatch lote, int tela, int lado) {
        int altura = Torre.ALTURA_TELA / FAIXAS, c0 = lado * Torre.COLUNAS;
        for (int i = 0; i < FAIXAS; i++) {
            lote.setColor(CEU_BAIXO.cpy().lerp(CEU_ALTO, i / (FAIXAS - 1f)));
            lote.draw(branco, lado * Torre.LARGURA, tela * Torre.ALTURA_TELA + i * altura, Torre.LARGURA, altura);
        }
        for (int l = tela * Torre.LINHAS; l < (tela + 1) * Torre.LINHAS; l++) {
            for (int c = c0; c < c0 + Torre.COLUNAS; c++) if (torre.solido(c, l)) bloco(lote, c, l);
        }
        lote.setColor(Color.WHITE);
    }

    private void bloco(SpriteBatch lote, int c, int l) {
        int b = Torre.BLOCO, x = c * b, y = l * b;
        lote.setColor(torre.gelo(c, l) ? GELO : PEDRA);
        lote.draw(branco, x, y, b, b);
        lote.setColor(SOMBRA);
        lote.draw(branco, x, y, b, 1);
        lote.draw(branco, x + (l % 2 == 0 ? 0 : b / 2), y, 1, b); // junta dos tijolos
        if (!torre.solido(c, l + 1)) {
            lote.setColor(TOPO);
            lote.draw(branco, x, y + b - 3, b, 3);
        }
    }

    /** Número "aleatório" que é sempre o mesmo para a mesma posição. */
    static int sorteio(int a, int b) {
        int h = a * 374761393 + b * 668265263;
        h = (h ^ (h >>> 13)) * 1274126177;
        return (h ^ (h >>> 16)) & 0x7fffffff;
    }

    void dispose() {
        soltar();
    }
}
