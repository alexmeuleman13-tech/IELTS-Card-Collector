(function(){
'use strict';
const titles=['IELTS Noob','IELTS Junior Explorer','IELTS Brave Adventurer','IELTS Word Wanderer','IELTS Skilled Pathfinder','IELTS Seasoned Warrior','IELTS Champion','IELTS Master'];
const avatars=['cowboy','monk','ninja','wizard','scientist','robot'],framePool=['dragon','ocean','scifi','pirate','flowerGarden'];
const frameNames={dragon:'Dragon Fantasy',ocean:'Ocean Theme',scifi:'Sci-Fi Theme',pirate:'Pirate Theme',flowerGarden:'Flower Garden',steampunk:'Steampunk',streetlife:'Streetlife',edoJapan:'Edo Japan',magic:'Magic'};
const avatarNames={cowboy:'Cowboy Panda',monk:'Monk Panda',ninja:'Ninja Panda',wizard:'Wizard Panda',scientist:'Mad Scientist',robot:'Robot Panda'};
const gold=[0,200,250,350,500,600,700,1000],jade=[0,1,1,1,2,2,3,3],jadeSets=['royalKnight','wizard','enchantedFox','awardsChampion','steampunk','cyberWarrior','princess','catCollector','bunnyGarden','basketballStar'];
let busy=false;
const pick=a=>a.length?a[Math.floor(Math.random()*a.length)]:null;
const lessons=()=>new Set([...(state.questStats?.lessonCategories||[]),...Object.entries(state.lessonProgress||{}).filter(([,p])=>p?.completed).map(([k])=>k)]).size;
function seed(){
 state.level=Math.max(1,Math.min(8,Math.floor(+state.level||1)));
 const validAvatars=new Set(['teacher',...avatars]);
 const validFrames=new Set(['teacher','dragon','ocean','scifi','steampunk','magic','pirate','flowerGarden','streetlife','edoJapan']);
 state.levelUnlockedAvatars=[...new Set(['teacher',...(Array.isArray(state.levelUnlockedAvatars)?state.levelUnlockedAvatars:[]).filter(id=>validAvatars.has(id)),...(validAvatars.has(state.avatarId)?[state.avatarId]:[])])];
 state.levelUnlockedFrames=[...new Set(['teacher',...(Array.isArray(state.levelUnlockedFrames)?state.levelUnlockedFrames:[]).filter(id=>validFrames.has(id)),...(validFrames.has(state.profileFrameId)?[state.profileFrameId]:[])])];
 state.levelRewardsClaimed=[...new Set((Array.isArray(state.levelRewardsClaimed)?state.levelRewardsClaimed:[]).map(Number).filter(level=>Number.isInteger(level)&&level>=2&&level<=8))];
 const owned=(state.wardrobeOwned||[]).filter(x=>x!=='classic');
 const historicalShopPurchases=owned.length+Math.max(0,Math.floor(+state.questStats?.packPurchases||0))+Math.max(0,Math.floor(+state.questStats?.singleCardPurchases||0));
 state.levelShopPurchases=Math.max(0,Math.floor(+state.levelShopPurchases||0),historicalShopPurchases);
 state.levelShopStart=Math.min(state.levelShopPurchases,Math.max(0,Math.floor(+state.levelShopStart||0)));
 state.jadeSpent=Math.max(0,Math.floor(+state.jadeSpent||0),owned.filter(x=>jadeSets.includes(x)).length*5);
}
function req(level){
 const n=level-1,shop=Math.max(0,state.levelShopPurchases-state.levelShopStart),c=state.owned.length,a=state.achievements.length;
 const r=[['Complete different lessons',n,lessons()],['Complete game rounds',n*2,+state.rounds||0]];
 if(level===2)r.push(['Buy 1 new shop item',1,shop]);
 if(level===3)r.push(['Collect cards',10,c],['Buy 2 new shop items',2,shop]);
 if(level===4)r.push(['Collect cards',25,c],['Spend Jade',10,+state.jadeSpent||0,'jade']);
 if(level===5)r.push(['Collect cards',50,c],['Buy 4 new shop items',4,shop]);
 if(level===6)r.push(['Collect cards',75,c],['Spend Jade',20,+state.jadeSpent||0,'jade']);
 if(level===7)r.push(['Collect cards',90,c],['Unlock achievements',5,a]);
 if(level===8)r.push(['Collect every card',cards.length,c],['Unlock all achievements',achievements.length,a]);
 return r;
}
function fallback(){return jadeSets.every(id=>(state.wardrobeOwned||[]).includes(id));}
function can(level){return req(level).every(r=>(r[3]==='jade'&&fallback())||r[2]>=r[1]);}
function award(level){
 const r={level,title:titles[level-1],gold:gold[level],jade:jade[level],avatar:null,frames:[],card:null};
 r.avatar=pick(avatars.filter(x=>!state.levelUnlockedAvatars.includes(x)));
 if(r.avatar)state.levelUnlockedAvatars.push(r.avatar);
 let fs=level<=6?[pick(framePool.filter(x=>!state.levelUnlockedFrames.includes(x)))].filter(Boolean):level===7?['steampunk','streetlife']:['edoJapan','magic'];
 r.frames=fs.filter(x=>!state.levelUnlockedFrames.includes(x));state.levelUnlockedFrames.push(...r.frames);
 r.gold=awardGold(r.gold);state.jade=(+state.jade||0)+r.jade;
 const card=pick(cards);if(card){grantCard(card);r.card=card.word||'Random card';}
 state.level=level;
 // Consume only the purchases needed for this milestone. Any extra purchases carry forward once, never twice.
 const shopCost=({2:1,3:2,5:4})[level]||0;
 if(shopCost)state.levelShopStart=Math.min(state.levelShopPurchases,(Number(state.levelShopStart)||0)+shopCost);
 state.levelRewardsClaimed.push(level);return r;
}
function title(){const e=document.querySelector('.h213-profile-subtitle');if(e)e.textContent=titles[state.level-1].toUpperCase();}
function render(){
 seed();title();const modal=document.getElementById('avatarPickerModal');if(!modal)return;
 let p=modal.querySelector('#iccLevelProgress');
 if(!p){p=document.createElement('section');p.id='iccLevelProgress';p.className='icc-level-progress';modal.querySelector('.avatar-picker-heading')?.insertAdjacentElement('afterend',p);}
 const next=state.level<8?state.level+1:null,rr=next?req(next):[];
 p.innerHTML='<b>Level '+state.level+' · '+titles[state.level-1]+'</b><small>'+(next?'Next: '+titles[next-1]:'Highest level reached')+'</small>'+(next?'<div>'+rr.map(r=>'<p class="'+((r[3]==='jade'&&fallback())||r[2]>=r[1]?'done':'')+'">'+(((r[3]==='jade'&&fallback())||r[2]>=r[1])?'✓':'○')+' '+r[0]+' <b>'+(r[3]==='jade'&&fallback()?'Completed':Math.min(r[1],r[2])+' / '+r[1])+'</b></p>').join('')+'</div>':'<p>All profile frames unlocked.</p>');
 if(next){
  const preview=document.createElement('div');preview.className='icc-level-next-reward';
  const frameText=next===7?'Steampunk and Streetlife':next===8?'Edo Japan and Magic':'A random profile frame';
  const avatarText=avatars.some(x=>!state.levelUnlockedAvatars.includes(x))?'1 avatar':'avatar slot pending';
  preview.innerHTML='<b>Next level rewards</b><span>+'+gold[next]+' Gold · +'+jade[next]+' Jade · 1 random card · '+avatarText+' · '+(next>=7?'2 profile frames':'1 profile frame')+'</span><small>'+frameText+'</small>';
  p.appendChild(preview);
 }
 modal.querySelectorAll('[data-avatar-id]').forEach(b=>{
  const ok=state.levelUnlockedAvatars.includes(b.dataset.avatarId);b.disabled=!ok;b.classList.toggle('icc-locked',!ok);
  const caption=b.querySelector('.avatar-choice-caption');
  if(caption){if(!b.dataset.levelUnlockedCaption)b.dataset.levelUnlockedCaption=caption.textContent;caption.textContent=ok?b.dataset.levelUnlockedCaption:'🔒 Unlock through levels';}
 });
 modal.querySelectorAll('[data-profile-frame]').forEach(b=>{const ok=state.levelUnlockedFrames.includes(b.dataset.profileFrame);b.disabled=!ok;b.classList.toggle('icc-locked',!ok);let l=b.querySelector('.icc-lock');if(!ok&&!l){l=document.createElement('small');l.className='icc-lock';l.textContent='🔒 Locked';b.append(l);}if(ok&&l)l.remove();});
}
function popup(list){
 const el=document.createElement('div');el.className='icc-level-popup';
 el.innerHTML='<section><div style="font-size:42px">🏆</div><h2>'+(list.length>1?'Level up!':'You reached '+list[0].title+'!')+'</h2>'+list.map(r=>'<article><b>Level '+r.level+' · '+r.title+'</b><p>+'+r.gold+' Gold · +'+r.jade+' Jade</p><p>Avatar: '+(r.avatar?avatarNames[r.avatar]:'No new avatar available yet')+'</p><p>Frames: '+(r.frames.map(x=>frameNames[x]).join(', ')||'None')+'</p><p>Random card: '+(r.card||'Awarded')+'</p></article>').join('')+'<button>Continue</button></section>';
 document.body.append(el);el.querySelector('button').onclick=()=>{el.remove();render();};
}
function check(){
 if(busy)return;seed();if(state.level>=8){render();return;}busy=true;const won=[];
 try{while(state.level<8&&can(state.level+1))won.push(award(state.level+1));if(won.length)save();}finally{busy=false;}
 if(won.length){render();popup(won);}else title();
}
const css='.icc-level-progress{margin:0 18px 14px;padding:13px;border:1px solid #d8c49f;border-radius:12px;background:#f8f0df;color:#49351f;text-align:left}.icc-level-progress>b{display:block;font-size:15px}.icc-level-progress>small{display:block;margin:4px 0 8px;color:#806747}.icc-level-progress p{display:flex;justify-content:space-between;gap:8px;margin:5px 0;padding:6px 8px;border-radius:7px;background:#fffaf0;font-size:11px}.icc-level-progress p.done{background:#e8f1e5;color:#315a36}.icc-level-next-reward{display:grid;gap:3px;margin-top:10px;padding:9px;border-radius:8px;background:#efe2c7;color:#654a28;font-size:10px}.icc-level-next-reward small{color:#856a48}.icc-locked{opacity:.42!important;filter:grayscale(1);cursor:not-allowed!important}.icc-lock{display:block;font-size:9px}.icc-level-popup{position:fixed;inset:0;z-index:20000;display:grid;place-items:center;padding:15px;background:#101820cc}.icc-level-popup>section{width:min(500px,100%);max-height:90dvh;overflow:auto;padding:22px;border:2px solid #d3ad65;border-radius:18px;background:#fff6e5;color:#46311c;text-align:center}.icc-level-popup article{margin:8px 0;padding:10px;border-radius:10px;background:#f0e3c9;text-align:left;font-size:12px}.icc-level-popup article p{margin:5px 0}.icc-level-popup button{padding:10px 25px;border:0;border-radius:9px;background:#70491f;color:white;font-weight:bold}@media(max-width:600px){.icc-level-progress{margin:0 9px 10px;padding:10px}}';
function init(){const s=document.createElement('style');s.textContent=css;document.head.append(s);render();check();}
window.IccLevels={check,render,isAvatarUnlocked:id=>{seed();return state.levelUnlockedAvatars.includes(id);},isFrameUnlocked:id=>{seed();return state.levelUnlockedFrames.includes(id);}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();