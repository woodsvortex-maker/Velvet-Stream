package com.melia.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.Map;

/** Device-local reminder alarms. AlarmManager stores only reminder metadata in app-private preferences. */
public final class ReminderReceiver extends BroadcastReceiver {
    private static final String ACTION_SHOW_REMINDER = "com.melia.app.SHOW_LOCAL_REMINDER";
    private static final String ACTION_RESCHEDULE = "com.melia.app.RESCHEDULE_LOCAL_REMINDERS";
    private static final String EXTRA_ID = "reminder_id";
    private static final String EXTRA_TITLE = "reminder_title";
    private static final String EXTRA_AT = "reminder_at";
    private static final String CHANNEL_ID = "melia_local_reminders";
    private static final String PREFS = "melia_local_reminders";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action)
                || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
                || ACTION_RESCHEDULE.equals(action)) {
            rescheduleAll(context);
            return;
        }
        if (!ACTION_SHOW_REMINDER.equals(action)) return;

        String id = intent.getStringExtra(EXTRA_ID);
        if (id == null || id.isEmpty()) return;
        SharedPreferences preferences = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String stored = preferences.getString(id, null);
        if (stored == null) return;

        try {
            JSONObject data = new JSONObject(stored);
            long atMillis = data.optLong("at", 0L);
            String title = data.optString("title", "Melia reminder").trim();
            if (atMillis > System.currentTimeMillis()) {
                schedule(context, id, title, atMillis);
                return;
            }
            if (hasNotificationPermission(context)) {
                showNotification(context, id, title.isEmpty() ? "Melia reminder" : title, atMillis);
            }
        } catch (JSONException ignored) {
            // Corrupt reminder data is discarded rather than surfaced or retried.
        }
        preferences.edit().remove(id).apply();
        cancelAlarm(context, id);
    }

    static boolean hasNotificationPermission(Context context) {
        return Build.VERSION.SDK_INT < 33
                || context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
    }

    static boolean schedule(Context context, String id, String title, long atMillis) {
        if (id == null || id.isEmpty()) return false;
        if (atMillis <= System.currentTimeMillis() || !hasNotificationPermission(context)) {
            cancel(context, id);
            return false;
        }

        JSONObject data = new JSONObject();
        try {
            data.put("title", title == null ? "Melia reminder" : title.trim());
            data.put("at", atMillis);
        } catch (JSONException ignored) {
            return false;
        }
        SharedPreferences preferences = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        preferences.edit().putString(id, data.toString()).apply();
        if (!scheduleAlarm(context, id, title, atMillis)) {
            preferences.edit().remove(id).apply();
            return false;
        }
        return true;
    }

    static void cancel(Context context, String id) {
        if (id == null || id.isEmpty()) return;
        cancelAlarm(context, id);
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove(id).apply();
    }

    private static boolean scheduleAlarm(Context context, String id, String title, long atMillis) {
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) return false;
        PendingIntent pendingIntent = reminderPendingIntent(context, id, title, atMillis,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        try {
            // Inexact allow-while-idle alarms avoid the special exact-alarm permission. Android may
            // defer them under power-management restrictions; the app does not claim minute precision.
            alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, atMillis, pendingIntent);
            return true;
        } catch (SecurityException ignored) {
            // Fail closed: do not claim a system alert was scheduled.
            return false;
        }
    }

    private static void cancelAlarm(Context context, String id) {
        AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarmManager == null) return;
        PendingIntent pendingIntent = reminderPendingIntent(context, id, "", 0L,
                PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
        if (pendingIntent != null) {
            alarmManager.cancel(pendingIntent);
            pendingIntent.cancel();
        }
    }

    private static PendingIntent reminderPendingIntent(Context context, String id, String title,
                                                       long atMillis, int flags) {
        Intent intent = new Intent(context, ReminderReceiver.class);
        intent.setAction(ACTION_SHOW_REMINDER);
        intent.setData(Uri.parse("melia-reminder://" + Uri.encode(id)));
        intent.putExtra(EXTRA_ID, id);
        if (title != null) intent.putExtra(EXTRA_TITLE, title);
        if (atMillis > 0L) intent.putExtra(EXTRA_AT, atMillis);
        return PendingIntent.getBroadcast(context, id.hashCode(), intent, flags);
    }

    private static void rescheduleAll(Context context) {
        if (!hasNotificationPermission(context)) return;
        SharedPreferences preferences = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        Map<String, ?> saved = preferences.getAll();
        for (Map.Entry<String, ?> entry : saved.entrySet()) {
            if (!(entry.getValue() instanceof String)) continue;
            try {
                JSONObject data = new JSONObject((String) entry.getValue());
                long atMillis = data.optLong("at", 0L);
                if (atMillis <= System.currentTimeMillis()) {
                    preferences.edit().remove(entry.getKey()).apply();
                    continue;
                }
                schedule(context, entry.getKey(), data.optString("title", "Melia reminder"), atMillis);
            } catch (JSONException ignored) {
                preferences.edit().remove(entry.getKey()).apply();
            }
        }
    }

    private static void showNotification(Context context, String id, String title, long atMillis) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null || !hasNotificationPermission(context)) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "Melia reminders", NotificationManager.IMPORTANCE_DEFAULT);
            channel.setDescription("Local reminders created in Melia.");
            manager.createNotificationChannel(channel);
        }

        Intent openApp = new Intent(context, MainActivity.class);
        openApp.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent contentIntent = PendingIntent.getActivity(context, id.hashCode(), openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        Notification notification = builder
                .setSmallIcon(R.drawable.ic_melia_notification)
                .setContentTitle("Melia reminder")
                .setContentText(title)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setVisibility(Notification.VISIBILITY_PRIVATE)
                .setWhen(atMillis)
                .setShowWhen(true)
                .setAutoCancel(true)
                .setContentIntent(contentIntent)
                .build();
        try {
            manager.notify(id.hashCode(), notification);
        } catch (SecurityException ignored) {
            // A permission change between the check and notify should not crash the receiver.
        }
    }
}
