(() => {
  'use strict';
  const R=window.PVRounds;
  const modes={ordinary:'Ordinary first tries',recovery:'Recovery after a planned mistake',legacy:'Earlier mixed tests'};
  const bit=x=>x===0||x===1;
  const count=x=>Number.isSafeInteger(x)&&x>=0;
  // The input is one observation per round, never one row per render or reload.
  function observations(rows,source) {
    const unique=new Map();
    for(const r of rows || []) {
      if(!r || r.v!==1 || r.source!==source || typeof r.id!=='string' || !r.id ||
        !Object.hasOwn(R.games,r.game) || !R.levels.includes(r.level) ||
        typeof r.done!=='boolean' || !(r.first===null||bit(r.first)) ||
        !r.steps || typeof r.steps!=='object' || Array.isArray(r.steps) ||
        (source==='ai' && (typeof r.observation!=='string'||!r.observation.trim() ||
          (r.mode!==undefined && !['ordinary','recovery'].includes(r.mode)) ||
          (r.mode==='recovery' && r.first!==0)))) continue;
      if(!Object.entries(r.steps).every(([step,v])=>Object.hasOwn(R.steps[r.game],step) &&
        Array.isArray(v)&&v.length===2&&v.every(count)&&v[0]<=v[1])) continue;
      const pairs=Object.entries(r.steps).filter(([key])=>r.game!=='pizza'||['compare','pick'].includes(key));
      const tries=pairs.reduce((n,[,val])=>n+val[1],0);
      if((r.first===null)!==(tries===0) || (r.done && !tries) ||
        (r.mode==='recovery' && (!pairs.some(([,v])=>v[0]) || (r.done && !pairs.some(([,v])=>v[1]>v[0])))) ||
        (r.baseline!=null && (!bit(r.baseline)||r.first===null)))continue;
      if (!unique.has(r.id)) unique.set(r.id,r);
    }
    return [...unique.values()];
  }
  function ratio(label,n,d) {
    return '<p>'+label+' · '+(d?n+' of '+d+' ('+Math.round(100*n/d)+'%)':'No scored tries yet')+
      (d?'<meter aria-label="'+label+'" min="0" max="'+d+'" value="'+n+'"></meter>':'')+'</p>';
  }
  function summary(rows) {
    const s={starts:rows.length,finishes:0,first:0,scored:0,paired:0,before:0,later:0,steps:{}};
    for(const r of rows){
      if(r.done)s.finishes++;
      if(bit(r.first)){s.first+=r.first;s.scored++;}
      if(bit(r.baseline)&&bit(r.first)){s.paired++;s.before+=r.baseline;s.later+=r.first;}
      for(const [step,[errors,tries]] of Object.entries(r.steps)){
        const pair=s.steps[step]||=[0,0];pair[0]+=errors;pair[1]+=tries;
      }
    }
    return s;
  }
  function validSummary(game,s) {
    return s && ['starts','finishes','scored','first','paired','before','later'].every(k=>count(s[k])) &&
      s.finishes<=s.starts && s.scored<=s.starts && s.first<=s.scored && s.paired<=s.scored &&
      s.before<=s.paired && s.later<=s.paired && s.steps && typeof s.steps==='object' &&
      Object.entries(s.steps).every(([k,p])=>Object.hasOwn(R.steps[game],k) && Array.isArray(p) &&
        p.length===2 && p.every(count) && p[0]<=p[1]);
  }
  function graphs(humans,ai,title,shared={}) {
    const buckets=[], totals=[{starts:0,finishes:0},{starts:0,finishes:0}];
    for(const [game,name] of Object.entries(R.games))for(const level of R.levels){
      const match=r=>r.game===game&&r.level===level;
      const bucket=shared[game+'.'+level];
      const h=validSummary(game,bucket)?bucket:summary(humans.filter(match));
      const matched=ai.filter(match), a=summary(matched);
      if(!h.starts && !a.starts)continue;
      [h,a].forEach((s,i)=>{totals[i].starts+=s.starts;totals[i].finishes+=s.finishes;});
      let body='';
      if(!h.starts)body+='<p>No comparable human rounds yet.</p>';
      else {
        const s=h;
        const mistakes=Object.entries(s.steps).map(([key,[n,d]])=>ratio(R.steps[game][key]+' · mistakes',n,d)).join('');
        body+='<h4>Human play</h4>'+ratio('Rounds finished out of rounds started',s.finishes,s.starts)+
          ratio('First scored try moved forward',s.first,s.scored)+mistakes+
          (s.paired?'<p>Each repeat is paired with that player’s first scored round here.</p>'+
            ratio('First round in each pair · first try moved forward',s.before,s.paired)+
            ratio('Repeat round · first try moved forward',s.later,s.paired):
            '<p>Too few repeat rounds to show a change.</p>');
      }
      if(!a.starts)body+='<p>No comparable AI runs yet.</p>';
      else body+='<h4>Recorded AI play</h4>';
      for(const [mode,label] of Object.entries(modes)){
        const s=summary(matched.filter(r=>(r.mode??'legacy')===mode));
        if(!s.starts)continue;
        body+='<p><strong>'+label+'</strong></p>';
        if(mode==='recovery'){
          body+=ratio('Finished after the planned miss',s.finishes,s.starts);
        }else{
          if(mode==='legacy')body+='<p>These tests mixed regular play and deliberate mistakes.</p>';
          body+=ratio('Rounds finished out of rounds started',s.finishes,s.starts)+ratio('First scored try moved forward',s.first,s.scored);
        }
        body+=Object.entries(s.steps).map(([key,[n,d]])=>ratio(R.steps[game][key]+(mode==='recovery'?' · misses including the planned start':' · misses'),n,d)).join('');
      }
      buckets.push('<details'+(buckets.length?'':' open')+'><summary>'+name+' · '+level+' ('+h.starts+' human, '+a.starts+' AI)</summary>'+body+'</details>');
    }
    const overview=totals.map((s,i)=>s.starts?ratio((i?'AI':'Human')+' rounds finished',s.finishes,s.starts):'<p>No '+(i?'AI':'human')+' rounds in this group yet.</p>').join('');
    return '<section class="round-chart"><h2>'+title+'</h2>'+overview+'<p>Open a lesson below to compare the same difficulty. Each count is a round, so one player can appear more than once.</p><p>A start means a new round was opened. Pizza’s first scored try is its first comparison. Drawing steps have separate mistake counts. Each round can finish once. A mistake is a scored try that did not move the task forward. Help requests are excluded from scored tries.</p>'+
      (buckets.join('')||'<p>No measured rounds yet.</p><p>No comparable AI runs yet.</p>')+'</section>';
  }
  const recordedAI=()=>observations(window.PVRecordedAI,'ai');
  function personal() {
    const mine=observations(R.records(),'human');
    const matched=recordedAI().filter(a=>mine.some(h=>h.game===a.game&&h.level===a.level));
    return graphs(mine,matched,'Player '+(window.PVPlayer.ids.indexOf(window.PVPlayer.id)+1)+' · rounds on this device');
  }
  window.PVCharts={observations,summary,graphs,recordedAI,personal,modes};
})();
