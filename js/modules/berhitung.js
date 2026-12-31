/* =====================================================================
   Modul 3: BERHITUNG (Interaktif, Visual & Suara Google)
   Level 1: Hitung Benda 1-10 (Tap satu per satu sambil dihitung!)
   Level 2: Penjumlahan Mudah (1-10)
   Level 3: Pengurangan Ceria (1-10)
   Level 4: Bandingkan (>, <, =) & Angka sampai 20
   ===================================================================== */

window.BerhitungModule = (function () {
  function makeOptions(answer, min, max, count = 4) {
    const set = new Set([answer]);
    let tries = 0;
    while (set.size < count && tries < 50) {
      tries++;
      const delta = Math.floor(Math.random() * 5) - 2;
      const cand = Math.max(min, Math.min(max, answer + delta));
      if (cand !== answer) set.add(cand);
    }
    while (set.size < count) {
      set.add(Math.floor(Math.random() * (max - min + 1)) + min);
    }
    return window.BIMBA_DATA.shuffle(Array.from(set));
  }

  function buildQuestions(level) {
    const D = window.BIMBA_DATA;
    const qs = [];
    for (let i = 0; i < 6; i++) {
      const obj = D.pickRandom(D.COUNT_OBJECTS);
      if (level === 1) {
        const answer = 1 + Math.floor(Math.random() * 10);
        qs.push({
          type: 'count',
          obj,
          answer,
          options: makeOptions(answer, 1, 10, 4),
          spoken: `Ayo hitung ada berapa ${obj.name}? Tekan ${obj.name} satu per satu ya!`
        });
      } else if (level === 2) {
        const a = 1 + Math.floor(Math.random() * 5);
        const b = 1 + Math.floor(Math.random() * 5);
        const answer = a + b;
        qs.push({
          type: 'add',
          obj,
          a,
          b,
          answer,
          options: makeOptions(answer, 2, 10, 4),
          spoken: `${a} ${obj.name} ditambah ${b} ${obj.name} sama dengan berapa ya?`
        });
      } else if (level === 3) {
        const a = 3 + Math.floor(Math.random() * 7);
        const b = 1 + Math.floor(Math.random() * Math.min(4, a - 1));
        const answer = a - b;
        qs.push({
          type: 'sub',
          obj,
          a,
          b,
          answer,
          options: makeOptions(answer, 1, 9, 4),
          spoken: `Ada ${a} ${obj.name}, diambil ${b}. Tinggal berapa ya?`
        });
      } else {
        if (i % 2 === 0) {
          const left = 2 + Math.floor(Math.random() * 9);
          const right = 2 + Math.floor(Math.random() * 9);
          const ans = left > right ? '>' : left < right ? '<' : '=';
          qs.push({
            type: 'compare',
            obj,
            left,
            right,
            answer: ans,
            options: ['<', '=', '>'],
            spoken: `Bandingkan ${left} dan ${right}. Apakah lebih kecil, sama dengan, atau lebih besar?`
          });
        } else {
          const startNum = 5 + Math.floor(Math.random() * 11);
          const missingPos = Math.floor(Math.random() * 4);
          const seq = [startNum, startNum + 1, startNum + 2, startNum + 3];
          const answer = seq[missingPos];
          qs.push({
            type: 'sequence',
            seq,
            missingPos,
            answer,
            options: makeOptions(answer, 1, 20, 4),
            spoken: `Angka berapa yang hilang dalam urutan ${seq.map((n, k) => (k === missingPos ? 'titik titik' : n)).join(', ')}?`
          });
        }
      }
    }
    return qs;
  }

  function start(container, level, onFinish) {
    const questions = buildQuestions(level);
    let idx = 0;
    let firstTryCorrect = 0;
    let wrongOnCurrent = false;
    let solved = false;
    let tappedCount = 0;
    const startTs = Date.now();

    function render() {
      const q = questions[idx];
      wrongOnCurrent = false;
      solved = false;
      tappedCount = 0;
      const pct = Math.round((idx / questions.length) * 100);

      let sceneHtml = '';
      if (q.type === 'count') {
        const items = Array.from({ length: q.answer }, (_, i) =>
          `<button class="count-item" data-i="${i}" aria-label="Hitung">${q.obj.emoji}</button>`
        ).join('');
        sceneHtml = `
          <div class="count-scene">
            <div style="font-size:13px;font-weight:800;color:#065F46;margin-bottom:8px;">
              👆 Tap setiap ${q.obj.name} sambil berhitung!
            </div>
            <div class="count-items-grid">${items}</div>
          </div>
          <div style="font-size:17px;font-weight:900;color:#059669;">Ada berapa ${q.obj.name}?</div>
        `;
      } else if (q.type === 'add') {
        const left = Array.from({ length: q.a }, () => `<span style="font-size:32px">${q.obj.emoji}</span>`).join('');
        const right = Array.from({ length: q.b }, () => `<span style="font-size:32px">${q.obj.emoji}</span>`).join('');
        sceneHtml = `
          <div class="count-scene">
            <div class="compare-split">
              <div class="compare-group"><div>${left}</div><span class="compare-num">${q.a}</span></div>
              <div class="math-op">+</div>
              <div class="compare-group"><div>${right}</div><span class="compare-num">${q.b}</span></div>
            </div>
          </div>
          <div class="math-equation">
            <span>${q.a}</span>
            <span class="math-op">+</span>
            <span>${q.b}</span>
            <span>=</span>
            <span id="math-ans-box" class="math-box-q">?</span>
          </div>
        `;
      } else if (q.type === 'sub') {
        const items = Array.from({ length: q.a }, (_, i) =>
          `<span class="count-item ${i >= q.a - q.b ? 'crossed' : ''}" style="cursor:default;font-size:34px;width:48px;height:48px;">${q.obj.emoji}</span>`
        ).join('');
        sceneHtml = `
          <div class="count-scene">
            <div class="count-items-grid">${items}</div>
            <div style="font-size:12.5px;font-weight:800;color:#E11D48;margin-top:8px;">
              ${q.b} ${q.obj.name} diambil. Hitung sisanya ya!
            </div>
          </div>
          <div class="math-equation">
            <span>${q.a}</span>
            <span class="math-op" style="color:#E11D48;background:#FFE4E6;">−</span>
            <span>${q.b}</span>
            <span>=</span>
            <span id="math-ans-box" class="math-box-q">?</span>
          </div>
        `;
      } else if (q.type === 'compare') {
        const lEmo = q.obj.emoji.repeat(q.left);
        const rEmo = q.obj.emoji.repeat(q.right);
        sceneHtml = `
          <div class="count-scene">
            <div class="compare-split">
              <div class="compare-group">
                <div class="compare-emojis">${lEmo}</div>
                <span class="compare-num">${q.left}</span>
              </div>
              <div id="math-ans-box" class="math-box-q" style="font-size:30px;">?</div>
              <div class="compare-group">
                <div class="compare-emojis">${rEmo}</div>
                <span class="compare-num">${q.right}</span>
              </div>
            </div>
            <div style="font-size:12.5px;font-weight:800;color:#065F46;">
              <b>&lt;</b> Lebih kecil &nbsp;•&nbsp; <b>=</b> Sama &nbsp;•&nbsp; <b>&gt;</b> Lebih besar
            </div>
          </div>
        `;
      } else {
        const seqHtml = q.seq
          .map((n, k) =>
            k === q.missingPos
              ? `<span id="math-ans-box" class="math-box-q">?</span>`
              : `<span style="padding:4px 12px;background:#D1FAE5;border-radius:14px;color:#065F46;">${n}</span>`
          )
          .join('');
        sceneHtml = `
          <div class="count-scene">
            <div style="font-size:13.5px;font-weight:800;color:#065F46;margin-bottom:8px;">
              Lengkapi angka yang hilang ya!
            </div>
            <div class="math-equation">${seqHtml}</div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="module-header">
          <div class="module-badge-pill">🔢 Berhitung • Lv ${level}</div>
          <div class="q-progress-wrap">
            <div class="q-progress-label">
              <span>Soal ${idx + 1} / ${questions.length}</span>
              <span>⭐ ${firstTryCorrect}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="stage-card">
          <div id="calc-instr" class="instruction-banner">🔊 Dengar Soal</div>
          ${sceneHtml}
          <div class="options-grid ${q.options.length === 3 ? 'cols-3' : ''}">
            ${q.options
              .map(
                (opt) =>
                  `<button class="option-btn" data-val="${opt}">${opt === '<' ? '&lt;' : opt === '>' ? '&gt;' : opt}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="stage-nav">
          <button id="btn-hear" class="btn-3d btn-sky btn-sm">🔊 Ulangi Soal</button>
          <button id="btn-next" class="btn-3d btn-mango btn-sm ${solved ? '' : 'hidden'}">
            ${idx === questions.length - 1 ? '🏁 Selesai!' : 'Soal Berikutnya ➡️'}
          </button>
        </div>
      `;

      // Interactive tap-to-count for Level 1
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
            BimbaAudio.speak(String(tappedCount), { force: true, rate: 1.0, pitch: 1.15 });
          });
        });
      }

      const hear = () => BimbaAudio.speak(q.spoken, { force: true });
      container.querySelector('#calc-instr').addEventListener('click', hear);
      container.querySelector('#btn-hear').addEventListener('click', hear);

      container.querySelectorAll('.option-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (solved) return;
          const raw = btn.getAttribute('data-val');
          const correct = String(raw) === String(q.answer);
          if (correct) {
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
        if (idx < questions.length - 1) {
          idx++;
          render();
        } else {
          const durationSec = Math.round((Date.now() - startTs) / 1000);
          onFinish({
            moduleId: 'berhitung',
            level,
            durationSec,
            correct: Math.max(firstTryCorrect, 1),
            total: questions.length
          });
        }
      });

      if (BimbaStorage.getSettings().autoRead) {
        setTimeout(() => BimbaAudio.speak(q.spoken, { rate: 0.9 }), 250);
      }
    }

    render();
    return () => {};
  }

  return { start };
})();
