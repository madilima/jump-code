package torre;

import com.badlogic.gdx.backends.lwjgl3.Lwjgl3Application;
import com.badlogic.gdx.backends.lwjgl3.Lwjgl3ApplicationConfiguration;

public final class Main {
    public static void main(String[] args) {
        Lwjgl3ApplicationConfiguration config = new Lwjgl3ApplicationConfiguration();
        config.setTitle("Torre do Cavaleiro");
        config.setWindowedMode(Torre.LARGURA * 2, Torre.ALTURA_TELA * 2);
        config.useVsync(true);
        new Lwjgl3Application(new Jogo(), config);
    }
}
