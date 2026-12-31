/* =====================================================================
   e-BimBa — Halaman Tentang Aplikasi (About Apps)
   Berisi detail sistem, arsitektur pembelajaran, serta identitas &
   hak cipta resmi developer: Dicky Rachmadi, S.Kom.
   ===================================================================== */

window.AboutScreen = (function () {
  const DEV = {
    name: 'Dicky Rachmadi, S.Kom.',
    waDisplay: '087775760360',
    waUrl: 'https://wa.me/6287775760360',
    igHandle: '@dicky.rachmadhy97',
    igUrl: 'https://www.instagram.com/dicky.rachmadhy97',
    version: '1.1.0',
    year: '2026'
  };

  function render(container) {
    const voiceEngine = BimbaAudio.getVoiceLabel();
    const isAndroidApp = typeof window.AndroidTTS !== 'undefined';

    container.innerHTML = `
      <div class="about-card">
        <div class="about-hero">
          <img src="./assets/icon-192.png" alt="Logo e-BimBa" class="about-logo" />
          <div class="about-badge">VERSI ${DEV.version} • BUILD ${DEV.year}</div>
          <h2 class="about-title">e-BimBa</h2>
          <p class="about-tagline">Electronic Bimbingan Belajar Anak Pre-Sekolah</p>
          <p class="about-desc">
            Aplikasi bermain sambil belajar interaktif untuk membantu anak usia prasekolah
            (PAUD / TK) menguasai dasar <b>Membaca, Menulis, Berhitung, Mencocokan Gambar,</b>
            dan <b>Merangkai Huruf/Kata</b> dengan panduan suara Google Bahasa Indonesia yang ramah serta penuh pujian.
          </p>
        </div>

        <div class="about-section-title">⚙️ Detail Sistem & Teknologi</div>
        <div class="spec-list">
          <div class="spec-row">
            <span class="spec-key">Nama Aplikasi</span>
            <span class="spec-val">e-BimBa v${DEV.version}</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">Mode Berjalan</span>
            <span class="spec-val">${isAndroidApp ? 'Android Native APK' : 'Web / PWA Offline'}</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">Platform Target</span>
            <span class="spec-val">Android 7.0+ (API 24–34) & PWA</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">Engine Suara (TTS)</span>
            <span class="spec-val">${voiceEngine}</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">Voice Recognition</span>
            <span class="spec-val">SpeechRecognizer / Web Speech (id-ID)</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">Musik & Efek Suara</span>
            <span class="spec-val">Web Audio API Synth (100% Offline)</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">Penyimpanan Data</span>
            <span class="spec-val">LocalStorage (Aman di Perangkat)</span>
          </div>
          <div class="spec-row">
            <span class="spec-key">Sistem Raport</span>
            <span class="spec-val">PAUD/Bimba (BSB, BSH, MB, BB) + PDF</span>
          </div>
        </div>

        <div class="about-section-title">📚 Ringkasan Kurikulum biMBA (5 Modul • 34 Level)</div>
        <div class="about-modules-list">
          ${window.BIMBA_DATA.MODULES.map(
            (m) => `
            <div class="about-mod-chip">
              <span>${m.icon}</span>
              <div>
                <strong>${m.num}. ${m.title}</strong>
                <small>${m.subtitle} • ${m.levels.length} Level</small>
              </div>
            </div>
          `
          ).join('')}
        </div>

        <div class="about-section-title">👨‍💻 Pengembang & Hak Cipta (Copyright)</div>
        <div class="dev-card">
          <div class="dev-avatar">👨‍💻</div>
          <div class="dev-name">${DEV.name}</div>
          <div class="dev-role">System Designer & Software Developer</div>

          <div class="dev-contacts">
            <a class="contact-btn wa" href="${DEV.waUrl}" target="_blank" rel="noopener noreferrer">
              <span class="c-icon">💬</span>
              <span class="c-info">
                <small>WhatsApp</small>
                <strong>${DEV.waDisplay}</strong>
              </span>
              <span class="c-arrow">↗</span>
            </a>

            <a class="contact-btn ig" href="${DEV.igUrl}" target="_blank" rel="noopener noreferrer">
              <span class="c-icon">📸</span>
              <span class="c-info">
                <small>Instagram</small>
                <strong>${DEV.igHandle}</strong>
              </span>
              <span class="c-arrow">↗</span>
            </a>
          </div>

          <button id="btn-copy-wa" class="btn-3d btn-white btn-sm btn-block" style="margin-top:10px;">
            📋 Salin Nomor WhatsApp (${DEV.waDisplay})
          </button>

          <div class="copyright-box">
            <strong>© ${DEV.year} ${DEV.name}</strong>
            <div>Hak Cipta Dilindungi Undang-Undang (All Rights Reserved).</div>
            <div style="margin-top:4px;opacity:0.85;">
              Seluruh desain, alur pembelajaran, kode sumber, serta aset sistem aplikasi
              <b>e-BimBa</b> merupakan karya hak cipta resmi milik <b>${DEV.name}</b>.
            </div>
          </div>
        </div>
      </div>

      <button id="btn-about-home" class="btn-3d btn-sky btn-block" style="margin-top:4px;">
        🏠 Kembali ke Menu Utama
      </button>
    `;

    container.querySelector('#btn-copy-wa').addEventListener('click', async () => {
      BimbaAudio.playPop();
      try {
        await navigator.clipboard.writeText(DEV.waDisplay);
        window.App.toast(`Nomor WA ${DEV.waDisplay} berhasil disalin! 📋`);
      } catch (e) {
        window.App.toast(`WhatsApp Developer: ${DEV.waDisplay}`);
      }
    });

    container.querySelector('#btn-about-home').addEventListener('click', () => {
      BimbaAudio.playPop();
      window.App.goHome(false);
    });
  }

  return { render, DEV };
})();
