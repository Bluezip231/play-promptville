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
      retry:'Someone could still end up waiting inside. Check the meeting place and keep the day and time.',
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
      retry:'What did Rose want to stay the same? Check the original note.',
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
      retry:'Which reply gives Mia something she can count?',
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
  const extras={
    birthdayEnd:[
      {title:'The rain plan',story:'Our picnic moved indoors. We meet in the school gym on Sunday at noon. Ask AI for a one-line family text.',
       example:'Write a family text. Our Sunday picnic moved from the park to the school gym. Keep noon as the start time.',
       why:'Naming both places makes the change clear.',sample:'Meet in the school gym this Saturday at noon!',
       choices:['Use Sunday and keep noon at the gym.','Keep Saturday and mention the rain.','Leave out the day and add directions to the gym.'],
       retry:'Check the day against the note.',result:'Our Sunday picnic is in the school gym at noon.'},
      {title:'The early bus',story:'Our museum bus leaves the library at 9 AM Friday. We need everyone there at 8:45 AM. Ask AI for a reminder.',
       example:'Write a museum trip reminder for Friday. Meet at the library at 8:45 AM. The bus leaves at 9 AM.',
       why:'Separate arrival and departure times keep the group together.',sample:'Be at the library at 9 AM on Friday for the museum bus.',
       choices:['Say arrive at 8:45 AM and leave at 9 AM.','Give the bus time and leave out the meeting time.','Ask everyone to arrive at 9 AM sharp.'],
       retry:'Check when people need to arrive.',result:'Meet Friday at 8:45 AM at the library. We leave at 9 AM.'}
    ],
    posterEnd:[
      {title:'The crowded menu',hint:'What should stand out on the menu? Which details must stay the same?',lesson:'Check every price before sharing an edited menu.',story:'The soup price on our lunch menu is hard to see. Keep the items and prices exactly the same. Ask for one change.',
       example:'Make the soup price bold on this menu. Keep every item and price unchanged.',
       why:'Say what to improve and what must stay the same.',sample:'I made the soup price bold and rounded it up to $5.',
       choices:['Keep the bold type and restore the original price.','Keep the new price and enlarge the type.','Make the whole menu bold including the new price.'],
       retry:'A readable price still has to be correct.',result:'The original soup price is back in bold.'},
      {title:'A shorter reminder',hint:'Which details must still fit in one line?',lesson:'Read the shorter version against the original. Look for anything someone would need to find the room.',story:'The reading club text is too long. We meet Tuesday at 5 PM in room 8. Ask AI to shorten it.',
       example:'Shorten the reading club reminder to one line. Keep Tuesday, 5 PM and room 8.',
       why:'One line sets a limit. Listing the details keeps them in the message.',sample:'Reading club meets Tuesday at 5 PM!',
       choices:['Add room 8 and keep it to one line.','Keep the same details and use fewer words.','Remove the time so room 8 will fit.'],
       retry:'Which detail would help someone find the club?',result:'Reading club meets Tuesday at 5 PM in room 8.'}
    ],
    pizzaEnd:[
      {title:'The button jar',story:'I’m eight. I have 3 groups of 4 buttons. Ask AI to help me see how multiplication works without telling me the total.',
       example:'Draw three rows of four buttons for an eight-year-old. Ask me to count each row. Wait before giving the total.',
       why:'Rows make equal groups visible. The pause gives Mia time to think.',sample:'Three times four is twelve. Repeat it twice.',
       choices:['Show new groups of dots and let Mia count.','Show the same answer using bigger letters.','Say the total again before showing the dots.'],
       retry:'Look for a way Mia can try a new example herself.',result:'Here are two groups of three dots. ●●●  ●●●  How many dots are there altogether?'},
      {title:'A clock in the kitchen',story:'I’m eight. I get mixed up about half past two. Ask AI to explain with a clock and let me try.',
       example:'Explain half past two to an eight-year-old. Show where both clock hands go, then give me a different time to try.',
       why:'A picture and a new time let Mia test the idea.',sample:'Half past two means 2:30. Remember that.',
       choices:['Show both hands and let Mia try half past three.','Write 2:30 three different ways.','List half past every hour with its answer.'],
       retry:'Mia needs to practice moving the hands.',result:'At 2:30 the long hand is at 6 and the short hand is halfway from 2 to 3. Where would they go at 3:30?'}
    ],
    picnicEnd:[
      {title:'The garden path',story:'I have 10 stepping stones for two equal paths. I want to do the thinking. What should I ask AI?',
       example:'Give me one first step for sharing 10 stones between two paths. Stop before the answer.',
       why:'A stopping point leaves the next move to Mia.',sample:'Put five stones on each path.',
       choices:['Use a new number, give one starting move and wait.','Explain why five on each side works.','Draw the two finished paths and let Mia count.'],
       retry:'Mia already heard the answer. Let her try with a new number.',result:'Try 8 stones. Put one on each path. What would you do next?'},
      {title:'The pattern puzzle',lesson:'If the reply spoils the pattern, try different beads and ask for just one clue.',story:'My beads go red, blue, blue, red, blue, blue. I want one clue about what comes next.',
       example:'Give one clue for spotting the repeating group of beads. Stop before naming the next color.',
       why:'Naming the kind of clue keeps the next color a surprise.',sample:'Red comes next because the pattern repeats.',
       choices:['Try new beads and ask where the pattern repeats.','Explain why red comes next with a bigger diagram.','Name the next three beads and ask Mia to repeat them.'],
       retry:'Pick a fresh pattern that leaves Mia a decision.',result:'Try green, green, gold, green, green, gold. Where do you see the same group again?'}
    ]
  };
  const thirdChoice={
    birthdayEnd:'Change the meeting time and keep the location.',
    posterEnd:'Restore the old background and shrink the number.',
    pizzaEnd:'Use the same answer in a longer explanation.',
    picnicEnd:'Show three equal piles and label each with the answer.'
  };
  const visit={};
  function nextExercise(id) {
    const base=lessons[id], key=window.PVPlayer.key('promptville.practice.'+id);
    const saved=visit[key]??window.PVPlayer.get(key);
    const items=[{...base,choices:[...base.choices,thirdChoice[id]]},...extras[id]];
    const cursor=Number.isSafeInteger(saved)&&saved>=0?saved%items.length:0;
    const x={...base,...items[cursor],correct:cursor?0:base.correct};
    const right=x.choices[x.correct];
    const choices=x.choices.slice();
    for(let i=choices.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [choices[i],choices[j]]=[choices[j],choices[i]];
    }
    return {...x,choices,correct:choices.indexOf(right),advance(){
      visit[key]=(cursor+1)%items.length;
      try {localStorage.setItem(key,JSON.stringify(visit[key]));} catch {}
    }};
  }
  function open(id,backToGame){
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
      for(const [key,item] of Object.entries(lessons))btn(item.skill,()=>play(key),true);
    }
    function play(key){
      const x=nextExercise(key);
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
          if(first)window.PVShare?.send([0,3,6,7][['birthdayEnd','posterEnd','pizzaEnd','picnicEnd'].indexOf(key)],'check',Number(i===x.correct));
          first=false;
          if(i!==x.correct){feedback.textContent=x.retry+' Try again.';feedback.scrollIntoView({block:'nearest'});return;}
          x.advance();
          task.innerHTML='<h3 tabindex="-1">That helps '+x.person+'!</h3><p>A better reply could be</p><p class="example">'+x.result+'</p><p>'+x.lesson+'</p><p>Try this with someone at home. Use made-up names and check the reply together.</p>';
          btn('Try a new example',()=>play(key),true,task);
          btn('Back to my game',()=>{d.close();if(!id)backToGame?.();},false,task);
          task.querySelector('h3').focus();task.scrollIntoView({block:'start'});
        },true,task));
        task.append(feedback);task.querySelector('h3').focus();task.scrollIntoView({block:'start'});
      },false,compare);
    }
    d.querySelector('.close').onclick=()=>d.close();
    d.onclose=()=>d.remove();
    document.body.append(d);d.showModal();
    if(lessons[id])play(id);else menu();
  }
  return {open};
})();
