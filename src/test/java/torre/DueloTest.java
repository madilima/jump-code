package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;
import torre.Duelo.Etapa;

class DueloTest {
    private final List<Torre> mundos = Torre.carregar();
    private final Torre torre = mundos.get(0);
    private final Progresso progresso = new Progresso(mundos);

    /** Um duelo já na escolha da arma. */
    private Duelo duelo(int qual) {
        return duelo(qual, new Desafios(new Random(7)));
    }

    private Duelo duelo(int qual, Desafios desafios) {
        Duelo d = new Duelo(qual, desafios, progresso);
        d.confirmar();
        assertEquals(Etapa.CHEGADA, d.etapa, "não dá para pular a chegada");
        d.passar(Duelo.CHEGADA);
        assertEquals(Etapa.FALA, d.etapa);
        d.confirmar();
        assertEquals(Etapa.ARMA, d.etapa);
        return d;
    }

    private static void responder(Duelo d, String texto) {
        for (char c : texto.toCharArray()) d.digitar(c);
        d.confirmar();
    }

    private void acharUmPergaminho() {
        Jogador j = new Jogador(torre);
        Torre.Pergaminho p = torre.pergaminhos().get(0);
        j.x = p.x();
        j.y = p.y();
        assertTrue(progresso.recolher(j));
        assertFalse(progresso.recolher(j), "cada pergaminho só vale uma vez");
    }

    /** Acerta o problema aberto e segue adiante. */
    private static void acertar(Duelo d) {
        int faltavam = d.golpes;
        assertEquals(Etapa.PERGUNTA, d.etapa);
        responder(d, d.desafio.respostas().get(0));
        assertEquals(Etapa.ACERTO, d.etapa);
        assertEquals(faltavam - 1, d.golpes);
        assertFalse(d.acabou());
        d.confirmar();
    }

    @Test
    void doisAcertosVencemOChefeEPodemSerComAMesmaArma() {
        Duelo d = duelo(1);
        d.digitar('3');
        Desafio primeiro = d.desafio;
        assertEquals(Linguagem.PYTHON, primeiro.linguagem());
        assertEquals(2, primeiro.nivel(), "o segundo chefe pergunta coisas do nível 2");
        acertar(d);
        assertEquals(Etapa.PERGUNTA, d.etapa, "a luta segue com a mesma arma, sem passar pela escolha");
        assertEquals(Linguagem.PYTHON, d.desafio.linguagem());
        assertNotEquals(primeiro, d.desafio);
        assertEquals("", d.resposta);
        acertar(d);
        assertEquals(Etapa.DESPEDIDA, d.etapa);
        d.passar(Duelo.DESPEDIDA);
        assertEquals(Etapa.VENCIDO, d.etapa);
        assertTrue(d.acabou());
    }

    @Test
    void entreUmAcertoEOutroDaParaTrocarDeArma() {
        Duelo d = duelo(0);
        d.digitar('1');
        acertar(d);
        d.voltar();
        assertEquals(Etapa.ARMA, d.etapa);
        for (Linguagem l : Linguagem.values()) assertTrue(d.serve(l), "num chefe comum todas as armas continuam valendo");
        d.digitar('4');
        assertEquals(Linguagem.R, d.desafio.linguagem());
        acertar(d);
        assertEquals(Etapa.DESPEDIDA, d.etapa);
    }

    /** Vence o chefe trocando de arma só quando a que está na mão não serve mais. Devolve quantas armas precisou. */
    private int vencerComOMinimoDeArmas(Chefe chefe) {
        Duelo d = duelo(chefe.ordinal());
        Map<Linguagem, Integer> acertos = new EnumMap<>(Linguagem.class);
        while (d.golpes > 0) {
            if (d.etapa == Etapa.ARMA) {
                for (Linguagem l : Linguagem.values()) {
                    assertEquals(acertos.getOrDefault(l, 0) < chefe.porArma, d.serve(l), chefe + " e " + l);
                    if (d.serve(l)) continue;
                    d.digitar((char) ('1' + l.ordinal()));
                    assertEquals(Etapa.ARMA, d.etapa, l + " já acertou tudo o que podia");
                }
                assertTrue(d.serve(d.arma), "a arma marcada precisa servir");
                for (int i = 0; i < 9; i++) {
                    d.mover(i % 2 == 0 ? 1 : -1);
                    assertTrue(d.serve(d.arma), "as setas pulam as armas gastas");
                }
                d.confirmar();
            }
            assertEquals(chefe.ordinal() + 1, d.desafio.nivel());
            acertos.merge(d.arma, 1, Integer::sum);
            acertar(d);
        }
        assertEquals(Etapa.DESPEDIDA, d.etapa);
        assertEquals(Duelo.VIDAS, d.vidas);
        return acertos.size();
    }

