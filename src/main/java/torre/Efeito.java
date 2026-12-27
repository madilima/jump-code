package torre;

import com.badlogic.gdx.utils.JsonValue;
import java.util.Locale;

/** O que a luta põe na tela além das criaturas. As imagens saem de arte/efeitos.mjs, uma com o nome de cada efeito. */
enum Efeito {
    CORTE, FAISCA, FUMACA, FOGO, EXPLOSAO, GELO, BLOCO, ESTILHACO, RAIO, ESCUDO, ORBE;

    private static final class Medidas {
        static final JsonValue TODAS = Quadros.ler("/efeitos/efeitos.json");
    }

    final String imagem = name().toLowerCase(Locale.ROOT);
    final Quadros quadros = new Quadros(Medidas.TODAS.get(imagem));
}
