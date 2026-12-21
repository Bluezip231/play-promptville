(() => {
  'use strict';
  const F=window.PVPizza, H=window.PVHistory, G=window.PVGameHelp;
  const chatFields = ['draft','reply','lastPrompt','feedback'];
  function startPicnic() { H.edit(data.round, chatFields, () => F.startPicnic(data)); }
  const $=s=>document.querySelector(s);
  const R=window.PVRounds, key=window.PVPlayer.key('promptville.pizza.v1');
  let data=F.initial();
  function read(){
    try {
      const saved=JSON.parse(localStorage.getItem(key));
      if(saved?.round && F.questions[saved.round.index] && Array.isArray(saved.outcomes) && Array.isArray(saved.counts)) {
        data={...F.initial(), ...saved};
        const r=data.round;
        if (r.phase==='picnic' && r.lastPrompt && !r.hint && r.drawing===undefined) {
          const result=F.picnicResponse(r.lastPrompt);
          Object.assign(r,{reply:result.reply, feedback:result.feedback, drawing:!!result.drawing, cups:!!result.cups});
        }
      }
    } catch { /* Play in memory when storage is unavailable. */ }
  }
  function save(){
    try {localStorage.setItem(key,JSON.stringify({...data, round:H.stored(data.round), otherRound:data.otherRound && H.stored(data.otherRound)}));}
    catch {$('#pizza-storage').hidden=false;}
  }
  // Keep one round per game. Older saves have only the active round.
  function select(picnic){
    if((data.round.phase==='picnic')===picnic)return;
    const old=data.round;
    data.round=data.otherRound||F.newRound(old.index);
    data.otherRound=old;
    if(picnic&&data.round.phase!=='picnic')startPicnic();
  }
  function enterRound(){
    const r=data.round, picnic=r.phase==='picnic';
    R.start(r,picnic?'picnic':'pizza',!!(r.pieces||r.lastPrompt||r.picnicComplete||['practice','done'].includes(r.phase)));
  }
  function choosePair(){
    const r=data.round;
    if(!r.roundId || r.pairChosen) return;
    const harder=R.level(r,'pizza')==='Harder';
    const shown=(r.pair||[]).map(([n,d])=>n/d);
    const candidates=harder?[3,4]:[0,1,2];
    const available=candidates.filter(i=>!F.questions[i].choices.every(s=>{
      const [n,d]=s.split('/').map(Number);return shown.includes(n/d);
    }));
    r.index=available.includes(r.index)?r.index:available[0]??r.index;
    r.pairChosen=true;
  }
  function route(picnic){
    history.replaceState(null,'',location.pathname+location.search+(picnic?'#picnic':'#fractions'));
    document.title=(picnic?'Mia’s picnic':'Pizza fractions')+' · Promptville';
  }
  read();
  const root=$('#pizza-game'), field=$('#pizza-input'), reply=$('#pizza-reply');
  const section=$('#pizza-scroll'), board=$('#pizza-board'), message=$('#pizza-message');
  const tau=Math.PI*2;
  function disk(ctx,x,y,r,fill,stroke,width=1){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function plate(n,d,cuts){
    const figure=document.createElement('figure'), canvas=document.createElement('canvas');
    canvas.width=360;canvas.height=340;canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');ctx.translate(180,165);
    disk(ctx,2,6,148,'#9e7152');
    disk(ctx,0,0,148,'#f8eed3','#214e4b',4);
    disk(ctx,0,0,137,'#fff8e4','#698b78',2.8);
    disk(ctx,0,0,119,'#eee2c3','#987e55',2);
    // Tiny stippled marks give the board and baked crust a printed texture.
    let seed=937;
    function rand(){seed=seed*16807%2147483647;return seed/2147483647;}
    ctx.save();ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,120,-Math.PI/2,-Math.PI/2+tau*n/d);ctx.closePath();ctx.clip();
    disk(ctx,0,0,119,'#d8974c','#673f2a',3);
    disk(ctx,0,0,107,'#c95b38','#a45a31',3);
    disk(ctx,0,0,101,'#ffd379');
    for(let i=0;i<1050;i++){
      const a=rand()*tau, r=Math.sqrt(rand())*119;
      disk(ctx,r*Math.cos(a),r*Math.sin(a),rand()*1.7+.4,i%3?'#8344293d':'#ffecc088');
    }
    for(const [x,y] of [[-30,-72],[44,-64],[78,-12],[54,53],[-8,77],[-67,40],[-69,-23],[0,-10]]){
      disk(ctx,x,y,13,'#b6432f','#803b27',2);
      disk(ctx,x-4,y-4,2,'#db8b5b');disk(ctx,x+3,y+5,2.2,'#e99e6c');
      ctx.save();ctx.translate(x+12,y+15);ctx.rotate(x*.12);
      ctx.beginPath();ctx.ellipse(0,0,7,2.8,0,0,tau);ctx.fillStyle='#58724b';ctx.fill();ctx.restore();
    }
    ctx.restore();
    for(let i=0;cuts>1 && i<cuts;i++){
      const a=tau*i/cuts-Math.PI/2;
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*119,Math.sin(a)*119);
      ctx.strokeStyle='#70563e';ctx.lineWidth=cuts>16?1.8:2.8;ctx.stroke();
    }
    const caption=document.createElement('figcaption');
    caption.textContent=n===d?'One whole pizza':n+'/'+d+' of a pizza';
    figure.append(canvas,caption);
    figure.setAttribute('aria-label',caption.textContent+', cut into '+cuts+' equal '+(cuts===1?'piece':'pieces'));
    return figure;
  }
  const observer=new IntersectionObserver(entries=>{
    const r=data.round;
    if(!root.hidden && (r.phase==='practice'||r.phase==='picnic') && r.hint && !r.hint.seen && entries.some(e=>e.isIntersecting && e.intersectionRatio>=0.5)){
      R.help(r);r.hint.seen=true;r.helped=true;save();
    }
  },{root:section,threshold:0.5});
  // The existing homework totals track help a player chooses to use.
  $('#pizza-coach').addEventListener('toggle', e => {
    if (e.target.open && ['practice','picnic'].includes(data.round.phase)) {
      R.help(data.round);data.round.helped = true;
      save();
    }
  }, true);
  function render(scroll=false){
    observer.disconnect();
    const r=data.round, q=F.questions[r.index], lesson=r.phase==='lesson', done=r.phase==='done';
    const picnic=r.phase==='picnic', practice=r.phase==='practice';
    const counting=practice && r.checkCount;
    const showingHint = r.hint && r.reply===(picnic?F.picnicHints:F.hints(q))[r.hint.arm];
    $('#pizza-note').textContent=picnic?'I set two plates on one side of my blanket and two on the other. Each plate needs a cup. I want to do the counting myself!':lesson?F.original:'Which is the larger share of a same-size pizza?';
    $('#pizza-who').textContent=picnic?'Mia asks':lesson?'Your grandkid asks':'Your turn';
    $('#pizza-title').textContent=picnic?'Mia’s picnic':lesson?'Pizza fractions':done?'Problem solved':'Try one yourself';
    $('#pizza-directions').textContent=picnic ? 'Ask Haven to give Mia a clue. Leave the number of cups for her to figure out.' : lesson
      ? (r.pieces ? (r.pair.length===1 ? 'Look at the shaded part. Next, try comparing two shares.' : !r.cut && r.pair[0][1]!==r.pair[1][1] ? 'These slices are different sizes. Compare the shaded areas. Then tap Next to try one yourself.' : 'Count the shaded slices of the same size. Then tap Next to try one yourself.') : 'Ask Haven to draw two pizza shares. Use different fractions so your grandkid can solve the homework.')
      : 'Count the colored slices. Which share is larger?';
    if(picnic) $('#pizza-directions').textContent=R.level(r,'picnic')==='Harder'?
      'Write a request that lets Mia work out the answer herself.':'Type a prompt for Haven. Ask for a clue or a drawing so Mia can count.';
    if(counting){
      $('#pizza-title').textContent='Check your pick';
      $('#pizza-note').textContent='How many colored slices are on the '+q.answer+' pizza?';
      $('#pizza-who').textContent='Mia asks';
      $('#pizza-directions').textContent='Type the number of colored slices on the '+q.answer+' plate.';
    }
    $('#pizza-level').textContent=R.label(r,picnic?'picnic':'pizza');
    $('#pizza-directions').hidden=done || (practice && showingHint) || (picnic && !!r.feedback);
    board.replaceChildren();
    if(lesson) {
      const pair=r.pieces?r.pair:[[1,1]];
      for(const [n,d] of pair) board.append(plate(n,d,r.cut||d));
    }
    if(r.phase==='practice') {
      const cuts = q.cuts || (q.example==='eight' ? 8 : 10);
      for(const choice of q.choices) {
        const [n,d]=choice.split('/').map(Number);
        const figure=plate(n,d,cuts);
        if (counting && choice===q.answer) {
          figure.classList.add('count-this');
          // Provide the same countable sequence to nonvisual players.
          figure.setAttribute('aria-label',choice+' pizza, '+cuts+' equal slices. Count the colored slices.');
          const slices=document.createElement('span');
          slices.className='count-by-ear';
          slices.textContent=Array.from({length:cuts},(_,i)=>i<n*cuts/d?'colored':'plain').join(', ')+'.';
          figure.append(slices);
        }
        board.append(figure);
      }
    }
    const ending=done?'pizzaEnd':picnic&&r.picnicComplete?'picnicEnd':'';
    const family=$('#family-ending');
    family.innerHTML=ending?Storybook.markup(ending):'';
    if(ending)Storybook.line(family.firstElementChild);
    board.hidden=done||picnic;
    board.classList.toggle('single',board.childElementCount===1);
    const picks=$('#pizza-picks');picks.replaceChildren();picks.hidden=!practice||!!counting;
    if(practice&&!counting) for(const choice of q.choices){
      const b=document.createElement('button');b.type='button';b.className='plain';b.textContent=choice;b.onclick=()=>send(choice);picks.append(b);
    }
    $('#pizza-next').hidden=!lesson || !r.pieces;
    $('#pizza-hint').hidden=lesson||done;
    $('#picnic-prompt').textContent=picnic?r.lastPrompt:'';
    $('#picnic-prompt').hidden=!picnic || !r.lastPrompt;
    $('#picnic-feedback').textContent=picnic?r.feedback:'';
    $('#picnic-feedback').hidden=!picnic || !r.feedback;
    $('#picnic-start').hidden=!done && !(picnic && r.picnicComplete);
    $('#picnic-start').textContent=done?'Help Mia pack a picnic':'Try the picnic again';
    $('#picnic-revise').hidden=!picnic || !r.lastPrompt;
    $('#pizza-replay').hidden=!done && !(picnic && r.picnicComplete);
    $('.pizza-actions [data-action="confusion"]').hidden=!(r.lastPrompt || r.reply || practice);
    $('#pizza-replay').textContent=picnic?(data.counts.some(Boolean)?'Play pizza again':'Try pizza fractions'):'Play again';
    $('#pizza-progress').hidden=!done && !(picnic && r.picnicComplete);
    $('#pizza-form').hidden=done;
    $('#pizza-example').hidden=!!r.draft?.trim()||(picnic?!!r.lastPrompt:!lesson||!!r.pieces);
    $('#pizza-example').textContent=picnic?'Show an example request':'Fill in “Show me with pizza”';
    field.inputMode=counting?'numeric':'text';
    field.setAttribute('aria-label',counting?'Number of colored slices':picnic?'Your prompt for Practice Haven':'Message about pizza');
    field.placeholder=counting?'Number of slices…':picnic?'Ask Haven…':lesson?'Ask about pizza…':'Your pick…';
    field.value=r.draft;
    $('#pizza-send').disabled=!field.value.trim();
    const blanket=$('#picnic-blanket');
    blanket.hidden=!(picnic && r.drawing);
    blanket.classList.toggle('with-cups',!!r.cups);
    blanket.setAttribute('aria-label','Picnic blanket with two plates along the top and two along the opposite edge.'+
      (r.cups?' Each plate has a cup beside it.':''));
    const coach = $('#pizza-coach');
    coach.innerHTML = showingHint || counting ? '' : G.markup(picnic ? 'picnic' : 'pizza', r.stuck);
    reply.textContent=r.reply;
    message.hidden=!r.reply;
    if(showingHint && !r.hint.seen) observer.observe(reply);
    if(scroll && r.phase==='practice' && !r.reply) {
      $('#pizza-table').focus({preventScroll:true});
      $('#pizza-table').scrollIntoView({block:'start'});
    } else if(scroll && r.reply) {
      (coach.firstElementChild || message).scrollIntoView({block:'start'});
    } else if(scroll) section.scrollTop=0;
  }
  function send(words){
    if(!words.trim() || data.round.phase==='done')return;
    const wasComplete=data.round.picnicComplete;
    const round = data.round;
    const fields = round.phase === 'picnic' ? chatFields : ['draft','reply'];
    H.edit(round, fields, () => {
      const phase=round.phase;
      const part = F.submit(data,words.trim());
      if(part!==undefined && (phase!=='lesson' || part || round.pieces)) {
        const step=phase==='picnic'?(part||'clue'):phase==='lesson'?(part||'draw'):(part||'compare');
        R.attempt(round,step,!part);
      }
      if(round.phase==='done'||round.picnicComplete) R.finish(round);
      if (part !== undefined) G.attempt(round, part);
      round.draft = '';
    });
    save();field.blur();render(true);
    const r=data.round,win=r.phase==='done'||(r.phase==='picnic'&&!wasComplete&&r.picnicComplete);
    const kind=win?(r.phase==='done'?'pizza':'picnic'):r.phase==='lesson'&&r.pieces?'slice':'reply';
    const target=win?$('#family-ending .theatre'):kind==='slice'?board:message.querySelector('img');
    document.dispatchEvent(new CustomEvent('game-reaction',{detail:{kind,target,win}}));
  }
  $('#pizza-form').onsubmit=e=>{e.preventDefault();send(field.value);};
  field.oninput=()=>{
    const r=data.round;
    H.edit(r, ['draft'], () => { r.draft=field.value; });
    $('#pizza-send').disabled=!field.value.trim();
    $('#pizza-example').hidden=!!field.value.trim()||(r.phase==='picnic'?!!r.lastPrompt:r.phase!=='lesson'||!!r.pieces);
    save();
  };
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing && e.keyCode!==229){e.preventDefault();send(field.value);}};
  $('#pizza-example').onclick=()=>{if(!field.value.trim()){R.help(data.round);if(data.round.phase==='picnic') data.round.helped=true;field.value=data.round.phase==='picnic'?'Give Mia one clue without telling her how many cups to pack.':'Show me with pizza.';field.oninput();}field.focus();};
  $('#pizza-next').onclick=()=>{
    if(data.round.phase!=='lesson'||!data.round.pieces)return;
    choosePair();
    delete data.round.stuck;
    H.edit(data.round, ['draft','reply'], () => Object.assign(data.round,{phase:'practice',draft:'',reply:'',hint:null,helped:false}));save();render(true);
  };
  $('#pizza-hint').onclick=()=>{R.help(data.round);H.edit(data.round, ['reply','feedback'], () => F.askHint(data));save();render(true);};
  $('#picnic-start').onclick=()=>{
    const retry=data.round.phase==='picnic';
    select(true);
    if(retry||data.round.picnicComplete)startPicnic();
    enterRound();route(true);save();render(true);$('#pizza-title').focus();document.dispatchEvent(new Event('picnic-movie'));
  };
  $('#picnic-revise').onclick=()=>{
    if(!field.value) field.value=data.round.lastPrompt;
    field.oninput();field.focus();field.setSelectionRange(field.value.length,field.value.length);
  };
  $('#pizza-replay').onclick=()=>{
    const fromPicnic=data.round.phase==='picnic',index=data.round.index;
    select(false);
    if(!fromPicnic||data.round.phase==='done')data.round=F.newRound((index+1)%F.questions.length);
    enterRound();route(false);save();render(true);$('#pizza-title').focus();
  };
  window.addEventListener('storage',e=>{if(e.key===key){data=F.initial();read();if(!root.hidden){select(location.hash==='#picnic');render();}}});
  window.PVPizzaView={
    markHelp(){R.help(data.round);},
    refresh(){save();render();},
    reportContext(){
      const r = data.round, picnic = r.phase === 'picnic';
      return {game:picnic ? 'picnic' : 'pizza', step:r.stuck?.part || (picnic ? 'clue' : r.phase === 'lesson' ? 'draw' : 'compare')};
    },
    picnic(){return data.round.phase==="picnic";},
    started(picnic=false){
      const r=(data.round.phase==='picnic')===picnic?data.round:data.otherRound;
      return !!r&&!!(r.draft||r.reply||r.phase!=='lesson');
    },
    open(){const picnic=location.hash==='#picnic';select(picnic);enterRound();save();root.hidden=false;render();route(picnic);},
    close(){observer.disconnect();root.hidden=true;},
    reset(){data=F.initial();save();},
    reaction(id){
      if(id==='pizzaEnd' && data.round.phase==='done'){
        const q=F.questions[data.round.index], cuts=q.cuts || (q.example==='eight'?8:10);
        const [a,b]=q.answer.split('/').map(Number);
        return 'I counted '+a*cuts/b+' colored slices too! Cutting both pizzas the same way made '+q.answer+' easier to see.';
      }
      if(id==='picnicEnd')return ({
        pairs:'I put a cup by each plate, just like you showed me. Nobody’s left out!',
        song:'I sang your counting song all the way to the picnic. Grandma’s singing it now!',
        picture:'I pointed to each plate in your picture. Look, Grandma, one cup for everyone!',
        question:'Your question got me thinking. I checked both sides all by myself!',
        clue:'Your hint got me started. I got to figure out the rest myself!'
      })[data.picnicClue];
    },
    memories(){
      const rounds=[data.round,data.otherRound].filter(Boolean);
      const solved=rounds.find(r=>r.phase==='done');
      const picnic=rounds.find(r=>r.phase==='picnic' && r.picnicComplete);
      const share=data.solvedShare || (solved && F.questions[solved.index]?.answer);
      const clue=data.picnicClue || (picnic?.lastPrompt && F.picnicResponse(picnic.lastPrompt).clue);
      const clues={
        song:'I still sing our counting song! I tapped each plate and packed the cups myself.',
        picture:'You asked for a picture of the plates. I could count the cups myself!',
        question:'You asked Haven to give me a question. I got to do the counting!',
        pairs:'You helped me match a cup to each plate. Even Grandma got one!',
        clue:'You left the counting to me. I worked out the cups one side at a time!'
      };
      return {
        pizza: data.counts.some(Boolean) && (share ? 'You helped me compare pizza slices. We found the bigger share was '+share+'!' : 'You helped me find the bigger share of pizza.'),
        picnic: data.picnicCounts.some(Boolean) && (clues[clue] || 'You helped me work out how many cups to pack.')
      };
    },
    counts(picnic=false){return picnic?data.picnicCounts:data.counts;},
    listening(){return [$('#pizza-who').textContent,$('#pizza-note').textContent,board.hidden?$('#pizza-picks').innerText:board.innerText,reply.textContent,$('#picnic-feedback').textContent].join('. ');}
  };
})();