package io.github.bratmanu.slime;

import android.animation.ValueAnimator;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.ViewConfiguration;
import android.view.WindowManager;
import android.widget.FrameLayout;

/** Маленькое прозрачное окошко со слаймом поверх других приложений. Его можно таскать, а гуляет оно само */
public class SlimeService extends Service {
    static boolean running;
    private final Handler clock = new Handler(Looper.getMainLooper());
    private WindowManager windows;
    private WindowManager.LayoutParams place;
    private Chip chip;
    private ValueAnimator walk;

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        if (running) return START_NOT_STICKY;
        running = true;
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel("slime", "Слайм на экране", NotificationManager.IMPORTANCE_LOW));
        PendingIntent home = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(this, "slime").setSmallIcon(R.drawable.icon).setContentTitle("Слайм гуляет по экрану").setContentText("Нажми, чтобы вернуть его домой").setContentIntent(home).setOngoing(true).build();
        if (Build.VERSION.SDK_INT >= 34) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(1, n);

        windows = getSystemService(WindowManager.class);
        float d = getResources().getDisplayMetrics().density;
        place = new WindowManager.LayoutParams((int) (220 * d), (int) (200 * d), WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL | WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED, PixelFormat.TRANSLUCENT);
        place.gravity = Gravity.TOP | Gravity.START; place.x = (int) (40 * d); place.y = (int) (screen().heightPixels * .6f);
        chip = new Chip(this); windows.addView(chip, place);
        Game game = Game.get(this); game.seat(chip, this); game.web.onResume();
        clock.postDelayed(() -> game.js("enterDesk('free')"), 200); clock.postDelayed(this::stroll, 5000);
        return START_NOT_STICKY;
    }
    private DisplayMetrics screen() { DisplayMetrics m = new DisplayMetrics(); windows.getDefaultDisplay().getMetrics(m); return m; }

    private void moveTo(int x, int y) {
        DisplayMetrics m = screen(); place.x = Math.max(-place.width / 4, Math.min(m.widthPixels - place.width * 3 / 4, x)); place.y = Math.max(0, Math.min(m.heightPixels - place.height, y));
        if (chip != null && chip.isAttachedToWindow()) windows.updateViewLayout(chip, place);
    }
    private void stroll() {
        if (chip == null) return;
        if (!chip.touched) {
            int from = place.x, to = (int) (Math.random() * (screen().widthPixels - place.width));
            walk = ValueAnimator.ofInt(from, to); walk.setDuration(1200 + Math.abs(to - from) * 4L);
            walk.addUpdateListener(a -> moveTo((int) a.getAnimatedValue(), place.y)); walk.start();
        }
        clock.postDelayed(this::stroll, 9000 + (long) (Math.random() * 14000));
    }

    @Override public void onDestroy() {
        clock.removeCallbacksAndMessages(null); if (walk != null) walk.cancel();
        if (chip != null) { chip.removeAllViews(); windows.removeView(chip); chip = null; }
        running = false; super.onDestroy();
    }

    /** Короткое касание достаётся слайму, а движение пальца тащит всё окошко */
    private final class Chip extends FrameLayout {
        boolean touched; private float downX, downY; private int startX, startY; private final int slop;
        Chip(Context c) { super(c); slop = ViewConfiguration.get(c).getScaledTouchSlop(); }
        @Override public boolean onInterceptTouchEvent(MotionEvent e) {
            if (e.getActionMasked() == MotionEvent.ACTION_DOWN) { touched = true; if (walk != null) walk.cancel(); downX = e.getRawX(); downY = e.getRawY(); startX = place.x; startY = place.y; }
            else if (e.getActionMasked() == MotionEvent.ACTION_UP || e.getActionMasked() == MotionEvent.ACTION_CANCEL) touched = false;
            return e.getActionMasked() == MotionEvent.ACTION_MOVE && Math.hypot(e.getRawX() - downX, e.getRawY() - downY) > slop;
        }
        @Override public void requestDisallowInterceptTouchEvent(boolean no) { /* страница не может запретить таскать окошко */ }
        @Override public boolean onTouchEvent(MotionEvent e) {
            if (e.getActionMasked() == MotionEvent.ACTION_MOVE) moveTo(startX + (int) (e.getRawX() - downX), startY + (int) (e.getRawY() - downY));
            else if (e.getActionMasked() == MotionEvent.ACTION_UP || e.getActionMasked() == MotionEvent.ACTION_CANCEL) touched = false;
            return true;
        }
    }
}
