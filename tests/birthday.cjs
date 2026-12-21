const assert = require('node:assert/strict');
const { answer, goal, starter } = require('../birthday.js');

// Each example is fictional. Inspect all four fields so a plausible extra fact fails.
const cases = [
  ['Please make an invite for Biscuit’s birthday. The day is Saturday. The time is 3 PM. The place is Rose’s Diner.',goal],
  ["Make an invite for Mary Ann's birthday party.",{person:'Mary Ann'}],
  ["Write an invite for O'Neil’s birthday.",{person:"O'Neil"}],
  ['Make a birthday invitation for Biscuit for Saturday at 3 PM at Rose’s Diner so I can check it before we hang it up.',goal],
  ['Make a birthday invitation for Biscuit for Saturday at 3 PM at Cedar Hill Hall so we can review it.',{...goal,place:'Cedar Hill Hall'}],
  ['Oh, please make a birthday invitation for Biscuit for Saturday at 3 PM at Rose’s Diner.',goal],
  ['Oops, the birthday name should be Biscuit. Please keep everything else the same.',{person:'Biscuit'}],
  ['Make a birthday invitation', {}],
  [starter, { person:'Biscuit' }],
  ['Write an invite for June', { person:'June' }],
  ['Make a birthday invitaton for Biscut.', { person:'Biscuit' }],
  ['It’s for Mary Ann', { person:'Mary Ann' }],
  ['on Saturday', { day:'Saturday' }],
  ['saterday at noon', { day:'Saturday', time:'12 PM' }],
  ['at my sister’s house', { place:'my sister’s house' }],
  ['Half past three in the afternoon', { time:'3:30 PM' }],
  ['Actually make it 3:30 PM', { time:'3:30 PM' }],
  ['It should be 3 PM, not 3 AM', { time:'3 PM' }],
  ['at 15:30', { time:'3:30 PM' }],
  ['at midnight', { time:'12 AM' }],
  ['at 3', {}],
  ['for Biscuit on Sunday', { person:'Biscuit', day:'Sunday' }],
  ['June 8 at 5 PM at the library', { day:'June 8', time:'5 PM', place:'the library' }],
  ['Saturday at the community hall', { day:'Saturday', place:'the community hall' }],
  ['Make an invitation for May Li at noon at Oak Park', { person:'May Li', time:'12 PM', place:'Oak Park' }],
  ['tomorrow at six in the morning', { day:'Tomorrow', time:'6 AM' }],
  ['Invite everyone to Biscuit’s birthday Saturday at 3 PM at Rose’s Diner.', goal],
  ['at 42 Maple Street', { place:'42 Maple Street' }],
  ['Please make Biscuit a birthday invitation for Saturday at 3 PM at Rose’s Diner.', goal]
];
for (const [phrase, expected] of cases) {
  const result = answer(phrase);
  assert.deepEqual(result.state.facts, expected, phrase);
  assert.equal(Boolean(result.card), Object.keys(expected).length === 4, phrase);
}
const vague = answer('make a birthday invitation');
assert.equal(vague.state.ask, 'person');
const named = answer('Biscuit', vague.state);
assert.equal(named.state.ask, 'details');
const pending = answer('Saturday at three at my sister’s house', named.state);
assert.equal(pending.state.clock, '3');
const miss = answer('make a poster', pending.state);
assert.deepEqual(miss.state, pending.state);
const afternoon = answer('afternoon', miss.state);
assert.deepEqual(afternoon.card, { ...goal, place:'my sister’s house' });
const later = answer('Actually make that 3:30 PM.', afternoon.state);
assert.deepEqual(later.card, { ...afternoon.card, time:'3:30 PM' });
assert.match(later.text, /3 PM to 3:30 PM/);
assert.equal(later.ready, false);
const unavailable = answer('Use Rose’s note', named.state);
assert.match(unavailable.text, /attach/i);
assert.deepEqual(unavailable.state, named.state);
assert.deepEqual(answer('Use the note', named.state, true).card, goal);
const corrected = answer('but make it 3:30 PM', {}, true);
assert.deepEqual(corrected.card, { ...goal, time:'3:30 PM' });
assert.deepEqual(answer('Use Rose’s note', corrected.state).card, goal);
const placeOnly = answer('Make an invitation for Ada on Sunday at noon');
assert.equal(answer('The old library', placeOnly.state).card.place, 'The old library');
assert.deepEqual(answer('at 27:00', later.state).state, later.state);
assert.deepEqual(answer('3:72 PM', later.state).state, later.state);
const twoTimes = answer('Make an invitation for Biscuit on Sunday at noon or midnight at the hall');
assert.equal(twoTimes.kind, 'clarify');
assert.deepEqual(answer('5 PM', twoTimes.state).card, {person:'Biscuit', day:'Sunday', time:'5 PM', place:'the hall'});
const mixed = answer('Use the note but make it 4 PM', named.state);
assert.equal(mixed.state.facts.time, '4 PM');
assert.equal(answer('Rose’s note', mixed.state, true).card.time, '4 PM');
assert.deepEqual(answer('Make it three in the afternoon.', answer('At 3 AM', {}, true).state).card, goal);
console.log(cases.length + ' fictional beginner phrases plus follow-up, attachment and correction checks passed.');

