(() => {
  'use strict';
  const colors = {
    red: '#943c32', pink: '#963d64', purple: '#65427b', blue: '#235578',
    green: '#386447', teal: '#216361', orange: '#954620', yellow: '#806016',
    black: '#141414', navy: '#122b50'
  };
  const {readTime, days, applyReschedule} = typeof module !== 'undefined' && module.exports ? require('./clock.js') : window.PromptvilleClock;
  const defaults = { color: 'red', cupcakes: false, size: 1, day: 'Saturday', time: '10 AM' };
  const note = 'Please put Rose’s Diner on the poster for our bake sale on Saturday at 10 AM in the park. You get to pick how it looks!';
  const image = { pie: 'art/pie.jpg', cupcakes: 'art/treats.jpg' };
  const timeOf = p => p.time || defaults.time;
  const describe = p => 'Rose’s Diner Bake Sale. ' + p.day + ' at ' + timeOf(p) + ' in the park. ' + p.color +
    ' lettering' + (p.size > 1 ? ' in large print' : '') + '. Cherry pie and cookies' + (p.cupcakes ? ' with frosted cupcakes.' : '.');
  const colorNames = Object.keys(colors).join('|');
  const colorsIn = new RegExp('\\b(' + colorNames + ')\\b', 'g');
  const fromColor = new RegExp('\\b(' + colorNames + ')\\s+(?:for|with|to)\\s+(?=(?:' + colorNames + ')\\b)', 'g');
  function requestedColor(text) {
    // Paper stays cream. Only use ink requests for the lettering.
    const shade = '(?:(?:light|pale|dark) )?(?:' + colorNames + '|white|cream)';
    const paper = new RegExp('\\b' + shade + '(?:\\s*(?:and|&|,)\\s*' + shade + ')*\\s+(?:background|paper)\\b','g');
    const ink = text.replace(/\bnavy blue\b/g,'navy')
      .replace(paper,' ');
    const choices = new Set(ink.replace(fromColor, '').match(colorsIn) || []);
    if (!choices.size && /\b(?:dark(?:er)? (?:bold |large |big )?(?:ink|lettering|letters|print|words|text|font|type|headline)|(?:lettering|letters|print|words|text|font|type|headline) dark(?:er)?)\b/.test(ink)) return 'black';
    return choices.size === 1 ? [...choices][0] : '';
  }

  // The story supplies Rose's details for brief requests. Don't silently
  // replace a different event or an unrelated object with a bake sale.
  function otherSubject(text) {
    const request=text.replace(/[-‐‑]/g,' ').replace(/\s+/g,' ').trim();
    const sale=/\b(?:bake ?sale|bake|bakery|roses?|diner|biscuits?|stall|cookies?|cakes?|cupcakes?|treats?|baking|pies?)\b/;
    const subject=request.match(/\b(?:poster|sign|flyer|flier|advertisement) (?:for|about|promoting|advertising) ([^,.!?]+)/);
    if (subject) {
      const topic=subject[1].split(/ (?:in|at|on|with|using|and|that) /)[0];
      if (!sale.test(topic) && !/^(?:(?:our|the|my|a) )?(?:time|date|place|details|sale|event|fundraiser|park|(?:mon|tues|wednes|thurs|fri|satur|sun)day|\d{1,2}(?::\d\d)?(?:\s?[ap]m)?|noon|midnight|people|us|me|everyone|her|tomorrow|morning|afternoon)\b/.test(topic)) return true;
    }
    // Only check modifiers directly before the noun, not an earlier request
    // such as “put the time on the poster”.
    const prefix=request.match(/(?:^|[,.!?] )([a-z ]{1,110}?) (?:poster|sign|flyer|flier)\b/);
    if (prefix) {
      const words=prefix[1].split(/\b(?:a|an|the|our|my|this|your|make|design|create|print|draw|write|on|to|for|me|us|that|change|edit|update|use|some|another)\b/).pop().trim();
      if (words && !sale.test(words) && !/\b(?:sale|park|(?:mon|tues|wednes|thurs|fri|satur|sun)day|noon|midnight|fundraiser)\b/.test(words) &&
          words.split(' ').some(w=>!Object.hasOwn(colors,w) &&
            !/^(?:new|nice|nicer|pretty|prettier|happy|cool|cheerful|festive|yummy|tasty|sweet|good|better|clearer|brighter|bolder|fun|lovely|dark|darker|attractive|eye|catching|neat|clean|cleaner|simpler|easier|friendly|fresh|high|contrast|very|really|more|much|bright|bold|beautiful|colorful|colourful|big|large|bigger|larger|clear|cute|small|little|simple|easy|read|readable|and|text|lettering|letters|font|print|words|please|size|keep|enlarge|can|you|i|need|want)$/.test(w))) return true;
    }
    const sizeObject=request.match(/\b(?:bigger|larger|smaller|enlarge) (?:the )?([a-z]+)/);
    return sizeObject && !/\b(?:poster|sign|flyer|flier|letters|words|print|font|title|text|lettering)\b/.test(request)
      && !/^(?:it|this|that|again|now|too|still|a|and|so|for|to|please|than|on|at|in|with|size|type|headline|date|time|cupcakes?)$/.test(sizeObject[1]);
  }
  function cupcakeChoice(text) {
    const item = 'cup\\s?cakes?';
    const before = '(?:remove|skip|lose|without|no|minus|drop|omit|delete|dont (?:want|add|include)|get rid of|(?:take|leave) (?:out|off))';
    const article = '(?:(?:any|the|those|all|some|more)\\s+)*';
    const remove = new RegExp('\\b' + before + '\\s+' + article + item + '\\b');
    const after = new RegExp('\\b(?:take|leave)\\s+' + article + item + '\\s+(?:off|out)\\b');
    return !remove.test(text) && !after.test(text);
  }

  // Correct one adjacent swap only in lesson vocabulary. Leave the player's
  // displayed message and unrelated words untouched.
  const swaps = new Map();
  for (const word of ['read','easy','easier','letters','lettering','bigger','larger','poster','print',...days.split('|')]) {
    const key = word.toLowerCase();
    for (let i=0; i<key.length-1; i++) {
      swaps.set(key.slice(0,i)+key[i+1]+key[i]+key.slice(i+2),key);
    }
  }
  function answer(raw, previous = {}, attached = false) {
    const text = raw.toLowerCase().replace(/[a-z]+/g, word=>swaps.get(word)||word).replace(/\b([ap])\.\s*m\.?/g, '$1m').replace(/[’']/g, '').trim();
    const reply = (kind, text) => ({ kind, text, state: previous });
    if (/\b(?:hint|help|example|stuck)\b/.test(text) && !/\bposter\b/.test(text)) return reply('hint', 'Think about what people should notice first. You can try your own words or open an example.');
    const old = previous.poster && {...defaults, ...previous.poster};
    if (otherSubject(text)) return reply('miss',old ? 'We’re working on Rose’s bake sale. Which part of her sign should change?' : 'Rose needs a bake sale poster for the park. Could you ask for that sign?');
    const p = { ...(old || defaults) };
    const create = /\b(?:poster|flyer|flier|sign)\b/.test(text);
    // Ignore rejected values, but leave later instructions in the same message intact.
    const choices = applyReschedule(text).replace(/\b(?:instead of|rather than|dont make it|do not make it|not|no longer|anything but)\s+[^,.!?]+?(?=\s+(?:and|but|keep|make|use|go with|switch|lets|try)\b|[,!.?]|$)/g, ' ');
    const namedColor = requestedColor(choices);
    const wantsColor = Boolean(text.match(colorsIn)) || /\bcolou?rs?\b/.test(text);
    if (namedColor) p.color = namedColor;
    if (old && /\b(?:enlarge|bigger|larger) (?:the )?cupcakes?\b/.test(choices))
      return reply('clarify','I can add or remove cupcakes. Would you like me to make the lettering bigger?');
    const bigger = /\b(?:(?:easy|easier)[ -]to[ -](?:read|see)|more readable|clearer|(?:hard|difficult|impossible) to (?:read|see)|(?:cant|cannot|couldnt|can barely|can hardly|struggling to) (?:read|see)|too small|bigger|larger|large print|(?:big|large|huge|oversized)(?:[ ,&-]+(?:and|very|bold|clear|bright|simple|block|thick|readable|red|blue|green|purple|black|navy|teal|pink|orange|yellow|dark|capital|white)){0,3}[ ,&-]+(?:words|letters|lettering|text|print|font|type|title|headline)|enlarge)\b/.test(choices);
    const smaller = /\b(?:smaller|shrink|small print)\b/.test(choices);
    if (bigger || smaller) p.size = Math.max(0, Math.min(2, p.size + (bigger ? 1 : -1)));
    const cupcakes = /\bcup\s?cakes?\b/.test(text);
    if (cupcakes) p.cupcakes = cupcakeChoice(text);
    const day = choices.match(new RegExp('\\b(' + days + ')\\b', 'i'));
    if (day) p.day = day[0][0].toUpperCase() + day[0].slice(1);
    const time = readTime(choices, previous.clock);
    if (time.value) p.time = time.value;

    const wantsTime = time.clock || time.invalid || time.period || /\b(?:time|earlier|later|reschedule)\b/.test(text.replace(/\benlarge (?:the )?time\b/g,""));
    const askTime = !time.value && (wantsTime || previous.ask === 'time');
    const askColor = !namedColor && (wantsColor || previous.ask === 'color');
    const ask = askTime ? 'time' : askColor ? 'color' : '';
    const clock = time.clock || (!wantsTime && previous.clock);
    const question = ask === 'time'
      ? (clock ? 'Did you mean ' + clock + ' AM or ' + clock + ' PM?' : 'What time should the bake sale start?')
      : ask === 'color' ? 'Which color would you like? Try green, blue or purple.' : '';
    const edit = Boolean(namedColor || bigger || smaller || cupcakes || day || time.value);
    if (old && !edit && !question && /\b(?:better|brighter|fun|good|lovely|nicer|prettier|happy|cool|cheerful|festive|yummy|tasty|sweet)\b/.test(text))
      return reply('clarify','What would you like me to change on Rose’s poster? I can change the color, lettering or cupcakes.');
    if (!edit && !question && !(create || attached)) return reply('miss', old
      ? 'I can change the lettering, color, cupcakes, day or time. What would you like to change?'
      : 'What would you like to make for Rose’s bake sale? Tap Get a hint if you’re stuck.');
    const state = old || edit || create || attached ? {poster:p} : {};
    if (ask) state.ask = ask;
    if (askTime && clock) state.clock = clock;
    if ((!old && !state.poster) || (old && JSON.stringify(p) === JSON.stringify(old))) {
      return {kind: question ? 'clarify' : 'same', text: question || (bigger ? 'The lettering is already at its largest.' : smaller ? 'The lettering is already at its smallest.' : 'Your poster already looks like that.'), state};
    }
    const changes = [];
    if (old) {
      if (old.size !== p.size) changes.push(p.size > old.size ? 'made the lettering bigger' : 'made the lettering smaller');
      if (old.cupcakes !== p.cupcakes) changes.push(p.cupcakes ? 'added cupcakes' : 'removed the cupcakes');
      if (old.color !== p.color) changes.push('changed the color to ' + p.color);
      if (old.time !== p.time) changes.push('changed the start time to ' + p.time);
      if (old.day !== p.day) changes.push('moved the sale to ' + p.day);
    }
    const message = old ? 'I ' + changes.join(' and ') + '.' : bigger ? 'I used the biggest letters so people can read it from the bench.' : 'Here’s your poster for the park. What would you change?';
    return {kind:'poster', text: question ? (old ? message + ' ' : '') + question : message, state};
  }
  // Follow the visible edits, including undo, without putting images or duplicate history in storage.
  function revisions(turns) {
    const stack = [];
    for (const {result} of turns) {
      if (result.kind === 'poster') stack.push(result.state.poster);
      else if (result.kind === 'undo' && stack.length > 1) stack.pop();
    }
    return stack;
  }
  const story = { id:'bake', title:'Rose’s bake sale', neighbor:'Rose’s bake sale', note, noteTitle:'Rose’s note',
    chatLabel:'Bake sale chat', replayLabel:'Start a fresh poster', image, colors, timeOf, describe, revisions, answer,
    helpText:'Ask for a poster. Look it over, then describe one change in the message box.',
    exampleFor: state => state?.poster ? 'Make the words bigger and add cupcakes.' : 'Make a poster for Rose’s bake sale.' };
  if (typeof module !== 'undefined' && module.exports) module.exports = story;
  else window.PromptvilleBake = story;
})();
