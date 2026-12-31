/* =====================================================================
   Modul 4: MENCOCOKAN GAMBAR (Bacaan atau Perhitungan)
   Menghubungkan gambar dengan bacaan/suku kata/hitungan via garis SVG!
   ===================================================================== */

window.MencocokanModule = (function () {
  const LINE_COLORS = ['#10B981', '#0EA5E9', '#F59E0B', '#EC4899'];

  function makeMathPairs(count = 4, useAdd = false) {
    const D = window.BIMBA_DATA;
    const nums = D.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, count);
    const objs = D.pickRandom(D.COUNT_OBJECTS, count);
    return nums.map((n, i) => {
      const o = objs[i];
      let rightLabel = String(n);
      if (useAdd && n >= 2) {
        const a = 1 + Math.floor(Math.random() * (n - 1));
        const b = n - a;
        rightLabel = `${a} + ${b}`;
      }
      return {
        id: 'm_' + i + '_' + n,
        leftHtml: o.emoji.repeat(n),
        leftClass: n >= 5 ? 'small-group' : '',
        rightText: rightLabel,
        spokenLeft: `${n} ${o.name}`,
        spokenRight: rightLabel.includes('+') ? `${rightLabel.replace('+', 'tambah')}` : String(n)
      };
    });
  }

  function makeReadPairs(count = 4, syllableMode = false) {
    const D = window.BIMBA_DATA;
    return D.pickRandom(D.MATCH_READ, count).map((x) => ({
      id: 'r_' + x.id,
      leftHtml: x.emoji,
      leftClass: '',
      rightText: syllableMode ? x.syl : x.word,
      spokenLeft: x.label,
      spokenRight: syllableMode ? x.syl.replace('-', '').trim().toLowerCase() : x.word.toLowerCase()
    }));
  }

  function buildRound(level, subMode) {
    if (subMode === 'baca') return makeReadPairs(4, level === 2);
    if (subMode === 'hitung') return makeMathPairs(4, level >= 3);
    // Level default mapping
    if (level === 1) return makeReadPairs(4, false);
    if (level === 2) return makeReadPairs(4, true);
    if (level === 3) return makeMathPairs(4, true);
    // Mixed challenge
    return window.BIMBA_DATA.shuffle([
      ...makeReadPairs(2, false),
      ...makeMathPairs(2, true)
    ]);
  }

  function start(container, level, onFinish) {
    const totalRounds = 3;
    let round = 0;
    let subMode = level === 3 ? 'hitung' : level === 4 ? 'campur' : 'baca';
    let totalMatches = 0;
    let mistakes = 0;
    const startTs = Date.now();

    function renderRound() {
      const pairs = buildRound(level, subMode);
      const rightOrder = window.BIMBA_DATA.shuffle(pairs);
      let selectedLeft = null;
      let selectedRight = null;
      const matched = new Map(); // id -> color

      container.innerHTML = `
        <div class="module-header">
          <div class="module-badge-pill">🧩 Mencocokan • Lv ${level}</div>
          <div class="q-progress-wrap">
            <div class="q-progress-label">
              <span>Ronde ${round + 1} / ${totalRounds}</span>
              <span>✅ ${matched.size}/${pairs.length}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${Math.round((round / totalRounds) * 100)}%"></div>
            </div>
          </div>
        </div>

        <div class="mode-tabs">
          <button class="mode-tab ${subMode === 'baca' ? 'active' : ''}" data-mode="baca">📖 Bacaan</button>
          <button class="mode-tab ${subMode === 'hitung' ? 'active' : ''}" data-mode="hitung">🔢 Hitungan</button>
          <button class="mode-tab ${subMode === 'campur' ? 'active' : ''}" data-mode="campur">🎯 Campur</button>
        </div>

        <div class="stage-card">
          <div id="match-instr" class="instruction-banner">
            🔊 Tap gambar kiri, lalu tap pasangannya di kanan!
          </div>

          <div id="match-board" class="match-board">
            <svg id="match-svg" class="match-lines-svg"></svg>
            <div class="match-col" id="col-left">
              ${pairs
                .map(
                  (p) =>
                    `<button class="match-tile pic ${p.leftClass}" data-side="left" data-id="${p.id}" data-say="${p.spokenLeft}">${p.leftHtml}</button>`
                )
                .join('')}
            </div>
            <div class="match-col" id="col-right">
              ${rightOrder
                .map(
                  (p) =>
                    `<button class="match-tile txt" data-side="right" data-id="${p.id}" data-say="${p.spokenRight}">${p.rightText}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="stage-nav">
          <button id="btn-shuffle-round" class="btn-3d btn-white btn-sm">🔀 Acak Baru</button>
          <button id="btn-next" class="btn-3d btn-mango btn-sm hidden">
            ${round === totalRounds - 1 ? '🏁 Selesai!' : 'Ronde Berikutnya ➡️'}
          </button>
        </div>
      `;

      const board = container.querySelector('#match-board');
      const svg = container.querySelector('#match-svg');

      function drawLines() {
        const bRect = board.getBoundingClientRect();
        svg.setAttribute('viewBox', `0 0 ${Math.max(1, bRect.width)} ${Math.max(1, bRect.height)}`);
        let lines = '';
        matched.forEach((col, id) => {
          const lEl = board.querySelector(`[data-side="left"][data-id="${id}"]`);
          const rEl = board.querySelector(`[data-side="right"][data-id="${id}"]`);
          if (!lEl || !rEl) return;
          const lr = lEl.getBoundingClientRect();
          const rr = rEl.getBoundingClientRect();
          const x1 = lr.right - bRect.left;
          const y1 = lr.top + lr.height / 2 - bRect.top;
          const x2 = rr.left - bRect.left;
          const y2 = rr.top + rr.height / 2 - bRect.top;
          const cx = (x1 + x2) / 2;
          lines += `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
          lines += `<circle cx="${x1}" cy="${y1}" r="5" fill="${col}"/>`;
          lines += `<circle cx="${x2}" cy="${y2}" r="5" fill="${col}"/>`;
        });
        svg.innerHTML = lines;
      }

      function tryCheck() {
        if (!selectedLeft || !selectedRight) return;
        const lId = selectedLeft.getAttribute('data-id');
        const rId = selectedRight.getAttribute('data-id');
        const lEl = selectedLeft;
        const rEl = selectedRight;
        selectedLeft = null;
        selectedRight = null;
        lEl.classList.remove('selected');
        rEl.classList.remove('selected');

        if (lId === rId) {
          const lineColor = LINE_COLORS[matched.size % LINE_COLORS.length];
          matched.set(lId, lineColor);
          totalMatches++;
          lEl.classList.add('matched');
          rEl.classList.add('matched');
          drawLines();
          BimbaAudio.praiseCorrect();

          const lbl = container.querySelector('.q-progress-label span:last-child');
          if (lbl) lbl.textContent = `✅ ${matched.size}/${pairs.length}`;

          if (matched.size === pairs.length) {
            container.querySelector('#btn-next').classList.remove('hidden');
            window.App.toast('Semua gambar cocok! Hebat sekali! 🎉');
          }
        } else {
          mistakes++;
          lEl.classList.add('wrong');
          rEl.classList.add('wrong');
          setTimeout(() => {
            lEl.classList.remove('wrong');
            rEl.classList.remove('wrong');
          }, 420);
          BimbaAudio.praiseRetry();
        }
      }

      container.querySelectorAll('.match-tile').forEach((tile) => {
        tile.addEventListener('click', () => {
          const id = tile.getAttribute('data-id');
          if (matched.has(id)) return;
          const side = tile.getAttribute('data-side');
          BimbaAudio.playPop();
          const say = tile.getAttribute('data-say');
          if (say) BimbaAudio.speak(say, { rate: 0.95 });

          if (side === 'left') {
            if (selectedLeft) selectedLeft.classList.remove('selected');
            selectedLeft = tile;
            tile.classList.add('selected');
          } else {
            if (selectedRight) selectedRight.classList.remove('selected');
            selectedRight = tile;
            tile.classList.add('selected');
          }
          tryCheck();
        });
      });

      container.querySelectorAll('.mode-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          subMode = tab.getAttribute('data-mode');
          BimbaAudio.playPop();
          renderRound();
        });
      });

      container.querySelector('#match-instr').addEventListener('click', () => {
        BimbaAudio.speak('Ketuk satu gambar di kiri, lalu ketuk pasangan yang benar di sebelah kanan.', { force: true });
      });

      container.querySelector('#btn-shuffle-round').addEventListener('click', () => {
        BimbaAudio.playPop();
        renderRound();
      });

      container.querySelector('#btn-next').addEventListener('click', () => {
        BimbaAudio.playPop();
        if (round < totalRounds - 1) {
          round++;
          renderRound();
        } else {
          const durationSec = Math.round((Date.now() - startTs) / 1000);
          const totalAttempts = totalMatches + mistakes;
          const correct = Math.max(1, totalMatches - Math.min(mistakes, Math.floor(totalMatches * 0.5)));
          onFinish({
            moduleId: 'mencocokan',
            level,
            durationSec,
            correct,
            total: Math.max(totalAttempts > 0 ? totalMatches : 1, totalMatches)
          });
        }
      });

      window.addEventListener('resize', drawLines, { once: true });
    }

    renderRound();
    return () => {};
  }

  return { start };
})();
