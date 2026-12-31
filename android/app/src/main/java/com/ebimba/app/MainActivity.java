package com.ebimba.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONObject;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.Locale;
import java.util.Map;
import java.util.Queue;

/**
 * e-BimBa Native Android Wrapper
 * Copyright (c) 2026 Dicky Rachmadi, S.Kom.
 *
 * Bulletproof 2-layer Native Indonesian Voice Engine:
 *   Layer 1: Android TextToSpeech (prefers com.google.android.tts id-ID, falls back to system default TTS)
 *   Layer 2: Online Google Indonesian TTS MP3 stream via MediaPlayer (works whenever WiFi/data is active)
 * Plus Android SpeechRecognizer (id-ID) and PrintManager (PDF Raport).
 */
public class MainActivity extends AppCompatActivity {

    private static final String TAG = "EBimbaVoice";
    private static final int REQ_RECORD_AUDIO = 1001;
    private static final String GOOGLE_TTS_PKG = "com.google.android.tts";

    private WebView webView;
    private TextToSpeech tts;
    private boolean ttsReady = false;
    private boolean ttsHasIndonesian = false;
    private boolean triedDefaultFallback = false;
    private String activeEngineLabel = "Memuat engine suara...";

    private MediaPlayer onlinePlayer;
    private final Queue<String> onlineQueue = new LinkedList<>();
    private boolean onlinePlaying = false;

