const assert = require('node:assert/strict');
const bake = require('../bakesale.js');
const initial = bake.answer('Make a poster and add cupcakes').state;
for (const phrase of ['make it green instead of red', 'swap red for green', 'replace red with green',
  'green, not red', 'not red, use green', 'switch from red to green', 'green rather than red']) {
  assert.deepEqual(bake.answer(phrase, initial).state.poster, {...initial.poster, color:'green'}, phrase);
}
for (const phrase of ['take the cupcakes off', 'leave off the cupcakes', 'skip the cupcakes please',
  'leave the cupcakes out', 'no more cupcakes', 'don’t add any cupcakes']) {
  assert.deepEqual(bake.answer(phrase, initial).state.poster, {...initial.poster, cupcakes:false}, phrase);
}
for (const phrase of ['change the bake sale time to noon', 'move the sale to noon', '12 p.m. please',
  'noon instead of 10 AM']) {
  assert.deepEqual(bake.answer(phrase, initial).state.poster, {...initial.poster, time:'12 PM'}, phrase);
}
const question = bake.answer('change the time', initial);
assert.match(question.text, /what time/i);
assert.deepEqual(question.state.poster, initial.poster);
const ambiguous = bake.answer('at half past three', question.state);
assert.match(ambiguous.text, /3:30 AM or 3:30 PM/);
assert.equal(bake.answer('afternoon', ambiguous.state).state.poster.time, '3:30 PM');
assert.equal(bake.answer('noon or midnight', initial).state.ask, 'time');
assert.equal(bake.answer('make the color different', initial).state.ask, 'color');
assert.equal(bake.answer('green or blue', initial).state.ask, 'color');
const combined = bake.answer('Green instead of red and take the cupcakes off and move it to noon', initial);
assert.deepEqual(combined.state.poster, {...initial.poster, color:'green', cupcakes:false, time:'12 PM'});
const legacy = {color:'purple', size:2, cupcakes:true, day:'Monday'};
assert.match(bake.describe(legacy), /Monday at 10 AM/);
assert.deepEqual(bake.answer('make it noon', {poster:legacy}).state.poster, {...legacy,time:'12 PM'});
console.log('Poster swaps, removals, time edits, follow-up questions and older posters passed.');
assert.equal(bake.answer('move it from 10 am to noon', initial).state.poster.time, '12 PM');
assert.equal(bake.answer('at three or four', initial).state.ask, 'time');

assert.deepEqual(bake.answer('move it from Saturday to Sunday', initial).state.poster, {...initial.poster, day:'Sunday'});
{
  const blue = bake.answer('make it blue', initial).state;
  const kept = bake.answer('don’t make it red, keep it blue', blue).state;
  assert.deepEqual(kept, blue);
  assert.deepEqual(bake.answer('move it to noon', kept).state, {poster:{...blue.poster,time:'12 PM'}});
}
assert.equal(bake.answer('can you make the words easier to read', initial).state.poster.size, 2);
for(const wording of ["my grandma cant read that from across the street","I can’t see the letters","we can barely read it","it's difficult to read"]){
  assert.deepEqual(bake.answer(wording,initial).state.poster,{...initial.poster,size:2},wording);
}
assert.equal(bake.answer("don't make it bigger, change it to blue",initial).state.poster.size,initial.poster.size);
for (const words of ['big easy to read letters', 'easy-to-read lettering', 'big, clear letters',
  'big bold letters', 'large, bold red text', 'huge block lettering']) {
  assert.equal(bake.answer('Make a poster with ' + words).state.poster.size, 2, words);
}
assert.equal(bake.answer('Make a poster with a large pie and red letters').state.poster.size, 1);

const first = bake.answer('Make a Saturday 10 AM poster in the park with big dark letters on cream.');
assert.equal(first.state.poster.size, 2);
assert.doesNotMatch(first.text, /check the day/i);

const typo = bake.answer('Make a bake sale poster for Rose’s Diner, Satruday at 10 AM in the park. Use big easy to raed letters.',
  {poster:{...initial.poster,day:'Friday',size:1}});
assert.equal(typo.state.poster.day,'Saturday');
assert.equal(typo.state.poster.size,2);

for(const ink of ['navy','black','blue']) {
  const result=bake.answer('Bake sale poster with big '+ink+' letters on cream paper');
  assert.equal(result.state.poster.color,ink);
  assert.equal(result.state.poster.size,2);
  assert.ok(bake.describe(result.state.poster).includes(ink+' lettering'));
}
assert.equal(bake.answer('Make a sign with large black letters on a pale yellow background').state.poster.color,'black');
assert.equal(bake.answer('Use navy blue lettering',initial).state.poster.color,'navy');
assert.equal(bake.answer('A pink and green background',initial).state.poster.color,initial.poster.color);
assert.equal(bake.answer('Use navy letters on red and white paper',initial).state.poster.color,'navy');
