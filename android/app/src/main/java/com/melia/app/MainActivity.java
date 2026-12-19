package com.melia.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.provider.Settings;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Locale;

public final class MainActivity extends Activity {
    private static final int REQUEST_RECORD_AUDIO = 741;
    private static final int REQUEST_OVERLAY_PERMISSION = 742;
    private static final int REQUEST_POST_NOTIFICATIONS = 743;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    private WebView webView;
    private WebViewAssetLoader assetLoader;
    private SpeechRecognizer speechRecognizer;
    private TextToSpeech textToSpeech;
    private boolean ttsReady = false;
    private boolean waitingForPermission = false;
    private boolean userStoppedRecognition = false;
    private boolean webPageLoaded = false;
    private String pendingOverlayDestination;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        pendingOverlayDestination = getIntent() == null
                ? null
                : getIntent().getStringExtra(FloatingOverlayService.EXTRA_DESTINATION);
        Window window = getWindow();
        window.setStatusBarColor(Color.rgb(11, 20, 34));
        window.setNavigationBarColor(Color.rgb(6, 7, 6));
        window.getDecorView().setSystemUiVisibility(0);

        assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.rgb(6, 7, 6));
        webView.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public android.webkit.WebResourceResponse shouldInterceptRequest(WebView view, String url) {
                return assetLoader.shouldInterceptRequest(Uri.parse(url));
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                webPageLoaded = true;
                dispatchPendingOverlayDestination();
                notifyFloatingOverlayChanged();
                notifyReminderPermissionChanged(false);
            }
        });
        webView.setWebChromeClient(new android.webkit.WebChromeClient());
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setAllowFileAccess(false);
        webView.getSettings().setAllowContentAccess(false);
        webView.getSettings().setJavaScriptCanOpenWindowsAutomatically(false);
        webView.getSettings().setSupportMultipleWindows(false);
        webView.addJavascriptInterface(new MeliaNativeBridge(), "MeliaNativeBridge");
        setContentView(webView);
        webView.loadUrl("https://appassets.androidplatform.net/assets/public/index.html");

        textToSpeech = new TextToSpeech(this, status -> {
            if (status == TextToSpeech.SUCCESS && textToSpeech != null) {
                int languageStatus = textToSpeech.setLanguage(Locale.UK);
                ttsReady = languageStatus != TextToSpeech.LANG_MISSING_DATA
                        && languageStatus != TextToSpeech.LANG_NOT_SUPPORTED;
                textToSpeech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override public void onStart(String utteranceId) { }
                    @Override public void onDone(String utteranceId) { runJs("window.meliaNativeSpeechComplete && window.meliaNativeSpeechComplete();"); }
                    @Override public void onError(String utteranceId) { runJs("window.meliaNativeTtsError && window.meliaNativeTtsError();"); }
                });
            }
        });
    }

    private final class MeliaNativeBridge {
        @JavascriptInterface
        public String getApiBaseUrl() {
            return BuildConfig.MELIA_API_BASE_URL;
        }

        @JavascriptInterface
        public String getImageApiUrl() {
            return BuildConfig.MELIA_IMAGE_API_URL;
        }

        @JavascriptInterface
        public String getSupabaseUrl() {
            return BuildConfig.MELIA_SUPABASE_URL;
        }

        @JavascriptInterface
        public String getSupabasePublishableKey() {
            return BuildConfig.MELIA_SUPABASE_PUBLISHABLE_KEY;
        }

        @JavascriptInterface
        public boolean isFloatingOverlayEnabled() {
            return FloatingOverlayService.isEnabled(MainActivity.this);
        }

        @JavascriptInterface
        public boolean canDrawFloatingOverlay() {
            return FloatingOverlayService.hasOverlayPermission(MainActivity.this);
        }

        @JavascriptInterface
        public void setFloatingOverlayEnabled(boolean enabled) {
            mainHandler.post(() -> {
                FloatingOverlayService.setEnabled(MainActivity.this, enabled);
                if (enabled && !FloatingOverlayService.hasOverlayPermission(MainActivity.this)) {
                    openOverlayPermissionSettings();
                }
                notifyFloatingOverlayChanged();
            });
        }

        @JavascriptInterface
        public void setOverlayState(String state) {
            mainHandler.post(() -> FloatingOverlayService.setActivityState(MainActivity.this, state));
        }

        @JavascriptInterface
        public void startListening() {
            mainHandler.post(() -> requestOrStartRecognition());
        }

        @JavascriptInterface
        public void stopListening() {
            mainHandler.post(() -> {
                userStoppedRecognition = true;
                if (speechRecognizer != null) {
                    try { speechRecognizer.cancel(); } catch (RuntimeException ignored) { }
                    releaseRecognizer();
                }
            });
        }

        @JavascriptInterface
        public void speak(String text) {
            mainHandler.post(() -> speakOnDevice(text));
        }

        @JavascriptInterface
        public void stopSpeaking() {
            mainHandler.post(() -> {
                if (textToSpeech != null) textToSpeech.stop();
            });
        }

        @JavascriptInterface
        public boolean hasReminderNotificationPermission() {
            return ReminderReceiver.hasNotificationPermission(MainActivity.this);
        }

        @JavascriptInterface
        public void requestReminderNotificationPermission() {
            mainHandler.post(() -> requestReminderNotificationPermissionFromUser());
        }

        @JavascriptInterface
        public boolean scheduleReminderNotification(String id, String title, long atMillis) {
            if (!ReminderReceiver.hasNotificationPermission(MainActivity.this)) return false;
            return ReminderReceiver.schedule(MainActivity.this, id, title, atMillis);
        }

        @JavascriptInterface
        public void cancelReminderNotification(String id) {
            ReminderReceiver.cancel(MainActivity.this, id);
        }

        @JavascriptInterface
        public void openReminderNotificationSettings() {
            mainHandler.post(() -> openReminderNotificationSettingsPage());
        }
    }

    private void openOverlayPermissionSettings() {
        if (android.os.Build.VERSION.SDK_INT < android.os.Build.VERSION_CODES.M
                || Settings.canDrawOverlays(this)) return;
        Intent settingsIntent = new Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:" + getPackageName())
        );
        try {
            startActivityForResult(settingsIntent, REQUEST_OVERLAY_PERMISSION);
        } catch (RuntimeException ignored) {
            notifyFloatingOverlayChanged();
        }
    }

    private void requestReminderNotificationPermissionFromUser() {
        if (android.os.Build.VERSION.SDK_INT < android.os.Build.VERSION_CODES.TIRAMISU
                || ReminderReceiver.hasNotificationPermission(this)) {
            notifyReminderPermissionChanged(true);
            return;
        }
        boolean wasAsked = getSharedPreferences("melia_reminder_permissions", MODE_PRIVATE)
                .getBoolean("post_notifications_asked", false);
        boolean canAskAgain = shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS);
        if (wasAsked && !canAskAgain) {
            notifyReminderPermissionChanged(false);
            openReminderNotificationSettingsPage();
            return;
        }
        getSharedPreferences("melia_reminder_permissions", MODE_PRIVATE)
                .edit().putBoolean("post_notifications_asked", true).apply();
        requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQUEST_POST_NOTIFICATIONS);
    }

    private void openReminderNotificationSettingsPage() {
        try {
            Intent settingsIntent = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
            startActivity(settingsIntent);
        } catch (RuntimeException ignored) {
            notifyReminderPermissionChanged(false);
        }
    }

    private void notifyReminderPermissionChanged(boolean promptResult) {
        if (!webPageLoaded || webView == null) return;
        boolean granted = ReminderReceiver.hasNotificationPermission(this);
        boolean wasAsked = getSharedPreferences("melia_reminder_permissions", MODE_PRIVATE)
                .getBoolean("post_notifications_asked", false);
        boolean blocked = !granted && wasAsked
                && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS);
        runJs("window.meliaNativeReminderPermissionChanged && window.meliaNativeReminderPermissionChanged("
                + granted + "," + blocked + "," + promptResult + ");");
    }

    private void notifyFloatingOverlayChanged() {
        if (!webPageLoaded || webView == null) return;
        boolean permissionGranted = FloatingOverlayService.hasOverlayPermission(this);
        boolean enabled = FloatingOverlayService.isEnabled(this);
        runJs("window.meliaFloatingOverlayChanged && window.meliaFloatingOverlayChanged("
                + permissionGranted + "," + enabled + ");");
    }

    private void dispatchPendingOverlayDestination() {
        if (!webPageLoaded || webView == null || pendingOverlayDestination == null) return;
        String destination = pendingOverlayDestination;
        pendingOverlayDestination = null;
        runJs("window.meliaHandleOverlayAction && window.meliaHandleOverlayAction("
                + JSONObject.quote(destination) + ");");
    }

    @Override
    protected void onResume() {
        super.onResume();
        FloatingOverlayService.reconcile(this);
        notifyFloatingOverlayChanged();
        notifyReminderPermissionChanged(false);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent != null && intent.hasExtra(FloatingOverlayService.EXTRA_DESTINATION)) {
            pendingOverlayDestination = intent.getStringExtra(FloatingOverlayService.EXTRA_DESTINATION);
            dispatchPendingOverlayDestination();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_OVERLAY_PERMISSION) {
            FloatingOverlayService.reconcile(this);
            notifyFloatingOverlayChanged();
        }
    }

    private void requestOrStartRecognition() {
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            waitingForPermission = true;
            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQUEST_RECORD_AUDIO);
            return;
        }
        beginRecognition();
    }

    private void beginRecognition() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) {
            runJs("window.meliaNativeSpeechError && window.meliaNativeSpeechError(" +
                    JSONObject.quote("Android speech recognition is not available on this device.") + ");");
            return;
        }

        releaseRecognizer();
        userStoppedRecognition = false;
        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
        speechRecognizer.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle params) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float rmsdB) { }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { }

            @Override
            public void onError(int error) {
                if (userStoppedRecognition) {
                    userStoppedRecognition = false;
                    releaseRecognizer();
                    return;
                }
                String message;
                if (error == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) {
                    message = "Microphone permission was denied. Enable it in Android settings and try again.";
                } else if (error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) {
                    message = "I didn’t catch that. Tap Talk to try again.";
                } else {
                    message = "Android speech recognition stopped. You can try again or type instead.";
                }
                releaseRecognizer();
                runJs("window.meliaNativeSpeechError && window.meliaNativeSpeechError(" + JSONObject.quote(message) + ");");
            }

            @Override
            public void onResults(Bundle results) {
                ArrayList<String> matches = results == null
                        ? null
                        : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                String transcript = matches == null || matches.isEmpty() ? "" : matches.get(0);
                releaseRecognizer();
                runJs("window.meliaNativeSpeechResult && window.meliaNativeSpeechResult(" + JSONObject.quote(transcript) + ");");
            }

            @Override
            public void onPartialResults(Bundle partialResults) {
                ArrayList<String> matches = partialResults == null
                        ? null
                        : partialResults.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (matches != null && !matches.isEmpty()) {
                    runJs("window.meliaNativeSpeechPartial && window.meliaNativeSpeechPartial(" + JSONObject.quote(matches.get(0)) + ");");
                }
            }

            @Override public void onEvent(int eventType, Bundle params) { }
        });

        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-GB");
        intent.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        try {
            speechRecognizer.startListening(intent);
        } catch (RuntimeException error) {
            releaseRecognizer();
            runJs("window.meliaNativeSpeechError && window.meliaNativeSpeechError(" +
                    JSONObject.quote("Could not start Android speech recognition. Try again or type instead.") + ");");
        }
    }

    private void speakOnDevice(String text) {
        if (textToSpeech == null || !ttsReady) {
            runJs("window.meliaNativeTtsError && window.meliaNativeTtsError();");
            return;
        }
        String utteranceId = "melia-" + System.currentTimeMillis();
        int result = textToSpeech.speak(text, TextToSpeech.QUEUE_FLUSH, null, utteranceId);
        if (result == TextToSpeech.ERROR) runJs("window.meliaNativeTtsError && window.meliaNativeTtsError();");
    }

    private void releaseRecognizer() {
        if (speechRecognizer != null) {
            try { speechRecognizer.destroy(); } catch (RuntimeException ignored) { }
            speechRecognizer = null;
        }
    }

    private void runJs(String script) {
        mainHandler.post(() -> {
            if (webView != null) webView.evaluateJavascript(script, null);
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_POST_NOTIFICATIONS) {
            notifyReminderPermissionChanged(true);
            return;
        }
        if (requestCode != REQUEST_RECORD_AUDIO || !waitingForPermission) return;
        waitingForPermission = false;
        if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            beginRecognition();
        } else {
            runJs("window.meliaNativeSpeechError && window.meliaNativeSpeechError(" +
                    JSONObject.quote("Microphone permission was denied. Enable it in Android settings and try again.") + ");");
        }
    }

    @Override
    protected void onDestroy() {
        releaseRecognizer();
        if (textToSpeech != null) {
            textToSpeech.stop();
            textToSpeech.shutdown();
            textToSpeech = null;
        }
        if (webView != null) {
            webView.removeJavascriptInterface("MeliaNativeBridge");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
