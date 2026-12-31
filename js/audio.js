/* =====================================================================
   e-BimBa — Audio Engine v2.0 (Bulletproof 3-Layer Indonesian Voice)
   1. Native Android TTS (Google TTS id-ID / Default TTS -> Online MP3 Stream)
   2. Web Speech API (Browser Indonesian Google voice preference)
   3. Online Google Translate Indonesian TTS Audio fallback (Browser WiFi)
   4. Cheerful Children's Background Music (Web Audio API Xylophone)
   5. Playful SFX (Pop, Correct, Wrong, Sparkle, Fanfare, Stamp)
   ===================================================================== */

window.BimbaAudio = (function () {
  let audioCtx = null;
  let musicTimer = null;
  let musicStep = 0;
  let musicPlaying = false;
  let isDucking = false;
  let masterGain = null;
  let musicGain = null;
  let selectedVoice = null;
  let speechCallback = null;
  let activeRecognition = null;
  let webOnlineAudio = null;
  let duckTimer = null;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 1.0;
      masterGain.connect(audioCtx.destination);

      musicGain = audioCtx.createGain();
      musicGain.gain.value = BimbaStorage.getSettings().musicVolume || 0.18;
      musicGain.connect(masterGain);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  /* ---------- Google Indonesian Voice Selection (Web fallback) ---------- */
  function loadBestVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return;
    selectedVoice =
      voices.find((v) => /google/i.test(v.name) && /^id/i.test(v.lang)) ||
      voices.find((v) => /bahasa indonesia|damayanti|gadis|ardi/i.test(v.name)) ||
      voices.find((v) => /^id[-_]ID/i.test(v.lang)) ||
      voices.find((v) => /^id/i.test(v.lang)) ||
      null;
  }

  if ('speechSynthesis' in window) {
    loadBestVoice();
    window.speechSynthesis.onvoiceschanged = loadBestVoice;
  }

  function hasNativeTTS() {
    return typeof window.AndroidTTS !== 'undefined' && typeof window.AndroidTTS.speak === 'function';
  }

  function duckMusic(active, autoReleaseMs = 0) {
    if (duckTimer) {
      clearTimeout(duckTimer);
      duckTimer = null;
    }
    isDucking = active;
    if (!musicGain || !audioCtx) return;
    const base = BimbaStorage.getSettings().musicVolume || 0.18;
    const target = active ? Math.min(0.04, base * 0.2) : base;
    try {
      musicGain.gain.cancelScheduledValues(audioCtx.currentTime);
      musicGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.08);
    } catch (e) {}
    if (active && autoReleaseMs > 0) {
      duckTimer = setTimeout(() => duckMusic(false), autoReleaseMs);
    }
  }

  function stopWebOnlineAudio() {
    if (webOnlineAudio) {
      try {
        webOnlineAudio.pause();
        webOnlineAudio.src = '';
      } catch (e) {}
      webOnlineAudio = null;
    }
  }

  function playWebOnlineTTS(text, onEnd) {
    stopWebOnlineAudio();
    const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    if (!clean) {
      duckMusic(false);
      if (onEnd) onEnd();
      return;
    }
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=id&q=${encodeURIComponent(clean)}`;
      const audio = new Audio(url);
      audio.volume = 1.0;
      webOnlineAudio = audio;
      audio.onended = () => {
        webOnlineAudio = null;
        duckMusic(false);
        if (onEnd) onEnd();
      };
      audio.onerror = () => {
        webOnlineAudio = null;
        duckMusic(false);
        if (onEnd) onEnd();
      };
      audio.play().catch(() => {
        webOnlineAudio = null;
        duckMusic(false);
        if (onEnd) onEnd();
      });
    } catch (e) {
      duckMusic(false);
      if (onEnd) onEnd();
    }
  }

  function speak(text, opts = {}) {
    const settings = BimbaStorage.getSettings();
    if (!settings.voiceEnabled && !opts.force) return;
    const clean = String(text || '').trim();
    if (!clean) return;

    const rate = opts.rate || 0.9;
    const pitch = opts.pitch || 1.1;
    const estMs = Math.min(8500, Math.max(1500, clean.length * 85));

    stopSpeaking();
    duckMusic(true, estMs);

    // Layer 1: Native Android Bridge (handles offline TTS + automatic MediaPlayer Google MP3 stream fallback)
    if (hasNativeTTS()) {
      try {
        const useOnlineOnly = settings.preferOnlineVoice && typeof window.AndroidTTS.speakOnline === 'function';
        if (useOnlineOnly) {
          window.AndroidTTS.speakOnline(clean);
          return;
        }
        const ok = window.AndroidTTS.speak(clean, Number(rate), Number(pitch));
        if (ok !== false) return;
      } catch (e) {
        console.warn('AndroidTTS error:', e);
      }
      if (typeof window.AndroidTTS.speakOnline === 'function') {
        try {
          window.AndroidTTS.speakOnline(clean);
          return;
        } catch (e) {}
      }
    }

    // Layer 2: Browser preference (if user chose Online Google Voice explicitly)
    if (settings.preferOnlineVoice) {
      playWebOnlineTTS(clean, opts.onEnd);
      return;
    }

    // Layer 3: Web Speech API (Desktop / Chrome Mobile)
    if ('speechSynthesis' in window) {
      try {
        loadBestVoice();
        const utter = new SpeechSynthesisUtterance(clean);
        utter.lang = 'id-ID';
        utter.rate = rate;
        utter.pitch = pitch;
        utter.volume = 1.0;
        if (selectedVoice) utter.voice = selectedVoice;
        utter.onend = () => {
          duckMusic(false);
          if (typeof opts.onEnd === 'function') opts.onEnd();
        };
        utter.onerror = () => {
          // If Web Speech failed (common on WebView/mobile), fall back to online Google TTS MP3
          playWebOnlineTTS(clean, opts.onEnd);
        };
        window.speechSynthesis.speak(utter);
        return;
      } catch (e) {}
    }

    // Final Layer: Online Google MP3 stream
    playWebOnlineTTS(clean, opts.onEnd);
  }

  function stopSpeaking() {
    stopWebOnlineAudio();
    if (hasNativeTTS()) {
      try { window.AndroidTTS.stop(); } catch (e) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    duckMusic(false);
  }

  function getVoiceLabel() {
    const settings = BimbaStorage.getSettings();
    if (hasNativeTTS()) {
      if (settings.preferOnlineVoice) return 'Online Google Voice (WiFi/Data)';
      try {
        if (typeof window.AndroidTTS.getStatus === 'function') {
          return window.AndroidTTS.getStatus();
        }
      } catch (e) {}
      return 'Android TTS (Otomatis + Online Fallback)';
    }
    if (settings.preferOnlineVoice) return 'Online Google Voice (Streaming)';
    if (selectedVoice) return selectedVoice.name;
    if ('speechSynthesis' in window) return 'Bahasa Indonesia (Browser + Online Fallback)';
    return 'Online Google Voice (Streaming)';
  }

  function openDeviceTTSSettings() {
    if (hasNativeTTS() && typeof window.AndroidTTS.openSettings === 'function') {
      try {
        window.AndroidTTS.openSettings();
        return true;
      } catch (e) {}
    }
    return false;
  }

  /* ---------- Personalized Praise & Info Helpers ---------- */
  function childName() {
    const p = BimbaStorage.getActiveProfile();
    return p ? p.name : 'Sayang';
  }

  function praiseCorrect(extraText) {
    const msg = window.BIMBA_DATA.pickRandom(window.BIMBA_DATA.PRAISE_CORRECT).replace('{name}', childName());
    playCorrect();
    speak(extraText ? `${msg} ${extraText}` : msg, { pitch: 1.15, rate: 0.94 });
    return msg;
  }

  function praiseRetry(hint) {
    const msg = window.BIMBA_DATA.pickRandom(window.BIMBA_DATA.PRAISE_RETRY).replace('{name}', childName());
    playWrong();
    speak(hint ? `${msg} ${hint}` : msg, { pitch: 1.06, rate: 0.92 });
    return msg;
  }

  function praiseComplete(moduleTitle) {
    const msg = window.BIMBA_DATA.pickRandom(window.BIMBA_DATA.PRAISE_COMPLETE).replace('{name}', childName());
    playFanfare();
    const full = moduleTitle ? `${msg} Modul ${moduleTitle} selesai!` : msg;
    speak(full, { pitch: 1.14, rate: 0.92 });
    return msg;
  }

  /* ---------- Speech Recognition (Voice Practice) ---------- */
  function canRecognizeSpeech() {
    return (
      (typeof window.AndroidSpeech !== 'undefined' && typeof window.AndroidSpeech.startListening === 'function') ||
      'SpeechRecognition' in window ||
      'webkitSpeechRecognition' in window
    );
  }

  window.__onAndroidSpeechResult = function (text, errorMsg) {
    duckMusic(false);
    if (speechCallback) {
      const cb = speechCallback;
      speechCallback = null;
      cb({ text: text || '', error: errorMsg || null });
    }
  };

  function startListening(onResult) {
    stopSpeaking();
    stopListening();
    duckMusic(true, 10000);

    if (typeof window.AndroidSpeech !== 'undefined' && typeof window.AndroidSpeech.startListening === 'function') {
      speechCallback = onResult;
      try {
        window.AndroidSpeech.startListening('id-ID');
        return true;
      } catch (e) {
        duckMusic(false);
        return false;
      }
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      duckMusic(false);
      return false;
    }

    try {
      const rec = new SR();
      rec.lang = 'id-ID';
      rec.interimResults = false;
      rec.maxAlternatives = 3;
      activeRecognition = rec;

      rec.onresult = (event) => {
        const res = event.results && event.results[0];
        let alternatives = [];
        if (res) {
          for (let i = 0; i < res.length; i++) alternatives.push(res[i].transcript);
        }
        activeRecognition = null;
        duckMusic(false);
        onResult({ text: alternatives[0] || '', alternatives, error: null });
      };
      rec.onerror = (ev) => {
        activeRecognition = null;
        duckMusic(false);
        onResult({ text: '', alternatives: [], error: ev.error || 'mic-error' });
      };
      rec.onend = () => {
        activeRecognition = null;
        duckMusic(false);
      };
      rec.start();
      return true;
    } catch (e) {
      duckMusic(false);
      return false;
    }
  }

  function stopListening() {
    if (activeRecognition) {
      try { activeRecognition.abort(); } catch (e) {}
      activeRecognition = null;
    }
    if (typeof window.AndroidSpeech !== 'undefined' && typeof window.AndroidSpeech.stopListening === 'function') {
      try { window.AndroidSpeech.stopListening(); } catch (e) {}
    }
    speechCallback = null;
    duckMusic(false);
  }

  /* ---------- Cheerful Kids Backsound (Marimba/Xylophone Synth) ---------- */
  const MELODY = [
    523.25, 659.25, 783.99, 659.25,  698.46, 880.00, 783.99, 0,
    587.33, 783.99, 659.25, 523.25,  587.33, 659.25, 523.25, 0,
    659.25, 783.99, 880.00, 783.99,  698.46, 659.25, 587.33, 0,
    523.25, 587.33, 659.25, 783.99,  659.25, 587.33, 523.25, 0
  ];
  const BASS = [
    261.63, 0, 196.00, 0,  174.61, 0, 196.00, 0,
    293.66, 0, 196.00, 0,  261.63, 0, 196.00, 0,
    261.63, 0, 196.00, 0,  174.61, 0, 196.00, 0,
    261.63, 0, 293.66, 0,  196.00, 0, 261.63, 0
  ];

  function playNote(freq, dur, type = 'triangle', gainPeak = 0.22, targetNode = musicGain) {
    const ctx = ensureCtx();
    if (!ctx || !targetNode || !freq) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(targetNode);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function startMusic() {
    if (!BimbaStorage.getSettings().musicEnabled) return;
    const ctx = ensureCtx();
    if (!ctx || musicPlaying) return;
    musicPlaying = true;
    duckMusic(isDucking);

    musicTimer = setInterval(() => {
      if (!musicPlaying || !BimbaStorage.getSettings().musicEnabled) {
        stopMusic();
        return;
      }
      const m = MELODY[musicStep % MELODY.length];
      const b = BASS[musicStep % BASS.length];
      if (m) {
        playNote(m, 0.24, 'sine', 0.25, musicGain);
        playNote(m * 2, 0.12, 'triangle', 0.04, musicGain);
      }
      if (b) playNote(b, 0.34, 'triangle', 0.14, musicGain);
      musicStep++;
    }, 300);
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setMusicVolume(vol) {
    const v = Math.max(0.05, Math.min(0.55, Number(vol) || 0.18));
    BimbaStorage.updateSettings({ musicVolume: v });
    if (musicGain && audioCtx && !isDucking) {
      musicGain.gain.setTargetAtTime(v, audioCtx.currentTime, 0.05);
    }
  }

  /* ---------- Playful SFX ---------- */
  function sfxAllowed() {
    return BimbaStorage.getSettings().sfxEnabled;
  }

  function playPop() {
    if (!sfxAllowed()) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.08);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function playCorrect() {
    if (!sfxAllowed()) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => playNote(f, 0.22, 'triangle', 0.22, masterGain), idx * 75);
    });
  }

  function playWrong() {
    if (!sfxAllowed()) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    playNote(300, 0.18, 'sine', 0.16, masterGain);
    setTimeout(() => playNote(240, 0.25, 'sine', 0.14, masterGain), 120);
  }

  function playFanfare() {
    if (!sfxAllowed()) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
    const delays = [0, 95, 190, 290, 390, 500];
    notes.forEach((f, idx) => {
      setTimeout(() => playNote(f, idx === notes.length - 1 ? 0.55 : 0.16, 'triangle', 0.24, masterGain), delays[idx]);
    });
  }

  function playSparkle() {
    if (!sfxAllowed()) return;
    const ctx = ensureCtx();
    if (!ctx) return;
    const f = 900 + Math.random() * 600;
    playNote(f, 0.07, 'sine', 0.06, masterGain);
  }

  function unlock() {
    ensureCtx();
    if (BimbaStorage.getSettings().musicEnabled && !musicPlaying) {
      startMusic();
    }
  }

  return {
    unlock,
    speak,
    stopSpeaking,
    getVoiceLabel,
    openDeviceTTSSettings,
    hasNativeTTS,
    praiseCorrect,
    praiseRetry,
    praiseComplete,
    canRecognizeSpeech,
    startListening,
    stopListening,
    startMusic,
    stopMusic,
    setMusicVolume,
    playPop,
    playCorrect,
    playWrong,
    playFanfare,
    playSparkle
  };
})();
