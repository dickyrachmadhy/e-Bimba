/* =====================================================================
   e-BimBa — Audio Engine:
   1. Google Indonesian TTS (Native AndroidTTS bridge -> Web Speech API)
   2. Speech Recognition (Native AndroidSpeech -> Web SpeechRecognition)
   3. Cheerful Children's Background Music (Web Audio API Xylophone)
   4. Tactile Playful SFX (Pop, Correct, Wrong, Sparkle, Fanfare)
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

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 1.0;
      masterGain.connect(audioCtx.destination);

      musicGain = audioCtx.createGain();
      musicGain.gain.value = BimbaStorage.getSettings().musicVolume || 0.22;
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
    // Priority: Google Bahasa Indonesia -> any id-ID -> any id
    selectedVoice =
      voices.find((v) => /google/i.test(v.name) && /^id/i.test(v.lang)) ||
      voices.find((v) => /bahasa indonesia/i.test(v.name)) ||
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

  function duckMusic(active) {
    isDucking = active;
    if (!musicGain || !audioCtx) return;
    const base = BimbaStorage.getSettings().musicVolume || 0.22;
    const target = active ? Math.min(0.05, base * 0.25) : base;
    try {
      musicGain.gain.cancelScheduledValues(audioCtx.currentTime);
      musicGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.08);
    } catch (e) {}
  }

  function speak(text, opts = {}) {
    const settings = BimbaStorage.getSettings();
    if (!settings.voiceEnabled && !opts.force) return;
    if (!text) return;

    const rate = opts.rate || 0.9;
    const pitch = opts.pitch || 1.12;

    stopSpeaking();
    duckMusic(true);

    if (hasNativeTTS()) {
      try {
        window.AndroidTTS.speak(String(text), Number(rate), Number(pitch));
        // Auto-unduck after rough speech duration
        const ms = Math.min(7000, Math.max(1200, text.length * 85));
        setTimeout(() => duckMusic(false), ms);
        return;
      } catch (e) {
        console.warn('AndroidTTS fallback:', e);
      }
    }

    if (!('speechSynthesis' in window)) {
      duckMusic(false);
      return;
    }

    try {
      loadBestVoice();
      const utter = new SpeechSynthesisUtterance(String(text));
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
        duckMusic(false);
        if (typeof opts.onEnd === 'function') opts.onEnd();
      };
      window.speechSynthesis.speak(utter);
    } catch (e) {
      duckMusic(false);
    }
  }

  function stopSpeaking() {
    if (hasNativeTTS()) {
      try { window.AndroidTTS.stop(); } catch (e) {}
    }
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    duckMusic(false);
  }

  function getVoiceLabel() {
    if (hasNativeTTS()) return 'Google TTS Android (Aktif)';
    if (selectedVoice) return selectedVoice.name;
    if ('speechSynthesis' in window) return 'Bahasa Indonesia (Browser)';
    return 'Suara belum tersedia di perangkat ini';
  }

  /* ---------- Personalized Praise Helpers ---------- */
  function childName() {
    const p = BimbaStorage.getActiveProfile();
    return p ? p.name : 'Sayang';
  }

  function praiseCorrect() {
    const msg = window.BIMBA_DATA.pickRandom(window.BIMBA_DATA.PRAISE_CORRECT).replace('{name}', childName());
    playCorrect();
    speak(msg, { pitch: 1.16, rate: 0.94 });
    return msg;
  }

  function praiseRetry() {
    const msg = window.BIMBA_DATA.pickRandom(window.BIMBA_DATA.PRAISE_RETRY).replace('{name}', childName());
    playWrong();
    speak(msg, { pitch: 1.05, rate: 0.92 });
    return msg;
  }

  function praiseComplete() {
    const msg = window.BIMBA_DATA.pickRandom(window.BIMBA_DATA.PRAISE_COMPLETE).replace('{name}', childName());
    playFanfare();
    speak(msg, { pitch: 1.14, rate: 0.92 });
    return msg;
  }

  /* ---------- Speech Recognition (Voice Practice for Membaca) ---------- */
  function canRecognizeSpeech() {
    return (
      (typeof window.AndroidSpeech !== 'undefined' && typeof window.AndroidSpeech.startListening === 'function') ||
      'SpeechRecognition' in window ||
      'webkitSpeechRecognition' in window
    );
  }

  // Native Android callback hook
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
    duckMusic(true);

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
          for (let i = 0; i < res.length; i++) {
            alternatives.push(res[i].transcript);
          }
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
  // Sunny preschool melody in C major (frequencies in Hz, 0 = rest)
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

  function playNote(freq, dur, type = 'triangle', gainPeak = 0.25, targetNode = musicGain) {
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
        // Twinkling xylophone tone + soft overtone sparkle
        playNote(m, 0.24, 'sine', 0.28, musicGain);
        playNote(m * 2, 0.12, 'triangle', 0.05, musicGain);
      }
      if (b) {
        playNote(b, 0.34, 'triangle', 0.16, musicGain);
      }
      musicStep++;
    }, 300); // ~100 BPM cheerful eighth-note bounce
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setMusicVolume(vol) {
    const v = Math.max(0.05, Math.min(0.6, Number(vol) || 0.22));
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
