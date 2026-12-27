package torre;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.BiPredicate;

/**
 * Tudo o que pode acontecer num mundo. A partir do começo, tenta andar e pular com cada carga e direção em cada posição
 * em que dá para ficar parado, e leva um tranco em cada lugar que um inimigo alcança.
 */
final class Exploracao {
    /** Depois de um tranco, quantos passos leva até poder levar outro, com alguma folga para menos. */
    private static final int PROTEGIDO = 75;
    /** No gelo, parar depende de por quanto tempo se andou. */
    private static final int[] NO_CHAO = {1}, NO_GELO = {2, 6, 12, 20, 32, 50};
    private static final Entrada NADA = new Entrada(false, false, false);

    record Lugar(int x, int y) { }

    /** Por que o jogador foi parar em outro lugar: porque quis, por causa de um inimigo ou por causa de um chefe. */
    enum Motivo { QUIS, TRANCO, ARREMESSO }

    record Caminho(Lugar para, Motivo motivo, boolean quicou) { }

    /** Um tranco no ar. O que vem depois só depende disto, então os que são quase iguais são simulados uma vez só. */
    private record Tranco(int x, int y, int vy, int lado) { }

    /** Uma plataforma: de que coluna a que coluna ela vai e a altura do chão dela, em blocos. */
    record Plataforma(int de, int ate, int linha) { }

    /** Um pulo de uma plataforma para outra. A folga é quantas cargas seguidas, de um mesmo lugar, chegam lá. */
    record Pulo(Plataforma de, Plataforma para, int folga, boolean quica) { }

    final Torre torre;
    final Lugar inicio;
    final Map<Lugar, List<Caminho>> saidas = new HashMap<>(); // sem repetir
    final Map<Lugar, Torre.Covil> covis = new HashMap<>();
    final Set<Lugar> chegadas = new HashSet<>();
    final Set<String> telas = new HashSet<>(); // "tela/lado"
    final Set<Integer> pergaminhos = new HashSet<>();

    private final List<List<double[]>> zonas = new ArrayList<>(); // de cada tela, onde um inimigo pode estar
    private final Map<Lugar, Jogador> parados = new ConcurrentHashMap<>();
    private final Map<Lugar, Lugar[]> pulos = new HashMap<>(); // [(direção + 1) * CARGA_MAX + carga - 1]
    private final Map<Lugar, boolean[]> quiques = new HashMap<>();
    private final Map<Tranco, List<Caminho>> trancos = new ConcurrentHashMap<>();
    private final Map<Caminho, Caminho> caminhos = new ConcurrentHashMap<>(); // cada um guardado uma vez só: são milhões de usos

    private record Saidas(List<Caminho> caminhos, Lugar[] pulos, boolean[] quiques) { }

    Exploracao(Torre torre) {
        this(torre, new Jogador(torre));
    }

    /** Explora a partir de um jogador parado em qualquer lugar. */
    Exploracao(Torre torre, Jogador comeco) {
        this.torre = torre;
        for (int t = 0; t < torre.telas(); t++) zonas.add(new ArrayList<>());
        for (Torre.Ninho n : torre.ninhos()) zonas.get(n.tela()).add(new Inimigo(torre, n).perigo());
        // Na arena, a chefe final alcança o cavaleiro em qualquer lugar.
        if (torre.chefeFinal() >= 0) zonas.forEach(z -> z.add(new double[] {0, 0, Torre.LARGURA, torre.telas() * Torre.ALTURA_TELA}));
        inicio = lugar(comeco);
        parados.put(inicio, comeco);
        List<Lugar> novos = List.of(inicio);
        while (!novos.isEmpty()) {
            novos.forEach(this::anotar);
            List<Saidas> passos = novos.parallelStream().map(this::sair).toList();
            Set<Lugar> seguintes = new HashSet<>();
            for (int i = 0; i < novos.size(); i++) {
                saidas.put(novos.get(i), passos.get(i).caminhos);
                pulos.put(novos.get(i), passos.get(i).pulos);
                quiques.put(novos.get(i), passos.get(i).quiques);
                for (Caminho c : passos.get(i).caminhos) seguintes.add(c.para);
            }
            seguintes.removeAll(saidas.keySet());
            novos = List.copyOf(seguintes);
        }
        trancos.clear();
    }

    private static Lugar lugar(Jogador j) {
        return new Lugar((int) Math.round(j.x), (int) Math.round(j.y));
    }

    private void anotar(Lugar onde) {
        Jogador j = parados.get(onde);
        telas.add(j.tela() + "/" + j.lado());
        for (int i = 0; i < torre.pergaminhos().size(); i++) if (j.alcanca(torre.pergaminhos().get(i))) pergaminhos.add(i);
        for (Torre.Covil c : torre.covis()) if (j.noCovil(c)) covis.put(onde, c);
        if (j.chegou() || j.noPortal()) chegadas.add(onde);
    }

