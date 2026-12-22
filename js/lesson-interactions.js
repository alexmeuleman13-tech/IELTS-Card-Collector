// Lesson answer handling, exercise interaction and completion.
function submitLessonPlacement(value){if(!lessonSession||lessonSession.pending)return;const q=lessonSession.placementQuestion,ok=norm(value)===norm(q.answer);lessonSession.pending={ok,value,message:ok?`“${q.phrase}” is a natural phrase.`:'That word does not complete the phrase shown in this lesson.',correctAnswer:q.answer};saveLessonSession();renderLessonWord();}
function updateLessonOrderBuilder(){
 if(!lessonSession?.orderingQuestion)return;
 const q=lessonSession.orderingQuestion,selected=q.selected||[];
 const built=document.getElementById('lessonOrderBuiltSentence');
 if(built)built.textContent=selected.length?selected.map(i=>q.tokens[i]).join(' '):'Tap the words below in the correct order.';
 document.querySelectorAll('#lessonOrderWordBank .word-chip').forEach(btn=>{
  const used=selected.includes(Number(btn.dataset.index));
  btn.classList.toggle('used',used);btn.disabled=used||!!lessonSession.pending;
 });
 const clear=document.getElementById('lessonOrderClearButton');
 if(clear)clear.disabled=!!lessonSession.pending||!selected.length;
 const check=document.getElementById('lessonOrderCheckButton');
 if(check)check.disabled=!!lessonSession.pending;
}
function pickLessonOrderWord(index){
 if(!lessonSession||lessonSession.pending)return;
 const q=lessonSession.orderingQuestion;if(!q||!Number.isInteger(index)||index<0||index>=q.tokens.length)return;
 q.selected=q.selected||[];if(q.selected.includes(index))return;
 q.selected.push(index);saveLessonSession();updateLessonOrderBuilder();
}
function clearLessonOrder(){
 if(!lessonSession||lessonSession.pending)return;
 const q=lessonSession.orderingQuestion;if(!q)return;
 q.selected=[];saveLessonSession();updateLessonOrderBuilder();
}
function submitLessonOrdering(){
 if(!lessonSession||lessonSession.pending)return;
 const q=lessonSession.orderingQuestion;if(!q)return;
 const selected=q.selected||[];
 if(!selected.length){showToast('Choose the words to build your sentence first.');return;}
 if(selected.length!==q.tokens.length){showToast('Use every word before checking your sentence.');return;}
 const value=selected.map(i=>q.tokens[i]).join(' '),ok=norm(value)===norm(q.sentence);
 lessonSession.pending={ok,value,message:ok?'You arranged the words to form a correct sentence.':'Not quite. Check the word order and try again.',correctAnswer:q.sentence,model:q.sentence};
 saveLessonSession();renderLessonWord();
}
function retryLessonExercise(){if(!lessonSession)return;lessonSession.pending=null;if(lessonSession.step===1&&lessonSession.orderingQuestion)lessonSession.orderingQuestion.selected=[];saveLessonSession();renderLessonWord();}
function revealLessonAnswer(){if(!lessonSession||!lessonSession.pending)return;lessonSession.pending.revealed=true;saveLessonSession();renderLessonWord();}
function advanceLessonStep(){if(!lessonSession)return;if(lessonSession.step===0){lessonSession.step=1;lessonSession.pending=null;saveLessonSession();renderLessonWord();}else if(lessonSession.step===1){const card=lessonWords(lessonSession.category)[lessonSession.index];lessonSession.step=2;lessonSession.pending=null;if(!lessonSession.completedWords.includes(card.id))lessonSession.completedWords.push(card.id);ensureQuestData();if(!state.questStats.lessonWords.includes(card.id))state.questStats.lessonWords.push(card.id);saveLessonSession();checkQuests();renderLessonWord();}}
function nextLessonWord(){if(!lessonSession)return;const category=lessonSession.category,words=lessonWords(category);lessonSession.index++;lessonSession.step=0;lessonSession.pending=null;lessonSession.placementQuestion=null;lessonSession.orderingQuestion=null;if(lessonSession.index>=words.length){completeLessonCategory();return;}saveLessonSession();renderLessonWord();}
function completeLessonCategory(){if(!lessonSession)return;const category=lessonSession.category;state.lessonProgress=state.lessonProgress||{};state.lessonProgress[category]={index:lessonWords(category).length,step:0,completedWords:lessonWords(category).map(c=>c.id),completed:true};ensureQuestData();if(!state.questStats.lessonCategories.includes(category))state.questStats.lessonCategories.push(category);const jadeEarned=awardJadeOnce('jade:lesson:'+category,2);state.activeLesson=null;lessonSession=null;save();checkQuests();renderLessons();showToast(`${category} lesson completed!${jadeEarned?' You earned +2 Jade!':''}`);}

