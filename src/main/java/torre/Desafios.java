package torre;

import com.badlogic.gdx.utils.JsonReader;
import com.badlogic.gdx.utils.JsonValue;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;

/**
 * Os problemas dos chefes. Cada linguagem tem o seu arquivo, em desafios/. Para criar um, acrescente um item ao
 * arquivo e rode "node desafios/confere.mjs", que testa as respostas na linguagem de verdade.
 */
final class Desafios {
    /** Os níveis vão de 1 a NIVEIS, um para cada chefe. Se houver mais chefes que níveis, os últimos usam o mais difícil. */
    static final int NIVEIS = 21;

    private record Tipo(Linguagem linguagem, int nivel) { }

    private final Random sorte;
    private final List<Desafio> todos = new ArrayList<>();
    private final Map<Tipo, Deque<Desafio>> filas = new HashMap<>();

    Desafios(Random sorte) {
        this.sorte = sorte;
        for (Linguagem linguagem : Linguagem.values()) {
            for (JsonValue d : ler("/desafios/" + linguagem.arquivo + ".json")) {
                todos.add(new Desafio(linguagem, d.getInt("nivel"), d.getString("pergunta"),
                    List.of(d.get("codigo").asStringArray()), List.of(d.get("respostas").asStringArray()),
                    d.getString("dica"), d.getString("explicacao")));
            }
        }
    }

    private static JsonValue ler(String nome) {
        try (InputStream arquivo = Desafios.class.getResourceAsStream(nome)) {
            return new JsonReader().parse(arquivo);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    List<Desafio> todos() {
        return Collections.unmodifiableList(todos);
    }

    /**
     * Um problema ao acaso, fora os que já saíram no duelo. De um duelo para o outro, só repete depois de passar por
     * todos os daquela linguagem e daquele nível.
     */
    Desafio sortear(Linguagem linguagem, int nivel, Set<Desafio> vistos) {
        Deque<Desafio> fila = filas.computeIfAbsent(new Tipo(linguagem, nivel), t -> new ArrayDeque<>());
        if (vistos.containsAll(fila)) { // acabou, ou só sobraram os que já saíram
            List<Desafio> novos = new ArrayList<>(todos.stream()
                .filter(d -> d.linguagem() == linguagem && d.nivel() == nivel && !fila.contains(d)).toList());
            Collections.shuffle(novos, sorte);
            fila.addAll(novos);
        }
        Desafio sorteado = fila.stream().filter(d -> !vistos.contains(d)).findFirst().orElseGet(fila::peek);
        fila.remove(sorteado);
        return sorteado;
    }
}
