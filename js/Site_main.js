/* Shared UI behaviour for the home page.
   Kept separate from the Three.js module so the page still works
   even if the 3D library fails to load. */

(() => {
  const nav = document.querySelector('.site-nav');

  // ---- Nav background once the page scrolls ----
  const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---- Highlight the nav link for the section in view ----
  const links = [...document.querySelectorAll('.site-nav .nav-link[href^="#"]')];
  const sections = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) =>
            a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`)
          );
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // ---- Close the mobile menu after choosing a link ----
  const collapseEl = document.getElementById('navbarNav');
  document.querySelectorAll('.site-nav .nav-link').forEach((a) =>
    a.addEventListener('click', () => {
      if (collapseEl && collapseEl.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
      }
    })
  );

  // ---- Scroll reveal ----
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // ---- Contact form (front-end only: validates and confirms) ----
  const form = document.getElementById('contactForm');
  const status = document.getElementById('contactStatus');
  if (form && status) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.elements.email;
      const message = form.elements.message;
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      const messageOk = message.value.trim().length > 0;

      email.classList.toggle('invalid', !emailOk);
      message.classList.toggle('invalid', !messageOk);

      if (!emailOk || !messageOk) {
        status.className = 'form-status error';
        status.textContent = !emailOk ? 'Please enter a valid email address.' : 'Please write a message.';
        return;
      }
      status.className = 'form-status';
      status.textContent = 'Thanks! Your message has been noted.';
      form.reset();
    });
  }

  // ---- Rating modal ----
  const submit = document.getElementById('rateSubmit');
  const rateStatus = document.getElementById('rateStatus');
  const modalEl = document.getElementById('rateUsModal');
  if (submit && rateStatus && modalEl) {
    submit.addEventListener('click', () => {
      const chosen = modalEl.querySelector('input[name="rating"]:checked');
      if (!chosen) {
        rateStatus.className = 'form-status mt-3 mb-0 error';
        rateStatus.textContent = 'Pick a star rating first.';
        return;
      }
      rateStatus.className = 'form-status mt-3 mb-0';
      rateStatus.textContent = `Thank you for rating us ${chosen.value}/5!`;
      setTimeout(() => {
        bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        modalEl.querySelectorAll('input[name="rating"]').forEach((i) => (i.checked = false));
        modalEl.querySelector('textarea').value = '';
        rateStatus.textContent = '';
      }, 1400);
    });
  }
})();
