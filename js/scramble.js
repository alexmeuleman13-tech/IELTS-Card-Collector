// Word Scramble mode: question construction and mode-specific hint controls.
// Shared game state, rendering, scoring and answer submission remain in the core round engine.
function makeScrambleQuestion(card){
 const letters=shuffle(card.word.replace(/[^a-z]/gi,'').split('')).join(' · ');
 return {card,kind:'input',prompt:'Unscramble the letters to find the vocabulary word.',body:letters};
}
function renderScrambleHints(){
 if(!round||round.game!=='scramble')return '';
 const used=Array.isArray(round.hintsUsed)?round.hintsUsed:[];
 const c=round.questions[round.index].card;
 const parts=[];
 if(used.includes('first'))parts.push(`<div class="hint-box">💡 <b>Hint 1 · First letter:</b> The word starts with <b>${escapeHtml(String(c.word).trim().charAt(0).toUpperCase())}</b>.</div>`);
 if(used.includes('topic'))parts.push(`<div class="hint-box">🧭 <b>Hint 2 · Topic:</b> This word belongs to <b>${escapeHtml(c.category)}</b>.</div>`);
 if(parts.length)parts.push('<small class="muted">Using hints reduces the gold available for this answer by 50% (the reduction is not stacked).</small>');
 return parts.join('');
}
function revealScrambleHint(kind){
 if(!round||round.game!=='scramble'||round.answer!==null)return;
 if(!Array.isArray(round.hintsUsed))round.hintsUsed=[];
 if(!['first','topic'].includes(kind))return;
 if(round.hintsUsed.includes(kind)){showToast('You have already used this hint.');return;}
 round.hintsUsed.push(kind);round.hinted=true;round.usedHint=true;
 state.activeRound=round;save();
 const area=document.getElementById('hintArea');if(area)area.innerHTML=renderScrambleHints();
 const button=document.getElementById(kind==='first'?'scrambleHintFirst':'scrambleHintTopic');if(button)button.disabled=true;
}
function scrambleHintControlsHtml(answered){
 const used=Array.isArray(round.hintsUsed)?round.hintsUsed:[];
 return `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn soft small" id="scrambleHintFirst" onclick="revealScrambleHint('first')" ${answered||used.includes('first')?'disabled':''}>💡 Hint 1 · First letter</button><button class="btn soft small" id="scrambleHintTopic" onclick="revealScrambleHint('topic')" ${answered||used.includes('topic')?'disabled':''}>🧭 Hint 2 · Topic</button></div>`;
}
