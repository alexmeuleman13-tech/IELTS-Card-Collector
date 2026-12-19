// Card enrichment, rarity, illustration mappings, lesson examples and game catalogue.
const cards = Object.values(C);
// Rarity ladder: selected advanced vocabulary cards occupy the upper tiers.
// Pull odds are applied to tiers, then a card is selected uniformly within that tier.
const CARD_RARITY_OVERRIDES = {
  'artificial-intelligence':'Legendary', 'cybersecurity':'Legendary',
  'infrastructure':'Legendary', 'legislation':'Legendary', 'rehabilitation':'Legendary',
  'biodiversity':'Epic', 'vocational':'Epic', 'digital-divide':'Epic',
  'automation':'Epic', 'indigenous':'Epic', 'surveillance':'Epic',
  'censorship':'Epic', 'deterrent':'Epic'
};
cards.forEach(card => { if (CARD_RARITY_OVERRIDES[card.id]) card.rarity = CARD_RARITY_OVERRIDES[card.id]; });
const CARD_RARITY_ORDER = ['Common','Uncommon','Rare','Epic','Legendary'];
const CARD_RARITY_WEIGHTS = [
  {rarity:'Legendary',weight:5}, {rarity:'Epic',weight:10},
  {rarity:'Rare',weight:15}, {rarity:'Uncommon',weight:25}, {rarity:'Common',weight:45}
];
const environmentIllustrations = {
  'sustainable':'assets/images/asset_013.webp',
  'pollution':'assets/images/asset_014.webp',
  'biodiversity':'assets/images/asset_015.webp',
  'conservation':'assets/images/asset_016.webp',
  'renewable':'assets/images/asset_017.webp',
  'emissions':'assets/images/asset_018.webp',
  'deforestation':'assets/images/asset_019.webp',
  'ecosystem':'assets/images/asset_020.webp',
  'scarcity':'assets/images/asset_021.webp',
  'biodegradable':'assets/images/asset_022.webp'
};
cards.forEach(card => {
  const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (card.category === 'Environment' && environmentIllustrations[imageKey]) card.image = environmentIllustrations[imageKey];
});


const tourismIllustrations = {
  'destination':'assets/images/asset_023.webp',
  'accommodation':'assets/images/asset_024.webp',
  'itinerary':'assets/images/asset_025.webp',
  'hospitality':'assets/images/asset_026.webp',
  'landmark':'assets/images/asset_027.webp',
  'excursion':'assets/images/asset_028.webp',
  'overcrowding':'assets/images/asset_029.webp',
  'authentic':'assets/images/asset_030.webp',
  'accessibility':'assets/images/asset_031.webp',
  'souvenir':'assets/images/asset_032.webp'
};
cards.forEach(card => {
  const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (card.category === 'Tourism & Travel' && tourismIllustrations[imageKey]) card.image = tourismIllustrations[imageKey];
});


const educationIllustrations = {
  'curriculum':'assets/images/asset_033.webp',
  'literacy':'assets/images/asset_034.webp',
  'assessment':'assets/images/asset_035.webp',
  'scholarship':'assets/images/asset_036.webp',
  'tuition':'assets/images/asset_037.webp',
  'compulsory':'assets/images/asset_038.webp',
  'discipline':'assets/images/asset_039.webp',
  'vocational':'assets/images/asset_040.webp',
  'inclusive':'assets/images/asset_041.webp',
  'academic':'assets/images/asset_042.webp'
};
cards.forEach(card => {
  const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (card.category === 'Education' && educationIllustrations[imageKey]) card.image = educationIllustrations[imageKey];
});

const technologyIllustrations = {
  "innovation":"assets/images/asset_043.webp",
  "automation":"assets/images/asset_044.webp",
  "artificial-intelligence":"assets/images/asset_045.webp",
  "device":"assets/images/asset_046.webp",
  "privacy":"assets/images/asset_047.webp",
  "digital-divide":"assets/images/asset_048.webp",
  "efficiency":"assets/images/asset_049.webp",
  "cybersecurity":"assets/images/asset_050.webp",
  "obsolete":"assets/images/asset_051.webp",
  "platform":"assets/images/asset_052.webp",
};
cards.forEach(card => {
  const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (card.category === 'Technology' && technologyIllustrations[imageKey]) card.image = technologyIllustrations[imageKey];
});



