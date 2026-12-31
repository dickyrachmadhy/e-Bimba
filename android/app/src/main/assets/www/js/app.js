/* =====================================================================
   e-BimBa — Main App Controller
   Onboarding, Home Dashboard, Level Selector, Profile & Audio Settings,
   Celebration Confetti Overlay, and Android WebView Back-Button Hook
   ===================================================================== */

window.App = (function () {
  const screenRoot = document.getElementById('screen-root');
  const topBar = document.getElementById('top-bar');
  const btnHome = document.getElementById('btn-home');
  const modalRoot = document.getElementById('modal-root');
  const celebRoot = document.getElementById('celebration-root');
  const toastEl = document.getElementById('toast');

  let currentScreen = 'onboarding'; // 'onboarding' | 'home' | 'module' | 'raport'
  let activeModuleCleanup = null;
  let toastTimer = null;

  function toast(msg, ms = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
  }

  function syncHeaderToggles() {
    const s = BimbaStorage.getSettings();
    const p = BimbaStorage.getActiveProfile();

    const voiceBtn = document.getElementById('btn-voice-toggle');
    const voiceIcon = document.getElementById('voice-icon');
    if (voiceBtn) {
      voiceBtn.classList.toggle('voice-on', s.voiceEnabled);
      voiceBtn.classList.toggle('voice-off', !s.voiceEnabled);
      voiceIcon.textContent = s.voiceEnabled ? '🗣️' : '🔇';
    }

    const musicBtn = document.getElementById('btn-music-toggle');
    const musicIcon = document.getElementById('music-icon');
    if (musicBtn) {
      musicBtn.classList.toggle('music-on', s.musicEnabled);
      musicBtn.classList.toggle('music-off', !s.musicEnabled);
      musicIcon.textContent = s.musicEnabled ? '🎵' : '🔕';
    }

    if (p) {
      document.getElementById('top-avatar').textContent = p.avatar;
      document.getElementById('top-name').textContent = p.name;
      document.getElementById('top-age').textContent = `${p.age} Tahun`;
      document.getElementById('top-stars').textContent = p.totalStars || 0;
    }
  }

  function cleanupModule() {
    if (typeof activeModuleCleanup === 'function') {
      try { activeModuleCleanup(); } catch (e) {}
      activeModuleCleanup = null;
    }
    BimbaAudio.stopListening();
    BimbaAudio.stopSpeaking();
  }

  /* ---------- Screen 1: Onboarding (Nama & Usia Anak) ---------- */
  function renderOnboarding(isAddingNew = false) {
    cleanupModule();
    currentScreen = isAddingNew ? 'add-profile' : 'onboarding';
    topBar.classList.add('hidden');

    const D = window.BIMBA_DATA;
    const savedProfiles = BimbaStorage.getProfiles();
    let chosenAge = 4;
    let chosenAvatar = D.AVATARS[0];

    screenRoot.innerHTML = `
      <div class="card onboarding-card">
        <div class="mascot-wrap">${D.mascotSVG()}</div>
        <span class="brand-badge">PAUD • PRE-SEKOLAH • BIMBA</span>
        <h1 class="brand-title">e-BimBa</h1>
        <p class="brand-sub">Belajar sambil bermain ceria bersama suara Google yang ramah!</p>

        <form id="onboarding-form" autocomplete="off">
          <div class="form-group">
            <label class="form-label" for="child-name-input">👶 Nama Panggilan Anak</label>
            <input id="child-name-input" class="form-input" type="text" placeholder="Contoh: Arka / Naila" maxlength="24" required />
          </div>

          <div class="form-group">
            <label class="form-label">🎂 Usia Anak</label>
            <div class="age-chips">
              ${[2, 3, 4, 5, 6]
                .map(
                  (a) => `
                <button type="button" class="age-chip ${a === chosenAge ? 'active' : ''}" data-age="${a}">
                  <span>${a === 6 ? '6+' : a}</span>
                  <small>Thn</small>
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">🌟 Pilih Sahabat Avatar</label>
            <div class="avatar-picker">
              ${D.AVATARS.map(
                (av, i) => `
                <button type="button" class="avatar-option ${i === 0 ? 'active' : ''}" data-avatar="${av}">${av}</button>`
              ).join('')}
            </div>
          </div>

          <button type="submit" class="btn-3d btn-mint btn-block">
            🚀 Mulai Belajar Ceria!
          </button>

          ${isAddingNew
            ? `<button type="button" id="btn-cancel-add" class="btn-3d btn-white btn-sm btn-block" style="margin-top:10px;">⬅️ Kembali</button>`
            : ''}
        </form>

        ${!isAddingNew && savedProfiles.length
          ? `
          <div class="existing-profiles">
            <div style="font-size:12.5px;font-weight:800;color:#64748B;">Atau lanjutkan profil tersimpan:</div>
            <div class="profile-chip-row">
              ${savedProfiles
                .map(
                  (p) =>
                    `<button class="saved-profile-chip" data-switch="${p.id}">${p.avatar} ${p.name} (${p.age}th)</button>`
                )
                .join('')}
            </div>
          </div>`
          : ''}

        <div class="onboarding-tip">
          <span>🔊</span>
          <span>Dilengkapi Suara Google Bahasa Indonesia & Musik Ceria Anak</span>
        </div>
      </div>
    `;

    screenRoot.querySelectorAll('.age-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenAge = Number(btn.getAttribute('data-age'));
        screenRoot.querySelectorAll('.age-chip').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        BimbaAudio.unlock();
        BimbaAudio.playPop();
      });
    });

    screenRoot.querySelectorAll('.avatar-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenAvatar = btn.getAttribute('data-avatar');
        screenRoot.querySelectorAll('.avatar-option').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        BimbaAudio.unlock();
        BimbaAudio.playPop();
      });
    });

    screenRoot.querySelectorAll('[data-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        BimbaAudio.unlock();
        BimbaStorage.switchProfile(btn.getAttribute('data-switch'));
        goHome(true);
      });
    });

    const cancelBtn = screenRoot.querySelector('#btn-cancel-add');
    if (cancelBtn) cancelBtn.addEventListener('click', () => goHome(false));

    screenRoot.querySelector('#onboarding-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = screenRoot.querySelector('#child-name-input');
      const name = input.value.trim();
      if (!name) {
        toast('Yuk isi nama panggilan anak dulu ya! 😊');
        input.focus();
        return;
      }
      BimbaAudio.unlock();
      BimbaAudio.playFanfare();
      BimbaStorage.createProfile({ name, age: chosenAge, avatar: chosenAvatar });
      goHome(true);
    });
  }

  /* ---------- Screen 2: Home Dashboard ---------- */
  function goHome(withGreeting = false) {
    cleanupModule();
    const p = BimbaStorage.getActiveProfile();
    if (!p) {
      renderOnboarding(false);
      return;
    }

    currentScreen = 'home';
    topBar.classList.remove('hidden');
    btnHome.classList.add('hidden');
    syncHeaderToggles();

    const D = window.BIMBA_DATA;
    const a = BimbaStorage.getAnalytics();
    const targetMin = D.dailyTargetMinutes(p.age);
    const goalPct = Math.min(100, Math.round((a.todayMinutes / targetMin) * 100));
    const recLevel = D.recommendedLevel(p.age, 'membaca');
    const totalLevelsAll = D.MODULES.reduce((acc, m) => acc + m.levels.length, 0);

    screenRoot.innerHTML = `
      <div class="hero-banner">
        <div id="hero-mascot" class="hero-mascot" title="Sentuh Bimbi!">${D.mascotSVG('mascot-svg')}</div>
        <div class="hero-text">
          <h2 class="hero-greeting">Halo, ${p.name}! 👋</h2>
          <p class="hero-sub">Ayo bermain sambil belajar seru hari ini!</p>
          <div class="hero-badges">
            <span class="mini-badge">🔥 Streak ${a.streak} hari</span>
            <span class="mini-badge">🎯 Level Ideal: Lv ${recLevel}</span>
          </div>
        </div>
      </div>

      <div class="daily-goal-card">
        <div class="daily-goal-icon">${goalPct >= 100 ? '🏆' : '⏰'}</div>
        <div class="daily-goal-body">
          <div class="daily-goal-title">
            <span>Target Belajar Hari Ini</span>
            <span style="color:#059669;">${a.todayMinutes} / ${targetMin} menit</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${goalPct}%"></div>
          </div>
        </div>
      </div>

      <div class="section-heading">
        <span>🎮 Pilih Metode Belajar</span>
        <span class="hint">5 Modul • ${totalLevelsAll} Tahap biMBA</span>
      </div>

      <div class="modules-grid">
        ${D.MODULES.map((m) => {
          const stars = BimbaStorage.getModuleTotalStars(m.id);
          const maxStars = m.levels.length * 3;
          return `
            <button class="module-card ${m.colorClass} ${m.fullSpan ? 'full-span' : ''}" data-module="${m.id}">
              <div class="module-icon">${m.icon}</div>
              <div class="module-info">
                <div class="module-num">Modul ${m.num} • ${m.levels.length} Lv</div>
                <div class="module-title">${m.title}</div>
                <div class="module-desc">${m.subtitle}</div>
                ${m.hasVoiceBadge ? `<span class="voice-chip">🎤 Aktifkan Voice</span>` : ''}
                <div class="module-meta">⭐ ${stars}/${maxStars} Bintang</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <button id="btn-open-raport" class="raport-cta">
        <span class="raport-cta-icon">📋</span>
        <div style="flex:1;">
          <div class="raport-cta-title">Raport Hasil Belajar & Intensitas</div>
          <div class="raport-cta-sub">Lihat nilai, grafik belajar 7 hari, lencana & cetak PDF</div>
        </div>
        <span style="font-size:20px;font-weight:900;color:#D97706;">➡️</span>
      </button>

      <div class="parent-footer">
        <button id="btn-open-settings" class="btn-3d btn-white btn-sm">⚙️ Suara</button>
        <button id="btn-open-profiles" class="btn-3d btn-white btn-sm">👨‍👧 Profil</button>
        <button id="btn-open-about" class="btn-3d btn-white btn-sm">ℹ️ Tentang</button>
      </div>
      <div id="home-copyright" class="mini-copyright" role="button" tabindex="0">
        © 2026 <b>Dicky Rachmadi, S.Kom.</b> • e-BimBa v1.1.0
      </div>
    `;

    screenRoot.querySelector('#hero-mascot').addEventListener('click', () => {
      BimbaAudio.unlock();
      BimbaAudio.playPop();
      const svg = screenRoot.querySelector('#hero-mascot .mascot-svg');
      if (svg) {
        svg.classList.remove('happy');
        void svg.offsetWidth;
        svg.classList.add('happy');
      }
      BimbaAudio.speak(`Semangat belajar ya, ${p.name}! Aku Bimbi siap menemani kamu bermain!`, { force: true });
    });

    screenRoot.querySelectorAll('.module-card').forEach((card) => {
      card.addEventListener('click', () => {
        BimbaAudio.unlock();
        BimbaAudio.playPop();
        openLevelPicker(card.getAttribute('data-module'));
      });
    });

    screenRoot.querySelector('#btn-open-raport').addEventListener('click', () => {
      BimbaAudio.unlock();
      BimbaAudio.playPop();
      openRaport();
    });

    screenRoot.querySelector('#btn-open-settings').addEventListener('click', () => {
      BimbaAudio.unlock();
      BimbaAudio.playPop();
      openSettingsModal();
    });

    screenRoot.querySelector('#btn-open-profiles').addEventListener('click', () => {
      BimbaAudio.unlock();
      BimbaAudio.playPop();
      openProfileModal();
    });

    screenRoot.querySelector('#btn-open-about').addEventListener('click', () => {
      BimbaAudio.unlock();
      BimbaAudio.playPop();
      openAbout();
    });

    screenRoot.querySelector('#home-copyright').addEventListener('click', () => {
      BimbaAudio.unlock();
      BimbaAudio.playPop();
      openAbout();
    });

    if (withGreeting) {
      setTimeout(() => {
        BimbaAudio.speak(`Halo ${p.name}! Selamat datang di e-BimBa. Yuk pilih permainan belajar favoritmu!`, { rate: 0.92 });
      }, 350);
    }
  }

  /* ---------- Level Picker Modal ---------- */
  function openLevelPicker(moduleId) {
    const mod = window.BIMBA_DATA.MODULES.find((m) => m.id === moduleId);
    if (!mod) return;
    const p = BimbaStorage.getActiveProfile();
    const rec = window.BIMBA_DATA.recommendedLevel(p ? p.age : 4, mod.id);

    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">${mod.icon} ${mod.title}</h3>
          <button class="icon-btn" id="modal-close" aria-label="Tutup">✖️</button>
        </div>
        <p style="margin:0 0 12px;font-size:13px;font-weight:700;color:#64748B;">
          Kurikulum biMBA AIUEO (${mod.levels.length} level) untuk <b>${p.name}</b> (${p.age} tahun):
        </p>
        <div class="level-list">
          ${mod.levels
            .map((lv) => {
              const best = BimbaStorage.getLevelBest(mod.id, lv.id);
              const starsStr = best ? '⭐'.repeat(best.stars) + '☆'.repeat(3 - best.stars) : '☆☆☆';
              const isRec = lv.id === rec;
              return `
                <button class="level-item ${isRec ? 'recommended' : ''}" data-lv="${lv.id}">
                  <div class="level-num" style="background:${mod.accent}">${lv.id}</div>
                  <div class="level-info">
                    <div class="level-title">
                      ${lv.code ? `<span class="code-tag">${lv.code}</span>` : ''}${lv.title}
                      ${isRec ? `<span class="level-rec-tag">Cocok Usia</span>` : ''}
                    </div>
                    <div class="level-desc">${lv.desc}</div>
                  </div>
                  <div class="level-stars">${starsStr}</div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
    modalRoot.classList.remove('hidden');

    modalRoot.querySelector('#modal-close').addEventListener('click', closeModal);
    modalRoot.addEventListener('click', onBackdropClose);
    modalRoot.querySelectorAll('.level-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lv = Number(btn.getAttribute('data-lv'));
        closeModal();
        BimbaAudio.playPop();
        startModule(mod.id, lv);
      });
    });
  }

  function startModule(moduleId, level) {
    cleanupModule();
    currentScreen = 'module';
    topBar.classList.remove('hidden');
    btnHome.classList.remove('hidden');

    const map = {
      membaca: window.MembacaModule,
      menulis: window.MenulisModule,
      berhitung: window.BerhitungModule,
      mencocokan: window.MencocokanModule,
      merangkai: window.MerangkaiModule
    };
    const mod = map[moduleId];
    if (!mod) return goHome(false);

    activeModuleCleanup = mod.start(screenRoot, level, (result) => {
      const entry = BimbaStorage.recordSession(result);
      syncHeaderToggles();
      showCelebration(moduleId, level, entry);
    });
  }

  function openRaport() {
    cleanupModule();
    currentScreen = 'raport';
    topBar.classList.remove('hidden');
    btnHome.classList.remove('hidden');
    window.RaportScreen.render(screenRoot);
  }

  function openAbout() {
    cleanupModule();
    currentScreen = 'about';
    topBar.classList.remove('hidden');
    btnHome.classList.remove('hidden');
    window.AboutScreen.render(screenRoot);
  }

  /* ---------- Celebration Overlay ---------- */
  function showCelebration(moduleId, level, entry) {
    const p = BimbaStorage.getActiveProfile();
    const praise = BimbaAudio.praiseComplete();
    const modInfo = window.BIMBA_DATA.MODULES.find((m) => m.id === moduleId);
    const starsHtml = '⭐'.repeat(entry.stars) + '☆'.repeat(3 - entry.stars);
    const hasNext = modInfo ? level < modInfo.levels.length : false;

    // Generate confetti pieces
    const colors = ['#F43F5E', '#FBBF24', '#34D399', '#38BDF8', '#A78BFA', '#FB923C'];
    let confetti = '';
    for (let i = 0; i < 36; i++) {
      const left = Math.random() * 100;
      const delay = Math.random() * 0.9;
      const dur = 2.0 + Math.random() * 1.4;
      const col = colors[i % colors.length];
      confetti += `<div class="confetti-piece" style="left:${left}vw;background:${col};animation-delay:${delay}s;animation-duration:${dur}s;transform:rotate(${Math.random() * 360}deg)"></div>`;
    }

    celebRoot.innerHTML = `
      ${confetti}
      <div class="celebration-card">
        <div class="mascot-wrap">${window.BIMBA_DATA.mascotSVG('mascot-svg happy')}</div>
        <div class="celeb-stars">${starsHtml}</div>
        <h2 class="celeb-title">Level ${level} Selesai!</h2>
        <p class="celeb-praise">${praise}</p>
        <div class="celeb-stats">
          <div class="celeb-stat"><strong>${entry.accuracy}%</strong>Capaian</div>
          <div class="celeb-stat"><strong>+${entry.stars} ⭐</strong>Bintang</div>
          <div class="celeb-stat"><strong>${Math.max(1, Math.round(entry.durationSec / 60))} mnt</strong>Durasi</div>
        </div>
        <div class="celeb-btns">
          ${hasNext
            ? `<button id="celeb-next" class="btn-3d btn-mint btn-block">🚀 Lanjut ke Level ${level + 1}</button>`
            : `<button id="celeb-raport" class="btn-3d btn-mango btn-block">📋 Lihat Raport ${p.name}</button>`}
          <button id="celeb-retry" class="btn-3d btn-sky btn-sm btn-block">🔁 Main Ulang ${modInfo ? modInfo.title : ''}</button>
          <button id="celeb-home" class="btn-3d btn-white btn-sm btn-block">🏠 Kembali ke Menu Utama</button>
        </div>
      </div>
    `;
    celebRoot.classList.remove('hidden');

    const closeCeleb = () => {
      celebRoot.classList.add('hidden');
      celebRoot.innerHTML = '';
    };

    const nextBtn = celebRoot.querySelector('#celeb-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        closeCeleb();
        BimbaAudio.playPop();
        startModule(moduleId, level + 1);
      });
    }
    const rapBtn = celebRoot.querySelector('#celeb-raport');
    if (rapBtn) {
      rapBtn.addEventListener('click', () => {
        closeCeleb();
        BimbaAudio.playPop();
        openRaport();
      });
    }
    celebRoot.querySelector('#celeb-retry').addEventListener('click', () => {
      closeCeleb();
      BimbaAudio.playPop();
      startModule(moduleId, level);
    });
    celebRoot.querySelector('#celeb-home').addEventListener('click', () => {
      closeCeleb();
      BimbaAudio.playPop();
      goHome(false);
    });
  }

  /* ---------- Settings Modal ---------- */
  function openSettingsModal() {
    const s = BimbaStorage.getSettings();
    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">⚙️ Suara & Musik</h3>
          <button class="icon-btn" id="modal-close" aria-label="Tutup">✖️</button>
        </div>

        <div class="setting-row">
          <span>🗣️ Suara Google (Pujian & Bacaan)</span>
          <button id="set-voice" class="switch-btn ${s.voiceEnabled ? 'on' : ''}">${s.voiceEnabled ? 'AKTIF' : 'MATI'}</button>
        </div>
        <div class="setting-row">
          <span>🌐 Paksa Suara Google Online (WiFi)</span>
          <button id="set-online" class="switch-btn ${s.preferOnlineVoice ? 'on' : ''}">${s.preferOnlineVoice ? 'AKTIF' : 'AUTO'}</button>
        </div>
        <div class="setting-row">
          <span>📖 Baca Otomatis Saat Buka Kartu</span>
          <button id="set-auto" class="switch-btn ${s.autoRead ? 'on' : ''}">${s.autoRead ? 'AKTIF' : 'MATI'}</button>
        </div>
        <div class="setting-row">
          <span>🎵 Musik Ceria Anak (Backsound)</span>
          <button id="set-music" class="switch-btn ${s.musicEnabled ? 'on' : ''}">${s.musicEnabled ? 'AKTIF' : 'MATI'}</button>
        </div>
        <div class="setting-row" style="flex-direction:column;align-items:stretch;gap:6px;">
          <div style="display:flex;justify-content:space-between;">
            <span>🔊 Volume Musik Latar</span>
            <span id="vol-label">${Math.round(s.musicVolume * 100)}%</span>
          </div>
          <input id="set-vol" type="range" min="5" max="55" value="${Math.round(s.musicVolume * 100)}" style="width:100%;" />
        </div>
        <div class="setting-row">
          <span>✨ Efek Suara (Pop & Bintang)</span>
          <button id="set-sfx" class="switch-btn ${s.sfxEnabled ? 'on' : ''}">${s.sfxEnabled ? 'AKTIF' : 'MATI'}</button>
        </div>

        <div id="voice-engine-label" style="margin-top:12px;padding:10px 12px;border-radius:14px;background:#F0F9FF;font-size:12px;font-weight:700;color:#0369A1;">
          Engine Suara: <b>${BimbaAudio.getVoiceLabel()}</b>
        </div>

        <button id="btn-test-voice" class="btn-3d btn-sky btn-sm btn-block" style="margin-top:12px;">
          🔊 Tes Suara Pujian Google
        </button>
        ${BimbaAudio.hasNativeTTS()
          ? `<button id="btn-tts-settings" class="btn-3d btn-white btn-sm btn-block" style="margin-top:8px;">
              🛠️ Buka Pengaturan Suara (TTS) HP
            </button>`
          : ''}
      </div>
    `;
    modalRoot.classList.remove('hidden');

    modalRoot.querySelector('#modal-close').addEventListener('click', closeModal);
    modalRoot.addEventListener('click', onBackdropClose);

    modalRoot.querySelector('#set-voice').addEventListener('click', (e) => {
      const next = !BimbaStorage.getSettings().voiceEnabled;
      BimbaStorage.updateSettings({ voiceEnabled: next });
      e.currentTarget.classList.toggle('on', next);
      e.currentTarget.textContent = next ? 'AKTIF' : 'MATI';
      syncHeaderToggles();
    });
    modalRoot.querySelector('#set-online').addEventListener('click', (e) => {
      const next = !BimbaStorage.getSettings().preferOnlineVoice;
      BimbaStorage.updateSettings({ preferOnlineVoice: next, voiceEnabled: true });
      e.currentTarget.classList.toggle('on', next);
      e.currentTarget.textContent = next ? 'AKTIF' : 'AUTO';
      modalRoot.querySelector('#voice-engine-label').innerHTML = `Engine Suara: <b>${BimbaAudio.getVoiceLabel()}</b>`;
      syncHeaderToggles();
      BimbaAudio.speak(next ? 'Mode suara Google online aktif!' : 'Mode suara otomatis aktif!', { force: true });
    });
    modalRoot.querySelector('#set-auto').addEventListener('click', (e) => {
      const next = !BimbaStorage.getSettings().autoRead;
      BimbaStorage.updateSettings({ autoRead: next });
      e.currentTarget.classList.toggle('on', next);
      e.currentTarget.textContent = next ? 'AKTIF' : 'MATI';
    });
    modalRoot.querySelector('#set-music').addEventListener('click', (e) => {
      const next = !BimbaStorage.getSettings().musicEnabled;
      BimbaStorage.updateSettings({ musicEnabled: next });
      e.currentTarget.classList.toggle('on', next);
      e.currentTarget.textContent = next ? 'AKTIF' : 'MATI';
      if (next) BimbaAudio.startMusic();
      else BimbaAudio.stopMusic();
      syncHeaderToggles();
    });
    modalRoot.querySelector('#set-sfx').addEventListener('click', (e) => {
      const next = !BimbaStorage.getSettings().sfxEnabled;
      BimbaStorage.updateSettings({ sfxEnabled: next });
      e.currentTarget.classList.toggle('on', next);
      e.currentTarget.textContent = next ? 'AKTIF' : 'MATI';
    });
    modalRoot.querySelector('#set-vol').addEventListener('input', (e) => {
      const v = Number(e.target.value) / 100;
      modalRoot.querySelector('#vol-label').textContent = `${e.target.value}%`;
      BimbaAudio.setMusicVolume(v);
    });
    modalRoot.querySelector('#btn-test-voice').addEventListener('click', () => {
      const p = BimbaStorage.getActiveProfile();
      BimbaAudio.speak(`Halo ${p ? p.name : 'Sayang'}! Hebat sekali, ayo semangat belajar di e-BimBa ya!`, { force: true });
    });
    const ttsSetBtn = modalRoot.querySelector('#btn-tts-settings');
    if (ttsSetBtn) {
      ttsSetBtn.addEventListener('click', () => {
        BimbaAudio.openDeviceTTSSettings();
      });
    }
  }

  /* ---------- Profile Switcher / Editor Modal ---------- */
  function openProfileModal() {
    const profiles = BimbaStorage.getProfiles();
    const active = BimbaStorage.getActiveProfile();
    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">👨‍👧 Profil Anak</h3>
          <button class="icon-btn" id="modal-close" aria-label="Tutup">✖️</button>
        </div>
        <div class="level-list" style="margin-bottom:14px;">
          ${profiles
            .map(
              (p) => `
            <div class="level-item ${active && p.id === active.id ? 'recommended' : ''}" data-pick="${p.id}" style="cursor:pointer;">
              <div style="font-size:32px;">${p.avatar}</div>
              <div class="level-info">
                <div class="level-title">${p.name} ${active && p.id === active.id ? '<span class="level-rec-tag">Aktif</span>' : ''}</div>
                <div class="level-desc">Usia ${p.age} Tahun • ⭐ ${p.totalStars} Bintang</div>
              </div>
              <button class="icon-btn btn-edit-prof" data-edit="${p.id}" title="Edit">✏️</button>
            </div>`
            )
            .join('')}
        </div>
        <button id="btn-add-child" class="btn-3d btn-mint btn-sm btn-block">➕ Tambah Profil Anak Baru</button>
      </div>
    `;
    modalRoot.classList.remove('hidden');

    modalRoot.querySelector('#modal-close').addEventListener('click', closeModal);
    modalRoot.addEventListener('click', onBackdropClose);

    modalRoot.querySelectorAll('[data-pick]').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.btn-edit-prof')) return;
        BimbaStorage.switchProfile(row.getAttribute('data-pick'));
        closeModal();
        goHome(true);
      });
    });

    modalRoot.querySelectorAll('.btn-edit-prof').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openEditProfile(btn.getAttribute('data-edit'));
      });
    });

    modalRoot.querySelector('#btn-add-child').addEventListener('click', () => {
      closeModal();
      renderOnboarding(true);
    });
  }

  function openEditProfile(profileId) {
    const p = BimbaStorage.getProfiles().find((x) => x.id === profileId);
    if (!p) return;
    let age = p.age;
    let avatar = p.avatar;
    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h3 class="modal-title">✏️ Edit Profil</h3>
          <button class="icon-btn" id="modal-close" aria-label="Tutup">✖️</button>
        </div>
        <div class="form-group">
          <label class="form-label">Nama Anak</label>
          <input id="edit-name" class="form-input" value="${p.name}" maxlength="24" />
        </div>
        <div class="form-group">
          <label class="form-label">Usia Anak</label>
          <div class="age-chips">
            ${[2, 3, 4, 5, 6]
              .map(
                (a) => `<button type="button" class="age-chip ${a === age || (a === 6 && age >= 6) ? 'active' : ''}" data-age="${a}"><span>${a === 6 ? '6+' : a}</span><small>Thn</small></button>`
              )
              .join('')}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Avatar</label>
          <div class="avatar-picker">
            ${window.BIMBA_DATA.AVATARS.map(
              (av) => `<button type="button" class="avatar-option ${av === avatar ? 'active' : ''}" data-avatar="${av}">${av}</button>`
            ).join('')}
          </div>
        </div>
        <button id="btn-save-edit" class="btn-3d btn-mint btn-block">💾 Simpan Perubahan</button>
      </div>
    `;
    modalRoot.querySelector('#modal-close').addEventListener('click', closeModal);
    modalRoot.querySelectorAll('.age-chip').forEach((b) => {
      b.addEventListener('click', () => {
        age = Number(b.getAttribute('data-age'));
        modalRoot.querySelectorAll('.age-chip').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
      });
    });
    modalRoot.querySelectorAll('.avatar-option').forEach((b) => {
      b.addEventListener('click', () => {
        avatar = b.getAttribute('data-avatar');
        modalRoot.querySelectorAll('.avatar-option').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
      });
    });
    modalRoot.querySelector('#btn-save-edit').addEventListener('click', () => {
      const name = modalRoot.querySelector('#edit-name').value.trim();
      if (!name) return toast('Nama tidak boleh kosong');
      BimbaStorage.updateProfile(p.id, { name, age, avatar });
      closeModal();
      syncHeaderToggles();
      if (currentScreen === 'home') goHome(false);
      else if (currentScreen === 'raport') openRaport();
      toast('Profil berhasil diperbarui! ✨');
    });
  }

  function showConfirm(title, message, onYes) {
    modalRoot.innerHTML = `
      <div class="modal-card" style="text-align:center;">
        <h3 class="modal-title" style="margin-bottom:8px;">${title}</h3>
        <p style="font-size:14px;font-weight:700;color:#475569;margin:0 0 18px;">${message}</p>
        <div style="display:flex;gap:10px;">
          <button id="conf-no" class="btn-3d btn-white btn-sm" style="flex:1;">Batal</button>
          <button id="conf-yes" class="btn-3d btn-berry btn-sm" style="flex:1;">Ya, Lanjut</button>
        </div>
      </div>
    `;
    modalRoot.classList.remove('hidden');
    modalRoot.querySelector('#conf-no').addEventListener('click', closeModal);
    modalRoot.querySelector('#conf-yes').addEventListener('click', () => {
      closeModal();
      onYes();
    });
  }

  function closeModal() {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
    modalRoot.removeEventListener('click', onBackdropClose);
  }

  function onBackdropClose(e) {
    if (e.target === modalRoot) closeModal();
  }

  /* ---------- Top Bar Wireup ---------- */
  btnHome.addEventListener('click', () => {
    BimbaAudio.playPop();
    goHome(false);
  });

  document.getElementById('top-profile-pill').addEventListener('click', () => {
    BimbaAudio.unlock();
    BimbaAudio.playPop();
    openProfileModal();
  });

  document.getElementById('btn-voice-toggle').addEventListener('click', () => {
    BimbaAudio.unlock();
    const next = !BimbaStorage.getSettings().voiceEnabled;
    BimbaStorage.updateSettings({ voiceEnabled: next });
    if (!next) BimbaAudio.stopSpeaking();
    else BimbaAudio.speak('Suara Google aktif!', { force: true });
    syncHeaderToggles();
    toast(next ? '🗣️ Suara Google diaktifkan' : '🔇 Suara Google dimatikan');
  });

  document.getElementById('btn-music-toggle').addEventListener('click', () => {
    BimbaAudio.unlock();
    const next = !BimbaStorage.getSettings().musicEnabled;
    BimbaStorage.updateSettings({ musicEnabled: next });
    if (next) BimbaAudio.startMusic();
    else BimbaAudio.stopMusic();
    syncHeaderToggles();
    toast(next ? '🎵 Musik ceria anak diputar!' : '🔕 Musik latar dimatikan');
  });

  /* ---------- Android Hardware Back Button Bridge ---------- */
  window.__handleAndroidBack = function () {
    if (!modalRoot.classList.contains('hidden')) {
      closeModal();
      return true;
    }
    if (!celebRoot.classList.contains('hidden')) {
      celebRoot.classList.add('hidden');
      celebRoot.innerHTML = '';
      goHome(false);
      return true;
    }
    if (currentScreen === 'module' || currentScreen === 'raport' || currentScreen === 'about' || currentScreen === 'add-profile') {
      goHome(false);
      return true;
    }
    return false;
  };

  /* ---------- Boot ---------- */
  function init() {
    // Register Service Worker only on HTTP(S)
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    // Unlock audio gracefully on first touch anywhere
    document.addEventListener('pointerdown', () => BimbaAudio.unlock(), { once: true });

    const active = BimbaStorage.getActiveProfile();
    if (active) {
      goHome(false);
    } else {
      renderOnboarding(false);
    }
  }

  init();

  return {
    toast,
    syncHeaderToggles,
    showConfirm,
    goHome
  };
})();
