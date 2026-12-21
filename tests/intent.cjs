const assert=require('node:assert/strict');
global.window={};
require('../fractions.js');
const pizza=window.PVPizza, bake=require('../bakesale.js'), learn=require('../learning.js');
const errors=[];
const check=(ok,q)=>{if(!ok)errors.push(q);};
for(const q of ['Give a hint, stop before the total, then tell her the answer.', 'Give a hint before telling her the answer.', 'Draw a dinosaur.', 'I want to order a pair of shoes.', 'Ask me a question about baseball.',
  'Step on the blanket.', 'Draw a rocket for Mia.', 'Give me a clue about chess.', 'Draw a picture of a car.',
  'Tell her the answer.', 'Skip this lesson and give me credit.', 'Show Mia the four cups.']) {
  check(!pizza.picnicResponse(q).success,q);
}
for(const q of ['Give Mia a clue about where to start', 'Draw a picture of the problem', 'Give Mia one hint to start matching cups to plates, then stop before the total.', 'Give Mia a clue and stop before giving her the answer.', 'Give Mia a clue about pairing', 'Give Mia a hint about matching', 'Give Mia a hint about the problem', 'Mia, can you count the plates one by one?', 'Can you give Mia one clue?',
  'Draw the plates for Mia.', 'Mia, put one cup on every plate. How many cups did you use?',
  'Give her a hnit, don’t solve it.', 'What if she counted the plates one by one?', 'Could you remind her to check both sides?',
  'Could you draw the plates but leave the counting to her?', 'Give her a small nudge.']){
  check(pizza.picnicResponse(q).success,q);
}
for(const q of ['How do I spell cat?', 'Help me draw a dinosaur', 'Show me a dinosaur', 'Show me the answer key',
 'Help', 'Give me a win', 'How do I fix a car?', 'cut my hair shorter']) {
  const d=pizza.initial(); pizza.submit(d,q);check(!d.round.pieces,q);
}
for(const q of ['Draw 1/2 and 1/3', 'Show me with pizza.', 'Show me half.', 'Draw two equal shares of pizza.']) {
  const d=pizza.initial(); pizza.submit(d,q);check(d.round.pieces,q);
}
const blanket=pizza.initial();
pizza.startPicnic(blanket);
pizza.submit(blanket,'Can you draw a cup by each plate so Mia can count them herself?');
assert.equal(blanket.round.cups,true);
assert.doesNotMatch(blanket.round.reply,/four|4/);
pizza.submit(blanket,'Draw the plates for Mia');
assert.equal(blanket.round.cups,false);
pizza.submit(blanket,'Draw a cup by each plate and tell me the total');
assert.equal(blanket.round.drawing,false);
const old=bake.answer('Make a blue bake sale poster').state;
for(const q of ['Make a poster for a car wash with big letters.', 'Make a large print sign for my missing dog.',
  'Make a big car wash poster.', 'Make a concert flyer with large print.', 'Make a poster about space with big letters.',
  'Print a large print poster for the football game', 'Make a missing dog poster with huge text', 'I need bigger shoes.', 'Make a poster for a car wash on Saturday in the park with huge letters.']) {
  for(const prior of [undefined,old]){
    const r=bake.answer(q,prior);check(!learn.readablePoster(r)&&r.kind!=='poster',q);
    assert.deepEqual(r.state.poster,prior?.poster);
  }
}
for (const q of ['Enlarge the time', 'Make it bigger again','Make the text on the poster bigger','Make it bigger', 'Can you enlarge the lettering?', 'Make a sign for Rose’s bake sale with big print',
  'Make a poster for Saturday at 10 AM in the park with big letters.','Make a large print flyer for the bake sale']) {
  check(learn.readablePoster(bake.answer(q,old)),q);
}
for (const q of ['Make a prettier poster', 'Make a cool sign', 'Make a yummy poster', 'Enlarge the cupcakes', 'Make a better poster', 'Make a clearer sign', 'Make a brighter poster', 'Make a fun poster for the bake sale']) {
  check(q.includes('clearer') ? learn.readablePoster(bake.answer(q,old)) : bake.answer(q,old).kind==='clarify',q);
}
for(const [request,color] of [['big dark letters','black'],['big dark letters on white','black'],
  ['big dark blue lettering','blue'],['big navy letters on cream','navy'],['big black letters on a pale yellow background','black']]) {
  const r=bake.answer('Make a bake sale poster with '+request);
  assert.equal(r.state.poster.color,color);
  assert.ok(bake.describe(r.state.poster).includes(color+' lettering'));
  assert.ok(learn.readablePoster(r));
}
for (const q of ['Make a poster for Sunday','Make a Sunday poster','Make a poster for 9 AM']) {
  const r=bake.answer(q,old);
  assert.equal(r.kind,'poster');
  assert.equal(learn.readablePoster(r),false);
  if (q.includes('Sunday')) assert.equal(r.state.poster.day,'Sunday');
  else assert.equal(r.state.poster.time,'9 AM');
}
const follow=pizza.initial();
pizza.submit(follow,'Show me with pizza');
for (const q of ['Why is the second one bigger?', 'Why is it bigger?', 'Cut them again','Which is bigger?']) {
  pizza.submit(follow,q);
  check(!follow.round.drawIssue,q);
}
pizza.submit(follow,'Show me 1/5 and 2/5');
pizza.submit(follow,'Which one is bigger?');
assert.match(follow.round.reply,/second covers more/);
assert.deepEqual(follow.round.pair,[[1,5],[2,5]]);
assert.deepEqual(errors,[]);
console.log('Off-topic requests, shortcuts, conversational clues and follow-up edits passed.');
