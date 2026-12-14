// Scrambling headline: each letter flickers through junk characters on its own
// random clock, then locks onto the next phrase. Timed in milliseconds, so it
// runs at the same speed on every monitor.
(() => {
  const PHRASES = ['MERGE THE DEAD.', 'CALL THE PITS.', 'RULE THE PRIDE.'];
  const HOLD_MS = 2200;    // how long a finished phrase stays up
  const SPREAD_MS = 650;   // latest start, and longest flicker, per letter
  const FLICKER_MS = 60;   // how often a junk character changes
  const JUNK = '!<>-_\\/[]{}=+*^?#';

  const el = document.querySelector('[data-scramble]');
  if (!el) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const junk = () => JUNK[Math.floor(Math.random() * JUNK.length)];

  function morph(from, to, done) {
    const slots = Array.from({ length: Math.max(from.length, to.length) }, (_, i) => {
      const start = Math.random() * SPREAD_MS;
      return {
        from: from[i] || '', to: to[i] || '',
        start, end: start + Math.random() * SPREAD_MS,
        char: junk(), changed: 0,
      };
    });
    let began = null;

    function frame(now) {
      if (began === null) began = now;
      const t = now - began;
      let locked = 0;
      el.replaceChildren(...slots.map((s) => {
        if (t >= s.end) { locked++; return s.to; }
        if (t < s.start) return s.from;
        if (t - s.changed > FLICKER_MS) { s.char = junk(); s.changed = t; }
        const span = document.createElement('span');
        span.className = 'junk';
        span.textContent = s.char;
        return span;
      }));
      if (locked < slots.length) requestAnimationFrame(frame);
      else { el.textContent = to; done(); }
    }
    requestAnimationFrame(frame);
  }

  let index = 0;
  function next() {
    if (still.matches) { setTimeout(next, HOLD_MS); return; }
    const from = PHRASES[index];
    index = (index + 1) % PHRASES.length;
    morph(from, PHRASES[index], () => setTimeout(next, HOLD_MS));
  }
  setTimeout(next, HOLD_MS);
})();
