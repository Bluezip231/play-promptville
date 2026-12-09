// Each row is a week of counts. No chat, names or free text enter a report.
(() => {
  const stages = ['Starting an invitation','Party details','Checking the invitation','Making a poster','Changing a poster'];
  const tips = [
    ['What do you want to make, and who is it for?', 'Try “Make a birthday invite for Biscuit.”'],
    ['Read Rose’s note. Which detail did Haven just ask for?', 'Try “It’s for Biscuit, Saturday at 3 PM at Rose’s Diner.”'],
    ['Compare the name, day, time and place with Rose’s note. Ask for just the change you need.', 'Try “Make it for Biscuit, Saturday at 3 PM at Rose’s Diner.”'],
    ['What could Rose hang in the park to tell people about the sale?', 'Try “Make a bake sale poster for Saturday at 10 AM.”'],
    ['Imagine reading it from across the park. What would you change?', 'Try “Make the words bigger.” Or ask for a different color.']
  ];
  // Starts, goals reached, three ratings, then stalls and two (tries, wins) pairs per stage.
  const blank = () => Array(5+5*stages.length+6).fill(0);
  function week(now=new Date()) {
    const d=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()));
    d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
    return d.toISOString().slice(0,10);
  }
  function row(report) {
    return report.weeks[week()] ||= blank();
  }
  function sum(rows) {
    return rows.reduce((a,r)=>a.map((x,i)=>x+r[i]),blank());
  }
  function total(reports) { return sum(reports.flatMap(r=>Object.values(r.weeks))); }
  // UCB1 tries each hint before trading off success and uncertainty.
  function choose(counts,s) {
    return chooseHint(counts.slice(6+s*5),s);
  }
  function chooseHint([n,w,m,v],stage) {
    if(!n&&!m)return globalThis.PVShare?.first(stage)||0;
    if(!n || !m) return n ? 1 : 0;
    const score=(tries,wins)=>wins/tries+Math.sqrt(2*Math.log(n+m)/tries);
    return Number(score(m,v)>score(n,w));
  }
  const norm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  function readablePoster(r){
    const p=r?.state?.poster;
    return !!p && !r.state.ask && p.size===2 && p.day==='Saturday' && p.time==='10 AM';
  }
  function posterScore(r){
    const p=r?.state?.poster;
    return p ? 1+p.size+Number(p.day==='Saturday')+Number(p.time==='10 AM')+Number(!r.state.ask) : 0;
  }
  function correct(r) {
    return ['biscuit','saturday','3pm','rosesdiner'].map((x,i)=>norm(r?.state.facts?.[['person','day','time','place'][i]])===x).filter(Boolean).length;
  }
  function stage(bake,r) {
    if(bake) return r?.state.poster ? 4 : 3;
    return r?.card ? 2 : r?.state.ask || r?.state.facts && Object.keys(r.state.facts).length ? 1 : 0;
  }
  function record(local,pool,c,r) {
    const bake=c.story==='bake', prev=c.turns.at(-1)?.result, s=stage(bake,prev), counts=row(local);
    if(!c.startedWeek){ c.startedWeek=week(); counts[0]++; }
    const goal=bake ? readablePoster(r) : r.ready;
    const progress=bake ? r.kind==='poster' && posterScore(r)>posterScore(prev) : r.ready || correct(r)>correct(prev) || (s===0 && r.kind==='clarify' && !!r.state.ask);
    if(r.kind!=='hint')globalThis.PVShare?.send(c.coach?.seen?c.coach.s:s,'turn',goal?2:progress?1:0,c.coach?.seen?c.coach.arm:-1);
    if(c.coach?.seen && r.kind!=='hint'){
      const i=6+c.coach.s*5+c.coach.arm*2;
      counts[i]++; if(progress) counts[i+1]++;
    }
    if(r.card) ['person','day','time','place'].forEach((k,i)=>{
      if(norm(r.card[k])!==['biscuit','saturday','3pm','rosesdiner'][i]) counts[30+i]++;
    });
    if(r.kind==='miss') counts[34]++;
    if(bake && r.kind==='same') counts[35]++;
    if(goal && !c.reached){local.weeks[c.startedWeek][1]++;c.reached=true;}
    c.streak=progress ? Math.max(0,c.streak||0)+1 : 0;
    if(!progress) counts[5+s*5]++;
    const next=stage(bake,r);
    if(goal || (c.reached && progress)) c.coach=null;
    else if(!progress || c.streak<2) {
      if(!c.coach || r.kind!=='hint') c.coach={s:next,arm:choose(total([local,...pool]),next)};
    } else c.coach=null;
  }
  function parse(raw){
    if(raw.length>24000) throw Error();
    const r=JSON.parse(atob(raw));
    if(r.v!==1 || !/^[a-f0-9]{24}$/.test(r.id) || typeof r.id!=='string' || !Number.isSafeInteger(r.rev)||r.rev<0|| !r.weeks || Array.isArray(r.weeks)||typeof r.weeks!=='object') throw Error();
    for(const [d,a] of Object.entries(r.weeks)){
      if(!/^\d{4}-\d\d-\d\d$/.test(d)||!Array.isArray(a)||a.length!==blank().length||!a.every(x=>Number.isInteger(x)&&x>=0&&x<=1000000)||a[1]>a[0]) throw Error();
      for(let i=6;i<30;i+=5) if(a[i+1]>a[i]||a[i+3]>a[i+2]) throw Error();
    }
    const clean={v:1,id:r.id,rev:r.rev,weeks:r.weeks};
    if(r.homework!==undefined){
      if(!Array.isArray(r.homework)||r.homework.length!==4||!r.homework.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9))throw Error('Invalid homework totals');
      clean.homework=r.homework;
    }
    return clean;
  }
  const api={readablePoster,stages,tips,row,week,sum,total,choose,chooseHint,record,parse,blank};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  else window.PVLearn=api;
})();
