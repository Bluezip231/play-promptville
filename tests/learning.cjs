const assert=require('node:assert/strict'), L=require('../learning'), B=require('../birthday'), P=require('../bakesale');
const report=()=>({v:1,id:'a'.repeat(24),rev:1,weeks:{}});
const local=report(),c={turns:[]};
function send(c,q){
 const result=(c.story==='bake'?P:B).answer(q,c.turns.at(-1)?.result.state);
 L.record(local,[],c,result);c.turns.push({result});
}
send(c,'make an invitation');assert.equal(c.coach.arm,0);
c.coach.seen=true;send(c,'weather');assert.equal(c.coach.arm,1);
c.coach.seen=true;send(c,'Biscuit Saturday 3 PM at Roses Diner');assert(c.reached);
assert.deepEqual(L.row(local).slice(11,15),[1,0,1,1]);
assert.equal(L.choose(L.row(local),1),1);
const b={story:'bake',turns:[]};send(b,'make a poster');send(b,'make it blue');assert(!b.reached);assert.equal(b.streak,0);send(b,'make the letters bigger');assert(b.reached);
assert.deepEqual(L.row(local).slice(0,2),[2,2]);
assert.deepEqual(L.row(local).slice(26,30),[0,0,0,0]); // unseen
assert.deepEqual(L.parse(btoa(JSON.stringify(local))),local);
assert.throws(()=>L.parse(btoa(JSON.stringify({...local,weeks:{bad:[]}}))));
const a=L.blank();
for(let i=0;i<200;i++){const arm=L.choose(a,0);a[6+2*arm]++;a[7+2*arm]+=arm;}
assert(a[8]>170 && a[6]>1);
console.log('Simulated 200 choices, always successful example chosen',a[8],'times. Both hints explored.');
