function renderGameCatalog(){
 const catalog=document.getElementById('gameCatalogPanel'),setup=document.getElementById('gameSetupPanel'),custom=document.getElementById('customSetupPanel');
 if(catalog)catalog.classList.remove('hidden');if(setup)setup.classList.add('hidden');if(custom)custom.classList.add('hidden');document.getElementById('topicPickerPanel')?.classList.add('hidden');
 document.getElementById('gameSelect').innerHTML=games.map(g=>`<button type="button" class="select-tile game-sign-tile" onclick="selectGame('${g.id}')" aria-label="${escapeHtml(g.name)}: ${escapeHtml(g.desc)}" title="${escapeHtml(g.name)}"><img class="game-sign-img" src="${GAME_SIGN_ASSETS[g.id]||''}" alt="" aria-hidden="true" loading="lazy" draggable="false"><span class="sr-only">${escapeHtml(g.name)}. ${escapeHtml(g.desc)}</span></button>`).join('');
 const resume=document.getElementById('resumeRoundArea');
 if(resume){if(state.activeRound){const total=state.activeRound.questions?.length||10;resume.classList.remove('hidden');resume.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><div><b>↪ You have an unfinished round</b><p class="muted" style="font-size:12px;margin:5px 0 0">${escapeHtml(games.find(g=>g.id===state.activeRound.game)?.name||'Vocabulary game')} · Question ${Math.min((state.activeRound.index||0)+1,total)} of ${total} · Your answers have been saved.</p></div><button class="btn primary" onclick="resumeSavedRound()">Resume round →</button></div>`;}else{resume.classList.add('hidden');resume.innerHTML='';}}
}
function getSelectedTopicNames(){
 if(topicSelectionMode==='all')return categories.map(c=>c.name);
 if(topicSelectionMode==='random')return [];
 return categories.map(c=>c.name).filter(name=>selectedGameTopics.includes(name));
}
function selectedTopicsLabel(){
 if(topicSelectionMode==='all')return 'All Topics';
 if(topicSelectionMode==='random')return 'Random Topic';
 const names=getSelectedTopicNames();
 if(!names.length)return 'Choose at least one topic';
 return names.length===1?names[0]:`${names.length} topics selected`;
}
function updateTopicPickerContinue(){
 const names=getSelectedTopicNames();
 const count=document.getElementById('gameTopicSelectionCount');
 const summary=document.getElementById('gameTopicSelectionSummary');
 const button=document.getElementById('continueFromTopicButton');
 const valid=(topicSelectionMode==='all'||topicSelectionMode==='random'||names.length>0);
 if(count)count.textContent=topicSelectionMode==='all'?'All 11 selected':topicSelectionMode==='random'?'Random category':`${names.length} / 11 selected`;
 if(summary){
  if(topicSelectionMode==='all')summary.textContent='Words can come from all 11 categories.';
  else if(topicSelectionMode==='random')summary.textContent='One category will be selected randomly when the round starts.';
  else if(names.length===0)summary.textContent='Select at least one topic to continue.';
  else summary.textContent=`Word pool: ${names.join(' · ')}`;
 }
 if(button){button.disabled=!valid;button.textContent='Next →';button.setAttribute('aria-label',valid?'Next: continue to game settings':'Select at least one topic to continue');}
 window.dispatchEvent(new Event('icc-navigation-refresh'));
}
function renderGameSetup(){
 const catalog=document.getElementById('gameCatalogPanel'),setup=document.getElementById('gameSetupPanel'),custom=document.getElementById('customSetupPanel'),picker=document.getElementById('topicPickerPanel');
 if(catalog)catalog.classList.add('hidden');if(setup)setup.classList.remove('hidden');if(custom)custom.classList.add('hidden');if(picker)picker.classList.add('hidden');
 const g=games.find(x=>x.id===selectedGame)||games[0];
 document.getElementById('selectedGameTitle').textContent=g.name;
 const gameArt=document.getElementById('selectedGameArtwork');if(gameArt){gameArt.src=GAME_ICON_ASSETS[g.id]||'';gameArt.alt=g.name+' illustration';}
 document.getElementById('selectedGameDescription').textContent='Your word pool is ready. Press Next when you are ready to begin.';
 syncGameTopicButton();updateSelectedGameReward();syncGameSetupControls();window.scrollTo({top:0,behavior:'smooth'});
}
function shouldShowGameDifficulty(){
 const names=getSelectedTopicNames();
 return topicSelectionMode==='all'||(topicSelectionMode==='custom'&&names.length>1);
}
function selectedGameDifficulty(){return shouldShowGameDifficulty()?(document.getElementById('difficulty')?.value||'Mixed'):'Mixed';}
function canStartSelectedGameRound(){
 let topics=[];
 if(topicSelectionMode==='all')topics=categories.map(c=>c.name);
 else if(topicSelectionMode==='random')topics=categories.map(c=>c.name);
 else topics=getSelectedTopicNames();
 if(!topics.length)return false;
 const difficulty=selectedGameDifficulty();
 const pool=getAvailableForTopics(topics,difficulty);
 const eligible=selectedGame==='wordsearch'?pool.filter(c=>wordSearchLetters(c.word).length>=3&&wordSearchLetters(c.word).length<=18):pool;
 return eligible.length>=10;
}
function syncGameSetupControls(){
 const difficultyField=document.getElementById('difficulty')?.closest('.field');
 if(difficultyField)difficultyField.hidden=!shouldShowGameDifficulty();
 const start=document.querySelector('#gameSetupPanel .game-setup-footer button[onclick="startRound()"]');
 if(start)start.remove();
 window.dispatchEvent(new Event('icc-navigation-refresh'));
}
function updateSelectedGameReward(){const difficulty=selectedGameDifficulty();const reward=document.getElementById('selectedGameReward');if(reward)reward.innerHTML=`${coinAmount(pointsForQuestion(selectedGame,difficulty))} per correct answer`;window.dispatchEvent(new Event('icc-navigation-refresh'));}
function syncGameTopicButton(){
 let summary=document.getElementById('topicPickerLaunch');
 if(summary&&summary.tagName==='BUTTON'){
  const staticSummary=document.createElement('div');
  staticSummary.id='topicPickerLaunch';
  staticSummary.className='topic-picker-summary';
  staticSummary.innerHTML=summary.innerHTML;
  summary.replaceWith(staticSummary);
  summary=staticSummary;
 }
 if(!summary)return;
 const label=summary.querySelector('#selectedTopicLabel');
 if(label)label.textContent=selectedTopicsLabel();
 const detail=topicSelectionMode==='all'?'All 11 vocabulary categories':topicSelectionMode==='random'?'One category will be chosen at random':`${getSelectedTopicNames().length} selected vocabulary ${getSelectedTopicNames().length===1?'category':'categories'}`;
 const small=summary.querySelector('small');if(small)small.textContent=detail;
 summary.setAttribute('aria-label',`Selected topics: ${selectedTopicsLabel()}`);
 syncGameSetupControls();
}
function placeTopicPickerNavigation(){
 const next=document.getElementById('continueFromTopicButton');
 if(!next)return;
 // Back is handled by the app-wide persistent Back control. Keep this
 // topic-specific Back plaque in the markup only for its existing callbacks.
 next.textContent='';
 next.setAttribute('aria-label','Next: continue to game settings');
}
function renderGameTopicButtons(){
 placeTopicPickerNavigation();
 const grid=document.getElementById('gameTopicButtonGrid');if(!grid)return;
 grid.innerHTML=categories.map(cat=>{
  const active=topicSelectionMode==='all'||(topicSelectionMode==='custom'&&selectedGameTopics.includes(cat.name));
  const art=TOPIC_BUTTON_ASSETS[cat.name]||'';
  return `<button type="button" class="topic-art-choice ${active?'selected':''}" data-topic="${escapeHtml(cat.name)}" aria-pressed="${active}" onclick="toggleGameTopic('${escapeHtml(cat.name)}')"><img src="${art}" alt="${escapeHtml(cat.name)}" loading="lazy"/></button>`;
 }).join('');
 document.querySelectorAll('.topic-quick-option').forEach(b=>{
  const active=(b.dataset.topic==='All topics'&&topicSelectionMode==='all')||(b.dataset.topic==='Random Topic'&&topicSelectionMode==='random');
  b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));
  b.querySelector('.topic-quick-mobile-art')?.remove();
  const mobileArt=document.createElement('img');
  mobileArt.className='topic-quick-mobile-art';
  mobileArt.alt='';
  mobileArt.setAttribute('aria-hidden','true');
  mobileArt.loading='lazy';
  mobileArt.src=b.dataset.topic==='All topics'?'assets/mobile/ui/all_topics_mobile.png':'assets/mobile/ui/random_topic_mobile.png';
  b.prepend(mobileArt);
 });
 updateTopicPickerContinue();
}
function openTopicPicker(){
 topicPickerReturn='setup';
 
 const setup=document.getElementById('gameSetupPanel'),picker=document.getElementById('topicPickerPanel');
 if(setup)setup.classList.add('hidden');if(picker)picker.classList.remove('hidden');
 renderGameTopicButtons();window.scrollTo({top:0,behavior:'smooth'});
}
function closeTopicPicker(){
 if(topicPickerReturn==='setup'){renderGameSetup();return;}
 renderGameCatalog();window.scrollTo({top:0,behavior:'smooth'});
}
function setGameTopic(value){
 if(value==='All topics'){
  topicSelectionMode='all';selectedGameTopics=categories.map(c=>c.name);
 }else if(value==='Random Topic'){
  topicSelectionMode='random';selectedGameTopics=[];
 }
 renderGameTopicButtons();syncGameTopicButton();
}
function toggleGameTopic(name){
 if(!categories.some(c=>c.name===name))return;
 if(topicSelectionMode==='all'){
  selectedGameTopics=categories.map(c=>c.name).filter(n=>n!==name);
  topicSelectionMode='custom';
 }else if(topicSelectionMode==='random'){
  selectedGameTopics=[name];topicSelectionMode='custom';
 }else if(selectedGameTopics.includes(name)){
  selectedGameTopics=selectedGameTopics.filter(n=>n!==name);
 }else{
  selectedGameTopics=[...selectedGameTopics,name];
 }
 renderGameTopicButtons();syncGameTopicButton();
}
function continueFromTopicPicker(){
 if(topicSelectionMode==='custom'&&!getSelectedTopicNames().length){showToast('Select at least one vocabulary topic to continue.');return;}
 topicPickerReturn='setup';renderGameSetup();syncGameSetupControls();
}
function selectGame(id){
 if(!games.some(g=>g.id===id)){showToast('That game mode is no longer available. Please choose another game.');return;}
 selectedGame=id;
 // Require an explicit word-pool choice before allowing the student to continue.
 topicSelectionMode='custom';selectedGameTopics=[];
 topicPickerReturn='catalog';
 
 const catalog=document.getElementById('gameCatalogPanel'),setup=document.getElementById('gameSetupPanel'),custom=document.getElementById('customSetupPanel'),picker=document.getElementById('topicPickerPanel');
 if(catalog)catalog.classList.add('hidden');if(setup)setup.classList.add('hidden');if(custom)custom.classList.add('hidden');if(picker)picker.classList.remove('hidden');
 const g=games.find(x=>x.id===selectedGame)||games[0];
 document.getElementById('selectedGameTitle').textContent=g.name;
 const topicGameName=document.getElementById('topicPickerGameName');if(topicGameName)topicGameName.textContent=g.name;
 const gameArt=document.getElementById('selectedGameArtwork');if(gameArt){gameArt.src=GAME_ICON_ASSETS[g.id]||'';gameArt.alt=g.name+' illustration';}
 renderGameTopicButtons();syncGameTopicButton();window.scrollTo({top:0,behavior:'smooth'});
}
function backToGameCatalog(){renderGameCatalog();window.scrollTo({top:0,behavior:'smooth'});}
function backToTopicPicker(){topicPickerReturn='catalog';const picker=document.getElementById('topicPickerPanel'),setup=document.getElementById('gameSetupPanel');if(setup)setup.classList.add('hidden');if(picker)picker.classList.remove('hidden');renderGameTopicButtons();window.scrollTo({top:0,behavior:'smooth'});}
function quickGame(id){showPage('games');selectGame(id);}
function openCustomPractice(){customSelectedIds=customSelectedIds.filter(id=>state.owned.includes(id));renderCustomPractice();}
function renderCustomPractice(){
 const catalog=document.getElementById('gameCatalogPanel'),setup=document.getElementById('gameSetupPanel'),custom=document.getElementById('customSetupPanel');
 if(catalog)catalog.classList.add('hidden');if(setup)setup.classList.add('hidden');if(custom)custom.classList.remove('hidden');document.getElementById('topicPickerPanel')?.classList.add('hidden');
 const mode=document.getElementById('customGameMode');if(mode){const previousMode=mode.value;mode.innerHTML=games.map(g=>`<option value="${g.id}">${escapeHtml(g.name)}</option>`).join('');mode.value=games.some(g=>g.id===previousMode)?previousMode:(games[0]?.id||'multiple');}
 renderCustomCardGrid();updateCustomPracticeSummary();
}
function renderCustomCardGrid(){
 const grid=document.getElementById('customCardGrid');if(!grid)return;
 const owned=state.owned.map(cardById).filter(Boolean);customSelectedIds=customSelectedIds.filter(id=>owned.some(c=>c.id===id));
 if(!owned.length){grid.innerHTML='<div class="empty" style="grid-column:1/-1">You have not collected any flashcards yet. Complete a game round or buy cards in the Shop first.</div>';return;}
 grid.innerHTML=owned.map(c=>{const selected=customSelectedIds.includes(c.id),locked=!selected&&customSelectedIds.length>=10;return `<button type="button" class="custom-card-option ${selected?'selected':''}" onclick="toggleCustomCard('${c.id}')" ${locked?'disabled':''} aria-pressed="${selected}"><span class="custom-art">${cardArtMarkup(c)}</span><span class="custom-copy"><strong>${escapeHtml(c.word)}</strong><small>${escapeHtml(c.category)}</small></span><span class="custom-check">${selected?'✓':'+'}</span></button>`;}).join('');
}
function toggleCustomCard(id){
 if(!state.owned.includes(id)){showToast('You can only select cards from your collection.');return;}
 if(customSelectedIds.includes(id))customSelectedIds=customSelectedIds.filter(x=>x!==id);
 else if(customSelectedIds.length>=10){showToast('You can select a maximum of 10 flashcards.');return;}
 else customSelectedIds.push(id);
 renderCustomCardGrid();updateCustomPracticeSummary();
}
function updateCustomPracticeSummary(){
 const count=customSelectedIds.length,mode=document.getElementById('customGameMode')?.value||'multiple',difficulty=document.getElementById('customDifficulty')?.value||'Mixed';
 const countEl=document.getElementById('customSelectedCount'),summary=document.getElementById('customPracticeSummary'),start=document.getElementById('customStartButton');
 if(countEl)countEl.textContent=`${count} / 10 selected`;
 if(summary){const reward=pointsForQuestion(mode,difficulty);summary.innerHTML=count<3?`Select ${3-count} more card${3-count===1?'':'s'} to begin.`:`${count} targeted words · ${coinAmount(reward)} per correct answer`;}
 if(start)start.disabled=count<3||count>10||!state.owned.length;
}
function startCustomRound(){
 const ids=customSelectedIds.filter(id=>state.owned.includes(id));
 if(ids.length<3||ids.length>10){showToast('Choose between 3 and 10 collected flashcards.');return;}
 const mode=document.getElementById('customGameMode').value||'multiple',difficulty=document.getElementById('customDifficulty').value||'Mixed';
 if(!games.some(g=>g.id===mode)){showToast('That game mode is no longer available. Please choose another mode.');renderCustomPractice();return;}
 const chosen=ids.map(cardById).filter(Boolean),pool=cards;
 if(chosen.length<3){showToast('Please select at least 3 collected flashcards.');return;}
 if(mode==='wordsearch'&&chosen.some(c=>wordSearchLetters(c.word).length<3||wordSearchLetters(c.word).length>18)){showToast('Word Search supports words of 3–18 letters. Remove any longer or shorter terms from your selection.');return;}
 round={game:mode,topic:'Custom Practice',difficulty,custom:true,customCardIds:chosen.map(c=>c.id),questions:chosen.map((card,i)=>makeQuestion(card,i,pool,mode)),index:0,correct:0,points:0,hinted:false,hintText:'',hintsUsed:[],answer:null,results:[],usedHint:false};
 if(mode==='matching'){const selected=chosen.map(c=>c.id);round.matching={wordIds:shuffle(selected),definitionIds:shuffle(selected),matched:[],selectedWord:null,message:'',errors:0};}
 if(mode==='wordsearch'){round.wordSearch=createWordSearchPuzzle(chosen);if(!round.wordSearch){showToast('Could not generate this word-search board. Try a different selection.');return;}}
 state.activeRound=round;save();showPage('round');renderQuestion();
}
function getAvailableForTopics(topicNames,difficulty){
 const allowed=new Set(topicNames);
 let pool=cards.filter(c=>allowed.has(c.category)&&(difficulty==='Mixed'||c.difficulty===difficulty));
 // If the selected topics have fewer than 10 words at this difficulty, broaden only within those topics.
 if(pool.length<10)pool=cards.filter(c=>allowed.has(c.category));
 return pool;
}
function shuffle(a){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;}

