package com.melia.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.provider.Settings;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.io.InputStream;

/** A user-enabled, removable shortcut dock that stays above other apps during Melia activity. */
public final class FloatingOverlayService extends Service {
    public static final String ACTION_UPDATE = "com.melia.app.FLOATING_OVERLAY_UPDATE";
    public static final String ACTION_DISABLE = "com.melia.app.FLOATING_OVERLAY_DISABLE";
    public static final String EXTRA_STATE = "com.melia.app.FLOATING_OVERLAY_STATE";
    public static final String EXTRA_DESTINATION = "com.melia.app.FLOATING_OVERLAY_DESTINATION";

    private static final String PREFS = "melia_floating_overlay";
    private static final String KEY_ENABLED = "enabled";
    private static final String KEY_STATE = "activity_state";
    private static final String KEY_X = "dock_x";
    private static final String KEY_Y = "dock_y";
    private static final String CHANNEL_ID = "melia_floating_sidebar";
    private static final int NOTIFICATION_ID = 7391;

    private WindowManager windowManager;
    private WindowManager.LayoutParams windowParams;
    private View overlayRoot;

    public static boolean isEnabled(Context context) {
        return preferences(context).getBoolean(KEY_ENABLED, false);
    }

    public static String activityState(Context context) {
        return preferences(context).getString(KEY_STATE, "idle");
    }

    public static boolean hasOverlayPermission(Context context) {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(context);
    }

    public static void setEnabled(Context context, boolean enabled) {
        preferences(context).edit().putBoolean(KEY_ENABLED, enabled).apply();
        reconcile(context);
    }

    public static void setActivityState(Context context, String state) {
        String safeState = normalizeState(state);
        preferences(context).edit().putString(KEY_STATE, safeState).apply();
        reconcile(context);
    }

