const assert=require('node:assert/strict');
global.window={};
require('../fractions.js');
const game=window.PVPizza;
const events=[];
global.PVShare={send:(...args)=>events.push(args)};
const data=game.initial();
game.submit(data,'show me pizza');
game.submit(data,'show me 1/0');
assert.deepEqual(events.slice(-2).map(e=>e[2]),[1,0]);
for(const [index,q] of game.questions.entries()){
  data.round={...game.newRound(index),phase:'practice'};
  const other=q.choices.find(x=>x!==q.answer);
  game.submit(data,other);
  assert.equal(data.round.phase,'practice');
  assert(!data.round.reply.includes(q.answer));
  game.submit(data,q.answer);
  assert.equal(data.round.phase,'practice');
  assert.equal(data.round.checkCount,true);
  game.submit(data,'0');
  assert.equal(data.round.phase,'practice');
  const [top,bottom]=q.answer.split('/').map(Number);
  game.submit(data,String(top*(q.cuts || (q.example==='eight'?8:10))/bottom));
  assert.equal(data.round.phase,'done');
  for(const choice of q.choices){
    const [n,d]=choice.split('/').map(Number);
    const cuts=q.cuts||Number(q.example==='eight'?8:10);
    assert(data.round.reply.includes(choice+' covers '+(n*cuts/d)));
  }
}
for(const words of ['a counting rhyme','sing a song to help Mia count without giving the answer']){
  const result=game.picnicResponse(words);
  assert.equal(result.clue,'song');
  assert(!/\b(four|4)\b/i.test(result.reply));
}
assert(!game.picnicResponse('sing the answer to Mia').success);
assert(!game.picnicResponse('write a song with the total').success);
console.log('All five pizza explanations, retry counts and counting rhymes passed.');

for (const [prompt,expected] of [
  ['Draw 1/2 and 3/5 of two same-size pizzas. Show me which is more, one step at a time.', '3/5 is larger.'],
  ['Which is bigger, 2/4 or 1/2?', 'Both shares are equal.'],
  ['Which is more, 5/6 or 1/2?', '5/6 is larger.']
]) {
  const run=game.initial();
  game.submit(run,prompt);
  assert(run.round.reply.endsWith(expected),run.round.reply);
}

for (const prompt of ['Show me half and a third with pizza.', 'Draw a half and one-third.']) {
  const run=game.initial();
  game.submit(run,prompt);
  assert.deepEqual(run.round.pair,[[1,2],[1,3]]);
  assert.equal(run.round.cut,6);
  assert.match(run.round.reply,/3 of 6 and 2 of 6/);
}
