package torre;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Separa uma linha de código em pedaços, para o jogo pintar cada tipo de uma cor. */
final class Sintaxe {
    enum Tipo { NORMAL, PALAVRA, TEXTO, NUMERO, COMENTARIO, LACUNA }

    record Trecho(String texto, Tipo tipo) { }

    private static final Pattern PEDACO = Pattern.compile(
        "(?<texto>\"[^\"]*\"?|'[^']*'?|`[^`]*`?)|(?<palavra>[A-Za-z_]\\w*)|(?<numero>\\d[\\w.]*)|\\s+|.");

    private Sintaxe() { }

    static List<Trecho> separar(Linguagem linguagem, String linha) {
        List<Trecho> trechos = new ArrayList<>();
        int lacuna = linha.indexOf(Desafio.LACUNA);
        if (lacuna >= 0) {
            trechos.addAll(separar(linguagem, linha.substring(0, lacuna)));
            trechos.add(new Trecho(Desafio.LACUNA, Tipo.LACUNA));
            trechos.addAll(separar(linguagem, linha.substring(lacuna + Desafio.LACUNA.length())));
            return trechos;
        }
        Matcher m = PEDACO.matcher(linha);
        while (m.find()) {
            if (linha.startsWith(linguagem.comentario, m.start())) {
                trechos.add(new Trecho(linha.substring(m.start()), Tipo.COMENTARIO));
                break;
            }
            Tipo tipo = m.group("texto") != null ? Tipo.TEXTO
                : m.group("numero") != null ? Tipo.NUMERO
                : m.group("palavra") != null && linguagem.palavras.contains(m.group()) ? Tipo.PALAVRA : Tipo.NORMAL;
            trechos.add(new Trecho(m.group(), tipo));
        }
        return trechos;
    }
}
