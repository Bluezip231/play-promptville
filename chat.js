(() => {
  'use strict';
  const birthday = window.PromptvilleStory, bake = window.PromptvilleBake;
  const storyFor = chat => chat.story === 'bake' ? bake : birthday;
  let story = birthday;
  const key = 'promptville.' + story.id + '.v1';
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
    try { localStorage.setItem(key, JSON.stringify(db)); storage = true; }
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
  }
  function posterMarkup(p, canUndo) {
    return '<figure class="poster"><canvas width="1200" height="1500" role="img" aria-label="' + html(bake.describe(p)) + '"></canvas></figure>' +
      '<div class="row poster-actions">' + button('save-poster','Save poster') + (canUndo ? button('undo-poster','Undo last change','plain') : '') + '</div>';
  }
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
      ending = '<div class="row">' + button('guest-preview', 'Preview as a guest', 'plain', actions) +
        button('save-invite','Save invitation','',actions) + '</div><p class="outcome">' + html(cue) + '</p>';
      if (r.ready) {
        const alreadyHung = current().completed && JSON.stringify(postedCard()) === JSON.stringify(r.card);
        ending += alreadyHung ? button('challenge',story.challengeLabel) :
          button('finish',current().completed ? 'Replace the invitation on the door' : story.finishLabel);
      }
      if (r.ready) ending += button('what-if', 'What if it said 3 AM?', 'link', actions);
    }
    if (latest && (r.card || r.state.poster)) {
      ending += '<aside class="takeaway"><strong>' + (story === bake ? 'Try changing just one thing' : 'Keep the conversation going') +
        '</strong><p>' + (story === bake ? 'Tell me what to change and what to keep. Then check your poster.' :
        'If something looks wrong, type a correction below. You can keep the rest of the invitation.') +
        '</p>' + button('reuse','Use this prompt in another AI chat','plain') + '</aside>';
    }
    return '<article class="turn' + (story === bake && latest && r.state.poster ? ' has-poster' : '') + '"><div class="bubble">' + html(turn.q) + (turn.attached ? '<div class="small">Sent with this message · ' + html(story.noteTitle) + '</div>' : '') +
      '</div><div class="turn-tools">' + button('edit', 'Edit a copy', 'link', actions) + button('copy-request','Copy request','link',actions) +
      '</div>' + who.outerHTML + '<p class="reply">' + html(r.text) + '</p>' + (r.card ? invitation(r) : '') + ending + '</article>';
  }
  function fit() {
    box.style.height = 'auto';
    box.style.height = Math.min(box.scrollHeight + 2, 104) + 'px';
    $('#send').disabled = !box.value.trim() && !current().attached;
  }
  function suggestion() {
    const c = current(), last = c.turns.at(-1)?.result;
    const el = $('#suggestion');
    if (story === bake && !hint && last?.kind !== 'hint') {
      el.innerHTML = last?.state.poster && last.kind !== 'miss' ? '' : button('bake-hint','Get a hint','link');
      return;
    }
    if (last?.ready && !hint) { el.replaceChildren(); return; }
    if (story === bake && (hint === 'clue' || (!hint && last?.kind === 'hint'))) {
      el.innerHTML = '<p class="guidance">' + (last?.state.poster ? 'What should stand out from across the park?' : 'What could Rose hang up so people see the sale?') + '</p>' + button('hint','Show an editable example','link');
    } else if (!last || hint || last.kind === 'hint') {
      const exampleText = story.exampleFor(last?.state);
      el.innerHTML = '<p class="guidance">Type your own request or tap the example. Then tap Send.</p><button type="button" class="fill" data-action="fill"><span>' +
        html(exampleText) + '</span><b>Fill in</b></button>';
    } else {
      el.innerHTML = button('hint', 'Show an example', 'link');
    }
  }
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
    $('#lesson').textContent = baking ? 'AI practice · Revise a poster' : 'AI practice · Give details';
    $('.welcome').textContent = baking ? 'Ask me for a poster. Then tell me what to change.' : 'Ask me to make an invitation. You can give me the details as we go.';
    box.placeholder = c.turns.length ? 'Reply or ask for a change…' : baking ? 'Ask for a poster…' : 'Ask for an invitation…';
    $('.intro > .small').textContent = 'This is a pretend AI chat. Your messages stay in this browser.';
    feed.setAttribute('aria-label', story.chatLabel);
    document.documentElement.classList.toggle('large', Boolean(db.large));
    $('#size').setAttribute('aria-pressed', String(Boolean(db.large)));
    const canUndo = baking && bake.revisions(c.turns).length > 1;
    $('#turns').innerHTML = c.turns.map((turn,i) => turnMarkup(turn,i,i === c.turns.length - 1,canUndo)).join('');
    const canvas = feed.querySelector('.poster canvas');
    if (canvas) window.PromptvillePoster.draw(canvas,c.turns.at(-1).result.state.poster)
      .catch(() => announce('The poster picture could not open. Try reopening the game.'));
    $('#attachment').hidden = !c.attached;
    $('[data-action="attach"]').hidden = baking;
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
      if (canvas) {
        target = last;
        if (last.offsetHeight > feed.clientHeight && getComputedStyle(last).display !== 'grid') target = speaker;
      }
      feed.scrollTop += target.getBoundingClientRect().top - feed.getBoundingClientRect().top - 8;
    } else if (position === 'end') feed.scrollTop = feed.scrollHeight;
    else feed.scrollTop = old;
  }
  function stopVoice() {
    if (!utterance) return;
    utterance = null;
    window.speechSynthesis?.cancel();
    $('#listen').textContent = 'Listen';
  }
  function listen() {
    if (utterance) { stopVoice(); return; }
    const synth = window.speechSynthesis;
    const voices = synth?.getVoices()?.filter(v => v.localService && /^en\b/i.test(v.lang));
    if (!voices?.length || !window.SpeechSynthesisUtterance) {
      announce('Read-aloud needs an English voice installed on this device.');
      return;
    }
    const last = current().turns.at(-1)?.result;
    const speech = new SpeechSynthesisUtterance([story.note, last?.text, last?.card && summary(last.card), last?.state.poster && bake.describe(last.state.poster), current().draft].filter(Boolean).join(' '));
    speech.voice = voices[0]; speech.lang = voices[0].lang; speech.rate = .92;
    speech.onend = () => { if (utterance === speech) stopVoice(); };
    speech.onerror = () => { if (utterance === speech) { stopVoice(); announce('The device couldn’t play that voice.'); } };
    utterance = speech; $('#listen').textContent = 'Stop'; synth.speak(speech);
  }
  function closePanel() {
    if (!panel.open) return;
    panel.close();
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
  function showHistory() {
    const list = db.chats.map((c, index) => {
      const prompt = c.turns.at(-1)?.q || c.draft || 'No messages yet';
      const caption = c.completed ? birthday.completedLabel : storyFor(c).chatLabel + (c.id === db.active ? ' · Current' : '');
      return '<button class="plain history-item" data-action="resume" data-index="' + index + '"><strong>' + caption +
        '</strong><span>' + html(prompt.slice(0, 90)) + '</span></button>';
    }).join('');
    show('Chat history', list);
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
  function showDoor() {
    const card = postedCard();
    if (!card) return;
    show('On the diner door', '<div class="door-scene"><canvas aria-hidden="true"></canvas></div><p>' +
      html([birthday.cardTitle(card), ...birthday.cardLines(card)].join(' · ')) +
      '</p>' + button('read-hung','Read the invitation') + ' ' + button('close','Back to the game','plain'));
    drawCard(panel.querySelector('.door-scene canvas'),card);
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
        ' in the park. Use the title “Rose’s Bake Sale”, ' + ['small', 'easy-to-read', 'extra large'][poster.size] +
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
  function showTown() {
    const card = postedCard(), poster = townPoster();
    const parkStatus = poster ? 'Your poster says ' + poster.day + ' at ' + bake.timeOf(poster) + '.'
      : 'Help Rose make a bake sale poster.';
    show('Town square', '<p>Choose a game. You can switch anytime and come back to your chat.</p>' +
      '<div class="town-map"><div class="landmarks"><img src="art/town.jpg" alt="">' +
      (card ? '<canvas class="map-card" aria-hidden="true"></canvas>' : '') +
      (poster ? '<canvas class="map-print" width="1200" height="1500" aria-hidden="true"></canvas>' : '') +
      '</div><button data-action="town-birthday"><span>Rose’s Diner</span><small>Birthday invitation</small></button>' +
      '<button data-action="town-challenge"><span>Town Park</span><small>Bake sale poster</small></button></div>' +
      '<p>' + html(card ? birthday.townDone : birthday.townWaiting) + '</p>' +
      (card ? button('door','See it on the door','plain') : '') + '<p>' + html(parkStatus) + '</p>' +
      (poster ? button('flyer','See your poster','plain') : ''));
    if (card) drawCard(panel.querySelector('.map-card'),card);
    if (poster) window.PromptvillePoster.draw(panel.querySelector('.map-print'),poster).catch(() => announce('Couldn’t open the poster.'));
  }
  function showHelp() {
    const hintAction = story === bake ? button('bake-hint','Get a hint','plain') : button('hint-from-help','Show an editable example','plain');
    const download = window.PromptvilleOffline ? '<p class="small">You’re playing the offline copy.</p>' : '<a class="button" href="Promptville.html" download>Save offline copy</a>';
    show('Help & hints', '<p>' + html(story.helpText) + '</p>' +
      hintAction + '<div class="row">' + button('new',story.replayLabel,'plain') +
      button('reset','Reset progress','plain') + '</div>' + download + '<p class="small">' +
      (storage ? 'Your chats stay in this browser.' : 'Progress lasts for this visit only.') + ' Listen uses an installed voice.</p>');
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
  function switchTo(chat, where) {
    closePanel(); stopVoice(); db.active = chat.id; hint = false; save();
    box.blur(); setTyping(false); paint(where);
    if (where === 'top') feed.focus({ preventScroll:true });
  }
  function startCopy(index) {
    const original = current(), turn = original.turns[index];
    const copy = { ...newChat(), story:original.story, source:original.source };
    copy.turns = original.turns.slice(0,index);
    copy.draft = turn.q; copy.attached = turn.attached;
    db.chats.unshift(copy); switchTo(copy, 'end');
    box.focus(); announce('Edit your copy. The original is in History.');
  }
  function submit(event) {
    event.preventDefault();
    const c = current(), q = box.value.trim() || (c.attached ? story.noteTitle : '');
    if (!q) return;
    stopVoice();
    clearTimeout(timer); $('#status').textContent = '';
    if (story === bake && /^(?:please )?undo(?: (?:that|it|the last change|last change))?[.!? ]*$/i.test(q)) return undoPoster(q);
    const result = story.answer(q, c.turns.at(-1)?.result.state, c.attached);
    if (story === bake && result.state.poster) db.parkPoster = result.state.poster;
    c.turns.push({ q, attached: c.attached, result }); c.draft = ''; c.attached = false;
    hint = false; save(); box.blur(); setTyping(false); paint('reply');
  }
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
  box.addEventListener('input', () => { current().draft = box.value; fit(); save(); });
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
    c.turns.push({ q, result }); if (!keepDraft) c.draft = ''; hint = false; save(); box.blur(); setTyping(false); paint('reply');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-action]');
    if (!b) return;
    const a = b.dataset.action, c = current();
    if (a !== 'listen') stopVoice();
    switch (a) {
      case 'reuse': return reusePrompt(c.turns.at(-1).result);
      case 'copy-full': return copy($('#reuse-text').value);
      case 'town': return showTown();
      case 'listen': return listen();
      case 'size': db.large = !db.large; save(); return paint();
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
      case 'history': return showHistory();
      case 'new': { const chat = { ...newChat(), story:c.story, source:c.source }; db.chats.unshift(chat); return switchTo(chat, 'top'); }
      case 'resume': return switchTo(db.chats[Number(b.dataset.index)], 'end');
      case 'edit': return startCopy(Number(b.dataset.turn));
      case 'copy-request': return copy(c.turns[Number(b.dataset.turn)].q);
      case 'hint-from-help': closePanel();
      // Both hint controls reveal an example only after a player asks.
      case 'hint': hint = true; suggestion(); return $('.fill')?.focus();
      case 'fill': {
        if (!box.value.trim()) { c.draft = b.querySelector('span').textContent; box.value = c.draft; save(); }
        else announce('Your draft is still in the box. You can edit it.');
        box.focus(); fit(); return;
      }
      case 'door': return showDoor();
      case 'read-hung': return show('Your invitation', invitation({card:postedCard()}) +
        button('door','Back to the door') + ' ' + button('close','Back to the game','plain'));
      case 'flyer': return showFlyer();
      case 'finish': db.hungCard = lastCard(); c.completed = true; save(); paint(); return showChallenge();
      case 'town-birthday': {
        let diner = dinerChat();
        if (!diner) { diner = newChat(); db.chats.unshift(diner); }
        return switchTo(diner, diner.turns.length ? 'end' : 'top');
      }
      case 'town-challenge':
      case 'challenge': return showChallenge();
      case 'bake-hint': closePanel(); hint = 'clue'; suggestion(); return $('[data-action="hint"]')?.focus();
      case 'undo-poster': return undoPoster('Undo last change', true);
      case 'save-poster': return window.PromptvillePoster.save(feed.querySelector('.poster canvas'),c.turns.at(-1).result.state.poster)
        .catch(() => announce('Couldn’t save the image. Try Save poster again.'));
      case 'reset': return show('Reset this game?', '<p>This clears your chats, drafts and text size on this browser.</p><div class="row">' +
        button('help','Keep my progress','plain') + button('confirm-reset','Clear my progress') + '</div>');
      case 'confirm-reset': {
        db = initial(); switchTo(current(), 'top'); announce('Your game has been reset.'); return;
      }
    }
  });
  window.visualViewport?.addEventListener('resize', fitViewport);
  window.visualViewport?.addEventListener('scroll', fitViewport);
  window.addEventListener('resize', fitViewport);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopVoice(); });
  $('#title').textContent = story.title; $('#brief').textContent = story.note;
  window.speechSynthesis?.getVoices();
  fitViewport();
  paint(current().turns.length ? 'end' : 'top');
  save();
})();
