// Original short tunes and a quiet optional waltz. All notes are made locally.
window.GameScore=(()=>{
  let ctx,bus,bed,timer,bar=0,next=0,cleanup;
  const tunes={
    talk:[67,72],think:[65,62],idea:[69,72,77],reply:[60,67],paper:[72,76,79],
    sleepy:[60,57,53,48],guests:[65,69,72,77],slice:[60,65,69],
    birthday:[65,69,72,0,74,72,69,72,77],
    poster:[60,65,69,72,0,69,74,77],
    pizza:[69,72,74,0,72,69,65,77],
    picnic:[65,72,69,74,0,76,77,81,77]
  };
  function start(){
    if(!ctx){
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      bus=ctx.createGain();bus.gain.value=.52;bus.connect(ctx.destination);
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
    clearTimeout(cleanup);
  }
  function pluck(out,key,at,duration,level){
    const gain=ctx.createGain();gain.connect(out);
    gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level,at+.016);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    for(const [ratio,amp] of [[1,1],[2.002,.19],[3,.045]]){
      const o=ctx.createOscillator(),g=ctx.createGain();g.gain.value=amp;
      o.frequency.value=440*2**((key-69)/12)*ratio;
      o.connect(g).connect(gain);o.start(at);o.stop(at+duration+.01);
    }
  }
  function stop(){
    clearInterval(timer);clearTimeout(cleanup);bed=null;
    if(!ctx)return;
    const old=ctx;bus.gain.setTargetAtTime(0,old.currentTime,.025);
    ctx=null;setTimeout(()=>old.close().catch(()=>{}),180);
  }
  function cue(kind){
    try{
      start();
      const notes=tunes[kind],win=notes.length>5,t=ctx.currentTime+.015;
      notes.forEach((k,i)=>{if(k)pluck(bus,k,t+i*(win?.165:.096),i===notes.length-1?1.25:.46,win?.19:.12);});
      if(win){
        [41,48,53].forEach((k,i)=>pluck(bus,k,t+i*.49,1.2,.15));
        [57,60,65].forEach((k,i)=>pluck(bus,k,t+(notes.length-1)*.165+i*.04,1.55,.095));
      }
      if(!bed)cleanup=setTimeout(stop,3500);
    }catch{stop();}
  }
  // “Pie on the Windowsill” alternates a picked accompaniment with short answers.
  const bars=[[41,57,60,72],[48,55,64,69],[50,57,65,65],[46,53,62,0],
    [43,58,62,70],[48,55,64,67],[41,57,60,65],[41,57,60,0],
    [46,53,62,74],[45,53,60,72],[43,58,62,69],[48,55,64,0],
    [50,57,65,69],[46,53,62,70],[48,55,64,67],[41,57,60,65]];
  function schedule(){
    if(!bed)return;
    next=Math.max(next,ctx.currentTime+.02);
    while(next<ctx.currentTime+1.6){
      const [bass,a,b,m]=bars[bar++%bars.length];
      pluck(bed,bass,next,2,.09);pluck(bed,a,next+.66,1.4,.054);pluck(bed,b,next+1.32,1.4,.05);
      if(m)pluck(bed,m,next+.06,2.5,.045);
      next+=1.98;
    }
  }
  function music(){
    try{start();if(bed)return;bed=ctx.createGain();bed.connect(bus);next=ctx.currentTime+.05;bar=0;schedule();timer=setInterval(schedule,650);}
    catch{stop();}
  }
  return {cue,music,stop};
})();