const healthLifestyleIllustrations = {
  'nutrition':'assets/images/asset_053.webp',
  'sedentary':'assets/images/asset_054.webp',
  'wellbeing':'assets/images/asset_055.webp',
  'prevention':'assets/images/asset_056.webp',
  'obesity':'assets/images/asset_057.webp',
  'balanced':'assets/images/asset_058.webp',
  'exercise':'assets/images/asset_059.webp',
  'hygiene':'assets/images/asset_060.webp',
  'addiction':'assets/images/asset_061.webp',
  'healthcare':'assets/images/asset_062.webp'
};
cards.forEach(card => {
  const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (card.category === 'Health & Lifestyle' && healthLifestyleIllustrations[imageKey]) card.image = healthLifestyleIllustrations[imageKey];
});


const workCareersIllustrations = {
  'employment':'assets/images/asset_063.webp',
  'occupation':'assets/images/asset_064.webp',
  'salary':'assets/images/asset_065.webp',
  'workload':'assets/images/asset_066.webp',
  'promotion':'assets/images/asset_067.webp',
  'flexible':'assets/images/asset_068.webp',
  'productivity':'assets/images/asset_069.webp',
  'qualification':'assets/images/asset_070.webp',
  'unemployment':'assets/images/asset_071.webp',
  'entrepreneur':'assets/images/asset_072.webp'
};
cards.forEach(card => {
  const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (card.category === 'Work & Careers' && workCareersIllustrations[imageKey]) card.image = workCareersIllustrations[imageKey];
});



const societyIllustrations = {
  'inequality':'assets/images/asset_073.webp',
  'poverty':'assets/images/asset_074.webp',
  'community':'assets/images/asset_075.webp',
  'demographic':'assets/images/asset_076.webp',
  'migration':'assets/images/asset_077.webp',
  'urbanisation':'assets/images/asset_078.webp',
  'welfare':'assets/images/asset_079.webp',
  'diversity':'assets/images/asset_080.webp',
  'volunteer':'assets/images/asset_081.webp',
  'infrastructure':'assets/images/asset_082.webp'
};
cards.forEach(card => {
  const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (card.category === 'Society' && societyIllustrations[imageKey]) card.image = societyIllustrations[imageKey];
});



const cultureTraditionsIllustrations = {
  "heritage":"assets/images/asset_083.webp",
  "tradition":"assets/images/asset_084.webp",
  "customs":"assets/images/asset_085.webp",
  "identity":"assets/images/asset_086.webp",
  "festival":"assets/images/asset_087.webp",
  "preserve":"assets/images/asset_088.webp",
  "generation":"assets/images/asset_089.webp",
  "cuisine":"assets/images/asset_090.webp",
  "ritual":"assets/images/asset_091.webp",
  "indigenous":"assets/images/asset_092.webp"
};
cards.forEach(card => {
  const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (card.category === 'Culture & Traditions' && cultureTraditionsIllustrations[imageKey]) card.image = cultureTraditionsIllustrations[imageKey];
});


