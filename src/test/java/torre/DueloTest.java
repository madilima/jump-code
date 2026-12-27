package torre;

import static org.junit.jupiter.api.Assertions.*;

import java.util.EnumSet;
import java.util.List;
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
        Duelo d = new Duelo(qual, new Desafios(new Random(7)), progresso);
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

    @Test
    void umAcertoVenceOChefe() {
        Duelo d = duelo(1);
        d.digitar('3');
        assertEquals(Linguagem.PYTHON, d.desafio.linguagem());
        assertEquals(2, d.desafio.nivel(), "o segundo chefe pergunta coisas do nível 2");
        responder(d, d.desafio.respostas().get(0));
        assertEquals(Etapa.ACERTO, d.etapa);
        d.confirmar();
        assertEquals(Etapa.DESPEDIDA, d.etapa);
        d.passar(Duelo.DESPEDIDA);
        assertEquals(Etapa.VENCIDO, d.etapa);
        assertTrue(d.acabou());
    }

    @Test
    void oChefeFinalPrecisaDeUmAcertoComCadaUmaDeTresArmas() {
        int hidra = Chefe.HIDRA.ordinal();
        Duelo d = duelo(hidra);
        Set<Linguagem> usadas = EnumSet.noneOf(Linguagem.class);
        for (int faltam = Chefe.HIDRA.golpes; faltam > 0; faltam--) {
            assertEquals(faltam, d.golpes);
            assertEquals(Etapa.ARMA, d.etapa);
            for (Linguagem l : usadas) {
                assertFalse(d.serve(l));
                d.digitar((char) ('1' + l.ordinal()));
                assertEquals(Etapa.ARMA, d.etapa, l + " já acertou e não serve de novo");
            }
            assertTrue(d.serve(d.arma), "a arma marcada precisa servir");
            for (int i = 0; i < 9; i++) {
                d.mover(i % 2 == 0 ? 1 : -1);
                assertTrue(d.serve(d.arma), "as setas pulam as armas gastas");
            }
            d.confirmar();
            assertEquals(hidra + 1, d.desafio.nivel());
            usadas.add(d.arma);
            responder(d, d.desafio.respostas().get(0));
            assertEquals(Etapa.ACERTO, d.etapa);
            assertFalse(d.acabou());
            d.confirmar();
        }
        assertEquals(3, usadas.size());
        assertEquals(Etapa.DESPEDIDA, d.etapa);
        assertEquals(Duelo.VIDAS, d.vidas);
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
        while (!d.desafio.respostas().get(0).equals("mean")) d.desafio = new Desafios(new Random()).sortear(Linguagem.R, 1);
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
