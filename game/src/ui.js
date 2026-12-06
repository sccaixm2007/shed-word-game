// Screen drawing and input: tiles, the shed pile, messages, buttons and the end-of-game card.
const $ = id => document.getElementById(id);
function say(html, cls = '') { $('msg').innerHTML = html; $('msg').className = 'msg ' + cls; }

// Draw the current word; while typing, fade the tile that the typed word would shed.
function render(typed = '') {
  const word = currentWord();
  let fading = -1;
  if (typed.length === word.length - 1) {
    const left = [...word]; let fits = true;
    for (const ch of typed) { const i = left.indexOf(ch); if (i < 0) { fits = false; break; } left[i] = null; }
    if (fits) fading = left.findIndex(x => x);
  }
  $('cur').innerHTML = [...word].map((c, i) => `<div class="tile${i === fading ? ' go' : ''}">${c}</div>`).join('');
  $('shed').innerHTML = state.shed.map(c => `<div class="tile shed">${c}</div>`).join('') || '<span class="score">nothing yet</span>';
  const stepsLeft = word.length - 2;
  $('score').textContent = `${state.label} · score ${state.score} · ${stepsLeft} shed${stepsLeft === 1 ? '' : 's'} to go`;
  $('undo').disabled = state.history.length < 2 || state.done;
  $('hint').disabled = state.done;
}

function begin({ word, label }) {
  startPuzzle(word, label);
  $('end').innerHTML = ''; $('inp').disabled = false; $('go').disabled = false; $('inp').value = '';
  say(''); render(); $('inp').focus();
}

function submitWord() {
  if (state.done) return;
  const next = $('inp').value.trim().toLowerCase();
  if (!next) return;
  const result = playMove(next);
  if (!result.ok) return say(result.reason, 'bad');
  $('inp').value = '';
  if (result.finished) return showEnd();
  if (result.deadEnd) say(`Dead end! Nothing below “${next}”. Undo and rethink.`, 'bad');
  else say(`Shed <b>${result.shed.toUpperCase()}</b> → ${next.toUpperCase()}`, 'ok');
  render();
}

function showEnd() {
  const sweep = sweepWord();
  if (sweep) state.score += SCORE.cleanSweep;
  render(); $('inp').disabled = true; $('go').disabled = true; say('');
  const share = `SHED ${state.label}\n${state.history.join(' → ')}\n${sweep ? '✨ Clean Sweep: ' + sweep.toUpperCase() : 'no sweep'} · ${state.score} pts`;
  $('end').innerHTML = `<div class="msg ok big">${sweep ? `✨ CLEAN SWEEP! Your shed letters spell <b>${sweep.toUpperCase()}</b> (+${SCORE.cleanSweep})` : 'You made it down to two letters.'}</div>
    ${sweep ? '' : '<div class="score">Tip: some start words allow a path where the shed letters themselves spell a word.</div>'}
    <pre>${share}</pre><button id="copy">Copy result</button>`;
  $('copy').onclick = () => navigator.clipboard && navigator.clipboard.writeText(share);
}

function giveHint() {
  if (state.done) return;
  const safe = safeShedLetters();
  if (!safe.length) return say('This is a dead end — undo.', 'bad');
  state.score += SCORE.hint;
  say(`Hint: shedding <b>${safe[Math.floor(Math.random() * safe.length)].toUpperCase()}</b> keeps you alive.`);
  render();
}

$('go').onclick = submitWord;
$('inp').onkeydown = e => { if (e.key === 'Enter') submitWord(); };
$('inp').oninput = e => { e.target.value = e.target.value.replace(/[^a-z]/gi, ''); render(e.target.value.toLowerCase()); };
$('undo').onclick = () => { if (undoMove()) { say(''); render(); } };
$('hint').onclick = giveHint;
$('daily').onclick = () => begin(dailyStart());
$('rand').onclick = () => begin(randomStart());
begin(dailyStart());
