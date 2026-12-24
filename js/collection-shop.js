function cardArtMarkup(c){return c.image?`<img class="card-illustration" src="${c.image}" alt="Illustration for ${escapeHtml(c.word)}" loading="lazy">`:escapeHtml(c.art||'');}
function cardTile(c){const m=catMeta(c.category),count=cardCount(c.id),copies=count>1?`<span class="card-copy-count" aria-label="${count} copies">×${count}</span>`:'';return `<div class="vocab-card ${count>1?'has-copies':''}" onclick="openCard('${c.id}')" role="button" tabindex="0" aria-label="Open ${escapeHtml(c.word)} flashcard${count>1?`, ${count} copies owned`:''}"><div class="card-art" style="--cardbg:${m.bg}">${cardArtMarkup(c)}</div><div class="card-body"><span class="rarity">${c.rarity}</span><strong>${escapeHtml(c.word)}</strong><small>${escapeHtml(c.category)}</small></div>${copies}</div>`;}
function renderCollection(){document.getElementById('categoryFilter').innerHTML='<option value="All">All categories</option>'+categories.map(c=>`<option>${c.name}</option>`).join('');document.getElementById('cardSearch').oninput=renderCollectionGrid;document.getElementById('categoryFilter').onchange=renderCollectionGrid;document.getElementById('rarityFilter').onchange=renderCollectionGrid;renderCollectionGrid();}
function renderCollectionGrid(){const search=norm(document.getElementById('cardSearch').value),cat=document.getElementById('categoryFilter').value,rar=document.getElementById('rarityFilter').value;let list=state.owned.map(cardById).filter(Boolean).filter(c=>(!search||norm(c.word).includes(search)||norm(c.definition).includes(search))&&(cat==='All'||c.category===cat)&&(rar==='All'||c.rarity===rar));document.getElementById('collectionCount').textContent=`${state.owned.length} cards collected`;document.getElementById('collectionGrid').innerHTML=list.length?list.map(cardTile).join(''):'<div class="empty" style="grid-column:1/-1">No collected flashcards match your filters yet. Play a game or visit the shop to collect more.</div>';}
function openCard(id){const c=cardById(id);if(!c)return;if(!state.owned.includes(id)){showToast('You can view this flashcard after you collect it.');return;}cardPreviewOnly=false;modalFlipped=false;renderCardModal(c);document.getElementById('detailModal').classList.add('show');}
function renderUniversalFlipCard(c){
 const mastered=state.mastered.includes(c.id);
 const ownedCopies=cardCount(c.id);
 const exchangeControl=duplicateExchangeControl(c);
 const ownership=cardPreviewOnly?'Preview card':`${ownedCopies} ${ownedCopies===1?'copy':'copies'} in your collection`;
 const collocations=(c.collocations||[]).map(x=>`<span class="accessibility-collocation">${escapeHtml(x)}</span>`).join('');
 const masteryControl=cardPreviewOnly
  ? `<p class="accessibility-note">This flashcard is part of your collection.</p>`
  : `<button type="button" class="accessibility-learn-btn ${mastered?'learned':''}" onclick="event.stopPropagation();toggleMastered('${c.id}')">${mastered?'✓ Learned':'＋ Mark as learned'}</button>`;
 const m=catMeta(c.category);
 document.getElementById('modalContent').innerHTML=`
  <div class="accessibility-modal-shell">
   <button type="button" class="accessibility-close" onclick="closeCard()" aria-label="Close flashcard">×</button>
   <div class="accessibility-flip-card" aria-label="${escapeHtml(c.word)} vocabulary flashcard">
    <div class="accessibility-flip-inner ${modalFlipped?'is-flipped':''}" id="cardFlipInner">
     <button type="button" class="accessibility-face accessibility-front" onclick="flipDetailCard()" aria-label="Flip card to reveal the definition">
      <span class="accessibility-front-art" style="--cardbg:${m.bg}">${cardArtMarkup(c)}</span>
      <span class="accessibility-front-shade"></span>
      <span class="accessibility-front-meta"><span>${escapeHtml(c.rarity)} · ${escapeHtml(c.category)}</span><span>${escapeHtml(ownership)}</span></span>
      <span class="accessibility-front-title">${escapeHtml(c.word)}</span>
      <span class="accessibility-front-hint">Tap card to reveal the back <span aria-hidden="true">↻</span></span>
     </button>
     <div class="accessibility-face accessibility-back" role="button" tabindex="0" onclick="flipDetailCard()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();flipDetailCard();}">
      <div class="accessibility-back-scroll">
       <div class="accessibility-back-top"><span class="accessibility-rarity">${escapeHtml(c.rarity)}</span><span class="accessibility-copy-count">${escapeHtml(ownership)}</span></div>
       <p class="accessibility-category">${escapeHtml(c.category)}</p>
       <h2>${escapeHtml(c.word)}</h2>
       <p class="accessibility-pos">${escapeHtml(c.pos||'Vocabulary')} · ${escapeHtml(c.difficulty||'')}</p>
       <section class="accessibility-info"><span>DEFINITION</span><p>${escapeHtml(c.definition||'No definition is available yet.')}</p></section>
       <section class="accessibility-info"><span>EXAMPLE</span><p><i>“${escapeHtml(c.example||'No example is available yet.')}”</i></p></section>
       ${collocations?`<section class="accessibility-info"><span>USEFUL COLLOCATIONS</span><div class="accessibility-collocations">${collocations}</div></section>`:''}
       <div class="accessibility-back-actions" onclick="event.stopPropagation()">
        ${exchangeControl}
        ${masteryControl}
       </div>
       <div class="accessibility-back-hint">Tap to return to the illustration ↻</div>
      </div>
     </div>
    </div>
   </div>
  </div>`;
}
function flipDetailCard(){
 modalFlipped=!modalFlipped;
 const inner=document.getElementById('cardFlipInner');
 if(inner)inner.classList.toggle('is-flipped',modalFlipped);
}
function flipAccessibilityCard(){flipDetailCard();}
function renderCardModal(c){
 const modal=document.getElementById('detailModal');
 modal.classList.add('flip-card-modal');
 renderUniversalFlipCard(c);
}
function closeCard(){document.getElementById('detailModal').classList.remove('show','flip-card-modal');cardPreviewOnly=false;modalFlipped=false;}
function toggleMastered(id){if(!state.mastered.includes(id)){state.mastered.push(id);save();checkAchievements();showToast('Word marked as learned! 💚');}else{state.mastered=state.mastered.filter(x=>x!==id);save();}renderCardModal(cardById(id));}
function renderShop(){
 state.points=clampGold(state.points);
 const balance=document.getElementById('shopPoints');
 if(balance){
  const pill=balance.closest('.pill');
  if(pill)pill.innerHTML=`<img src="assets/currency/coin_icon.png?v=5" alt="" style="width:47px;height:47px;object-fit:contain"><b id="shopPoints">${formatGold(state.points)}</b>`;
 }
 const shop=document.getElementById('page-shop');
 if(shop){
  const eyebrow=shop.querySelector('.section-head .eyebrow');if(eyebrow)eyebrow.textContent='Your rewards';
  const intro=shop.querySelector('.section-head p');if(intro)intro.textContent='Use rewards from vocabulary games to expand your collection.';
  shop.querySelectorAll('.shop-price').forEach(price=>{const amount=(price.textContent.match(/[0-9,]+/)||[''])[0];price.innerHTML=`<img src="assets/currency/coin_icon.png?v=5" alt="" style="width:47px;height:47px;object-fit:contain"> ${amount}`;price.style.display='flex';price.style.alignItems='center';price.style.gap='7px';});
 }
  renderWardrobeShop();
}
function ensureWardrobeShopHost(){
 const shop=document.getElementById('page-shop');if(!shop)return null;
 let host=document.getElementById('wardrobeShopSections');
 if(!host){
  host=document.createElement('div');host.id='wardrobeShopSections';
  const grid=shop.querySelector('.shop-grid');
  if(grid)grid.insertAdjacentElement('afterend',host);else shop.appendChild(host);
 }
 return host;
}
function renderWardrobeShop(){
 const host=ensureWardrobeShopHost();if(!host)return;
 const api=window.IccWardrobeShop;
 if(!api){host.innerHTML='<div class="wardrobe-shop-loading">Loading wardrobe sets…</div>';return;}
 const sets=api.getSets();
 const groups=[
  {key:'coins',title:'Coin wardrobe sets',description:'Unlock a complete theme.',icon:'assets/currency/coin_icon.png'},
  {key:'jade',title:'Jade wardrobe sets',description:'Unlock a premium theme.',icon:'assets/currency/jade_icon.png'}
 ];
 host.innerHTML=groups.map(group=>{
  const items=sets.filter(set=>set.currency===group.key);
  return `<section class="wardrobe-shop-section wardrobe-shop-${group.key}">
   <div class="wardrobe-shop-heading"><div><span class="wardrobe-shop-kicker">PANDA WARDROBE</span><h3>${group.title}</h3><p>${group.description}</p></div><img src="${group.icon}" alt="" class="wardrobe-shop-heading-icon"></div>
   <div class="wardrobe-shop-grid">${items.map(set=>{
    const owned=api.isOwned(set.id);
    return `<article class="wardrobe-shop-card ${owned?'is-owned':''}">
     <div class="wardrobe-shop-composite" data-head-id="${set.head}" role="img" aria-label="${set.name} character and background preview">
      <img class="wardrobe-shop-composite-bg" loading="lazy" src="${set.preview.background}" alt="">
      <img class="wardrobe-shop-composite-body" loading="lazy" src="${set.preview.body}" alt="">
      <img class="wardrobe-shop-composite-head" loading="lazy" src="${set.preview.head}" alt="">
     </div>
     <h4>${set.name}</h4><p>${set.description}</p>
     <div class="wardrobe-shop-price"><img src="${group.icon}" alt=""> <strong>${set.price}</strong>${group.key==='jade'?'<span>Jade</span>':''}</div>
     <button type="button" class="wardrobe-shop-buy" ${owned?'disabled':''} onclick="purchaseWardrobeSet('${set.id}')">${owned?'Unlocked':(group.key==='jade'?'Unlock for 5 Jade':'Unlock for 300')}</button>
    </article>`;
   }).join('')}</div>
  </section>`;
 }).join('');
 const pets=api.getPets?.()||[];
 host.insertAdjacentHTML('beforeend',`<section class="wardrobe-shop-section wardrobe-shop-jade wardrobe-pet-shop">
  <div class="wardrobe-shop-heading"><div><span class="wardrobe-shop-kicker">PANDA COMPANIONS</span><h3>Pet Companions</h3><p>Adopt a companion for your wardrobe. Every pet costs 3 Jade.</p></div><img src="assets/currency/jade_icon.png" alt="" class="wardrobe-shop-heading-icon"></div>
  <div class="wardrobe-shop-grid">${pets.map(pet=>{
   const owned=api.isPetOwned?.(pet.id)||false;
   return `<article class="wardrobe-shop-card wardrobe-pet-card ${owned?'is-owned':''}">
    <div class="wardrobe-pet-preview"><img loading="lazy" src="${pet.preview}" alt="${pet.name}"></div>
    <h4>${pet.name}</h4><p>${pet.description||'A friendly wardrobe companion.'}</p>
    <div class="wardrobe-shop-price"><img src="assets/currency/jade_icon.png" alt=""> <strong>3</strong><span>Jade</span></div>
    <button type="button" class="wardrobe-shop-buy" ${owned?'disabled':''} onclick="purchaseWardrobePet('${pet.id}')">${owned?'Unlocked':'Unlock for 3 Jade'}</button>
   </article>`;
  }).join('')}</div>
 </section>`);
}
window.renderWardrobeShop=renderWardrobeShop;
window.addEventListener('icc-wardrobe-ready',renderWardrobeShop);
function buyCards(n,cost){
 state.points=clampGold(state.points);
 if(state.points<cost){showToast('Your balance is too low. Play a few more rounds!');return;}
 const pullCount=Math.max(1,Math.min(5,Math.floor(Number(n)||1)));
 const won=Array.from({length:pullCount},()=>drawRandomCard());
 if(!won.length){showToast('No cards are available right now.');return;}
 state.points=clampGold(state.points-cost);state.levelShopPurchases=(Number(state.levelShopPurchases)||0)+1;won.forEach(grantCard);
 ensureQuestData();if(pullCount===5)state.questStats.packPurchases++;if(pullCount===1)state.questStats.singleCardPurchases++;
 save();checkAchievements();renderShop();showToast(`You pulled ${won.length} card${won.length===1?'':'s'}!`);
 const html=`<div class="modal-content"><div style="text-align:right"><button class="btn soft small" onclick="closeCard()">✕ Close</button></div><div style="text-align:center;font-size:44px">🎉</div><h2 style="text-align:center">Your card pull!</h2><p style="text-align:center">${won.length} random card${won.length===1?'':'s'} pulled. Duplicate cards are added to your copy count.</p><div class="card-grid" style="grid-template-columns:repeat(${won.length===1?1:Math.min(won.length,3)},1fr)">${won.map(c=>cardTile(c)).join('')}</div><button class="btn primary" style="width:100%;margin-top:17px" onclick="closeCard();showPage('collection')">View my collection</button></div>`;
 document.getElementById('detailModal').classList.remove('flip-card-modal');document.getElementById('modalContent').innerHTML=html;document.getElementById('detailModal').classList.add('show');
}
function checkAchievements(){let newOnes=[];achievements.forEach(a=>{if(!state.achievements.includes(a.id)&&a.test(state)){state.achievements.push(a.id);newOnes.push(a);}});save();if(newOnes.length)newOnes.forEach(a=>showToast(`Achievement unlocked: ${a.name} ${a.icon}`));checkQuests();}
function renderAchievements(){const unlocked=state.achievements.length;document.getElementById('achievementCount').textContent=unlocked+' / '+achievements.length+' unlocked';document.getElementById('achievementGrid').innerHTML=achievements.map(a=>{const yes=state.achievements.includes(a.id);return `<div class="achievement ${yes?'':'locked'}"><div class="a-emoji">${yes?a.icon:'🔒'}</div><div><strong>${a.name}</strong><small>${a.desc}</small></div></div>`}).join('');}
function renderProgress(){const accuracy=state.total?Math.round(state.correct/state.total*100):0;renderStats(document.getElementById('progressStats'),[{icon:'🎴',value:state.owned.length,label:'Cards collected'},{icon:'🎮',value:state.rounds,label:'Rounds completed'},{icon:'🎯',value:accuracy+'%',label:'Answer accuracy'},{icon:'💚',value:state.mastered.length,label:'Words marked learned'}]);document.getElementById('topicBars').innerHTML=categories.map(c=>{const n=state.owned.filter(id=>cardById(id)?.category===c.name).length;return `<div class="bar-row"><span>${c.icon} ${c.name}</span><div class="track"><div class="fill" style="width:${n/10*100}%"></div></div><b>${n}</b></div>`}).join('');const recent=state.history.slice(0,5);document.getElementById('learningSummary').innerHTML=`<div class="two-col" style="gap:8px;margin-bottom:15px"><div class="stat"><strong>${state.total}</strong><span>Questions answered</span></div><div class="stat"><strong>${state.correct}</strong><span>Correct answers</span></div></div><h4 style="margin:0 0 8px">Recent rounds</h4>${recent.length?recent.map(r=>`<div style="display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--line);padding:9px 0;font-size:12px"><span>${games.find(g=>g.id===r.game)?.name||r.game}<small class="muted"> · ${r.topic}</small></span><b>${r.correct}/${r.totalQuestions||10} · ${coinAmount(r.points)}</b></div>`).join(''):'<p class="muted" style="font-size:13px">Complete your first round to see your activity here.</p>'}`;}
function renderSettings(){const el=document.getElementById('settingsSaveStatus');if(el){let available=false;try{available=localStorage.getItem(STORAGE)!==null;}catch(e){}el.textContent=available?'✓ Automatic saving is enabled':'No saved progress yet — saving starts automatically';} }
function clearSaveData(){if(!confirm('Clear ALL IELTS Card Collector data saved in this browser? This will permanently delete currency balances, collected cards, achievements, lesson progress, statistics and any unfinished round. This cannot be undone.'))return;try{localStorage.removeItem(STORAGE);}catch(e){showToast('The browser did not allow saved data to be cleared.');return;}state=emptyState();round=null;lessonSession=null;builtWords=[];if(typeof applySelectedAvatar==='function')applySelectedAvatar('teacher');updateHeader();setSaveStatus('✓ Data cleared');renderHome();renderGameCatalog();renderProgress();renderSettings();showPage('settings');showToast('Saved game data cleared. You are starting fresh.');}
// Initial setup
updateHeader();syncJadeRewardsFromExistingProgress();try{setSaveStatus(localStorage.getItem(STORAGE)?'✓ Saved':'✓ Auto-save on');}catch(e){setSaveStatus('⚠ Not saved',true);}renderHome();renderGameCatalog();if(state.activeRound){showToast('You have an unfinished round. Open Games to resume it.');}
