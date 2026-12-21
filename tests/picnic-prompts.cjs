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
