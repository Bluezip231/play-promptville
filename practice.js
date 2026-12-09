// Transfer practice is deliberately separate from the simulated chat and its scores.
// Only the player can judge their free-form draft. Feedback targets a fixed example.
window.Practice=(()=>{
  const lessons={
    birthdayEnd:{
      title:'The library mix-up',person:'Biscuit',skill:'Give the details',
      story:'Our book club meets Friday at 6 PM in the library garden. Last time everyone waited inside! Can you ask AI to write a short reminder?',
      hint:'What should AI write? Where exactly should people go, and when?',
      example:'Write a friendly one-sentence reminder for our book club. We meet Friday at 6 PM outside in the library garden.',
      why:'“Library garden” tells people which part of the library to visit. “6 PM” rules out the morning.',
      sample:'Join us Friday at 6 PM inside the library for book club!',
      choices:['Make it friendlier.','Change “inside” to “outside in the library garden.” Keep Friday at 6 PM.'],correct:1,
      retry:'A warmer message could still send everyone inside. Check the meeting place.',
      result:'Join us Friday at 6 PM outside in the library garden for book club!',
      lesson:'Check names, times and places against your own notes before sending anything.'
    },
    posterEnd:{
      title:'The missing phone number',person:'Rose',skill:'Change just one thing',
      story:'I like my blue yard sale flyer. The phone number is too small for me to read. What would you ask AI to change?',
      hint:'Tell AI which part to enlarge and what you want to keep.',
      example:'On my yard sale flyer, make the phone number large and bold. Keep the blue background, the wording and the date.',
      why:'Naming what to keep helps protect the parts you already like.',
      sample:'I enlarged the number and changed the background to bright yellow.',
      choices:['Restore the blue background. Keep the larger number.','Make the number even bigger.'],correct:0,
      retry:'The number is bigger already. What happened to Rose’s favorite color?',
      result:'The background is blue again and the phone number is still large.',
      lesson:'Check the finished flyer yourself. AI can say it made a change and still get the picture wrong.'
    },
    pizzaEnd:{
      title:'Counting apples',person:'Mia',skill:'Ask for an explanation',
      story:'I’m eight. I don’t get why 10 minus 3 works. Could you ask AI to show me with apples and let me count?',
      hint:'Include Mia’s age, the problem, something she can picture and a place to pause.',
      example:'Help an eight-year-old understand 10 minus 3. Show ten apples and cross out three. Ask how many are left and wait for a reply.',
      why:'An age and a familiar object make the explanation easier to follow. Asking AI to wait gives the child a turn.',
      sample:'Ten minus three is seven. Memorize that fact.',
      choices:['Repeat the answer more slowly.','Show the apples. Let Mia count before giving the answer.'],correct:1,
      retry:'Slowing down still gives Mia the answer. She wants something she can count.',
      result:'Draw ten apples. Cross out three. How many apples have no mark?',
      lesson:'Ask the child to explain the picture back to you. That helps you see what still feels confusing.'
    },
    picnicEnd:{
      title:'The cookie puzzle',person:'Mia',skill:'Ask for one hint',
      story:'I baked 12 cookies for 3 friends. I want to share them equally and work it out myself. What would you ask AI?',
      hint:'Ask for just the first step. Tell AI when to stop.',
      example:'A child wants to share 12 cookies equally among 3 friends. Give one small hint. Don’t say how many each gets. Wait for the child to try.',
      why:'“One small hint” sets a limit. “Wait” gives the child time to think.',
      sample:'Give everyone four cookies. Now let’s check the answer.',
      choices:['Use a fresh example. Give one hint and stop before the answer.','Explain why four is correct.'],correct:0,
      retry:'Mia already heard the answer. A fresh problem gives her another chance to solve one herself.',
      result:'Try sharing 8 berries between 2 bowls. Start by putting one berry in each bowl. What would you do next?',
      lesson:'If AI gives away the answer, ask for a similar problem with different numbers.'
    }
  };
  function open(id){
    const d=document.createElement('dialog');
    d.className='practice';d.setAttribute('aria-labelledby','practice-title');
    d.innerHTML='<div class="panel-head"><strong>Practice</strong><button class="plain music-switch" data-action="music"></button><button class="plain close" aria-label="Close practice">×</button></div><h2 id="practice-title" tabindex="-1"></h2><section></section>';
    const body=d.querySelector('section'),title=d.querySelector('h2');
    const find=s=>d.querySelector(s);
    const btn=(text,fn,plain=false,parent=body)=>{
      const b=document.createElement('button');b.textContent=text;b.onclick=fn;
      if(plain)b.className='plain';parent.append(b);return b;
    };
    function heading(t){title.textContent=t;body.replaceChildren();d.scrollTop=0;title.focus({preventScroll:true});}
    function menu(){
      heading('Practice again');
      body.innerHTML='<p>Pick a skill. Try it from memory, then compare your words with an example.</p>';
      for(const item of Object.values(lessons))btn(item.skill,()=>play(item),true);
    }
    function play(x){
      heading(x.title);
      body.innerHTML='<blockquote class="note"><strong>'+x.person+'</strong><p>'+x.story+'</p></blockquote>'+
        '<label for="practice-draft">What would you type into AI?</label>'+
        '<textarea id="practice-draft" rows="3" placeholder="Try your own words…" autocomplete="off"></textarea>'+
        '<small>Use made-up details. This draft stays here until you close the exercise unless you copy it.</small>'+
        '<details><summary>Give me a hint</summary><p>'+x.hint+'</p></details>'+
        '<div class="compare" hidden><h3 tabindex="-1">One way to ask</h3><p class="example">'+x.example+'</p><p>'+x.why+'</p><p>Which words help AI understand the request? Look back at your version and change anything you want.</p></div>';
      const field=find('textarea'),compare=find('.compare');
      const check=btn('Compare with an example',()=>{
        compare.hidden=false;check.hidden=true;compare.querySelector('h3').focus();compare.querySelector('h3').scrollIntoView({block:'start'});
      });
      btn('Put the example in my draft',()=>{
        const previous=field.value;field.value=x.example;field.focus();field.scrollIntoView({block:'center'});
        undo.hidden=false;undo.onclick=()=>{field.value=previous;undo.hidden=true;field.focus();field.scrollIntoView({block:'center'});};
      },true,compare);
      const undo=btn('Undo replacement',()=>{},true,compare);undo.hidden=true;
      const status=document.createElement('p');status.setAttribute('role','status');
      btn('Copy my draft',async()=>{
        if(!field.value.trim()){status.textContent='Write a request or use the example first.';field.focus();return;}
        try{await navigator.clipboard.writeText(field.value);status.textContent='Copied. Paste it into your AI chat when you’re ready. Check for private details first.';}
        catch{field.focus();field.select();status.textContent='Your words are selected. Choose Copy on your device.';}
      },true,compare);
      compare.append(status);
      const challenge=btn('Spot the mistake →',()=>{
        challenge.hidden=true;
        const task=document.createElement('div');compare.append(task);
        task.innerHTML='<h3 tabindex="-1">Spot the mistake</h3><p>Here’s a made-up AI reply for '+x.person+'.</p><p class="example">'+x.sample+'</p><p>Which follow-up would help most?</p>';
        const feedback=document.createElement('p');feedback.setAttribute('role','status');
        let first=true;
        x.choices.forEach((choice,i)=>btn(choice,()=>{
          if(first)window.PVShare?.send([0,3,6,7][['birthdayEnd','posterEnd','pizzaEnd','picnicEnd'].findIndex(k=>lessons[k]===x)],'check',Number(i===x.correct));
          first=false;
          if(i!==x.correct){feedback.textContent=x.retry+' Try again.';feedback.scrollIntoView({block:'nearest'});return;}
          task.innerHTML='<h3 tabindex="-1">That helps '+x.person+'!</h3><p>A better reply could be</p><p class="example">'+x.result+'</p><p>'+x.lesson+'</p><p>Tomorrow, try this skill with a different example. You can find it again under Games → Practice again.</p>';
          btn('Back to my game',()=>d.close(),false,task);
          task.querySelector('h3').focus();task.scrollIntoView({block:'start'});
        },true,task));
        task.append(feedback);task.querySelector('h3').focus();task.scrollIntoView({block:'start'});
      },false,compare);
    }
    d.querySelector('.close').onclick=()=>d.close();
    d.onclose=()=>d.remove();
    document.body.append(d);d.showModal();
    if(lessons[id])play(lessons[id]);else menu();
  }
  return {open};
})();
