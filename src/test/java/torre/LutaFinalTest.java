package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayDeque;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;
import torre.Duelo.Etapa;
import torre.Mariposa.Acao;

/** A luta com a chefe final: as lâmpadas, os ataques e o que acontece com quem vence ou perde. */
class LutaFinalTest {
    private static final List<Torre> MUNDOS = Torre.carregar();
    private static final Torre ARENA = MUNDOS.get(MUNDOS.size() - 1);
    private static final int LAMPADAS = ARENA.lampadas().size();
    private static final Entrada NADA = new Entrada(false, false, false);

    private final Progresso progresso = new Progresso(MUNDOS);
    private final Combate combate = new Combate(progresso);
    private final Jogador jogador = new Jogador(ARENA);
    private final Mariposa mariposa;
    private Duelo duelo;

    LutaFinalTest() {
        progresso.adiantar(ARENA, 0);
        combate.entrar(ARENA);
        combate.venceuChefe(0);
        mariposa = combate.mariposa();
        duelo = new Duelo(ARENA.chefeFinal(), new Desafios(new Random(3)), progresso, mariposa);
    }

    private void passar(int passos) {
        for (int i = 0; i < passos; i++) passo(NADA);
    }

    private void passo(Entrada entrada) {
        jogador.passo(combate.segurar(entrada, jogador));
        combate.passo(jogador);
        if (duelo.solto()) duelo.acompanhar(jogador);
    }

    /** Põe o cavaleiro de pé do lado esquerdo de uma lâmpada, virado para ela. */
    private void irParaLampada(int qual) {
        Torre.Ponto l = ARENA.lampadas().get(qual);
        jogador.x = l.x() - 24;
        jogador.y = l.y();
        jogador.vx = jogador.vy = 0;
        jogador.noChao = true;
        jogador.olhando = 1;
        assertFalse(ARENA.colide(jogador.x, jogador.y, Jogador.LARGURA, Jogador.ALTURA), "não cabe ninguém ao lado da lâmpada " + qual);
    }

    private void comecar() {
        duelo.passar(Duelo.CHEGADA);
        duelo.confirmar();
        assertEquals(Etapa.LUTA, duelo.etapa, "depois da fala vem a luta, e não o problema");
    }

    private void golpear() {
        combate.golpear(jogador);
        passar(Combate.GOLPE);
    }

    /** Leva a mariposa até a luz e abre um problema. */
    private void acender(int qual) {
        irParaLampada(qual);
        golpear();
        assertTrue(mariposa.acesa(qual), "o golpe devia acender a lâmpada " + qual);
        for (int i = 0; i < 600 && duelo.solto(); i++) passo(NADA);
        assertEquals(Etapa.ARMA, duelo.etapa, "com ela na luz, é hora do problema");
        duelo.confirmar();
    }

    private void responder(String resposta) {
        for (char c : resposta.toCharArray()) duelo.digitar(c);
        duelo.confirmar();
    }

    // ---- a arena

    @Test
    void aArenaFicaNoFimDaTorre() {
        assertEquals(Chefe.MARIPOSA.ordinal(), ARENA.chefeFinal());
        assertEquals(Chefe.MARIPOSA.golpes, LAMPADAS, "uma lâmpada para cada golpe que a derruba");
        assertTrue(ARENA.covis().isEmpty());
        for (Torre t : MUNDOS) if (t != ARENA) assertTrue(t.lampadas().isEmpty(), "só a arena tem lâmpadas");
    }

    /** Mesmo com o vento dela soprando o tempo todo para um lado só, e levando um tranco em qualquer lugar. */
    @Test
    void daParaChegarACadaLampadaDeQualquerLugar() {
        for (int sopro = -1; sopro <= 1; sopro++) {
            Jogador comeco = new Jogador(ARENA);
            comeco.sopro = sopro;
            Exploracao e = new Exploracao(ARENA, comeco);
            for (Torre.Ponto l : ARENA.lampadas()) {
                List<Exploracao.Lugar> juntos = e.saidas.keySet().stream()
                    .filter(p -> p.y() == (int) l.y() && Math.abs(p.x() + Jogador.LARGURA / 2.0 - l.x() - Torre.BLOCO / 2.0) < 30).toList();
                Set<Exploracao.Lugar> presos = new HashSet<>(e.saidas.keySet());
                presos.removeAll(e.chegamA(juntos));
                presos.removeAll(e.chegadas); // de lá ninguém sai: com ela vencida, é o fim do jogo
                assertTrue(presos.isEmpty(), "sem caminho para a lâmpada " + l + " com vento " + sopro + ": " + presos);
            }
        }
    }

    @Test
    void asLampadasSoAcendemDeBaixoParaCima() {
        comecar();
        for (int l = LAMPADAS - 1; l > 0; l--) {
            irParaLampada(l);
            golpear();
            assertFalse(mariposa.atraida(), "a lâmpada " + l + " acendeu antes da hora");
        }
        irParaLampada(0);
        golpear();
        assertTrue(mariposa.atraida());
        assertTrue(mariposa.acesa(0));
        assertFalse(mariposa.acesa(1));
    }

