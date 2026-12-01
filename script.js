const revealElements = document.querySelectorAll('.reveal');
const skeletonOverlay = document.getElementById('skeleton-overlay');

function initScrollReveal() {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    let visibleCount = 0;

    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = visibleCount++ * 180;
        entry.target.style.transitionDelay = `${delay}ms`;
        entry.target.classList.add('active');

        // Stop observing once revealed so it doesn't re-trigger
        observer.unobserve(entry.target);

        // Clear the inline delay after the animation finishes so card hover effects stay snappy
        setTimeout(() => {
          entry.target.style.removeProperty('transition-delay');
        }, 700 + delay);
      }
    });
  }, {
    threshold: 0.15
  });

  revealElements.forEach((el) => revealObserver.observe(el));
}

function finishLoading() {
  document.body.classList.remove('is-loading');
  if (skeletonOverlay) {
    skeletonOverlay.classList.add('hidden');
  }
  initScrollReveal();
}

// Wait for images & custom fonts to genuinely finish loading (with a 2.5s safety fallback)
const pageLoaded = new Promise((resolve) => {
  if (document.readyState === 'complete') {
    resolve();
  } else {
    window.addEventListener('load', resolve, { once: true });
  }
});

const fontsLoaded = document.fonts ? document.fonts.ready : Promise.resolve();
const safetyTimeout = new Promise((resolve) => setTimeout(resolve, 2500));

Promise.race([
  Promise.all([pageLoaded, fontsLoaded]),
  safetyTimeout
]).then(finishLoading);