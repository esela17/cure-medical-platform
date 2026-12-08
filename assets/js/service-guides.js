(() => {
  'use strict';
  const all = (selector) => [...document.querySelectorAll(selector)];
  const checks = all('.check-row input');
  const updateChecks = () => {
    const status = document.querySelector('#check-status');
    if (status) status.textContent = `راجعت ${checks.filter(c => c.checked).length} من ${checks.length} نقاط — التأشير للتذكير فقط، وليس تقييمًا طبيًا.`;
  };
  checks.forEach(c => c.addEventListener('change', updateChecks));
  updateChecks();
  document.querySelector('#reset-checks')?.addEventListener('click', () => {checks.forEach(c => c.checked = false); updateChecks();});
  let printState = [];
  window.addEventListener('beforeprint', () => {printState = all('details').map(d => [d, d.open]); printState.forEach(([d]) => d.open = true);});
  window.addEventListener('afterprint', () => printState.forEach(([d, open]) => d.open = open));
  document.querySelector('#print-guide')?.addEventListener('click', () => window.print());
  document.querySelector('#copy-link')?.addEventListener('click', async () => {
    const status = document.querySelector('#tool-status');
    try {await navigator.clipboard.writeText(location.href.split('#')[0]); status.textContent = 'تم نسخ رابط الدليل.';}
    catch {status.textContent = 'يمكنك نسخ رابط الصفحة من شريط العنوان.';}
  });
  const progress = document.querySelector('#reading-progress');
  let pending = false;
  function updateProgress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = `${max > 0 ? Math.min(100, Math.max(0, scrollY / max * 100)) : 100}%`;
    pending = false;
  }
  window.addEventListener('scroll', () => {if (!pending) {pending = true; requestAnimationFrame(updateProgress);}}, {passive:true});
  window.addEventListener('resize', updateProgress); updateProgress();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) all('.toc a').forEach(a => a.setAttribute('aria-current', String(a.hash === `#${entry.target.id}`)));
    }), {rootMargin:'-15% 0px -65% 0px'});
    all('article .panel[id]').forEach(section => observer.observe(section));
  }
  const search = document.querySelector('#guide-search');
  const category = document.querySelector('#guide-category');
  const cards = all('[data-guide]');
  const normalize = text => text.normalize('NFKD').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
  function filter() {
    const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach(card => {
      const matches = terms.every(t => normalize(card.dataset.search).includes(t)) && (!category.value || card.dataset.category === category.value);
      card.hidden = !matches; if(matches) shown++;
    });
    document.querySelector('#result-count').textContent = `عرض ${shown} من ${cards.length} دليلًا`;
    document.querySelector('#empty-results').hidden = shown > 0;
  }
  if (search && category) {search.addEventListener('input', filter); category.addEventListener('change', filter); filter();}
  all('[data-js-only]').forEach(el => el.hidden = false);
})();