const lessonExamples2 = {"sustainable":"Cities can become more sustainable by investing in reliable public transport.","pollution":"Many residents wear masks when pollution levels are especially high.","biodiversity":"Healthy forests support biodiversity by providing homes for many species.","conservation":"The national park funds conservation work to protect endangered animals.","renewable":"Several countries are expanding their use of renewable energy.","emissions":"Public transport can help lower emissions from private cars.","deforestation":"Deforestation often occurs when forests are cleared to create farmland.","ecosystem":"Every species plays a role in maintaining a balanced ecosystem.","scarcity":"Water scarcity can make farming difficult during long dry seasons.","biodegradable":"Biodegradable materials can break down naturally under suitable conditions.","destination":"The island has become a popular destination for families.","accommodation":"Travellers should book their accommodation before the holiday season.","itinerary":"Our itinerary included a visit to the old town and the local market.","hospitality":"The hotel is known for its warm hospitality.","landmark":"The ancient temple is an important landmark in the region.","excursion":"The students joined a guided excursion to the national park.","overcrowding":"Local residents worry that overcrowding will damage the historic town.","authentic":"The small restaurant serves authentic dishes prepared with local ingredients.","accessibility":"Improved accessibility allows more visitors to enjoy the museum.","souvenir":"He brought home a handmade souvenir for his family.","curriculum":"Schools regularly update the curriculum to meet students’ changing needs.","literacy":"Reading with children can support early literacy.","assessment":"Teachers use different forms of assessment to measure students’ progress.","scholarship":"The scholarship covered her tuition fees and living costs.","tuition":"Some universities offer financial support to reduce tuition costs.","compulsory":"In many countries, primary education is compulsory.","discipline":"Self-discipline helps students keep up with their studies.","vocational":"Vocational education can provide practical skills for employment.","inclusive":"An inclusive school makes sure that all learners can participate.","academic":"Students may need extra support during their academic studies.","innovation":"Innovation in medicine has improved the treatment of many illnesses.","automation":"Automation can perform repetitive tasks in factories.","artificial-intelligence":"Artificial intelligence is now used in many translation tools.","device":"A reliable device can make online learning easier.","privacy":"Users should check the privacy settings on their social media accounts.","digital-divide":"The digital divide is especially serious in remote communities.","efficiency":"Digital tools can increase efficiency by reducing paperwork.","cybersecurity":"Strong passwords are one part of good cybersecurity.","obsolete":"Many people replace obsolete equipment with newer models.","platform":"The school uses an online platform to share learning materials.","nutrition":"Good nutrition supports children’s growth and concentration.","sedentary":"Office workers can reduce the risks of a sedentary lifestyle by moving regularly.","wellbeing":"Spending time with friends can improve emotional wellbeing.","prevention":"Vaccination is an important form of disease prevention.","obesity":"Regular physical activity can help prevent childhood obesity.","balanced":"A balanced meal should include vegetables, protein and whole grains.","exercise":"Doctors often recommend regular exercise for better health.","hygiene":"Handwashing is a simple way to maintain good hygiene.","addiction":"Early support can help people deal with addiction.","healthcare":"Rural communities may have limited access to healthcare.","employment":"The new factory created employment opportunities for local residents.","occupation":"Nursing is an occupation that combines knowledge with care.","salary":"Some workers value job satisfaction more than a high salary.","workload":"Managers should make sure employees have a reasonable workload.","promotion":"A promotion often brings greater responsibility.","flexible":"Some companies allow flexible schedules for working parents.","productivity":"A quiet working environment can improve productivity.","qualification":"This position requires a professional qualification.","unemployment":"Training programmes can help reduce youth unemployment.","entrepreneur":"The young entrepreneur opened a small business in her hometown.","inequality":"Policies that improve access to education can reduce inequality.","poverty":"Stable employment can help families move out of poverty.","community":"The community organised a clean-up day in the local park.","demographic":"The town has a young demographic, with many families moving there.","migration":"Migration can bring new skills and ideas to a region.","urbanisation":"Urbanisation has increased demand for affordable housing.","welfare":"The welfare system provides assistance to people who need support.","diversity":"The city celebrates its diversity through food and cultural festivals.","volunteer":"Many young people volunteer at animal shelters during the holidays.","infrastructure":"Reliable infrastructure is essential for economic development.","heritage":"The government has invested in restoring buildings that form part of the nation’s heritage.","tradition":"It is a tradition for families to gather during the holiday.","customs":"Learning about local customs can help visitors avoid misunderstandings.","identity":"Music can be an important part of a person’s identity.","festival":"The festival brings together performers from different regions.","preserve":"Local groups work to preserve traditional crafts.","generation":"The story has been passed down from one generation to another.","cuisine":"The city’s cuisine reflects its history and cultural influences.","ritual":"Lighting candles is part of the ceremony’s opening ritual.","indigenous":"Indigenous languages are an important part of cultural heritage.","legislation":"New legislation requires drivers to wear seat belts.","offence":"Parking in a disabled space without permission is an offence.","penalty":"The penalty for breaking the rules depends on the seriousness of the offence.","deterrent":"Visible police patrols may act as a deterrent to theft.","rehabilitation":"Education and job training can support the rehabilitation of offenders.","victim":"The victim received support from a local organisation.","offender":"The programme helps each offender develop new skills.","justice":"Equal access to justice is an important principle.","fraud":"Banks use security checks to help prevent online fraud.","surveillance":"The use of surveillance cameras raises questions about privacy.","journalism":"Good journalism checks facts before publishing a story.","broadcasting":"Digital broadcasting allows programmes to reach a wider audience.","audience":"The audience asked questions after the presentation.","misleading":"A misleading headline can give readers the wrong impression.","reliable":"It is important to find reliable information before sharing a story.","censorship":"Some writers argue that censorship limits freedom of expression.","advertisement":"The advertisement encouraged people to try the new product.","influence":"Parents and teachers can have a positive influence on young people.","viral":"The video went viral after a famous singer shared it.","communicate":"People communicate more easily when they have access to the internet.","consequently":"The bus service was reduced; consequently, fewer people used public transport.","nevertheless":"The weather was cold; nevertheless, the children continued playing outside.","substantial":"The school received a substantial donation to improve its library.","significant":"There was a significant increase in the number of visitors.","relevant":"The examples should be relevant to the main argument.","moreover":"The library offers free internet access; moreover, it provides a quiet place to study.","whereas":"Some students prefer working alone, whereas others learn better in groups.","demonstrate":"The experiment can demonstrate how temperature affects plant growth.","outcome":"The final outcome will be announced next week.","approach":"A careful approach can help solve complex problems."};
cards.forEach(card => { card.lessonExample2 = lessonExamples2[card.id] || card.example; });