    @Test
    void quemGuardaUmPortalPedeMaisDeUmaArma() {
        for (Chefe c : List.of(Chefe.HIDRA, Chefe.COLOSSO, Chefe.LEAO, Chefe.CERBERO)) {
            assertEquals(4, c.golpes, c.nome);
            assertEquals(2, vencerComOMinimoDeArmas(c), c.nome);
        }
        assertEquals(4, vencerComOMinimoDeArmas(Chefe.KERNEL), "o Kernel Panic pede um acerto com cada arma");
    }

    @Test
    void nenhumProblemaSeRepeteNumDueloComUmaArmaSo() {
        for (Linguagem l : Linguagem.values()) {
            for (int qual = 0; qual < Chefe.values().length - 1; qual++) {
                Duelo d = duelo(qual);
                Set<Desafio> vistos = new HashSet<>();
                // O pior caso: errar enquanto dá e só depois acertar.
                d.digitar((char) ('1' + l.ordinal()));
                for (int erro = 1; erro < Duelo.VIDAS; erro++) {
                    assertTrue(vistos.add(d.desafio), "repetido: " + d.desafio);
                    responder(d, "banana");
                    d.confirmar();
                }
                for (int i = 0; i < d.chefe.porArma; i++) {
                    assertTrue(vistos.add(d.desafio), "repetido: " + d.desafio);
                    acertar(d);
                }
            }
        }
    }

    /** De tanto perder, os problemas de um nível acabam no meio de um duelo e voltam a valer. O que já saiu nele, não. */
    @Test
    void nenhumProblemaSeRepeteNumDueloNemDepoisDeMuitasDerrotas() {
        Random sorte = new Random(5);
        for (int qual : new int[] {0, 3}) {
            Desafios desafios = new Desafios(new Random(7));
            for (int vez = 0; vez < 200; vez++) {
                Duelo d = duelo(qual, desafios);
                Set<Desafio> vistos = new HashSet<>();
                while (d.golpes > 0 && !d.acabou()) {
                    if (d.etapa == Etapa.ARMA) d.confirmar();
                    assertTrue(vistos.add(d.desafio), "repetido no duelo " + vez + ": " + d.desafio);
                    if (sorte.nextBoolean()) {
                        acertar(d);
                    } else {
                        responder(d, "banana");
                        d.confirmar();
                    }
                }
            }
        }
    }

    @Test
    void oPortalSoAbreComTodosOsChefesDoMundoVencidos() {
        for (Torre.Covil c : torre.covis()) {
            assertFalse(progresso.portalAberto(torre));
            progresso.vencer(c.chefe());
        }
        assertTrue(progresso.portalAberto(torre));
        assertFalse(progresso.portalAberto(mundos.get(1)), "o último mundo termina na bandeira");
    }

    @Test
    void osChefesSaoNumeradosDeUmMundoParaOOutro() {
        int i = 0;
        for (Torre t : mundos) {
            for (Torre.Covil c : t.covis()) assertEquals(i++, c.chefe());
            if (t.chefeFinal() >= 0) assertEquals(i++, t.chefeFinal(), "o chefe final não tem covil: ocupa a arena inteira");
        }
        assertEquals(Chefe.values().length, i, "um lugar para cada chefe");
        assertEquals(Desafios.NIVEIS, i, "um nível de problemas para cada chefe");
    }

    @Test
    void comecarPorUmaFaseDaPorVencidoOQueVemAntes() {
        Torre segundo = mundos.get(1);
        progresso.adiantar(segundo, 4);
        for (Torre.Covil c : torre.covis()) assertTrue(progresso.venceu(c.chefe()));
        for (Torre.Covil c : segundo.covis()) assertEquals(c.tela() < 4, progresso.venceu(c.chefe()));
        assertTrue(progresso.visitou(1, torre.telas() - 1, 0));
        assertTrue(progresso.visitou(2, 3, 0));
        assertFalse(progresso.visitou(2, 4, 0));
    }

