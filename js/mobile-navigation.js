
(function(){
  // Keep the global game header outside the scrolling .app container.
  // This prevents ancestor layout/scroll contexts from capturing fixed positioning.
  const globalHeader = document.getElementById('appHeader');
  if (globalHeader && globalHeader.parentElement?.classList.contains('app')) {
    document.body.insertBefore(globalHeader, document.body.firstChild);
  }

  const nav = document.getElementById('mobileBottomNav');
  if (!nav) return;
  nav.querySelectorAll('.mobile-tab').forEach(btn => {
    const img = btn.querySelector('img');
    if (img) { img.loading = 'eager'; img.decoding = 'async'; }
    btn.addEventListener('click', () => window.showPage && window.showPage(btn.dataset.page));
  });
  function sync(page){
    nav.querySelectorAll('.mobile-tab').forEach(btn => {
      const active = btn.dataset.page === page;
      btn.classList.toggle('active', active);
      if (active) btn.setAttribute('aria-current','page');
      else btn.removeAttribute('aria-current');
    });
  }
  if (typeof window.showPage === 'function') {
    const originalShowPage = window.showPage;
    window.showPage = function(page){
      const previous = document.querySelector('.page.active')?.id || '';
      originalShowPage(page);
      sync(page);
      if (previous !== `page-${page}`) window.scrollTo({top:0,left:0,behavior:'instant'});
    };
  }
  ['selectGame','openCustomPractice','startLesson','resumeLesson','backToLessonCatalog','backToGameCatalog'].forEach(name => {
    const original = window[name];
    if (typeof original === 'function') {
      window[name] = function(...args){
        const result = original.apply(this,args);
        window.scrollTo({top:0,left:0,behavior:'instant'});
        return result;
      };
    }
  });
  const active = document.querySelector('.page.active');
  sync(active ? active.id.replace('page-','') : 'home');
})();
