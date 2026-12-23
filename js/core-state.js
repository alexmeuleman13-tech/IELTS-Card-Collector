function pointsForQuestion(gameId,difficulty){
 const level=difficulty||'Mixed';
 if(gameId==='scramble') return ({Easy:10,Medium:20,Hard:25,Mixed:20})[level]??20;
 return ({Easy:10,Medium:15,Hard:20,Mixed:15})[level]??15;
}
const achievements = [
 {id:'collect1',name:'First Card',desc:'Collect your first flashcard.',icon:'🎴',test:s=>s.owned.length>=1},
 {id:'collect20',name:'Growing Library',desc:'Collect 20 flashcards.',icon:'📚',test:s=>s.owned.length>=20},
 {id:'collect50',name:'Card Enthusiast',desc:'Collect 50 flashcards.',icon:'🌟',test:s=>s.owned.length>=50},
 {id:'collect100',name:'Vocabulary Expert',desc:'Collect 100 flashcards.',icon:'🏆',test:s=>s.owned.length>=100},
 {id:'collect200',name:'Master Collector',desc:'Collect every card in the current vocabulary set.',icon:'👑',test:s=>s.owned.length>=cards.length},
 {id:'env10',name:'Eco Explorer',desc:'Collect 10 Environment cards.',icon:'🌿',test:s=>s.owned.filter(id=>cardById(id)?.category==='Environment').length>=10},
 {id:'travel10',name:'World Traveller',desc:'Collect 10 Tourism & Travel cards.',icon:'🧳',test:s=>s.owned.filter(id=>cardById(id)?.category==='Tourism & Travel').length>=10},
 {id:'round1',name:'Getting Started',desc:'Complete your first game round.',icon:'🎮',test:s=>s.rounds>=1},
 {id:'round10',name:'Practice Habit',desc:'Complete 10 game rounds.',icon:'🔥',test:s=>s.rounds>=10},
 {id:'correct50',name:'Sharp Thinker',desc:'Answer 50 questions correctly.',icon:'🧠',test:s=>s.correct>=50},
 {id:'master10',name:'Word Keeper',desc:'Mark 10 flashcards as learned.',icon:'💚',test:s=>s.mastered.length>=10}
];
const questDefinitions = [
 {id:'quest_round_1',group:'Playing',name:'First Steps',desc:'Complete your first 10-question game round.',goal:1,reward:10,progress:s=>s.rounds},
 {id:'quest_round_2',group:'Playing',name:'Two Down',desc:'Complete 2 game rounds.',goal:2,reward:15,progress:s=>s.rounds},
 {id:'quest_round_5',group:'Playing',name:'Getting into the Habit',desc:'Complete 5 game rounds.',goal:5,reward:20,progress:s=>s.rounds},
 {id:'quest_round_10',group:'Playing',name:'Regular Player',desc:'Complete 10 game rounds.',goal:10,reward:30,progress:s=>s.rounds},
 {id:'quest_round_25',group:'Playing',name:'Dedicated Learner',desc:'Complete 25 game rounds.',goal:25,reward:40,progress:s=>s.rounds},
 {id:'quest_modes_3',group:'Playing',name:'Try Something New',desc:'Complete rounds in 3 different game modes.',goal:3,reward:25,progress:s=>(s.questStats?.gameModes||[]).length},
 {id:'quest_modes_5',group:'Playing',name:'Game Explorer',desc:'Complete rounds in 5 different game modes.',goal:5,reward:35,progress:s=>(s.questStats?.gameModes||[]).length},
 {id:'quest_achievements_3',group:'Milestones',name:'Achievement Collector',desc:'Unlock 3 achievements.',goal:3,reward:40,progress:s=>(s.achievements||[]).length},
 {id:'quest_wallet_300',group:'Wallet & Shop',name:'Healthy Balance',desc:'Keep a balance of at least 300.',goal:300,reward:15,progress:s=>s.points},
 {id:'quest_wallet_500',group:'Wallet & Shop',name:'Growing Balance',desc:'Reach a balance of 500.',goal:500,reward:25,progress:s=>s.points},
 {id:'quest_perfect_any',group:'Game Challenges',name:'Perfect Round',desc:'Get 10 out of 10 in any game mode.',goal:1,reward:35,progress:s=>s.questStats?.perfectRounds||0},
 {id:'quest_perfect_multiple',group:'Game Challenges',name:'Perfect Choices',desc:'Get 10 out of 10 in Multiple Choice.',goal:1,reward:40,progress:s=>s.questStats?.perfectByGame?.multiple||0},
 {id:'quest_nine_any',group:'Game Challenges',name:'Nearly Flawless',desc:'Score at least 9 out of 10 in a round.',goal:1,reward:25,progress:s=>s.questStats?.highAccuracyRounds||0},
 {id:'quest_hard_any',group:'Game Challenges',name:'Hard Work Pays Off',desc:'Score at least 7 out of 10 in any Hard-mode round.',goal:1,reward:35,progress:s=>s.questStats?.hardWinsAny||0},
 {id:'quest_hard_scramble',group:'Game Challenges',name:'Unscramble the Challenge',desc:'Score at least 7 out of 10 in Word Scramble on Hard.',goal:1,reward:40,progress:s=>s.questStats?.hardWinsByGame?.scramble||0},
 {id:'quest_hard_ordering',group:'Game Challenges',name:'Sentence Architect',desc:'Score at least 7 out of 10 in Sentence Ordering on Hard.',goal:1,reward:40,progress:s=>s.questStats?.hardWinsByGame?.ordering||0},
 {id:'quest_hard_matching',group:'Game Challenges',name:'Perfect Pairing',desc:'Score at least 7 out of 10 in Word Matching on Hard.',goal:1,reward:40,progress:s=>s.questStats?.hardWinsByGame?.matching||0},
 {id:'quest_no_hint',group:'Game Challenges',name:'Trust Your Knowledge',desc:'Complete a full round without using any hints.',goal:1,reward:30,progress:s=>s.questStats?.noHintRounds||0},
 {id:'quest_no_hint_hard',group:'Game Challenges',name:'Fearless on Hard',desc:'Complete a Hard-mode round without using any hints.',goal:1,reward:50,progress:s=>s.questStats?.noHintHardRounds||0},
 {id:'quest_pack_1',group:'Wallet & Shop',name:'First Pack',desc:'Buy your first five-card pack from the shop.',goal:1,reward:20,progress:s=>s.questStats?.packPurchases||0},
 {id:'quest_pack_2',group:'Wallet & Shop',name:'Pack Collector',desc:'Buy 2 five-card packs.',goal:2,reward:35,progress:s=>s.questStats?.packPurchases||0},
 {id:'quest_single_5',group:'Wallet & Shop',name:'One at a Time',desc:'Buy 5 individual mystery cards.',goal:5,reward:30,progress:s=>s.questStats?.singleCardPurchases||0},
 {id:'quest_collect_10',group:'Collection',name:'Growing Collection',desc:'Collect 10 flashcards.',goal:10,reward:20,progress:s=>s.owned.length},
 {id:'quest_collect_25',group:'Collection',name:'Card Enthusiast',desc:'Collect 25 flashcards.',goal:25,reward:30,progress:s=>s.owned.length},
 {id:'quest_collect_50',group:'Collection',name:'Collector Extraordinaire',desc:'Collect 50 flashcards.',goal:50,reward:50,progress:s=>s.owned.length},
 {id:'quest_master_5',group:'Learning',name:'Word Keeper',desc:'Mark 5 collected flashcards as learned.',goal:5,reward:20,progress:s=>s.mastered.length},
 {id:'quest_master_10',group:'Learning',name:'Growing Vocabulary',desc:'Mark 10 collected flashcards as learned.',goal:10,reward:30,progress:s=>s.mastered.length},
 {id:'quest_lesson_5',group:'Learning',name:'Lesson Learner',desc:'Complete the two exercises for 5 different lesson words.',goal:5,reward:25,progress:s=>(s.questStats?.lessonWords||[]).length},
 {id:'quest_lesson_10',group:'Learning',name:'Lesson Enthusiast',desc:'Complete the two exercises for 10 different lesson words.',goal:10,reward:40,progress:s=>(s.questStats?.lessonWords||[]).length},
 {id:'quest_lesson_category',group:'Learning',name:'Category Graduate',desc:'Complete all 10 words in one category lesson.',goal:1,reward:50,progress:s=>(s.questStats?.lessonCategories||[]).length}
];
function ensureQuestData(){
 if(!Array.isArray(state.questCompleted))state.questCompleted=[];
 const d={gameModes:[],hardWinsAny:0,hardWinsByGame:{},perfectRounds:0,perfectByGame:{},highAccuracyRounds:0,noHintRounds:0,noHintHardRounds:0,packPurchases:0,singleCardPurchases:0,lessonWords:[],lessonCategories:[]};
 state.questStats={...d,...(state.questStats||{})};
 ['gameModes','lessonWords','lessonCategories'].forEach(k=>{if(!Array.isArray(state.questStats[k]))state.questStats[k]=[];});
 ['hardWinsByGame','perfectByGame'].forEach(k=>{if(!state.questStats[k]||typeof state.questStats[k]!=='object')state.questStats[k]={};});
 ['hardWinsAny','perfectRounds','highAccuracyRounds','noHintRounds','noHintHardRounds','packPurchases','singleCardPurchases'].forEach(k=>{state.questStats[k]=Number(state.questStats[k]||0);});
}
function questProgressValue(q){let n=0;try{n=Number(q.progress(state))||0;}catch(e){}return Math.max(0,n);}
function checkQuests(){
 ensureQuestData();const unlocked=[];let changed=true,passes=0;const before=clampGold(state.points);
 // Repeat the pass so a quest reward can legitimately help reach a wallet-balance quest.
 while(changed&&passes++<questDefinitions.length){changed=false;for(const q of questDefinitions){if(state.questCompleted.includes(q.id))continue;if(questProgressValue(q)>=q.goal){state.questCompleted.push(q.id);awardGold(q.reward);unlocked.push(q);changed=true;}}}
 if(unlocked.length){const credited=state.points-before;save();showToast(`${unlocked.length} quest${unlocked.length===1?'':'s'} completed! Your balance increased${credited===0?' (maximum balance reached)':''}.`);}
 if(document.getElementById('page-quests')?.classList.contains('active'))renderQuests();
}
function recordQuestRound(r){
 ensureQuestData();const q=state.questStats,total=r.questions?.length||r.totalQuestions||10;
 if(!q.gameModes.includes(r.game))q.gameModes.push(r.game);
 if(total===10){
  if(r.correct===total){q.perfectRounds++;q.perfectByGame[r.game]=(q.perfectByGame[r.game]||0)+1;}
  if(r.correct>=9)q.highAccuracyRounds++;
  if(r.difficulty==='Hard'&&r.correct>=7){q.hardWinsAny++;q.hardWinsByGame[r.game]=(q.hardWinsByGame[r.game]||0)+1;}
 }
 const usedHint=!!(r.usedHint||r.hinted||(Array.isArray(r.hintsUsed)&&r.hintsUsed.length));if(!usedHint){q.noHintRounds++;if(r.difficulty==='Hard')q.noHintHardRounds++;}
 recordJadeGameTopicWin(r);
}

