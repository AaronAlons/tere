/* =========================================================
   CARRUSEL · TCM Escritura y Narrativas
   Autoplay cada 4.5 s · pausa al hover · swipe · teclado
   ========================================================= */
(function () {
  const carousel = document.getElementById('carousel');
  const track    = document.getElementById('carouselTrack');
  const dotsBox  = document.getElementById('carouselDots');
  if (!carousel || !track || !dotsBox) return;

  const slides  = Array.from(track.querySelectorAll('.carousel-slide'));
  const prevBtn = carousel.querySelector('.carousel-btn.prev');
  const nextBtn = carousel.querySelector('.carousel-btn.next');
  const total   = slides.length;
  let   index   = 0;
  let   timer;
  const AUTOPLAY_MS = 3000;   /* ⏩ 4.5 segundos entre imágenes */

  /* --- Crear los puntos indicadores --- */
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Ir a la imagen ${i + 1}`);
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goTo(i));
    dotsBox.appendChild(dot);
  });
  const dots = Array.from(dotsBox.children);

  /* --- Ir a un slide concreto --- */
  function goTo(i) {
    index = (i + total) % total;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, k) => {
      const active = k === index;
      d.classList.toggle('active', active);
      d.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    restartAutoplay();
  }

  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  /* --- Autoplay --- */
  function restartAutoplay() {
    clearInterval(timer);
    timer = setInterval(next, AUTOPLAY_MS);
  }

  /* --- Controles --- */
  if (nextBtn) nextBtn.addEventListener('click', next);
  if (prevBtn) prevBtn.addEventListener('click', prev);

  /* --- Pausa al pasar el ratón --- */
  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', restartAutoplay);

  /* --- Flechas del teclado --- */
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); prev(); }
  });

  /* --- Swipe táctil --- */
  let startX = 0;
  let startY = 0;
  carousel.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  carousel.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      dx > 0 ? prev() : next();
    }
  });

  /* --- Pausa cuando la pestaña no está visible --- */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(timer);
    else restartAutoplay();
  });

  /* --- Iniciar --- */
  restartAutoplay();
})();