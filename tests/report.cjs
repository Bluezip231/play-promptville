const assert = require('node:assert/strict');
const { report } = require('../tools/report.cjs');
const row = { v:1, source:'ai', id:'example', observation:'private sample note', game:'picnic',
  level:'Beginner', done:true, first:0, steps:{clue:[1,2]} };
const text = report([row]);
assert.match(text, /1\/1 \(100%\).*0\/1 \(0%\)/);
assert.match(text, /1 missed attempt out of 2/);
assert.doesNotMatch(text, /private sample note/);
assert.equal(text, report([row]));
assert.throws(() => report([row,row]));
assert.throws(() => report([{...row,source:'human'}]));
assert.throws(() => report([{...row,steps:{clue:[3,2]}}]));
assert.match(report([{...row,done:false,first:null,steps:{}}]), /No scored tries/);
assert.doesNotMatch(report([]), /NaN|Infinity/);
