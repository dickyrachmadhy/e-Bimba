/* =====================================================================
   Modul 3: BERHITUNG — Kurikulum Lengkap Matematika biMBA AIUEO (8 Level)
   Lv 1: MB-123  (Membilang 1–3)
   Lv 2: MTK-1A  (Simbol Angka 1–5)
   Lv 3: MTK-1B  (Simbol Angka 1–10)
   Lv 4: MTK-2A  (Urutan Angka 1–10)
   Lv 5: MTK-2B  (Bandingkan <, =, >)
   Lv 6: MTK-3A  (Lembar Kerja 6 Baris +1 s/d +3 gaya biMBA!)
   Lv 7: MTK-3B  (Lembar Kerja 6 Baris Penjumlahan 1–10!)
   Lv 8: MTK-4A  (Lembar Kerja Biru-Kuning-Merah persis MATEMATIKA 4A!)
   ===================================================================== */

window.BerhitungModule = (function () {
  function makeOptions(answer, min, max, count = 4) {
    const set = new Set([answer]);
    let tries = 0;
    while (set.size < count && tries < 50) {
      tries++;
      const cand = Math.max(min, Math.min(max, answer + (Math.floor(Math.random() * 5) - 2)));
      if (cand !== answer) set.add(cand);
    }
    while (set.size < count) set.add(Math.floor(Math.random() * (max - min + 1)) + min);
    return window.BIMBA_DATA.shuffle(Array.from(set));
  }

  /* ---------- Authentic 6-Row biMBA Worksheet Mode (MTK-3A, MTK-3B, MTK-4A) ---------- */
  function startWorksheet(container, level, onFinish) {
    const p = BimbaStorage.getActiveProfile();
    const childName = p ? p.name.toUpperCase() : 'ADIK';
    const D = window.BIMBA_DATA;
    const totalSheets = level === 8 ? 3 : 2;
    let sheetIdx = 0;
    let totalCorrectFirst = 0;
    let totalRows = 0;
    const startTs = Date.now();

    function generateRows(sIdx) {
      const rows = [];
      if (level === 6) {
        // MTK-3A: +1 s/d +3
        const base = [[1, '+', 1], [2, '+', 1], [3, '+', 1], [1, '+', 2], [2, '+', 2], [3, '+', 2]];
        base.forEach(([a, op, b]) => rows.push({ a, op, b, ans: a + b }));
      } else if (level === 7) {
        // MTK-3B: Penjumlahan 1–10
        for (let i = 0; i < 6; i++) {
          const a = 1 + Math.floor(Math.random() * 5);
          const b = 1 + Math.floor(Math.random() * (10 - a));
          rows.push({ a, op: '+', b, ans: a + b });
        }
      } else {
        // MTK-4A: Sheet 0 mirrors user's exact photo MATEMATIKA 4A - 24!
        if (sIdx === 0) {
          [[1, '+', 2], [2, '+', 3], [3, '+', 1], [1, '+', 2], [2, '+', 3], [3, '+', 1]].forEach(([a, op, b]) =>
            rows.push({ a, op, b, ans: a + b })
          );
        } else if (sIdx === 1) {
          [[2, '+', 2], [4, '+', 1], [3, '+', 2], [1, '+', 4], [2, '+', 4], [3, '+', 3]].forEach(([a, op, b]) =>
            rows.push({ a, op, b, ans: a + b })
          );
        } else {
          [[5, '−', 2], [4, '−', 1], [6, '−', 3], [3, '+', 2], [5, '−', 1], [4, '+', 2]].forEach(([a, op, b]) =>
            rows.push({ a, op, b, ans: op === '+' ? a + b : a - b })
          );
        }
      }
      return rows;
    }

    function renderSheet() {
      const rows = generateRows(sheetIdx);
      const code = level === 6 ? `MTK-3A - ${10 + sheetIdx}` : level === 7 ? `MTK-3B - ${15 + sheetIdx}` : `MTK-4A - ${24 + sheetIdx}`;
      const deco = D.pickRandom(D.COUNT_OBJECTS);
      const values = rows.map(() => '');
      const status = rows.map(() => 'pending'); // pending | correct | wrong
      const wrongTried = rows.map(() => false);
      let activeRow = 0;

      totalRows += rows.length;

      function updateUI() {
        const doneCount = status.filter((s) => s === 'correct').length;
        const allDone = doneCount === rows.length;
        const pct = Math.round(((sheetIdx + doneCount / rows.length) / totalSheets) * 100);

        container.innerHTML = `
          <div class="module-header">
            <div class="module-badge-pill"><span class="code-tag">${code.split(' ')[0]}</span> Lembar ${sheetIdx + 1}/${totalSheets}</div>
            <div class="q-progress-wrap">
              <div class="q-progress-label">
                <span>Selesai ${doneCount}/${rows.length}</span>
                <span>⭐ ${totalCorrectFirst}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%"></div>
              </div>
            </div>
          </div>

          <div class="worksheet-sheet">
            <div class="ws-header">
              <span class="ws-code">e-BimBa / ${code}</span>
              <span class="ws-child-name">Nama: ${childName}</span>
            </div>

            <div class="ws-rows">
              ${rows
                .map(
                  (r, i) => `
                <div class="ws-row">
                  <div class="ws-eq-pill ${i === activeRow && !allDone ? 'active-row' : ''}" data-pick-row="${i}">
                    <span>${r.a}</span>
                    <span style="color:${r.op === '+' ? '#059669' : '#E11D48'}">${r.op}</span>
                    <span>${r.b}</span>
                    <span>=</span>
                  </div>
                  <button class="ws-ans-box ${i === activeRow && !allDone ? 'active' : ''} ${status[i] === 'correct' ? 'correct' : status[i] === 'wrong' ? 'wrong' : ''}" data-pick-row="${i}">
                    ${status[i] === 'correct' ? `${values[i]} ✓` : values[i] || '?'}
                  </button>
                </div>`
                )
                .join('')}
            </div>

            <div class="ws-footer">
              <div class="ws-deco-emoji">${deco.emoji} ${deco.emoji}</div>
              <div class="ws-stamp ${allDone ? 'done' : ''}">
                ${allDone ? 'PARAF GURU<br/>★ SELESAI ★' : 'PARAF & NILAI<br/>Isi 6 Kotak!'}
              </div>
            </div>
          </div>

          <div class="ws-numpad">
            ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, '🔊']
              .map((k) => `<button class="ws-key" data-key="${k}">${k}</button>`)
              .join('')}
          </div>

          <div class="stage-nav">
            <button id="ws-read-active" class="btn-3d btn-sky btn-sm">🔊 Bacakan Baris</button>
            <button id="ws-next" class="btn-3d btn-mango btn-sm ${allDone ? '' : 'hidden'}">
              ${sheetIdx === totalSheets - 1 ? '🏁 Selesai Modul!' : 'Lembar Berikutnya ➡️'}
            </button>
          </div>
        `;

        container.querySelectorAll('[data-pick-row]').forEach((el) => {
          el.addEventListener('click', () => {
            const rIdx = Number(el.getAttribute('data-pick-row'));
            if (status[rIdx] === 'correct') return;
            activeRow = rIdx;
            BimbaAudio.playPop();
            const rr = rows[rIdx];
            const opWord = rr.op === '+' ? 'ditambah' : 'dikurangi';
            BimbaAudio.speak(`${rr.a} ${opWord} ${rr.b} sama dengan berapa?`, { force: true });
            updateUI();
          });
        });

        container.querySelector('#ws-read-active').addEventListener('click', () => {
          const rr = rows[activeRow];
          const opWord = rr.op === '+' ? 'ditambah' : 'dikurangi';
          BimbaAudio.speak(`${rr.a} ${opWord} ${rr.b} sama dengan berapa?`, { force: true });
        });

        container.querySelectorAll('.ws-key').forEach((btn) => {
          btn.addEventListener('click', () => {
            const k = btn.getAttribute('data-key');
            if (k === '🔊') {
              const rr = rows[activeRow];
              BimbaAudio.speak(`${rr.a} ${rr.op === '+' ? 'tambah' : 'kurang'} ${rr.b} berapa?`, { force: true });
              return;
            }
            if (status[activeRow] === 'correct') return;
            const num = Number(k);
            const rr = rows[activeRow];
            values[activeRow] = String(num);

            if (num === rr.ans) {
              status[activeRow] = 'correct';
              if (!wrongTried[activeRow]) totalCorrectFirst++;
              const opWord = rr.op === '+' ? 'tambah' : 'kurang';
              const nextPending = status.findIndex((s) => s !== 'correct');
              if (nextPending !== -1) {
                activeRow = nextPending;
                BimbaAudio.praiseCorrect(`${rr.a} ${opWord} ${rr.b} sama dengan ${rr.ans}.`);
              } else {
                BimbaAudio.playFanfare();
                BimbaAudio.speak(`Hore ${childName}! Semua kotak di lembar ${code} benar semua! Mendapat paraf bintang!`, { force: true });
              }
              updateUI();
            } else {
              status[activeRow] = 'wrong';
              wrongTried[activeRow] = true;
              BimbaAudio.praiseRetry(`${rr.a} ${rr.op === '+' ? 'ditambah' : 'dikurangi'} ${rr.b} bukan ${num}.`);
              updateUI();
              setTimeout(() => {
                if (status[activeRow] === 'wrong') {
                  status[activeRow] = 'pending';
                  values[activeRow] = '';
                  updateUI();
                }
              }, 650);
            }
          });
        });

        const nextBtn = container.querySelector('#ws-next');
        if (nextBtn) {
          nextBtn.addEventListener('click', () => {
            BimbaAudio.playPop();
            if (sheetIdx < totalSheets - 1) {
              sheetIdx++;
              renderSheet();
            } else {
              onFinish({
                moduleId: 'berhitung',
                level,
                durationSec: Math.round((Date.now() - startTs) / 1000),
                correct: Math.max(totalCorrectFirst, 1),
                total: totalRows
              });
            }
          });
        }
      }

      updateUI();
      if (BimbaStorage.getSettings().autoRead) {
        const rr = rows[0];
        setTimeout(() => {
          BimbaAudio.speak(`Lembar ${code}. Ayo isi kotak kosong. Soal pertama, ${rr.a} ${rr.op === '+' ? 'ditambah' : 'dikurangi'} ${rr.b} sama dengan berapa?`, { rate: 0.9 });
        }, 300);
      }
    }

    renderSheet();
    return () => {};
  }

  /* ---------- Interactive Single-Card Mode (MB-123, MTK-1A, 1B, 2A, 2B) ---------- */
  function buildQuestions(level) {
    const D = window.BIMBA_DATA;
    const qs = [];
    for (let i = 0; i < 6; i++) {
      const obj = D.pickRandom(D.COUNT_OBJECTS);
      if (level === 1) {
        // MB-123: strictly 1-3!
        const answer = 1 + (i % 3);
        qs.push({
          code: 'MB-123',
          type: 'count',
          obj,
          answer,
          options: [1, 2, 3],
          spoken: `Tahap membilang satu sampai tiga. Ada berapa ${obj.name}? Tekan satu per satu ya!`
        });
      } else if (level === 2) {
        const answer = 1 + Math.floor(Math.random() * 5);
        qs.push({
          code: 'MTK-1A',
          type: 'count',
          obj,
          answer,
          options: makeOptions(answer, 1, 5, 4),
          spoken: `Hitung ada berapa ${obj.name}? Tap ${obj.name} satu per satu ya!`
        });
      } else if (level === 3) {
        const answer = 1 + Math.floor(Math.random() * 10);
        qs.push({
          code: 'MTK-1B',
          type: 'count',
          obj,
          answer,
          options: makeOptions(answer, 1, 10, 4),
          spoken: `Ada berapa ${obj.name}? Ayo kita hitung bersama!`
        });
      } else if (level === 4) {
        const startNum = 1 + Math.floor(Math.random() * 7);
        const missingPos = Math.floor(Math.random() * 4);
        const seq = [startNum, startNum + 1, startNum + 2, startNum + 3];
        const answer = seq[missingPos];
        qs.push({
          code: 'MTK-2A',
          type: 'sequence',
          seq,
          missingPos,
          answer,
          options: makeOptions(answer, 1, 10, 4),
          spoken: `Lengkapi urutan angka ${seq.map((n, k) => (k === missingPos ? 'titik titik' : n)).join(', ')}.`
        });
      } else {
        const left = 1 + Math.floor(Math.random() * 9);
        const right = 1 + Math.floor(Math.random() * 9);
        const ans = left > right ? '>' : left < right ? '<' : '=';
        qs.push({
          code: 'MTK-2B',
          type: 'compare',
          obj,
          left,
          right,
          answer: ans,
          options: ['<', '=', '>'],
          spoken: `Bandingkan ${left} dan ${right}. Apakah lebih kecil, sama dengan, atau lebih besar?`
        });
      }
    }
    return qs;
  }

  function start(container, level, onFinish) {
    if (level >= 6) return startWorksheet(container, level, onFinish);

    const questions = buildQuestions(level);
    let idx = 0, firstTryCorrect = 0, wrongOnCurrent = false, solved = false, tappedCount = 0;
    const startTs = Date.now();

    function render() {
      const q = questions[idx];
      wrongOnCurrent = false; solved = false; tappedCount = 0;
      const pct = Math.round((idx / questions.length) * 100);

      let sceneHtml = '';
      if (q.type === 'count') {
        sceneHtml = `
          <div class="count-scene">
            <div style="font-size:13px;font-weight:800;color:#065F46;margin-bottom:8px;">
              👆 Tap setiap ${q.obj.name} sambil berhitung!
            </div>
            <div class="count-items-grid">
              ${Array.from({ length: q.answer }, (_, i) => `<button class="count-item" data-i="${i}">${q.obj.emoji}</button>`).join('')}
            </div>
          </div>
          <div style="font-size:17px;font-weight:900;color:#059669;">Ada berapa ${q.obj.name}?</div>
        `;
      } else if (q.type === 'sequence') {
        sceneHtml = `
          <div class="count-scene">
            <div style="font-size:13.5px;font-weight:800;color:#065F46;margin-bottom:8px;">Lengkapi angka yang hilang ya!</div>
            <div class="math-equation">
              ${q.seq.map((n, k) => k === q.missingPos ? `<span id="math-ans-box" class="math-box-q">?</span>` : `<span style="padding:4px 12px;background:#D1FAE5;border-radius:14px;color:#065F46;">${n}</span>`).join('')}
            </div>
          </div>
        `;
      } else {
        sceneHtml = `
          <div class="count-scene">
            <div class="compare-split">
              <div class="compare-group"><div class="compare-emojis">${q.obj.emoji.repeat(q.left)}</div><span class="compare-num">${q.left}</span></div>
              <div id="math-ans-box" class="math-box-q" style="font-size:30px;">?</div>
              <div class="compare-group"><div class="compare-emojis">${q.obj.emoji.repeat(q.right)}</div><span class="compare-num">${q.right}</span></div>
            </div>
            <div style="font-size:12.5px;font-weight:800;color:#065F46;"><b>&lt;</b> Lebih kecil • <b>=</b> Sama • <b>&gt;</b> Lebih besar</div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="module-header">
          <div class="module-badge-pill"><span class="code-tag">${q.code}</span> Berhitung</div>
          <div class="q-progress-wrap">
            <div class="q-progress-label"><span>Soal ${idx + 1} / ${questions.length}</span><span>⭐ ${firstTryCorrect}</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        </div>
        <div class="stage-card">
          <div id="calc-instr" class="instruction-banner">🔊 Dengar Soal</div>
          ${sceneHtml}
          <div class="options-grid ${q.options.length === 3 ? 'cols-3' : ''}">
            ${q.options.map((o) => `<button class="option-btn" data-val="${o}">${o === '<' ? '&lt;' : o === '>' ? '&gt;' : o}</button>`).join('')}
          </div>
        </div>
        <div class="stage-nav">
          <button id="btn-hear" class="btn-3d btn-sky btn-sm">🔊 Ulangi Soal</button>
          <button id="btn-next" class="btn-3d btn-mango btn-sm ${solved ? '' : 'hidden'}">${idx === questions.length - 1 ? '🏁 Selesai!' : 'Berikutnya ➡️'}</button>
        </div>
      `;

      if (q.type === 'count') {
        container.querySelectorAll('.count-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.classList.contains('counted')) return;
            tappedCount++;
            btn.classList.add('counted');
            const badge = document.createElement('span');
            badge.className = 'count-num-badge';
            badge.textContent = tappedCount;
            btn.appendChild(badge);
            BimbaAudio.playPop();
            BimbaAudio.speak(String(tappedCount), { force: true, rate: 1.0 });
          });
        });
      }

      const hear = () => BimbaAudio.speak(q.spoken, { force: true });
      container.querySelector('#calc-instr').addEventListener('click', hear);
      container.querySelector('#btn-hear').addEventListener('click', hear);

      container.querySelectorAll('.option-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (solved) return;
          if (String(btn.getAttribute('data-val')) === String(q.answer)) {
            solved = true;
            btn.classList.add('correct');
            const box = container.querySelector('#math-ans-box');
            if (box) box.textContent = q.answer;
            if (!wrongOnCurrent) firstTryCorrect++;
            BimbaAudio.praiseCorrect();
            container.querySelector('#btn-next').classList.remove('hidden');
          } else {
            wrongOnCurrent = true;
            btn.classList.add('wrong');
            setTimeout(() => btn.classList.remove('wrong'), 420);
            BimbaAudio.praiseRetry();
          }
        });
      });

      container.querySelector('#btn-next').addEventListener('click', () => {
        BimbaAudio.playPop();
        if (idx < questions.length - 1) { idx++; render(); }
        else onFinish({ moduleId: 'berhitung', level, durationSec: Math.round((Date.now() - startTs) / 1000), correct: Math.max(firstTryCorrect, 1), total: questions.length });
      });

      if (BimbaStorage.getSettings().autoRead) setTimeout(() => BimbaAudio.speak(q.spoken, { rate: 0.9 }), 250);
    }

    render();
    return () => {};
  }

  return { start };
})();
