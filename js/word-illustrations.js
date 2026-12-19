// Word-specific card illustrations extracted from the original game-round.js.
// Loaded after data.js and before game-round.js.
const wordIllustrations = {
  "crime-law": {
    "legislation": "assets/illustrations/crime-law/legislation.webp",
    "offence": "assets/illustrations/crime-law/offence.webp",
    "penalty": "assets/illustrations/crime-law/penalty.webp",
    "deterrent": "assets/illustrations/crime-law/deterrent.webp",
    "rehabilitation": "assets/illustrations/crime-law/rehabilitation.webp",
    "victim": "assets/illustrations/crime-law/victim.webp",
    "offender": "assets/illustrations/crime-law/offender.webp",
    "justice": "assets/illustrations/crime-law/justice.webp",
    "fraud": "assets/illustrations/crime-law/fraud.webp",
    "surveillance": "assets/illustrations/crime-law/surveillance.webp",
  },
  "media-communication": {
    "journalism": "assets/illustrations/media-communication/journalism.webp",
    "broadcasting": "assets/illustrations/media-communication/broadcasting.webp",
    "audience": "assets/illustrations/media-communication/audience.webp",
    "misleading": "assets/illustrations/media-communication/misleading.webp",
    "reliable": "assets/illustrations/media-communication/reliable.webp",
    "censorship": "assets/illustrations/media-communication/censorship.webp",
    "advertisement": "assets/illustrations/media-communication/advertisement.webp",
    "influence": "assets/illustrations/media-communication/influence.webp",
    "viral": "assets/illustrations/media-communication/viral.webp",
    "communicate": "assets/illustrations/media-communication/communicate.webp",
  },
  "general-academic": {
    "consequently": "assets/illustrations/general-academic/consequently.webp",
    "nevertheless": "assets/illustrations/general-academic/nevertheless.webp",
    "substantial": "assets/illustrations/general-academic/substantial.webp",
    "significant": "assets/illustrations/general-academic/significant.webp",
    "relevant": "assets/illustrations/general-academic/relevant.webp",
    "moreover": "assets/illustrations/general-academic/moreover.webp",
    "whereas": "assets/illustrations/general-academic/whereas.webp",
    "demonstrate": "assets/illustrations/general-academic/demonstrate.webp",
    "outcome": "assets/illustrations/general-academic/outcome.webp",
    "approach": "assets/illustrations/general-academic/approach.webp",
  },
};

const wordIllustrationCategories = {
  "crime-law": "Crime & Law",
  "media-communication": "Media & Communication",
  "general-academic": "General Academic Vocabulary",
};
if (Array.isArray(cards)) {
  cards.forEach(card => {
    const imageKey = card.word.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    for (const [folder, category] of Object.entries(wordIllustrationCategories)) {
      if (card.category === category && wordIllustrations[folder][imageKey]) {
        card.image = wordIllustrations[folder][imageKey];
        break;
      }
    }
  });
}
