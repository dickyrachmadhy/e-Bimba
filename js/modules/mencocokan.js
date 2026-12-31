/* =====================================================================
   Modul 4: MENCOCOKAN GAMBAR — Kurikulum biMBA AIUEO (6 Level)
   Lv 1: HS-AIUEO | Lv 2: B-1A (4HVK) | Lv 3: B-1B (4HVS)
   Lv 4: MTK-1A/1B (Jumlah↔Angka) | Lv 5: MTK-4A (Hitung↔Hasil) | Lv 6: Campuran
   ===================================================================== */

window.MencocokanModule = (function () {
  const LINE_COLORS = ['#10B981', '#0EA5E9', '#F59E0B', '#EC4899'];

  function makeAIUEOPairs() {
    return window.BIMBA_DATA.pickRandom(window.BIMBA_DATA.HV_AIUEO, 4).map((x) => ({
      id: 'v_' + x.ch,
      leftHtml: x.emoji,
      leftClass: '',
      rightText: `${x.ch} (${x.word.charAt(0)}${x.word.slice(1).toLowerCase()})`,
      spokenLeft: x.word.toLowerCase(),
      spokenRight: `huruf ${x.phonetic}`
    }));
  }

  function makeWordPairs(list, prefix) {
    return window.BIMBA_DATA.pickRandom(list, 4).map((x) => ({
      id: prefix + x.word,
      leftHtml: x.emoji,
      leftClass: '',
      rightText: x.syllables.join('-'),
      spokenLeft: x.word.toLowerCase(),
      spokenRight: x.word.toLowerCase()
    }));
  }

  function makeMathPairs(useEq) {
    const D = window.BIMBA_DATA;
    const nums = D.shuffle([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4);
    const objs = D.pickRandom(D.COUNT_OBJECTS, 4);
    return nums.map((n, i) => {
      const o = objs[i];
      let eqText = String(n);
      if (useEq && n >= 2) {
        const a = 1 + Math.floor(Math.random() * (n - 1));
        eqText = `${a} + ${n - a}`;
      }
      return {
        id: 'm_' + i + '_' + n,
        leftHtml: useEq ? eqText : o.emoji.repeat(n),
        leftClass: !useEq && n >= 5 ? 'small-group' : '',
        rightText: useEq ? `${o.emoji.repeat(n)} (${n})` : String(n),
        spokenLeft: useEq ? eqText.replace('+', 'tambah') : `${n} ${o.name}`,
        spokenRight: String(n)
      };
    });
  }

  function buildRound(level, subMode) {
    const D = window.BIMBA_DATA;
    if (subMode === 'baca') return makeWordPairs(level === 2 ? D.WORDS_4HVK : D.WORDS_4HVS, 'r_');
    if (subMode === 'hitung') return makeMathPairs(level === 5);

    if (level === 1) return makeAIUEOPairs();
    if (level === 2) return makeWordPairs(D.WORDS_4HVK, 'k_');
    if (level === 3) return makeWordPairs(D.WORDS_4HVS, 's_');
    if (level === 4) return makeMathPairs(false);
    if (level === 5) return makeMathPairs(true);
    return D.shuffle([...makeWordPairs(D.WORDS_4HVS, 'x_').slice(0, 2), ...makeMathPairs(true).slice(0, 2)]);
  }

  function start(container, level, onFinish) {
    const totalRounds = 3;
    const codes = ['HS-AIUEO', 'B-1A', 'B-1B', 'MTK-1B', 'MTK-4A', 'EVALUASI'];
    const code = codes[level - 1] || 'MATCH';
    let round = 0;
    let subMode = 'kurikulum';
    let totalMatches = 0;
    let mistakes = 0;
    const startTs = Date.now();

    function renderRound() {
      const pairs = buildRound(level, subMode);
      const rightOrder = window.BIMBA_DATA.shuffle(pairs);
      let selectedLeft = null, selectedRight = null;
      const matched = new Map();

      container.innerHTML = `
        <div class="module-header">
          <div class="module-badge-pill"><span class="code-tag">${code}</span> Cocokkan</div>
          <div class="q-progress-wrap">
            <div class="q-progress-label"><span>Ronde ${round + 1}/${totalRounds}</span><span>✅ 0/${pairs.length}</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${Math.round((round / totalRounds) * 100)}%"></div></div>
          </div>
        </div>

        <div class="mode-tabs">
          <button class="mode-tab ${subMode === 'kurikulum' ? 'active' : ''}" data-mode="kurikulum">⭐ Level</button>
          <button class="mode-tab ${subMode === 'baca' ? 'active' : ''}" data-mode="baca">📖 Bacaan</button>
          <button class="mode-tab ${subMode === 'hitung' ? 'active' : ''}" data-mode="hitung">🔢 Hitungan</button>
        </div>

        <div class="stage-card">
          <div id="match-instr" class="instruction-banner">🔊 Tap kiri lalu tap pasangan di kanan!</div>
          <div id="match-board" class="match-board">
            <svg id="match-svg" class="match-lines-svg"></svg>
            <div class="match-col">
              ${pairs.map((p) => `<button class="match-tile pic ${p.leftClass}" data-side="left" data-id="${p.id}" data-say="${p.spokenLeft}">${p.leftHtml}</button>`).join('')}
            </div>
            <div class="match-col">
              ${rightOrder.map((p) => `<button class="match-tile txt" style="font-size:17px" data-side="right" data-id="${p.id}" data-say="${p.spokenRight}">${p.rightText}</button>`).join('')}
            </div>
          </div>
        </div>

        <div class="stage-nav">
          <button id="btn-shuffle-round" class="btn-3d btn-white btn-sm">🔀 Acak Baru</button>
          <button id="btn-next" class="btn-3d btn-mango btn-sm hidden">${round === totalRounds - 1 ? '🏁 Selesai!' : 'Ronde Berikutnya ➡️'}</button>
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
          const lr = lEl.getBoundingClientRect(), rr = rEl.getBoundingClientRect();
          const x1 = lr.right - bRect.left, y1 = lr.top + lr.height / 2 - bRect.top;
          const x2 = rr.left - bRect.left, y2 = rr.top + rr.height / 2 - bRect.top;
          const cx = (x1 + x2) / 2;
          lines += `<path d="M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
          lines += `<circle cx="${x1}" cy="${y1}" r="5" fill="${col}"/><circle cx="${x2}" cy="${y2}" r="5" fill="${col}"/>`;
        });
        svg.innerHTML = lines;
      }

      function tryCheck() {
        if (!selectedLeft || !selectedRight) return;
        const lEl = selectedLeft, rEl = selectedRight;
        selectedLeft = null; selectedRight = null;
        lEl.classList.remove('selected'); rEl.classList.remove('selected');

        if (lEl.getAttribute('data-id') === rEl.getAttribute('data-id')) {
          matched.set(lEl.getAttribute('data-id'), LINE_COLORS[matched.size % LINE_COLORS.length]);
          totalMatches++;
          lEl.classList.add('matched'); rEl.classList.add('matched');
          drawLines();
          BimbaAudio.praiseCorrect();
          const lbl = container.querySelector('.q-progress-label span:last-child');
          if (lbl) lbl.textContent = `✅ ${matched.size}/${pairs.length}`;
          if (matched.size === pairs.length) {
            container.querySelector('#btn-next').classList.remove('hidden');
            window.App.toast('Semua cocok! Hebat sekali! 🎉');
          }
        } else {
          mistakes++;
          lEl.classList.add('wrong'); rEl.classList.add('wrong');
          setTimeout(() => { lEl.classList.remove('wrong'); rEl.classList.remove('wrong'); }, 420);
          BimbaAudio.praiseRetry();
        }
      }

      container.querySelectorAll('.match-tile').forEach((tile) => {
        tile.addEventListener('click', () => {
          if (matched.has(tile.getAttribute('data-id'))) return;
          BimbaAudio.playPop();
          BimbaAudio.speak(tile.getAttribute('data-say'), { rate: 0.95 });
          if (tile.getAttribute('data-side') === 'left') {
            if (selectedLeft) selectedLeft.classList.remove('selected');
            selectedLeft = tile;
          } else {
            if (selectedRight) selectedRight.classList.remove('selected');
            selectedRight = tile;
          }
          tile.classList.add('selected');
          tryCheck();
        });
      });

      container.querySelectorAll('.mode-tab').forEach((t) => {
        t.addEventListener('click', () => { subMode = t.getAttribute('data-mode'); BimbaAudio.playPop(); renderRound(); });
      });
      container.querySelector('#match-instr').addEventListener('click', () => BimbaAudio.speak('Ketuk gambar di kiri, lalu ketuk pasangan yang benar di sebelah kanan.', { force: true }));
      container.querySelector('#btn-shuffle-round').addEventListener('click', () => { BimbaAudio.playPop(); renderRound(); });
      container.querySelector('#btn-next').addEventListener('click', () => {
        BimbaAudio.playPop();
        if (round < totalRounds - 1) { round++; renderRound(); }
        else onFinish({ moduleId: 'mencocokan', level, durationSec: Math.round((Date.now() - startTs) / 1000), correct: Math.max(1, totalMatches - Math.min(mistakes, Math.floor(totalMatches * 0.5))), total: Math.max(1, totalMatches) });
      });
    }

    renderRound();
    return () => {};
  }

  return { start };
})();
