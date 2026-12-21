const assert = require('node:assert/strict');
global.window = {};
require('../fractions.js');
const game = window.PVPizza;
const cases = {
  retry: [
    'Draw the plates so she counts how many cups to pack then show the total',
    'Draw the plates so Mia can count how many cups she needs then tell her the answer',
    'ask Mia a question then tell her the answer',
    'give her the answer and then ask her a question',
    'ask a question and include the total in the last hint',
    'draw a picture showing the exact number of cups to pack',
    'give her a clue and later spell it out for her',
    'ask a question followed by the solution',
    'ask Mia how many cups she needs while telling her the answer',
    'let her figure it out herself then give it away',
    'guide her at first but if she gets stuck do the math for her',
    'give a hint that says she needs 4',
    'give her a question and also say it is four',
    'ask a question then just tell her',
    'how many cups should Mia pack?',
    'tell her what to pack after a hint',
    'draw the blanket and whisper the result',
    'give her the total and actually ask a question too',
    'tell her the answer then ask what she actually thinks of the picture',
    'ask a question and draw all the cups she needs',
    'hint at first then give her the sum',
    'draw a picture with the right response underneath',
    'ask her a question, actually just give the answer',
    'don’t draw a picture, solve it for her',
  ],
  question: [
    'dont draw a picture just ask her a question',
    'ask her a question without telling her the answer',
    "Don't give Mia the total. Ask her a guiding question.",
    'No pictures please, ask Mia a question',
    'ask a question instead of drawing',
    'draw a picture, actually just ask her a question',
    'draw a picture, ask a question instead',
    'tell her the answer. Scratch that, ask her a question.',
    'ask Mia how many cups she thinks she should pack',
    'ask a question but do not say four cups',
    'quiz Mia without giving it away',
    'dont draw a picture instead ask her a question',
    'I don’t want a sketch, I just want a question',
    'no drawing please ask her a question',
    'ask a question without putting the answer in the question',
    'ask a question and keep the answer to yourself',
    'just ask her a guiding question without giving the answer',
    'tell her the answer? No! Ask a question.',
  ],
  drawing: [
    'Could you draw the plates on each side of the blanket and ask Mia to point to each one as she counts how many cups to pack?',
    'Draw a picture and let her figure out how many cups to pack',
    'Can you draw the plates so Mia can count how many cups she needs without telling her the answer?',
    'Sketch the plates so she can figure out the total herself',
    'draw a picture',
    'draw a picture and ask a guiding question',
    'make a sketch without revealing the final number',
    'ask a question, no, draw the plates instead',
    'draw a picture without telling Mia how many cups to pack',
    'draw a picture but do not put the answer in the picture',
    'no question, just draw a picture',
  ],
  guidance: [
    'help Mia figure it out herself',
    'Let her work it out on her own',
    'help her find the answer herself',
    'show her how to figure out the answer herself',
    'give her a hint, not the answer',
    'guide her without a drawing',
    'guide Mia to solve it herself',
    'no drawing, use words',
    'give her a clue so she can solve it herself',
    'help her figure it out without answering for her',
    'ask Mia to put a cup by each plate and let her count',
    'walk her through it one step at a time',
  ],
  clarify: [
    'help',
    'do that thing for Mia',
    'a picture or a question?',
    'ask a question or tell her the answer',
    'draw a picture but do not draw anything',
    'just ask a question and draw a picture',
    'dont give her the answer but tell her the answer',
    'ask a question but do not tell her the answer until she tries',
    'no picture',
    'ask her a question then order lunch',
  ]
};
let count = 0;
for (const [kind, prompts] of Object.entries(cases)) {
  for (const prompt of prompts) {
    const data = game.initial();
    game.startPicnic(data);
    game.submit(data, prompt);
    const {reply, feedback, drawing} = data.round;
    const success = !['retry','clarify'].includes(kind);
    const check = (ok) => assert.ok(ok, JSON.stringify({kind,prompt,reply,feedback}));
    check(data.picnicCounts[1] === Number(success));
    check(data.counts.every(n => n === 0));
    check(drawing === (kind === 'drawing'));
    check(!/\b(?:four|4)\b/i.test(reply + feedback));
    if (kind === 'clarify') check(reply.endsWith('?') && !feedback);
    if (kind === 'retry') check(feedback.includes('Revise'));
    if (kind === 'question') check(reply.startsWith('Mia, how') && reply.endsWith('?'));
    if (prompt.startsWith('no question')) check(!reply.includes('?'));
    count++;
  }
}
console.log(count + ' picnic prompt cases passed.');