const GAME_ICON_ASSETS = {"multiple":"assets/images/asset_093.svg","matching":"assets/images/asset_094.svg","scramble":"assets/images/asset_095.svg","ordering":"assets/images/asset_096.svg","gap":"assets/images/asset_097.svg","correct":"assets/images/asset_103.svg","wordsearch":"assets/images/asset_104.svg"};
const GAME_SIGN_ASSETS = {
  "multiple":"assets/images/asset_105.webp",
  "matching":"assets/images/asset_106.webp",
  "scramble":"assets/images/asset_107.webp",
  "ordering":"assets/images/asset_108.webp",
  "gap":"assets/images/asset_109.webp",
  "collocation":"assets/images/asset_110.webp",
  "definition":"assets/images/asset_111.webp",
  "odd":"assets/images/asset_112.webp",
  "picture":"assets/images/asset_113.webp",
  "creation":"assets/images/asset_114.webp",
  "correct":"assets/images/asset_115.webp",
  "wordsearch":"assets/images/asset_116.webp"
};
const games = [
 {id:'multiple',name:'Multiple Choice',emoji:'🅰️',desc:'Choose the correct word for a meaning or sentence.',points:10,color:'#f5e8f2'},
 {id:'matching',name:'Word Matching',emoji:'🧩',desc:'Match a vocabulary word with its definition.',points:10,color:'#e7f0fa'},
 {id:'scramble',name:'Word Scramble',emoji:'🔤',desc:'Put mixed-up letters back in the right order.',points:10,color:'#f8edda'},
 {id:'ordering',name:'Sentence Ordering',emoji:'📝',desc:'Arrange the words to make a correct sentence.',points:15,color:'#e6f2e9'},
 {id:'gap',name:'Gap Fill',emoji:'✏️',desc:'Complete a sentence with the missing word.',points:15,color:'#f8e6e8'},
 {id:'correct',name:'Correct the Sentence',emoji:'🛠️',desc:'Rewrite a sentence with one incorrect vocabulary word.',points:15,color:'#e8edf8'},
 {id:'wordsearch',name:'Word Search',emoji:'🔎',desc:'Find vocabulary words hidden in a randomized letter grid.',points:15,color:'#e7eddf'}
];
