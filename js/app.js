(() => {
  'use strict';

  const { $$, drawDyno, updateSusp, updatePortfolio } = window.DukeApp;

  // Sticky chapter navigation scroll-spy
  const navLinks = $$('.chapter-link');
  const chapterIds = ['performance', 'cockpit', 'design', 'suspension', 'details', 'media', 'portfolio'];
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-32% 0px -55% 0px' });

  chapterIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) obs.observe(el);
  });

  // Initial render & resize hook
  if (typeof drawDyno === 'function') {
    drawDyno();
    window.addEventListener('resize', drawDyno);
  }
  if (typeof updateSusp === 'function') updateSusp('city');
  if (typeof updatePortfolio === 'function') updatePortfolio();
})();
