/**
 * The chair next to the quote draws itself on the empty sheet while the visitor scrolls, on phones only.
 * What has been drawn stays. Without this script the finished drawing is simply there.
 */
const card = document.querySelector<HTMLElement>('.human');
const drawn = card?.querySelector('img');
if (card && drawn && matchMedia('(max-width: 760px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const blank = new Image();
  blank.alt = '';
  blank.src = card.dataset.blank!;
  blank.decode().then(() => {
    // already on the screen: do not take the drawing away again
    if (card.getBoundingClientRect().bottom < innerHeight * .8) return;
    drawn.closest('picture')!.before(blank);
    card.classList.add('draws');
    let now = 0;
    let goal = 0;
    let running = false;
    const step = () => {
      now += (goal - now) * .07;
      if (goal - now < .002) now = goal;
      card.style.setProperty('--p', now.toFixed(4));
      if (now >= 1) { removeEventListener('scroll', measure); card.classList.remove('draws'); }
      running = now < goal;
      if (running) requestAnimationFrame(step);
    };
    const measure = () => {
      const { top, height } = card.getBoundingClientRect();
      // from the sheet peeking in at the bottom until all of it is comfortably in view
      const start = innerHeight * .92 - (top + height * .5);
      goal = Math.max(goal, Math.min(1, start / (height * .42 + innerHeight * .15)));
      if (!running && goal > now) { running = true; requestAnimationFrame(step); }
    };
    addEventListener('scroll', measure, { passive: true });
    measure();
  }).catch(() => { /* the finished drawing stays */ });
}
export {};
