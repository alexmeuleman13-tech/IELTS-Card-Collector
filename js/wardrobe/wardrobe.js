(function(){
  'use strict';
  const ROOT='assets/wardrobe/';
  let manifest=null, modal=null, draft=null, category='head', returnFocus=null;
  const fallback={head:'cowboyHead',body:'originalBody',background:'cowboyRanchBackground'};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function getItem(type,id){return (manifest?.categories?.[type]||[]).find(x=>x.id===id)||null;}
  function asset(id){return manifest?.assets?.[id]||null;}
  function url(id){const a=asset(id);return a?ROOT+a.file:'';}
  function current(){const v=(typeof state!=='undefined'&&state.equippedWardrobe)||{};return {head:getItem('head',v.head)?.id||fallback.head,body:getItem('body',v.body)?.id||fallback.body,background:getItem('background',v.background)?.id||fallback.background};}
  function ensureModal(){
    if(modal)return;
    modal=document.createElement('div');modal.id='iccWardrobeModal';modal.className='icc-wardrobe-modal';modal.setAttribute('aria-hidden','true');
    modal.innerHTML='<div class="icc-wardrobe-scrim" data-close="true"></div><section id="icc-wardrobe" class="icc-wardrobe-panel" role="dialog" aria-modal="true" aria-labelledby="iccWardrobeTitle"><header class="icc-wardrobe-header"><div><p class="icc-wardrobe-kicker">YOUR CHARACTER</p><h2 id="iccWardrobeTitle">Panda Wardrobe</h2></div><button type="button" class="icc-wardrobe-close" data-close="true" aria-label="Close wardrobe">×</button></header><div class="icc-wardrobe-content"><div class="icc-wardrobe-preview"><div class="icc-wardrobe-stage"><img class="icc-wardrobe-bg" alt=""><img class="icc-wardrobe-body" alt=""><img class="icc-wardrobe-head" alt=""></div><p class="icc-wardrobe-preview-label">CHARACTER PREVIEW</p></div><div class="icc-wardrobe-picker"><nav class="icc-wardrobe-tabs" aria-label="Wardrobe categories"><button type="button" data-category="head">Heads</button><button type="button" data-category="body">Outfits</button><button type="button" data-category="background">Backgrounds</button></nav><div class="icc-wardrobe-items" role="group" aria-label="Choose an item"></div></div></div><footer class="icc-wardrobe-footer"><span>All wardrobe items are available.</span><div><button type="button" class="icc-wardrobe-cancel" data-close="true">Cancel</button><button type="button" class="icc-wardrobe-apply">Apply changes</button></div></footer></section>';
    document.body.appendChild(modal);
    modal.addEventListener('click',e=>{
      const close=e.target.closest('[data-close]');if(close){closeWardrobe();return;}
      const tab=e.target.closest('[data-category]');if(tab){category=tab.dataset.category;renderItems();return;}
      const item=e.target.closest('[data-item-id]');if(item){draft[category]=item.dataset.itemId;renderItems();renderPreview();}
    });
    modal.querySelector('.icc-wardrobe-apply').addEventListener('click',apply);
    modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeWardrobe();}if(e.key==='Tab')trapFocus(e);});
  }
  function renderPreview(){
    const stage=modal.querySelector('.icc-wardrobe-stage');
    stage.dataset.headId=draft.head;
    const bg=stage.querySelector('.icc-wardrobe-bg'),body=stage.querySelector('.icc-wardrobe-body'),head=stage.querySelector('.icc-wardrobe-head');
    const b=getItem('background',draft.background),o=getItem('body',draft.body),h=getItem('head',draft.head);
    bg.src=url(asset(b.asset)?.assetKey||b.asset);bg.alt=b.name;
    body.src=url(asset(o.asset)?.assetKey||o.asset);body.alt=o.name;
    head.src=url(asset(h.asset)?.assetKey||h.asset);head.alt=h.name;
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
      stage.innerHTML='<img class="home-wardrobe-bg" alt=""><img class="home-wardrobe-body" alt=""><img class="home-wardrobe-head" alt=""><img class="home-wardrobe-frame-overlay" src="assets/ui/wardrobe_portrait_frame.png" alt="">';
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
  }
  function renderHomePreview(){
    const preview=document.querySelector('.home-wardrobe-frame');
    if(!preview||!manifest)return;
    const equipped=current();
    const entries={
      '.home-wardrobe-bg':getItem('background',equipped.background),
      '.home-wardrobe-body':getItem('body',equipped.body),
      '.home-wardrobe-head':getItem('head',equipped.head)
    };
    Object.entries(entries).forEach(([selector,item])=>{
      const image=preview.querySelector(selector);
      if(!image||!item)return;
      image.src=url(asset(item.asset)?.assetKey||item.asset);
      image.alt=item.name;
    });
  }
  function renderItems(){
    const list=modal.querySelector('.icc-wardrobe-items');
    modal.querySelectorAll('[data-category]').forEach(b=>{const active=b.dataset.category===category;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});
    list.innerHTML=(manifest.categories[category]||[]).map(item=>{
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
    state.equippedWardrobe={head:draft.head,body:draft.body,background:draft.background};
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
    ensureHomePreview();
    try{
      const response=await fetch(ROOT+'wardrobe-manifest.json');
      if(!response.ok)throw new Error('Manifest request failed');
      manifest=await response.json();
      renderHomePreview();
    }catch(error){
      console.error('IELTS Card Collector wardrobe:',error);
    }
  }

  window.IccWardrobe={open:openWardrobe,close:closeWardrobe};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();