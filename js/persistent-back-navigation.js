
(function(){
  const button = document.getElementById('persistentBackButton');
  if (!button) return;
  // One shared floating Next control for question rounds and lesson progression.
  let nextButton = document.getElementById('persistentNextButton');
  if (!nextButton) {
    nextButton = document.createElement('button');
    nextButton.type = 'button';
    nextButton.id = 'persistentNextButton';
    nextButton.className = 'persistent-next-button';
    nextButton.setAttribute('aria-label','Next');
    nextButton.title = 'Continue';
    nextButton.innerHTML = '<img src="assets/ui/next_button.png" alt="" aria-hidden="true" draggable="false">';
    document.body.appendChild(nextButton);
  }
  const history = [];
  let suppressHistory = false;
  const hidden = el => !el || el.classList.contains('hidden');
  function currentRoute(){
    const active = document.querySelector('.page.active');
    if (!active) return 'home';
    const page = active.id.replace(/^page-/, '');
    if (page === 'games') {
      if (!hidden(document.getElementById('topicPickerPanel'))) return 'games:topic';
      if (!hidden(document.getElementById('customSetupPanel'))) return 'games:custom';
      if (!hidden(document.getElementById('gameSetupPanel'))) return 'games:setup';
      return 'games:catalog';
    }
    if (page === 'lessons') {
      if (!hidden(document.getElementById('lessonWorkspace'))) return 'lessons:workspace';
      return 'lessons:catalog';
    }
    return page;
  }
  function modalOpen(){
    return !!document.querySelector('.detail-modal.show, .avatar-picker-overlay.show, #avatarPickerModal.show');
  }
  function nextState(){
    const route=currentRoute();
    if(route==='games:setup'){
      const ready=typeof window.canStartSelectedGameRound==='function'&&window.canStartSelectedGameRound();
      return {visible:true,enabled:ready,label:'Start round',run:()=>window.startRound()};
    }
    if(route==='round' && typeof round!=='undefined' && round){
      if(round.game==='matching'||round.game==='wordsearch')return {visible:false,enabled:false,label:'Next'};
      const ready=round.answer!==null&&round.answer!==undefined;
      return {visible:true,enabled:ready,label:round.index>=round.questions.length-1?'Finish round':'Next question',run:()=>window.nextQuestion()};
    }
    if(route==='lessons:workspace' && typeof lessonSession!=='undefined' && lessonSession){
      const pending=lessonSession.pending;
      const ready=!!(pending&&(pending.ok||pending.revealed))||lessonSession.step===2;
      const label=lessonSession.step===0?'Next exercise':lessonSession.step===1?'Complete word':'Next word';
      const run=lessonSession.step===2?()=>window.nextLessonWord():()=>window.advanceLessonStep();
      return {visible:true,enabled:ready,label,run};
    }
    return {visible:false,enabled:false,label:'Next'};
  }
  function syncNext(){
    const state=nextState(),visible=state.visible&&!modalOpen();
    nextButton.classList.toggle('is-visible',visible);
    nextButton.classList.toggle('is-disabled',!state.enabled);
    nextButton.setAttribute('aria-hidden',visible?'false':'true');
    nextButton.setAttribute('aria-label',state.label);
    nextButton.title=state.label;
    nextButton.disabled=!visible||!state.enabled;
    nextButton.tabIndex=visible&&state.enabled?0:-1;
  }
  function sync(){
    const route = currentRoute();
    const visible = route !== 'home' && !modalOpen();
    button.classList.toggle('is-visible', visible);
    document.body.classList.toggle('has-persistent-back', visible);
    button.setAttribute('aria-hidden', visible ? 'false' : 'true');
    button.tabIndex = visible ? 0 : -1;
    syncNext();
  }
  function pushTransition(before, after){
    if (!suppressHistory && before && after && before !== after) {
      if (after === 'home') history.length = 0;
      else history.push(before);
    }
    sync();
  }
  function wrapTransition(name){
    const original = window[name];
    if (typeof original !== 'function' || original.__v242Wrapped) return;
    const wrapped = function(...args){
      const before = currentRoute();
      const result = original.apply(this,args);
      const after = currentRoute();
      pushTransition(before,after);
      return result;
    };
    wrapped.__v242Wrapped = true;
    window[name] = wrapped;
  }
  // Page-level navigation and the in-page transitions that do not call showPage().
  wrapTransition('showPage');
  ['selectGame','openTopicPicker','openCustomPractice','startLesson','resumeLesson'].forEach(wrapTransition);

  function restore(route){
    const parts = String(route || 'home').split(':');
    const page = parts[0] || 'home';
    suppressHistory = true;
    try{
      if (page === 'home') {
        window.showPage('home');
      } else if (page === 'games') {
        window.showPage('games');
        if (parts[1] === 'setup') window.renderGameSetup();
        else if (parts[1] === 'topic') { window.renderGameSetup(); window.openTopicPicker(); }
        else if (parts[1] === 'custom') window.renderCustomPractice();
      } else if (page === 'lessons') {
        window.showPage('lessons');
        if (parts[1] === 'workspace' && typeof window.renderLessons === 'function') window.renderLessons();
      } else {
        window.showPage(page);
      }
    } finally {
      suppressHistory = false;
      sync();
    }
  }
  function back(){
    const route = currentRoute();
    if (route === 'home') return;

    // Internal screens have explicit return actions so saved lesson/round state is handled correctly.
    if (route === 'games:topic') {
      suppressHistory = true;
      try { window.closeTopicPicker(); history.pop(); }
      finally { suppressHistory = false; sync(); }
      return;
    }
    if (route === 'games:setup') {
      suppressHistory = true;
      try { window.backToTopicPicker(); }
      finally { suppressHistory = false; sync(); }
      return;
    }
    if (route === 'games:custom') {
      suppressHistory = true;
      try { window.backToGameCatalog(); history.pop(); }
      finally { suppressHistory = false; sync(); }
      return;
    }
    if (route === 'lessons:workspace') {
      suppressHistory = true;
      try { window.backToLessonCatalog(); history.pop(); }
      finally { suppressHistory = false; sync(); }
      return;
    }
    if (route === 'round') {
      const before = currentRoute();
      suppressHistory = true;
      try {
        // Unfinished rounds ask before saving; completed result screens simply return to Games.
        if (typeof state !== 'undefined' && state.activeRound) window.leaveRound();
        else window.showPage('games');
      } finally { suppressHistory = false; }
      if (currentRoute() !== before) {
        // Leaving a round returns to the Games catalogue, not to the round's setup sub-screen.
        for (let i=history.length-1;i>=0;i--) if (String(history[i]).startsWith('games:')) history.splice(i,1);
      }
      sync();
      return;
    }

    const target = history.pop() || 'home';
    restore(target);
  }
  button.addEventListener('click',back);
  nextButton.addEventListener('click',()=>{
    const state=nextState();
    if(!state.visible||!state.enabled||nextButton.disabled)return;
    state.run();
    sync();
  });
  document.addEventListener('keydown',event=>{
    if ((event.key === 'Escape' || event.key === 'Backspace') && !modalOpen() && currentRoute() !== 'home') {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) return;
      if (event.key === 'Backspace') return; // Avoid breaking browser history/phone keyboard behaviour.
      event.preventDefault(); back();
    }
  });
  window.addEventListener('icc-navigation-refresh',sync);
  const observer = new MutationObserver(sync);
  document.querySelectorAll('.page, #gameCatalogPanel, #gameSetupPanel, #customSetupPanel, #topicPickerPanel, #lessonCatalog, #lessonWorkspace, #roundArea, #detailModal, #avatarPickerModal').forEach(el=>observer.observe(el,{attributes:true,childList:true,subtree:true,attributeFilter:['class','disabled']}));
  sync();
})();

/* Load the modular wardrobe without modifying the large, image-embedded index.html. */
(function(){
  if(document.querySelector('script[data-icc-wardrobe-loader]')) return;
  const css=document.createElement('link');
  css.rel='stylesheet';
  css.href='css/wardrobe.css';
  document.head.appendChild(css);
  const script=document.createElement('script');
  script.src='js/wardrobe/wardrobe.js';
  script.defer=false;
  script.dataset.iccWardrobeLoader='true';
  document.body.appendChild(script);
})();

