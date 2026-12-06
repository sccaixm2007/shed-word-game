// Game state and rules: one move sheds a single letter; Clean Sweep rewards a shed pile that spells a word.
const SCORE = { perLetter: 10, undo: -15, hint: -25, cleanSweep: 100 };
let state;

function startPuzzle(word, label) {
  state = { history: [word], shed: [], score: 0, label, done: false };
}
function currentWord() { return state.history[state.history.length - 1]; }

// The one letter missing from `current` when `next` is made of its letters, or null if `next` doesn't fit.
function shedLetter(current, next) {
  const left = [...current];
  for (const ch of next) {
    const i = left.indexOf(ch);
    if (i < 0) return null;
    left.splice(i, 1);
  }
  return left.length === 1 ? left[0] : null;
}

// Try a move. Returns {ok:false, reason} or {ok:true, shed, deadEnd, finished}.
function playMove(next) {
  const current = currentWord();
  if (next.length !== current.length - 1) return { ok: false, reason: `Need a ${current.length - 1}-letter word.` };
  const shed = shedLetter(current, next);
  if (!shed) return { ok: false, reason: `“${next}” uses letters you don't have. Keep all but one of ${current.toUpperCase()}.` };
  if (!WORD_SET.has(next)) return { ok: false, reason: `“${next}” isn't in my dictionary.` };
  state.history.push(next); state.shed.push(shed); state.score += SCORE.perLetter * next.length;
  const finished = next.length === 2;
  if (finished) state.done = true;
  return { ok: true, shed, finished, deadEnd: !finished && !canReachTwo(signature(next)) };
}

function undoMove() {
  if (state.history.length < 2 || state.done) return false;
  state.history.pop(); state.shed.pop(); state.score += SCORE.undo;
  return true;
}

// Letters of the current word whose removal still leaves a way down.
function safeShedLetters() {
  const word = currentWord(), safe = [];
  for (let i = 0; i < word.length; i++) {
    const rest = signature(word.slice(0, i) + word.slice(i + 1));
    if (rest in WORDS_BY_SIGNATURE && canReachTwo(rest)) safe.push(word[i]);
  }
  return safe;
}

// The word spelled by the shed pile, if any (Clean Sweep).
function sweepWord() { return (WORDS_BY_SIGNATURE[signature(state.shed.join(''))] || [])[0]; }

function seededRandom(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function dailyStart() {
  const d = new Date(), key = d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
  return { word: window.SHED_STARTS[Math.floor(seededRandom(key)() * window.SHED_STARTS.length)], label: 'Daily ' + d.toISOString().slice(0, 10) };
}
function randomStart() { return { word: window.SHED_STARTS[Math.floor(Math.random() * window.SHED_STARTS.length)], label: 'Random' }; }
