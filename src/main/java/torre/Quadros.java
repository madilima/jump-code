package torre;

import com.badlogic.gdx.utils.JsonReader;
import com.badlogic.gdx.utils.JsonValue;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;

/**
 * As medidas de uma folha de quadros que arte/inimigos.mjs ou arte/efeitos.mjs gravou. "meio" e "base" dizem onde fica
 * a origem do desenho, em pixels a partir da esquerda e de baixo do quadro.
 */
record Quadros(int quantos, float porSegundo, int largura, int altura, int meio, int base) {
    Quadros(JsonValue v) {
        this(v.getInt("quadros"), v.getFloat("porSegundo"), v.getInt("largura"), v.getInt("altura"), v.getInt("meio"), v.getInt("base"));
    }

    /** O JSON que o script deixa junto das imagens. */
    static JsonValue ler(String arquivo) {
        try (InputStream dados = Quadros.class.getResourceAsStream(arquivo)) {
            return new JsonReader().parse(dados);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    float segundos() {
        return quantos / porSegundo;
    }

    /** O quadro que aparece neste instante de uma animação que se repete. */
    int em(double segundos) {
        return Math.floorMod((int) Math.floor(segundos * porSegundo), quantos);
    }
}
