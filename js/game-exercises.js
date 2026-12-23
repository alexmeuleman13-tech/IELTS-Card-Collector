// General exercise generation and round startup. Word Search implementation is in word-search.js.
function startRound(){
 const difficulty=typeof selectedGameDifficulty==='function'?selectedGameDifficulty():(document.getElementById('difficulty')?.value||'Mixed');
 let actualTopics;
 if(topicSelectionMode==='all')actualTopics=categories.map(c=>c.name);
 else if(topicSelectionMode==='random')actualTopics=[categories[Math.floor(Math.random()*categories.length)].name];
 else actualTopics=getSelectedTopicNames();
 if(!actualTopics.length){showToast('Choose at least one topic before starting.');backToTopicPicker();return;}
 const pool=getAvailableForTopics(actualTopics,difficulty),mode=selectedGame;
 const wordSearchPool=mode==='wordsearch'?pool.filter(c=>wordSearchLetters(c.word).length>=3&&wordSearchLetters(c.word).length<=18):pool;
 if(wordSearchPool.length<10){showToast(mode==='wordsearch'?'Your selected topics need at least 10 words of 3–18 letters for Word Search. Select more topics.':'Your selected topics do not contain enough unique words for a 10-question round. Select more topics.');backToTopicPicker();return;}
 const chosen=shuffle(wordSearchPool).slice(0,10);
 const topicLabel=topicSelectionMode==='all'?'All Topics':topicSelectionMode==='random'?`Random Topic — ${actualTopics[0]}`:actualTopics.join(', ');
 round={game:mode,topic:topicLabel,topics:[...actualTopics],topicSelectionMode,difficulty,custom:false,questions:chosen.map((card,i)=>makeQuestion(card,i,pool,mode)),index:0,correct:0,points:0,hinted:false,hintText:'',hintsUsed:[],answer:null,results:[],usedHint:false};
 if(mode==='matching'){const ids=chosen.map(c=>c.id);round.matching={wordIds:shuffle(ids),definitionIds:shuffle(ids),matched:[],selectedWord:null,message:'',errors:0};}
 if(mode==='wordsearch'){round.wordSearch=createWordSearchPuzzle(chosen);if(!round.wordSearch){showToast('Could not generate the word-search board. Please try again.');return;}}
 state.activeRound=round;save();showPage('round');renderQuestion();
}
function distractors(card,pool,n=3){let same=shuffle(pool.filter(c=>c.id!==card.id&&c.word!==card.word));if(same.length<n)same=shuffle(cards.filter(c=>c.id!==card.id&&c.word!==card.word));return same.slice(0,n)}
// Curated alternatives for sentences where a different word order is also natural and keeps the same meaning.
const orderingAlternativeSentences = {
 authentic: ['Visitors often want an experience of authentic local culture.'],
 itinerary: ['Before our trip, we prepared a detailed itinerary.'],
 customs: ['Before travelling, visitors should learn about local customs.'],
 souvenir: ['From the night market, she bought a small souvenir.'],
 accessibility: ['For tourists, better public transport can improve accessibility.'],
 literacy: ['For young people, digital literacy is increasingly important.'],
 scholarship: ['To study at university, she received a scholarship.'],
 productivity: ['Sometimes, taking short breaks can improve productivity.'],
 volunteer: ['At local charity events, many students volunteer.'],
 pollution: ['In many large cities, air pollution is a serious problem.'],
 scarcity: ['In many regions, water scarcity is becoming a concern.'],
 tradition: ['During the holiday, giving gifts is a family tradition.'],
 ritual: ['During the New Year celebration, the family follows a special ritual.'],
 reliable: ['When researching online, students should use reliable sources.'],
 inequality: ['In society, education can help reduce inequality.'],
 communicate: ['Across long distances, video calls allow families to communicate.'],
 cybersecurity: ['When people shop online, good cybersecurity is essential.'],
 compulsory: ['For children up to a certain age, education is compulsory.'],
 overcrowding: ['In popular tourist areas, overcrowding can reduce the quality of life.', 'Overcrowding in popular tourist areas can reduce the quality of life.'],
 landmark: ['In Paris, the Eiffel Tower is a well-known landmark.'],
 platform: ['Online, the platform allows students to practise speaking.'],
 healthcare: ['For everyone, access to affordable healthcare should be available.'],
 generation: ['From one generation to the next, some traditions are passed.'],
 penalty: ['For dangerous driving, the penalty can include a large fine.'],
 justice: ['For all, an effective legal system should provide equal justice.'],
 surveillance: ['To investigate crimes, public surveillance cameras may help the police.'],
 journalism: ['To understand important events, responsible journalism helps the public.'],
 audience: ['Online, the programme attracted a large audience.'],
 viral: ['Within a few days, the short video became viral.'],
 significant: ['In public transport, there has been a significant improvement.'],
 relevant: ['In their essays, students should include relevant examples.'],
 whereas: ['Whereas others enjoy living in the countryside, some people prefer city life.'],
 nevertheless: ['The experience was worthwhile; nevertheless, the journey was difficult.'],
 moreover: ['Public parks provide space for social activities; moreover, they improve health.']
};
function getOrderingSentences(card){
 const candidates=[card.example,...(orderingAlternativeSentences[card.id]||[])];
 const base=norm(card.example).split(' ').sort().join(' ');
 // Frequency and sentence adverbs can often move to the beginning without changing the sentence's meaning.
 const flexibleAdverbs=new Set(['often','usually','sometimes','frequently','generally','rarely','occasionally','increasingly','quickly','currently','traditionally','recently','regularly']);
 const plain=card.example.replace(/[.!?]+$/,'');
 const parts=plain.split(/\s+/);
 parts.forEach((part,index)=>{
   const lower=norm(part);
   if(index>0&&flexibleAdverbs.has(lower)){
     const rest=parts.filter((_,i)=>i!==index).join(' ');
     const restSentence=rest.charAt(0).toLowerCase()+rest.slice(1);
     const adverb=part.replace(/^[^a-z]*/i,'');
     candidates.push(`${adverb.charAt(0).toUpperCase()+adverb.slice(1)}, ${restSentence}.`);
   }
 });
 // Reject any alternative that accidentally changes, adds or drops a word.
 return [...new Set(candidates)].filter(sentence=>norm(sentence).split(' ').sort().join(' ')===base);
}
function makeIncorrectVocabularySentence(card){
 const sentence=card.example;
 const candidates=shuffle(cards.filter(c=>c.id!==card.id&&c.pos!==card.pos&&!norm(sentence).includes(norm(c.word))));
 let wrong=candidates[0];
 if(!wrong)wrong=shuffle(cards.filter(c=>c.id!==card.id&&c.pos===card.pos&&c.category!==card.category&&!norm(sentence).includes(norm(c.word))))[0];
 if(!wrong)wrong=cards.find(c=>c.id!==card.id);
 if(!wrong)return sentence;
 const escaped=card.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');
 const suffix=card.word.endsWith('s')?'':'(?:s|es)?';
 const re=new RegExp('\\b'+escaped+suffix+'\\b','i');
 const replaced=sentence.replace(re,wrong.word);
 return replaced!==sentence?replaced:sentence.replace(new RegExp(escaped,'i'),wrong.word);
}
function makeQuestion(card,index,pool,mode){const d=distractors(card,pool,3);let q={card};switch(mode){case'multiple':q.kind='choice';q.prompt=Math.random()<.5?'Which word matches this definition?':'Choose the word that best completes the idea:';q.body=card.definition;q.options=shuffle([card,...d].map(c=>c.word));break;case'matching':q.kind='choice';q.prompt='Match the vocabulary word with its definition:';q.body=card.word;q.options=shuffle([card,...d].map(c=>c.definition));q.answer=card.definition;break;case'scramble':q=makeScrambleQuestion(card);break;case'ordering':{q.kind='ordering';q.prompt='Arrange the words to make the example sentence.';q.correctSentence=card.example;q.acceptedSentences=getOrderingSentences(card);q.tokens=shuffle(card.example.replace(/[.!?]$/,'').split(' '));q.correctTokens=card.example.replace(/[.!?]$/,'').split(' ');break;}case'gap':q=makeGapFillQuestion(card);break;case'correct':q.kind='correction';q.prompt='Correct the sentence by replacing the incorrect vocabulary word. Rewrite the full sentence.';q.correctSentence=card.example;q.wrongSentence=makeIncorrectVocabularySentence(card);break;case'wordsearch':q.kind='wordsearch';q.prompt='Find each hidden vocabulary word in the letter grid.';break;}return q;}
function blankTerm(sentence,word){let esc=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const re=new RegExp(esc,'i');return sentence.replace(re,'________');}
