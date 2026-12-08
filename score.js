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
    hush();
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
  // Original eight-bar themes. Each row is a bass note, two harmony notes,
  // then eighth-note melody slots. Zero rests, -1 sustains the previous pitch.
  const themes={
    invite:{title:'Save Me a Slice',bpm:104,notes:[
      [48,64,67,76,79,84,-1,81,79],[43,62,67,74,-1,71,74,79,-1],
      [45,60,64,76,79,84,-1,88,84],[41,60,65,81,-1,-1,0,79,77],
      [48,64,67,76,79,84,-1,81,79],[40,59,64,83,-1,79,76,-1,0],
      [41,60,65,77,81,79,-1,74,71],[48,64,67,72,-1,-1,0,67,71]]},
    poster:{title:'Heart Cookies',bpm:114,notes:[
      [43,59,62,79,0,76,74,71,-1,74,0],[48,60,64,76,0,79,81,79,-1,0,0],
      [43,59,62,79,0,76,74,71,-1,74,0],[50,61,66,81,-1,78,74,0,74,76,78],
      [47,62,67,79,83,86,-1,83,0,79,0],[48,60,64,81,0,79,76,72,-1,76,0],
      [50,62,66,74,78,81,0,83,81,78,74],[43,59,62,79,-1,-1,0,0,71,74,76]]},
    pizza:{title:'A Little More Than Half',bpm:88,notes:[
      [50,65,69,69,74,77,-1,76,74,0,69],[48,64,67,72,-1,76,79,-1,76,72,0],
      [46,62,65,70,74,77,-1,81,77,0,74],[45,61,64,76,-1,-1,0,73,74,76,0],
      [50,65,69,69,74,77,-1,76,74,0,81],[43,58,62,82,-1,81,79,74,-1,0,70],
      [45,61,64,69,73,76,-1,79,77,76,73],[50,65,69,74,-1,-1,-1,0,0,65,67]]},
    picnic:{title:'Under the Apple Tree',bpm:126,notes:[
      [41,60,65,77,81,84,81,-1,77],[46,62,65,82,-1,79,77,-1,0],
      [41,60,65,77,81,84,89,-1,84],[48,64,67,79,-1,-1,0,76,79],
      [50,65,69,81,84,86,84,-1,81],[46,62,65,82,81,77,74,-1,0],
      [48,64,67,76,79,82,84,82,79],[41,60,65,77,-1,-1,0,72,76]]}
  };
  let theme;
  function flute(out,key,t,d,level){
    const hz=440*2**((key-69)/12),env=ctx.createGain();
    env.connect(out);env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(level,t+.044);
    env.gain.linearRampToValueAtTime(level*.76,t+d*.79);
    env.gain.exponentialRampToValueAtTime(.0001,t+d+.08);
    const vibrato=ctx.createOscillator(),depth=ctx.createGain();
    vibrato.frequency.value=5.1;depth.gain.setValueAtTime(0,t);
    depth.gain.linearRampToValueAtTime(2.4,t+Math.min(.38,d));
    vibrato.connect(depth);vibrato.start(t);vibrato.stop(t+d+.1);
    for(const [ratio,amp] of [[1,1],[2,.095],[3,.025]]){
      const o=ctx.createOscillator(),g=ctx.createGain();g.gain.value=amp;
      o.frequency.setValueAtTime(hz*ratio*.977,t);o.frequency.exponentialRampToValueAtTime(hz*ratio,t+.042);
      depth.connect(o.frequency);o.connect(g).connect(env);o.start(t);o.stop(t+d+.1);
    }
  }
  function schedule(){
    if(!bed)return;
    next=Math.max(next,ctx.currentTime+.025);
    while(next<ctx.currentTime+1){
      const {notes,bpm}=themes[theme],u=30/bpm,i=bar%8,variation=Math.floor(bar/8)%3;
      const [bass,a,b,...mel]=notes[i],n=mel.length;
      pluck(bed,bass,next,u*4,.16);
      pluck(bed,a,next+u*2,u*2.8,.084);
      pluck(bed,b,next+u*4,u*2,.073);
      if(n===8)pluck(bed,a,next+u*6,u*2,.051);
      if(variation===1||theme==='picnic')pluck(bed,bass+12,next+u*3,u*1.4,.075);
      for(let j=0;j<n;j++){
        if(mel[j]<=0)continue;
        let len=1;while(mel[j+len]===-1)len++;
        const t=next+j*u+(theme==='poster'&&j%2?.039:0);
        if((variation===2&&i<4)||i===3||i===7)pluck(bed,mel[j],t,u*len+.35,.105);
        else flute(bed,mel[j],t,u*len*.91,.105);
      }
      next+=n*u;bar++;
    }
  }
  function stopMusic(){
    clearInterval(timer);theme=null;
    if(!bed)return;
    const old=bed;bed=null;old.gain.setTargetAtTime(0,ctx.currentTime,.035);
    setTimeout(()=>old.disconnect(),240);
    clearTimeout(cleanup);cleanup=setTimeout(stop,4500);
  }
  function music(id){
    if(!themes[id])return stopMusic();
    try{
      if(bed&&theme===id){if(ctx.state!=='running')ctx.resume().catch(()=>{});return;}
      stopMusic();start();theme=id;bed=ctx.createGain();bed.gain.value=.56;bed.connect(bus);
      bar=0;next=ctx.currentTime+.05;schedule();timer=setInterval(schedule,420);
    }catch{stop();}
  }
  // Short pitched vowel sounds. Two resonances give each neighbor a distinct voice.
  let voice;
  function hush(){
    if(!voice)return;
    const v=voice;voice=null;
    v.gain.setTargetAtTime(0,v.context.currentTime,.008);
    setTimeout(()=>v.disconnect(),60);
  }
  function speak(name,beats){
    try{
      hush();start();
      if(ctx.state==='suspended'&&!navigator.userActivation?.hasBeenActive)return false;
      const [pitch,low,high]={Rose:[177,485,1230],Biscuit:[248,650,1670],Mia:[325,800,2100]}[name];
      voice=ctx.createGain();voice.connect(bus);
      const t=ctx.currentTime+.035;
      beats.forEach(({at,accent},i)=>{
        const begin=t+at, len=.075+(i%3)*.014;
        const hz=pitch*2**(([0,2,-1,4,1,-2,0,3][i%8]+accent)/12);
        const gain=ctx.createGain();gain.connect(voice);
        gain.gain.setValueAtTime(0,begin);gain.gain.linearRampToValueAtTime(.19,begin+.009);
        gain.gain.exponentialRampToValueAtTime(.001,begin+len);
        const o=ctx.createOscillator();o.type='triangle';
        o.frequency.setValueAtTime(hz*.91,begin);o.frequency.exponentialRampToValueAtTime(hz*1.06,begin+.026);
        o.frequency.exponentialRampToValueAtTime(hz*.97,begin+len);
        o.connect(gain);
        for(const freq of [low*(1+.15*(i%3)),high]){
          const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=2.1;
          o.connect(f).connect(gain);
        }
        o.start(begin);o.stop(begin+len+.01);
      });
      if(!bed)cleanup=setTimeout(stop,Math.max(3600,1000*(beats.at(-1)?.at||0)+650));
      return true;
    }catch{hush();return false;}
  }
  return {cue,music,stop,stopMusic,speak,hush,track:()=>bed?themes[theme]?.title:null};
})();