    @Test
    void cadaMundoTemAFaixaDeProblemasDele() {
        List<String> faixas = List.of("básico", "intermediário", "intermediário", "avançado", "mestre", "mestre");
        Desafios desafios = new Desafios(new Random(7));
        for (Torre t : mundos) {
            for (int chefe = 0; chefe < Chefe.values().length; chefe++) {
                int qual = chefe;
                boolean daqui = t.chefeFinal() == qual || t.covis().stream().anyMatch(c -> c.chefe() == qual);
                if (daqui) assertEquals(faixas.get(t.mundo() - 1), desafios.sortear(Linguagem.SQL, qual + 1, Set.of()).faixa(), Chefe.da(qual).nome);
            }
        }
    }

    @Test
    void semVidasOChefeVence() {
        Duelo d = duelo(0);
        d.confirmar();
        for (int vida = Duelo.VIDAS; vida > 0; vida--) {
            assertEquals(vida, d.vidas);
            Desafio antes = d.desafio;
            responder(d, "banana");
            assertEquals(Etapa.ERRO, d.etapa);
            d.confirmar();
            if (vida > 1) assertNotEquals(antes, d.desafio, "depois de um erro vem outro problema");
        }
        assertEquals(Etapa.PERDIDO, d.etapa);
        assertTrue(d.acabou());
    }

    @Test
    void errarSoAsMaiusculasOuNaoResponderNaoCustaVida() {
        Duelo d = duelo(0);
        d.desafio = null;
        d.digitar('4');
        while (!d.desafio.respostas().get(0).equals("mean")) d.desafio = new Desafios(new Random()).sortear(Linguagem.R, 1, Set.of());
        d.confirmar();
        responder(d, "MEAN");
        assertTrue(d.quase);
        assertEquals(Etapa.PERGUNTA, d.etapa);
        assertEquals(Duelo.VIDAS, d.vidas);
        for (int i = 0; i < 9; i++) d.digitar('\b');
        assertEquals("", d.resposta);
        assertFalse(d.quase);
        responder(d, "mean");
        assertEquals(Etapa.ACERTO, d.etapa);
    }

    @Test
    void trocarDeArmaNaoTrocaOProblema() {
        Duelo d = duelo(0);
        d.digitar('2');
        Desafio sql = d.desafio;
        d.voltar();
        assertEquals(Etapa.ARMA, d.etapa);
        d.mover(1);
        d.confirmar();
        assertEquals(Linguagem.PYTHON, d.desafio.linguagem());
        d.voltar();
        d.digitar('2');
        assertEquals(sql, d.desafio);
        assertEquals("", d.resposta);
    }

    @Test
    void oNumeroQueEscolheAArmaNaoEntraNaResposta() {
        Duelo d = duelo(0);
        d.digitar('1');
        assertEquals("", d.resposta);
        d.digitar('1');
        d.digitar('\n');
        d.digitar('\t');
        assertEquals("1", d.resposta);
        for (int i = 0; i < 99; i++) d.digitar('x');
        assertEquals(Duelo.RESPOSTA_MAX, d.resposta.length());
    }

    @Test
    void cadaPergaminhoValeUmaDica() {
        Duelo d = duelo(0);
        d.digitar('1');
        d.pedirDica();
        assertFalse(d.comDica, "sem pergaminho não há dica");
        acharUmPergaminho();
        d.pedirDica();
        d.pedirDica();
        assertTrue(d.comDica);
        assertEquals(0, progresso.dicas());
        assertEquals(1, progresso.achados());
        d.voltar();
        d.digitar('2');
        assertFalse(d.comDica, "a dica vale para um problema só");
        d.voltar();
        d.digitar('1');
        assertTrue(d.comDica, "a dica já paga continua à mostra");
        responder(d, "banana");
        d.confirmar();
        assertFalse(d.comDica, "o problema seguinte começa sem dica");
    }

    @Test
    void oChefeSoApareceParaQuemPousaNoCovilEAindaNaoVenceu() {
        Jogador j = new Jogador(torre);
        assertEquals(-1, progresso.chefeNoCaminho(j));
        j.x = torre.covis().get(1).x0() + 5;
        j.y = torre.covis().get(1).y();
        assertEquals(1, progresso.chefeNoCaminho(j));
        j.noChao = false;
        assertEquals(-1, progresso.chefeNoCaminho(j));
        j.noChao = true;
        progresso.vencer(1);
        assertEquals(-1, progresso.chefeNoCaminho(j));
    }
}
