/* =====================================================================
   Raport Hasil Belajar & Analisis Intensitas Pembelajaran e-BimBa
   Lengkap dengan Predikat PAUD/Bimba (BSB, BSH, MB, BB), Grafik 7 Hari,
   Catatan Perkembangan Otomatis, Lencana, Bacakan Suara, Bagikan & Cetak!
   ===================================================================== */

window.RaportScreen = (function () {
  function formatDateID() {
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const d = new Date();
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function buildTeacherNote(analytics) {
    const name = analytics.profile.name;
    const age = analytics.profile.age;
    if (analytics.totalSessions === 0) {
      return `Halo Ayah/Bunda! ${name} (usia ${age} tahun) baru saja bergabung di e-BimBa. Yuk mulai dari 1 modul bermain sambil belajar selama 10–15 menit hari ini agar perkembangan ${name} mulai tercatat!`;
    }
    const practiced = analytics.moduleStats.filter((m) => m.sessions > 0);
    const strongest = practiced.slice().sort((a, b) => b.avgAccuracy - a.avgAccuracy)[0];
    const notTried = analytics.moduleStats.filter((m) => m.sessions === 0);
    const weakest = practiced.slice().sort((a, b) => a.avgAccuracy - b.avgAccuracy)[0];

    let text = `${name} menunjukkan semangat belajar yang sangat baik dengan predikat <b>${analytics.overallGrade}</b> (${analytics.avgAccuracy}% rata-rata capaian). `;
    if (strongest) {
      text += `Kemampuan paling menonjol saat ini ada pada aspek <b>${strongest.title}</b> (${strongest.avgAccuracy}%). `;
    }
    if (notTried.length > 0) {
      text += `Untuk keseimbangan tumbuh kembang, yuk ajak ${name} mencoba modul <b>${notTried[0].title}</b> berikutnya! `;
    } else if (weakest && weakest.id !== strongest.id && weakest.avgAccuracy < 80) {
      text += `Latihan ringan bersama orang tua pada aspek <b>${weakest.title}</b> akan membuat ${name} semakin percaya diri! `;
    }
    const target = window.BIMBA_DATA.dailyTargetMinutes(age);
    text += `Rekomendasi intensitas usia ${age} tahun: <b>${target} menit/hari</b> sambil bermain ceria tanpa tekanan.`;
    return text;
  }

  function buildShareText(a) {
    const lines = [
      `📘 *RAPORT HASIL BELAJAR e-BimBa*`,
      `Nama: ${a.profile.name} (${a.profile.age} Tahun)`,
      `Tanggal: ${formatDateID()}`,
      `Predikat: ${a.overallGrade} (${a.avgAccuracy}%)`,
      `Total Bintang: ⭐ ${a.totalStars}`,
      `Intensitas: ${a.intensityStatus} (${a.totalMinutes} menit, Streak ${a.streak} hari)`,
      ``,
      `*Capaian 5 Aspek:*`
    ];
    a.moduleStats.forEach((m) => {
      lines.push(`${m.icon} ${m.title}: ${m.predikat.code} (${m.avgAccuracy}% • Lv ${m.highestLevel}/${m.totalLevels})`);
    });
    return lines.join('\n');
  }

  function render(container) {
    const a = BimbaStorage.getAnalytics();
    if (!a) return;
    const maxMin = Math.max(5, ...a.last7.map((d) => d.minutes));
    const targetMin = window.BIMBA_DATA.dailyTargetMinutes(a.profile.age);
    const noteHtml = buildTeacherNote(a);

    container.innerHTML = `
      <div class="raport-paper">
        <div class="raport-header">
          <img src="./assets/icon-192.png" alt="Logo e-BimBa" class="raport-logo" />
          <div>
            <h2 class="raport-title">RAPORT HASIL BELAJAR</h2>
            <div class="raport-subtitle">e-BimBa Pre-Sekolah • ${formatDateID()}</div>
          </div>
        </div>

        <div class="raport-student-box">
          <div class="raport-student-left">
            <div class="raport-student-avatar">${a.profile.avatar}</div>
            <div>
              <div class="raport-student-name">${a.profile.name}</div>
              <div class="raport-student-meta">Usia ${a.profile.age} Tahun • ${a.totalSessions} Sesi Belajar</div>
            </div>
          </div>
          <div class="raport-grade-badge">
            <small>Predikat</small>
            <span>${a.overallGrade}</span>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-box">
            <div class="kpi-icon">⭐</div>
            <div class="kpi-val">${a.totalStars}</div>
            <div class="kpi-lbl">Bintang</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-icon">🎯</div>
            <div class="kpi-val">${a.avgAccuracy}%</div>
            <div class="kpi-lbl">Capaian</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-icon">⏱️</div>
            <div class="kpi-val">${a.totalMinutes}m</div>
            <div class="kpi-lbl">Total Durasi</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-icon">🔥</div>
            <div class="kpi-val">${a.streak}h</div>
            <div class="kpi-lbl">Streak Aktif</div>
          </div>
        </div>

        <div class="raport-section-title">📊 Capaian 5 Aspek Pembelajaran</div>
        ${a.moduleStats
          .map(
            (m) => `
          <div class="aspect-row">
            <div class="aspect-top">
              <span>${m.icon} ${m.title}</span>
              <span class="predikat-pill pred-${m.predikat.code}">${m.predikat.code} • ${m.predikat.label}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${m.sessions ? m.avgAccuracy : 0}%; background:${m.accent};"></div>
            </div>
            <div class="aspect-meta">
              <span>Level ${m.highestLevel}/${m.totalLevels} • ${m.sessions} sesi • ${m.minutes} mnt</span>
              <span>⭐ ${m.stars}/${m.maxStars} &nbsp;(${m.avgAccuracy}%)</span>
            </div>
          </div>
        `
          )
          .join('')}

        <div class="raport-section-title">📈 Intensitas Pembelajaran (7 Hari Terakhir)</div>
        <div class="intensity-box">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:800;color:#0369A1;">
            <span>Status: ${a.intensityStatus}</span>
            <span>Target: ${targetMin} mnt/hari</span>
          </div>
          <div class="bar-chart">
            ${a.last7
              .map((d) => {
                const h = d.minutes ? Math.max(12, Math.round((d.minutes / maxMin) * 76)) : 5;
                return `
                  <div class="bar-col">
                    <span class="bar-val">${d.minutes ? d.minutes + 'm' : ''}</span>
                    <div class="bar-rect ${d.isToday ? 'today' : ''}" style="height:${h}px"></div>
                    <span class="bar-day">${d.day}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
          <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#475569;margin-top:6px;">
            <span>Aktif minggu ini: <b>${a.activeDays7}/7 hari</b></span>
            <span>Rata-rata sesi: <b>${a.avgDurationMin} mnt</b></span>
          </div>
        </div>

        <div class="raport-section-title">💌 Catatan Perkembangan Bimbi</div>
        <div class="note-box">${noteHtml}</div>

        <div class="raport-section-title">🏅 Koleksi Lencana Prestasi</div>
        <div class="badges-grid">
          ${a.earnedBadges
            .map(
              (b) => `
            <div class="badge-item ${b.unlocked ? '' : 'locked'}" title="${b.desc}">
              <div class="b-icon">${b.icon}</div>
              <div>${b.name}</div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="legend-note">
          Keterangan Predikat PAUD/Bimba: <b>BSB</b> Berkembang Sangat Baik (≥85%) • <b>BSH</b> Berkembang Sesuai Harapan (70–84%) • <b>MB</b> Mulai Berkembang (45–69%) • <b>BB</b> Belum Berkembang / Belum Dicoba
        </div>
        <div class="legend-note" style="margin-top:6px;padding-top:6px;border-top:1.5px dashed #E2E8F0;color:#64748B;">
          © 2026 <b>e-BimBa</b> • Developed by <b>Dicky Rachmadi, S.Kom.</b> • WA: 087775760360
        </div>
      </div>

      <div class="raport-actions no-print">
        <button id="btn-read-raport" class="btn-3d btn-sky btn-sm">🗣️ Bacakan Pujian</button>
        <button id="btn-print-raport" class="btn-3d btn-mango btn-sm">🖨️ Cetak / PDF</button>
        <button id="btn-share-raport" class="btn-3d btn-mint btn-sm">📤 Bagikan Raport</button>
        <button id="btn-reset-raport" class="btn-3d btn-white btn-sm">🗑️ Reset Nilai</button>
      </div>
    `;

    container.querySelector('#btn-read-raport').addEventListener('click', () => {
      BimbaAudio.playPop();
      const spoken = `Halo ${a.profile.name}! Raport belajar kamu sangat membanggakan. Predikatmu saat ini adalah ${a.overallGrade}, dengan total ${a.totalStars} bintang dan capaian rata-rata ${a.avgAccuracy} persen. Terus semangat bermain sambil belajar di e-BimBa ya, anak hebat!`;
      BimbaAudio.speak(spoken, { force: true, rate: 0.9, pitch: 1.12 });
    });

    container.querySelector('#btn-print-raport').addEventListener('click', () => {
      BimbaAudio.playPop();
      if (typeof window.AndroidPrint !== 'undefined' && typeof window.AndroidPrint.printPage === 'function') {
        try {
          window.AndroidPrint.printPage();
          return;
        } catch (e) {}
      }
      window.print();
    });

    container.querySelector('#btn-share-raport').addEventListener('click', async () => {
      BimbaAudio.playPop();
      const txt = buildShareText(a);
      if (navigator.share) {
        try {
          await navigator.share({ title: `Raport e-BimBa ${a.profile.name}`, text: txt });
          return;
        } catch (e) {}
      }
      try {
        await navigator.clipboard.writeText(txt);
        window.App.toast('Ringkasan raport disalin! Siap ditempel ke WhatsApp 📋');
      } catch (e) {
        window.App.toast('Gunakan tombol Cetak / PDF untuk menyimpan raport.');
      }
    });

    container.querySelector('#btn-reset-raport').addEventListener('click', () => {
      window.App.showConfirm(
        'Reset Nilai Belajar?',
        `Semua bintang dan riwayat belajar untuk ${a.profile.name} akan diulang dari awal.`,
        () => {
          BimbaStorage.resetActiveProgress();
          window.App.syncHeaderToggles();
          window.App.toast('Nilai belajar telah direset.');
          render(container);
        }
      );
    });
  }

  return { render };
})();
