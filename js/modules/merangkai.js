/* =====================================================================
   Modul 5: MERANGKAI HURUF / KATA
   Level 1: Lengkapi 1 Huruf Hilang
   Level 2: Susun 2 Suku Kata
   Level 3: Rangkai Kata 3–4 Huruf
   Level 4: Rangkai Kata 5–7 Huruf
   ===================================================================== */

window.MerangkaiModule = (function () {
  const DISTRACTOR_LETTERS = 'ABDEGHIKLMNOPRSTU';

  function buildItems(level) {
    const D = window.BIMBA_DATA;
    const pool = D.WORD_BUILD[level] || D.WORD_BUILD[1];
    const count = level === 4 ? 5 : 6;
    const chosen = D.pickRandom(pool, Math.min(count, pool.length));

    return chosen.map((entry) => {
      if (level === 1) {
        const chars = entry.word.split('');
        const target = chars[entry.missingIdx];
        const distractors = new Set([target]);
        while (distractors.size < 4) {
          distractors.add(DISTRACTOR_LETTERS[Math.floor(Math.random() * DISTRACTOR_LETTERS.length)]);
        }
        return {
          mode: 'missing',
          word: entry.word,
          emoji: entry.emoji,
          chars,
          missingIdx: entry.missingIdx,
          targetPieces: [target],
          bank: D.shuffle(Array.from(distractors))
        };
      }
      if (level === 2) {
        const extraPool = ['BA', 'KU', 'TA', 'MI', 'SI', 'PO'];
        const extras = D.shuffle(extraPool.filter((e) => !entry.parts.includes(e))).slice(0, 2);
        return {
          mode: 'syllable',
          word: entry.word,
          emoji: entry.emoji,
          targetPieces: entry.parts.slice(),
          bank: D.shuffle([...entry.parts, ...extras])
        };
      }
      const pieces = entry.word.split('');
      return {
        mode: 'letters',
        word: entry.word,
        emoji: entry.emoji,
        targetPieces: pieces,
        bank: D.shuffle(pieces.slice())
      };
    });
  }

  function start(container, level, onFinish) {
    const items = buildItems(level);
    let idx = 0;
    let firstTryCorrect = 0;
    let wrongOnCurrent = false;
    let solved = false;
    let slots = [];
    let usedBank = new Set();
    const startTs = Date.now();

    function resetRound() {
      const it = items[idx];
      wrongOnCurrent = false;
      solved = false;
      usedBank = new Set();
      slots = it.targetPieces.map(() => null);
    }

    function render() {
      const it = items[idx];
      const pct = Math.round((idx / items.length) * 100);

      let slotsHtml = '';
      if (it.mode === 'missing') {
        slotsHtml = it.chars
          .map((ch, i) => {
            if (i === it.missingIdx) {
              const placed = slots[0];
              return `<button class="slot-tile ${placed ? 'filled' : ''} ${solved ? 'correct-all' : ''}" data-slot="0">${placed ? placed.val : '?'}</button>`;
            }
            return `<span class="slot-tile locked ${solved ? 'correct-all' : ''}">${ch}</span>`;
          })
          .join('');
      } else {
        slotsHtml = slots
          .map((placed, sIdx) => {
            const cls = `slot-tile ${it.mode === 'syllable' ? 'syllable' : ''} ${placed ? 'filled' : ''} ${solved ? 'correct-all' : ''}`;
            return `<button class="${cls}" data-slot="${sIdx}">${placed ? placed.val : ''}</button>`;
          })
          .join('');
      }

      const bankHtml = it.bank
        .map((piece, bIdx) => {
          const isUsed = usedBank.has(bIdx);
          return `<button class="bank-tile ${it.mode === 'syllable' ? 'syllable' : ''} ${isUsed ? 'used' : ''}" data-bidx="${bIdx}" data-val="${piece}">${piece}</button>`;
        })
        .join('');

      container.innerHTML = `
        <div class="module-header">
          <div class="module-badge-pill">🔤 Merangkai • Lv ${level}</div>
          <div class="q-progress-wrap">
            <div class="q-progress-label">
              <span>Kata ${idx + 1} / ${items.length}</span>
              <span>⭐ ${firstTryCorrect}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="stage-card">
          <div id="build-instr" class="instruction-banner">
            🔊 ${it.mode === 'missing' ? 'Pilih huruf yang hilang!' : it.mode === 'syllable' ? 'Susun suku kata menjadi kata!' : 'Susun balok huruf menjadi kata!'}
          </div>

          <div class="scramble-clue">
            <div class="scramble-emoji">${it.emoji}</div>
            <button id="btn-hint-word" class="btn-3d btn-white btn-sm" style="margin-top:6px;">
              💡 Dengar Petunjuk
            </button>
          </div>

          <div class="answer-slots">${slotsHtml}</div>
          <div class="bank-tiles">${bankHtml}</div>
        </div>

        <div class="stage-nav">
          <button id="btn-reset-word" class="btn-3d btn-white btn-sm">🔄 Ulang Susun</button>
          <button id="btn-next" class="btn-3d btn-mango btn-sm ${solved ? '' : 'hidden'}">
            ${idx === items.length - 1 ? '🏁 Selesai!' : 'Kata Berikutnya ➡️'}
          </button>
        </div>
      `;

      const speakClue = () => {
        BimbaAudio.speak(`Susun kata untuk gambar ${it.word.toLowerCase()}.`, { force: true, rate: 0.88 });
      };
      container.querySelector('#btn-hint-word').addEventListener('click', speakClue);
      container.querySelector('#build-instr').addEventListener('click', speakClue);

      // Place piece into first empty slot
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

          // Check completion
          if (slots.every((s) => s !== null)) {
            const built = slots.map((s) => s.val).join('');
            const target = it.targetPieces.join('');
            if (built === target) {
              solved = true;
              if (!wrongOnCurrent) firstTryCorrect++;
              render();
              BimbaAudio.praiseCorrect();
              setTimeout(() => {
                BimbaAudio.speak(`${it.word.toLowerCase()}!`, { rate: 0.9, pitch: 1.15 });
              }, 1100);
              return;
            } else {
              wrongOnCurrent = true;
              render();
              BimbaAudio.praiseRetry();
              setTimeout(() => {
                slots = it.targetPieces.map(() => null);
                usedBank = new Set();
                render();
              }, 700);
              return;
            }
          }
          render();
        });
      });

      // Remove piece from slot when tapped
      container.querySelectorAll('.slot-tile.filled').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (solved) return;
          const sIdx = Number(btn.getAttribute('data-slot'));
          const item = slots[sIdx];
          if (!item) return;
          usedBank.delete(item.bIdx);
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
        if (idx < items.length - 1) {
          idx++;
          resetRound();
          render();
        } else {
          const durationSec = Math.round((Date.now() - startTs) / 1000);
          onFinish({
            moduleId: 'merangkai',
            level,
            durationSec,
            correct: Math.max(firstTryCorrect, 1),
            total: items.length
          });
        }
      });
    }

    resetRound();
    render();
    if (BimbaStorage.getSettings().autoRead) {
      setTimeout(() => {
        BimbaAudio.speak(`Susun kata untuk gambar ${items[0].word.toLowerCase()}.`, { rate: 0.88 });
      }, 280);
    }
    return () => {};
  }

  return { start };
})();