/* One-time Jade rewards. Card milestones count unique cards, not duplicate copies. */
function ensureJadeQuestData(){
 if(!Array.isArray(state.jadeQuestClaims))state.jadeQuestClaims=[];
 state.jade=Math.max(0,Math.floor(Number(state.jade)||0));
}
function awardJadeOnce(id,amount){
 ensureJadeQuestData();
 if(state.jadeQuestClaims.includes(id))return 0;
 const reward=Math.max(0,Math.floor(Number(amount)||0));
 if(!reward)return 0;
 state.jadeQuestClaims.push(id);state.jade+=reward;return reward;
}
function jadeTopicCardCount(topic){return state.owned.filter(id=>cardById(id)?.category===topic).length;}
function collectJadeCollectionRewards(){
 ensureJadeQuestData();const rewards=[];
 categories.forEach(cat=>{
  const total=cards.filter(card=>card.category===cat.name).length;
  if(total&&jadeTopicCardCount(cat.name)>=total){const amount=awardJadeOnce('jade:topic:'+cat.name,3);if(amount)rewards.push({amount,label:cat.name+' collection complete'});}
 });
 [{goal:25,reward:1},{goal:50,reward:3},{goal:100,reward:5}].forEach(m=>{
  if(state.owned.length>=m.goal){const amount=awardJadeOnce('jade:collection:'+m.goal,m.reward);if(amount)rewards.push({amount,label:m.goal+' cards collected'});}
 });
 return rewards;
}
function checkJadeCollectionRewards(){
 const rewards=collectJadeCollectionRewards();if(!rewards.length)return;
 save();const total=rewards.reduce((sum,item)=>sum+item.amount,0);
 showToast('Jade earned! +'+total+' Jade · '+rewards.map(item=>item.label).join(' · '));
 if(document.getElementById('page-quests')?.classList.contains('active'))renderJadeQuestSection();
}
function recordJadeGameTopicWin(r){
 if(!r||r.custom===true)return;
 const total=r.questions?.length||r.totalQuestions||10;
 if(total!==10||Number(r.correct)<Math.ceil(total*.7))return;
 const topics=Array.isArray(r.topics)?r.topics:[];
 if(topics.length!==1||!categories.some(cat=>cat.name===topics[0])||!games.some(game=>game.id===r.game))return;
 const topic=topics[0],game=games.find(item=>item.id===r.game),amount=awardJadeOnce('jade:game:'+r.game+':'+topic,1);
 if(amount){showToast('First win! +1 Jade · '+game.name+' · '+topic);if(document.getElementById('page-quests')?.classList.contains('active'))renderJadeQuestSection();}
}
function syncJadeRewardsFromExistingProgress(){
 ensureJadeQuestData();const earned=[];
 categories.forEach(cat=>{
  const progress=state.lessonProgress?.[cat.name],completed=!!progress?.completed||(state.questStats?.lessonCategories||[]).includes(cat.name);
  if(completed){const amount=awardJadeOnce('jade:lesson:'+cat.name,2);if(amount)earned.push({amount,label:cat.name+' lesson completed'});}
 });
 collectJadeCollectionRewards().forEach(item=>earned.push(item));
 (state.history||[]).forEach(row=>{
  if(!row||row.custom===true||!games.some(game=>game.id===row.game))return;
  const raw=String(row.topic||'').trim(),prefix='Random Topic — ',topic=raw.startsWith(prefix)?raw.slice(prefix.length):raw;
  if(!categories.some(cat=>cat.name===topic))return;
  const total=Number(row.totalQuestions)||10;if(total!==10||Number(row.correct)<Math.ceil(total*.7))return;
  const amount=awardJadeOnce('jade:game:'+row.game+':'+topic,1);
  if(amount)earned.push({amount,label:games.find(game=>game.id===row.game).name+' · '+topic});
 });
 if(earned.length){save();const total=earned.reduce((sum,item)=>sum+item.amount,0);showToast('Saved progress unlocked +'+total+' Jade!');}
}
function renderJadeQuestSection(){
 const questHost=document.getElementById('questGroups');if(!questHost)return;
 let host=document.getElementById('jadeQuestSection');
 if(!host){host=document.createElement('section');host.id='jadeQuestSection';host.className='jade-quest-section';questHost.insertAdjacentElement('afterend',host);}
 const stylesheet='css/jade-quests.css';
 if(!document.querySelector('link[href="'+stylesheet+'"]')){const link=document.createElement('link');link.rel='stylesheet';link.href=stylesheet;document.head.appendChild(link);}
 ensureJadeQuestData();const claims=new Set(state.jadeQuestClaims);
 const groups=[
  {title:'Lesson completion',items:categories.map(cat=>{
   const count=cards.filter(card=>card.category===cat.name).length,progress=state.lessonProgress?.[cat.name]||{};
   const value=progress.completed?count:(progress.completedWords||[]).length;
   return {id:'jade:lesson:'+cat.name,title:cat.name+' lesson',desc:'Complete the '+cat.name+' lesson for the first time.',reward:2,value,goal:Math.max(1,count)};
  })},
  {title:'Game and topic wins',items:categories.flatMap(cat=>games.map(game=>({
   id:'jade:game:'+game.id+':'+cat.name,title:game.name+' · '+cat.name,
   desc:'Score at least 7 out of 10 in '+game.name+' using only '+cat.name+'.',
   reward:1,value:claims.has('jade:game:'+game.id+':'+cat.name)?1:0,goal:1
  })))},
  {title:'Complete a topic collection',items:categories.map(cat=>{
   const goal=cards.filter(card=>card.category===cat.name).length;
   return {id:'jade:topic:'+cat.name,title:cat.name+' collection',desc:'Collect all '+goal+' unique cards in '+cat.name+'.',reward:3,value:jadeTopicCardCount(cat.name),goal:Math.max(1,goal)};
  })},
  {title:'Collection milestones',items:[
   {id:'jade:collection:25',title:'25 cards collected',desc:'Collect 25 different flashcards.',reward:1,value:state.owned.length,goal:25},
   {id:'jade:collection:50',title:'50 cards collected',desc:'Collect 50 different flashcards.',reward:3,value:state.owned.length,goal:50},
   {id:'jade:collection:100',title:'100 cards collected',desc:'Collect 100 different flashcards.',reward:5,value:state.owned.length,goal:100}
  ]}
 ];
 const all=groups.flatMap(group=>group.items),completed=all.filter(item=>claims.has(item.id)).length;
 host.innerHTML=`<div class="jade-quest-heading">
  <div><span class="jade-quest-kicker">PREMIUM REWARDS</span><h3>Earn Jade</h3><p>Complete one-time challenges to earn Jade for premium wardrobe sets.</p></div>
  <div class="jade-quest-balance"><img src="assets/currency/jade_icon.png" alt=""><strong>${formatGold(state.jade)}</strong><small>Jade balance</small></div>
 </div>
 <div class="jade-quest-progress"><b>${completed} / ${all.length}</b><span>Jade challenges completed</span></div>
 ${groups.map(group=>`<div class="quest-group jade-quest-group"><div class="section-head"><div><h3>${group.title}</h3><p>${group.items.filter(item=>claims.has(item.id)).length} of ${group.items.length} completed</p></div></div>
 <div class="quest-grid jade-quest-grid">${group.items.map(item=>{
  const done=claims.has(item.id),value=Math.min(item.value,item.goal),pct=Math.min(100,Math.round(value/item.goal*100)),ready=item.value>=item.goal;
  return `<article class="quest-card jade-quest-card ${done?'complete':''}">
   <div class="quest-card-top"><span class="quest-type">JADE CHALLENGE</span><span class="quest-reward jade-quest-reward"><img src="assets/currency/jade_icon.png" alt=""> <strong>+${item.reward}</strong></span></div>
   <h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(item.desc)}</p>
   <div class="quest-track"><span style="width:${pct}%"></span></div>
   <div class="quest-card-bottom"><span>${done?'Completed':value+' / '+item.goal}</span><b>${done?'✓ Jade received':ready?'Ready to claim':'In progress'}</b></div>
  </article>`;
 }).join('')}</div></div>`).join('')}`;
}

