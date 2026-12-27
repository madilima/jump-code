package torre;

import com.badlogic.gdx.Gdx;
import com.badlogic.gdx.files.FileHandle;
import com.badlogic.gdx.graphics.Color;
import com.badlogic.gdx.graphics.GL20;
import com.badlogic.gdx.graphics.Texture;
import com.badlogic.gdx.graphics.g2d.SpriteBatch;
import com.badlogic.gdx.math.MathUtils;
import com.badlogic.gdx.utils.JsonReader;
import com.badlogic.gdx.utils.JsonValue;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * O cenário pintado de um andar de uma fase, ou de uma sala secreta. O arquivo cena.json, na pasta dele em cenario, dá o
 * nome do lugar, lista as camadas, de trás para a frente, e diz como cada uma se mexe. Ele e as imagens são gravados
 * pelos scripts da pasta arte. As medidas são em pixels e, como num programa de desenho, y cresce para baixo.
 */
final class Pintura {
    private static final int LARGURA = Torre.LARGURA, ALTURA = Torre.ALTURA_TELA;

    private interface Camada {
        void desenhar(SpriteBatch lote, float tempo);
    }

    private final Texture branco;
    private final String pasta;
    private final JsonValue cena;
    private final Map<String, Texture> imagens = new HashMap<>();
    private List<Camada> fundo, atras, frente; // null enquanto as imagens não são lidas
    private float forca = 1; // a opacidade da camada que está sendo desenhada
    /** De 0, noite, a 1, dia. Só importa para as camadas com "luz" [força de noite, força de dia]. */
    float dia;
    /** Como o lugar se chama no mapa e, nas salas secretas, uma pista de onde fica a entrada. */
    final String nome, pista;

    static boolean existe(String andar) {
        return cena(andar).exists();
    }

    private static FileHandle cena(String andar) {
        return Gdx.files.internal("cenario/" + andar + "/cena.json");
    }

    Pintura(String andar, Texture branco) {
        this.branco = branco;
        pasta = "cenario/" + andar + "/";
        cena = new JsonReader().parse(cena(andar));
        nome = cena.getString("nome");
        pista = cena.getString("pista", "");
    }

    void carregar() {
        if (atras != null) return;
        fundo = cena.has("fundo") ? camadas(cena.get("fundo")) : List.of();
        atras = camadas(cena.get("atras"));
        frente = camadas(cena.get("frente"));
    }

    void soltar() {
        imagens.values().forEach(Texture::dispose);
        imagens.clear();
        fundo = atras = frente = null;
    }

    /** O que fica atrás até de quem voa por trás das plataformas. Só a arena da chefe final tem. */
    void desenharFundo(SpriteBatch lote, float tempo) {
        carregar();
        for (Camada c : fundo) c.desenhar(lote, tempo);
    }

    /** O que fica atrás do jogador. */
    void desenharAtras(SpriteBatch lote, float tempo) {
        carregar();
        for (Camada c : atras) c.desenhar(lote, tempo);
    }

    /** O que passa na frente do jogador. */
    void desenharNaFrente(SpriteBatch lote, float tempo) {
        carregar();
        for (Camada c : frente) c.desenhar(lote, tempo);
    }

    private List<Camada> camadas(JsonValue lista) {
        List<Camada> camadas = new ArrayList<>();
        for (JsonValue c : lista) {
            Camada camada = switch (c.getString("tipo")) {
                case "imagem" -> imagem(c);
                case "quadros" -> quadros(c);
                case "luzes" -> luzes(c);
                case "particulas" -> particulas(c);
                default -> throw new IllegalArgumentException(pasta + "cena.json: tipo desconhecido em " + c);
            };
            if (c.getBoolean("soma", false)) camada = somada(camada);
            camadas.add(c.has("luz") ? comLuz(camada, c.get("luz").asFloatArray()) : camada);
        }
        return camadas;
    }

    /** Uma camada que aparece, ou some, conforme amanhece. */
    private Camada comLuz(Camada camada, float[] luz) {
        return (lote, tempo) -> {
            forca = MathUtils.lerp(luz[0], luz[1], dia);
            if (forca > 0) camada.desenhar(lote, tempo);
            forca = 1;
        };
    }

