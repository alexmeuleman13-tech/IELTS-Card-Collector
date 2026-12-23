
(function(){
  const profileFrame=document.getElementById('profileFrameAsset');
  if(profileFrame)profileFrame.src='assets/title%20cards/teacher_alex_profile_frame_blank.png?v=1';
  const modal=document.getElementById('avatarPickerModal');
  const player=document.getElementById('playerAvatar');
  const defaultSrc=player ? player.getAttribute('src') : '';
  const frameOptions={
    teacher:{name:'Classic Bamboo',src:'assets/title%20cards/teacher_alex_profile_frame_blank.png?v=1'},
    dragon:{name:'Dragon Fantasy',src:'assets/title%20cards/dragon_fantasy_profile_frame.png?v=1'},
    ocean:{name:'Ocean Theme',src:'assets/title%20cards/ocean_profile_frame.png?v=1'},
    scifi:{name:'Sci-Fi Theme',src:'assets/title%20cards/scifi_profile_frame.png?v=1'},
    steampunk:{name:'Steampunk Theme',src:'assets/title%20cards/Steampunk_Profile_Frame.png?v=1'},
    magic:{name:'Magic Theme',src:'assets/title%20cards/Magic_Profile_Frame.png?v=1'},
    pirate:{name:'Pirate Theme',src:'assets/title%20cards/Pirate_Profile_Frame.png?v=1'},
    flowerGarden:{name:'Flower Garden',src:'assets/title%20cards/Flower_Garden_Profile_Frame.png?v=1'},
    streetlife:{name:'Streetlife',src:'assets/title%20cards/Streetlife_Profile_Frame.png?v=1'},
    edoJapan:{name:'Edo Japan',src:'assets/title%20cards/Edo_Japan_Profile_Frame.png?v=1'}
  };
  let framePanel=null;
  const avatarPanel=modal ? modal.querySelector('.avatar-picker-options') : null;
  if(modal&&avatarPanel){
    const tabs=document.createElement('div');
    tabs.className='profile-picker-tabs';
    tabs.setAttribute('role','tablist');
    tabs.setAttribute('aria-label','Profile customisation');
    tabs.innerHTML='<button class="profile-picker-tab is-active" id="profileAvatarTab" type="button" role="tab" aria-selected="true" aria-controls="profileAvatarPanel">Avatar</button><button class="profile-picker-tab" id="profileFrameTab" type="button" role="tab" aria-selected="false" aria-controls="profileFramePanel">Frame</button>';
    const avatarPanelWrap=document.createElement('div');
    avatarPanelWrap.className='profile-picker-panel';
    avatarPanelWrap.id='profileAvatarPanel';
    avatarPanelWrap.setAttribute('role','tabpanel');
    avatarPanelWrap.setAttribute('aria-labelledby','profileAvatarTab');
    avatarPanel.parentNode.insertBefore(tabs,avatarPanel);
    avatarPanel.parentNode.insertBefore(avatarPanelWrap,avatarPanel);
    avatarPanelWrap.appendChild(avatarPanel);
    framePanel=document.createElement('div');
    framePanel.className='profile-picker-panel profile-frame-options';
    framePanel.id='profileFramePanel';
    framePanel.setAttribute('role','tabpanel');
    framePanel.setAttribute('aria-labelledby','profileFrameTab');
    framePanel.hidden=true;
    framePanel.innerHTML=Object.entries(frameOptions).map(([id,frame])=>'<button class="profile-frame-choice" type="button" data-profile-frame="'+id+'" aria-pressed="false"><span class="profile-frame-preview"><img src="'+frame.src+'" alt=""></span><span class="profile-frame-name">'+frame.name+'</span><span class="avatar-choice-selected" aria-hidden="true">✓</span></button>').join('');
    avatarPanelWrap.parentNode.insertBefore(framePanel,avatarPanelWrap.nextSibling);
    const avatarTab=tabs.querySelector('#profileAvatarTab');
    const frameTab=tabs.querySelector('#profileFrameTab');
    function showTab(which){
      const showFrames=which==='frame';
      avatarPanelWrap.hidden=showFrames;
      framePanel.hidden=!showFrames;
      avatarTab.classList.toggle('is-active',!showFrames);
      frameTab.classList.toggle('is-active',showFrames);
      avatarTab.setAttribute('aria-selected',String(!showFrames));
      frameTab.setAttribute('aria-selected',String(showFrames));
      (showFrames?framePanel:avatarPanelWrap).querySelector('button')?.focus();
    }
    avatarTab.addEventListener('click',()=>showTab('avatar'));
    frameTab.addEventListener('click',()=>showTab('frame'));
    framePanel.addEventListener('click',event=>{
      const button=event.target.closest('[data-profile-frame]');
      if(button)window.selectProfileFrame(button.dataset.profileFrame);
    });
  }
  const options={
    teacher:{name:'Teacher Alex',src:defaultSrc,choiceImage:document.getElementById('avatarChoiceTeacher')},
    cowboy:{name:'Cowboy Panda',src:document.getElementById('avatarChoiceCowboy').getAttribute('src'),choiceImage:document.getElementById('avatarChoiceCowboy')},
    monk:{name:'Monk Panda',src:document.getElementById('avatarChoiceMonk').getAttribute('src'),choiceImage:document.getElementById('avatarChoiceMonk')},
    ninja:{name:'Ninja Panda',src:document.getElementById('avatarChoiceNinja').getAttribute('src'),choiceImage:document.getElementById('avatarChoiceNinja')},
    wizard:{name:'Wizard Panda',src:document.getElementById('avatarChoiceWizard').getAttribute('src'),choiceImage:document.getElementById('avatarChoiceWizard')},
    scientist:{name:'Mad Scientist',src:document.getElementById('avatarChoiceScientist').getAttribute('src'),choiceImage:document.getElementById('avatarChoiceScientist')},
    robot:{name:'Robot Panda',src:document.getElementById('avatarChoiceRobot').getAttribute('src'),choiceImage:document.getElementById('avatarChoiceRobot')}
  };
  if(options.teacher.choiceImage) options.teacher.choiceImage.src=defaultSrc;
  let lastFocus=null;
  function apply(id){
    const key=options[id]?id:'teacher';
    const choice=options[key];
    if(player){player.src=choice.src;player.alt=choice.name+' avatar';player.dataset.avatarId=key;}
    document.querySelectorAll('.avatar-choice[data-avatar-id]').forEach(button=>{
      const selected=button.dataset.avatarId===key;
      button.setAttribute('aria-pressed',selected?'true':'false');
    });
    return key;
  }
  function applyFrame(id){
    const key=frameOptions[id]?id:'teacher';
    const frame=frameOptions[key];
    if(profileFrame){profileFrame.src=frame.src;profileFrame.dataset.frameId=key;}
    if(framePanel)framePanel.querySelectorAll('[data-profile-frame]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.profileFrame===key)));
    return key;
  }
  window.applySelectedAvatar=apply;
  window.selectProfileFrame=function(id){
    if(!frameOptions[id])return;
    if(window.IccLevels&&!window.IccLevels.isFrameUnlocked(id)){showToast('This profile frame unlocks through level progression.');return;}
    state.profileFrameId=applyFrame(id);
    save();
    showToast(frameOptions[id].name+' frame selected');
  };
  window.openAvatarPicker=function(){
    if(!modal)return;
    lastFocus=document.activeElement;
    window.IccLevels?.render?.();
    apply(state.avatarId||'teacher');
    applyFrame(state.profileFrameId||'teacher');
    modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.classList.add('avatar-picker-open');
    const selected=modal.querySelector('.avatar-choice[aria-pressed="true"]')||modal.querySelector('.avatar-choice');
    if(selected)selected.focus();
  };
  window.closeAvatarPicker=function(){
    if(!modal)return;
    modal.classList.remove('show');modal.setAttribute('aria-hidden','true');document.body.classList.remove('avatar-picker-open');
    if(lastFocus&&typeof lastFocus.focus==='function')lastFocus.focus();
  };
  window.selectPlayerAvatar=function(id){
    if(!options[id])return;
    if(window.IccLevels&&!window.IccLevels.isAvatarUnlocked(id)){showToast('This avatar unlocks through level progression.');return;}
    state.avatarId=apply(id);
    save();
    window.closeAvatarPicker();
    showToast(options[id].name+' selected');
  };
  if(player){
    player.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openAvatarPicker();}});
  }
  if(modal){
    modal.addEventListener('keydown',event=>{
      if(event.key==='Escape'){event.preventDefault();window.closeAvatarPicker();return;}
      if(event.key==='Tab'){
        const focusables=[...modal.querySelectorAll('button:not([disabled])')];
        if(!focusables.length)return;
        const first=focusables[0],last=focusables[focusables.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
        else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
      }
    });
  }
  apply(state.avatarId||'teacher');
  applyFrame(state.profileFrameId||'teacher');
})();

/* Load level progression after the legacy profile picker. */
(function(){const s=document.createElement('script');s.src='js/level-progression.js?v=2';document.body.appendChild(s);})();

/* Load the wardrobe module after core state and the legacy profile avatar picker. */
(function(){
  const script=document.createElement('script');
  script.src='js/wardrobe/wardrobe.js';
  document.body.appendChild(script);
})();


/* Load the remembered student name after the profile banner exists. */
(function(){
  const script=document.createElement('script');
  script.src='js/student-profile.js?v=1';
  document.body.appendChild(script);
})();