function renderQuests(){
 ensureQuestData();const done=new Set(state.questCompleted);const earned=questDefinitions.filter(q=>done.has(q.id)).reduce((n,q)=>n+q.reward,0);
 const summary=document.getElementById('questSummary');if(summary)summary.innerHTML=`<div class="quest-summary-stat"><strong>${done.size} / ${questDefinitions.length}</strong><span>Coin quests completed</span></div><div class="quest-summary-stat"><strong>+${coinAmount(earned)}</strong><span>Coin rewards earned</span></div><div class="quest-summary-stat"><strong>${questDefinitions.length-done.size}</strong><span>Coin quests remaining</span></div>`;
 const groups=[...new Set(questDefinitions.map(q=>q.group))];const host=document.getElementById('questGroups');if(!host)return;
 host.innerHTML=groups.map(group=>{const items=questDefinitions.filter(q=>q.group===group);return `<div class="quest-group"><div class="section-head"><div><h3>${group}</h3><p>${items.filter(q=>done.has(q.id)).length} of ${items.length} completed</p></div></div><div class="quest-grid">${items.map(q=>{const value=questProgressValue(q),complete=done.has(q.id),pct=Math.min(100,Math.round(value/q.goal*100));return `<article class="quest-card ${complete?'complete':''}"><div class="quest-card-top"><span class="quest-type">${group}</span><span class="quest-reward">+${coinAmount(q.reward)}</span></div><h4>${q.name}</h4><p>${q.desc}</p><div class="quest-track"><span style="width:${pct}%"></span></div><div class="quest-card-bottom"><span>${complete?'Completed':`${Math.min(value,q.goal)} / ${q.goal}`}</span><b>${complete?'✓ Reward received':'In progress'}</b></div></article>`;}).join('')}</div></div>`;}).join('');
  renderJadeQuestSection();
}
const STORAGE='ieltsCardCollectorV1';
const MAX_GOLD = 9999;
function clampGold(value){const n=Number(value);return Math.max(0,Math.min(MAX_GOLD,Number.isFinite(n)?Math.floor(n):0));}
function awardGold(amount){const before=clampGold(state.points);const add=Math.max(0,Math.floor(Number(amount)||0));state.points=clampGold(before+add);return state.points-before;}
function formatGold(value){return clampGold(value).toLocaleString('en-US');}
function coinAmount(value){return `<span class="currency-amount"><img class="currency-coin" src="assets/currency/coin_icon.png?v=5" alt=""><span>${formatGold(value)}</span></span>`;}

