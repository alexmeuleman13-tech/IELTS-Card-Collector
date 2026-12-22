/* Student profile: keep the learner name separate from game progress. */
(function(){
  if(!document.querySelector('link[href^="css/student-profile.css"]')){const style=document.createElement('link');style.rel='stylesheet';style.href='css/student-profile.css?v=1';document.head.appendChild(style);}
  const STORAGE_KEY='ieltsCardCollectorStudentNameV1';
  const nameNode=document.getElementById('playerDisplayName');
  if(!nameNode)return;

  let savedName='';
  try{savedName=(localStorage.getItem(STORAGE_KEY)||'').trim();}catch(e){}

  const modal=document.createElement('div');
  modal.id='studentNameModal';
  modal.innerHTML=`
    <section class="student-name-card" role="dialog" aria-modal="true" aria-labelledby="studentNameTitle" aria-describedby="studentNameDescription">
      <span class="student-name-kicker">YOUR PLAYER PROFILE</span>
      <h2 id="studentNameTitle">What's your name?</h2>
      <p id="studentNameDescription">Enter your name to personalise your game. It will be remembered on this device and browser.</p>
      <form id="studentNameForm" novalidate>
        <input id="studentNameInput" name="studentName" type="text" maxlength="24" autocomplete="given-name" placeholder="Enter your name" aria-label="Your name" required>
        <div class="student-name-error" id="studentNameError" role="alert" aria-live="polite"></div>
        <div class="student-name-actions">
          <button class="secondary" id="studentNameCancel" type="button" hidden>Cancel</button>
          <button type="submit">Let's play!</button>
        </div>
      </form>
    </section>`;
  document.body.appendChild(modal);

  const form=modal.querySelector('#studentNameForm');
  const input=modal.querySelector('#studentNameInput');
  const error=modal.querySelector('#studentNameError');
  const cancel=modal.querySelector('#studentNameCancel');
  let editing=false;
  let previousFocus=null;

  function applyName(value){
    const clean=String(value||'').replace(/\\s+/g,' ').trim().slice(0,24);
    nameNode.textContent=clean;
    nameNode.title='Click to change your name';
    nameNode.setAttribute('aria-label','Student name: '+clean+'. Click to change.');
    return clean;
  }
  function openEditor(isFirstRun){
    editing=!isFirstRun;
    previousFocus=document.activeElement;
    modal.querySelector('#studentNameTitle').textContent=isFirstRun?'What's your name?':'Change your name';
    modal.querySelector('#studentNameDescription').textContent=isFirstRun
      ?'Enter your name to personalise your game. It will be remembered on this device and browser.'
      :'Enter a new name. Your game progress will stay exactly as it is.';
    cancel.hidden=isFirstRun;
    input.value=isFirstRun?'':savedName;
    error.textContent='';
    modal.classList.add('show');
    document.body.style.overflow='hidden';
    requestAnimationFrame(()=>{input.focus();if(!isFirstRun)input.select();});
  }
  function closeEditor(){
    modal.classList.remove('show');
    document.body.style.overflow='';
    if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus();
  }

  form.addEventListener('submit',event=>{
    event.preventDefault();
    const clean=applyName(input.value);
    if(!clean){error.textContent='Please enter your name.';input.focus();return;}
    try{localStorage.setItem(STORAGE_KEY,clean);}
    catch(e){error.textContent='This browser is blocking saved data. Allow site data, then try again.';return;}
    savedName=clean;
    closeEditor();
  });
  cancel.addEventListener('click',closeEditor);
  nameNode.setAttribute('tabindex','0');
  nameNode.setAttribute('role','button');
  nameNode.setAttribute('title','Click to change your name');
  nameNode.addEventListener('click',()=>openEditor(false));
  nameNode.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();openEditor(false);}
  });
  modal.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&editing){event.preventDefault();closeEditor();}
  });

  if(savedName){applyName(savedName);}
  else{applyName('Your Name');openEditor(true);}
})();
