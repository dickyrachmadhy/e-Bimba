/* =====================================================================
   Modul 2: MENULIS (Kanvas Tebalkan Garis, Huruf, Angka & Kata)
   Dilengkapi deteksi kerapian goresan real-time & pilihan krayon pelangi!
   ===================================================================== */

window.MenulisModule = (function () {
  const CRAYONS = ['#E11D48', '#0284C7', '#059669', '#7C3AED', '#EA580C', '#D97706'];

  function buildItems(level) {
    const D = window.BIMBA_DATA;
    if (level === 1) return D.TRACE_SHAPES.slice(0, 5);
    if (level === 2) return D.pickRandom(D.TRACE_LETTERS, 6);
    if (level === 3) return D.TRACE_NUMBERS.slice(0, 6);
    return D.TRACE_WORDS.slice(0, 5);
  }

  function start(container, level, onFinish) {
    const items = buildItems(level);
    let idx = 0;
    let passed = 0;
    const doneSet = new Set();
    let color = CRAYONS[0];
    let brushSize = 18;
    const isWide = level === 4;
    const startTs = Date.now();
    // Friendly threshold by age
    const profile = BimbaStorage.getActiveProfile();
    const age = profile ? profile.age : 4;
    const passPct = age <= 3 ? 42 : age <= 5 ? 52 : 60;

    function render() {
      const item = items[idx];
      const pctBar = Math.round((idx / items.length) * 100);
      const alreadyDone = doneSet.has(idx);

      container.innerHTML = `
        <div class="module-header">
          <div class="module-badge-pill">✏️ Menulis • Lv ${level}</div>
          <div class="q-progress-wrap">
            <div class="q-progress-label">
              <span>Latihan ${idx + 1} / ${items.length}</span>
              <span>✅ ${passed}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pctBar}%"></div>
            </div>
          </div>
        </div>

        <div class="stage-card">
          <div id="write-instr" class="instruction-banner">
            🔊 ${item.label} — Tebalkan dengan jarimu!
          </div>

          <div id="trace-wrap" class="trace-canvas-wrap ${isWide ? 'wide' : ''}">
            <canvas id="guide-canvas"></canvas>
            <canvas id="draw-canvas"></canvas>
            <div class="trace-guide-emoji">${item.emoji || '⭐'}</div>
          </div>

          <div class="trace-meter">
            <div class="trace-meter-label">
              <span>Kerapian Goresan</span>
              <span id="trace-pct-label">0% (Target ${passPct}%)</span>
            </div>
            <div class="progress-track">
              <div id="trace-pct-fill" class="progress-fill" style="width:0%; background: linear-gradient(90deg, #FBBF24, #10B981);"></div>
            </div>
          </div>

          <div class="trace-tools">
            ${CRAYONS.map(
              (c) =>
                `<button class="crayon-btn ${c === color ? 'active' : ''}" data-color="${c}" style="background:${c}" aria-label="Warna ${c}"></button>`
            ).join('')}
          </div>

          <div class="voice-controls-row">
            <button id="btn-clear" class="btn-3d btn-white btn-sm">🧽 Ulangi</button>
            <button id="btn-check-write" class="btn-3d btn-mint btn-sm">
              ${alreadyDone ? '⭐ Sudah Rapi!' : '✓ Periksa'}
            </button>
          </div>
        </div>

        <div class="stage-nav">
          <button id="btn-prev" class="btn-3d btn-white btn-sm" ${idx === 0 ? 'disabled' : ''}>⬅️ Sebelumnya</button>
          <button id="btn-next" class="btn-3d btn-mango btn-sm">
            ${idx === items.length - 1 ? '🏁 Selesai!' : 'Lanjut ➡️'}
          </button>
        </div>
      `;

      const wrap = container.querySelector('#trace-wrap');
      const guideCanvas = container.querySelector('#guide-canvas');
      const drawCanvas = container.querySelector('#draw-canvas');
      const pctLabel = container.querySelector('#trace-pct-label');
      const pctFill = container.querySelector('#trace-pct-fill');

      // Size canvas to display box with crisp resolution
      const rect = wrap.getBoundingClientRect();
      const W = Math.max(240, Math.round(rect.width));
      const H = Math.max(180, Math.round(rect.height));
      guideCanvas.width = drawCanvas.width = W;
      guideCanvas.height = drawCanvas.height = H;

      const gCtx = guideCanvas.getContext('2d');
      const dCtx = drawCanvas.getContext('2d');

      // Offscreen mask canvas to compute tracing coverage accurately
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = W;
      maskCanvas.height = H;
      const mCtx = maskCanvas.getContext('2d');

      function drawGuide() {
        gCtx.clearRect(0, 0, W, H);
        mCtx.clearRect(0, 0, W, H);

        // Notebook guidelines
        gCtx.save();
        gCtx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
        gCtx.lineWidth = 2;
        gCtx.setLineDash([6, 6]);
        gCtx.beginPath();
        gCtx.moveTo(0, H * 0.25); gCtx.lineTo(W, H * 0.25);
        gCtx.moveTo(0, H * 0.5);  gCtx.lineTo(W, H * 0.5);
        gCtx.moveTo(0, H * 0.75); gCtx.lineTo(W, H * 0.75);
        gCtx.stroke();
        gCtx.restore();

        if (item.type === 'shape' && item.path) {
          // Scale SVG path from 0..100 into canvas coordinates
          const p = new Path2D();
          // Draw using helper scaling via transform
          gCtx.save();
          gCtx.scale(W / 100, H / 100);
          gCtx.strokeStyle = '#CBD5E1';
          gCtx.lineWidth = 7;
          gCtx.lineCap = 'round';
          gCtx.lineJoin = 'round';
          gCtx.setLineDash([3, 3.5]);
          const path2d = new Path2D(item.path);
          gCtx.stroke(path2d);
          gCtx.restore();

          mCtx.save();
          mCtx.scale(W / 100, H / 100);
          mCtx.strokeStyle = '#000';
          mCtx.lineWidth = 9;
          mCtx.lineCap = 'round';
          mCtx.lineJoin = 'round';
          mCtx.stroke(path2d);
          mCtx.restore();
          void p;
        } else {
          const text = item.text || 'A';
          const fontSize = text.length >= 4 ? Math.round(H * 0.42) : text.length >= 2 ? Math.round(H * 0.52) : Math.round(H * 0.68);
          const fontStr = `900 ${fontSize}px "Nunito", "Arial Rounded MT Bold", "Trebuchet MS", sans-serif`;

          gCtx.save();
          gCtx.font = fontStr;
          gCtx.textAlign = 'center';
          gCtx.textBaseline = 'middle';
          gCtx.fillStyle = '#F1F5F9';
          gCtx.fillText(text, W / 2, H / 2 + fontSize * 0.04);
          gCtx.strokeStyle = '#94A3B8';
          gCtx.lineWidth = Math.max(3, Math.round(fontSize * 0.025));
          gCtx.setLineDash([8, 8]);
          gCtx.strokeText(text, W / 2, H / 2 + fontSize * 0.04);
          gCtx.restore();

          mCtx.save();
          mCtx.font = fontStr;
          mCtx.textAlign = 'center';
          mCtx.textBaseline = 'middle';
          mCtx.strokeStyle = '#000';
          mCtx.lineWidth = Math.max(12, Math.round(fontSize * 0.1));
          mCtx.lineJoin = 'round';
          mCtx.strokeText(text, W / 2, H / 2 + fontSize * 0.04);
          mCtx.fillStyle = '#000';
          mCtx.fillText(text, W / 2, H / 2 + fontSize * 0.04);
          mCtx.restore();
        }
      }

      drawGuide();

      // Pre-compute target pixel coordinates (sampled every 4px for speed)
      const maskData = mCtx.getImageData(0, 0, W, H).data;
      const targetCoords = [];
      const step = 4;
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          if (maskData[(y * W + x) * 4 + 3] > 80) {
            targetCoords.push((y * W + x) * 4 + 3);
          }
        }
      }

      let lastPct = 0;
      let autoPraised = alreadyDone;
      let strokeCount = 0;

      function computeCoverage() {
        if (!targetCoords.length) return 0;
        const dData = dCtx.getImageData(0, 0, W, H).data;
        let hit = 0;
        for (let i = 0; i < targetCoords.length; i++) {
          if (dData[targetCoords[i]] > 40) hit++;
        }
        const pct = Math.min(100, Math.round((hit / targetCoords.length) * 100));
        lastPct = pct;
        pctLabel.textContent = `${pct}% (Target ${passPct}%)`;
        pctFill.style.width = `${pct}%`;

        if (pct >= passPct && !autoPraised) {
          autoPraised = true;
          if (!doneSet.has(idx)) {
            doneSet.add(idx);
            passed++;
          }
          container.querySelector('#btn-check-write').textContent = '⭐ Sudah Rapi!';
          BimbaAudio.praiseCorrect();
          window.App.toast(`Hebat! Kerapian tulisanmu ${pct}%! ⭐`);
        }
        return pct;
      }

      // Pointer drawing (works for both mouse & Android touch!)
      let drawing = false;
      let lastX = 0;
      let lastY = 0;
      let sparkleTick = 0;

      function getPos(e) {
        const r = drawCanvas.getBoundingClientRect();
        return {
          x: ((e.clientX - r.left) / r.width) * W,
          y: ((e.clientY - r.top) / r.height) * H
        };
      }

      function onDown(e) {
        e.preventDefault();
        drawing = true;
        strokeCount++;
        const p = getPos(e);
        lastX = p.x;
        lastY = p.y;
        dCtx.beginPath();
        dCtx.fillStyle = color;
        dCtx.arc(p.x, p.y, brushSize / 2, 0, Math.PI * 2);
        dCtx.fill();
        if (drawCanvas.setPointerCapture) {
          try { drawCanvas.setPointerCapture(e.pointerId); } catch (err) {}
        }
      }

      function onMove(e) {
        if (!drawing) return;
        e.preventDefault();
        const p = getPos(e);
        dCtx.beginPath();
        dCtx.strokeStyle = color;
        dCtx.lineWidth = brushSize;
        dCtx.lineCap = 'round';
        dCtx.lineJoin = 'round';
        dCtx.moveTo(lastX, lastY);
        dCtx.lineTo(p.x, p.y);
        dCtx.stroke();
        lastX = p.x;
        lastY = p.y;
        sparkleTick++;
        if (sparkleTick % 7 === 0) BimbaAudio.playSparkle();
      }

      function onUp(e) {
        if (!drawing) return;
        e.preventDefault();
        drawing = false;
        computeCoverage();
      }

      drawCanvas.addEventListener('pointerdown', onDown);
      drawCanvas.addEventListener('pointermove', onMove);
      drawCanvas.addEventListener('pointerup', onUp);
      drawCanvas.addEventListener('pointercancel', onUp);

      container.querySelectorAll('.crayon-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          color = btn.getAttribute('data-color');
          BimbaAudio.playPop();
          container.querySelectorAll('.crayon-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
        });
      });

      container.querySelector('#write-instr').addEventListener('click', () => {
        BimbaAudio.speak(item.spoken, { force: true });
      });

      container.querySelector('#btn-clear').addEventListener('click', () => {
        dCtx.clearRect(0, 0, W, H);
        strokeCount = 0;
        lastPct = 0;
        pctLabel.textContent = `0% (Target ${passPct}%)`;
        pctFill.style.width = '0%';
        BimbaAudio.playPop();
      });

      container.querySelector('#btn-check-write').addEventListener('click', () => {
        const cov = computeCoverage();
        if (cov >= passPct || (strokeCount >= 1 && cov >= passPct - 15)) {
          if (!doneSet.has(idx)) {
            doneSet.add(idx);
            passed++;
          }
          container.querySelector('#btn-check-write').textContent = '⭐ Sudah Rapi!';
          BimbaAudio.praiseCorrect();
          window.App.toast(`Pintar sekali! Hasil tulisanmu bagus (${cov}%)! 🌟`);
        } else {
          BimbaAudio.praiseRetry();
          window.App.toast('Ayo tebalkan sedikit lagi mengikuti garis putus-putus ya!');
        }
      });

      container.querySelector('#btn-prev').addEventListener('click', () => {
        if (idx > 0) {
          BimbaAudio.playPop();
          idx--;
          render();
        }
      });

      container.querySelector('#btn-next').addEventListener('click', () => {
        BimbaAudio.playPop();
        if (idx < items.length - 1) {
          idx++;
          render();
        } else {
          const durationSec = Math.round((Date.now() - startTs) / 1000);
          onFinish({
            moduleId: 'menulis',
            level,
            durationSec,
            correct: Math.max(passed, 1),
            total: items.length
          });
        }
      });

      if (BimbaStorage.getSettings().autoRead) {
        setTimeout(() => BimbaAudio.speak(item.spoken, { rate: 0.9 }), 250);
      }
    }

    render();
    return () => {};
  }

  return { start };
})();
