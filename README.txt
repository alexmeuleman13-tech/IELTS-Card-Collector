IELTS Card Collector V3.0 — Modular rebuild (wardrobe removed)

Open index.html in a browser. Keep the folder structure intact.

JavaScript modules are classic scripts and MUST remain in this order because
the game uses shared global state and function declarations. This is a
conservative file split; it does not convert the code to ES modules or rewrite
its behaviour.

js/catalogue-config.js Category definitions and shared catalogue setup
js/vocabulary-entries.js Word records: definitions, examples and collocations
js/data.js             Card enrichment, rarity, illustration mappings and game catalogue
js/core-state.js       Scoring, quests, save/load, card ownership and shared UI
js/game-setup.js       Game catalogue, topic selection and round setup
js/game-exercises.js   Exercise/question construction and word-search mechanics
js/lesson-ui.js       Lesson catalogue, session management and rendering
js/lesson-interactions.js Lesson answers, exercise interaction and completion
js/game-round.js      In-round rendering, answers, hints and round completion
js/collection-shop.js Collection, card details, shop, achievements and startup
js/mobile-navigation.js
js/avatar-picker.js
js/persistent-back-navigation.js
css/app.css            Existing stylesheet

Do not open individual JS files directly. Load the app through index.html.
The original V2.55 and no-wardrobe HTML backups are historical backups and should be retained separately.


V3 asset separation:
- Image assets are stored in assets/images/.
- js/data.js now contains relative image paths instead of embedded base64 image data.
- Keep the assets/ folder alongside index.html; do not move it independently.
- 116 image files were extracted (104 WebP, 12 SVG).


V4 data separation:
- Vocabulary records are in js/vocabulary-entries.js.
- Category metadata and the shared add() helper are in js/catalogue-config.js.
- Card enrichment, rarity, illustrations, lesson example extensions and game catalogue remain in js/data.js.
- Keep these three scripts in this exact order in index.html.

V5 lesson separation:
- Lesson catalogue/session/rendering functions are in js/lesson-ui.js.
- Lesson answer handling, exercise interaction and completion are in js/lesson-interactions.js.
- Both scripts are loaded in the original lesson module position and remain classic scripts sharing the existing global state.

V6 update: word-specific illustrations are stored under assets/illustrations/ and loaded by js/word-illustrations.js before game-round.js.

V7 lesson question-bank separation:
- Lesson-specific sentence data and question builders are in js/lesson-question-bank.js.
- This includes lessonWords, lessonTokenize, lessonStopWords, LESSON_ORDER_SENTENCES,
  makeLessonOrderingQuestion, getLessonPlacementQuestion and makeLessonMisplacedSentence.
- The new script loads immediately after js/game-exercises.js and before js/lesson-ui.js.
- General game question construction and word-search mechanics remain in js/game-exercises.js.

V8 update: Word Search implementation has been separated into js/word-search.js. It loads before js/game-exercises.js because round setup calls its puzzle-generation helpers.

V9 update: Word Matching has been separated into js/matching.js. It loads immediately after js/game-round.js; the shared round state, scoring and save functions remain in the existing core modules. Matching CSS remains in css/app.css.

V10 update: Word Scramble hint handling is separated into js/scramble.js.

V11 update: Sentence Ordering game-mode rendering and interaction are separated
into js/sentence-ordering.js. It is loaded before js/game-round.js and uses the
existing shared round state, builtWords buffer, normalization and scoring flow.
The lesson sentence-ordering exercise remains in the lesson modules; this new
file covers the separate game-mode implementation only.


V12 update: Gap Fill question construction is isolated in js/gap-fill.js. The shared input renderer, answer validation, scoring, hints, feedback and round progression remain in the common game engine. Load gap-fill.js before game-exercises.js.