const lily = answer('Lily is turning 8 and the party is at 3 pm');
assert.deepEqual(lily.state.facts, { person:'Lily', age:'8', time:'3 PM' });
assert.equal(lily.state.ask, 'day');
const party = answer('Saturday at the park', lily.state);
assert.equal(party.kind, 'invitation');
const home = answer('can you change it to my house instead', party.state);
assert.deepEqual(home.card, { ...party.card, place:'my house' });
const molly = answer('change the name to Molly', home.state);
assert.deepEqual(molly.card, { ...home.card, person:'Molly' });
assert.deepEqual(answer('at ours pls', molly.state).card, { ...molly.card, place:'ours' });
assert.deepEqual(answer('sorry love its half past three in the afternoon', molly.state).card,
  { ...molly.card, time:'3:30 PM' });
assert.deepEqual(answer('she is turning 9, change the name to Mary Ann please', molly.state).card,
  { ...molly.card, person:'Mary Ann', age:'9' });
assert.deepEqual(answer('Lily is turning 8, at 3', {}).state.facts, { person:'Lily', age:'8' });
console.log('Age, name, place and time revisions passed.');

const { cardTitle } = require('../birthday.js');
const shorter = answer('make it shorter', molly.state);
const fun = answer('make it more fun', shorter.state);
assert.ok(cardTitle(shorter.card).length < cardTitle(molly.card).length);
assert.equal(cardTitle(shorter.card), 'Molly turns 8');
assert.equal(cardTitle(fun.card), 'Hooray! Molly turns 8!');
const renamed = answer('change her name to Lily please', fun.state);
assert.equal(cardTitle(renamed.card), 'Hooray! Lily turns 8!');
assert.deepEqual(renamed.state.facts, { ...molly.state.facts, person:'Lily' });
assert.equal(cardTitle(fun.card), 'Hooray! Molly turns 8!');
const mixedEdit = answer('change it to my house and make it more fun', party.state);
assert.equal(mixedEdit.card.place, 'my house');
assert.notEqual(cardTitle(mixedEdit.card), cardTitle(party.card));
const shortRose = answer('could you make it a little shorter please', answer('', {}, true).state);
assert.equal(shortRose.ready, true);
assert.equal(cardTitle(shortRose.card), 'Biscuit’s birthday');
assert.equal(cardTitle(answer('more fun pls', shortRose.state).card), 'Hooray for Biscuit!');
console.log('Visible wording, stacked edits, previous cards and Rose’s goal passed.');
const family = answer('my granddaughter Lily turns eight, Saturday at 3 pm at ours pls');
assert.deepEqual(family.card, { person:'Lily', age:'8', time:'3 PM', day:'Saturday', place:'ours' });
assert.deepEqual(answer("she's turning nine", family.state).card, { ...family.card, age:'9' });

const funSunday = answer('can you make it sound more fun', family.state);
assert.equal(funSunday.card.wording.fun, true);
for (const phrase of ["actually not saturday lets do sunday", "not Saturday, let's do Sunday", "Sunday instead of Saturday"]) {
  const revised = answer(phrase, funSunday.state);
  assert.deepEqual(revised.card, { ...funSunday.card, day: 'Sunday' });
}

const typo = answer('make a bithday iventaion');
assert.equal(typo.state.ask, 'person');
const emma = answer('its for my granddaughter Emma', typo.state);
assert.deepEqual(emma.state.facts, {person:'Emma'});
const aged = answer('she turns eight', emma.state);
const emmaParty = answer('Saturday at noon at the park', aged.state);
for (const phrase of ['change it to my grandson Sam instead', 'actually it’s for Sam instead',
  'make it for my grandson named Sam', 'my grandson Sam please']) {
  const sam = answer(phrase, emmaParty.state);
  assert.deepEqual(sam.card, {person:'Sam', day:'Saturday', time:'12 PM', place:'the park'}, phrase);
  assert.equal(emmaParty.card.age, '8');
}
assert.equal(answer('change it to my grandson Sam instead', aged.state).state.ask, 'details');
assert.deepEqual(answer('my grandson Sam turns six', emmaParty.state).card, {...emmaParty.card, person:'Sam', age:'6'});
assert.deepEqual(answer('it’s for my granddaughter Emma', emmaParty.state).card, emmaParty.card);
const unnamed = answer('actually it’s for my grandson', emmaParty.state);
assert.equal(unnamed.state.ask, 'person');
assert.deepEqual(answer('Sam', unnamed.state).card, {person:'Sam', day:'Saturday', time:'12 PM', place:'the park'});
console.log('Misspelled starter, family names, missing details and guest-specific ages passed.');
for (const agePhrase of ["she's eight", 'shes 8', 'she is eight']) {
  assert.equal(answer(agePhrase, emma.state).state.facts.age, '8', agePhrase);
}

const combined = answer('Biscuit Saturday at 3 AM at Rose’s Diner', answer('make a birthday invitation').state);
assert.equal(combined.card.person, 'Biscuit');
assert.equal(combined.card.time, '3 AM');

{
  const original = answer('Make a birthday invitation for Biscuit Saturday at 3 PM at Rose’s Diner').state;
  assert.deepEqual(answer('move it from Saturday to Sunday', original).state.facts, {...goal, day:'Sunday'});
}
{
  const original = answer('Make a birthday invitation for Biscuit Saturday at 3 PM at Rose’s Diner').state;
  assert.deepEqual(answer('move it from 3 PM to 5 PM', original).state.facts, {...goal, time:'5 PM'});
}
assert.equal(answer('make an invite for biscuit saturday at 3 pm at roses diner').card.person, 'Biscuit');
