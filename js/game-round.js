function renderQuestion(restore=false){
 if(round&&round.game==='wordsearch'){renderWordSearchBoard();return;}
 if(round&&round.game==='matching'){renderMatchingBoard();return;}
 const total=round.questions.length||10,q=round.questions[round.index],g=games.find(x=>x.id===round.game),area=document.getElementById('roundArea');
 if(!Array.isArray(round.hintsUsed))round.hintsUsed=(restore&&round.game==='scramble'&&round.hinted&&round.hintText)?['first']:[];
 if(!restore){round.hinted=false;round.hintText='';round.hintsUsed=[];round.answer=null;}
 const savedAnswer=restore?round.answer:null,answered=savedAnswer!==null&&savedAnswer!==undefined;
 let body='';builtWords=[];
 if(q.kind==='choice'){
  const correct=q.answer??q.card.word;
  body=`<div class="answer-options">${q.options.map(o=>{const isCorrect=answered&&norm(o)===norm(correct),isSelected=answered&&norm(o)===norm(savedAnswer);return `<button class="option ${isCorrect?'correct':(isSelected?'wrong':'')}" data-answer="${escapeHtml(o)}" onclick="submitChoice(this,this.dataset.answer)" ${answered?'disabled':''}>${escapeHtml(o)}</button>`}).join('')}</div>`;
 }else if(q.kind==='input'){
  body=`<div class="question-prompt">${escapeHtml(q.body).replace(/________/g,'<strong style="letter-spacing:3px;color:#9b83b8">□□□□</strong>')}</div><div class="answer-row"><input class="answer-input" id="answerInput" autocomplete="off" placeholder="Type your answer..." value="${answered?escapeHtml(savedAnswer):''}" ${answered?'disabled':''} onkeydown="if(event.key==='Enter')submitInput()"/><button class="btn primary" onclick="submitInput()" ${answered?'disabled':''}>Submit</button></div>`;
 }else if(q.kind==='ordering'){
  body=renderOrderingQuestion(q,answered,savedAnswer);
 }else if(q.kind==='correction'){
  body=`<div class="question-prompt correction-prompt"><b>Sentence to correct:</b><p>${escapeHtml(q.wrongSentence)}</p></div><p class="muted" style="font-size:12px">There is one incorrect vocabulary choice. Rewrite the complete sentence with the correct word.</p><textarea class="answer-input" id="correctionInput" rows="3" placeholder="Write the corrected sentence..." ${answered?'disabled':''}>${answered?escapeHtml(savedAnswer):''}</textarea><div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn primary" onclick="submitCorrection()" ${answered?'disabled':''}>Check correction</button></div>`;
 }
 area.innerHTML=`<div class="round-top"><button class="btn soft small" onclick="leaveRound()">← Exit round</button><span class="pill round-game-pill"><img class="round-game-art" src="${GAME_ICON_ASSETS[g.id]||''}" alt="" aria-hidden="true">${g.name}</span><span class="pill">${round.index+1} / ${total}</span></div><div class="progress-track"><div class="progress-fill" style="width:${round.index/total*100}%"></div></div><div class="question-card"><div class="eyebrow">Question ${round.index+1} · ${round.difficulty} · ${round.topic}</div><h2 class="question-title">${escapeHtml(q.prompt)}</h2>${q.kind==='choice'&&q.body?`<div class="question-prompt">${escapeHtml(q.body)}</div>`:''}${body}<div id="hintArea"></div><div id="feedbackArea"></div><div id="nextArea"></div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:18px">${hintControlsHtml(answered)}<span class="muted" style="font-size:11px">Up to ${coinAmount(pointsForQuestion(round.game,round.difficulty))}</span></div></div>`;
 if(round.game==='scramble'&&(round.hintsUsed||[]).length){document.getElementById('hintArea').innerHTML=renderScrambleHints();}else if(round.hinted&&round.hintText){document.getElementById('hintArea').innerHTML=`<div class="hint-box">💡 <b>Hint:</b> ${escapeHtml(round.hintText)}<br><small>The reward for this question is now reduced by 50%.</small></div>`;}
 if(answered){const result=round.results[round.results.length-1];if(result)renderQuestionFeedback(result,q);}
}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function norm(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑‒–—-]/g,' ').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ')}
function submitChoice(btn,value){if(round.answer!==null)return;const q=round.questions[round.index];const selected=value??btn?.dataset.answer??btn?.textContent??'';round.answer=selected;const correct=q.answer??q.card.word;const ok=norm(selected)===norm(correct);document.querySelectorAll('.option').forEach(b=>{const v=b.dataset.answer??b.textContent;if(norm(v)===norm(correct))b.classList.add('correct');else if(b===btn&&!ok)b.classList.add('wrong');b.disabled=true;});finishQuestion(ok,selected);}
function submitInput(){if(round.answer!==null)return;const input=document.getElementById('answerInput');if(!input)return;const value=input.value.trim();if(!value){showToast('Type an answer first.');return;}round.answer=value;const q=round.questions[round.index];const ok=norm(value)===norm(q.card.word);input.disabled=true;finishQuestion(ok,value);}
function submitCorrection(){if(round.answer!==null)return;const input=document.getElementById('correctionInput');if(!input)return;const value=input.value.trim();if(!value){showToast('Rewrite the sentence first.');return;}const q=round.questions[round.index];const ok=norm(value)===norm(q.correctSentence);round.answer=value;input.disabled=true;finishQuestion(ok,value,ok?'You corrected the vocabulary choice.':'Check the sentence structure and vocabulary choice.');}
function correctAnswerText(q,mode){
 if(mode==='ordering')return q.correctSentence||q.card.example;
 if(mode==='correct')return q.correctSentence||q.card.example;
 if(mode==='gap')return q.card.example;
 if(mode==='matching')return `${q.card.word} — ${q.card.definition}`;
 return q.answer??q.card.word;
}
function renderQuestionFeedback(result,q){
 const ok=!!result.ok,answer=result.answer,earned=result.earned||0,extra=result.extra||'';
 const explainCard=cardById(result.cardId)||q.explainCard||q.card;
 let answerLine='';
 if(round.game==='matching') answerLine=`Correct match: ${q.card.word} — ${q.card.definition}`;
 else if(round.game==='gap') answerLine=`Completed sentence: ${q.card.example}`;
 else if(round.game==='ordering') answerLine=ok?`Accepted sentence: ${sentenceCase(answer)}`:`One correct sentence: ${q.correctSentence}`;
 else if(round.game==='correct') answerLine=ok?`Corrected sentence: ${sentenceCase(answer)}`:`Correct sentence: ${q.correctSentence}`;
 else answerLine=`Correct answer: ${q.answer??q.card.word}`;
 const statusLine=ok?`You earned ${coinAmount(earned)}.`:'Review the complete answer and word note below.';
 const wordNote=`<div class="word-explanation"><div class="word-head"><strong>${escapeHtml(explainCard.word)}</strong><small>${escapeHtml(explainCard.pos)} · ${escapeHtml(explainCard.category)}</small></div><p><b>Meaning:</b> ${escapeHtml(explainCard.definition)}</p><p><b>Example:</b> <i>“${escapeHtml(explainCard.example)}”</i></p></div>`;
 const fb=document.getElementById('feedbackArea');
 fb.innerHTML=`<div class="feedback ${ok?'good':'bad'}"><b>${ok?'✓ Correct!':'Not quite.'}</b> ${statusLine}<br><b>${escapeHtml(answerLine)}</b>${extra?`<br>${escapeHtml(extra)}`:''}</div>${wordNote}`;
 const hintButton=document.getElementById('hintButton');if(hintButton){hintButton.disabled=true;hintButton.style.opacity='.45';}
 document.querySelectorAll('#roundArea input,#roundArea textarea,#roundArea .option,#roundArea .word-chip').forEach(x=>x.disabled=true);
 const next=document.getElementById('nextArea');if(next)next.innerHTML=`<div style="display:flex;justify-content:flex-end;margin-top:15px"><button class="btn primary" onclick="nextQuestion()">${round.index===round.questions.length-1?'See results':'Next question →'}</button></div>`;
}
function finishQuestion(ok,answer,extra){
 const q=round.questions[round.index],g=games.find(x=>x.id===round.game);
 const earned=ok?Math.max(1,Math.round(pointsForQuestion(round.game,round.difficulty)*(round.hinted?.5:1))):0;
 if(ok){round.correct++;round.points+=earned;}
 const explainCard=q.explainCard||q.card;
 const result={cardId:explainCard.id,questionCardId:q.card.id,ok,answer,correctAnswer:correctAnswerText(q,round.game),earned,extra:extra||''};
 round.results.push(result);
 // Persist the submitted answer and the current round immediately, not only at round completion.
 state.activeRound=round;save();
 renderQuestionFeedback(result,q);
}
function hintControlsHtml(answered){
 if(round.game==='scramble')return scrambleHintControlsHtml(answered);
 return `<button class="btn soft small" id="hintButton" onclick="revealHint()" ${answered||round.hinted?'disabled':''}>💡 Hint</button>`;
}
function revealHint(){if(round.game==='scramble'){revealScrambleHint('first');return;}if(round.hinted){showToast('You have already used this hint.');return;}round.hinted=true;round.usedHint=true;const q=round.questions[round.index],c=q.card;let hint='Think about the word’s meaning in the context of '+c.category.toLowerCase()+'.';if(round.game==='ordering')hint='First identify the subject and main verb. Then decide where the time, place or description phrases fit naturally.';else if(round.game==='gap')hint='Read the whole sentence and think about which word fits naturally.';else if(round.game==='correct')hint='Look for the vocabulary word that does not fit the sentence. Replace it and rewrite the whole sentence.';round.hintText=hint;state.activeRound=round;save();document.getElementById('hintArea').innerHTML=`<div class="hint-box">💡 <b>Hint:</b> ${escapeHtml(hint)}<br><small>The reward for this question is now reduced by 50%.</small></div>`;document.getElementById('hintButton').disabled=true;}
function nextQuestion(){const total=round?.questions?.length||10;if(round.index<total-1){round.index++;round.answer=null;round.hinted=false;round.hintText='';round.hintsUsed=[];state.activeRound=round;save();renderQuestion();}else finishRound();}
function resumeSavedRound(){if(!state.activeRound)return;const saved=state.activeRound;const count=Array.isArray(saved.questions)?saved.questions.length:0;const valid=games.some(g=>g.id===saved.game)&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<count&&saved.questions.every(q=>q&&q.card&&q.card.id);if(!valid){state.activeRound=null;round=null;save();showPage('games');showToast('That unfinished round is no longer compatible. Your completed progress and collected cards are safe.');return;}round=saved;showPage('round');renderQuestion(true);showToast('Your saved round has been restored.');}
function finishRound(){
 const total=round.questions.length||10,isShortCustom=!!round.custom&&total<10;
 const walletBefore=clampGold(state.points);state.rounds++;state.total+=total;state.correct+=round.correct;awardGold(round.points);recordQuestRound(round);
 // Standard rounds and 10-card custom rounds retain the random-card reward. Shorter targeted rounds award practice points only.
 const rewardCard=!isShortCustom?drawRandomCard():null;
 round.rewardCard=rewardCard||null;round.rewardPoints=0;round.customPracticeNoCardReward=isShortCustom;
 if(round.rewardCard){grantCard(round.rewardCard);}
 else if(!isShortCustom){round.rewardPoints=50;awardGold(round.rewardPoints);}
 const walletCredited=state.points-walletBefore;const walletWouldHaveReceived=round.points+round.rewardPoints;const capNote=walletCredited<walletWouldHaveReceived?'\u003cp class=\u0022muted\u0022\u003eYour balance has reached its maximum, so only the remaining amount was added.\u003c/p\u003e':'';
 state.history.unshift({game:round.game,topic:round.topic,correct:round.correct,totalQuestions:total,custom:!!round.custom,points:round.points,rewardCardId:round.rewardCard?.id||null,rewardPoints:round.rewardPoints,date:new Date().toISOString()});
 state.history=state.history.slice(0,30);state.activeRound=null;save();checkAchievements();
 const area=document.getElementById('roundArea'),pct=Math.round(round.correct/total*100);
 const review=round.results.map((r,i)=>{const c=cardById(r.cardId);return `<div style="padding:10px 0;border-bottom:1px solid var(--line);display:flex;gap:10px;align-items:start"><span>${r.ok?'✅':'❌'}</span><div style="flex:1"><b>${escapeHtml(c?.word||'Vocabulary')}</b><div class="muted" style="font-size:11px">${r.ok?'Your answer: '+escapeHtml(r.answer):'Review answer: '+escapeHtml(r.correctAnswer)}</div></div>${c?`<button class="btn soft small" onclick="openCard('${c.id}')">Study</button>`:''}</div>`}).join('');
 let rewardHtml='';
 if(round.rewardCard){const copies=cardCount(round.rewardCard.id);rewardHtml=`<div class="round-reward"><div class="reward-icon">🎁</div><div class="eyebrow">Round reward · ${round.rewardCard.rarity}</div><h3>${copies>1?'Duplicate collected!':'Flashcard collected!'}</h3><p>You completed all ${total} questions. You now have ${copies} ${copies===1?'copy':'copies'} of this card.</p>${cardTile(round.rewardCard,false)}<button class="btn primary" style="width:100%;margin-top:10px" onclick="openCard('${round.rewardCard.id}')">Study this card ↗</button></div>`;}
 else if(round.rewardPoints){rewardHtml=`<div class="round-reward"><div class="reward-icon">🎉</div><div class="eyebrow">Round reward</div><h3>Collection complete!</h3><p>You already own every card, so you received a bonus reward of ${coinAmount(50)}.</p></div>`;}
 else{rewardHtml=`<div class="round-reward"><div class="reward-icon">🎯</div><div class="eyebrow">Targeted practice complete</div><h3>Focused practice finished!</h3><p>Your selected words have been practised. Your reward is based on your correct answers. Complete a standard round or a 10-card custom round to receive the usual random-card reward.</p></div>`;}
 const roundLabel=round.custom?'Custom practice':'Game round';
 area.innerHTML=`<div class="question-card round-result"><div class="result-emoji">${pct>=80?'🏆':pct>=50?'🌸':'🌱'}</div><div class="eyebrow">${roundLabel} complete</div><h2 style="margin:8px 0">Lovely work!</h2><div class="result-score">${round.correct}<span style="font-size:22px;color:var(--muted)"> / ${total}</span></div><p class="muted">You answered ${round.correct} of ${total} questions correctly.</p><div class="result-grid"><div class="stat"><strong>+${coinAmount(walletCredited)}</strong><span>Balance added</span></div><div class="stat"><strong>${pct}%</strong><span>Accuracy</span></div><div class="stat"><strong>${state.owned.length}</strong><span>Cards collected</span></div></div>${capNote}${rewardHtml}<button class="btn primary" onclick="showPage('shop')">Visit the shop 🛍️</button> <button class="btn soft" onclick="showPage('games')">Play again</button></div><div class="panel" style="margin-top:15px"><h3 style="margin-top:0">Review your answers</h3>${review}</div>`;
 showPage('round');updateHeader();
}
function leaveRound(){if(confirm('Save this round and return to Games? Your answers and position will be kept, and you can resume later.')){state.activeRound=round;save();round=null;showPage('games');}}
