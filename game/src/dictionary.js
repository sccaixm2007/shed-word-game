// Word lookup: which strings are real words, and which letter-sets can still shrink down to two letters.
const WORD_SET = new Set();
const WORDS_BY_SIGNATURE = {};
for (const length in window.SHED_WORDS) {
  for (const word of window.SHED_WORDS[length].split(' ')) {
    WORD_SET.add(word);
    (WORDS_BY_SIGNATURE[signature(word)] ||= []).push(word);
  }
}

// A word's letters sorted: anagrams share a signature.
function signature(word) { return [...word].sort().join(''); }

const survivalCache = {};
// True when this letter-set can keep shedding one letter at a time (each step a real word) down to two letters.
function canReachTwo(sig) {
  if (sig in survivalCache) return survivalCache[sig];
  let ok = false;
  if (sig.length === 2) ok = sig in WORDS_BY_SIGNATURE;
  else for (let i = 0; i < sig.length && !ok; i++) {
    const rest = sig.slice(0, i) + sig.slice(i + 1);
    if (rest in WORDS_BY_SIGNATURE && canReachTwo(rest)) ok = true;
  }
  return survivalCache[sig] = ok;
}
