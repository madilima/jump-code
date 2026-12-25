package torre;

import com.badlogic.gdx.backends.lwjgl3.Lwjgl3Application;
import com.badlogic.gdx.backends.lwjgl3.Lwjgl3ApplicationConfiguration;

/** Abre o jogo. Com o nome de uma fase, como 2-1, começa por ela. */
public final class Main {
    public static void main(String[] args) {
        Lwjgl3ApplicationConfiguration config = new Lwjgl3ApplicationConfiguration();
        config.setTitle("Torre do Cavaleiro");
        config.setWindowedMode(Torre.LARGURA * 2, Torre.ALTURA_TELA * 2);
        config.useVsync(true);
        new Lwjgl3Application(new Jogo(args.length > 0 ? args[0] : "1-1"), config);
    }
}
