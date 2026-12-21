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

const ordinary = {...row, id:'ordinary',mode:'ordinary',first:1,steps:{clue:[0,1]}};
const recovery = {...row, id:'recovery',mode:'recovery'};
const split = report([row,ordinary,recovery,{...recovery,id:'unfinished',done:false,steps:{clue:[1,1]}}]);
const baseline = split.split('## Ordinary first tries')[1].split('## Recovery')[0];
assert.match(baseline,/1\/1 \(100%\) \| 1\/1 \(100%\)/);
assert.doesNotMatch(baseline,/missed attempt/);
const after = split.split('## Recovery after a planned mistake')[1].split('## Earlier mixed tests')[0];
assert.match(after,/1\/2 \(50%\)/);
assert.doesNotMatch(after,/First scored try/);
for (const bad of [{mode:'other'}, {mode:'recovery', first:1}, {mode:'recovery', steps:{clue:[0,1]}},
                   {mode:'recovery',steps:{clue:[1,1]}}]) assert.throws(()=>report([{...row,...bad}]));
const chart=window.PVCharts.graphs([], [row,ordinary,recovery], 'Checks');
assert.match(chart,/Ordinary first tries[\s\S]*Recovery after a planned mistake[\s\S]*Earlier mixed tests/);
assert.match(chart,/Finished after the planned miss · 1 of 1/);
assert.match(chart,/No comparable human rounds yet/);
