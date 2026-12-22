
(function(){
  const profileFrame=document.getElementById('profileFrameAsset');
  if(profileFrame)profileFrame.src='assets/title%20cards/teacher_alex_profile_frame_blank.png?v=1';
  const modal=document.getElementById('avatarPickerModal');
  const player=document.getElementById('playerAvatar');
  const defaultSrc=player ? player.getAttribute('src') : '';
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
  window.applySelectedAvatar=apply;
  window.openAvatarPicker=function(){
    if(!modal)return;
    lastFocus=document.activeElement;
    apply(state.avatarId||'teacher');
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
})();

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