    // ---- os problemas

    @Test
    void cincoAcertosComTodasAsArmasVencemEAbremABandeira() {
        assertFalse(progresso.temBandeira(ARENA), "a bandeira só vale depois da luta");
        comecar();
        Set<Linguagem> usadas = EnumSet.noneOf(Linguagem.class);
        for (int l = 0; l < LAMPADAS; l++) {
            assertEquals(l, mariposa.acesas());
            acender(l);
            assertEquals(Desafios.NIVEIS, duelo.desafio.nivel());
            if (l < Linguagem.values().length) assertTrue(usadas.add(duelo.arma), "cada linguagem acerta uma vez antes de repetir");
            responder(duelo.desafio.respostas().get(0));
            assertEquals(Etapa.ACERTO, duelo.etapa);
            duelo.confirmar();
            if (l == LAMPADAS - 1) break;
            assertEquals(Etapa.FALA, duelo.etapa, "ela tem algo a dizer depois de cada golpe");
            duelo.confirmar();
            assertEquals(Etapa.LUTA, duelo.etapa);
        }
        assertEquals(Etapa.DESPEDIDA, duelo.etapa);
        duelo.passar(duelo.despedida());
        assertEquals(Etapa.VENCIDO, duelo.etapa);
        progresso.vencer(duelo.qual);
        combate.venceuChefe(duelo.qual);
        assertNull(combate.mariposa());
        assertTrue(progresso.temBandeira(ARENA));
    }

    @Test
    void semVidasTodasAsLuzesSeApagamEALutaRecomeca() {
        comecar();
        acender(0);
        responder(duelo.desafio.respostas().get(0));
        duelo.confirmar();
        duelo.confirmar();
        assertEquals(1, mariposa.acesas());
        acender(1);
        for (int vida = Duelo.VIDAS; vida > 0; vida--) {
            responder("banana");
            assertEquals(vida - 1, duelo.vidas);
            duelo.confirmar();
        }
        assertEquals(Etapa.PERDIDO, duelo.etapa);
        jogador.varrer(-1);
        duelo = duelo.deNovo();
        assertEquals(Etapa.LUTA, duelo.etapa);
        assertEquals(Duelo.VIDAS, duelo.vidas);
        assertEquals(LAMPADAS, duelo.golpes);
        assertEquals(0, mariposa.acesas());
        assertFalse(mariposa.atraida());
        double altura = jogador.y;
        for (int i = 0; i < 900 && !jogador.parado(); i++) jogador.passo(NADA);
        assertTrue(jogador.y < altura, "ele devia ter caído do lugar em que estava");
    }

    // ---- os ataques

    /** Deixa a luta andar até ela fazer isto. */
    private void esperar(Acao acao, int lampada) {
        comecar();
        mariposa.lutar(lampada);
        for (int i = 0; i < 3000 && mariposa.acao != acao; i++) mariposa.passo(jogador);
        assertEquals(acao, mariposa.acao);
    }

    @Test
    void aEspadaMandaOPoDeVoltaEEleADeixaTonta() {
        jogador.x = 430; // longe das plataformas, que param o pó
        esperar(Acao.MIRA, 0);
        int energia = combate.energia();
        combate.usarPoder(jogador); // para sobrar lugar para a que volta com o pó
        assertTrue(combate.energia() < energia);
        for (int i = 0; i < 600 && mariposa.acao != Acao.TONTA; i++) {
            for (Combate.Disparo d : combate.disparos()) {
                if (d.rebatido || Math.hypot(d.x - jogador.x - 9, d.y - jogador.y - 15) > 40) continue;
                jogador.olhando = d.x < jogador.x + 9 ? -1 : 1;
                combate.golpear(jogador);
            }
            passo(NADA);
        }
        assertEquals(Acao.TONTA, mariposa.acao, "o pó rebatido devia achar a mariposa");
        assertEquals(energia, combate.energia(), "e devolver um ponto de energia");
        assertFalse(mariposa.atordoar(), "ela não fica tonta duas vezes seguidas");
    }

    @Test
    void aInvestidaDaTempoDeSairEEmpurraQuemFica() {
        esperar(Acao.ESPREITA, 2);
        int aviso = 0;
        for (int i = 0; i < 400 && !combate.protegido(); i++) {
            passo(NADA);
            if (mariposa.travou()) aviso++;
        }
        assertTrue(aviso >= 40, "o aviso é curto demais: " + aviso + " passos");
        assertTrue(combate.protegido(), "quem fica parado na frente dela leva um tranco");
        assertFalse(jogador.noChao);
    }

    @Test
    void oEscudoAguentaAInvestida() {
        esperar(Acao.INVESTE, 2);
        combate.venceuChefe(Poder.ESCUDO.ordinal());
        combate.usarPoder(jogador);
        assertTrue(combate.escudo() > 0);
        for (int i = 0; i < 200 && mariposa.acao == Acao.INVESTE; i++) passo(NADA);
        assertEquals(Acao.TONTA, mariposa.acao, "ela bate no escudo e fica tonta");
        assertFalse(combate.protegido());
        assertTrue(jogador.noChao);
    }

