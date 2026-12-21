(() => {
  'use strict';
  const H = window.PVHistory, G = window.PVGameHelp;
  const birthday = window.PromptvilleStory, bake = window.PromptvilleBake;
  const storyFor = chat => chat.story === 'bake' ? bake : birthday;
  let story = birthday;
  const P = window.PVPlayer, R = window.PVRounds;
  const key = P.key('promptville.' + story.id + '.v1');
  const $ = selector => document.querySelector(selector);
  const feed = $('#feed'), panel = $('#panel'), box = $('#message'), dock = $('#dock');
  const html = text => String(text).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  const button = (action, text, cls = '', extra = '') => '<button type="button" data-action="' + action + '" class="' + cls + '" ' + extra + '>' + html(text) + '</button>';
  const newChat = () => ({ id: crypto.randomUUID?.() || Math.random().toString(36).slice(2), turns: [], draft: '', attached: false, completed: false, challenge: '' });
  function initial() {
    const chat = newChat();
    return { chats: [chat], active: chat.id, large: false, storyVersion: 2 };
  }
  let db = initial(), storage = true;
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (data && Array.isArray(data.chats) && data.chats.length && data.chats.every(c => c && typeof c.id === 'string' && Array.isArray(c.turns) && typeof c.draft === 'string') && data.chats.some(c => c.id === data.active)) db = data;
  } catch { /* A fresh game also works with browser storage disabled. */ }
  if (db.storyVersion !== 2) {
    for (const chat of db.chats) {
      let state;
      for (const turn of chat.turns) {
        turn.result = story.answer(turn.q, state, turn.attached);
        state = turn.result.state;
      }
    }
    db.storyVersion = 2;
  }
  const current = () => db.chats.find(c => c.id === db.active);
  let hint = false, timer, utterance, opener;
  function save() {
    try { localStorage.setItem(key, JSON.stringify(H.chatData(db))); storage = true; }
    catch {
      if (storage) announce('Progress will last for this visit only. Browser storage is unavailable.');
      storage = false;
    }
  }
  function announce(message) {
    clearTimeout(timer);
    const status = panel.open ? $('#panel-status') : $('#status');
    if (!status) return;
    status.textContent = message;
    timer = setTimeout(() => { status.textContent = ''; }, 4500);
  }
  const note = () => '<blockquote class="note"><strong>' + html(story.neighbor) + '</strong><p>' + html(story.note) + '</p></blockquote>';
  const summary = card => [story.cardTitle(card), ...story.cardLines(card)].join(' · ');
  const lastCard = () => current().turns.at(-1)?.result.state.card;

  const portraits = {day:'art/party.jpg', night:'art/moon.jpg'};
  function invitation(result, guest) {
    const f = result.card, scene = birthday.artFor(f), title = birthday.cardTitle(f);
    const picture = guest ? '' : '<img class="portrait" alt="" src="' + portraits[scene] + '">';
    const split = title.match(/^Come celebrate (.+’s) (birthday!)$/);
    const heading = split
      ? '<span class="lead">Come celebrate </span><span class="name">' + html(split[1]) + '</span> <span class="occasion">birthday!</span>'
      : '<span class="custom">' + html(title) + '</span>';
    const [when, where] = birthday.cardLines(f);
    return '<figure class="invite ' + scene + '" aria-label="' + html(birthday.cardLabel) + '"><h3>' + heading +
      '</h3>' + picture + '<div class="details"><p>' + html(when) + '</p><p>' + html(where) +
      '</p>' + (f.wording?.short ? '' : '<p class="closing">Save room for cake!</p>') + '</div></figure>';
  }

  // Use the displayed words, including corrections, and wrap long names without shrinking the date.
  async function invitationCanvas(card) {
    const photo = card.querySelector('.portrait');
    await photo.decode();
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    const night = card.classList.contains('night');
    const paper = night ? '#10243a' : '#fff0cf', ink = night ? '#fff0cf' : '#103f41';
    const accent = night ? '#ffbe51' : '#b3291b';
    const blocks = [];
    function words(text, font, height, color, spacing=0) {
      ctx.font = font; ctx.letterSpacing = spacing+'px';
      let line = '';
      function push() { blocks.push({line,font,height,color,spacing}); line=''; }
      for (const word of text.trim().split(/\s+/)) {
        if (line && ctx.measureText(line+' '+word).width > 1280) push();
        if (line) line += ' ';
        for (const ch of word) {
          if (line && ctx.measureText(line+ch).width > 1280) push();
          line += ch;
        }
      }
      if (line) push();
    }
    const get = sel => card.querySelector(sel).textContent;
    if (card.querySelector('.lead')) {
      words(get('.lead').toUpperCase(),'bold 58px Arial',100,ink,10);
      words(get('.name'),'italic bold 222px Georgia',268,accent);
      words(get('.occasion').toUpperCase(),'bold 104px Georgia',146,ink,6);
    } else words(get('.custom'),'italic bold 132px Georgia',160,accent);
    blocks.push({art:true,height:Math.round(1380*photo.naturalHeight/photo.naturalWidth)+100});
    words(get('.details p'),'bold 94px Georgia',136,ink);
    words(get('.details p+p'),'italic bold 96px Georgia',132,accent);
    if (card.querySelector('.closing')) words(get('.closing'),'italic 68px Georgia',150,ink);
    const content = blocks.reduce((n,b)=>n+b.height,0);
    canvas.width=1500; canvas.height=Math.max(2100,content+360);
    ctx.fillStyle=paper; ctx.fillRect(0,0,1500,canvas.height);
    ctx.strokeStyle=ink; ctx.lineWidth=8; ctx.strokeRect(32,32,1436,canvas.height-64);
    ctx.lineWidth=2; ctx.strokeRect(46,46,1408,canvas.height-92);
    let y=115, gap=(canvas.height-230-content)/4;
    ctx.textAlign='center'; ctx.textBaseline='middle';
    y+=gap;
    for (const b of blocks) {
      if (b.art) {
        y+=gap; ctx.drawImage(photo,60,y+50,1380,b.height-100); y+=gap;
      } else {
        ctx.fillStyle=b.color; ctx.font=b.font; ctx.letterSpacing=b.spacing+'px';
        ctx.fillText(b.line,750,y+b.height/2,1280);
      }
      y+=b.height;
    }
    return canvas;
  }
  async function saveInvitation(card) {
    const canvas = await invitationCanvas(card);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob); link.download='Birthday-invitation.png';
    document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    announce('Your invitation is ready. Check your downloads for the picture.');
  }
  function preview(card, hypothetical = false) {
    const facts = hypothetical ? { ...card, time: '3 AM' } : card;
    const night = story.artFor(facts) === 'night';
    const art = night ? 'night' : 'day';
    const atDiner = facts.place.toLowerCase().replace(/[’']/g, '') === 'roses diner';
    const illustration = atDiner ? art : (night ? 'sleepy' : 'awake');
    const caption = night
      ? 'The invitation says ' + facts.time + '. ' + (facts.time.endsWith('AM') ? 'The guests would bring the cake in their pajamas!' : 'The guests would arrive after dark.')
      : 'The guests would arrive for cake at ' + facts.time + '.';
    show(hypothetical ? 'What if it said 3 AM?' : 'Guest preview',
      invitation({card:facts}, true) + '<img class="guest-art" src="' + story.art[illustration] + '" alt="' + html(story.alt[illustration]) + '">' +
      '<p>' + html(caption) + '</p>' + (hypothetical ? '<p>Your invitation still says ' + html(card.time) + '.</p>' : '') +
      button('close', 'Back to my invitation'));
    panel.classList.add('guest-panel');
    react(night?'sleepy':'guests',panel.querySelector('.guest-art'));
  }
  function posterMarkup(p, canUndo) {
    return '<figure class="poster"><canvas width="1200" height="1500" role="img" aria-label="' + html(bake.describe(p)) + '"></canvas></figure>' +
      '<div class="row poster-actions">' + button('save-poster','Save poster') + (canUndo ? button('undo-poster','Undo last change','plain') : '') + '</div>';
  }
  const readablePoster=window.PVLearn.readablePoster;
  function turnMarkup(turn, index, latest, canUndo) {
    const r = turn.result;
    const actions = 'data-turn="' + index + '"';
    const who = $('.intro .speaker').cloneNode(true);
    who.tabIndex = -1;
    const faces = {helping:'art/helping.jpg', thinking:'art/thinking.jpg', cheering:'art/cheering.jpg'};
    const expression = r.ready || r.kind === 'poster' ? 'cheering' :
      r.kind === 'clarify' || r.kind === 'miss' || r.text?.endsWith('?') ? 'thinking' : 'helping';
    who.querySelector('img').src = faces[expression];
    who.dataset.expression = expression;
    let ending = '';
    if (story === bake && latest && r.state.poster) ending = posterMarkup(r.state.poster, canUndo);
    if (r.card && latest) {
      const cue = r.ready ? story.completedCue : story.reviewCue(r.card);
      const extras = '<div class="row card-tools">' + button('guest-preview', 'Preview as a guest', 'plain', actions) +
        button('save-invite','Save invitation','plain',actions) + '</div>';
      ending='<p class="outcome">' + html(cue) + '</p>';
      if (r.ready) {
        const alreadyHung = current().completed && JSON.stringify(postedCard()) === JSON.stringify(r.card);
        ending += alreadyHung ? button('challenge',story.challengeLabel) :
          button('finish',current().completed ? 'Replace the invitation on the door' : story.finishLabel);
      }
      ending += extras;
      if (r.ready) ending += button('what-if', 'What if it said 3 AM?', 'link', actions);
    }
    if (latest && (r.card || r.state.poster)) {
      ending += '<aside class="takeaway"><strong>' + (story === bake ? 'Try changing just one thing' : 'Keep the conversation going') +
        '</strong><p>' + (story === bake ? (readablePoster(r)?'The big letters stand out and the time still matches Rose’s note. Try the same trick on a flyer at home.':'Tell me what to change and what to keep. Then check your poster.') :
        r.ready?'You gave the name, place, day and time. That works for a family reminder too. Check the details before you send it.':
        'If something looks wrong, type a correction below. You can keep the rest of the invitation.') +
        '</p>' + button('reuse','Use this prompt in another AI chat','plain') + '</aside>';
    }
    if(latest && story===bake && r.state.poster){
      const request=r.state.poster.size<2?'I’m still squinting from the bench. Can you ask Haven for bigger letters?':'I can read it! Does the day and time match Rose’s note?';
      const clue='<p class="aside-line"><strong>Biscuit</strong>'+request+'</p>';
      ending=(readablePoster(r)?Storybook.markup('posterEnd'):R.level(current(),'bake')==='Harder'?
        '<details><summary>Ask for a poster clue</summary>'+clue+'</details>':clue)+ending;
    }
    if(latest && r.card && /3 AM/i.test(r.card.time))
      ending='<p class="aside-line"><strong>Biscuit</strong> Three in the morning? I’ll still be asleep! Can you check Rose’s note?</p>'+ending;
    // Keep story clues separate from Haven's reply. The player decides what to share.
    let reminder='';
    if(latest && story!==bake && r.kind==='clarify'){
      if(r.state.ask==='person'){
        const opening=current().turns.length===1 && current().coach;
        const wording=opening?.arm===1 ? 'Try “It’s for Biscuit.” You can also tap below to put the name in your reply.' : 'It’s <b>Biscuit’s</b> birthday. Type Biscuit below or tap to put the name in your reply.';
        reminder='<aside class="aside-line"><strong>From Rose’s note</strong><span'+(opening?' class="coach"':'')+'>'+wording+'</span><br>'+button('fill-biscuit','Use Biscuit','plain')+'</aside>';
      }
      else if(['details','day','time','place','period'].includes(r.state.ask))reminder='<aside class="aside-line"><strong>From Rose’s note</strong>Saturday at <b>3 PM</b> at <b>Rose’s Diner</b>.</aside>';
    }
    if(reminder && R.level(current(),'birthday')==='Harder') reminder='<details><summary>Check Rose’s reminder</summary>'+reminder+'</details>';
    const [tip,rating]=latest && current().startedWeek ? feedback(current()) : ['',''];
    return '<article class="turn' + (story === bake && latest && r.state.poster ? ' has-poster' : '') + '"><div class="bubble">' + html(turn.q) + (turn.attached ? '<div class="small">Sent with this message · ' + html(story.noteTitle) + '</div>' : '') +
      '</div><div class="turn-tools">' + button('edit', 'Edit a copy', 'link', actions) + button('copy-request','Copy request','link',actions) +
      '</div>' + who.outerHTML + '<p class="reply">' + html(r.text) + '</p>' + reminder + (r.card ? invitation(r) : '') + tip + ending + (current().reached && (current().story==="bake" || current().completed) ? rating : '') + '</article>';
  }
  function fit() {
    dock.classList.toggle('drafting',!!box.value.trim());
    if(!box.value.trim())dock.classList.remove('requested-example');
    box.style.height = 'auto';
    box.style.height = Math.min(box.scrollHeight + 2, 104) + 'px';
    $('#send').disabled = !box.value.trim() && !current().attached;
  }
  function suggestion() {
    const c = current(), last = c.turns.at(-1)?.result;
    const el = $('#suggestion');
    if(!last && !hint && story===birthday && R.level(c,'birthday')==='Harder'){
      el.innerHTML=button('hint','Show an example','link'); return;
    }
    if (story === bake && !hint && last?.kind !== 'hint') {
      el.innerHTML = last?.state.poster && last.kind !== 'miss' ? '' : button('bake-hint','Get a hint','link');
      return;
    }
    if (last?.ready && !hint) { el.replaceChildren(); return; }
    if (story === bake && (hint === 'clue' || (!hint && last?.kind === 'hint'))) {
      el.innerHTML = '<p class="guidance">' + (last?.state.poster ? 'What should stand out from across the park?' : 'What could Rose hang up so people see the sale?') + '</p>' + button('hint','Show an editable example','link');
    } else if (!last || hint || last.kind === 'hint') {
      let exampleText = story.exampleFor(last?.state);
      if(story===birthday && last?.card && !last.ready){
        const clean=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,'');
        if(['person','day','place'].some(k=>clean(last.card[k])!==clean(birthday.goal[k])))
          exampleText='Make it for Biscuit on Saturday at 3 PM at Rose’s Diner.';
      }
      el.innerHTML = '<p class="guidance">Type your own words or try this</p><button type="button" class="fill" data-action="fill"><span>' +
        html(exampleText) + '</span><b>Fill in</b></button>';
    } else {
      el.innerHTML = button('hint', 'Show an example', 'link');
    }
  }
  const visibleTip=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.intersectionRatio>=0.5 && e.target.isConnected) && current().coach){
      current().coach.seen=true; R.help(current()); save();
    }
  },{threshold:0.5});
  function paint(position = 'stay') {
    const c = current(), old = feed.scrollTop;
    story = storyFor(c);
    const baking = story === bake;
    document.title = story.title + ' · Promptville';
    $('#title').textContent = story.title;
    $('#brief').textContent = story.note;
    $('.intro picture').hidden = baking;
    $('#bakery-front').hidden = !baking;
    const receipt = $('#door-receipt');
    receipt.hidden = !baking || !postedCard();
    if (!receipt.hidden) drawCard(receipt.querySelector('canvas'),postedCard());
    $('#lesson').textContent = R.label(c,baking?'bake':'birthday');
    $('.welcome').textContent = baking ? 'Ask me for a poster. Then tell me what to change.' : 'Ask me to make an invitation. You can give me the details as we go.';
    if(R.level(c,baking?'bake':'birthday')==='Harder')
      $('.welcome').textContent=baking ? 'Try a new challenge. Ask for a poster, then change two things in one message. Help is still available.' : 'Try a new challenge. Can you give me every party detail in one message? You can still ask for an example.';
    if (baking && R.level(c,'bake')==='Beginner') $('.welcome').textContent='Ask for a bake sale sign. Then check the lettering and time against Rose’s note.';
    box.placeholder = c.turns.length ? 'Reply or ask for a change…' : baking ? 'Ask for a poster…' : 'Ask for an invitation…';
    $('.intro > .small').textContent = 'A prompt is your message to AI. Practice with made-up details.';
    feed.setAttribute('aria-label', story.chatLabel);
    document.documentElement.classList.toggle('large', Boolean(db.large));
    $('#size').setAttribute('aria-pressed', String(Boolean(db.large)));
    const canUndo = baking && bake.revisions(c.turns).length > 1;
    $('#turns').innerHTML = c.turns.map((turn,i) => turnMarkup(turn,i,i === c.turns.length - 1,canUndo)).join('');
    feed.querySelectorAll('.theatre').forEach(el=>Storybook.line(el));
    visibleTip.disconnect();
    const coach=feed.querySelector('.part-help > p, .coach');
    if(coach) visibleTip.observe(coach);
    const canvas = feed.querySelector('.poster canvas');
    if (canvas) window.PromptvillePoster.draw(canvas,c.turns.at(-1).result.state.poster)
      .catch(() => announce('The poster picture could not open. Try reopening the game.'));
    $('#attachment').hidden = !c.attached;

    box.value = c.draft;
    suggestion();
    fit();
    if (position === 'top') feed.scrollTop = 0;
    else if (position === 'reply') {
      const last = $('#turns').lastElementChild;
      if (!last) { feed.scrollTop = 0; return; }
      const speaker = last.querySelector('.speaker');
      speaker.focus({ preventScroll:true });
      let target = feed.clientHeight > 420 && last.querySelector('.bubble').clientHeight < 98 ? last : speaker;
      if (last.querySelector('.invite')) target=last.querySelector('.reply');
      if (canvas) {
        target = last;
        if (last.offsetHeight > feed.clientHeight && getComputedStyle(last).display !== 'grid') target = speaker;
      }
      target = last.querySelector('.part-help') || target;
      feed.scrollTop += target.getBoundingClientRect().top - feed.getBoundingClientRect().top - 8;
    } else if (position === 'end') feed.scrollTop = feed.scrollHeight;
    else feed.scrollTop = old;
  }
  function stopVoice() {
    if (!utterance) return;
    utterance = null;
    window.speechSynthesis?.cancel();
    document.querySelectorAll('[data-action=listen]').forEach(b=>b.textContent='Listen');
    startBed();
  }
  function listen() {
    Storybook.pause();
    silence();
    if (utterance) { stopVoice(); return; }
    const synth = window.speechSynthesis;
    const voices = synth?.getVoices()?.filter(v => v.localService && /^en\b/i.test(v.lang));
    if (!voices?.length || !window.SpeechSynthesisUtterance) {
      announce('Read-aloud needs an English voice installed on this device.');
      return;
    }
    const last = current().turns.at(-1)?.result;
    const scene=[...(panel.open?panel:document).querySelectorAll('.theatre')].find(el=>el.getClientRects().length);
    const dialogue=scene && [scene.querySelector('.line strong').textContent+' says',
      ...Array.from(scene.querySelectorAll('.line span'),s=>s.textContent.trim()),
      ...(scene.querySelectorAll('.responses button').length>1?Array.from(scene.querySelectorAll('.responses button'),b=>b.textContent+'.'):[])].join(' ');
    const speech = new SpeechSynthesisUtterance(dialogue || (!opening.hidden ? opening.innerText : !pizza.hidden ? window.PVPizzaView.listening() : [story.note, last?.text, last?.card && summary(last.card), last?.state.poster && bake.describe(last.state.poster), current().draft].filter(Boolean).join(' ')));
    speech.voice = voices[0]; speech.lang = voices[0].lang; speech.rate = .92;
    speech.onend = () => { if (utterance === speech) stopVoice(); };
    speech.onerror = () => { if (utterance === speech) { stopVoice(); announce('The device couldn’t play that voice.'); } };
    GameScore.stop();utterance = speech; document.querySelectorAll('[data-action=listen]').forEach(b=>b.textContent='Stop'); synth.speak(speech);
  }
  function closePanel() {
    if (!panel.open) return;
    stopVoice();panel.close();
    $('#panel-body').replaceChildren();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    else $('#message').focus({ preventScroll: true });
  }
  function show(title, body) {
    stopVoice();
    panel.classList.remove('guest-panel');
    if (!panel.open) opener = document.activeElement;
    $('#panel-title').textContent = title;
    $('#panel-body').innerHTML = body + '<p id="panel-status" role="status"></p>';
    if (!panel.open) panel.showModal();
    $('.close').focus({ preventScroll: true });
    panel.scrollTop = 0;
  }
  function showNote() {
    if (story === bake) return show(bake.noteTitle, note() + button('close','Back to my poster'));
    const card = lastCard();
    const comparison = card ? '<p><strong>Your invitation</strong><br>' + html(summary(card)) + '</p>' : '';
    show(story.noteTitle, note() + comparison + '<p class="small">' + (current().turns.some(turn => turn.attached) ? 'You’ve shared this note in this chat.' : 'Haven can read this note once you send it in the chat.') + '</p>' + button('add-note', 'Attach Rose’s note') + button('close', 'Back to chat', 'link'));
  }
  function showHistoryChoice() {
    const keep = H.keep();
    show('Chat history on this device', '<p>Choose what happens to future messages and drafts. Earlier chats, finished creations and game progress stay saved.</p><p>Current choice: <strong>' +
      (keep ? 'Keep future chats' : 'This visit only') + '</strong></p>' +
      button('keep-chat','Keep future chats','plain','aria-pressed="' + keep + '"') +
      button('visit-chat','This visit only','plain','aria-pressed="' + !keep + '"') + button('close','Back to game','link'));
  }
  function reportContext() {
    if (!pizza.hidden) return window.PVPizzaView.reportContext();
    const last = current().turns.at(-1)?.result;
    return story === bake ? {game:'bake', step:G.bakePart(last)} : {game:'birthday', step:G.birthdayPart(last)};
  }
  function showConfusion() {
    const {game} = reportContext();
    show('Which part was confusing?', '<p>Tap the part you’d like help with.</p><div class="confusion-options">' +
      Object.entries(G.parts[game]).map(([key, entry]) => button('confused-part', entry[0], 'plain', 'data-choice="' + key + '"')).join('') + '</div>');
  }
  function showHistory() {
    const list = db.chats.map((c, index) => {
      const prompt = c.turns.at(-1)?.q || c.draft || 'No messages yet';
      const caption = c.completed ? birthday.completedLabel : storyFor(c).chatLabel + (c.id === db.active ? ' · Current' : '');
      return '<button class="plain history-item" data-action="resume" data-index="' + index + '"><strong>' + caption +
        '</strong><span>' + html(prompt.slice(0, 90)) + '</span></button>';
    }).join('');
    show('Chat history', button('history-choice','Chat history on this device','plain') + list);
  }
  function dinerChat() {
    const c = current();
    if (storyFor(c) === birthday) return c;
    return db.chats.find(chat => chat.id === c.source && storyFor(chat) === birthday)
      || db.chats.find(chat => storyFor(chat) === birthday);
  }
  // Keep the version actually hung. Older saves only recorded completion.
  function postedCard() {
    if (db.hungCard) return db.hungCard;
    const old = db.chats.find(c => c.completed);
    return old?.turns.slice().reverse().find(t => t.result.ready)?.result.card;
  }
  function townPoster() {
    const diner = dinerChat();
    const sale = story === bake ? current() : db.chats.find(c => c.story === 'bake' && c.source === diner?.id);
    return sale?.turns.at(-1)?.result.state.poster || db.parkPoster ||
      db.chats.find(c => c.story === 'bake' && c.turns.at(-1)?.result.state.poster)?.turns.at(-1).result.state.poster;
  }
  function drawCard(target, facts) {
    const wrap = document.createElement('div');
    wrap.innerHTML = invitation({card:facts});
    invitationCanvas(wrap.firstElementChild).then(source => {
      target.width = target.classList.contains('map-card') ? 144 : 420;
      target.height = Math.round(target.width * source.height / source.width);
      const ctx = target.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source,0,0,target.width,target.height);
      target.dataset.ready = 'true';
    }).catch(() => announce('The picture could not open. Your invitation is still in the chat.'));
  }
  function showDoor(celebrate=false) {
    const card = postedCard();
    if (!card) return;
    show(celebrate?'You did it!':'On the diner door', '<div class="door-scene"><canvas aria-hidden="true"></canvas></div><p>' +
      html([birthday.cardTitle(card), ...birthday.cardLines(card)].join(' · ')) +
      '</p>' + (celebrate?'<p>Your invitation is up! In a real AI chat, you can add details and fix mistakes the same way.</p><div class="row">'+button('challenge','Try the bake sale')+button('town','Games','plain')+'</div>':'') +
      (celebrate && current().startedWeek ? feedback(current())[1] : '') +
      button('read-hung','Read the invitation','link') + ' ' + button('close','Back to the game','plain'));
    drawCard(panel.querySelector('.door-scene canvas'),card);
    if(celebrate){
      panel.querySelector('.door-scene').insertAdjacentHTML('beforebegin',Storybook.markup('birthdayEnd'));
      panel.querySelector('.theatre').insertAdjacentHTML('beforeend',button('listen','Listen','link'));
      Storybook.line(panel.querySelector('.theatre'));
      react('birthday',panel.querySelector('.theatre'),true);
    }
  }
  function showFlyer() {
    const poster = townPoster();
    if (!poster) return;
    show('At the bake sale', '<canvas class="park-print" width="1200" height="1500" role="img" aria-label="' +
      html(bake.describe(poster)) + '"></canvas>' + button('close','Back to the game'));
    window.PromptvillePoster.draw(panel.querySelector('.park-print'),poster).catch(() => announce('Couldn’t open the poster.'));
  }
  function reusePrompt(result) {
    const card = result.card;
    const poster = result.state.poster;
    const prompt = card
      ? 'Write a birthday invitation for ' + card.person + (card.age ? ', turning ' + card.age : '') +
        '. Include ' + birthday.cardLines(card).slice(0,2).join(' at ') + '. Keep it short and friendly. Ask me if you need more details.'
      : 'Design a bake sale poster for ' + poster.day + ' at ' + bake.timeOf(poster) +
        ' in the park. Use the title “Rose’s Diner Bake Sale”, ' + ['small', 'easy-to-read', 'extra large'][poster.size] +
        ' ' + poster.color + ' lettering, and a picture of cherry pie and cookies' +
        (poster.cupcakes ? ' with cupcakes.' : ' without cupcakes.');
    show('Try it in a real AI chat',
      '<p>A prompt is what you ask AI to do. Here are the details from your ' + (card ? 'invitation' : 'poster') +
      ' in one request.</p><label for="reuse-text"><strong>Change it to fit your plans</strong></label>' +
      '<textarea id="reuse-text" rows="5"></textarea><div class="row">' + button('copy-full','Copy prompt') +
      button('close','Back to game','plain') + '</div><p>Paste it into ChatGPT or Claude when you’re ready. Copying sends nothing. Leave out private details.</p>' +
      '<p><strong>Check the result.</strong> Did it keep the day, time and place? Try a follow-up like “' +
      (card ? 'Make it more playful but keep the party details.' : 'Make the time easier to read and keep the colors.') + '”</p>');
    $('#reuse-text').value = prompt;
  }
  const L=window.PVLearn;
  function learning(){
    return db.learning ||= {local:{v:1,id:P.id,rev:0,weeks:{}},pool:[]};
  }
  const ratings=['Confusing','Okay','Fun'];
  function feedback(c){
    const tip=G.markup(c.story === 'bake' ? 'bake' : 'birthday', c.stuck, c.coach?.arm);
    return [tip,'<details class="rating" '+(c.reached?'open':'')+'><summary>How was this game?</summary><p>Optional. Your rating stays here unless you share results.</p><div class="row">'+
      ratings.map((x,i)=>button('rate',x,'plain','aria-pressed="'+(c.rating===i)+'" data-score="'+i+'"')).join('')+'</div><p role="status">'+(c.rating!=null?'Rating saved. You can change it anytime.':'')+'</p>'+button('stats','View progress','link')+'</details>'];
  }
  const percent=(w,n)=>n?Math.round(100*w/n)+'%':'No attempts yet';
  function bar(label,w,n,rate=true){
    return '<div class="measure"><strong>'+html(label)+'</strong><span>'+(rate?(n?percent(w,n)+' · '+w+' of '+n:'No attempts yet'):w)+'</span><div aria-hidden="true"><i style="width:'+(n?100*w/n:0)+'%"></i></div></div>';
  }
  let incoming=null;
  function syncHomework(){
    const r=learning().local, counts=[...window.PVPizzaView.counts(false),...window.PVPizzaView.counts(true)];
    if(JSON.stringify(r.homework)!==JSON.stringify(counts)){r.homework=counts;r.rev++;save();}
  }
  const homework=reports=>[0,1,2,3].map(i=>reports.reduce((n,r)=>n+(r.homework?.[i]||0),0));
  function stats(snapshot=null){
    syncHomework();
    const {local,pool}=learning(), reports=snapshot?[snapshot]:[local,...pool], a=L.total(reports);
    const dates=[...new Set(reports.flatMap(r=>Object.keys(r.weeks)))].sort();
    const stalls=L.stages.map((label,i)=>[label,a[5+i*5]]).sort((x,y)=>y[1]-x[1]);
    const nextTests=['Can someone start an invitation in their own words?', 'Can they find the party details in Rose’s note?', 'Can they spot and fix a wrong time?', 'Can they ask for a bake sale poster?', 'Can they enlarge the letters while keeping Saturday at 10 AM?'];
    const top=stalls[0][1], tied=stalls.filter(([,n])=>n===top);
    let attempts=0, advances=0;
    L.stages.forEach((_,i)=>{const [n,w,m,v]=a.slice(6+i*5);attempts+=n+m;advances+=w+v;});
    const insight='<h3>What to test next</h3>'+(top?
      '<p>Most turns without progress ('+top+(tied.length>1?' each':'')+', including help requests)</p>'+tied.map(([name])=>'<p><strong>'+name+'</strong> · '+nextTests[L.stages.indexOf(name)]+'</p>').join(''):
      '<p>No sticking points recorded yet. Try a story with a beginner and watch where they pause.</p>')+
      bar('Progress on the attempt after a hint',advances,attempts)+
      '<p class="small">Invitation and poster only. These counts include repeat tries. To check learning, ask the player to try a different task without hints.</p>';
    show('Learning dashboard','<section class="report"><p>'+ (snapshot?'Shared snapshot. These totals are separate from your own results.':pool.length?'This browser and '+pool.length+' imported reports.':'This browser only. Other phones can share a report with you.')+'</p>'+
      (snapshot?'':button('round-stats','Stats by game and difficulty','plain'))+insight+'<p class="small">For the two games below, we count a requested hint that appeared on screen or an example opened during the challenge. A character can still offer a tip automatically. Older saves may count help differently.</p>'+(['Pizza fractions','Picnic prompt challenges'].map((title,index)=>
        '<section class="pizza-counts"><h3>'+title+'</h3>'+
        homework(reports).slice(index*2,index*2+2).map((n,i)=>'<p>'+['Finished with recorded help','Finished with no recorded help'][i]+' <strong>'+html(n)+'</strong></p>').join('')+'</section>').join(''))+
      '<div class="score">'+(a[0]?percent(a[1],a[0]):'Ready to play')+'</div><p>'+a[1]+' of '+a[0]+' practice chats reached the goal. Replays count separately.</p>'+
      '<p class="small">Match Rose’s invitation or make a large-print poster for Saturday at 10 AM. Older reports may count a color edit as success.</p>'+
      '<h3>Success by starting week</h3>'+(dates.map(d=>{const x=L.sum(reports.map(r=>r.weeks[d]).filter(Boolean));return x[0]?bar(d,x[1],x[0]):'';}).join('')||'Play a story to start your chart.')+
      '<h3>Where people needed help</h3><p>Turns without measured progress, including requests for help.</p>'+stalls.map(([k,v])=>bar(k,v,stalls[0][1],false)).join('')+
      '<h3>Common mix-ups</h3><p>Each draft counts, so a repeated mistake can appear more than once.</p>'+
      ['Different birthday name','Different party day','Different party time','Different party place','Request not understood','Poster already looked that way'].map((k,i)=>bar(k,a[30+i],Math.max(...a.slice(30)),false)).join('')+
      '<h3>Which hints helped?</h3><p>How often did the next attempt move forward? A small sample can be misleading.</p>'+
      L.stages.map((k,i)=>{const [n,w,m,v]=a.slice(6+i*5);return '<details><summary>'+k+' · '+(n+m)+(n+m===1?' attempt':' attempts')+'</summary>'+bar('Clue',w,n)+bar('Sentence starter',v,m)+'<p>Next type to try here: '+(L.choose(a,i)?'a sentence starter':'a clue')+'</p></details>';}).join('')+
      '<h3>Player ratings</h3>'+ratings.map((k,i)=>bar(k,a[2+i],a[2]+a[3]+a[4],false)).join('')+
      '<details><summary>How the game learns</summary><p>For the first name reminder or after two misses on the same part, the character offers a clue or a sentence starter. Older saves can include earlier versions of these hints. It favors whichever more often leads to progress, but still tests the less familiar one. This is a two-choice bandit using UCB1.</p><p>Progress means starting the invitation conversation, adding correct details, matching the invitation, or making a poster or moving closer to large print and the correct schedule. When you move forward, the extra help fades. If you get stuck they return. You can always ask for help.</p><p>Ratings tell us how it felt. Only next-attempt results teach the hint picker. These charts cannot prove someone learned the skill. Try a fresh task without help to check.</p></details>'+
      (snapshot?button('stats','See my own dashboard'):button('share-stats','Share my results')+' '+button('snapshot','Share dashboard snapshot','plain')+' '+(pool.length?button('forget-pool','Manage imported reports','plain'):''))+'</section>');
  }
  function shareStats(){
    syncHomework();
    const local=learning().local;
    const url='https://bluezip231.github.io/play-promptville/#report='+btoa(JSON.stringify(local));
    show('Share my results','<p>Anyone with this link can see your weekly counts, homework totals, ratings and a random browser code that lets them update your report. It leaves out chats and imported reports. Nothing is sent until you share the link.</p><label>Report link<textarea id="report-link" readonly>'+html(url)+'</textarea></label>'+button('copy-stats','Copy report link')+' '+button('stats','Back','plain'));
  }
  function shareSnapshot(){
    syncHomework();
    const {local,pool}=learning(), weeks={};
    for(const r of [local,...pool]) for(const [d,a] of Object.entries(r.weeks))
      weeks[d]=L.sum([weeks[d]||L.blank(),a]);
    const url='https://bluezip231.github.io/play-promptville/#snapshot='+btoa(JSON.stringify({v:1,id:'0'.repeat(24),rev:0,weeks,homework:homework([local,...pool])}));
    show('Share dashboard snapshot','<p>This read-only link includes combined weekly counts, homework totals and ratings, including imported results. Anyone with it can view this snapshot. Chats and browser codes stay private. Share a fresh link when results change.</p><label>Snapshot link<textarea id="report-link" readonly>'+html(url)+'</textarea></label>'+button('copy-stats','Copy snapshot link')+' '+button('stats','Back','plain'));
  }
  const pizza = $('#pizza-game');
  function pizzaRoute(active) {
    for (const el of [feed, dock]) el.hidden=active;
    if (active) {closePanel(); stopVoice(); window.PVPizzaView.open();}
    else if (!pizza.hidden) {window.PVPizzaView.close(); paint();}
  }
  const opening=$('#opening');
  // Respect the device setting on every visit. Motion and music are independent.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let motionOverride=null;
  function updateMotion(){
    const moving=motionOverride ?? (!reduced.matches && !db.pauseTown);
    document.documentElement.classList.toggle('still',!moving);
    $('.village').classList.toggle('paused',!moving);
    $('.village').classList.toggle('opt-in',moving && reduced.matches);
    const control=$('#motion');
    control.title=moving?'Pause town animation':'Play town animation';
    control.setAttribute('aria-label',control.title);
    control.firstElementChild.textContent=moving?'Ⅱ':'▶';
  }
  reduced.addEventListener?.('change',()=>{motionOverride=null;updateMotion();});
  updateMotion();
  let playing=false;
  // Preserve a player's earlier explicit mute. New players hear the score after their first tap.
  if(db.background===undefined)db.background=!db.quiet;
  const effectsOn=()=>db.effects ?? !db.quiet;
  function musicLabels(){
    for(const button of document.querySelectorAll('.music-switch')){
      const on=db.background,label=on?'Mute music':'Turn music on';
      button.textContent='♫';button.classList.toggle('muted',!on);
      button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(on));
    }
    $('.sound-tip').textContent=db.background?'Each story has its own tune. Tap ♫ to mute.':'Music is off. Tap ♫ to turn it on.';
  }
  function silence(){TownMusic.stop();playing=false;GameScore.stopMusic();}
  function startBed(){
    if(!db.background||document.hidden||utterance){silence();return;}
    if(!navigator.userActivation?.hasBeenActive)return;
    if(!opening.hidden&&$('#guide').hidden){
      GameScore.stopMusic();
      if(!playing){playing=true;TownMusic.play(()=>{playing=false;}).catch(()=>{playing=false;});}
      return;
    }
    if(playing){TownMusic.stop();playing=false;}
    const id=!opening.hidden?$('#guide').dataset.story:!pizza.hidden?
      (window.PVPizzaView.picnic()?'picnic':'pizza'):current().story==='bake'?'poster':'invite';
    GameScore.music(id);
  }
  function toggleMusic(){
    db.background=!db.background;save();musicLabels();startBed();
    if(panel.open&&panel.querySelector('[data-action="background"]'))soundOptions();
  }
  function soundOptions(){
    const toggle=(action,label,on)=>button(action,label+(on?' · On':' · Off'),'plain','aria-pressed="'+on+'"');
    show('Sound and motion','<div class="settings">'+toggle('effects','Game sounds',effectsOn())+
      toggle('voices','Character voices',Storybook.voices)+toggle('background','Background music',!!db.background)+toggle('motion','Animations',!document.documentElement.classList.contains('still'))+
      '<p>'+(GameScore.track()?'Now playing '+GameScore.track()+'. ':'')+'Music pauses while Listen reads aloud.</p>'+button('close','Done')+'</div>');
  }
  function react(kind,target,win=false){
    if(win){
      const ending=kind==='poster'?feed.querySelector('.scene-posterEnd'):target;
      if(ending?.matches('.theatre'))Storybook.say(ending);
    }
    if(effectsOn()&&!document.hidden&&!utterance)GameScore.cue(kind);
    if(!target||!target.animate||reduced.matches||document.documentElement.classList.contains('still'))return;
    target.animate([{scale:'.96',rotate:'-1deg'},{scale:'1.015',rotate:'.5deg'},{scale:'1',rotate:'0deg'}],{duration:440,easing:'ease-out'});
    if(!win)return;
    const host=panel.open?panel:document.body;
    const bounds=(panel.open?panel:$('.game')).getBoundingClientRect();
    const burst=document.createElement('div');burst.className='confetti';burst.setAttribute('aria-hidden','true');
    host.append(burst);
    for(let i=0;i<32;i++){
      const bit=document.createElement('i'),side=i%2?1:-1;
      bit.style.background=['#df4e35','#f4ae22','#138c7c','#eb845a','#efc553'][i%5];
      bit.style.left=(bounds.left+bounds.width*(side===1?.07:.93))+'px';
      bit.style.top=(bounds.top+Math.min(230,bounds.height*.38))+'px';
      burst.append(bit);
      const x=side*bounds.width*(.08+Math.random()*.55),y=55+Math.random()*145;
      bit.animate([{transform:'translate(0,0)',opacity:0},{opacity:1,offset:.08},
        {transform:'translate('+x*.65+'px,-'+y+'px) rotate(240deg)',offset:.38,opacity:1},
        {transform:'translate('+x+'px,160px) rotate(640deg)',opacity:0}],
        {duration:1200+Math.random()*650,delay:i*7,easing:'ease-out',fill:'both'});
    }
    setTimeout(()=>burst.remove(),2200);
  }
  Storybook.voices=db.voices??effectsOn();
  document.addEventListener('toggle-voices',()=>{
    db.voices=Storybook.voices=!Storybook.voices;save();Storybook.voiceLabel();
    if(!db.voices)GameScore.hush();
  });
  document.addEventListener('neighbor-speaking',e=>{
    if(Storybook.voices&&!utterance&&!document.hidden)GameScore.speak(e.detail.who,e.detail.beats);
  });
  document.addEventListener('story-sound',e=>{if(!db.quiet&&effectsOn()&&!utterance)GameScore.cue(e.detail);});
  document.addEventListener('game-reaction',e=>{stopVoice();react(e.detail.kind,e.detail.target,e.detail.win);});
  function watch(id){
    closePanel();
    if(id!=='picnic')return $('[data-action="pick"][data-story="'+id+'"]').click();
    $('#guide').dataset.story=id;
    $('#guide h2').textContent='Mia’s picnic';
    $('#conversation').hidden=false;$('#mission').hidden=true;$('#first-move').hidden=true;
    $('#conversation').innerHTML=Storybook.markup(id)+button('skip-scene','Skip to practice','link');
    scene('guide');Storybook.start($('#conversation .theatre'));
  }
  document.addEventListener('picnic-movie',()=>watch('picnic'));
  document.addEventListener('story-ready',()=>{
    if($('#guide').dataset.story==='picnic'){
      scene(null);history.replaceState(null,'',location.pathname+location.search+'#picnic');
      pizzaRoute(true);(db.visited||={}).picnic=true;save();$('#pizza-title').focus();return;
    }
    Storybook.cancel();
    $('#conversation').hidden=true;$('#mission').hidden=false;$('#first-move').hidden=false;
    opening.scrollTop=0;$('#guide h2').focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{if(e.target.closest('.theatre button:not([data-action=listen])'))stopVoice();},true);
  window.addEventListener('click',startBed);
  window.addEventListener('pageshow',startBed);
  window.addEventListener('hashchange',()=>queueMicrotask(startBed));
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-action=music]'))startBed();},{passive:true});
  document.addEventListener('keydown',startBed);
  function scene(stage){
    document.querySelectorAll(".confetti").forEach(el=>el.remove());
    if(stage!=='guide')Storybook.cancel();
    release();
    closePanel();stopVoice();
    opening.hidden=!stage;

    $('.game').classList.toggle('welcoming',!!stage);
    $('#cover').hidden=stage!=='cover';$('#guide').hidden=stage!=='guide';
    $('#choices').hidden=stage!=='choices';opening.scrollTop=0;musicLabels();if(stage)startBed();
    if(stage){
      document.title='Welcome to Promptville';
      $('#'+stage+' [tabindex]').focus({preventScroll:true});

    }else{
      paint(current().turns.length?'end':'top');
      if(!pizza.hidden)document.title=(window.PVPizzaView.picnic()?'Mia’s picnic':'Pizza fractions')+' · Promptville';
      (pizza.hidden?feed:$('#pizza-title')).focus({preventScroll:true});
    }
  }
  window.addEventListener('pagehide',()=>{silence();GameScore.stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();GameScore.stop();}else startBed();});
  function openReport(){
    if(!opening.hidden)scene(null);
    pizzaRoute(['#fractions','#picnic'].includes(location.hash));
    if(location.hash==='#movie'){
      history.replaceState(null,'',location.pathname+location.search);
      return watch('invite');
    }
    if(location.hash==='#welcome'){
      history.replaceState(null,'',location.pathname+location.search);
      return scene('cover');
    }
    if(['#fractions','#picnic'].includes(location.hash)) return;
    if(location.hash.startsWith('#snapshot=')){
      try{return stats(L.parse(location.hash.slice(10)));}
      catch{return show('Couldn’t read this snapshot','Ask for a fresh link.');}
    }
    if(location.hash==='#round-stats') return roundStats();
    if(location.hash==='#progress') return stats();
    if(!location.hash.startsWith('#report=')) return;
    const raw=location.hash.slice(8);
    try{history.replaceState(null,'',location.pathname+location.search);}catch{}
    try{incoming=L.parse(raw);}catch{return show('Couldn’t read this report','Ask for a fresh link.');}
    const {local,pool}=learning(), old=pool.find(x=>x.id===incoming.id), a=L.total([incoming]);
    if(local.id===incoming.id || old?.rev>=incoming.rev) return show('Already counted',button('stats','View progress'));
    show('Shared practice results','<p>'+a[1]+' of '+a[0]+' chats reached the goal. Only add reports from testers you trust. This '+(old?'updates an earlier report':'adds these counts')+' on this browser and helps choose future hints. You can remove imports later.</p>'+button('import-stats','Include these results')+' '+button('close','Cancel','plain'));
  }
  function roundStats(){
    show('Stats',window.PVCharts.personal() + button('stats','Earlier learning dashboard','link'));
  }
  function settings(){
    const idx=P.ids.indexOf(P.id)+1;
    const options=Object.entries(R.games).map(([game,name])=>'<label>'+name+
      '<select data-level="'+game+'">'+['Automatic','Beginner','Harder'].map(v=>
        '<option'+(R.choice(game)===v?' selected':'')+'>'+v+'</option>').join('')+
      '</select></label>').join('');
    show('Player and difficulty','<p>Playing as Player '+idx+'. Each player has their own town on this device. Anyone using this browser can switch players and see saved drafts.</p>'+
      P.ids.map((id,i)=>id===P.id?'':button('switch-player','Switch to Player '+(i+1),'plain','data-player="'+id+'"')).join(' ')+
      button('switch-player','Add a player','plain','data-player="new"')+
      '<fieldset class="level-options"><legend>Difficulty for each game</legend><p>Automatic starts at Beginner. Two finishes without mistakes or help unlock Harder. Two mistakes bring back Beginner for your next round.</p>'+
      options+'</fieldset><p>Beginner gives more guidance. Harder lets you try on your own. Changes apply before the first try or on your next round.</p>'+
      button('close','Done'));
    for(const select of panel.querySelectorAll('[data-level]')) select.onchange=()=>{
      const game=select.dataset.level;
      R.set(game,select.value);
      if(!pizza.hidden)window.PVPizzaView.refresh();else paint();
      announce('Difficulty set to '+select.value+' for '+R.games[game]+'.');
    };
  }
  // Older towns can recover earned milestones from their own saved creations and homework.
  function storyMemories() {
    const card = postedCard();
    const sales = db.chats.filter(c => c.story === 'bake');
    const poster = db.finishedPoster || sales.flatMap(c => c.turns.slice().reverse())
      .find(t => readablePoster(t.result))?.result.state.poster;
    let bakeMemory = '';
    if (poster && Object.hasOwn(bake.colors,poster.color)) {
      bakeMemory = 'I could read those big '+poster.color+' letters from my bench! '+
        (poster.cupcakes ? 'The cupcakes on your sign made Biscuit get in line twice.' : 'Biscuit finally put his magnifying glass away.');
    } else if (sales.some(c => c.reached)) bakeMemory = 'You made our bake sale sign big enough to read across the park!';
    return {
      invite: card ? 'Your invitation said '+birthday.cardLines(card)[0]+'. '+(db.hungAfterMidnight ?
        'My friends traded their slippers for party hats!' : 'I saved you the first slice!') :
        db.chats.some(c=>c.completed && c.story!=='bake') ? 'You hung my birthday invitation on the diner door!' : '',
      poster:bakeMemory, ...window.PVPizzaView.memories()
    };
  }
  const neighbors={invite:'Biscuit',poster:'Rose',pizza:'Mia',picnic:'Mia'};
  Storybook.memories=storyMemories;
  Storybook.reaction=id=>{
    if(id==='birthdayEnd')return db.hungAfterMidnight
      ? 'That little PM you fixed saved the party. Biscuit can sleep in!'
      : 'You included 3 PM and the diner. Look who found us right on time!';
    if(id==='posterEnd'){
      const p=db.finishedPoster;
      if(p && Object.hasOwn(bake.colors,p.color))return 'I can read those big '+p.color+' letters from here! '+(p.cupcakes?'Biscuit spotted the cupcakes too.':'Saturday at 10 AM. That matches my note!');
    }
    return window.PVPizzaView.reaction(id);
  };
  function showFinale(){
    if(!Object.values(storyMemories()).every(Boolean))return showTown();
    if (!db.sawTownEnding) { db.sawTownEnding=true; save(); }
    show('One more seat at Rose’s',Storybook.markup('finale')+
      button('listen','Listen','link')+' '+button('town','Back to Town','plain'));
    Storybook.line(panel.querySelector('.theatre'),0,true);
  }
  function showTown() {
    const card = postedCard(), poster = townPoster();
    const memories=Object.entries(storyMemories()).filter(([,line])=>line);
    const keepsakes=memories.map(([id,line])=>'<p><strong>'+neighbors[id]+'</strong> '+html(line)+'</p>').join('');
    const parkStatus = poster && 'Your poster says ' + poster.day + ' at ' + bake.timeOf(poster) + '.';
    show('Choose a game',
      button('players','Player '+(P.ids.indexOf(P.id)+1)+' · Difficulty','plain')+' '+button('round-stats','Stats','plain')+
      '<div class="town-map"><div class="landmarks"><img src="art/town.jpg" alt="">' +
      (card ? '<canvas class="map-card" aria-hidden="true"></canvas>' : '') +
      (poster ? '<canvas class="map-print" width="1200" height="1500" role="img" aria-label="' + html(bake.describe(poster)) + '"></canvas>' : '') +
      '</div><button data-action="town-birthday"><span>Birthday invitation</span><small>Give details</small></button>' +
      '<button data-action="town-challenge"><span>Bake sale poster</span><small>Ask for changes</small></button></div>' +
      '<a href="#fractions" class="button pizza-entry" data-action="town-pizza">Pizza fractions · Get homework help</a>' +
      '<a href="#picnic" class="button pizza-entry" data-action="town-picnic">Mia’s picnic · Ask for a hint</a>'+
      '<p>'+memories.length+' of 4 stories complete</p>'+
      (memories.length===4 ? button('town-ending',db.sawTownEnding?'Watch ending again':'Watch the town ending') : '')+
      (keepsakes ? '<details><summary>What your neighbors remember</summary>'+keepsakes+'</details>' : '')+
      (card ? '<p>'+html(birthday.townDone)+'</p>'+button('door','See it on the door','plain') : '') +
      (poster ? '<p>'+html(parkStatus)+'</p>'+button('flyer','See your poster','plain') : '') +
      '<div class="town-tools">'+button('new','New chat','plain')+button('history','History','plain')+
      button('history-choice','Chat history on this device','plain')+button('confusion','Which part was confusing?','plain')+button('suggest','Give feedback or suggest an idea','plain')+button('practice','Practice again','plain')+button('replay-opening','Watch the story movies','link')+button('stats','Learning dashboard','link')+button('share-stats','Share my results','link')+'</div>'+
      (window.PVShare?.ui()||'')+(window.PromptvilleOffline?'':'<a class="offline-link" href="Pizza-fractions.html" download>Save pizza game offline</a>'));
    if (card) drawCard(panel.querySelector('.map-card'),card);
    if (poster) window.PromptvillePoster.draw(panel.querySelector('.map-print'),poster).catch(() => announce('Couldn’t open the poster.'));
  }
  function showHelp() {
    const hintAction = story === bake ? button('bake-hint','Get a hint','plain') : button('hint-from-help','Show an editable example','plain');
    const download = window.PromptvilleOffline ? '<p class="small">You’re playing the offline copy.</p>' : '<a class="button" href="Promptville.html" download>Save offline copy</a>';
    show('Help & hints', '<p>' + html(story.helpText) + '</p>' +
      button('confusion','Which part was confusing?','plain')+button('suggest','Give feedback or suggest an idea','plain')+button('history-choice','Chat history on this device','plain')+button('stats','Learning dashboard','plain')+' '+hintAction + '<div class="row">' + button('new',story.replayLabel,'plain') +
      button('reset','Reset progress','plain') + '</div>' + download + '<p class="small">' +
      (storage ? (H.keep() ? 'Chat history is saved on this device.' : 'New chat history lasts for this visit.') : 'Progress lasts for this visit only.') + ' Listen uses an installed voice.</p>');
  }
  function showChallenge() {
    const parent = current();
    if (parent.story === 'bake') return switchTo(parent, 'end');
    let chat = db.chats.find(c => c.story === 'bake' && c.source === parent.id);
    if (!chat) {
      chat = { ...newChat(), story:'bake', source:parent.id, draft:parent.challenge || '' };
      db.chats.unshift(chat);
    }
    switchTo(chat, chat.turns.length ? 'end' : 'top');
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      if (panel.open && $('#reuse-text')) panel.querySelector('[data-action=copy-full]').textContent = 'Copied! Copy again';
      announce('Copied. Your words are ready to paste.');
    } catch {
      const editable = panel.open && $('#reuse-text');
      if (editable) {
        panel.querySelector('[data-action=copy-full]').textContent = 'Use your device’s Copy menu';
        editable.focus(); editable.select();
        announce('Use Copy in your device’s text menu.');
        return;
      }
      show('Copy your words', '<p>Select Copy from your device’s text menu.</p><textarea readonly aria-label="Text to copy" rows="4"></textarea>' + button('close','Done'));
      const field = $('#panel-body textarea'); field.value = text; field.focus(); field.select();
    }
  }
  const bakingGame = c => c.story==='bake'?'bake':'birthday';
  function switchTo(chat, where) {
    if (!pizza.hidden) {
      history.replaceState(null,'',location.pathname+location.search);
      pizzaRoute(false);
    }
    closePanel(); stopVoice(); db.active = chat.id; hint = false;
    R.start(chat,chat.story==='bake'?'bake':'birthday',!!(chat.startedWeek||chat.reached||chat.completed)); save();
    box.blur(); setTyping(false); paint(where);
    if (where === 'top') feed.focus({ preventScroll:true });
  }
  function setDraft(chat, text) { H.edit(chat, ['draft'], () => { chat.draft = text; }); }
  function startCopy(index) {
    const original = current(), turn = original.turns[index];
    const copy = { ...newChat(), story:original.story, source:original.source };
    copy.turns = original.turns.slice(0,index);
    setDraft(copy, turn.q); copy.attached = turn.attached;
    db.chats.unshift(copy); switchTo(copy, 'end');
    box.focus(); announce('Edit your copy. The original is in History.');
  }
  function submit(event) {
    release();
    event.preventDefault();
    const c = current(), q = box.value.trim() || (c.attached ? story.noteTitle : '');
    if (!q) return;
    stopVoice();
    clearTimeout(timer); $('#status').textContent = '';
    if (story === bake && /^(?:please )?undo(?: (?:that|it|the last change|last change))?[.!? ]*$/i.test(q)) return undoPoster(q);
    const result = story.answer(q, c.turns.at(-1)?.result.state, c.attached);
    const wasReadable=readablePoster(c.turns.at(-1)?.result);
    const data=learning();
    const previous = c.turns.at(-1)?.result;
    const partFor = story === bake ? G.bakePart : G.birthdayPart;
    const part = partFor(result);
    const previousFacts = previous?.state.facts || {};
    const addedDetail = story === birthday && Object.entries(result.state.facts || {}).some(
      ([key, value]) => value !== previousFacts[key] && (!previousFacts[key] || key !== part));
    const oldPoster = previous?.state.poster, poster = result.state.poster;
    const usefulEdit = story === bake && result.kind === 'poster' && !result.state.ask &&
      (!oldPoster || c.reached || poster[part] === oldPoster[part] ||
       (part === 'size' && poster.size > oldPoster.size));
    const moved = part !== partFor(previous) || addedDetail || usefulEdit;
    const finished = story === bake ? readablePoster(result) : result.ready || (c.reached && result.kind === 'invitation');
    const game=bakingGame(c);
    R.start(c,game,!!(c.startedWeek||c.reached||c.completed));
    if (result.kind!=='hint') {
      const step=partFor(previous);
      R.attempt(c, Object.hasOwn(R.steps[game],step)?step:'start', !!(finished||moved));
    } else R.help(c);
    if (game==='bake' && finished) {
      R.finish(c);
      db.finishedPoster={color:poster.color, cupcakes:poster.cupcakes};
    }
    G.attempt(c, finished || moved ? null : part);
    L.record(data.local,data.pool,c,result); data.local.rev++;
    const openingClue = !previous && result.kind === 'clarify' && result.state.ask === 'person';
    if (!openingClue && (!c.stuck || c.stuck.count < 2)) c.coach = null;
    if (story === bake && result.state.poster) db.parkPoster = result.state.poster;
    H.addTurn(c, { q, attached: c.attached, result }); setDraft(c, ''); c.attached = false;
    hint = false; save(); box.blur(); setTyping(false); paint('reply');
    const last=$('#turns').lastElementChild;
    const won=story===bake && !wasReadable && readablePoster(result);
    const picture=last.querySelector('.poster,.invite');
    react(won?'poster':picture?'paper':'reply',picture||last.querySelector('.speaker img'),won);
  }
  // Preserve the bottom only for readers who were already there when the keyboard opened.
  const atBottom=el=>el.scrollHeight-el.clientHeight-el.scrollTop<4;
  let follow=null;
  document.addEventListener('focusin',e=>{
    const scroller=e.target===box?feed:e.target.id==='pizza-input'?$('#pizza-scroll'):null;
    follow=scroller&&atBottom(scroller)?scroller:null;
  },true);
  const release=()=>{follow=null;};
  document.addEventListener('touchmove',release,{passive:true});
  document.addEventListener('pointerdown',release,{passive:true});
  const resizeReader=new ResizeObserver(()=>{if(follow)follow.scrollTop=follow.scrollHeight;});
  resizeReader.observe(feed);resizeReader.observe($('#pizza-scroll'));
  // Wheel gestures over the margins or fixed controls belong to the visible story.
  // Let text boxes, the composer and the story handle their own scrolling first.
  document.addEventListener('wheel',e=>{
    release();
    if(e.ctrlKey||e.metaKey||!e.deltaY||e.defaultPrevented)return;
    const reader=panel.open?panel:!opening.hidden?opening:!pizza.hidden?$('#pizza-scroll'):feed;
    if(reader.contains(e.target))return;
    for(let el=e.target;el&&el!==document.body;el=el.parentElement){
      if(!['auto','scroll'].includes(getComputedStyle(el).overflowY))continue;
      if(e.deltaY<0?el.scrollTop>0:!atBottom(el))return;
    }
    if(reader.scrollHeight<=reader.clientHeight)return;
    e.preventDefault();
    reader.scrollTop+=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?reader.clientHeight:1);
  },{passive:false});
  function setTyping(value) {
    $('.game').classList.toggle('typing', value);
  }
  function fitViewport() {
    const v = window.visualViewport;
    if (v && v.scale !== 1) return;
    $('.game').style.setProperty('--visible-height', (v?.height || innerHeight) + 'px');
    $('.game').style.setProperty('--visible-top', (v?.offsetTop || 0) + 'px');
  }
  dock.addEventListener('submit', submit);
  box.addEventListener('input', () => { setDraft(current(), box.value); fit(); save(); });
  box.addEventListener('focus', () => { setTyping(true); fitViewport(); });
  box.addEventListener('blur', () => setTyping(false));
  box.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault(); dock.requestSubmit();
    }
    if (e.key === 'Escape') feed.focus({ preventScroll:true });
  });
  // A tap should reach Send before a phone keyboard can resize the composer.
  $('.game').addEventListener('pointerdown', e => { if (e.target.closest('button') && document.activeElement === box) e.preventDefault(); });
  panel.addEventListener('cancel', e => { e.preventDefault(); closePanel(); });
  function undoPoster(q, keepDraft = false) {
    const c = current(), stack = bake.revisions(c.turns);
    const result = stack.length > 1 ? { kind:'undo', text:'Back to the previous poster.', state:{ poster:stack.at(-2) } }
      : {kind:'same', text:'There’s no earlier poster to return to yet.', state:c.turns.at(-1)?.result.state || {}};
    if (result.state.poster) db.parkPoster = result.state.poster;
    c.coach=null; c.streak=0; delete c.stuck; H.addTurn(c, { q, result }); if (!keepDraft) setDraft(c, ''); hint = false; save(); box.blur(); setTyping(false); paint('reply');
  }
  // Start a new story with its scene even when reached from the map or another ending.
  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-action]')?.dataset.action;
    const id=({'town-birthday':'invite','town-challenge':'poster',challenge:'poster','town-pizza':'pizza'})[action];
    if(!id||db.visited?.[id])return;
    const saved=id==='pizza'?window.PVPizzaView.started():db.chats.some(c=>
      (id==='poster'?c.story==='bake':c.story!=='bake')&&(c.draft||c.turns.length));
    if(saved||(id==='poster'&&current().challenge))return;
    e.preventDefault();e.stopImmediatePropagation();
    closePanel();
    $('[data-action="pick"][data-story="'+id+'"]').click();
  },true);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const a = b.dataset.action, c = current();
    if (a !== 'listen' && a !== 'motion') stopVoice();
    switch (a) {
      case 'audio-options':return soundOptions();
      case 'voices':document.dispatchEvent(new Event('toggle-voices'));return soundOptions();
      case 'effects':db.effects=!effectsOn();save();GameScore.stop();startBed();if(db.effects)GameScore.cue('idea');return soundOptions();
      case 'background':return toggleMusic();
      case 'fill-biscuit':{
        R.help(c);
        if(!box.value.trim())box.value='Biscuit';
        else if(!/\bbiscuit\b/i.test(box.value))box.value=box.value.trimEnd()+' Biscuit';
        box.dispatchEvent(new Event('input',{bubbles:true}));box.focus();return;
      }
      case 'watch-current':return watch(pizza.hidden?(story===bake?'poster':'invite'):(window.PVPizzaView.picnic()?'picnic':'pizza'));
      case 'watch-birthday':watch('invite');return;
      case 'watch-again':
        $('#conversation').hidden=false;$('#mission').hidden=true;$('#first-move').hidden=true;
        Storybook.start($('#conversation .theatre'));opening.scrollTop=0;return;
      case 'skip-scene':return document.dispatchEvent(new Event('story-ready'));
      case 'motion':
        motionOverride=$('.village').classList.contains('paused');
        db.pauseTown=!motionOverride;save();updateMotion();if(panel.open)soundOptions();return;
      case 'replay-opening':return scene('cover');
      case 'enter':scene('choices');return;
      case 'back-stories':return scene('choices');
      case 'pick':{
        const id=b.dataset.story;
        if(id==='picnic')return watch(id);
        const [title,goal,question,tip]={
          invite:['Biscuit’s birthday','Help Rose make an invitation. Check it against her note before you hang it on the diner door.','Make a birthday invitation.','When Haven asks whose birthday it is, tell it Biscuit.'],
          poster:['The bake sale','Rose’s Diner is holding a bake sale. Help Rose make a poster people can read from across the park.','Make a blue bake sale poster.','When the poster appears, try asking for bigger letters.'],
          pizza:['Pizza fractions','Help your grandkid compare fractions. Ask for a picture so you can work it out together.','Show me with pizza.','Look at the slices together. Which share is bigger?']
        }[id];
        $('#guide img').src=id==='invite'?$('.intro picture img').src:b.querySelector('img').src;
        $('#guide h2').textContent=title;
        $('#mission').textContent=goal;
        $('.sample').lastChild.textContent=question;
        $('.sample + p').textContent=tip;
        const existing=id==='pizza'?window.PVPizzaView.started():id==='invite'?dinerChat():
          (current().story==='bake'?current():db.chats.find(x=>x.story==='bake'&&x.source===current().id));
        const resume=id==='pizza'?existing:!!(existing?.draft||existing?.turns.length);
        $('#guide .play').hidden=resume;
        $('#guide .own').textContent=resume?'Continue my story →':'Write my own instead';
        $('#guide .own').classList.toggle('resume',resume);
        $('#conversation').hidden=false;$('#mission').hidden=true;$('#first-move').hidden=true;
        $('#watch-again').hidden=false;
        $('#conversation').innerHTML=Storybook.markup(id)+button('skip-scene','Skip to practice','link');

        $('#guide').dataset.story=id;
        scene('guide');Storybook.start($('#conversation .theatre'));return;
      }
      case 'music':return toggleMusic();
      case 'use-example':
      case 'begin':{
        db.introduced=true;save();scene(null);
        const id=$('#guide').dataset.story;
        (db.visited ||= {})[id]=true;save();
        if(id==='pizza'){
          history.replaceState(null,'',location.pathname+location.search+'#fractions');
          pizzaRoute(true);
        }else if(id==='poster')showChallenge();
        else {const chat=dinerChat()||current();switchTo(chat,chat.turns.length?'end':'top');}
        if(a==='use-example'){
          const field=id==='pizza'?$('#pizza-input'):box;
          if(field.value.trim() || (id==='pizza'?$('#pizza-example').hidden:current().turns.length)){
            announce('Your previous work is still here. We kept it as you left it.');
          }else{
            if(id==='pizza') window.PVPizzaView.markHelp(); else R.help(current());
            field.value=$('.sample').lastChild.textContent;
            field.dispatchEvent(new Event('input',{bubbles:true}));
            field.scrollIntoView({block:'nearest'});
          }
        }
        return;
      }
      case 'stats': return stats();
      case 'snapshot': return shareSnapshot();
      case 'share-stats': return shareStats();
      case 'copy-stats': return copy($('#report-link').value);
      case 'import-stats': {
        const data=learning();
        if(incoming && incoming.id!==data.local.id){
          const old=data.pool.find(x=>x.id===incoming.id);
          if(!old) data.pool.push(incoming);
          else if(old.rev<incoming.rev) Object.assign(old,incoming);
          incoming=null;save();
        }
        return stats();
      }
      case 'forget-pool': return show('Remove shared results?', '<p>Your own results and chats will stay.</p>'+button('clear-pool','Remove all imported reports')+' '+button('stats','Keep reports','plain'));
      case 'clear-pool': learning().pool=[]; save(); return stats();
      case 'rate': {
        const local=learning().local, counts=local.weeks[c.startedWeek];
        if(c.rating!=null) counts[2+c.rating]--;
        c.rating=Number(b.dataset.score); counts[2+c.rating]++;window.PVShare?.send(c.story==="bake"?3:0,"rating",c.rating);local.rev++;save();
        for(const area of document.querySelectorAll('.rating')){
          area.querySelectorAll('[data-score]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.score===b.dataset.score)));
          area.querySelector('[role=status]').textContent='Saved as '+ratings[c.rating]+'. You can change it anytime.';
        }
        return;
      }
      case 'practice':
        Storybook.pause();Practice.open(b.closest('.theatre')?.dataset.scene,closePanel);musicLabels();return;
      case 'reuse': return reusePrompt(c.turns.at(-1).result);
      case 'copy-full': return copy($('#reuse-text').value);
      case 'town-ending': return showFinale();
      case 'town-picnic':
        e.preventDefault();
        if(!db.visited?.picnic&&!window.PVPizzaView.started(true))return watch('picnic');
        history.replaceState(null,'',location.pathname+location.search+'#picnic');return pizzaRoute(true);
      case 'town-pizza': e.preventDefault(); if(location.hash==='#fractions') pizzaRoute(true); else location.hash='fractions'; return;
      case 'players': return settings();
      case 'switch-player':
        try {P.switchPlayer(b.dataset.player);} catch {announce('This browser could not save the player switch.');}
        return;
      case 'round-stats': return roundStats();
      case 'town': return showTown();
      case 'listen': return listen();
      case 'size':
        db.large=!db.large;save();document.documentElement.classList.toggle('large',db.large);
        $('#size').setAttribute('aria-pressed',String(db.large));fit();return;
      case 'note': return showNote();
      case 'attach': return showNote();
      case 'add-note': c.attached = true; save(); closePanel(); paint(); return box.focus();
      case 'remove-note': c.attached = false; save(); paint(); return box.focus();
      case 'save-invite': return saveInvitation(b.closest('.turn').querySelector('.invite'))
        .catch(() => announce('Couldn’t save the invitation. Please try again.'));
      case 'guest-preview': return preview(c.turns[Number(b.dataset.turn)].result.card);
      case 'what-if': return preview(c.turns[Number(b.dataset.turn)].result.card, true);
      case 'close': return closePanel();
      case 'help': return showHelp();
      case 'history-choice': return showHistoryChoice();
      case 'keep-chat':
      case 'visit-chat': {
        const stored = H.choose(a === 'keep-chat');
        showHistoryChoice();
        return announce(stored ? 'Choice saved.' : 'This choice lasts for this visit.');
      }
      case 'suggest': return PVFeedback.open(show,reportContext().game);
      case 'suggest-part': return PVFeedback.open(show,reportContext().game,'instructions',document.getElementById('reuse-text')?.value || '');
      case 'confusion': return showConfusion();
      case 'confused-part': {
        const {game, step} = reportContext();
        const choice = b.dataset.choice;
        if (!Object.hasOwn(G.parts[game], step) || !Object.hasOwn(G.parts[game], choice)) return;
        try {
          localStorage.setItem(P.key('promptville.confusion.' + [game, step, choice].join('.')),
            JSON.stringify({game, step, choice}));
          const [label,clue,example]=G.parts[game][choice];
          const topic={birthday:'Birthday invitation',bake:'Bake sale',pizza:'Pizza fractions',picnic:'Mia’s picnic'}[game];
          const note='I got stuck in Promptville. '+topic+' — '+label+'.';
          show('Thanks for pointing that out', '<p>'+html(clue)+'</p><details><summary>Show an example</summary><p>'+html(example)+'</p></details>'+
            button('close','Back to my game')+'<p>Your choice was saved on this device. Nothing was sent.</p>'+button('suggest-part','Share this feedback','plain')+
            '<details><summary>Tell the person who sent me the game</summary><p>Copy this note and paste it into a message if you like.</p><textarea readonly id="reuse-text" aria-label="Feedback to copy">'+html(note)+'</textarea>'+button('copy-full','Copy feedback','plain')+'</details>');
        } catch { announce('This device couldn’t save the report.'); }
        return;
      }
      case 'history': return showHistory();
      case 'new': { const chat = { ...newChat(), story:c.story, source:c.source }; db.chats.unshift(chat); return switchTo(chat, 'top'); }
      case 'resume': return switchTo(db.chats[Number(b.dataset.index)], 'end');
      case 'edit': return startCopy(Number(b.dataset.turn));
      case 'copy-request': return copy(c.turns[Number(b.dataset.turn)].q);
      case 'hint-from-help': closePanel();
      // Both hint controls reveal an example only after a player asks.
      case 'coach-example':
      case 'hint': R.help(c); hint = true; dock.classList.add('requested-example'); suggestion(); return $('.fill')?.focus();
      case 'fill': {
        R.help(c);
        dock.classList.remove('requested-example');
        if (!box.value.trim()) { setDraft(c, b.querySelector('span').textContent); box.value = c.draft; save(); }
        else announce('Your draft is still in the box. You can edit it.');
        box.focus(); fit(); return;
      }
      case 'door': return showDoor();
      case 'read-hung': return show('Your invitation', invitation({card:postedCard()}) +
        button('door','Back to the door') + ' ' + button('close','Back to the game','plain'));
      case 'flyer': return showFlyer();
      case 'finish':
        db.hungAfterMidnight=c.turns.some(t=>t.result.card?.time==='3 AM');
        R.finish(c); db.hungCard = lastCard(); c.completed = true; save(); paint(); return showDoor(true);
      case 'town-birthday': {
        let diner = dinerChat();
        if (!diner) { diner = newChat(); db.chats.unshift(diner); }
        return switchTo(diner, diner.turns.length ? 'end' : 'top');
      }
      case 'town-challenge':
      case 'challenge': return showChallenge();
      case 'bake-hint': R.help(c); closePanel(); hint = 'clue'; suggestion(); return $('[data-action="hint"]')?.focus();
      case 'undo-poster': return undoPoster('Undo last change', true);
      case 'save-poster': return window.PromptvillePoster.save(feed.querySelector('.poster canvas'),c.turns.at(-1).result.state.poster)
        .catch(() => announce('Couldn’t save the image. Try Save poster again.'));
      case 'reset': return show('Reset this game?', '<p>This clears your results, imported reports, chats, drafts and text size on this browser.</p><div class="row">' +
        button('help','Keep my progress','plain') + button('confirm-reset','Clear my progress') + '</div>');
      case 'confirm-reset': {
        GameScore.stop();R.clear();window.PVPizzaView.reset(); db = initial(); db.background=true;musicLabels(); Storybook.voices=true; motionOverride=null;updateMotion(); db.introduced=true; switchTo(current(), 'top'); announce('Your game has been reset.'); return;
      }
    }
  });
  window.visualViewport?.addEventListener('resize', fitViewport);
  window.visualViewport?.addEventListener('scroll', fitViewport);
  window.addEventListener('resize', fitViewport);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopVoice(); });
  $('#title').textContent = story.title; $('#brief').textContent = story.note;
  window.speechSynthesis?.getVoices();
  // Render the cover while scripts load, then restore the correct saved screen.
  opening.hidden=true;
  $('.game').classList.remove('welcoming');
  fitViewport();
  paint(current().turns.length ? 'end' : 'top');
  save();musicLabels();
  // Only restore this tab's place on refresh. Fresh links still open the requested screen.
  const restore=performance.getEntriesByType('navigation')[0]?.type==='reload'?history.state?.reading:null;
  function rememberReading(){
    let reading=null;
    if(!opening.hidden){
      const stage=!$('#cover').hidden?'cover':!$('#choices').hidden?'choices':'guide';
      reading={stage,id:$('#guide').dataset.story,ready:$('#conversation').hidden,
        line:Number($('#conversation .theatre')?.dataset.line||0)};
    }
    if(!reading&&!history.state?.reading)return;
    try{history.replaceState({reading},'');}catch{}
  }
  window.addEventListener('click',rememberReading);
  window.addEventListener('hashchange',()=>{openReport();rememberReading();});openReport();
  const requested=/^#story-(invite|poster|pizza|picnic)$/.exec(location.hash);
  if(requested){
    history.replaceState(null,'',location.pathname+location.search);
    watch(requested[1]);
  }
  if(restore?.stage==='cover'||restore?.stage==='choices')scene(restore.stage);
  if(restore?.stage==='guide'&&['invite','poster','pizza','picnic'].includes(restore.id)){
    watch(restore.id);
    if(restore.ready)document.dispatchEvent(new Event('story-ready'));
    else if(Number.isInteger(restore.line)&&restore.line>0&&restore.line<5)
      Storybook.line($('#conversation .theatre'),restore.line);
  }
  if(opening.hidden&&!location.hash&&!panel.open&&!db.introduced&&!db.chats.some(c=>c.turns.length||c.draft))scene('cover');
  rememberReading();
})();
