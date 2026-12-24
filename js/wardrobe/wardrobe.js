(function(){
  'use strict';
  const ROOT='assets/wardrobe/';
  let manifest=null, modal=null, draft=null, category='head', returnFocus=null, homeCounterTray=null, homeLayoutObserver=null;
  const fallback={head:'originalHead',body:'originalBody',background:'bambooBackground',pet:'none'};
  const SHOP_SETS=[
    {id:'pirateAdventure',name:'Pirate Adventure',currency:'coins',price:300,head:'pirateHead',body:'pirateBody',background:'pirateCoveBackground',description:'Captain’s coat, pirate hat and a hidden treasure cove.'},
    {id:'mummy',name:'Mummy',currency:'coins',price:300,head:'mummyAngryHead',body:'mummyBody',background:'desertBackground',description:'Ancient bandages, a fierce expression and a desert oasis.'},
    {id:'sailor',name:'Sailor',currency:'coins',price:300,head:'sailorHead',body:'sailorBody',background:'sailorBackground',description:'A classic naval uniform aboard the ship deck.'},
    {id:'ninja',name:'Ninja',currency:'coins',price:300,head:'ninjaHead',body:'ninjaBody',background:'ninjaHiddenVillageBackground',description:'A stealthy ninja outfit in a hidden mountain village.'},
    {id:'policeOfficer',name:'Police Officer',currency:'coins',price:300,head:'policeHead',body:'policeBody',background:'policeStationBackground',description:'Police uniform and cap on a rainy city night.'},
    {id:'cowboy',name:'Cowboy',currency:'coins',price:300,head:'cowboyHead',body:'cowboyBody',background:'cowboyRanchBackground',description:'A sheriff’s duster and cowboy hat at the sunset ranch.'},
    {id:'royalKnight',name:'Royal Knight',currency:'jade',price:5,head:'knightHead',body:'knightBody',background:'knightCastleBackground',description:'Silver armour and royal-blue details in the castle courtyard.'},
    {id:'wizard',name:'Wizard',currency:'jade',price:5,head:'wizardHead',body:'wizardBody',background:'wizardStudyBackground',description:'Mystic robes and a moonlit mage’s study.'},
    {id:'enchantedFox',name:'Enchanted Fox',currency:'jade',price:5,head:'foxHead',body:'foxBody',background:'foxEnchantedForestBackground',description:'A fox-inspired outfit in an enchanted forest.'},
    {id:'awardsChampion',name:'Awards Champion',currency:'jade',price:5,head:'awardsHead',body:'awardsBody',background:'awardsCeremonyBackground',description:'A celebration-ready suit on the awards stage.'},
    {id:'steampunk',name:'Steampunk',currency:'jade',price:5,head:'steampunkHead',body:'steampunkBody',background:'steampunkCityBackground',description:'Victorian style and brass details in the clockwork city.'},
    {id:'cyberWarrior',name:'Cyber Warrior',currency:'jade',price:5,head:'futuristicHead',body:'futuristicBody',background:'futuristicCityBackground',description:'Powered armour in a neon cyberpunk city.'},
    {id:'princess',name:'Princess',currency:'jade',price:5,head:'princessHead',body:'princessBody',background:'princessCastleGardenBackground',description:'A royal gown and a blossom-filled castle garden.'},
    {id:'catCollector',name:'Cat Collector',currency:'jade',price:5,head:'catCollectorHead',body:'catCollectorBody',background:'catCollectorAlleyBackground',description:'A collector’s outfit in a rainy, paw-print alley.'},
    {id:'bunnyGarden',name:'Bunny Garden',currency:'jade',price:5,head:'bunnyGardenHead',body:'bunnyGardenBody',background:'bunnyGardenBackground',description:'A floral bunny outfit in a sunny cherry-blossom garden.'},
    {id:'basketballStar',name:'Basketball Star',currency:'jade',price:5,head:'basketballHead',body:'basketballBody',background:'basketballCourtBackground',description:'The number 23 uniform on the court at sunset.'}
  ];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function getItem(type,id){return (manifest?.categories?.[type]||[]).find(x=>x.id===id)||null;}
  function asset(id){return manifest?.assets?.[id]||null;}
  function url(id){const a=asset(id);return a?ROOT+a.file:'';}
  function ownedSetIds(){
    if(typeof state==='undefined')return ['classic'];
    if(!Array.isArray(state.wardrobeOwned))state.wardrobeOwned=['classic'];
    if(!state.wardrobeOwned.includes('classic'))state.wardrobeOwned.unshift('classic');
    return state.wardrobeOwned;
  }
  function itemSet(type,id){
    if((type==='head'&&id==='originalHead')||(type==='body'&&id==='originalBody')||
       (type==='background'&&(id==='bambooBackground'||id==='sunsetBackground')))return 'classic';
    const set=SHOP_SETS.find(s=>s[type]===id);
    return set?set.id:null;
  }
  function isItemOwned(type,id){
    if(type==='pet')return id==='none'||(Array.isArray(state?.petOwned)&&state.petOwned.includes(id));
    const owner=itemSet(type,id);
    return !!owner&&ownedSetIds().includes(owner);
  }
  function current(){
    const v=(typeof state!=='undefined'&&state.equippedWardrobe)||{};
    const chosen={};
    Object.keys(fallback).forEach(type=>{
      if(type==='pet'&&v[type]==='none'){chosen[type]='none';return;}
      const item=getItem(type,v[type]);
      chosen[type]=item&&isItemOwned(type,item.id)?item.id:fallback[type];
    });
    return chosen;
  }
  function previewFor(type,id){
    const item=getItem(type,id),image=item&&asset(item.asset);
    return image?ROOT+image.file:'';
  }
  function reconcileOwnership(){
    if(typeof state==='undefined')return;
    const valid=new Set(['classic',...SHOP_SETS.map(s=>s.id)]);
    const previous=JSON.stringify({owned:state.wardrobeOwned,petOwned:state.petOwned,equipped:state.equippedWardrobe});
    state.wardrobeOwned=[...new Set(['classic',...(Array.isArray(state.wardrobeOwned)?state.wardrobeOwned:[]).filter(id=>valid.has(id))])];
    if(!Array.isArray(state.petOwned))state.petOwned=[];
    const validPets=new Set((manifest?.categories?.pet||[]).map(p=>p.id));
    state.petOwned=[...new Set(state.petOwned.filter(id=>validPets.has(id)))];
    state.equippedWardrobe=current();
    const next=JSON.stringify({owned:state.wardrobeOwned,petOwned:state.petOwned,equipped:state.equippedWardrobe});
    if(previous!==next&&typeof window.save==='function')window.save();
  }
  function purchaseSet(id){
    const set=SHOP_SETS.find(s=>s.id===id);
    if(!set||typeof state==='undefined')return false;
    const owned=ownedSetIds();
    if(owned.includes(set.id)){window.showToast?.('This wardrobe set is already unlocked.');return false;}
    const balance=set.currency==='jade'?Math.max(0,Math.floor(Number(state.jade)||0)):Math.max(0,Math.floor(Number(state.points)||0));
    if(balance<set.price){
      window.showToast?.(set.currency==='jade'?'You need 5 Jade to unlock this set.':'You need 300 Coins to unlock this set.');
      return false;
    }
    if(set.currency==='jade'){state.jade=balance-set.price;state.jadeSpent=(Number(state.jadeSpent)||0)+set.price;}
    else state.points=balance-set.price;
    state.levelShopPurchases=(Number(state.levelShopPurchases)||0)+1;
    state.wardrobeOwned.push(set.id);
    if(typeof window.save==='function')window.save();
    window.showToast?.(set.name+' set unlocked!');
    if(modal&&modal.classList.contains('show'))renderItems();
    renderHomePreview();
    return true;
  }

  function purchasePet(id){
    const pet=getItem('pet',id);
    if(!pet||typeof state==='undefined')return false;
    if(!Array.isArray(state.petOwned))state.petOwned=[];
    if(state.petOwned.includes(id)){window.showToast?.('This pet is already unlocked.');return false;}
    const balance=Math.max(0,Math.floor(Number(state.jade)||0));
    if(balance<3){window.showToast?.('You need 3 Jade to unlock this pet.');return false;}
    state.jade=balance-3;
    state.jadeSpent=(Number(state.jadeSpent)||0)+3;
    state.levelShopPurchases=(Number(state.levelShopPurchases)||0)+1;
    state.petOwned.push(id);
    if(typeof window.save==='function')window.save();
    window.showToast?.(pet.name+' unlocked!');
    if(modal&&modal.classList.contains('show')&&category==='pet')renderItems();
    renderHomePreview();
    return true;
  }
  function ensureModal(){
    if(modal)return;
    modal=document.createElement('div');modal.id='iccWardrobeModal';modal.className='icc-wardrobe-modal';modal.setAttribute('aria-hidden','true');
    modal.innerHTML='<div class="icc-wardrobe-scrim" data-close="true"></div><section id="icc-wardrobe" class="icc-wardrobe-panel" role="dialog" aria-modal="true" aria-labelledby="iccWardrobeTitle"><header class="icc-wardrobe-header"><div><p class="icc-wardrobe-kicker">YOUR CHARACTER</p><h2 id="iccWardrobeTitle">Panda Wardrobe</h2></div><button type="button" class="icc-wardrobe-close" data-close="true" aria-label="Close wardrobe">×</button></header><div class="icc-wardrobe-content"><div class="icc-wardrobe-preview"><div class="icc-wardrobe-stage"><img class="icc-wardrobe-bg" alt=""><img class="icc-wardrobe-body" alt=""><img class="icc-wardrobe-head" alt=""><img class="icc-wardrobe-pet" alt=""></div><p class="icc-wardrobe-preview-label">CHARACTER PREVIEW</p></div><div class="icc-wardrobe-picker"><nav class="icc-wardrobe-tabs" aria-label="Wardrobe categories"><button type="button" data-category="head">Heads</button><button type="button" data-category="body">Outfits</button><button type="button" data-category="background">Backgrounds</button><button type="button" data-category="pet">Pets</button></nav><div class="icc-wardrobe-items" role="group" aria-label="Choose an item"></div></div></div><footer class="icc-wardrobe-footer"><span>Only unlocked wardrobe items are shown.</span><div><button type="button" class="icc-wardrobe-cancel" data-close="true">Cancel</button><button type="button" class="icc-wardrobe-apply">Apply changes</button></div></footer></section>';
    document.body.appendChild(modal);
    modal.addEventListener('click',e=>{
      const close=e.target.closest('[data-close]');if(close){closeWardrobe();return;}
      const tab=e.target.closest('[data-category]');if(tab){category=tab.dataset.category;renderItems();return;}
      const item=e.target.closest('[data-item-id]');if(item){const id=item.dataset.itemId;if(!isItemOwned(category,id))return;draft[category]=id;renderItems();renderPreview();}
    });
    modal.querySelector('.icc-wardrobe-apply').addEventListener('click',apply);
    modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeWardrobe();}if(e.key==='Tab')trapFocus(e);});
  }
  function renderPreview(){
    const stage=modal.querySelector('.icc-wardrobe-stage');
    stage.dataset.headId=draft.head;
    const bg=stage.querySelector('.icc-wardrobe-bg'),body=stage.querySelector('.icc-wardrobe-body'),head=stage.querySelector('.icc-wardrobe-head'),pet=stage.querySelector('.icc-wardrobe-pet');
    const b=getItem('background',draft.background),o=getItem('body',draft.body),h=getItem('head',draft.head);
    bg.src=url(asset(b.asset)?.assetKey||b.asset);bg.alt=b.name;
    body.src=url(asset(o.asset)?.assetKey||o.asset);body.alt=o.name;
    head.src=url(asset(h.asset)?.assetKey||h.asset);head.alt=h.name;
    const p=getItem('pet',draft.pet);pet.src=p?url(asset(p.asset)?.assetKey||p.asset):'';pet.alt=p?.name||'';pet.hidden=!p;
  }

  function ensureStylesheet(path){
    if(document.querySelector('link[href="'+path+'"]'))return;
    const link=document.createElement('link');link.rel='stylesheet';link.href=path;document.head.appendChild(link);
  }
  function ensureHomePreview(){
    const banner=document.querySelector('.home-welcome');
    if(!banner)return;
    let stage=document.querySelector('.home-wardrobe-frame');
    let wrapper=banner.closest('.home-welcome-stage');
    if(!wrapper){
      wrapper=document.createElement('div');
      wrapper.className='home-welcome-stage';
      banner.parentNode.insertBefore(wrapper,banner);
      wrapper.appendChild(banner);
    }
    if(!stage){
      const mascot=banner.querySelector('.home-welcome-mascot');
      stage=document.createElement('div');
      stage.className='home-wardrobe-frame';
      stage.setAttribute('role','img');
      stage.setAttribute('aria-label','Your equipped Teacher Alex panda');
      stage.innerHTML='<img class="home-wardrobe-bg" alt=""><img class="home-wardrobe-body" alt=""><img class="home-wardrobe-head" alt=""><img class="home-wardrobe-pet" alt=""><img class="home-wardrobe-frame-overlay" src="assets/ui/wardrobe_portrait_frame.png" alt="">';
      if(mascot)mascot.replaceWith(stage);
    }
    if(stage.parentElement!==wrapper)wrapper.appendChild(stage);
    if(!wrapper.querySelector('.home-wardrobe-launch')){
      const button=document.createElement('button');
      button.type='button';
      button.className='home-wardrobe-launch';
      button.setAttribute('aria-label','Open wardrobe and customize panda');
      button.innerHTML='<img src="assets/ui/home_wardrobe_button.png" alt="Wardrobe">';
      button.addEventListener('click',openWardrobe);
      wrapper.appendChild(button);
    }
    if(!homeCounterTray){
      homeCounterTray=document.createElement('div');
      homeCounterTray.className='mobile-home-counters';
      homeCounterTray.setAttribute('aria-label','Your resources');
    }
    syncHomeCounters(wrapper);
    if(!window.__iccHomeCounterLayoutBound){
      window.__iccHomeCounterLayoutBound=true;
      window.addEventListener('resize',()=>syncHomeCounters(wrapper),{passive:true});
      const controls=document.querySelector('.h213-controls');
      if(controls&&window.MutationObserver){
        homeLayoutObserver=new MutationObserver(()=>syncHomeCounters(wrapper));
        homeLayoutObserver.observe(controls,{childList:true});
      }
    }
  }
  function syncHomeCounters(wrapper){
    const controls=document.querySelector('.h213-controls');
    if(!controls||!homeCounterTray||!wrapper)return;
    const library=document.getElementById('headerCardCount')?.closest('button');
    const coins=document.getElementById('walletPoints')?.closest('button');
    const jade=document.getElementById('jadeBalance')?.closest('button');
    const mobile=window.matchMedia&&window.matchMedia('(max-width:680px)').matches;
    if(mobile){
      if(homeCounterTray.parentElement!==wrapper)wrapper.appendChild(homeCounterTray);
      [library,coins,jade].filter(Boolean).forEach(node=>{if(node.parentElement!==homeCounterTray||node!==homeCounterTray.lastElementChild)homeCounterTray.appendChild(node);});
    }else{
      if(homeCounterTray.parentElement)homeCounterTray.remove();
      let before=controls.querySelector(".h213-settings")||null;
      [jade,coins,library].filter(Boolean).forEach(node=>{
        if(node.parentElement!==controls||node.nextElementSibling!==before)controls.insertBefore(node,before);
        before=node;
      });
    }
  }
  function renderHomePreview(){
    const preview=document.querySelector('.home-wardrobe-frame');
    if(!preview||!manifest)return;
    const equipped=current();
    const entries={
      '.home-wardrobe-bg':getItem('background',equipped.background),
      '.home-wardrobe-body':getItem('body',equipped.body),
      '.home-wardrobe-head':getItem('head',equipped.head),
      '.home-wardrobe-pet':getItem('pet',equipped.pet)
    };
    Object.entries(entries).forEach(([selector,item])=>{
      const image=preview.querySelector(selector);
      if(!image)return;
      image.hidden=!item;
      image.src=item?url(asset(item.asset)?.assetKey||item.asset):'';
      image.alt=item?.name||'';
    });
  }
  function renderItems(){
    const list=modal.querySelector('.icc-wardrobe-items');
    modal.querySelectorAll('[data-category]').forEach(b=>{const active=b.dataset.category===category;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});
    const noPetOption=category==='pet'?'<button type="button" class="icc-wardrobe-item icc-wardrobe-no-pet'+(draft.pet==='none'?' is-selected':'')+'" data-item-id="none" aria-pressed="'+(draft.pet==='none')+'"><span class="icc-wardrobe-no-pet-icon" aria-hidden="true">×</span><span>No Pet</span></button>':'';
    list.innerHTML=noPetOption+(manifest.categories[category]||[]).filter(item=>isItemOwned(category,item.id)).map(item=>{
      const a=asset(item.thumbnail);const src=a?ROOT+a.file:'';
      const selected=draft[category]===item.id;
      return '<button type="button" class="icc-wardrobe-item'+(selected?' is-selected':'')+'" data-item-id="'+esc(item.id)+'" aria-pressed="'+selected+'"><img loading="lazy" src="'+esc(src)+'" alt=""><span>'+esc(item.name)+'</span></button>';
    }).join('');
  }
  function openWardrobe(){
    if(!manifest){window.showToast?.('Wardrobe is still loading. Please try again.');return;}
    ensureModal();returnFocus=document.activeElement;draft=current();category='head';renderItems();renderPreview();
    modal.classList.add('show');modal.setAttribute('aria-hidden','false');document.body.classList.add('icc-wardrobe-open');
    modal.querySelector('.icc-wardrobe-close').focus();
  }
  function closeWardrobe(){
    if(!modal)return;modal.classList.remove('show');modal.setAttribute('aria-hidden','true');document.body.classList.remove('icc-wardrobe-open');
    if(returnFocus?.focus)returnFocus.focus();
  }
  function apply(){
    if(typeof state==='undefined')return;
    if(!['head','body','background','pet'].every(type=>isItemOwned(type,draft[type]))){window.showToast?.('Unlock that wardrobe item before equipping it.');return;}
    state.equippedWardrobe={head:draft.head,body:draft.body,background:draft.background,pet:draft.pet};
    if(typeof window.save==='function')window.save();
    renderHomePreview();
    closeWardrobe();window.showToast?.('Wardrobe saved');
  }
  function trapFocus(e){
    const nodes=[...modal.querySelectorAll('button:not([disabled])')];if(!nodes.length)return;
    const first=nodes[0],last=nodes[nodes.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
  async function init(){
    ensureStylesheet('css/wardrobe.css');
    ensureStylesheet('css/home-wardrobe-frame.css');
    ensureStylesheet('css/wardrobe-shop.css');
    ensureHomePreview();
    try{
      const response=await fetch(ROOT+'wardrobe-manifest.json');
      if(!response.ok)throw new Error('Manifest request failed');
      manifest=await response.json();
      reconcileOwnership();
      renderHomePreview();
      window.dispatchEvent(new CustomEvent('icc-wardrobe-ready'));
    }catch(error){
      console.error('IELTS Card Collector wardrobe:',error);
    }
  }

  window.IccWardrobe={open:openWardrobe,close:closeWardrobe};
  window.IccWardrobeShop={
    getSets:()=>SHOP_SETS.map(set=>({...set,preview:{head:previewFor('head',set.head),body:previewFor('body',set.body),background:previewFor('background',set.background)}})),
    getPets:()=>((manifest?.categories?.pet)||[]).map(pet=>({...pet,preview:previewFor('pet',pet.id)})),
    isOwned:id=>ownedSetIds().includes(id),
    isPetOwned:id=>Array.isArray(state?.petOwned)&&state.petOwned.includes(id),
    purchase:purchaseSet,
    purchasePet:purchasePet
  };
  window.purchaseWardrobeSet=function(id){if(purchaseSet(id))window.renderShop?.();};
  window.purchaseWardrobePet=function(id){if(purchasePet(id))window.renderShop?.();};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();