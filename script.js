// Small interaction script: nav toggle, year, scroll reveal, Fabergé Egg animation, and Scenic Archive modal

document.addEventListener('DOMContentLoaded', function () {
  // year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // nav toggle for small screens
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      const expanded = nav.classList.contains('open');
      navToggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  }

  // IntersectionObserver for reveal on scroll
  const revealElems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElems.forEach(el => obs.observe(el));
  } else {
    // fallback: reveal everything
    revealElems.forEach(el => el.classList.add('active'));
  }

  // Optional: subtle hover pointer animation for CTA
  const ctas = document.querySelectorAll('.btn.primary');
  ctas.forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      btn.animate([{ transform: 'translateY(-2px)' }, { transform: 'translateY(0)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
    });
  });

  // Fabergé Egg Archive CTA animation + delayed redirect
  const fabergeBtn = document.getElementById('fabergeEggBtn');
  if (fabergeBtn) {
    let isNavigating = false;

    fabergeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (isNavigating) return;
      isNavigating = true;

      const destination = fabergeBtn.getAttribute('href');
      fabergeBtn.classList.add('is-open');

      setTimeout(() => {
        window.location.href = destination;
      }, 650);
    });
  }

  // Scenic Archive Project Modal (past-projects.html)
  const scenicModal = document.getElementById('scenicModal');
  if (scenicModal) {
    const modalTitle = document.getElementById('scenicModalTitle');
    const modalDesc = document.getElementById('scenicModalDesc');
    const stageBtn = document.getElementById('scenicStageBtn');
    const stageImg = document.getElementById('scenicStageImg');
    const zoomBadge = document.getElementById('scenicZoomBadge');
    const captionEl = document.getElementById('scenicPhotoCaption');
    const counterEl = document.getElementById('scenicPhotoCounter');
    const prevBtn = document.getElementById('scenicPrevBtn');
    const nextBtn = document.getElementById('scenicNextBtn');
    const filmstrip = document.getElementById('scenicFilmstrip');
    const closeBtn = document.getElementById('scenicCloseBtn');

    let currentPhotos = [];
    let currentIndex = 0;
    let isZoomed = false;

    function normalizePhotos(rawPhotos) {
      return rawPhotos
        .map((item) => {
          if (typeof item === 'string') {
            return { src: item, caption: '' };
          }
          if (item && typeof item === 'object' && item.src) {
            return { src: item.src, caption: item.caption || '' };
          }
          return null;
        })
        .filter(Boolean);
    }

    function setZoomState(zoomed) {
      isZoomed = zoomed;
      stageBtn.classList.toggle('is-zoomed', isZoomed);
      zoomBadge.textContent = isZoomed
        ? 'Full view active (click to fill frame)'
        : 'Click image for full / up-close view';
    }

    function renderSlide(index) {
      if (!currentPhotos.length) return;
      currentIndex = (index + currentPhotos.length) % currentPhotos.length;
      const active = currentPhotos[currentIndex];

      setZoomState(false);
      stageImg.src = active.src;
      stageImg.alt = active.caption || `${modalTitle.textContent} photo ${currentIndex + 1}`;
      captionEl.textContent = active.caption;
      counterEl.textContent = `${currentIndex + 1} / ${currentPhotos.length}`;

      const showNav = currentPhotos.length > 1;
      prevBtn.style.display = showNav ? 'inline-flex' : 'none';
      nextBtn.style.display = showNav ? 'inline-flex' : 'none';

      filmstrip.querySelectorAll('.scenic-film-item').forEach((thumbBtn, idx) => {
        thumbBtn.classList.toggle('is-active', idx === currentIndex);
        if (idx === currentIndex) {
          thumbBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      });
    }

    function buildFilmstrip() {
      filmstrip.innerHTML = '';
      currentPhotos.forEach((photo, idx) => {
        const thumbBtn = document.createElement('button');
        thumbBtn.type = 'button';
        thumbBtn.className = 'scenic-film-item';
        thumbBtn.setAttribute('aria-label', `View photo ${idx + 1} of ${currentPhotos.length}`);

        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.caption || `${modalTitle.textContent} thumbnail ${idx + 1}`;

        thumbBtn.appendChild(img);
        thumbBtn.addEventListener('click', () => renderSlide(idx));
        filmstrip.appendChild(thumbBtn);
      });
    }

    document.querySelectorAll('.scenic-card').forEach((card) => {
      const openBtn = card.querySelector('.scenic-open-btn');
      const thumbBtn = card.querySelector('.scenic-thumb-btn');

      const openHandler = () => {
        modalTitle.textContent = card.dataset.title || 'Scenic Project';
        modalDesc.textContent = card.dataset.description || '';

        let parsed = [];
        try {
          parsed = JSON.parse(card.dataset.photos || '[]');
        } catch (err) {
          parsed = [];
        }

        currentPhotos = normalizePhotos(parsed);
        buildFilmstrip();
        renderSlide(0);
        scenicModal.classList.add('is-open');
      };

      if (thumbBtn) thumbBtn.addEventListener('click', openHandler);
      if (openBtn) openBtn.addEventListener('click', openHandler);
    });

    stageBtn.addEventListener('click', () => setZoomState(!isZoomed));
    prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
    nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

    const closeModal = () => {
      setZoomState(false);
      scenicModal.classList.remove('is-open');
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    scenicModal.addEventListener('click', (e) => {
      if (e.target === scenicModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (!scenicModal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowRight' && currentPhotos.length > 1) renderSlide(currentIndex + 1);
      if (e.key === 'ArrowLeft' && currentPhotos.length > 1) renderSlide(currentIndex - 1);
    });
  }
});