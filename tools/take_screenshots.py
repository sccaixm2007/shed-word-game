# Drives the real game in headless Chromium and saves 3 screenshots of actual play (no editing).
import sys
from playwright.sync_api import sync_playwright
PATH_JS = """() => {
  // find a path where the shed letters also spell a word, from the daily start
  const start = currentWord();
  function go(word, shed, path) {
    if (word.length === 2) return WORDS_BY_SIGNATURE[signature(shed)] ? path : null;
    const seen = new Set();
    for (let i = 0; i < word.length; i++) {
      const rest = word.slice(0, i) + word.slice(i + 1), sig = signature(rest);
      if (seen.has(sig) || !(sig in WORDS_BY_SIGNATURE)) continue; seen.add(sig);
      for (const w of WORDS_BY_SIGNATURE[sig]) { const r = go(w, shed + word[i], path.concat(w)); if (r) return r; }
    }
    return null;
  }
  return go(start, '', []);
}"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1100, 'height': 700})
    pg.goto('http://localhost:8099/'); pg.wait_for_timeout(500)
    path = pg.evaluate(PATH_JS); print(path)
    pg.screenshot(path='screenshots/1-start.jpg', type='jpeg', quality=82)
    for w in path[:2]:
        pg.fill('#inp', w); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    nxt = path[2]; pg.type('#inp', nxt, delay=40); pg.wait_for_timeout(400)   # typing: a tile fades
    pg.screenshot(path='screenshots/2-play.jpg', type='jpeg', quality=82)
    for w in path[2:]:
        pg.fill('#inp', w); pg.keyboard.press('Enter'); pg.wait_for_timeout(300)
    pg.screenshot(path='screenshots/3-sweep.jpg', type='jpeg', quality=82)
    b.close()
