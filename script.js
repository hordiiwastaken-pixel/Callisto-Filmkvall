// Mark JS as active so text elements only hide when animations can actually run
document.documentElement.classList.add('js-enabled');

const revealElements = document.querySelectorAll('.reveal');
const skeletonOverlay = document.getElementById('skeleton-overlay');

function staggerCardContents(container, baseDelay) {
  const items = container.querySelectorAll('h2, h3, p, .schedule-list li, .btn-register');

  items.forEach((item, index) => {
    const itemDelay = baseDelay + (index + 1) * 120;
    item.style.transitionDelay = `${itemDelay}ms`;

    // Clear inline transition-delay after completion so button hover/click transitions stay instant
    setTimeout(() => {
      item.style.removeProperty('transition-delay');
    }, 650 + itemDelay);
  });
}

function initScrollReveal() {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    let visibleCount = 0;

    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const cardDelay = visibleCount++ * 180;
        entry.target.style.transitionDelay = `${cardDelay}ms`;

        staggerCardContents(entry.target, cardDelay);
        entry.target.classList.add('active');

        // Stop observing once revealed so animations play only once per visit
        observer.unobserve(entry.target);

        // Clear the inline delay after the animation finishes so card hover effects stay snappy
        setTimeout(() => {
          entry.target.style.removeProperty('transition-delay');
        }, 700 + cardDelay);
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