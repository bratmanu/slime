package io.github.bratmanu.slime;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.FrameLayout;
import android.widget.Toast;

public class MainActivity extends Activity {
    private FrameLayout root;
    private Game game;
    private boolean waiting;   // ждём, пока человек разрешит показ поверх других окон

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        root = new FrameLayout(this); root.setFitsSystemWindows(true); setContentView(root);
        game = Game.get(this); game.onDesk(this::goOut);
    }

    /** Открыл приложение, значит слайм возвращается с экрана домой */
    @Override protected void onStart() {
        super.onStart();
        if (SlimeService.running) stopService(new Intent(this, SlimeService.class));
        if (game.web.getParent() != root) game.seat(root, this);
        game.web.onResume(); game.js("typeof leaveDesk === 'function' && leaveDesk()");
        if (waiting) { waiting = false; if (Settings.canDrawOverlays(this)) goOut(); }
    }
    @Override protected void onStop() {
        super.onStop(); game.js("typeof remember === 'function' && remember()");
        if (game.web.getParent() == root) game.web.onPause();
    }
    @Override protected void onDestroy() {
        if (game.web.getParent() == root) { root.removeView(game.web); }
        super.onDestroy();
    }

    private void goOut() {
        if (!Settings.canDrawOverlays(this)) {
            waiting = true; Toast.makeText(this, "Разреши слайму показываться поверх других окон", Toast.LENGTH_LONG).show();
            startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()))); return;
        }
        if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1); else launch();
    }
    /** Без уведомлений слайм тоже выйдет, просто домой его вернёт только значок приложения */
    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) { launch(); }
    private void launch() { startForegroundService(new Intent(this, SlimeService.class)); moveTaskToBack(true); }
}
