/* =====================================================================
   Modul 5: MERANGKAI & DIKTE — Kurikulum biMBA AIUEO (7 Level)
   Lv 1: 4HVK    | Lv 2: 4HVS    | Lv 3: 5HVS
   Lv 4: D-4HVK  | Lv 5: D-4HVS  | Lv 6: D-5HVS (Dikte Suara Google!)
   Lv 7: 4HKS (Merangkai Kalimat Sederhana!)
   ===================================================================== */

window.MerangkaiModule = (function () {
  function buildItems(level) {
    const D = window.BIMBA_DATA;
    if (level === 1 || level === 4) {
      return D.pickRandom(D.WORDS_4HVK, 6).map((x) => ({
        code: level === 4 ? 'D-4HVK' : '4HVK',
        mode: 'letters',
        isDictation: level === 4,
        word: x.word,
        emoji: x.emoji,
        spoken: level === 4 ? `Dikte: susun huruf untuk kata ${x.word.toLowerCase()}. ${x.spell}` : `Susun kata kembar ${x.word.toLowerCase()}.`,
        targetPieces: x.word.split(''),
        bank: D.shuffle(x.word.split(''))
      }));
    }
    if (level === 2 || level === 5) {
      return D.pickRandom(D.WORDS_4HVS, 6).map((x) => ({
        code: level === 5 ? 'D-4HVS' : '4HVS',
        mode: level === 2 ? 'syllable' : 'letters',
        isDictation: level === 5,
        word: x.word,
        emoji: x.emoji,
        spoken: level === 5 ? `Dikte: susun huruf untuk kata ${x.word.toLowerCase()}. ${x.spell}` : `Susun suku kata untuk gambar ${x.word.toLowerCase()}.`,
        targetPieces: level === 2 ? x.syllables.slice() : x.word.split(''),
        bank: level === 2
          ? D.shuffle([...x.syllables, ...D.shuffle(['BA', 'KU', 'TA', 'MI', 'SI', 'PO'].filter((e) => !x.syllables.includes(e))).slice(0, 2)])
          : D.shuffle(x.word.split(''))
      }));
    }
    if (level === 3 || level === 6) {
      return D.pickRandom(D.WORDS_5HVS, 5).map((x) => ({
        code: level === 6 ? 'D-5HVS' : '5HVS',
        mode: 'letters',
        isDictation: level === 6,
        word: x.word,
        emoji: x.emoji,
        spoken: level === 6 ? `Dikte lima huruf: ${x.word.toLowerCase()}. ${x.spell}` : `Susun kata lima huruf ${x.word.toLowerCase()}.`,
        targetPieces: x.word.split(''),
        bank: D.shuffle(x.word.split(''))
      }));
    }
    return D.pickRandom(D.SENTENCES_4HKS, 5).map((x) => ({
      code: '4HKS',
      mode: 'syllable',
      isDictation: false,
      word: x.text,
      emoji: x.emoji,
      spoken: `Susun kalimat sederhana: ${x.text.toLowerCase()}.`,
      targetPieces: x.words.slice(),
      bank: D.shuffle(x.words.slice())
    }));
  }

  function start(container, level, onFinish) {
    const items = buildItems(level);
    let idx = 0, firstTryCorrect = 0, wrongOnCurrent = false, solved = false;
    let slots = [], usedBank = new Set();
    const startTs = Date.now();

    function resetRound() {
      wrongOnCurrent = false; solved = false; usedBank = new Set();
      slots = items[idx].targetPieces.map(() => null);
    }

    function render() {
      const it = items[idx];
      const pct = Math.round((idx / items.length) * 100);

      container.innerHTML = `
        <div class="module-header">
          <div class="module-badge-pill"><span class="code-tag">${it.code}</span> ${it.isDictation ? 'Dikte' : 'Rangkai'}</div>
          <div class="q-progress-wrap">
            <div class="q-progress-label"><span>Soal ${idx + 1}/${items.length}</span><span>⭐ ${firstTryCorrect}</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        </div>

        <div class="stage-card">
          <div id="build-instr" class="instruction-banner">
            🔊 ${it.isDictation ? 'Dengarkan Dikte Google & susun hurufnya!' : it.code === '4HKS' ? 'Susun kata menjadi kalimat utuh!' : 'Susun balok dengan benar!'}
          </div>

          ${it.isDictation
            ? `<div class="dicte-banner">
                <div style="font-size:48px;">${solved ? it.emoji : '🎧'}</div>
                <div style="font-size:13.5px;font-weight:800;color:#9A3412;margin:4px 0 8px;">
                  ${solved ? `Hebat! Katanya adalah <b>${it.word}</b>!` : 'Mode Dikte: Tekan tombol untuk mendengar kata!'}
                </div>
                <button id="btn-hint-word" class="btn-3d btn-berry btn-sm">🔊 Ulangi Dikte</button>
              </div>`
            : `<div class="scramble-clue">
                <div class="scramble-emoji">${it.emoji}</div>
                <button id="btn-hint-word" class="btn-3d btn-white btn-sm" style="margin-top:6px;">💡 Dengar Petunjuk</button>
              </div>`}

          <div class="answer-slots">
            ${slots.map((placed, sIdx) => `<button class="slot-tile ${it.mode === 'syllable' ? 'syllable' : ''} ${placed ? 'filled' : ''} ${solved ? 'correct-all' : ''}" data-slot="${sIdx}">${placed ? placed.val : ''}</button>`).join('')}
          </div>

          <div class="bank-tiles">
            ${it.bank.map((piece, bIdx) => `<button class="bank-tile ${it.mode === 'syllable' ? 'syllable' : ''} ${usedBank.has(bIdx) ? 'used' : ''}" data-bidx="${bIdx}" data-val="${piece}">${piece}</button>`).join('')}
          </div>
        </div>

        <div class="stage-nav">
          <button id="btn-reset-word" class="btn-3d btn-white btn-sm">🔄 Ulang Susun</button>
          <button id="btn-next" class="btn-3d btn-mango btn-sm ${solved ? '' : 'hidden'}">${idx === items.length - 1 ? '🏁 Selesai!' : 'Berikutnya ➡️'}</button>
        </div>
      `;

      const speakClue = () => BimbaAudio.speak(it.spoken, { force: true, rate: 0.86 });
      container.querySelector('#btn-hint-word').addEventListener('click', speakClue);
      container.querySelector('#build-instr').addEventListener('click', speakClue);

      container.querySelectorAll('.bank-tile').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (solved) return;
          const bIdx = Number(btn.getAttribute('data-bidx'));
          const val = btn.getAttribute('data-val');
          const emptyIdx = slots.findIndex((s) => s === null);
          if (emptyIdx === -1 || usedBank.has(bIdx)) return;

          slots[emptyIdx] = { val, bIdx };
          usedBank.add(bIdx);
          BimbaAudio.playPop();
          BimbaAudio.speak(val.length === 1 ? val : val.toLowerCase(), { rate: 1.0, pitch: 1.15 });

          if (slots.every((s) => s !== null)) {
            const sep = it.code === '4HKS' ? ' ' : '';
            if (slots.map((s) => s.val).join(sep) === it.targetPieces.join(sep)) {
              solved = true;
              if (!wrongOnCurrent) firstTryCorrect++;
              render();
              BimbaAudio.praiseCorrect(it.word.toLowerCase());
              return;
            } else {
              wrongOnCurrent = true;
              render();
              BimbaAudio.praiseRetry();
              setTimeout(() => { slots = it.targetPieces.map(() => null); usedBank = new Set(); render(); }, 700);
              return;
            }
          }
          render();
        });
      });

      container.querySelectorAll('.slot-tile.filled').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (solved) return;
          const sIdx = Number(btn.getAttribute('data-slot'));
          if (!slots[sIdx]) return;
          usedBank.delete(slots[sIdx].bIdx);
          slots[sIdx] = null;
          BimbaAudio.playPop();
          render();
        });
      });

      container.querySelector('#btn-reset-word').addEventListener('click', () => {
        if (solved) return;
        slots = it.targetPieces.map(() => null);
        usedBank = new Set();
        BimbaAudio.playPop();
        render();
      });

      container.querySelector('#btn-next').addEventListener('click', () => {
        BimbaAudio.playPop();
        if (idx < items.length - 1) { idx++; resetRound(); render(); }
        else onFinish({ moduleId: 'merangkai', level, durationSec: Math.round((Date.now() - startTs) / 1000), correct: Math.max(firstTryCorrect, 1), total: items.length });
      });
    }

    resetRound();
    render();
    if (BimbaStorage.getSettings().autoRead) setTimeout(() => BimbaAudio.speak(items[0].spoken, { rate: 0.86 }), 280);
    return () => {};
  }

  return { start };
})();