    private SpeechRecognizer speechRecognizer;
    private String pendingSpeechLang = null;
    private long lastBackPressMs = 0L;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        initTTS(GOOGLE_TTS_PKG);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setTextZoom(100);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith("file://")) {
                    return false;
                }
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, request.getUrl());
                    startActivity(intent);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Tidak dapat membuka tautan eksternal", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                        request.grant(request.getResources());
                    }
                });
            }
        });

        webView.addJavascriptInterface(new TTSBridge(), "AndroidTTS");
        webView.addJavascriptInterface(new SpeechBridge(), "AndroidSpeech");
        webView.addJavascriptInterface(new PrintBridge(), "AndroidPrint");

        webView.loadUrl("file:///android_asset/www/index.html");
    }

    private void initTTS(String preferredPackage) {
        try {
            if (tts != null) {
                try {
                    tts.stop();
                    tts.shutdown();
                } catch (Exception ignored) {}
                tts = null;
            }
            ttsReady = false;
            ttsHasIndonesian = false;

            TextToSpeech.OnInitListener listener = status -> {
                if (status == TextToSpeech.SUCCESS && tts != null) {
                    configureTTSLanguage();
                } else {
                    Log.w(TAG, "TTS init failed for pkg=" + preferredPackage + ", status=" + status);
                    if (!triedDefaultFallback && preferredPackage != null) {
                        triedDefaultFallback = true;
                        activeEngineLabel = "Mencoba TTS bawaan perangkat...";
                        runOnUiThread(() -> initTTS(null));
                    } else {
                        ttsReady = false;
                        ttsHasIndonesian = false;
                        activeEngineLabel = "Online Google Voice (WiFi/Data)";
                    }
                }
            };

            if (preferredPackage != null && !preferredPackage.isEmpty()) {
                tts = new TextToSpeech(getApplicationContext(), listener, preferredPackage);
            } else {
                tts = new TextToSpeech(getApplicationContext(), listener);
            }
        } catch (Exception e) {
            Log.e(TAG, "initTTS exception", e);
            activeEngineLabel = "Online Google Voice (WiFi/Data)";
        }
    }

    private void configureTTSLanguage() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                tts.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build());
            }

            Locale idLocale = new Locale("id", "ID");
            int res = tts.setLanguage(idLocale);
            if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                res = tts.setLanguage(new Locale("id"));
            }
            if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
                ttsHasIndonesian = false;
                ttsReady = true;
                activeEngineLabel = "Online Google Voice (Bahasa ID offline belum ada)";
                Log.w(TAG, "Indonesian TTS data missing/unsupported, will use online Google TTS stream.");
            } else {
                ttsHasIndonesian = true;
                ttsReady = true;
                String eng = tts.getDefaultEngine();
                activeEngineLabel = GOOGLE_TTS_PKG.equals(eng)
                        ? "Google TTS Bahasa Indonesia (Aktif)"
                        : "TTS Sistem Bahasa Indonesia (Aktif)";
            }
        } catch (Exception e) {
            Log.e(TAG, "configureTTSLanguage error", e);
            ttsHasIndonesian = false;
            ttsReady = false;
            activeEngineLabel = "Online Google Voice (WiFi/Data)";
        }
    }

    private void stopOnlinePlayer() {
        onlineQueue.clear();
        onlinePlaying = false;
        if (onlinePlayer != null) {
            try {
                if (onlinePlayer.isPlaying()) onlinePlayer.stop();
                onlinePlayer.reset();
                onlinePlayer.release();
            } catch (Exception ignored) {}
            onlinePlayer = null;
        }
    }

    private void playOnlineGoogleTTS(String fullText) {
        runOnUiThread(() -> {
            stopOnlinePlayer();
            String cleaned = fullText.replaceAll("\\s+", " ").trim();
            if (cleaned.isEmpty()) return;

            // Split text into <= 160-char chunks at punctuation/spaces
            int start = 0;
            while (start < cleaned.length()) {
                int end = Math.min(start + 160, cleaned.length());
                if (end < cleaned.length()) {
                    int lastSpace = cleaned.lastIndexOf(' ', end);
                    if (lastSpace > start + 40) end = lastSpace;
                }
                onlineQueue.offer(cleaned.substring(start, end).trim());
                start = end;
            }
            playNextOnlineChunk();
        });
    }

    private void playNextOnlineChunk() {
        String chunk = onlineQueue.poll();
        if (chunk == null || chunk.isEmpty()) {
            onlinePlaying = false;
            return;
        }
        try {
            onlinePlaying = true;
            String encoded = URLEncoder.encode(chunk, StandardCharsets.UTF_8.name());
            String url = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=id&q=" + encoded;

            if (onlinePlayer != null) {
                try { onlinePlayer.release(); } catch (Exception ignored) {}
            }
            onlinePlayer = new MediaPlayer();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                onlinePlayer.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build());
            } else {
                onlinePlayer.setAudioStreamType(android.media.AudioManager.STREAM_MUSIC);
            }

            Map<String, String> headers = new HashMap<>();
            headers.put("User-Agent", "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36");
            headers.put("Referer", "https://translate.google.com/");
            onlinePlayer.setDataSource(getApplicationContext(), android.net.Uri.parse(url), headers);

            onlinePlayer.setOnPreparedListener(MediaPlayer::start);
            onlinePlayer.setOnCompletionListener(mp -> {
                try { mp.release(); } catch (Exception ignored) {}
                onlinePlayer = null;
                playNextOnlineChunk();
            });
            onlinePlayer.setOnErrorListener((mp, what, extra) -> {
                Log.w(TAG, "Online TTS MediaPlayer error what=" + what + " extra=" + extra);
                try { mp.release(); } catch (Exception ignored) {}
                onlinePlayer = null;
                onlinePlaying = false;
                // Last-resort fallback to native TTS even if non-Indonesian
                if (tts != null && ttsReady) {
                    try {
                        tts.speak(chunk, TextToSpeech.QUEUE_FLUSH, null, "ebimba_fb_" + System.currentTimeMillis());
                    } catch (Exception ignored) {}
                }
                return true;
            });
            onlinePlayer.prepareAsync();
        } catch (Exception e) {
            Log.e(TAG, "playNextOnlineChunk failed", e);
            onlinePlaying = false;
        }
    }

    private void beginSpeechRecognition(String lang) {
        runOnUiThread(() -> {
            if (!SpeechRecognizer.isRecognitionAvailable(this)) {
                sendSpeechCallback("", "not-available");
                return;
            }
            if (speechRecognizer != null) {
                speechRecognizer.destroy();
            }
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this);
            speechRecognizer.setRecognitionListener(new RecognitionListener() {
                @Override public void onReadyForSpeech(Bundle params) {}
                @Override public void onBeginningOfSpeech() {}
                @Override public void onRmsChanged(float rmsdB) {}
                @Override public void onBufferReceived(byte[] buffer) {}
                @Override public void onEndOfSpeech() {}

                @Override
                public void onError(int error) {
                    sendSpeechCallback("", "error-" + error);
                }

                @Override
                public void onResults(Bundle results) {
                    ArrayList<String> matches = results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    String first = (matches != null && !matches.isEmpty()) ? matches.get(0) : "";
                    sendSpeechCallback(first, null);
                }

                @Override
                public void onPartialResults(Bundle partialResults) {}
                @Override
                public void onEvent(int eventType, Bundle params) {}
            });

            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, (lang != null && !lang.isEmpty()) ? lang : "id-ID");
            intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3);
            speechRecognizer.startListening(intent);
        });
    }

    private void sendSpeechCallback(String text, String errorMsg) {
        runOnUiThread(() -> {
            String safeText = JSONObject.quote(text != null ? text : "");
            String safeErr = errorMsg != null ? JSONObject.quote(errorMsg) : "null";
            webView.evaluateJavascript(
                    "if(window.__onAndroidSpeechResult){window.__onAndroidSpeechResult(" + safeText + "," + safeErr + ");}",
                    null
            );
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_RECORD_AUDIO) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                beginSpeechRecognition(pendingSpeechLang != null ? pendingSpeechLang : "id-ID");
            } else {
                sendSpeechCallback("", "permission-denied");
            }
            pendingSpeechLang = null;
        }
    }

    @Override
    public void onBackPressed() {
        webView.evaluateJavascript("(window.__handleAndroidBack && window.__handleAndroidBack())", value -> {
            if ("true".equals(value)) {
                return;
            }
            long now = System.currentTimeMillis();
            if (now - lastBackPressMs < 2000) {
                finish();
            } else {
                lastBackPressMs = now;
                Toast.makeText(this, "Tekan sekali lagi untuk keluar dari e-BimBa", Toast.LENGTH_SHORT).show();
            }
        });
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) webView.onPause();
        stopOnlinePlayer();
        if (tts != null) {
            try { tts.stop(); } catch (Exception ignored) {}
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        stopOnlinePlayer();
        if (speechRecognizer != null) {
            speechRecognizer.destroy();
            speechRecognizer = null;
        }
        if (tts != null) {
            try {
                tts.stop();
                tts.shutdown();
            } catch (Exception ignored) {}
            tts = null;
        }
        super.onDestroy();
    }

    private class TTSBridge {
        @JavascriptInterface
        public boolean speak(String text, float rate, float pitch) {
            if (text == null || text.trim().isEmpty()) return false;
            final String clean = text.trim();

            // Prefer native offline Indonesian TTS when ready & Indonesian voice is installed
            if (tts != null && ttsReady && ttsHasIndonesian) {
                runOnUiThread(() -> {
                    stopOnlinePlayer();
                    try {
                        tts.setSpeechRate(Math.max(0.55f, Math.min(1.5f, rate)));
                        tts.setPitch(Math.max(0.75f, Math.min(1.45f, pitch)));
                        int result;
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                            Bundle params = new Bundle();
                            params.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, 1.0f);
                            result = tts.speak(clean, TextToSpeech.QUEUE_FLUSH, params, "ebimba_" + System.currentTimeMillis());
                        } else {
                            result = tts.speak(clean, TextToSpeech.QUEUE_FLUSH, null);
                        }
                        if (result == TextToSpeech.ERROR) {
                            Log.w(TAG, "Native TTS speak returned ERROR, falling back to online Google TTS.");
                            playOnlineGoogleTTS(clean);
                        }
                    } catch (Exception e) {
                        Log.e(TAG, "Native TTS exception, falling back to online", e);
                        playOnlineGoogleTTS(clean);
                    }
                });
                return true;
            }

            // Otherwise immediately stream Google Indonesian TTS (works over WiFi/mobile data)
            playOnlineGoogleTTS(clean);
            return true;
        }

        @JavascriptInterface
        public void speakOnline(String text) {
            if (text == null || text.trim().isEmpty()) return;
            runOnUiThread(() -> {
                if (tts != null) {
                    try { tts.stop(); } catch (Exception ignored) {}
                }
                playOnlineGoogleTTS(text.trim());
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                stopOnlinePlayer();
                if (tts != null) {
                    try { tts.stop(); } catch (Exception ignored) {}
                }
            });
        }

        @JavascriptInterface
        public String getStatus() {
            return activeEngineLabel;
        }

        @JavascriptInterface
        public boolean isReady() {
            return ttsReady && ttsHasIndonesian;
        }

        @JavascriptInterface
        public void openSettings() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent("com.android.settings.TTS_SETTINGS");
                    intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(intent);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Buka Pengaturan → Aksesibilitas → Text-to-Speech", Toast.LENGTH_LONG).show();
                }
            });
        }
    }

    private class SpeechBridge {
        @JavascriptInterface
        public void startListening(String lang) {
            if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO)
                    != PackageManager.PERMISSION_GRANTED) {
                pendingSpeechLang = lang;
                ActivityCompat.requestPermissions(
                        MainActivity.this,
                        new String[]{Manifest.permission.RECORD_AUDIO},
                        REQ_RECORD_AUDIO
                );
                return;
            }
            beginSpeechRecognition(lang);
        }

        @JavascriptInterface
        public void stopListening() {
            runOnUiThread(() -> {
                if (speechRecognizer != null) {
                    speechRecognizer.stopListening();
                }
            });
        }
    }

    private class PrintBridge {
        @JavascriptInterface
        public void printPage() {
            runOnUiThread(() -> {
                PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                if (printManager == null) return;
                String jobName = "Raport_e-BimBa";
                PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(jobName);
                printManager.print(jobName, adapter, new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .build());
            });
        }
    }
}