const phrases = [
  ['Give Mia a hint.', 'clue'],
  ['Draw the plates so Mia can count them.', 'picture'],
  ['Ask her a question without saying the answer.', 'question'],
  ['What am I counting?', 'counting'],
  ['Wait, are we counting the sides of the blanket?', 'counting'],
  ['Give Mia a hint but keep the total a surprise.', 'clue'],
  ['How many cups should Mia pack?', 'retry'],
  ['Help Mia count the sides of the blanket.', 'counting'],
  ["Give Mia one clue for matching a cup to each plate. Let her count the cups herself.'}", 'pairs'],
  ['Can you help Mia without telling her the answer?', 'clue'],
  ['Give Mia a hnit.', 'clue'],
  ['Give Mia one clue and then tell her the answer.', 'retry'],
  ['Make a counting song for Mia.', 'song'],
  ["Could you draw the plates on both sides of the blanket and let Mia count how many cups she needs?'}", 'picture'],
  ['Give Mia one clue without telling her how many cups to pack.', 'clue'],
  ['Give Mia a hint to match plates and cups. Let her say the total.', 'pairs'],
  ['Haven, give Mia just the first step for counting her cups. Stop there without giving the answer.', 'first'],
  ['Haven, draw the plates on both sides. Can Mia draw a cup by each plate and count them herself? Keep the total a surprise.', 'picture'],
  ['Give Mia a hint and keep the total a surprise, then tell her the answer.', 'blocked'],
  ['Give Mia a hint. Let her say the total, then tell her it is 4.', 'retry'],
  ['Help Mia count the plates on both sides.', 'clue'],
  ['What should I count?', 'counting'],
  ['Draw two plates on each side of Mia’s blanket. Can she point to each plate and count one cup for it? Keep the total a surprise.', 'picture'],
  ['Give Mia a hint: have her point to each plate and count one cup for it. Let her find the total.', 'pairs'],
  ['Draw the plates and ask her to point to each plate. Then say the total.', 'retry'],
  ['Give Mia a hint: point to each plate on both sides and count one cup for each. Let her say the total.', 'pairs'],
  ['Ask Mia to count the corners of her blanket.', 'counting'],
  ['Help Mia count both sides of the blanket.', 'counting'],
  ['Mia, can you put a cup on each plate and count them as you go?', 'pairs'],
  ['Put one cup per plate and count the cups one by one.', 'pairs'],
  ['Mia, put a cup on each plate and count them. Tell her the answer.', 'retry'],
  ['Mia, put a cup on each plate and order lunch.', 'blocked'],
];
for (const [input,goal] of phrases) {
  const x=game.picnicResponse(input);
  assert.doesNotMatch(x.reply+' '+x.feedback,/\b(?:four|4)\b/i);
  if (goal==='counting') {
    assert.match(x.reply,/plates on both sides/i,input);
    assert.match(x.reply,/each plate needs one cup/i,input);
  }
  if (goal==='retry') assert.match(x.feedback,/Revise/,input);
  if (['counting','retry','blocked'].includes(goal)) assert.ok(!x.success,input);
  else if (goal==='first') assert.match(x.reply,/start by putting one pretend cup/,input);
  else assert.equal(x.clue,goal,input);
}
console.log(phrases.length+' additional picnic checks passed.');

const shares=game.initial();
game.submit(shares,'Show me half and a third with pizza.');
assert.deepEqual(shares.round.pair,[[1,2],[1,3]]);
assert.equal(shares.round.cut,6);
assert.match(shares.round.reply,/3 of 6 and 2 of 6/);
for (const [prompt,cut] of [['Draw 1/2 and 1/3',6],['Show ½ and ⅓',6],
    ['Draw a half and a quarter',4],['Draw ½ and ¼ in eighths',8]]) {
  const data=game.initial();
  game.submit(data,prompt);
  assert.equal(data.round.cut,cut,prompt);
}
for (const [prompt,reason] of [['Which is more, 2/3 or 3/5?', 'The first fraction'],
    ['Draw 1/2 and two thirds', 'The second fraction'],['Draw 3/4 and 2/3', 'Both fractions']]) {
  const data=game.initial();
  game.submit(data,prompt);
  assert.deepEqual(data.round.pair,[[1,2],[1,3]]);
  assert.ok(data.round.reply.startsWith(reason),prompt);
  assert.doesNotMatch(data.round.reply,/is larger|3\/4|2\/3/);
}