    /** Starts the foreground service only for an enabled, permitted, active Melia session. */
    public static void reconcile(Context context) {
        Context appContext = context.getApplicationContext();
        SharedPreferences prefs = preferences(appContext);
        String state = normalizeState(prefs.getString(KEY_STATE, "idle"));
        boolean shouldShow = prefs.getBoolean(KEY_ENABLED, false)
                && hasOverlayPermission(appContext)
                && isActiveState(state);
        Intent serviceIntent = new Intent(appContext, FloatingOverlayService.class);
        if (!shouldShow) {
            appContext.stopService(serviceIntent);
            return;
        }
        serviceIntent.setAction(ACTION_UPDATE);
        serviceIntent.putExtra(EXTRA_STATE, state);
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                appContext.startForegroundService(serviceIntent);
            } else {
                appContext.startService(serviceIntent);
            }
        } catch (RuntimeException ignored) {
            // Android can reject background starts; an active WebView normally calls this while visible.
        }
    }

    private static SharedPreferences preferences(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static String normalizeState(String state) {
        if ("working".equals(state) || "conversation".equals(state) || "calling".equals(state)) return state;
        return "idle";
    }

    private static boolean isActiveState(String state) {
        return "working".equals(state) || "conversation".equals(state) || "calling".equals(state);
    }

    @Override
    public void onCreate() {
        super.onCreate();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_DISABLE.equals(intent.getAction())) {
            preferences(this).edit().putBoolean(KEY_ENABLED, false).apply();
            stopOverlayService(startId);
            return START_NOT_STICKY;
        }

        if (intent != null && ACTION_UPDATE.equals(intent.getAction())) {
            String requestedState = intent.getStringExtra(EXTRA_STATE);
            if (requestedState != null) {
                preferences(this).edit().putString(KEY_STATE, normalizeState(requestedState)).apply();
            }
        }

        String state = activityState(this);
        if (!isEnabled(this) || !hasOverlayPermission(this) || !isActiveState(state)) {
            stopOverlayService(startId);
            return START_NOT_STICKY;
        }

        startForeground(NOTIFICATION_ID, buildNotification(state));
        if (!attachOverlay()) {
            stopOverlayService(startId);
            return START_NOT_STICKY;
        }
        return START_STICKY;
    }

    private void stopOverlayService(int startId) {
        removeOverlay();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE);
        } else {
            stopForeground(true);
        }
        if (startId > 0) stopSelf(startId);
        else stopSelf();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "Floating Melia sidebar",
                NotificationManager.IMPORTANCE_LOW
        );
        channel.setDescription("Keeps the optional Melia shortcut sidebar available during an active session.");
        channel.setShowBadge(false);
        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager != null) manager.createNotificationChannel(channel);
    }

    private Notification buildNotification(String state) {
        Intent openApp = new Intent(this, MainActivity.class);
        openApp.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent openPendingIntent = PendingIntent.getActivity(
                this,
                7392,
                openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent hide = new Intent(this, FloatingOverlayService.class).setAction(ACTION_DISABLE);
        PendingIntent hidePendingIntent = PendingIntent.getService(
                this,
                7393,
                hide,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        String description = "working".equals(state)
                ? "Melia is working · shortcuts are available"
                : "calling".equals(state)
                    ? "Melia call shortcuts are available"
                    : "Talk shortcuts are available over other apps";
        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, CHANNEL_ID)
                : new Notification.Builder(this);
        builder.setSmallIcon(R.drawable.ic_melia_notification)
                .setContentTitle("Melia floating sidebar is active")
                .setContentText(description)
                .setContentIntent(openPendingIntent)
                .setCategory(Notification.CATEGORY_SERVICE)
                .setVisibility(Notification.VISIBILITY_PRIVATE)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Hide sidebar", hidePendingIntent);
        return builder.build();
    }

    private boolean attachOverlay() {
        if (windowManager == null || !hasOverlayPermission(this)) return false;
        if (overlayRoot != null) {
            try {
                windowManager.updateViewLayout(overlayRoot, windowParams);
                return true;
            } catch (RuntimeException ignored) {
                removeOverlay();
            }
        }

        overlayRoot = buildDock();
        int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                : WindowManager.LayoutParams.TYPE_PHONE;
        int flags = WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
                | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN;
        windowParams = new WindowManager.LayoutParams(
                dp(76),
                WindowManager.LayoutParams.WRAP_CONTENT,
                type,
                flags,
                PixelFormat.TRANSLUCENT
        );
        windowParams.gravity = Gravity.RIGHT | Gravity.CENTER_VERTICAL;
        SharedPreferences prefs = preferences(this);
        windowParams.x = prefs.getInt(KEY_X, dp(9));
        windowParams.y = prefs.getInt(KEY_Y, 0);
        windowParams.setTitle("Melia floating shortcuts");
        try {
            windowManager.addView(overlayRoot, windowParams);
            return true;
        } catch (SecurityException | WindowManager.BadTokenException | IllegalStateException error) {
            removeOverlay();
            return false;
        }
    }

    private View buildDock() {
        LinearLayout dock = new LinearLayout(this);
        dock.setOrientation(LinearLayout.VERTICAL);
        dock.setGravity(Gravity.CENTER_HORIZONTAL);
        dock.setPadding(dp(7), dp(8), dp(7), dp(8));
        dock.setBackground(panelBackground());
        dock.setElevation(dp(14));
        dock.setContentDescription("Melia floating shortcuts");

        LinearLayout header = new LinearLayout(this);
        header.setGravity(Gravity.CENTER_VERTICAL);
        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setPadding(dp(2), 0, dp(1), dp(4));
        LinearLayout.LayoutParams headerParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(27)
        );
        dock.addView(header, headerParams);

        ImageView brandMark = new ImageView(this);
        brandMark.setScaleType(ImageView.ScaleType.CENTER_CROP);
        GradientDrawable markClip = new GradientDrawable();
        markClip.setColor(Color.TRANSPARENT);
        markClip.setCornerRadius(dp(5));
        brandMark.setBackground(markClip);
        brandMark.setClipToOutline(true);
        Bitmap mark = loadBrandMark();
        if (mark != null) brandMark.setImageBitmap(mark);
        LinearLayout.LayoutParams markParams = new LinearLayout.LayoutParams(dp(19), dp(19));
        markParams.rightMargin = dp(3);
        header.addView(brandMark, markParams);
        brandMark.setOnTouchListener(createDragListener());
        brandMark.setContentDescription("Drag to move the Melia sidebar");

        TextView dragHandle = new TextView(this);
        dragHandle.setText("⋮");
        dragHandle.setTextColor(0xFFB6BCC2);
        dragHandle.setTextSize(15);
        dragHandle.setGravity(Gravity.CENTER);
        dragHandle.setContentDescription("Drag to move the Melia sidebar");
        dragHandle.setOnTouchListener(createDragListener());
        LinearLayout.LayoutParams handleParams = new LinearLayout.LayoutParams(0, dp(24), 1f);
        header.addView(dragHandle, handleParams);

        ImageView close = new ImageView(this);
        close.setScaleType(ImageView.ScaleType.FIT_CENTER);
        Bitmap closeIcon = loadGlassIcon("close");
        if (closeIcon != null) close.setImageBitmap(closeIcon);
        close.setBackground(ripple(glassBadgeBackground(), 0x66FFFFFF));
        close.setContentDescription("Remove the floating Melia sidebar");
        close.setFocusable(true);
        close.setClickable(true);
        close.setOnClickListener(view -> disableFromOverlay());
        LinearLayout.LayoutParams closeParams = new LinearLayout.LayoutParams(dp(25), dp(25));
        header.addView(close, closeParams);

        addShortcut(dock, "talk", "TALK", "Open Melia Talk");
        addShortcut(dock, "tasks", "TASKS", "Open Melia Tasks");
        addShortcut(dock, "projects", "PROJECTS", "Open Melia Projects");
        addShortcut(dock, "settings", "SETTINGS", "Open Melia Settings");
        return dock;
    }

    private void addShortcut(LinearLayout dock, String destination, String label, String description) {
        LinearLayout shortcut = new LinearLayout(this);
        shortcut.setOrientation(LinearLayout.VERTICAL);
        shortcut.setGravity(Gravity.CENTER);
        shortcut.setPadding(0, dp(1), 0, dp(1));
        shortcut.setContentDescription(description);
        shortcut.setFocusable(true);
        shortcut.setClickable(true);
        shortcut.setBackground(ripple(roundedBackground(Color.TRANSPARENT, 0), 0x33FFFFFF));
        shortcut.setOnClickListener(view -> launchDestination(destination));

        FrameLayout badge = new FrameLayout(this);
        badge.setBackground(ripple(glassBadgeBackground(), 0x66FFFFFF));
        FrameLayout.LayoutParams iconParams = new FrameLayout.LayoutParams(dp(26), dp(26), Gravity.CENTER);
        ImageView glassIcon = new ImageView(this);
        glassIcon.setScaleType(ImageView.ScaleType.FIT_CENTER);
        Bitmap icon = loadGlassIcon(destination);
        if (icon != null) glassIcon.setImageBitmap(icon);
        glassIcon.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        badge.addView(glassIcon, iconParams);
        LinearLayout.LayoutParams badgeParams = new LinearLayout.LayoutParams(dp(34), dp(34));
        badgeParams.bottomMargin = dp(2);
        shortcut.addView(badge, badgeParams);

        TextView caption = new TextView(this);
        caption.setText(label);
        caption.setTextColor(0xFFE1E4E7);
        caption.setTextSize(7.5f);
        caption.setLetterSpacing(.045f);
        caption.setGravity(Gravity.CENTER);
        caption.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
        caption.setSingleLine(true);
        shortcut.addView(caption, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(11)
        ));

        LinearLayout.LayoutParams shortcutParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                dp(49)
        );
        shortcutParams.topMargin = dp(2);
        dock.addView(shortcut, shortcutParams);
    }

    private View.OnTouchListener createDragListener() {
        return new View.OnTouchListener() {
            private float downRawX;
            private float downRawY;
            private int startX;
            private int startY;

            @Override
            public boolean onTouch(View view, MotionEvent event) {
                if (windowParams == null || overlayRoot == null) return false;
                switch (event.getActionMasked()) {
                    case MotionEvent.ACTION_DOWN:
                        downRawX = event.getRawX();
                        downRawY = event.getRawY();
                        startX = windowParams.x;
                        startY = windowParams.y;
                        return true;
                    case MotionEvent.ACTION_MOVE:
                        int displayWidth = getResources().getDisplayMetrics().widthPixels;
                        int displayHeight = getResources().getDisplayMetrics().heightPixels;
                        int maxX = Math.max(0, displayWidth - dp(76));
                        int maxY = Math.max(dp(90), displayHeight / 2 - dp(100));
                        int newX = startX + Math.round(downRawX - event.getRawX());
                        int newY = startY + Math.round(event.getRawY() - downRawY);
                        windowParams.x = Math.max(0, Math.min(maxX, newX));
                        windowParams.y = Math.max(-maxY, Math.min(maxY, newY));
                        try { windowManager.updateViewLayout(overlayRoot, windowParams); }
                        catch (RuntimeException ignored) { return false; }
                        return true;
                    case MotionEvent.ACTION_UP:
                    case MotionEvent.ACTION_CANCEL:
                        preferences(FloatingOverlayService.this).edit()
                                .putInt(KEY_X, windowParams.x)
                                .putInt(KEY_Y, windowParams.y)
                                .apply();
                        return true;
                    default:
                        return true;
                }
            }
        };
    }

    private void launchDestination(String destination) {
        Intent open = new Intent(this, MainActivity.class);
        open.putExtra(EXTRA_DESTINATION, destination);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                | Intent.FLAG_ACTIVITY_CLEAR_TOP
                | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        try { startActivity(open); }
        catch (RuntimeException ignored) { /* the user can still open Melia from the launcher */ }
    }

    private void disableFromOverlay() {
        preferences(this).edit().putBoolean(KEY_ENABLED, false).apply();
        stopOverlayService(0);
    }

    private Bitmap loadBrandMark() {
        try (InputStream input = getAssets().open("public/assets/melia-icon-192.png")) {
            return BitmapFactory.decodeStream(input);
        } catch (Exception ignored) {
            return null;
        }
    }

    private GradientDrawable panelBackground() {
        GradientDrawable background = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM,
                new int[] { 0xF02D3238, 0xF0171A1E, 0xF0080A0C }
        );
        background.setShape(GradientDrawable.RECTANGLE);
        background.setCornerRadius(dp(34));
        background.setStroke(dp(1), 0x667A828A);
        background.setDither(true);
        return background;
    }

    private Bitmap loadGlassIcon(String destination) {
        String assetName;
        switch (destination) {
            case "talk": assetName = "headphones"; break;
            case "tasks": assetName = "tasks"; break;
            case "projects": assetName = "folder"; break;
            case "settings": assetName = "gear"; break;
            case "close": assetName = "close"; break;
            default: return null;
        }
        String path = "public/assets/icons/glass/native/" + assetName + ".png";
        try (InputStream input = getAssets().open(path)) {
            return BitmapFactory.decodeStream(input);
        } catch (Exception ignored) {
            return null;
        }
    }

    private GradientDrawable glassBadgeBackground() {
        GradientDrawable background = new GradientDrawable(
                GradientDrawable.Orientation.TL_BR,
                new int[] { 0xE9F2FFFF, 0xDFDBE7FF, 0xD5F4DFFF }
        );
        background.setShape(GradientDrawable.OVAL);
        background.setStroke(dp(1), 0xE8FFFFFF);
        background.setDither(true);
        return background;
    }

    private GradientDrawable roundedBackground(int fill, int radius) {
        GradientDrawable background = new GradientDrawable();
        background.setShape(GradientDrawable.RECTANGLE);
        background.setColor(fill);
        background.setCornerRadius(dp(radius));
        return background;
    }

    private RippleDrawable ripple(GradientDrawable content, int color) {
        return new RippleDrawable(ColorStateList.valueOf(color), content, null);
    }

    private int dp(float value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onDestroy() {
        removeOverlay();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void removeOverlay() {
        if (overlayRoot != null && windowManager != null) {
            try { windowManager.removeView(overlayRoot); }
            catch (RuntimeException ignored) { /* view may already have detached */ }
        }
        overlayRoot = null;
        windowParams = null;
    }

}
