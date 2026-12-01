const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries, observer) => {
  let visibleCount = 0;

  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = `${visibleCount * 180}ms`;
      entry.target.classList.add('active');
      visibleCount++;

      // Stop observing once revealed so it doesn't re-trigger
      observer.unobserve(entry.target);

      // Clear the inline delay after the animation finishes so card hover effects stay snappy
      setTimeout(() => {
        entry.target.style.transitionDelay = '0ms';
      }, 700 + visibleCount * 180);
    }
  });
}, {
  threshold: 0.15
});

revealElements.forEach((el) => revealObserver.observe(el));