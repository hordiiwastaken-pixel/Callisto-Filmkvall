// Mark JS as active so text elements only hide when animations can actually run
document.documentElement.classList.add('js-enabled');

const revealElements = document.querySelectorAll('.reveal');
const skeletonOverlay = document.getElementById('skeleton-overlay');

function staggerCardContents(container, baseDelay) {
  const items = container.querySelectorAll(
    '.register-eyebrow, h2, h3, p, .fact-item, .film-callout, .timeline-item, .btn-register'
  );

  items.forEach((item, index) => {
    const itemDelay = baseDelay + (index + 1) * 110;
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
        const cardDelay = visibleCount++ * 160;
        entry.target.style.transitionDelay = `${cardDelay}ms`;

        staggerCardContents(entry.target, cardDelay);
        entry.target.classList.add('active');

        // Stop observing once revealed so animations play only once per visit
        observer.unobserve(entry.target);

        // Clear the inline delay after the animation finishes so card hover effects stay snappy
        setTimeout(() => {
          entry.target.style.removeProperty('transition-delay');
        }, 650 + cardDelay);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach((el) => revealObserver.observe(el));
}

function finishLoading() {
  document.body.classList.remove('is-loading');
  if (skeletonOverlay) {
    skeletonOverlay.classList.add('hidden');
  }

  // Wait two animation frames so the browser paints the initial hidden state
  // before IntersectionObserver adds .active (otherwise transitions are skipped)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      initScrollReveal();
    });
  });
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

/* =========================================
   Floating Registration Reminder Logic
   ========================================= */
(function initFloatingReminder() {
  const reminder = document.getElementById('floating-reminder');
  const closeBtn = document.getElementById('close-reminder');
  const scrollBtn = document.getElementById('scroll-to-register');
  const registerSection = document.getElementById('anmalan-section');
  const mainRegisterBtn = document.querySelector('.btn-register');

  if (!reminder || !registerSection) return;

  const REGISTERED_KEY = 'callisto_has_registered';
  const VISITS_KEY = 'callisto_visit_count';

  // If the user already clicked the registration button in the past, never show the reminder
  if (localStorage.getItem(REGISTERED_KEY) === 'true') {
    return;
  }

  let dismissedThisLoad = false;
  let reachedBottom = false;

  // Track page visits
  const previousVisits = parseInt(localStorage.getItem(VISITS_KEY) || '0', 10);
  const currentVisits = previousVisits + 1;
  localStorage.setItem(VISITS_KEY, String(currentVisits));

  function showReminder() {
    if (dismissedThisLoad || localStorage.getItem(REGISTERED_KEY) === 'true') return;
    reminder.hidden = false;
    requestAnimationFrame(() => {
      reminder.classList.add('visible');
    });
  }

  function hideReminder(permanent = false) {
    reminder.classList.remove('visible');
    setTimeout(() => {
      reminder.hidden = true;
    }, 350);

    if (permanent) {
      localStorage.setItem(REGISTERED_KEY, 'true');
    } else {
      dismissedThisLoad = true;
    }
  }

  // Condition 1: Page opened for the second time (or more)
  if (currentVisits >= 2) {
    setTimeout(showReminder, 800);
  }

  // Condition 2: Scrolled to the bottom of the page and scrolled back up
  window.addEventListener('scroll', () => {
    if (dismissedThisLoad || localStorage.getItem(REGISTERED_KEY) === 'true') return;

    const scrollPosition = window.scrollY + window.innerHeight;
    const pageHeight = document.documentElement.scrollHeight;

    // User reached near the bottom of the page
    if (scrollPosition >= pageHeight - 80) {
      reachedBottom = true;
    } else if (reachedBottom && scrollPosition < pageHeight - 220) {
      // User scrolled back up after reaching the bottom
      showReminder();
    }
  }, { passive: true });

  // Button inside the floating box: smoothly scroll down and hide until user scrolls up again
  if (scrollBtn) {
    scrollBtn.addEventListener('click', () => {
      registerSection.scrollIntoView({ behavior: 'smooth', block: 'center' });

      // Slide the floating box out of view
      reminder.classList.remove('visible');
      setTimeout(() => {
        reminder.hidden = true;
      }, 350);

      // Reset scroll tracking after scrolling completes so scrolling back up triggers it again
      setTimeout(() => {
        reachedBottom = true;
      }, 700);
    });
  }

  // Close cross (×): hides the box until the page is reloaded
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      hideReminder(false);
    });
  }

  // Clicking the actual registration button permanently disables the reminder
  if (mainRegisterBtn) {
    mainRegisterBtn.addEventListener('click', () => {
      hideReminder(true);
    });
  }
})();

/* =========================================
   Smooth Scroll for Top Notice Link
   ========================================= */
const noticeLink = document.querySelector('.notice-link');
const registerTarget = document.getElementById('anmalan-section');
let noticeScrollFrame = null;
let previousScrollBehavior = '';

if (noticeLink && registerTarget) {
  noticeLink.addEventListener('click', (e) => {
    e.preventDefault();

    if (noticeScrollFrame !== null) {
      cancelAnimationFrame(noticeScrollFrame);
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    }

    previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';

    const startY = window.scrollY;
    const targetRect = registerTarget.getBoundingClientRect();
    const targetY = Math.max(
      0,
      Math.min(
        document.documentElement.scrollHeight - window.innerHeight,
        startY + targetRect.top - (window.innerHeight - targetRect.height) / 2
      )
    );
    const distance = targetY - startY;
    const duration = 700;
    const startTime = performance.now();

    function scrollFrame(currentTime) {
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easedProgress = progress < 0.5
        ? 4 * progress ** 3
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      window.scrollTo(0, startY + distance * easedProgress);

      if (progress < 1) {
        noticeScrollFrame = requestAnimationFrame(scrollFrame);
      } else {
        document.documentElement.style.scrollBehavior = previousScrollBehavior;
        noticeScrollFrame = null;
      }
    }

    noticeScrollFrame = requestAnimationFrame(scrollFrame);
  });
}