(() => {
  'use strict';
  const P = window.PVPlayer;
  const games = {birthday:'Biscuit’s birthday', bake:'Rose’s bake sale', pizza:'Pizza fractions', picnic:'Mia’s picnic'};
  const levels = ['Beginner','Harder'];
  const steps = {
    birthday:{start:'Starting the invitation',person:'Guest name',details:'Party details',day:'Party day',time:'Party time',period:'Morning or afternoon',place:'Meeting place',note:'Sharing the note',check:'Checking the card'},
    bake:{start:'Starting the poster',size:'Letter size',day:'Sale day',time:'Sale time',color:'Ink color',edit:'Changing the poster'},
    pizza:{draw:'Drawing a share',slices:'Choosing slices',compare:'Comparing shares',pick:'Giving one answer'},
    picnic:{clue:'Choosing a clue',total:'Leaving the counting to Mia'}
  };
  const agent = new URLSearchParams(location.search).get('agent');
  const source = agent==='observed-ai' ? 'ai' : navigator.webdriver || agent!==null ? 'test' : 'human';
  const prefix = 'promptville.round.v1.' + P.id + '.';
  const memory = new Map();
  function read(id) {
    const saved=P.get(prefix+id), live=memory.get(id);
    return live && (!saved || live.revision>saved.revision) ? live : saved;
  }
  function records() {
    const ids = new Set(memory.keys());
    try {
      for (let i=0; i<localStorage.length; i++) {
        const k=localStorage.key(i);
        if (k?.startsWith(prefix)) ids.add(k.slice(prefix.length));
      }
    } catch {}
    return [...ids].map(read).filter(Boolean).sort((a,b)=>a.at-b.at || a.id.localeCompare(b.id));
  }
  function store(row) {
    row.revision=(row.revision||0)+1;
    memory.set(row.id,row);
    try { localStorage.setItem(prefix+row.id,JSON.stringify(row)); } catch {}
    if (row.source==='human') window.PVShare?.round?.(row);
  }
  const prefKey = game => P.key('promptville.difficulty.'+game);
  const choices = {};
  const choice = game => choices[game] || P.get(prefKey(game)) || 'Automatic';
  function automatic(game) {
    let level='Beginner', clean=0;
    for (const r of records().filter(r=>r.game===game && r.source===source)) {
      if (r.misses>=2) {level='Beginner'; clean=0;}
      else if (r.done && !r.help && !r.misses) {if (++clean>=2) level='Harder';}
      else if (r.first!==null) clean=0;
    }
    return level;
  }
  const next = game => choice(game)==='Automatic' ? automatic(game) : choice(game);
  function set(game, value) {
    if (!Object.hasOwn(games,game) || !['Automatic',...levels].includes(value)) return;
    choices[game]=value;
    try {localStorage.setItem(prefKey(game),JSON.stringify(value));} catch {}
    const level=next(game);
    for (const r of records()) {
      if (!r.done && !Object.keys(r.steps).length && r.game===game && r.source===source && r.level!==level) {
        r.level=level;store(r);
      }
    }
  }
  function start(owner,game,legacy=false) {
    if (owner.roundId || legacy) return;
    const id=P.token();
    owner.roundId=id;
    store({v:1,id,source,game,shareVisit:window.PVShare?.currentVisit()||null,level:next(game),at:Date.now(),first:null,steps:{},misses:0,help:false,done:false});
  }
  function change(owner,update) {
    const r=read(owner?.roundId);
    if (!r || r.done || r.source!==source) return;
    update(r);store(r);
  }
  function attempt(owner,part,advance) {
    change(owner,r=>{
      if (!Object.hasOwn(steps[r.game],part)) return;
      const pair=r.steps[part] ||= [0,0];
      pair[1]++;
      if (!advance) {pair[0]++;r.misses++;}
      if (r.first===null && (r.game!=='pizza' || ['compare','pick'].includes(part))) {
        r.first=Number(advance);
        const earlier=records().find(old=>old.id!==r.id && old.at<=r.at && old.source===r.source &&
          old.game===r.game && old.level===r.level && old.first!==null);
        r.baseline=earlier?.first ?? null;
      }
    });
  }
  function clear() {
    for (const r of records()) {try {localStorage.removeItem(prefix+r.id);}catch{}}
    memory.clear();
    for (const game of Object.keys(games)) {
      delete choices[game]; try {localStorage.removeItem(prefKey(game));}catch{}
    }
  }
  const level=(owner,game)=>read(owner?.roundId)?.level || next(game);
  const label=(owner,game)=>(choice(game)==='Automatic'?'Automatic · ':'This round · ')+level(owner,game);
  window.PVRounds = {level,label,games,levels,steps,choice,next,set,start,attempt,records,clear,
    help:owner=>change(owner,r=>{r.help=true;}),
    finish:owner=>change(owner,r=>{r.done=true;})};
})();