    /** Tudo o que pode acontecer com quem está parado aqui, até parar em outro lugar. */
    private Saidas sair(Lugar onde) {
        Jogador atual = parados.get(onde);
        Set<Caminho> caminhos = new HashSet<>();
        Lugar[] chega = new Lugar[3 * Jogador.CARGA_MAX];
        boolean[] quica = new boolean[chega.length];
        if (chegadas.contains(onde)) return new Saidas(List.of(), chega, quica);
        if (covis.containsKey(onde)) caminhos.add(chegar(atual, arremessado(atual, covis.get(onde)), Motivo.ARREMESSO));
        if (perigoso(atual)) for (int lado = -1; lado <= 1; lado += 2) caminhos.addAll(levarTranco(atual, lado));
        for (int dir = -1; dir <= 1; dir++) {
            Entrada solto = new Entrada(dir < 0, dir > 0, false), segurando = new Entrada(dir < 0, dir > 0, true);
            for (int n : dir == 0 ? new int[0] : torre.gelado(atual.x, atual.y, Jogador.LARGURA) ? NO_GELO : NO_CHAO) {
                Jogador j = new Jogador(atual);
                for (int i = 1; i < n && j.noChao; i++) j.passo(solto);
                caminhos.add(cair(caminhos, atual, j, solto));
            }
            for (int carga = 1; carga <= Jogador.CARGA_MAX; carga++) {
                Jogador j = new Jogador(atual);
                for (int i = 0; i < carga; i++) j.passo(segurando);
                Caminho c = cair(caminhos, atual, j, solto);
                caminhos.add(c);
                chega[(dir + 1) * Jogador.CARGA_MAX + carga - 1] = c.para;
                quica[(dir + 1) * Jogador.CARGA_MAX + carga - 1] = c.quicou;
            }
        }
        return new Saidas(List.copyOf(caminhos), chega, quica);
    }

    private Caminho chegar(Jogador de, Jogador j, Motivo motivo) {
        Lugar para = lugar(j);
        parados.putIfAbsent(para, j);
        return caminhos.computeIfAbsent(new Caminho(para, motivo, j.quiques > de.quiques), c -> c);
    }

    /** Vai até parar. No caminho, qualquer inimigo que possa estar ali dá um tranco. */
    private Caminho cair(Set<Caminho> caminhos, Jogador de, Jogador j, Entrada primeira) {
        j.passo(primeira);
        for (int n = 0; !j.parado(); n++) {
            if (n % 3 == 0 && perigoso(j)) for (int lado = -1; lado <= 1; lado += 2) caminhos.addAll(levarTranco(j, lado));
            j.passo(NADA);
        }
        return chegar(de, j, Motivo.QUIS);
    }

    /** Onde pode parar quem leva um tranco aqui, para este lado. Numa queda longa, outro inimigo pode vir depois. */
    private List<Caminho> levarTranco(Jogador j, int lado) {
        Tranco t = new Tranco((int) Math.round(j.x / 3), (int) Math.round(j.y / 3), j.noChao ? 1 : (int) Math.round(Math.min(j.vy, 0) / 50), lado);
        List<Caminho> feito = trancos.get(t);
        if (feito != null) return feito;
        Set<Caminho> caminhos = new HashSet<>();
        Jogador k = new Jogador(j);
        k.empurrar(lado);
        k.passo(NADA);
        for (int n = 0; !k.parado(); n++) {
            if (n >= PROTEGIDO && n % 8 == 0 && perigoso(k)) for (int l = -1; l <= 1; l += 2) caminhos.addAll(levarTranco(k, l));
            k.passo(NADA);
        }
        caminhos.add(chegar(j, k, Motivo.TRANCO));
        List<Caminho> todos = List.copyOf(caminhos);
        trancos.put(t, todos);
        return todos;
    }

    private boolean perigoso(Jogador j) {
        return perto(j, (int) (j.y / Torre.ALTURA_TELA)) || perto(j, (int) ((j.y + Jogador.ALTURA) / Torre.ALTURA_TELA));
    }

    private boolean perto(Jogador j, int tela) {
        if (tela >= zonas.size()) return false;
        for (double[] z : zonas.get(tela)) {
            if (j.x < z[2] && j.x + Jogador.LARGURA > z[0] && j.y < z[3] && j.y + Jogador.ALTURA > z[1]) return true;
        }
        return false;
    }

    static Jogador arremessado(Jogador origem, Torre.Covil covil) {
        Jogador j = new Jogador(origem);
        j.arremessar(covil);
        do j.passo(NADA); while (!j.parado());
        return j;
    }

    // ---- as perguntas

    /** Aonde dá para chegar a partir do começo, só por certos caminhos. */
    Set<Lugar> alcance(BiPredicate<Lugar, Caminho> vale) {
        Set<Lugar> visto = new HashSet<>(Set.of(inicio));
        ArrayDeque<Lugar> fila = new ArrayDeque<>(visto);
        while (!fila.isEmpty()) {
            Lugar de = fila.poll();
            for (Caminho c : saidas.get(de)) if (vale.test(de, c) && visto.add(c.para)) fila.add(c.para);
        }
        return visto;
    }