const emptyState=()=>({points:0,jade:0,level:1,levelUnlockedAvatars:['teacher'],levelUnlockedFrames:['teacher'],levelShopPurchases:0,levelShopStart:0,jadeSpent:0,levelRewardsClaimed:[],owned:[],ownedCounts:{},mastered:[],rounds:0,total:0,correct:0,achievements:[],history:[],activeRound:null,lessonProgress:{},activeLesson:null,lessonVersion:3,avatarId:'teacher',profileFrameId:'teacher',wardrobeOwned:['classic'],equippedWardrobe:{head:'originalHead',body:'originalBody',background:'bambooBackground',pet:'foxPet'},jadeQuestClaims:[],questCompleted:[],questStats:{gameModes:[],hardWinsAny:0,hardWinsByGame:{},perfectRounds:0,perfectByGame:{},highAccuracyRounds:0,noHintRounds:0,noHintHardRounds:0,packPurchases:0,singleCardPurchases:0,lessonWords:[],lessonCategories:[]}});
let state=loadState();let selectedGame='multiple';let selectedGameTopics=[];let topicSelectionMode='custom';let topicPickerReturn='catalog';let customSelectedIds=[];let round=state.activeRound||null;let lessonSession=state.activeLesson||null;let activeQuestion=null;let currentCardFilter=[];let modalFlipped=false;let cardPreviewOnly=false;let toastTimer;let builtWords=[];
function loadState(){try{const raw=localStorage.getItem(STORAGE);if(raw){const s=JSON.parse(raw);const loaded={...emptyState(),...s};loaded.wardrobeOwned=Array.isArray(s.wardrobeOwned)?[...new Set(['classic',...s.wardrobeOwned.filter(id=>typeof id==='string')])]:['classic'];
loaded.owned=Array.isArray(loaded.owned)?[...new Set(loaded.owned.filter(id=>cardById(id)))]:[];
const savedCounts=(s.ownedCounts&&typeof s.ownedCounts==='object')?s.ownedCounts:{};
loaded.ownedCounts={};
loaded.owned.forEach(id=>{const n=Number(savedCounts[id]);loaded.ownedCounts[id]=Number.isFinite(n)&&n>0?Math.max(1,Math.floor(n)):1;});
Object.entries(savedCounts).forEach(([id,value])=>{const n=Math.floor(Number(value));if(cardById(id)&&Number.isFinite(n)&&n>0){if(!loaded.owned.includes(id))loaded.owned.push(id);loaded.ownedCounts[id]=n;}});
loaded.avatarId=['teacher','cowboy','monk','ninja','wizard','scientist','robot'].includes(loaded.avatarId)?loaded.avatarId:'teacher';loaded.levelUnlockedAvatars=[...new Set(['teacher',...(Array.isArray(s.levelUnlockedAvatars)?s.levelUnlockedAvatars:[]),loaded.avatarId])];loaded.levelUnlockedFrames=[...new Set(['teacher',...(Array.isArray(s.levelUnlockedFrames)?s.levelUnlockedFrames:[]),loaded.profileFrameId||'teacher'])];loaded.profileFrameId=['teacher','dragon','ocean','scifi','steampunk','magic','pirate','flowerGarden','streetlife','edoJapan'].includes(loaded.profileFrameId)?loaded.profileFrameId:'teacher';delete loaded.wardrobe;loaded.jadeQuestClaims=Array.isArray(s.jadeQuestClaims)?[...new Set(s.jadeQuestClaims.filter(id=>typeof id==='string'))]:[];loaded.questCompleted=Array.isArray(s.questCompleted)?s.questCompleted:[];loaded.questStats={...emptyState().questStats,...(s.questStats||{})};if(!s.questStats){const lessonWordIds=Object.values(loaded.lessonProgress||{}).flatMap(p=>Array.isArray(p?.completedWords)?p.completedWords:[]);loaded.questStats.lessonWords=[...new Set(lessonWordIds)];loaded.questStats.lessonCategories=Object.entries(loaded.lessonProgress||{}).filter(([k,v])=>v?.completed).map(([k])=>k);loaded.questStats.gameModes=[...new Set((loaded.history||[]).map(h=>h.game).filter(Boolean))];}if(s.lessonVersion!==3){if(loaded.activeLesson&&loaded.activeLesson.step===1){loaded.activeLesson.orderingQuestion=null;loaded.activeLesson.pending=null;delete loaded.activeLesson.misplacedSentence;}loaded.lessonVersion=3;try{localStorage.setItem(STORAGE,JSON.stringify(loaded));}catch(e){}}const previousGold=loaded.points;loaded.points=clampGold(loaded.points);if(Number(previousGold)!==loaded.points){try{localStorage.setItem(STORAGE,JSON.stringify(loaded));}catch(e){}}
const savedRound=loaded.activeRound;const savedQuestionCount=Array.isArray(savedRound?.questions)?savedRound.questions.length:0;const supportedSavedGame=!!savedRound&&games.some(g=>g.id===savedRound.game);const validSavedRound=supportedSavedGame&&Number.isInteger(savedRound.index)&&savedRound.index>=0&&savedRound.index<savedQuestionCount&&Array.isArray(savedRound.questions)&&savedRound.questions.every(q=>q&&q.card&&q.card.id)&&((savedRound.custom===true&&savedQuestionCount>=3&&savedQuestionCount<=10)||(savedRound.custom!==true&&savedQuestionCount===10));if(!validSavedRound)loaded.activeRound=null;return loaded;}}catch(e){}return emptyState();}
function setSaveStatus(message,isError=false){const el=document.getElementById('saveStatus');if(el){el.textContent=String(message).replace(/^[✓✔]\s*/,'')||'Saved';el.classList.toggle('error',!!isError);el.title=isError?'The browser could not save progress. Check browser storage settings.':'Progress is saved automatically in this browser.';}const settings=document.getElementById('settingsSaveStatus');if(settings){settings.textContent=isError?'⚠ Browser could not save your progress':'✓ Automatic saving is enabled';}}
function save(){state.points=clampGold(state.points);try{state.lastSavedAt=new Date().toISOString();localStorage.setItem(STORAGE,JSON.stringify(state));setSaveStatus('✓ Saved');}catch(e){setSaveStatus('⚠ Not saved',true);}updateHeader();window.IccLevels?.check?.();}
function cardById(id){return cards.find(c=>c.id===id)}
function cardCount(id){const n=Number(state.ownedCounts?.[id]);return state.owned?.includes(id)?(Number.isFinite(n)&&n>0?Math.floor(n):1):0;}
function grantCard(card){if(!card)return 0;if(!state.ownedCounts)state.ownedCounts={};const previous=cardCount(card.id);if(!state.owned.includes(card.id))state.owned.push(card.id);state.ownedCounts[card.id]=previous+1;if(typeof checkJadeCollectionRewards==='function')checkJadeCollectionRewards();return state.ownedCounts[card.id];}
function removeCardCopies(id,amount){const remaining=cardCount(id)-amount;if(remaining>0){state.ownedCounts[id]=remaining;}else{delete state.ownedCounts[id];state.owned=state.owned.filter(x=>x!==id);}return Math.max(0,remaining);}
function drawRandomCard(){
 const roll=Math.random()*100;let cumulative=0;let rarity='Common';
 for(const entry of CARD_RARITY_WEIGHTS){cumulative+=entry.weight;if(roll<cumulative){rarity=entry.rarity;break;}}
 let pool=cards.filter(card=>card.rarity===rarity);
 if(!pool.length)pool=cards.filter(card=>card.rarity==='Common');
 return pool[Math.floor(Math.random()*pool.length)];
}
function nextCardRarity(rarity){const index=CARD_RARITY_ORDER.indexOf(rarity);return index>=0&&index<CARD_RARITY_ORDER.length-1?CARD_RARITY_ORDER[index+1]:null;}
function duplicateExchangeControl(card){
 const count=cardCount(card.id),next=nextCardRarity(card.rarity);
 if(cardPreviewOnly||count<2||!next)return '';
 if(count<3)return `<p class="footer-note" style="margin:8px 0 0">You have ${count} copies. Collect ${3-count} more to exchange 3 copies for a random ${next} card.</p>`;
 return `<div class="modal-section duplicate-exchange"><b>DUPLICATE EXCHANGE</b><p>You have ${count} copies. Exchange 3 for one random ${next} card.</p><button class="btn mint" style="width:100%" onclick="exchangeCardDuplicates('${card.id}')">Exchange 3 copies → ${next}</button></div>`;
}
function exchangeCardDuplicates(id){
 const source=cardById(id);if(!source)return;
 const count=cardCount(id),next=nextCardRarity(source.rarity);
 if(count<3){showToast('You need at least 3 copies to make an exchange.');return;}
 if(!next){showToast('Legendary is the highest rarity.');return;}
 const pool=cards.filter(card=>card.rarity===next);if(!pool.length){showToast(`No ${next} cards are available yet.`);return;}
 const reward=pool[Math.floor(Math.random()*pool.length)];
 removeCardCopies(id,3);const rewardCount=grantCard(reward);
 save();checkAchievements();
 if(document.getElementById('page-collection')?.classList.contains('active'))renderCollectionGrid();
 modalFlipped=false;cardPreviewOnly=false;renderCardModal(reward);document.getElementById('detailModal').classList.add('show');
 showToast(`Exchange complete: ${source.word} → ${reward.word} (${next})${rewardCount>1?` · ${rewardCount} copies owned`:''}`);
}
function cardByWord(word){return cards.find(c=>norm(c.word)===norm(word))}
function catMeta(name){return categories.find(c=>c.name===name)||categories[0]}
function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
function showPage(page){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));const node=document.getElementById('page-'+page);if(node)node.classList.add('active');document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));if(page==='home')renderHome();if(page==='games')renderGameCatalog();if(page==='lessons')renderLessons();if(page==='collection')renderCollection();if(page==='shop')renderShop();if(page==='achievements')renderAchievements();if(page==='quests'){checkQuests();renderQuests();}if(page==='progress')renderProgress();if(page==='settings')renderSettings();}
document.getElementById('nav').addEventListener('click',e=>{const b=e.target.closest('button[data-page]');if(b)showPage(b.dataset.page)});
document.getElementById('collectionGrid').addEventListener('keydown',e=>{const tile=e.target.closest('.vocab-card[role=button]');if(tile&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tile.click();}});
function updateHeader(){state.points=clampGold(state.points);state.jade=Math.max(0,Math.floor(Number(state.jade)||0));const balance=document.getElementById('walletPoints');if(balance)balance.textContent=formatGold(state.points);const wallet=balance?.closest('.wallet');if(wallet){wallet.title=`${formatGold(state.points)} — open the shop`;wallet.setAttribute('aria-label','Open the shop and view your coin balance');}if(wallet&&!document.getElementById('jadeBalance')){const jade=document.createElement('button');jade.type='button';jade.className='h213-control h213-points wallet h213-jade';jade.setAttribute('aria-label','Open the shop and view your Jade balance');jade.title='Your Jade balance — open the shop';jade.addEventListener('click',()=>window.showPage?.('shop'));jade.innerHTML='<img alt="" draggable="false" src="assets/currency/jade_icon.png"><span class="h213-live h213-points-value h213-jade-value" id="jadeBalance">0</span>';wallet.insertAdjacentElement('afterend',jade);}const jadeBalance=document.getElementById('jadeBalance');if(jadeBalance)jadeBalance.textContent=formatGold(state.jade);const count=document.getElementById('headerCardCount');if(count)count.textContent=state.owned.length;}
function renderStats(el,items){const coin=`<span class="coin-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="9.2" fill="#f2c76a" stroke="#bd9148" stroke-width="1.4"/><circle cx="12" cy="12" r="6.4" fill="none" stroke="#fff2c5" stroke-width="1.2"/><path d="M12 7.2v9.6M9.5 9.2h4a1.6 1.6 0 0 1 0 3.2h-3a1.6 1.6 0 0 0 0 3.2h4" fill="none" stroke="#9b7135" stroke-width="1.35" stroke-linecap="round"/></svg></span>`;el.innerHTML=items.map(x=>`<div class="stat"><div class="ico">${x.icon==='coin'?coin:x.icon}</div><strong>${x.value}</strong><span>${x.label}</span></div>`).join('')}
function renderHome(){const latest=state.owned.slice(-4).reverse().map(cardById).filter(Boolean);document.getElementById('homeCards').innerHTML=latest.length?latest.map(cardTile).join(''):'<div class="empty" style="grid-column:1/-1">Your collection is waiting for its first card. Complete a round or visit the shop to collect your first discovery! 🐼</div>'; }
