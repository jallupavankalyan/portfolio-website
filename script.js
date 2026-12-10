/* Vanilla JS only. No GSAP or Lenis: native CSS covers every effect used. */
(() => {
  'use strict';

  // Set to true only after video files exist in assets/video/ (scene-dev, scene-sec, scene-ai as .mp4, plus -m.mp4 mobile versions).
  const VIDEO_ENABLED = false;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;

  // Close the mobile menu after choosing a link (menu still works without JS).
  document.querySelectorAll('.menu .nav__l').forEach((a) => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));

  // Fade/slide cards in when they enter the viewport.
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // Optional video enhancement: posters are the default and the site never needs the videos.
  if (!VIDEO_ENABLED || reduced || saveData || !('IntersectionObserver' in window)) return;
  const small = matchMedia('(max-width: 900px)').matches;
  const vio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const card = e.target;
      let v = card.querySelector('video');
      if (!e.isIntersecting) { if (v) v.pause(); return; }
      if (!v) {
        v = document.createElement('video');
        v.muted = v.loop = v.playsInline = true;
        v.setAttribute('aria-hidden', 'true');
        const src = card.dataset.video;
        v.src = small ? src.replace('.mp4', '-m.mp4') : src;
        v.onerror = () => v.remove();           // missing file: keep the poster
        card.prepend(v);
      }
      document.querySelectorAll('.pillar video').forEach((o) => { if (o !== v) o.pause(); }); // one at a time
      v.play().catch(() => {});
    });
  }, { rootMargin: '100% 0px' });
  document.querySelectorAll('[data-video]').forEach((el) => vio.observe(el));
})();
