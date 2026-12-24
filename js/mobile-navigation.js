
(function(){
  const settingsImageTemplate = document.querySelector('#appHeader .h213-controls .h213-settings img')?.cloneNode(true);
  // Load the wardrobe preview and redesigned home skin only on phone-sized screens.
  const mobileHomeMode=window.matchMedia&&window.matchMedia('(max-width:680px)').matches;
  if(mobileHomeMode){
    // Remove the original header Settings control from the mobile DOM entirely.
    // The desktop header is unaffected because this script branch only runs
    // when the viewport is 680px wide or narrower.
    const removeMobileSettings=()=>{
      document.querySelectorAll('#appHeader .h213-controls .h213-settings').forEach(button=>button.remove());
    };
    removeMobileSettings();
    const header=document.getElementById('appHeader');
    if(header&&window.MutationObserver){
      const settingsObserver=new MutationObserver(removeMobileSettings);
      settingsObserver.observe(header,{childList:true,subtree:true});
    }
    if(!document.querySelector('link[data-mobile-home-redesign]')){
      const style=document.createElement('link');
      style.rel='stylesheet';
      style.href='css/mobile-home-redesign.css?v=20';
      style.dataset.mobileHomeRedesign='true';
      document.head.appendChild(style);
    }
    if(!document.querySelector('script[data-mobile-wardrobe-home]')){
      const wardrobeScript=document.createElement('script');
      wardrobeScript.src='js/wardrobe/wardrobe.js?v=7';
      wardrobeScript.dataset.mobileWardrobeHome='true';
      wardrobeScript.async=false;
      document.body.appendChild(wardrobeScript);
    }
  }

  const nav = document.getElementById('mobileBottomNav');
  if (!nav) return;
  // Keep only Home in the bottom bar, then add Settings beside it.
  nav.querySelectorAll('.mobile-tab').forEach(btn => {
    if (btn.dataset.page !== 'home') btn.remove();
  });
  if (settingsImageTemplate && !nav.querySelector('[data-page="settings"]')) {
    const settingsTab = document.createElement('button');
    settingsTab.type = 'button';
    settingsTab.className = 'mobile-tab';
    settingsTab.dataset.page = 'settings';
    settingsTab.setAttribute('aria-label', 'Settings');
    settingsImageTemplate.className = 'mobile-tab-image';
    settingsImageTemplate.alt = '';
    settingsImageTemplate.setAttribute('aria-hidden', 'true');
    settingsTab.appendChild(settingsImageTemplate);
    nav.appendChild(settingsTab);
  }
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