    @Test
    void oVentoSoLevaQuemEstaNoAr() {
        esperar(Acao.VENTA, 1);
        passar(Mariposa.JUNTAR_VENTO + 2);
        assertNotEquals(0, jogador.sopro);
        double x = jogador.x;
        passar(10);
        assertEquals(x, jogador.x, "no chão o vento não move ninguém");
        jogador.vy = 300;
        jogador.noChao = false;
        passar(15);
        assertEquals(jogador.sopro, Math.signum(jogador.x - x), "no ar, ele é levado para o lado do vento");
    }

    // ---- a luta inteira

    /**
     * Alguém que só sabe subir pelo caminho mais curto e bater nas lâmpadas, sem se defender de nada, vence a luta. E
     * cada pessoa que joga assim pega a mariposa num momento diferente.
     */
    @Test
    void daParaVencerALutaInteiraJogando() {
        for (int semente = 0; semente < 6; semente++) {
            LutaFinalTest luta = new LutaFinalTest();
            luta.jogar(new Random(semente), semente % 2 == 1);
        }
    }

    private void jogar(Random sorte, boolean perdeUmaVez) {
        comecar();
        int derrotas = 0, espera = 0;
        for (int i = 0; i < 60 * 600 && duelo.etapa != Etapa.DESPEDIDA; i++) {
            if (duelo.solto()) {
                if (!jogador.parado() || mariposa.atraida() || combate.golpe() >= 0 || espera-- > 0) {
                    passo(NADA);
                    continue;
                }
                espera = sorte.nextInt(50);
                List<Entrada> plano = PLANOS.computeIfAbsent(new Onde(jogador, mariposa.acesas()), o -> planejar(jogador, o.lampada));
                if (plano.isEmpty()) combate.golpear(jogador);
                for (Entrada e : plano) if (duelo.solto()) passo(e);
            } else if (duelo.etapa == Etapa.PERGUNTA) {
                boolean errar = perdeUmaVez && derrotas == 0;
                responder(errar ? "banana" : duelo.desafio.respostas().get(0));
            } else if (duelo.etapa == Etapa.PERDIDO) {
                derrotas++;
                jogador.varrer(1);
                duelo = duelo.deNovo();
            } else {
                duelo.confirmar();
            }
        }
        assertEquals(Etapa.DESPEDIDA, duelo.etapa, "não venceu em dez minutos: " + mariposa.acesas() + " lâmpadas acesas");
        assertEquals(perdeUmaVez ? 1 : 0, derrotas);
    }

    private record Onde(int x, int y, int olhando, int lampada) {
        Onde(Jogador j, int lampada) {
            this((int) Math.round(j.x), (int) Math.round(j.y), j.olhando, lampada);
        }
    }

    private static final Map<Onde, List<Entrada>> PLANOS = new HashMap<>();

    /** O que apertar, passo a passo, para dar o próximo pulo até a lâmpada. Vazio se um golpe daqui já a alcança. */
    private static List<Entrada> planejar(Jogador de, int lampada) {
        record No(Jogador j, List<Entrada> primeiro) { }
        ArrayDeque<No> fila = new ArrayDeque<>(List.of(new No(new Jogador(de), List.of())));
        Set<Onde> visto = new HashSet<>(Set.of(new Onde(de, lampada)));
        while (!fila.isEmpty()) {
            No n = fila.poll();
            if (alcanca(n.j, lampada)) return n.primeiro;
            for (int dir = -1; dir <= 1; dir += 2) {
                for (int carga = 0; carga <= Jogador.CARGA_MAX; carga += 3) {
                    List<Entrada> apertar = new java.util.ArrayList<>();
                    for (int i = 0; i < carga; i++) apertar.add(new Entrada(dir < 0, dir > 0, true));
                    for (int i = 0; i < (carga == 0 ? 4 : 1); i++) apertar.add(new Entrada(dir < 0, dir > 0, false));
                    Jogador j = new Jogador(n.j);
                    j.sopro = 0;
                    apertar.forEach(j::passo);
                    for (int i = 0; i < 900 && !j.parado(); i++) j.passo(NADA);
                    if (visto.add(new Onde(j, lampada))) fila.add(new No(j, n.primeiro.isEmpty() ? apertar : n.primeiro));
                }
            }
        }
        throw new AssertionError("sem caminho de " + de.x + ", " + de.y + " para a lâmpada " + lampada);
    }

    private static boolean alcanca(Jogador j, int lampada) {
        Torre.Ponto l = ARENA.lampadas().get(lampada);
        double falta = l.x() + Torre.BLOCO / 2.0 - j.x - Jogador.LARGURA / 2.0;
        return j.noChao && j.y == l.y() && Math.abs(falta) < 34 && falta * j.olhando > 0;
    }
}
