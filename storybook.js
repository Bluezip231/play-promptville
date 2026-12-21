// The actors are articulated drawings. Only the speaker moves their beak.
// Only a player action can change the line. Video and sound can finish independently.
window.Storybook=(()=>{
  const scripts={
    invite:[
      ['Biscuit','I saved you the first slice, Rose. Last year nobody came. Does my invitation look right?'],
      ['Rose','Biscuit! Someone’s already at the window. In pajamas. It’s three in the morning!'],
      ['Biscuit','Oh, crumbs. I wrote “Saturday at 3.” What did I forget to tell them?'],
      ['Rose','They know it’s Saturday. But there are two 3 o’clocks in a day. Which one needs pajamas?'],
      ['Biscuit','Oh! Three in the afternoon. Can you help Rose make a proper invitation so nobody misses my party?'],
      ['The day of the week','Morning or afternoon',1]
    ],
    poster:[
      ['Rose','Mia baked these little hearts before sunrise. Nobody’s bought one. Can you read our sign from there?'],
      ['Biscuit','Hang on, Rose. Even with my magnifying glass I can barely see when the sale starts!'],
      ['Rose','We need people across the park to see when the sale starts. What should we change?'],
      ['Biscuit','Another pie would make me hungry. But I still couldn’t read the time from here!'],
      ['Rose','Bigger letters! Let’s make a poster, then ask Haven to enlarge the words. Keep Saturday at 10 AM.'],
      ['Make the lettering bigger','Add another pie',0]
    ],
    pizza:[
      ['Mia','Grandma, which is more, three quarters or two thirds? All those numbers are making me hungry.'],
      ['Rose','Let’s start with quarters. Here’s a pizza cut into four equal slices. Can you point to three of them?'],
      ['Mia','I want to figure it out myself. How could we ask Haven to help me see which share is bigger?'],
      ['Mia','I’d have the answer, but I’d still be stuck tomorrow. Could we ask for a picture instead?'],
      ['Mia','Yes! Draw two pizzas the same size. I’ll compare the slices myself.'],
      ['Ask for the answer','Ask for a pizza drawing',1]
    ],
    birthdayEnd:[
      ['Rose','Look who’s coming up the path with the cake! Everyone read your invitation.'],
      ['Biscuit','They came! And nobody’s in pajamas. Save a seat beside me, will you?']
    ],
    posterEnd:[
      ['Rose','Saturday at 10 AM in the park. That matches my note! Mia, someone wants your cookies!'],
      ['Mia','My first customer! I’m saving the one shaped like a heart for you.']
    ],
    pizzaEnd:[
      ['Mia','I can see it now! Can I try giving you a clue this time, Grandma?'],
      ['Rose','You’re the teacher now. Let’s take that trick along to our picnic.']
    ],
    picnic:[
      ['Mia','Grandma, you sit down for once. I’m hosting today! Plates first. Now… how many cups?'],
      ['Rose','Here’s my cup, little chef. Two plates on each side and one drink each. Want a hint?'],
      ['Mia','Yes, but I want to count them myself. What should we ask Haven for?'],
      ['Rose','If Haven tells us the number, Mia misses the fun of figuring it out. What else could help?'],
      ['Mia','A hint! Ask Haven to give me one without saying the number.'],
      ['Tell Mia the answer','Give Mia a clue',1]
    ],
    picnicEnd:[
      ['Mia','One cup for every plate! You gave me just enough of a clue to work it out.'],
      ['Rose','And now we can sit down together. I brought the heart-shaped cookies.']
    ]
  };
  const endingStory={birthdayEnd:'invite',posterEnd:'poster',pizzaEnd:'pizza',picnicEnd:'picnic'};
  const speakers={invite:'Biscuit',poster:'Rose',pizza:'Mia',picnic:'Mia'};
  function dialogue(id){
    const story=endingStory[id];
    const memory=Storybook.memories?.() || {};
    // Keep each question and its answer choices intact. Only mention completed visits.
    if (!story && id!=='finale') {
      const greetings={
        invite:[
          ['poster','Rose, your big sign worked! Could you check my tiny birthday invitation?'],
          ['picnic','Mia saved me a picnic seat. I’m saving her some cake. Does my invitation look right?'],
          ['pizza','Mia offered to cut my cake into fractions. I just want my friends here! Is my invitation ready?']
        ],
        poster:[
          ['invite','Your invitation filled the diner! Now my bake sale is empty. Can you read that sign?'],
          ['picnic','Mia packed cups for everyone. I baked enough cookies for twice that many! Can you read our sign?'],
          ['pizza','Mia split a cookie to teach me fractions. Biscuit ate both halves. Can you read our bake sale sign?']
        ],
        pizza:[
          ['picnic','Grandma, I counted those cups myself! Can I figure out which is more, three quarters or two thirds?'],
          ['poster','Grandma, your big sign gave me an idea. Could we draw which is more, three quarters or two thirds?'],
          ['invite','Biscuit saved me some cake! Grandma, which is more, three quarters or two thirds?']
        ],
        picnic:[
          ['pizza','Grandma, I figured out the pizza. Now I’m hosting! Plates first. How many cups do I need?'],
          ['poster','The cookies sold! I hid two for our picnic, Grandma. Now how many cups should I pack?'],
          ['invite','Biscuit’s bringing birthday cake to my picnic. Grandma, how many cups should I pack?']
        ]
      };
      const line=greetings[id]?.find(([previous])=>memory[previous]);
      return line ? [[scripts[id][0][0],line[1]],...scripts[id].slice(1)] : scripts[id];
    }
    const reaction=Storybook.reaction?.(id);
    const lines=reaction ? [[scripts[id][0][0],reaction],...scripts[id].slice(1)] : scripts[id];
    if(id==='pizzaEnd' && memory.picnic){
      return [lines[0],['Rose','You counted the picnic cups and now you’re teaching me fractions. My little chef needs a bigger apron!'],[speakers[story],memory[story]]];
    }
    if (id==='finale') return [
      ['Rose','Pull up a chair, neighbor. We saved you the seat under the diner awning.'],
      ['Biscuit',memory.invite], ['Rose',memory.poster], ['Mia',memory.pizza], ['Mia',memory.picnic],
      ['Biscuit','One last question. Are pajamas allowed this time?'],
      ['Rose','Absolutely, Biscuit. But take the syrup out of your slipper first.']
    ];
    return memory[story] ? [...lines,[speakers[story],memory[story]]] : lines;
  }
  function actor(name){
    const rose=name==='Rose', chick=name==='Mia';
    const coat=rose?'#dc4731':chick?'#f6bc39':'#fff2ce';
    const face=chick?'#ffce51':'#fff1ce';
    const hat=rose?'<path fill="#d63921" d="M-23-73q-17-24 3-19 3-23 16-6 16-10 12 13l-5 16z"/>':
      chick?'<path fill="#108378" d="M-16-68q-24-23 2-17 20-17 13 12l-12 7z"/><circle cx="-12" cy="-76" r="5" fill="#f25335"/>':
      '<path fill="#ffb52c" d="M-31-76l6-37 31 30z"/><path d="M-26-95l14-3M-28-84l24-5" stroke="#cc3324" stroke-width="6"/><circle cx="-25" cy="-113" r="6" fill="#db3824"/>';
    return '<svg viewBox="-85 -130 165 145" aria-hidden="true"><g stroke="#123e3a" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round"><g class="puppet">'+
      '<path d="M-17-17V0h9M14-17V0h9" fill="none"/>'+
      '<path fill="'+face+'" d="M-28-53q-17-3-32-20-4 17 8 26l-13-3q7 21 23 27z"/>'+
      '<ellipse cx="-5" cy="-42" rx="43" ry="32" fill="'+coat+'"/>'+
      (rose?'<path fill="#fff6dc" d="M-6-60h32l8 39q-17 14-47 6z"/><path fill="#cb3626" stroke="none" d="M12-26q-17-13-7-16 5-1 7 4 5-9 10-2 2 5-10 14"/>':'')+
      '<g class="head">'+hat+'<path fill="'+face+'" d="M-26-58q-8-29 19-31 36-3 35 28l4 10q-8 9-20 6-9 8-16 1-16 6-22-14z"/>'+
      (rose?'<circle cx="14" cy="-70" r="12" fill="#fff9e7"/><path d="M2-70h-21"/>':'')+
      '<ellipse class="eye" cx="16" cy="-70" rx="3" ry="4" fill="#123e3a"/><ellipse cx="-2" cy="-57" rx="7" ry="4" fill="#f58a63" stroke="none"/>'+
      '<path class="beak" fill="#ffac24" d="M28-62l18 1-16 8z"/><path fill="#ffc034" d="M27-61l5-10 15 10z"/></g>'+
      '<path class="arm" fill="'+face+'" d="M-32-46q-4 16 16 23 6 0 3-6 9 3 9-4 10 0 6-7l-23-13"/>'+
      '</g></g></svg>';
  }
  function markup(id){
    const names=id==='finale'?['Biscuit','Rose','Mia']:[...new Set(scripts[id].slice(0,2).map(x=>x[0]))];
    return '<section class="theatre scene-'+id+'" data-scene="'+id+'" aria-label="Town conversation">'+
      '<div class="stage" aria-hidden="true">'+names.map(n=>'<div class="actor '+n+'">'+actor(n)+'</div>').join('')+'</div>'+
      '<div class="line" tabindex="-1" aria-live="polite" aria-atomic="true"></div><div class="responses"></div></section>';
  }
  let film,auto=false;
  function reveal(){
    document.querySelectorAll('.line.reading').forEach(x=>x.classList.remove('reading'));
    GameScore.hush();
  }
  function say(el,animate=true){
    reveal();
    const text=el.querySelector('.line'), [who,words]=dialogue(el.dataset.scene)[+el.dataset.line];
    const beats=[];let at=0;
    const name=document.createElement('strong');name.textContent=who;
    const fragment=document.createDocumentFragment();fragment.append(name);
    for(const word of words.split(' ')){
      const part=document.createElement('span');part.textContent=word+' ';
      part.style.setProperty('--delay',at+'s');fragment.append(part);
      const accent=word.endsWith('?')?5:word.endsWith('!')?3:word.endsWith('.')?-3:0;
      beats.push({at,accent});
      if(word.length>6)beats.push({at:at+.101,accent:accent+2});
      at+=word.length>6?.21:.135;
      if(/[,.!?…]/.test(word))at+=.14;
    }
    text.replaceChildren(fragment);text.onclick=reveal;
    text.classList.toggle('reading',animate&&!document.documentElement.classList.contains('still'));
    if(animate)document.dispatchEvent(new CustomEvent('neighbor-speaking',{detail:{who,beats}}));
  }
  function cancel(){reveal();film?.querySelector('video')?.pause();auto=false;film=null;}
  function pause(){
    reveal();auto=false;
    if(!film)return;
    film.querySelector('video')?.pause();film.classList.add('paused-film');controls(film);
  }
  function controls(el){
    const play=el.querySelector('.film-play'),video=el.querySelector('video');
    play.hidden=!video;
    play.textContent=auto?'Pause':video?.ended?'Replay clip':'Play scene';
  }
  function schedule(el){
    controls(el);
    const v=el.querySelector('video');
    if(!v||!auto)return;
    v.onended=()=>{if(film===el&&v.isConnected){auto=false;controls(el);}};
    v.play().catch(()=>{if(film===el&&v.isConnected)pause();});
  }
  function voiceLabel(){
    document.querySelectorAll('.voice-toggle').forEach(b=>{
      b.textContent=Storybook.voices?(navigator.userActivation&&!navigator.userActivation.hasBeenActive?'Tap for sound':'Voices on'):'Voices off';
      b.setAttribute('aria-pressed',String(!!Storybook.voices));
    });
  }
  function start(el){
    cancel();film=el;
    auto=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('still');
    el.querySelector('.film-controls')?.remove();el.classList.remove('paused-film');
    const bar=document.createElement('div');bar.className='film-controls';
    bar.innerHTML='<button class="link voice-toggle" type="button"></button><button class="plain film-play"></button><button class="link restart">Replay</button>';
    el.prepend(bar);
    voiceLabel();
    bar.querySelector('.voice-toggle').onclick=()=>{
      const firstTap=bar.querySelector('.voice-toggle').textContent==='Tap for sound';
      if(!firstTap)document.dispatchEvent(new Event('toggle-voices'));
      voiceLabel();
      if(firstTap&&el.querySelector('video')&&!document.documentElement.classList.contains('still')){
        el.querySelector('video').currentTime=0;auto=true;schedule(el);
      }
      if(Storybook.voices)say(el);else reveal();
    };
    bar.querySelector('.film-play').onclick=()=>{
      if(auto)return pause();
      film=el;auto=true;el.classList.remove('paused-film');say(el);schedule(el);
    };
    bar.querySelector('.restart').onclick=()=>{
      film=el;auto=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('still');
      el.classList.remove('paused-film');line(el,0,true);
    };
    line(el);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  function prop(id,n){

    if(id==='picnic')return '<svg class="prop" viewBox="0 0 104 104"><rect x="2" y="2" width="100" height="100" rx="9" fill="#df4932"/><path d="M15 3v98M52 3v98M89 3v98M3 15h98M3 52h98M3 89h98" stroke="#fff4c1" stroke-width="9" opacity=".55"/>'+[26,78].flatMap(x=>[26,78].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="19" fill="#fff6dc" stroke="#18675b" stroke-width="3"/>')).join('')+'</svg>';
    if(id==='poster')return '<div class="prop sign"><b>Rose’s Diner<br>Bake sale</b><span class="'+(n===4?'readable':'tiny')+'">Saturday<br>10 AM</span></div>';
    if(id==='pizza')return '<svg class="prop" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#ffc652" stroke="#733e24" stroke-width="5"/><path d="M50 50V5A45 45 0 0 1 95 50Z" fill="#fff1ce"/><path d="M5 50h90M50 5v90" stroke="#733e24" stroke-width="3"/><g fill="#bd3522"><circle cx="32" cy="30" r="8"/><circle cx="30" cy="67" r="8"/><circle cx="69" cy="68" r="8"/></g></svg>';
    if(id==='invite'||id==='birthdayEnd')return '<svg class="prop cake" viewBox="0 0 100 110" aria-hidden="true"><g stroke="#173e39" stroke-width="3"><path fill="#ffb626" d="M50 5q-19 23 0 24 15-1 0-24"/><path fill="#df4432" d="M46 29h8v25h-8z"/><rect x="12" y="49" width="76" height="47" rx="6" fill="#ffc550"/><path fill="#fff6dc" d="M12 70V51Q50 39 88 51v19q-10 13-19 0-10 13-19 0-10 13-19 0-10 13-19 0Z"/><path d="M12 83h76" stroke="#ce3828" stroke-width="6"/><path d="M5 98h90"/></g></svg>';
    return '';
  }
  function line(el,n=0,focus=false){
    const id=el.dataset.scene, script=dialogue(id), [who]=script[n], quiz=id!=='finale' && !endingStory[id];
    el.dataset.line=n;
    const stage=el.querySelector('.stage');
    stage.querySelector('.acting')?.remove();
    const old=stage.querySelector('video');
    if(old){old.pause();old.remove();}
    if(quiz&&n<2){
      const video=document.createElement('video');
      video.muted=true;video.playsInline=true;video.preload='auto';
      video.setAttribute('playsinline','');video.setAttribute('muted','');
      video.onloadedmetadata=()=>{if(!auto&&n===0&&video.currentTime===0)video.currentTime=1.5;};
      video.onerror=()=>{if(video.isConnected){video.remove();if(film===el)schedule(el);}};
      video.src=window.PromptvilleMovies?.[id+n]||id+n+'.mp4?v=actors5';
      stage.append(video);
    }
    stage.querySelector('.scenery')?.remove();
    stage.insertAdjacentHTML('beforeend','<div class="scenery">'+prop(id,n)+'</div>');
    el.querySelectorAll('.actor').forEach(a=>a.classList.toggle('speaking',a.classList.contains(who)));
    if(id!=='finale'&&(!quiz||n>=2)){
      const draw=directScene(stage,id,n),layer=stage.querySelector('.acting'),start=performance.now();
      const side=stage.children[1].classList.contains(who)?1:0;
      function frame(now){
        if(!layer.isConnected)return;
        const still=document.documentElement.classList.contains('still')||document.hidden;
        const t=still?4:Math.min(5,Math.max(0,(now-start)/1000));
        draw(t,side);
        if(!still&&t<5&&!el.classList.contains('paused-film'))requestAnimationFrame(frame);
      }
      frame(start);
    }
    const text=el.querySelector('.line'),buttons=el.querySelector('.responses');
    const actors=[...stage.querySelectorAll('.actor')];
    const slot=actors.findIndex(a=>a.classList.contains(who));
    text.style.setProperty('--speaker',id==='finale'?[17,50,83][slot]+'%':slot===1?'78%':'22%');
    if(quiz)voiceLabel();
    say(el,quiz||focus);
    buttons.replaceChildren();
    function add(label,next,plain=false){
      const b=document.createElement('button');b.type='button';b.textContent=label;
      if(plain)b.className='plain';
      b.onclick=()=>{
        if(quiz){auto=next===1&&!document.documentElement.classList.contains('still');el.classList.remove('paused-film');}
        if(next==='start'){document.dispatchEvent(new Event('story-ready'));return;}
        line(el,next,true);
        if(quiz&&(next===4||next===3))document.dispatchEvent(new CustomEvent('story-sound',{detail:next===4?'idea':'think'}));
      };
      buttons.append(b);
    }
    if(quiz&&(n===2||n===3)){
      const [a,b,correct]=script[5];
      add(a,correct===0?4:3,true);add(b,correct===1?4:3,true);
    }else if(quiz&&n===4)add('Try it with Haven →','start');
    else if(n===script.length-1)add('Read again',0,true);
    else add('Next →',n+1);
    if(endingStory[id] && Object.values(Storybook.memories()).every(Boolean) && !el.querySelector('[data-action="town-ending"]')){
      const finale=document.createElement('button');
      finale.type='button';finale.dataset.action='town-ending';finale.textContent='Watch the town ending';
      el.append(finale);
    }
    if(endingStory[id]&&!el.querySelector('.practice-link')){
      const practice=document.createElement('button');practice.className='plain practice-link';
      practice.dataset.action='practice';practice.textContent='Try this skill on your own';
      el.append(practice);
    }
    if(quiz&&film===el)schedule(el);
    if(focus){
      text.focus({preventScroll:true});
      if(el.closest('#opening'))text.scrollIntoView({block:'nearest'});
      else text.scrollIntoView({block:'nearest'});
    }
  }
  return {markup,line,start,cancel,pause,say,voiceLabel,voices:true};
})();