    /** De onde dá para chegar a algum destes lugares, sem contar com a ajuda de um tranco. */
    Set<Lugar> chegamA(Collection<Lugar> fim) {
        Map<Lugar, List<Lugar>> vemDe = new HashMap<>();
        saidas.forEach((de, caminhos) -> caminhos.stream().filter(c -> c.motivo == Motivo.QUIS)
            .forEach(c -> vemDe.computeIfAbsent(c.para, l -> new ArrayList<>()).add(de)));
        Set<Lugar> chegam = new HashSet<>(fim);
        ArrayDeque<Lugar> fila = new ArrayDeque<>(chegam);
        while (!fila.isEmpty()) for (Lugar origem : vemDe.getOrDefault(fila.poll(), List.of())) if (chegam.add(origem)) fila.add(origem);
        return chegam;
    }

    Plataforma plataforma(Lugar l) {
        int linha = l.y / Torre.BLOCO, c = Math.floorDiv(l.x + Jogador.LARGURA / 2, Torre.BLOCO);
        for (int perto : new int[] {c, c - 1, c + 1}) if (pisa(perto, linha)) c = perto;
        int de = c, ate = c;
        while (pisa(de - 1, linha)) de--;
        while (pisa(ate + 1, linha)) ate++;
        return new Plataforma(de, ate, linha);
    }

    private boolean pisa(int coluna, int linha) {
        return torre.solido(coluna, linha - 1) && !torre.solido(coluna, linha);
    }

    /**
     * Os pulos do caminho mais fácil até um destes lugares, em ordem. É o que se escolhe jogando: vale mais a pena dar
     * alguns pulos fáceis que um difícil.
     */
    List<Pulo> caminhoMaisFacil(Collection<Lugar> fim) {
        Set<Plataforma> alvo = new HashSet<>();
        for (Lugar l : fim) alvo.add(plataforma(l));
        return maisFacil(grafo(), plataforma(inicio), alvo);
    }

    /** O pulo mais folgado de cada plataforma para cada outra a que ela leva. */
    Map<Plataforma, Map<Plataforma, Pulo>> grafo() {
        Map<Plataforma, Map<Plataforma, Pulo>> grafo = new HashMap<>();
        pulos.forEach((de, chega) -> {
            Plataforma a = plataforma(de);
            for (int d = 0; d < 3; d++) {
                Plataforma antes = null;
                int seguidos = 0;
                for (int c = 0; c < Jogador.CARGA_MAX; c++) {
                    int i = d * Jogador.CARGA_MAX + c;
                    Plataforma b = chega[i] == null ? null : plataforma(chega[i]);
                    seguidos = b != null && b.equals(antes) ? seguidos + 1 : 1;
                    antes = b;
                    if (b == null || b.equals(a)) continue;
                    Pulo p = new Pulo(a, b, seguidos, quiques.get(de)[i]);
                    grafo.computeIfAbsent(a, x -> new HashMap<>()).merge(b, p, (x, y) -> y.folga > x.folga ? y : x);
                }
            }
        });
        // Quem anda para fora de uma plataforma cai em outra sem precisar de pontaria.
        saidas.forEach((de, caminhos) -> {
            for (Caminho c : caminhos) {
                if (c.motivo != Motivo.QUIS || c.para.y >= de.y || pulou(de, c.para)) continue;
                Plataforma a = plataforma(de), b = plataforma(c.para);
                grafo.computeIfAbsent(a, x -> new HashMap<>()).put(b, new Pulo(a, b, Jogador.CARGA_MAX, false));
            }
        });
        return grafo;
    }

    /** Quanto custa um pulo: com menos de 8 forças que acertam, cada uma a menos vale por oito pulos. */
    private static double custo(Pulo p) {
        return Math.pow(8, Math.max(0, 8 - p.folga));
    }

    private boolean pulou(Lugar de, Lugar para) {
        for (Lugar l : pulos.get(de)) if (para.equals(l)) return true;
        return false;
    }

    private static List<Pulo> maisFacil(Map<Plataforma, Map<Plataforma, Pulo>> grafo, Plataforma de, Set<Plataforma> alvo) {
        record Passo(Plataforma em, double custo) { }
        Map<Plataforma, Pulo> veio = new HashMap<>();
        Map<Plataforma, Double> melhor = new HashMap<>(Map.of(de, 0.0));
        PriorityQueue<Passo> fila = new PriorityQueue<>(Comparator.comparingDouble(Passo::custo));
        fila.add(new Passo(de, 0));
        while (!fila.isEmpty()) {
            Passo a = fila.poll();
            if (a.custo > melhor.get(a.em)) continue;
            if (alvo.contains(a.em)) {
                ArrayDeque<Pulo> caminho = new ArrayDeque<>();
                for (Plataforma p = a.em; !p.equals(de); p = veio.get(p).de) caminho.addFirst(veio.get(p));
                return List.copyOf(caminho);
            }
            for (Pulo p : grafo.getOrDefault(a.em, Map.of()).values()) {
                double total = a.custo + custo(p);
                if (total >= melhor.getOrDefault(p.para, Double.MAX_VALUE)) continue;
                melhor.put(p.para, total);
                veio.put(p.para, p);
                fila.add(new Passo(p.para, total));
            }
        }
        throw new IllegalStateException("não há caminho");
    }
}
