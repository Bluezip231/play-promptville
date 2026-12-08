// “Saturday on Main Street” — eight bars in F, with a lilting offbeat.
// Schedule on the audio clock so the tune stays steady during screen changes.
window.TownMusic = (() => {
  let active;
  function stop() {
    const old = active;
    active = null;
    if (!old) return;
    const {ctx, master} = old;
    master.gain.setTargetAtTime(0,ctx.currentTime,.065);
    setTimeout(()=>ctx.close().catch(()=>{}),380);
  }
  async function play(done) {
    stop();
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain();
    master.gain.value=.65;
    master.connect(ctx.destination);
    const session=active={ctx,master};
    await ctx.resume();
    if(active!==session) return;
    const beat=60/101, start=ctx.currentTime+.05;
    const chords=[[41,57,60,65],[45,57,62,65],[46,58,62,65],[48,55,60,64],
                  [41,57,60,65],[43,58,62,65],[48,55,60,64],[41,57,60,65]];
    const melody=[[69,72,74,72,69],[65,69,72,69,67],[70,74,77,76,74],[72,67,64,67,0],
                  [69,72,74,77,76],[74,70,67,69,70],[72,69,67,64,67],[65,0,0,0,0]];
    function note(key,t,length,volume,partials) {
      if(!key)return;
      const at=start+t*beat, end=at+length*beat;
      for(const [ratio,level] of partials){
        const osc=ctx.createOscillator(), env=ctx.createGain();
        osc.frequency.value=440*2**((key-69)/12)*ratio;
        env.gain.setValueAtTime(0,at);
        env.gain.linearRampToValueAtTime(volume*level,at+.025);
        env.gain.exponentialRampToValueAtTime(.00001,end);
        osc.connect(env).connect(master);osc.start(at);osc.stop(end+.01);
      }
    }
    const strings=[[1,1],[2,.27],[3,.09]], keys=[[1,1],[2.003,.19],[3.01,.055]];
    chords.forEach(([bass,a,b,c],i)=>{
      const t=i*4;
      note(bass,t,4,.18,strings);
      if(i<7)note(bass+7,t+2,2.7,.11,strings);
      [a,b,c,b,a,c].forEach((n,j)=>note(n,t+[0,.64,1,1.64,2.64,3][j],2.8,.07,strings));
      melody[i].forEach((n,j)=>note(n,t+[0,.65,1,2,3][j],i===7?6:3.2,.18,keys));
    });
    setTimeout(()=>{if(active===session){stop();done();}},(34*beat+.1)*1000);
  }
  return {play,stop};
})();
