// Word Search mode: board generation, pointer selection, validation and rendering.
function wordSearchLetters(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z]/g,'');}
function createWordSearchPuzzle(cardList){
 const entries=cardList.map(card=>({cardId:card.id,word:card.word,letters:wordSearchLetters(card.word)}));
 if(entries.length<3||entries.some(x=>x.letters.length<3||x.letters.length>18))return null;
 const size=Math.max(16,Math.max(...entries.map(x=>x.letters.length))+1,Math.ceil(Math.sqrt(entries.length)*5));
 const dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
 for(let boardAttempt=0;boardAttempt<18;boardAttempt++){
  const grid=Array.from({length:size},()=>Array(size).fill(''));
  const placements=[];let failed=false;
  const ordered=[...entries].sort((a,b)=>b.letters.length-a.letters.length);
  for(const entry of ordered){
   let placed=false;
   for(let attempt=0;attempt<1600&&!placed;attempt++){
    const [dr,dc]=dirs[Math.floor(Math.random()*dirs.length)];
    const r=Math.floor(Math.random()*size),c=Math.floor(Math.random()*size);
    const er=r+dr*(entry.letters.length-1),ec=c+dc*(entry.letters.length-1);
    if(er<0||er>=size||ec<0||ec>=size)continue;
    const coords=Array.from({length:entry.letters.length},(_,i)=>[r+dr*i,c+dc*i]);
    if(coords.some(([rr,cc],i)=>grid[rr][cc]!==''&&grid[rr][cc]!==entry.letters[i]))continue;
    coords.forEach(([rr,cc],i)=>grid[rr][cc]=entry.letters[i]);
    placements.push({...entry,coords,dr,dc});placed=true;
   }
   if(!placed){failed=true;break;}
  }
  if(!failed){
   const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
   for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(!grid[r][c])grid[r][c]=alphabet[Math.floor(Math.random()*alphabet.length)];
   return {size,grid,placements,found:[],foundPaths:[],misses:0,message:'Drag across a word in a straight line. Words may go forwards, backwards, vertically or diagonally.'};
  }
 }
 return null;
}
function wordSearchLine(start,end){
 if(!start||!end)return null;
 const dr=end.r-start.r,dc=end.c-start.c;
 if(dr===0&&dc===0)return [[start.r,start.c]];
 if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return null;
 const steps=Math.max(Math.abs(dr),Math.abs(dc)),sr=Math.sign(dr),sc=Math.sign(dc);
 return Array.from({length:steps+1},(_,i)=>[start.r+sr*i,start.c+sc*i]);
}
function wordSearchCellFromPoint(x,y){const el=document.elementFromPoint(x,y);return el?.closest?.('.word-search-cell')||null;}
function wordSearchPaintPreview(){
 const gridEl=document.getElementById('wordSearchGrid');if(!gridEl||!wordSearchDrag)return;
 gridEl.querySelectorAll('.word-search-cell.preview').forEach(el=>el.classList.remove('preview'));
 const line=wordSearchLine(wordSearchDrag.start,wordSearchDrag.end);
 if(line)line.forEach(([r,c])=>gridEl.querySelector(`.word-search-cell[data-r="${r}"][data-c="${c}"]`)?.classList.add('preview'));
}
let wordSearchDrag=null;
function wordSearchPointerDown(event){
 if(!round||round.game!=='wordsearch'||event.button>0)return;
 const cell=event.target.closest?.('.word-search-cell');if(!cell)return;
 event.preventDefault();const grid=document.getElementById('wordSearchGrid');
 const point={r:Number(cell.dataset.r),c:Number(cell.dataset.c)};
 wordSearchDrag={pointerId:event.pointerId,start:point,end:point};grid?.classList.add('dragging');
 try{grid?.setPointerCapture(event.pointerId);}catch(e){}
 wordSearchPaintPreview();
}
function wordSearchPointerMove(event){
 if(!wordSearchDrag||event.pointerId!==wordSearchDrag.pointerId)return;
 event.preventDefault();const cell=wordSearchCellFromPoint(event.clientX,event.clientY);
 const grid=document.getElementById('wordSearchGrid');
 if(!cell||!grid?.contains(cell))return;
 const end={r:Number(cell.dataset.r),c:Number(cell.dataset.c)};
 if(wordSearchLine(wordSearchDrag.start,end)){wordSearchDrag.end=end;wordSearchPaintPreview();}
}
function wordSearchPointerUp(event){
 if(!wordSearchDrag||event.pointerId!==wordSearchDrag.pointerId)return;
 const cell=wordSearchCellFromPoint(event.clientX,event.clientY);
 const grid=document.getElementById('wordSearchGrid');
 if(cell&&grid?.contains(cell)){
  const end={r:Number(cell.dataset.r),c:Number(cell.dataset.c)};
  if(wordSearchLine(wordSearchDrag.start,end))wordSearchDrag.end=end;
 }
 const drag=wordSearchDrag;wordSearchDrag=null;grid?.classList.remove('dragging');
 try{grid?.releasePointerCapture(event.pointerId);}catch(e){}
 grid?.querySelectorAll('.word-search-cell.preview').forEach(el=>el.classList.remove('preview'));
 const line=wordSearchLine(drag.start,drag.end);
 if(line&&line.length>1)wordSearchSubmitLine(line);
}
function wordSearchPointerCancel(event){if(!wordSearchDrag)return;const grid=document.getElementById('wordSearchGrid');wordSearchDrag=null;grid?.classList.remove('dragging');grid?.querySelectorAll('.word-search-cell.preview').forEach(el=>el.classList.remove('preview'));}
function wordSearchSamePath(a,b){return a.length===b.length&&a.every((p,i)=>p[0]===b[i][0]&&p[1]===b[i][1]);}
function wordSearchSubmitLine(line){
 if(!round||round.game!=='wordsearch')return;
 const ws=round.wordSearch,found=new Set(ws.found||[]);
 const placement=ws.placements.find(p=>!found.has(p.cardId)&&(wordSearchSamePath(line,p.coords)||wordSearchSamePath(line,[...p.coords].reverse())));
 const status=document.getElementById('wordSearchMessage');
 if(!placement){ws.misses=(ws.misses||0)+1;ws.message='That line does not contain one of the remaining words. Keep looking.';state.activeRound=round;save();if(status)status.textContent=ws.message;return;}
 const card=cardById(placement.cardId);if(!card)return;
 ws.found.push(placement.cardId);ws.foundPaths.push({cardId:placement.cardId,coords:placement.coords});
 ws.message=`Found: ${card.word}`;
 const earned=pointsForQuestion('wordsearch',round.difficulty);
 round.correct++;round.points+=earned;round.index=ws.found.length;
 round.results.push({cardId:card.id,questionCardId:card.id,ok:true,answer:card.word,correctAnswer:card.word,earned});
 state.activeRound=round;save();
 if(ws.found.length===round.questions.length){finishRound();return;}
 renderWordSearchBoard();
}
function renderWordSearchBoard(){
 if(!round||round.game!=='wordsearch')return;
 if(!round.wordSearch){round.wordSearch=createWordSearchPuzzle(round.questions.map(q=>q.card));if(!round.wordSearch){showToast('This saved word-search board could not be rebuilt. Start a new round.');return;}state.activeRound=round;save();}
 const ws=round.wordSearch,total=round.questions.length,found=new Set(ws.found||[]),foundCells=new Set((ws.foundPaths||[]).flatMap(p=>(p.coords||[]).map(([r,c])=>`${r},${c}`)));
 const area=document.getElementById('roundArea'),g=games.find(x=>x.id==='wordsearch');
 const cells=ws.grid.map((row,r)=>row.map((letter,c)=>{const key=`${r},${c}`;return `<button type="button" class="word-search-cell ${foundCells.has(key)?'found':''}" data-r="${r}" data-c="${c}" aria-label="Row ${r+1}, column ${c+1}, ${letter}" tabindex="-1">${letter}</button>`;}).join('')).join('');
 const words=round.questions.map(q=>{const card=q.card,isFound=found.has(card.id);return `<li class="word-search-word ${isFound?'found':''}"><span>${isFound?'✓':'○'}</span><b>${escapeHtml(card.word)}</b></li>`;}).join('');
 area.innerHTML=`<div class="round-top"><button class="btn soft small" onclick="leaveRound()">← Exit round</button><span class="pill round-game-pill"><img class="round-game-art" src="${GAME_ICON_ASSETS.wordsearch}" alt="" aria-hidden="true">${g.name}</span><span class="pill">${found.size} / ${total} found</span></div><div class="progress-track"><div class="progress-fill" style="width:${found.size/total*100}%"></div></div><div class="question-card word-search-card"><div class="eyebrow">${total} hidden words · ${round.difficulty} · ${round.topic}</div><h2 class="question-title">Find the vocabulary words.</h2><p class="muted word-search-instructions">Drag across letters in a straight line to select a word. Words can run in all eight directions, including backwards.</p><div class="word-search-layout"><div class="word-search-board-wrap"><div class="word-search-grid" id="wordSearchGrid" role="grid" aria-label="Word search letter grid" style="--ws-size:${ws.size}" onpointerdown="wordSearchPointerDown(event)" onpointermove="wordSearchPointerMove(event)" onpointerup="wordSearchPointerUp(event)" onpointercancel="wordSearchPointerCancel(event)">${cells}</div></div><aside class="word-search-words"><div class="word-search-words-head"><b>Words to find</b><span>${found.size}/${total}</span></div><ul>${words}</ul></aside></div><div class="word-search-status" id="wordSearchMessage" role="status" aria-live="polite">${escapeHtml(ws.message||'Drag across the first letter to the last letter of a word.')}</div><div class="word-search-footer"><span>${ws.misses||0} incorrect selections</span><span>Up to ${coinAmount(pointsForQuestion('wordsearch',round.difficulty))} per word</span></div></div>`;
}
