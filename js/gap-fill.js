// Gap Fill question construction. Shared answer checking and round progression remain in game-round.js.
function makeGapFillQuestion(card){
 return {
  card,
  kind:'input',
  prompt:'Complete the sentence with the missing vocabulary word.',
  body:blankTerm(card.example,card.word)
 };
}
