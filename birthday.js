/* Each story owns its facts, examples, replies and invitation artwork. */
(() => {
  const {readTime, hours, days, applyReschedule} = typeof module !== 'undefined' && module.exports ? require('./clock.js') : window.PromptvilleClock;
  const note = 'Please make Biscuit a birthday invitation for Saturday at 3 PM at Rose’s Diner. Check it before we hang it up.';
  const starter = 'Make a birthday invitation for Biscuit.';
  const correction = 'Make it three in the afternoon.';
  const months = 'January|February|March|April|May|June|July|August|September|October|November|December';
  const datePattern = new RegExp('\\b(?:(?:(?:next|this) )?(?:' + days + ')|(?:' + months + ') \\d{1,2}(?:st|nd|rd|th)?|today|tomorrow)\\b', 'i');
  const ageWords = (hours + ' thirteen fourteen fifteen sixteen seventeen eighteen nineteen').split(' ');
  const ageNumber = '(\\d{1,3}|' + ageWords.join('|') + ')';
  const agePattern = new RegExp('\\b(?:(?:is\\s+)?(?:turning|turns)\\s+' + ageNumber +
    '|(?:is\\s+)?' + ageNumber + '\\s+years?\\s+old)\\b', 'i');
  const spokenAge = new RegExp("\\b(she|he)(?:[’']?s| is)\\s+" + ageNumber +
    "(?=\\s*(?:[,.!?]|$|and\\b|on\\b|instead\\b))(?!\\s*[:\\d])", 'gi');
  const keys = ['person', 'day', 'time', 'place'];
  const goal = { person: 'Biscuit', day: 'Saturday', time: '3 PM', place: 'Rose’s Diner' };

  function tidy(value) {
    return value?.trim().replace(/^[,;:\s]+|[.,;:!?\s]+$/g, '').replace(/(?:,\s*|\s+)(?:please|thanks|thank you)$/i, '').trim();
  }
  const comparable = value => (value || '').toLowerCase().replace(/[’']/g, '').replace(/\s+/g, ' ').trim();

  function artFor(facts) {
    const [clock, period] = facts.time.split(' ');
    const hour = Number(clock.split(':')[0]) % 12 + (period === 'PM' ? 12 : 0);
    return hour >= 6 && hour < 19 ? 'day' : 'night';
  }

  function readDetails(text, previous) {
    // Remove rejected alternatives before looking for a replacement.
    text = text.replace(/\b(?:not|instead of)\s+[^,;.!?]+?(?=\s+(?:but|let[’']?s|make (?:it|that)|switch to|change (?:it )?to)\s+|[,;.!?]|$)/gi, ' ')
      .replace(/\b(?:a|p)\.\s*m\.?/gi, s => s[0] + 'm')
      .replace(/\bsaterday\b/gi, 'Saturday').replace(/\bbiscut\b/gi, 'Biscuit')
      .replace(/\binvit(?:aton|aion|iation)\b/gi, 'invitation');
    text = text.replace(/\b(?:pls|plz)\b/gi, 'please')
      .replace(/\bplease\b[.!?,\s]*$/i, '').replace(/^\s*(?:sorry|actually)[,\s]+(?:love[,\s]+)?/i, '').trim();

    // An age belongs to the birthday guest. Remove it before scanning for clock times.
    const facts = {};
    text = text.replace(/([’']s)\s+turning\b/gi, ' is turning');
    text = text.replace(spokenAge, '$1 turns $2');
    const age = text.match(agePattern);
    if (age) {
      const value = (age[1] || age[2]).toLowerCase();
      facts.age = /^\d/.test(value) ? value : String(ageWords.indexOf(value) + 1);
      const beforeAge = text.slice(0, age.index).trim()
        .replace(/^.*\b(?:granddaughter|grandson|grandchild|daughter|son)\s+/i, '');
      const subject = beforeAge.match(/(?:^|\bfor\s+|[,;]\s*)([\p{L}][\p{L}'’\-]*(?:\s+[\p{L}][\p{L}'’\-]*){0,2})$/iu);
      if (subject && !/\b(?:she|he|they|who|is|my|for|and)\b/i.test(subject[1])) facts.person = subject[1];
      text = text.slice(0, age.index) + '|' + text.slice(age.index + age[0].length);
    }
    const old = previous.facts || {};
    // Expand the abbreviation only where it introduces or answers a date.
    text = text.replace(/\bsat\b\.?/gi, (word, index, whole) => {
      const before = whole.slice(0, index).trimEnd(), after = whole.slice(index + word.length).trimStart();
      const dateCue = /\b(?:on|this|next|from|to|for|day is|party is|\d{1,2}(?::\d\d)?(?:\s*[ap]m)?)$/i.test(before);
      const datePosition = !before || /(?:[,;]|\b(?:biscuit|birthday|party))$/i.test(before) ||
        (previous.ask === 'day' && /^(?:it is|it[’']?s)$/i.test(before));
      const scheduleFollows = /^(?:$|[,.!?;]|\d|(?:at\s+)?(?:noon|midnight|\d|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b|(?:at\s+)?rose[’']?s diner\b)/i.test(after);
      return dateCue || (datePosition && scheduleFollows) ? 'Saturday' : word;
    });
    text = applyReschedule(text);
    const day = text.match(datePattern)?.[0];
    let rest = text.replace(datePattern, '|');
    const clockText = rest.replace(/\s*\|/g, ',').replace(/(\b\d{1,2})\s+(?=rose[’']?s diner\b)/ig, '$1, ');
    let time = readTime(clockText, previous.clock || old.time?.split(' ')[0]);
    // A player can answer the AM/PM question and give the venue in one reply.
    if (previous.clock && !time.value && !time.clock && !time.invalid) {
      const period = clockText.match(/^\s*(?:(?:in the|the|i meant|actually)\s+)*(morning|afternoon|evening|am|pm)\b(?=\s*(?:[,;]|(?:and\s+)?at\b|rose[’']?s diner\b))/i);
      if (period && !/\b(?:morning|afternoon|evening|am|pm)\b/i.test(clockText.slice(period[0].length))) {
        time = readTime(period[1], previous.clock);
      }
    }
    if (day) facts.day = day[0].toUpperCase() + day.slice(1);
    if (time.value) facts.time = time.value;
    else if (time.clock && previous.period) facts.time = time.clock + ' ' + previous.period;
    // Mask known date and time spans so the player's original place wording survives.
    for (const token of time.tokens || (time.token ? [time.token] : [])) rest = rest.replace(token, '|');

    // A family role introduces the recipient, even in a short follow-up with no "for".
    const family = rest.match(/(?:^\s*|(?:\bfor|\bto|[,;])\s+)(?:my|our|your)\s+(?:granddaughter|grandson|grandchild|daughter|son|niece|nephew)\b(?![’']s\b)(?:\s+(?:named\s+|called\s+)?)?([^|,;.!?]*?)(?=\s*\b(?:instead|please|on|at|in|who|and|this|next)\b|[|,;.!?]|$)/iu);
    const personMatch = rest.match(/\b(?:(?:change|switch|set|update)\s+(?:(?:the|her|his|their)\s+)?name\s+to|(?:her|his|their|the|birthday)\s+name\s+(?:is|should be))\s+([^|,;.!?]+?)(?=\s+(?:instead|please|on|at|and)\b|[|,;.!?]|$)/iu)
      || rest.match(/\b(?:for\s+|(?:it[’']s|it is)\s+for\s+)(?!a birthday|the party)([^|,;.!?]+?)(?=\s+(?:instead|on|at|in|this|next|please|and|for(?=\s*\|))\b|[|,;.!?]|$)/i)
      || rest.match(/(?:^|\s)([\p{L}][\p{L} '-]*?)[’']s birthday/iu)
      || rest.match(/\b(?:make|write|give)\s+([\p{L}][\p{L} ’'-]*?)\s+(?:a|an)\s+(?:birthday\s+)?invit/iu);
    if (family || personMatch) {
      const name = tidy((family || personMatch)[1]).replace(/^.*\b(?:to|celebrate|for|invite)\s+/i, '')
        .replace(/[’']s\s+birthday(?:\s+party)?$/i, '').trim();
      if (!/^(?:the|a|my|our)?\s*(?:birthday|invitation|party)$/i.test(name) && !/^(?:me|her|him|us|them)$/i.test(name) && name) facts.person = name;
    }
    if (!facts.person && /(?:^\s*biscuit(?:[.! ]*$|[, ]+(?:on\s+)?\|)|\binvite\s+biscuit\b|\bbiscuit[’']?s birthday\b)/i.test(rest)) facts.person = 'Biscuit';
    const venueMatch = rest.match(/(?:\b(?:at|venue is|location is|place is|move (?:it|the party) to|hold it in|meet in|(?:party|it) (?:will be|is) in|in(?= the (?:garden|park|library|backyard)))\s+)(?![|\d]\s*(?:$|[|,;.!?]|\bat\b))([^|,;.!?]+?)(?=\s+(?:on|at|this|next|for|and|please)\b|[|,;.!?]|$)/i);
    if (venueMatch && tidy(venueMatch[1])) facts.place = tidy(venueMatch[1]).replace(/\s+instead$/i, '');
    if (!facts.place) {
      // A generic "change it to" can also introduce a time. Require a place cue.
      const move = rest.match(/\b(?:change|switch)\s+(?:it|that|the location|the place|the venue)\s+to\s+([^|,;.!?]+?)(?=\s+(?:instead|please|on|at|and)\b|[|,;.!?]|$)/i);
      if (move && /\b(?:house|home|place|ours|mine|hall|park|library|diner|caf[eé]|garden|school|backyard|street|road)\b/i.test(move[1])) facts.place = tidy(move[1]);
    }
    if (!facts.place && /\brose[’']?s diner\b/i.test(rest)) facts.place = rest.match(/\brose[’']?s diner\b/i)[0];
    const simple = tidy(text.replace(/^(?:it[’']s|it is|the place is|her name is|his name is)\s+/i, ''));
    if (!family && !Object.keys(facts).length && !time.clock && !time.period && /^[\p{L}\d][\p{L}\d ’'&-]{0,65}$/u.test(simple)
        && !/\b(?:invite\w*|invitation|birthday|party|note|make|change|want|know|please help|not sure|hello|thanks|what|where|when|can you)\b/i.test(simple)) {
      if (previous.ask === 'person') facts.person = simple;
      if (previous.ask === 'place' || (previous.ask === 'details' && /\b(?:house|hall|park|library|diner|cafe|garden|school|home)\b/i.test(simple))) facts.place = simple;
    }
    // Keep a request to review the draft out of the printed address.
    if (facts.place) facts.place = tidy(facts.place.replace(/\s+(?:so(?: that)? (?:i|we|they|you|rose) (?:can|could|may)|before (?:i|we|they|you) (?:hang|post|send|print|share))\b.*$/i, ''));
    const rename = /\bname\s+(?:to|is|should be)\b/i.test(rest) && !family;
    return { facts, time, rename, unnamedGuest: Boolean(family && !facts.person) };
  }

  function nextQuestion(facts, clock) {
    if (clock) return ['period', 'I heard ' + clock + '. Is that in the morning or afternoon?'];
    if (!facts.person) return ['person', 'Who’s the birthday invitation for?'];
    if (!facts.place && !facts.time && !facts.day) return ['details', 'When and where should everyone meet for ' + facts.person + '’s birthday?'];
    if (!facts.day && !facts.time) return ['day', 'What day and time should I put on the invitation?'];
    if (!facts.day) return ['day', 'What day is the party?'];
    if (!facts.time) return ['time', 'What time should the guests arrive?'];
    if (!facts.place) return ['place', 'Where should everyone meet?'];
    return [];
  }

  function cardTitle(card) {
    const birthday = card.age ? card.person + ' turns ' + card.age : card.person + '’s birthday';
    if (card.wording?.fun) {
      if (card.wording.short) return card.age ? 'Hooray! ' + birthday + '!' : 'Hooray for ' + card.person + '!';
      return card.age ? birthday + '! Let’s cheer for the birthday star!' : 'Let’s hear it for ' + card.person + ', the birthday star!';
    }
    if (card.wording?.short) return birthday;
    return card.age ? 'Come celebrate with ' + card.person + ' as they turn ' + card.age + '!' : 'Come celebrate ' + birthday + '!';
  }

  function answer(raw, previous = {}, attached = false) {
    const text = raw.trim()
      .replace(/\b(?:bithday|birhday|brithday)\b/gi, 'birthday')
      .replace(/\b(?:iventaion|invitaion|invitaton|inviation)\b/gi, 'invitation');
    const reply = (kind, message) => ({ kind, text: message, state: previous });
    if (/\b(?:hint|example)\b/i.test(text) && !attached) return reply('hint', 'Here’s an example you can edit before sending.');
    if (previous.card && !attached && /^(?:can you |please )?(?:keep|repeat|show) (?:these details|the same details|the invitation|the draft)[.!? ]*$/i.test(text)) {
      return { kind: 'invitation', text: 'Here’s your current invitation.', card: previous.card,
        ready: keys.every(k => comparable(previous.card[k]) === comparable(goal[k])), state: previous };
    }
    const mentionsNote = /\bnote\b/i.test(text);
    const noteRequest = mentionsNote && /\b(?:use|read|follow|from|match|see|check|attach)\b/i.test(text);
    const needsNote = !attached && noteRequest && !previous.shared;
    const miss = () => reply('miss', 'I missed that wording. I can help with a birthday invitation. Try saying it another way, or tap Show an example.');
    if (!attached && /\b(?:poster|email|recipe|menu|poem|song|homework|weather)\b/i.test(text)) return miss();
    const wording = { ...previous.wording };
    let editedWording = false;
    const detailsText = text.replace(/(?:^|[,;]\s*|\band\s+)(?:(?:please|can you|could you)\s+)*(?:(?:make|keep)\s+(?:it|that|the (?:invite|invitation))\s+)?(?:(?:sound|feel|look)\s+)?(?:a (?:bit|little)\s+)?(shorter|more fun|more playful|short and sweet|more cheerful)\b/gi, (_, style) => {
      wording[/^short/i.test(style) ? 'short' : 'fun'] = true;
      editedWording = true;
      return '|';
    });
    const { facts: given, time, rename, unnamedGuest } = readDetails(detailsText, previous);
    if (needsNote && !Object.keys(given).length && !time.clock) return reply('clarify', 'Could you attach Rose’s note and tap Send so I can read it?');
    if (!unnamedGuest && !editedWording && !attached && !noteRequest && !Object.keys(given).length && !time.clock && !time.period && !time.invalid && !/\b(?:invit\w*|birthday|party)\b/i.test(text)) return miss();
    const facts = { ...previous.facts };
    // An attachment supplies missing details. Explicit words in this turn take priority.
    if (attached || (noteRequest && previous.shared)) {
      for (const k of keys) if (!facts[k] || noteRequest) facts[k] = goal[k];
    }
    Object.assign(facts, given);
    if (comparable(facts.person) === 'biscuit') facts.person = goal.person;
    if (unnamedGuest) delete facts.person;
    if (!given.age && !rename && (unnamedGuest || comparable(facts.person) !== comparable(previous.facts?.person))) {
      delete facts.age;
    }
    let clock = given.time ? '' : (time.clock || previous.clock || '');
    if (clock && attached && !time.clock && previous.clock === goal.time.split(' ')[0]) clock = '';
    if (clock) delete facts.time;
    const [ask, question] = nextQuestion(facts, clock);
    const state = { facts, shared: Boolean(attached || previous.shared), clock, period: facts.time ? '' : (time.period || previous.period || ''), ask };
    if (Object.keys(wording).length) state.wording = wording;
    if (time.invalid) return { kind:'clarify', text:'What time should I use? Please give me one time, including morning or afternoon.', state: { ...previous, ...state } };
    if (needsNote) return { kind: 'clarify', text: 'I have those details. Could you attach Rose’s note and tap Send?', state };
    if (ask) return { kind: 'clarify', text: question, state };
    const card = state.wording ? { ...facts, wording } : facts;
    const changes = [...keys, 'age'].filter(k => comparable(previous.card?.[k]) !== comparable(facts[k]));
    const ready = keys.every(k => comparable(facts[k]) === comparable(goal[k]));
    let message = previous.card && changes.length === 1 && previous.card[changes[0]]
      ? 'I changed the ' + ({ person:'name', place:'place', day:'day', time:'time', age:'age' })[changes[0]] + ' from ' + previous.card[changes[0]] + ' to ' + facts[changes[0]] + '.'
      : 'Here’s the invitation. Check it against Rose’s note before you hang it up.';
    if (editedWording) message = 'Here’s the revised wording for your invitation.';
    return { kind:'invitation', text:message, card, ready, state:{ ...state, card } };
  }

  function exampleFor(state = {}) {
    if (state.card) return correction;
    return ({person:'It’s for Biscuit.', day:'Saturday.', time:'Three in the afternoon.', period:'In the afternoon.', place:'At Rose’s Diner.', details:'Saturday at 3 PM at Rose’s Diner.'})[state.ask] || starter;
  }

  const story = {
    id: 'birthday', title: 'Biscuit’s birthday', neighbor: 'Rose’s Diner', note, starter, correction, goal,
    challenge: 'Rose is holding a bake sale on Saturday at 10 AM in the park. What would you ask an assistant to make for her?',
    art: { day: 'art/guests.jpg', night: 'art/midnight.jpg', sleepy: 'art/sleepy.jpg', awake: 'art/awake.jpg' },
    alt: { sleepy: 'Three sleepy guests in pajamas shuffle along with cake, a pillow and a teddy bear.', awake: 'The three guests are awake and smiling in colorful party hats.', night: 'Three chickens in pajamas bring a cake to the dark diner. One loses a slipper under a sleeping moon.',
      day: 'The same three chickens meet for cake in party hats outside the sunlit diner.' },
    noteTitle: 'Rose’s note', cardLabel: 'Birthday invitation', chatLabel: 'Birthday chat',
    finishLabel: 'Hang the invitation', completedLabel: 'Invitation hung', replayLabel: 'Replay birthday',
    challengeTitle: 'Try a bake sale', challengeLabel: 'Open bake sale challenge',
    townWaiting: 'Rose is waiting for Biscuit’s birthday invitation.',
    townDone: 'Biscuit’s birthday invitation is on the diner door.', returnLabel: 'Return to the diner',
    completedCue: 'Ready to hang the invitation on the diner door?',
    reviewCue: () => 'Does this match the party Rose described?',
    helpText: 'Tell Haven what you want. Read the invitation, check Rose’s note, then ask for a change in the same box.',
    cardLines: facts => [facts.day + ' at ' + facts.time, comparable(facts.place) === 'roses diner' ? 'Rose’s Diner' : facts.place],
    cardTitle, artFor, answer, exampleFor
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = story;
  else window.PromptvilleStory = story;
})();