    /** Uma camada de luz: em vez de cobrir o que está atrás, clareia. */
    private static Camada somada(Camada camada) {
        return (lote, tempo) -> {
            lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE);
            camada.desenhar(lote, tempo);
            lote.setBlendFunction(GL20.GL_SRC_ALPHA, GL20.GL_ONE_MINUS_SRC_ALPHA);
        };
    }

    /** Uma imagem inteira. "pulso" [mínimo, máximo, segundos] muda a força; "corre" anda de lado, emendando. */
    private Camada imagem(JsonValue c) {
        Texture t = textura(pasta + c.getString("arquivo"));
        float x = c.getFloat("x", 0), y = ALTURA - c.getFloat("y", 0) - t.getHeight(), corre = c.getFloat("corre", 0);
        float[] pulso = c.has("pulso") ? c.get("pulso").asFloatArray() : new float[] {1, 1, 1};
        return (lote, tempo) -> {
            float onda = 0.5f + 0.5f * MathUtils.sin(MathUtils.PI2 * tempo / pulso[2]);
            lote.setColor(1, 1, 1, forca * MathUtils.lerp(pulso[0], pulso[1], onda));
            if (corre == 0) {
                lote.draw(t, x, y);
            } else {
                int passo = Math.floorMod((int) Math.floor(tempo * corre), t.getWidth());
                for (int i = passo - t.getWidth(); i < LARGURA; i += t.getWidth()) lote.draw(t, i, y);
            }
            lote.setColor(Color.WHITE);
        };
    }

    /**
     * Uma animação, com os quadros lado a lado numa imagem só. "em" diz onde ela aparece: [x, y, atraso em segundos].
     * "voo" leva o desenho por [x, y] desde "em" em "dura" segundos e descansa "pausa" segundos antes de repetir; no
     * caminho, pode subir e descer "balanco" pixels.
     */
    private record Voo(float x, float y, float dura, float pausa, float balanco) {
        Voo(JsonValue v) {
            this(v.getFloat("x"), v.getFloat("y"), v.getFloat("dura"), v.getFloat("pausa"), v.getFloat("balanco", 0));
        }
    }

    private Camada quadros(JsonValue c) {
        Texture t = textura(pasta + c.getString("arquivo"));
        int n = c.getInt("quadros"), colunas = c.getInt("colunas", n);
        int largo = t.getWidth() / colunas, alto = t.getHeight() / ((n + colunas - 1) / colunas);
        float porSegundo = c.getFloat("porSegundo");
        float[][] em = tabela(c.get("em"));
        Voo voo = c.has("voo") ? new Voo(c.get("voo")) : null;
        return (lote, tempo) -> {
            lote.setColor(1, 1, 1, forca);
            for (float[] p : em) {
                float agora = tempo + p[2], x = p[0], y = p[1];
                if (voo != null) {
                    float parte = agora % (voo.dura + voo.pausa) / voo.dura;
                    if (parte > 1) continue;
                    x += voo.x * parte;
                    y += voo.y * parte + voo.balanco * MathUtils.sin(agora * 0.9f);
                }
                int i = (int) (agora * porSegundo) % n;
                lote.draw(t, Math.round(x), ALTURA - Math.round(y) - alto, i % colunas * largo, i / colunas * alto, largo, alto);
            }
            lote.setColor(Color.WHITE);
        };
    }

    /** Halos de fogo que tremem, um para cada [x, y, raio]. */
    private Camada luzes(JsonValue c) {
        Color cor = Color.valueOf(c.getString("cor"));
        float luz = c.getFloat("forca"), treme = c.getFloat("treme", 0.2f);
        float[][] em = tabela(c.get("em"));
        return somada((lote, tempo) -> {
            for (int i = 0; i < em.length; i++) {
                float chama = 1 + treme * (0.65f * MathUtils.sin(tempo * 7 + i * 2) + 0.35f * MathUtils.sin(tempo * 17 + i));
                halo(lote, cor, luz * chama, em[i][0], em[i][1], em[i][2]);
            }
        });
    }

    /**
     * Pontinhos no ar, como neve, poeira ou vaga-lumes. Andam "vx" e "vy" pixels por segundo dentro de "area"
     * [x, y, largura, altura], voltando pelo outro lado. Com "balanco" [x, y], oscilam; com "pisca", cada um acende e
     * apaga em mais ou menos esses segundos; com "halo", brilha em volta.
     */
    private Camada particulas(JsonValue c) {
        int n = c.getInt("n"), semente = c.getInt("semente", 0);
        float vx = c.getFloat("vx", 0), vy = c.getFloat("vy", 0), pisca = c.getFloat("pisca", 0);
        float brilho = c.getFloat("halo", 0), opaca = c.getFloat("forca", 1);
        float[] area = c.get("area").asFloatArray();
        float[] balanco = c.has("balanco") ? c.get("balanco").asFloatArray() : new float[2];
        int[] tamanho = c.get("tamanho").asIntArray();
        String[] nomes = c.get("cores").asStringArray();
        Color[] cores = new Color[nomes.length];
        for (int i = 0; i < nomes.length; i++) cores[i] = Color.valueOf(nomes[i]);
        return (lote, tempo) -> {
            for (int i = semente; i < semente + n; i++) {
                float a = pisca == 0 ? 1 : pulso((tempo / (pisca * (0.7f + 0.6f * acaso(i, 1))) + acaso(i, 2)) % 1);
                if (a <= 0) continue;
                float passo = tempo * (0.7f + 0.6f * acaso(i, 3));
                float x = area[0] + resto(area[2] * acaso(i, 4) + vx * passo, area[2]) + balanco[0]
                    * (0.8f * MathUtils.sin(tempo * (0.2f + 0.4f * acaso(i, 5)) + i) + 0.2f * MathUtils.sin(tempo * 1.3f + i * 2));
                float y = area[1] + resto(area[3] * acaso(i, 6) + vy * passo, area[3]) + balanco[1]
                    * (0.8f * MathUtils.sin(tempo * (0.3f + 0.3f * acaso(i, 7)) + i * 3) + 0.2f * MathUtils.sin(tempo * 1.7f + i));
                Color cor = cores[Cenario.sorteio(i, 8) % cores.length];
                int lado = tamanho[0] + Cenario.sorteio(i, 9) % (tamanho[1] - tamanho[0] + 1);
                if (brilho > 0) halo(lote, cor, 0.45f * a * opaca, x, y, brilho);
                lote.setColor(cor.r, cor.g, cor.b, a * opaca * forca);
                lote.draw(branco, Math.round(x), ALTURA - Math.round(y) - lado, lado, lado);
            }
            lote.setColor(Color.WHITE);
        };
    }

    /** Acende depressa, fica um pouco e apaga devagar. */
    private static float pulso(float fase) {
        return fase < 0.1f ? fase / 0.1f : fase < 0.25f ? 1 : Math.max(0, 1 - (fase - 0.25f) / 0.35f);
    }

    private void halo(SpriteBatch lote, Color cor, float luz, float x, float y, float raio) {
        lote.setColor(cor.r, cor.g, cor.b, luz * forca);
        lote.draw(textura("cenario/halo"), Math.round(x) - raio, ALTURA - Math.round(y) - raio, raio * 2, raio * 2);
        lote.setColor(Color.WHITE);
    }

    private Texture textura(String nome) {
        return imagens.computeIfAbsent(nome, n -> new Texture(n + ".png"));
    }

    private static float[][] tabela(JsonValue linhas) {
        float[][] tabela = new float[linhas.size][];
        for (int i = 0; i < tabela.length; i++) tabela[i] = linhas.get(i).asFloatArray();
        return tabela;
    }

    private static float resto(float valor, float modulo) {
        return valor - modulo * MathUtils.floor(valor / modulo);
    }

    private static float acaso(int i, int qual) {
        return Cenario.sorteio(i, qual * 31) % 1000 / 1000f;
    }
}
