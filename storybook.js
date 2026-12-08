// The actors are articulated drawings. Only the speaker moves their beak.
// The opening pauses at the decision. Players can take over the pacing at any time.
window.Storybook=(()=>{
  const scripts={
    invite:[
      ['Biscuit','Rose, do you think anyone will come? Last year I blew out my candle all by myself.'],
      ['Rose','This year I’ve baked enough cake for the whole town. Did you tell everyone when to come?'],
      ['Biscuit','I wrote “Saturday at 3.” Look, my friends are packing their pajamas! What did I leave out?'],
      ['Rose','They know it’s Saturday. But there are two 3 o’clocks in a day. Which one needs pajamas?'],
      ['Biscuit','Oh! Three in the afternoon. Can you help Rose make a proper invitation so nobody misses my party?'],
      ['The day of the week','Morning or afternoon',1]
    ],
    poster:[
      ['Rose','I promised Mia we’d sell her very first batch of cookies. But everyone keeps walking past our stall.'],
      ['Biscuit','From the bench I can see the picture of the pie. I can’t read a single word underneath it!'],
      ['Rose','We need people across the park to see when the sale starts. What should we change?'],
      ['Biscuit','Another pie would make me hungry. But I still couldn’t read the time from here!'],
      ['Rose','Bigger letters! Let’s make a poster, then ask Haven to enlarge the words. Keep Saturday at 10 AM.'],
      ['Make the lettering bigger','Add another pie',0]
    ],
    pizza:[
      ['Mia','Grandma Rose, could you sit with me? I keep getting stuck on my fractions.'],
      ['Rose','Of course, sweetheart. I used to get stuck too. What if we tried it with something from my kitchen?'],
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
      ['Rose','Our new poster is up. Mia, someone just asked about your cookies!'],
      ['Mia','My first customer! I’m saving the one shaped like a heart for you.']
    ],
    pizzaEnd:[
      ['Mia','I can see it now! Can I try giving you a clue this time, Grandma?'],
      ['Rose','You’re the teacher now. Let’s take that trick along to our picnic.']
    ],
    picnic:[
      ['Mia','Grandma, I’m packing our first picnic all by myself! I’ve set out the plates, but how many cups should I bring?'],
      ['Rose','I see two plates on each side of the blanket. Everyone needs a drink. Would you like a little clue?'],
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
    const names=[...new Set(scripts[id].slice(0,2).map(x=>x[0]))];
    return '<section class="theatre scene-'+id+'" data-scene="'+id+'" aria-label="Town conversation">'+
      '<div class="stage" aria-hidden="true">'+names.map(n=>'<div class="actor '+n+'">'+actor(n)+'</div>').join('')+'</div>'+
      '<div class="line" tabindex="-1" aria-live="polite" aria-atomic="true"></div><div class="responses"></div></section>';
  }
  let timer,film,auto=false;
  function cancel(){film?.querySelector("video")?.pause();clearTimeout(timer);auto=false;film=null;}
  function pause(){
    clearTimeout(timer);auto=false;
    if(!film)return;
    film.querySelector('video')?.pause();film.classList.add('paused-film');
    controls(film);
  }
  function controls(el){
    const n=Number(el.dataset.line);
    const play=el.querySelector('.film-play');
    play.hidden=n>=2;
    play.textContent=auto?'Pause':'Play scene';
    el.querySelector('.frame-count').textContent=n<2?'Movie · '+(n+1)+' of 2':n===4?'Ready to help':'Your turn';
  }
  function schedule(el){
    clearTimeout(timer);
    const n=Number(el.dataset.line);
    if(n>=2)auto=false;
    controls(el);
    if(!auto)return;
    const duration=Math.max(5500,scripts[el.dataset.scene][n][1].split(/\s+/).length*470);
    const video=el.querySelector('video');
    const advance=()=>{
      if(film!==el||!el.isConnected||!el.getClientRects().length||document.hidden)return;
      line(el,n+1);
      document.dispatchEvent(new CustomEvent('story-sound',{detail:'talk'}));
    };
    if(!video||video.error){timer=setTimeout(advance,duration);return;}
    video.onended=()=>{if(auto&&film===el&&video.isConnected)advance();};
    video.play().catch(()=>{
      if(!auto||film!==el||!video.isConnected)return;
      if(video.error){video.remove();schedule(el);}
      else pause();
    });
  }
  function start(el){
    cancel();film=el;
    auto=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('still');
    el.querySelector('.film-controls')?.remove();el.classList.remove('paused-film');
    const bar=document.createElement('div');bar.className='film-controls';
    bar.innerHTML='<span class="frame-count"></span><button class="plain film-play"></button><button class="link restart">Replay</button>';
    el.prepend(bar);
    bar.querySelector('.film-play').onclick=()=>{
      if(auto)return pause();
      film=el;auto=true;el.classList.remove('paused-film');schedule(el);
    };
    bar.querySelector('.restart').onclick=()=>{
      film=el;auto=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('still');
      el.classList.remove('paused-film');line(el,0,true);
    };
    line(el);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  function prop(id,n){
    if(id==='invite'&&(n===2||n===3))return '<img class="night-cut" alt="Three guests in pajamas carrying a birthday cake" src="'+window.PromptvilleStory.art.night+'">';
    if(id==='picnic')return '<svg class="prop" viewBox="0 0 104 104"><rect x="2" y="2" width="100" height="100" rx="9" fill="#df4932"/><path d="M15 3v98M52 3v98M89 3v98M3 15h98M3 52h98M3 89h98" stroke="#fff4c1" stroke-width="9" opacity=".55"/>'+[26,78].flatMap(x=>[26,78].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="19" fill="#fff6dc" stroke="#18675b" stroke-width="3"/>')).join('')+'</svg>';
    if(id==='poster')return '<div class="prop sign"><b>Rose’s Diner<br>Bake sale</b><span class="'+(n===4?'readable':'tiny')+'">Saturday<br>10 AM</span></div>';
    if(id==='pizza')return '<svg class="prop" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#ffc652" stroke="#733e24" stroke-width="5"/><path d="M50 50V5A45 45 0 0 1 95 50Z" fill="#fff1ce"/><path d="M5 50h90M50 5v90" stroke="#733e24" stroke-width="3"/><g fill="#bd3522"><circle cx="32" cy="30" r="8"/><circle cx="30" cy="67" r="8"/><circle cx="69" cy="68" r="8"/></g></svg>';
    if(id==='invite'||id==='birthdayEnd')return '<svg class="prop cake" viewBox="0 0 100 110" aria-hidden="true"><g stroke="#173e39" stroke-width="3"><path fill="#ffb626" d="M50 5q-19 23 0 24 15-1 0-24"/><path fill="#df4432" d="M46 29h8v25h-8z"/><rect x="12" y="49" width="76" height="47" rx="6" fill="#ffc550"/><path fill="#fff6dc" d="M12 70V51Q50 39 88 51v19q-10 13-19 0-10 13-19 0-10 13-19 0-10 13-19 0Z"/><path d="M12 83h76" stroke="#ce3828" stroke-width="6"/><path d="M5 98h90"/></g></svg>';
    return '';
  }
  function line(el,n=0,focus=false){
    const id=el.dataset.scene, script=scripts[id], [who,words]=script[n], quiz=script.length===6;
    el.dataset.line=n;
    const stage=el.querySelector('.stage');
    const old=stage.querySelector('video');
    if(old){old.pause();old.remove();}
    if(quiz&&n<2){
      const video=document.createElement('video');
      video.muted=true;video.playsInline=true;video.preload='auto';
      video.setAttribute('playsinline','');video.setAttribute('muted','');
      video.onloadedmetadata=()=>{if(!auto&&n===0&&video.currentTime===0)video.currentTime=1.5;};
      video.onerror=()=>{if(video.isConnected){video.remove();if(film===el)schedule(el);}};
      video.src=window.PromptvilleMovies?.[id+n]||id+n+'.mp4';
      stage.append(video);
    }
    stage.querySelector('.scenery')?.remove();
    stage.insertAdjacentHTML('beforeend','<div class="scenery">'+prop(id,n)+'</div>');
    el.querySelectorAll('.actor').forEach(a=>a.classList.toggle('speaking',a.classList.contains(who)));
    const text=el.querySelector('.line'),buttons=el.querySelector('.responses');
    text.innerHTML='<strong>'+who+'</strong>'+words;
    buttons.replaceChildren();
    function add(label,next,plain=false){
      const b=document.createElement('button');b.type='button';b.textContent=label;
      if(plain)b.className='plain';
      b.onclick=()=>{
        if(quiz){auto=auto&&next===1;el.classList.remove('paused-film');}
        if(next==='start'){document.dispatchEvent(new Event('story-ready'));return;}
        line(el,next,true);
        document.dispatchEvent(new CustomEvent('story-sound',{detail:next===4?'idea':next===3?'think':'talk'}));
      };
      buttons.append(b);
    }
    if(quiz&&(n===2||n===3)){
      const [a,b,correct]=script[5];
      add(a,correct===0?4:3,true);add(b,correct===1?4:3,true);
    }else if(quiz&&n===4)add('Try it with Haven →','start');
    else if(n===script.length-1)add('Read again',0,true);
    else add('Next →',n+1);
    if(quiz&&film===el)schedule(el);
    if(focus){
      text.focus({preventScroll:true});
      if(el.closest('#opening'))text.scrollIntoView({block:'nearest'});
      else text.scrollIntoView({block:'nearest'});
    }
  }
  return {markup,line,start,cancel,pause};
})();
