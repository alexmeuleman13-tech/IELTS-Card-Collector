// Lesson-specific question construction and sentence data.
function lessonWords(category){return cards.filter(c=>c.category===category);}
const lessonStopWords=new Set(['a','an','the','of','to','and','or','but','it','this','that','is','are','was','were','be','been','being','in','on','at','for','from','with','by','can','could','will','would','should','may','might','must','do','does','did','have','has','had']);
function lessonTokenize(text){return String(text||'').replace(/[“”"'’.,!?;:()[\]{}]/g,' ').trim().split(/\s+/).filter(Boolean);}
const LESSON_ORDER_SENTENCES = {"sustainable":"The city introduced sustainable transport plans to reduce its environmental impact.","pollution":"Residents asked the council to reduce pollution near the school.","biodiversity":"Protecting biodiversity helps forests remain healthy and resilient.","conservation":"The national park invests in conservation to protect rare species.","renewable":"Several villages now use renewable energy for electricity.","emissions":"The new buses produce fewer emissions than older vehicles.","deforestation":"Illegal deforestation threatens wildlife in the region.","ecosystem":"Every species plays a role in a balanced ecosystem.","scarcity":"Farmers are adapting to water scarcity during dry seasons.","biodegradable":"The café replaced plastic cups with biodegradable alternatives.","destination":"The coastal town has become a popular destination for families.","accommodation":"Visitors can find affordable accommodation outside the city centre.","itinerary":"Our guide changed the itinerary because the weather was poor.","hospitality":"Good hospitality encourages visitors to return.","landmark":"The old bridge is the town’s most recognisable landmark.","excursion":"The school organised an excursion to a nearby museum.","overcrowding":"Overcrowding can reduce the quality of life for local residents.","authentic":"Travellers often look for authentic experiences in local markets.","accessibility":"Improved accessibility allows more visitors to explore the historic site.","souvenir":"She bought a small souvenir to remember the journey.","curriculum":"The school revised its curriculum to include practical skills.","literacy":"Reading programmes can improve literacy among young children.","assessment":"The teacher used a short assessment to check the class’s progress.","scholarship":"He received a scholarship to study engineering abroad.","tuition":"Many families save money to pay for university tuition.","compulsory":"Attendance is compulsory for all students under sixteen.","discipline":"Consistent discipline helps create a positive learning environment.","vocational":"The college offers vocational courses for people entering skilled trades.","inclusive":"An inclusive classroom gives every learner a chance to participate.","academic":"The university provides academic support to first-year students.","innovation":"Innovation has changed how small businesses reach their customers.","automation":"Automation allows factories to complete repetitive tasks more quickly.","artificial-intelligence":"Artificial intelligence is helping doctors analyse medical images.","device":"Students should switch off each device before leaving the classroom.","privacy":"Users should review their privacy settings before sharing personal data.","digital-divide":"The digital divide makes online learning harder for some families.","efficiency":"The new software improves efficiency by reducing manual work.","cybersecurity":"Strong passwords are an important part of cybersecurity.","obsolete":"The company replaced obsolete equipment with newer technology.","platform":"The school introduced a digital platform for sharing assignments.","nutrition":"Good nutrition supports concentration and physical development.","sedentary":"People who remain sedentary for long periods may face health risks.","wellbeing":"Regular exercise can support both physical and mental wellbeing.","prevention":"Early prevention can reduce the spread of infectious diseases.","obesity":"Public health campaigns aim to prevent childhood obesity.","balanced":"A balanced diet provides the body with essential nutrients.","exercise":"Daily exercise can improve sleep and reduce stress.","hygiene":"Good hygiene is important in hospitals and schools.","addiction":"Counselling can help people recover from addiction.","healthcare":"Rural communities need better access to healthcare.","employment":"Further training can improve employment opportunities for graduates.","occupation":"Nursing is an occupation that requires patience and skill.","salary":"The company reviewed each employee’s salary at the end of the year.","workload":"Managers should distribute the workload fairly across the team.","promotion":"She applied for a promotion after completing the project.","flexible":"A flexible schedule helps employees balance work and family life.","productivity":"Regular breaks can improve productivity during long shifts.","qualification":"This position requires a professional qualification.","unemployment":"The factory closure led to higher unemployment in the area.","entrepreneur":"An entrepreneur often takes risks to develop a new business.","inequality":"Education can help reduce inequality between social groups.","poverty":"Local charities provide meals for families living in poverty.","community":"The community worked together to repair the playground.","demographic":"The report describes a demographic change in the region.","migration":"Migration has influenced the growth of many large cities.","urbanisation":"Rapid urbanisation can place pressure on public services.","welfare":"The government expanded welfare support for low-income households.","diversity":"Workplace diversity can bring different perspectives to a team.","volunteer":"Many residents volunteer at the community centre on weekends.","infrastructure":"Reliable infrastructure is essential for a growing town.","heritage":"The museum protects local heritage through exhibitions and education.","tradition":"The family keeps the tradition alive by meeting every spring.","customs":"Visitors should respect local customs when attending ceremonies.","identity":"Language is an important part of cultural identity.","festival":"The annual festival brings music and food to the town square.","preserve":"Local groups work to preserve historic buildings.","generation":"Each generation passes stories on to the next.","cuisine":"The restaurant serves cuisine from several regions.","ritual":"The ceremony includes a ritual that has lasted for centuries.","indigenous":"The exhibition celebrates indigenous knowledge and art.","legislation":"New legislation requires companies to protect consumer data.","offence":"The court treated the offence as a serious breach of the law.","penalty":"A financial penalty may be imposed for repeated violations.","deterrent":"A visible police presence can act as a deterrent to theft.","rehabilitation":"Education is an important part of rehabilitation after prison.","victim":"The victim received support from a local organisation.","offender":"The offender was required to attend a rehabilitation programme.","justice":"Equal access to legal advice is essential for justice.","fraud":"The bank introduced extra checks to prevent online fraud.","surveillance":"The use of surveillance should be balanced with personal privacy.","journalism":"Independent journalism helps people make informed decisions.","broadcasting":"Public broadcasting can reach people in remote areas.","audience":"The speaker invited questions from the audience.","misleading":"The advertisement was misleading because it hid important costs.","reliable":"Researchers need reliable evidence before drawing conclusions.","censorship":"Censorship can restrict access to information.","advertisement":"The company placed an advertisement in the local newspaper.","influence":"Parents can have a strong influence on children’s habits.","viral":"A viral post can reach thousands of users.","communicate":"Teams must communicate clearly when they work remotely.","consequently":"The road was closed; consequently, buses followed a different route.","nevertheless":"The task was challenging; nevertheless, the team completed it.","substantial":"The project received substantial support from local businesses.","significant":"The policy had a significant effect on housing costs.","relevant":"Please include only relevant information in your report.","moreover":"The course is affordable; moreover, it is available online.","whereas":"Some employees work from home, whereas others travel to an office.","demonstrate":"The experiment will demonstrate how temperature affects growth.","outcome":"The final outcome depends on the choices made today.","approach":"A careful approach can prevent mistakes during the process."};
function makeLessonOrderingQuestion(card){
 const sentence=LESSON_ORDER_SENTENCES[card.id]||`The term ${card.word} is important in discussions about modern life.`;
 const tokens=sentence.trim().split(/\s+/);
 return {sentence,tokens:shuffle(tokens),selected:[]};
}
function getLessonPlacementQuestion(card){
 const connectorOverrides={
  consequently:{direction:'after',anchor:'and',answer:'consequently',phrase:'and consequently',promptLabel:'linking word'},
  nevertheless:{direction:'after',anchor:'but',answer:'nevertheless',phrase:'but nevertheless',promptLabel:'linking word'},
  moreover:{direction:'after',anchor:'and',answer:'moreover',phrase:'and moreover',promptLabel:'linking word'}
 };
 if(connectorOverrides[card.id]){
  const picked=connectorOverrides[card.id],avoid=new Set(['consequently','nevertheless','moreover','whereas',norm(card.word)]);
  const distractors=shuffle(cards.filter(c=>c.category==='General Academic Vocabulary'&&!avoid.has(norm(c.word))).map(c=>c.word)).slice(0,3);
  return {...picked,options:shuffle([picked.answer,...distractors]),source:'curated linking phrase'};
 }
 const targetTokens=norm(card.word).split(' ').filter(Boolean),candidates=[];
 for(const phrase of (card.collocations||[])){
  const tokens=lessonTokenize(phrase),clean=tokens.map(norm);
  for(let i=0;i<=clean.length-targetTokens.length;i++){
   if(!targetTokens.every((t,j)=>clean[i+j]===t))continue;
   const before=i>0?tokens[i-1]:null,after=i+targetTokens.length<tokens.length?tokens[i+targetTokens.length]:null;
   if(after&&!lessonStopWords.has(norm(after)))candidates.push({direction:'after',anchor:card.word,answer:after,source:phrase});
   if(before&&!lessonStopWords.has(norm(before)))candidates.push({direction:'before',anchor:card.word,answer:before,source:phrase});
   if(targetTokens.length>1&&i===0)candidates.push({direction:'after',anchor:tokens[0],answer:tokens[1],source:phrase,internal:true});
   break;
  }
 }
 let picked=candidates.find(c=>!c.internal);
 if(!picked){
  const sentenceTokens=lessonTokenize(card.example),clean=sentenceTokens.map(norm);
  for(let i=0;i<=clean.length-targetTokens.length;i++){
   if(!targetTokens.every((t,j)=>clean[i+j]===t))continue;
   const before=i>0?sentenceTokens[i-1]:null,after=i+targetTokens.length<sentenceTokens.length?sentenceTokens[i+targetTokens.length]:null;
   if(before&&!lessonStopWords.has(norm(before))){picked={direction:'before',anchor:card.word,answer:before,source:card.example};break;}
   if(after&&!lessonStopWords.has(norm(after))){picked={direction:'after',anchor:card.word,answer:after,source:card.example};break;}
  }
 }
 if(!picked)picked=candidates[0]||{direction:'after',anchor:targetTokens[0]||card.word,answer:targetTokens[1]||card.word,source:card.word,internal:true};
 const validAnswers=new Set(candidates.filter(c=>c.direction===picked.direction&&c.anchor===picked.anchor).map(c=>norm(c.answer)));validAnswers.add(norm(picked.answer));
 const sameTopic=shuffle(cards.filter(c=>c.id!==card.id&&c.category===card.category).map(c=>c.word).filter(w=>!validAnswers.has(norm(w))&&norm(w)!==norm(card.word)));
 const otherWords=shuffle(cards.filter(c=>c.id!==card.id).map(c=>c.word).filter(w=>!validAnswers.has(norm(w))&&norm(w)!==norm(card.word)));
 const distractors=[...new Set([...sameTopic,...otherWords])].slice(0,3);
 const options=shuffle([picked.answer,...distractors]);
 return {...picked,options,phrase:picked.direction==='after'?`${picked.anchor} ${picked.answer}`:`${picked.answer} ${picked.anchor}`};
}
function makeLessonMisplacedSentence(card){
 const escaped=card.word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');
 const re=new RegExp('\\b('+escaped+')(s|es)?\\b','i'),match=card.example.match(re);
 if(!match)return card.example;
 const originalPosition=card.example.slice(0,match.index).trim().split(/\s+/).filter(Boolean).length;
 const moved=match[0].toLowerCase();
 let without=card.example.replace(re,'').replace(/\s+/g,' ').trim();
 without=without.replace(/\s+([,;:.!?])/g,'$1').replace(/([,;:])\s*([,;:])/g,'$1').replace(/;\s*,/g,';').replace(/,\s*\./g,'.').replace(/[;,]\s*[.!?]?$/,'').trim();
 const words=without.split(/\s+/).filter(Boolean);
 // Put the target near the beginning, deliberately away from its original grammatical slot.
 const insertAt=Math.min(originalPosition<=1?2:1,words.length);
 words.splice(insertAt,0,moved);
 let wrong=words.join(' ').replace(/\s+([,;:.!?])/g,'$1');
 wrong=wrong.charAt(0).toUpperCase()+wrong.slice(1);
 return wrong.replace(/[.!?]*$/,'')+'.';
}
