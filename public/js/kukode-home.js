// Home-page-only script — only load this on the homepage, not on other pages.

// --- FAQ accordion ---
function initFaqAccordion() {
  document.querySelectorAll('.kk-faq-item').forEach((item) => {
    const btn = item.querySelector('.kk-faq-q');
    if (!btn || btn.dataset.faqBound === 'true') return;
    btn.dataset.faqBound = 'true';
    btn.setAttribute('aria-expanded', item.classList.contains('active') ? 'true' : 'false');
    btn.addEventListener('click', () => {
      const isOpen = item.classList.toggle('active');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  });
}

initFaqAccordion();
document.addEventListener('astro:page-load', initFaqAccordion);
