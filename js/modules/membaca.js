/* =====================================================================
   Modul 1: MEMBACA — Kurikulum Lengkap biMBA AIUEO (8 Level)
   Lv 1: HV-AIUEO | Lv 2: HV-BDG KMPSY | Lv 3: HV-JLN TRC
   Lv 4: 4HVK     | Lv 5: 4HVS         | Lv 6: 5HVS
   Lv 7: B-1A..1C | Lv 8: B-2 / 4HKS (Kalimat Sederhana)
   ===================================================================== */

window.MembacaModule = (function () {
  function normalizeSpeech(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  }

  function buildItems(level) {
    const D = window.BIMBA_DATA;
    if (level === 1) {
      return D.HV_AIUEO.map((x) => ({
        code: 'HV-AIUEO',
        main: `${x.ch} ${x.ch.toLowerCase()}`,
        target: x.ch,
        emoji: x.emoji,
        sub: `${x.ch} untuk ${x.word}`,
        parts: [x.ch, x.word],
        spoken: `Huruf vokal ${x.phonetic}. ${x.song}`,
        matchKeywords: [x.ch.toLowerCase(), x.phonetic.toLowerCase(), x.word.toLowerCase()]
      }));
    }
    if (level === 2) {
      return D.HV_BDG.map((x) => ({
        code: 'HV-BDG KMPSY',
        main: `${x.ch} ${x.ch.toLowerCase()}`,
        target: x.ch,
        emoji: x.emoji,
        sub: `${x.ch} untuk ${x.word}`,
        parts: [x.ch, x.word],
        spoken: `Huruf verbal ${x.phonetic}. ${x.ch} untuk ${x.word.toLowerCase()}.`,
        matchKeywords: [x.ch.toLowerCase(), x.phonetic.toLowerCase(), x.word.toLowerCase()]
      }));
    }
    if (level === 3) {
      return D.HV_JLN.map((x) => ({
        code: 'HV-JLN TRC',
        main: `${x.ch} ${x.ch.toLowerCase()}`,
        target: x.ch,
        emoji: x.emoji,
        sub: `${x.ch} untuk ${x.word}`,
        parts: [x.ch, x.word],
        spoken: `Huruf verbal ${x.phonetic}. ${x.ch} untuk ${x.word.toLowerCase()}.`,
        matchKeywords: [x.ch.toLowerCase(), x.phonetic.toLowerCase(), x.word.toLowerCase()]
      }));
    }
    if (level === 4) {
      return D.WORDS_4HVK.map((x) => ({
        code: '4HVK',
        main: x.word,
        target: x.word,
        emoji: x.emoji,
        sub: `Pola Kembar: ${x.syllables.join(' - ')}`,
        parts: x.syllables,
        spoken: x.spell,
        matchKeywords: [x.word.toLowerCase()]
      }));
    }
    if (level === 5) {
      return D.pickRandom(D.WORDS_4HVS, 8).map((x) => ({
        code: '4HVS',
        main: x.word,
        target: x.word,
        emoji: x.emoji,
        sub: x.syllables.join(' - '),
        parts: x.syllables,
        spoken: x.spell,
        matchKeywords: [x.word.toLowerCase()]
      }));
    }
    if (level === 6) {
      return D.pickRandom(D.WORDS_5HVS, 8).map((x) => ({
        code: '5HVS',
        main: x.word,
        target: x.word,
        emoji: x.emoji,
        sub: x.syllables.join(' - '),
        parts: x.syllables,
        spoken: x.spell,
        matchKeywords: [x.word.toLowerCase()]
      }));
    }
    if (level === 7) {
      return D.pickRandom(D.SYLLABLES, 8).map((x) => ({
        code: 'B-1A/1C',
        main: x.text,
        target: x.text,
        emoji: x.emoji,
        sub: `Contoh: ${x.sample}`,
        parts: x.parts,
        spoken: `Eja pelan-pelan: ${x.spell}. Seperti ${x.sample.toLowerCase()}.`,
        matchKeywords: [x.text.toLowerCase(), x.sample.toLowerCase()]
      }));
    }
    return D.SENTENCES_4HKS.map((x) => ({
      code: 'B-2 / 4HKS',
      main: x.text,
      target: x.text,
      emoji: x.emoji,
      sub: 'Baca kalimat pendek dengan lancar!',
      parts: x.words,
      isSentence: true,
      spoken: x.text.toLowerCase(),
      matchKeywords: [normalizeSpeech(x.text)]
    }));
  }

  function start(container, level, onFinish) {
    const items = buildItems(level);
    let idx = 0;
    let passed = 0;
    const completedSet = new Set();
    let isListening = false;
    const startTs = Date.now();
    let activeCleanup = () => {};

    function matchesTarget(transcript, item) {
      const n = normalizeSpeech(transcript);
      if (!n) return false;
      if (item.isSentence) {
        const words = item.target.toLowerCase().split(' ');
        return words.filter((w) => n.includes(w)).length >= Math.ceil(words.length * 0.6);
      }
      return item.matchKeywords.some((kw) => n === kw || n.includes(kw));
    }

    function render() {
      activeCleanup();
      const item = items[idx];
      const settings = BimbaStorage.getSettings();
      const canMic = BimbaAudio.canRecognizeSpeech();
      const alreadyDone = completedSet.has(idx);
      const pct = Math.round((idx / items.length) * 100);

      container.innerHTML = `
        <div class="module-header">
          <div class="module-badge-pill"><span class="code-tag">${item.code}</span> Membaca</div>
          <div class="q-progress-wrap">
            <div class="q-progress-label">
              <span>Kartu ${idx + 1} / ${items.length}</span>
              <span>✅ ${passed}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="toggle-voice-bar">
          <span>🗣️ Voice Google (Baca Otomatis)</span>
          <button id="read-auto-toggle" class="switch-btn ${settings.autoRead ? 'on' : ''}">
            ${settings.autoRead ? 'AKTIF' : 'MATI'}
          </button>
        </div>

        <div class="stage-card">
          <div id="read-instr" class="instruction-banner">
            🔊 Tap kartu atau suku kata untuk mendengar!
          </div>

          <div id="read-hero" class="read-hero" role="button" tabindex="0">
            <div class="read-emoji">${item.emoji}</div>
            <div class="read-main-text ${item.isSentence ? 'sentence' : ''}">${item.main}</div>
            <div class="read-sub-label">${item.sub}</div>
          </div>

          <div class="syllable-row">
            ${item.parts.map((p, i) => `<button class="syllable-chip syl-c${i % 4}" data-part="${p}">${p}</button>`).join('')}
          </div>

          <div class="voice-controls-row">
            <button id="btn-listen" class="btn-3d btn-sky btn-sm">🔊 Dengar Suara</button>
            <button id="btn-mic" class="btn-3d btn-berry btn-sm mic-btn">🎤 ${canMic ? 'Ucapkan!' : 'Tes Voice'}</button>
            <button id="btn-read-done" class="btn-3d btn-mint btn-sm">${alreadyDone ? '⭐ Sudah Bisa!' : '✓ Sudah Baca!'}</button>
          </div>

          <div id="voice-feedback" class="voice-feedback-box ${alreadyDone ? 'ok' : ''}">
            ${alreadyDone
              ? '🌟 Hebat! Kartu ini sudah selesai dibaca.'
              : 'Tekan <b>Dengar Suara</b> untuk mendengar pelafalan Google, lalu ikuti dengan semangat!'}
          </div>
        </div>

        <div class="stage-nav">
          <button id="btn-prev" class="btn-3d btn-white btn-sm" ${idx === 0 ? 'disabled' : ''}>⬅️ Sebelumnya</button>
          <button id="btn-next" class="btn-3d btn-mango btn-sm">
            ${idx === items.length - 1 ? '🏁 Selesai!' : 'Lanjut ➡️'}
          </button>
        </div>
      `;

      const fb = container.querySelector('#voice-feedback');
      const micBtn = container.querySelector('#btn-mic');

      function markDone(customMsg) {
        if (!completedSet.has(idx)) {
          completedSet.add(idx);
          passed++;
        }
        const praise = BimbaAudio.praiseCorrect();
        fb.className = 'voice-feedback-box ok';
        fb.innerHTML = `🎉 ${customMsg || praise}`;
        container.querySelector('#btn-read-done').textContent = '⭐ Sudah Bisa!';
      }

      container.querySelector('#read-auto-toggle').addEventListener('click', () => {
        const next = !BimbaStorage.getSettings().autoRead;
        BimbaStorage.updateSettings({ autoRead: next, voiceEnabled: next ? true : BimbaStorage.getSettings().voiceEnabled });
        BimbaAudio.playPop();
        window.App.syncHeaderToggles();
        render();
      });

      const speakCard = () => {
        BimbaAudio.playPop();
        BimbaAudio.speak(item.spoken, { force: true, rate: item.isSentence ? 0.85 : 0.88 });
      };

      container.querySelector('#read-hero').addEventListener('click', speakCard);
      container.querySelector('#btn-listen').addEventListener('click', speakCard);
      container.querySelector('#read-instr').addEventListener('click', speakCard);

      container.querySelectorAll('.syllable-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          BimbaAudio.playPop();
          const txt = chip.getAttribute('data-part');
          BimbaAudio.speak(txt.length === 1 ? txt : txt.toLowerCase(), { force: true, rate: 0.82 });
        });
      });

      container.querySelector('#btn-read-done').addEventListener('click', () => markDone());

      micBtn.addEventListener('click', () => {
        if (!canMic) {
          fb.className = 'voice-feedback-box retry';
          fb.innerHTML = 'ℹ️ Mikrofon tidak tersedia. Dengarkan suara Google lalu tekan <b>Sudah Baca!</b> ya!';
          BimbaAudio.speak('Ayo ucapkan keras keras ya, lalu tekan tombol sudah baca.', { force: true });
          return;
        }
        if (isListening) {
          isListening = false;
          micBtn.classList.remove('listening');
          micBtn.textContent = '🎤 Ucapkan!';
          BimbaAudio.stopListening();
          return;
        }
        isListening = true;
        micBtn.classList.add('listening');
        micBtn.textContent = '🛑 Mendengarkan...';
        fb.className = 'voice-feedback-box';
        fb.innerHTML = `🎧 Silakan baca: <b>"${item.main}"</b>...`;

        const started = BimbaAudio.startListening((res) => {
          isListening = false;
          micBtn.classList.remove('listening');
          micBtn.textContent = '🎤 Ucapkan!';
          if (res.error) {
            fb.className = 'voice-feedback-box retry';
            fb.innerHTML = '🎤 Suara belum terdengar jelas. Coba lagi atau tekan <b>Sudah Baca!</b>';
            return;
          }
          const alts = res.alternatives && res.alternatives.length ? res.alternatives : [res.text];
          if (alts.some((a) => matchesTarget(a, item))) {
            markDone(`Kamu mengucapkan "<b>${res.text}</b>" — Hebat sekali!`);
          } else {
            BimbaAudio.praiseRetry(`Yuk ucapkan ${item.target} sekali lagi.`);
            fb.className = 'voice-feedback-box retry';
            fb.innerHTML = `Terdengar "<b>${res.text}</b>". Yuk coba ucapkan <b>${item.target}</b> lagi ya!`;
          }
        });

        if (!started) {
          isListening = false;
          micBtn.classList.remove('listening');
          micBtn.textContent = '🎤 Ucapkan!';
        }
      });

      container.querySelector('#btn-prev').addEventListener('click', () => {
        if (idx > 0) { BimbaAudio.playPop(); idx--; render(); }
      });

      container.querySelector('#btn-next').addEventListener('click', () => {
        BimbaAudio.playPop();
        if (idx < items.length - 1) {
          idx++;
          render();
        } else {
          onFinish({
            moduleId: 'membaca',
            level,
            durationSec: Math.round((Date.now() - startTs) / 1000),
            correct: Math.max(passed, 1),
            total: items.length
          });
        }
      });

      if (settings.autoRead && settings.voiceEnabled) {
        setTimeout(() => BimbaAudio.speak(item.spoken, { rate: 0.88 }), 250);
      }

      activeCleanup = () => {
        if (isListening) { BimbaAudio.stopListening(); isListening = false; }
      };
    }

    render();
    return () => activeCleanup();
  }

  return { start };
})();
