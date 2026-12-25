package io.github.bratmanu.slime;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.MutableContextWrapper;
import android.graphics.Color;
import android.os.Handler;
import android.os.Looper;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

/** Одна игра на всю программу: её страница живёт то в приложении, то поверх экрана, поэтому сохранение общее */
final class Game {
    private static Game one;
    final WebView web;
    private final MutableContextWrapper context;
    private Runnable onDesk;

    static Game get(Context c) { if (one == null) one = new Game(c.getApplicationContext()); return one; }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private Game(Context app) {
        context = new MutableContextWrapper(app);
        web = new WebView(context);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.getSettings().setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "SlimeApp");
        web.loadUrl("file:///android_asset/index.html");
    }

    void seat(ViewGroup home, Context c) {
        if (web.getParent() != null) ((ViewGroup) web.getParent()).removeView(web);
        context.setBaseContext(c);
        home.addView(web, 0, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    }
    void onDesk(Runnable r) { onDesk = r; }
    void js(String code) { web.evaluateJavascript(code, null); }

    private final class Bridge {
        @JavascriptInterface public void post(String message) {
            if ("desk".equals(message)) new Handler(Looper.getMainLooper()).post(() -> { if (onDesk != null) onDesk.run(); });
        }
    }
}
