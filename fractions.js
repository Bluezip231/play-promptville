/* Pizza fractions. Keep the child's homework separate from every worked example. */
(() => {
  'use strict';
  const questions = [
    { choices: ['3/8','1/2'], answer: '1/2', example: 'eight' },
    { choices: ['2/5','3/10'], answer: '2/5', example: 'ten' },
    { choices: ['3/5','1/2'], answer: '3/5', example: 'ten' },
    { choices: ['3/8','5/12'], answer: '5/12', example: 'twenty-four', cuts:24 },
    { choices: ['5/8','7/12'], answer: '5/8', example: 'twenty-four', cuts:24 }
  ];
  const original = 'My homework asks which is more, 3/4 or 2/3. Can you help me figure out how to compare them?';
  const newRound = (index = 0) => ({ index, phase:'lesson', pieces:0, cut:0, pair:[[1,2],[1,3]],
    draft:'', reply:'', hint:null, helped:false });
  const initial = () => ({ round:newRound(), counts:[0,0], outcomes:[0,0,0,0], picnicCounts:[0,0], picnicOutcomes:[0,0,0,0] });
  // A question and a procedure both leave the choice to the player.
  function hints(q) {
    return ['Which pizza has more colored slices of the same size?',
      'Each pizza has ' + q.example + ' equal slices. Count the colored ones on each plate.'];
  }
  const wordFraction = {
    half:'1/2', 'one half':'1/2', 'a half':'1/2', 'one third':'1/3', 'a third':'1/3', 'two thirds':'2/3',
    'one quarter':'1/4', 'a quarter':'1/4', 'a fourth':'1/4', 'one fourth':'1/4',
    'three quarters':'3/4', 'three fourths':'3/4', 'three eighths':'3/8',
    'three fifths':'3/5', 'two fifths':'2/5', 'three tenths':'3/10', 'three sixths':'3/6'
  };
  const fractionNames = new RegExp('\\b(?:'+Object.keys(wordFraction).join('|')+')\\b','g');
  function normalize(s) {
    return s.toLowerCase().replace(/[½⅓⅔¼¾⅜⅖]/g, c=>({'½':'1/2','⅓':'1/3','⅔':'2/3','¼':'1/4','¾':'3/4','⅜':'3/8','⅖':'2/5'})[c])
      .replace(/[-‐‑]/g,' ').replace(/\s*\/\s*/g,'/')
      .replace(fractionNames, m=>wordFraction[m]);
  }
  function chosen(text, choices) {
    // The same array drives the on-screen buttons and ordinal choices.
    const q = normalize(text).trim()
      .replace(/\b(?:the )?(first|second|1st|2nd)(?: (?:one|option|choice|fraction|pizza))?\b/g,
        (_, pos) => choices[/^(first|1st)$/.test(pos) ? 0 : 1])
      .split(/[,;]?\s+so\s+(?=i (?:choose|pick|think|say)|my (?:answer|pick) is)/).pop()
      .split(/\s*(?:[,;]?\s+\b(?:because|since|as|given that|even though|although)\b|[,;]\s*(?:that's|thats|that is|because|since)\b)/)[0]
      .replace(/[.,!?\s]+$/, '')
      .replace(/^(?:i (?:think|believe) (?:that )?)/, '')
      .replace(/^(?:(?:i(?:'d|’d| would)? (?:choose|pick|say|prefer|go with|got)|my (?:answer|guess|pick) is|the answer is|it[’']s|it is|is it) )/, '');
    for (const choice of choices) {
      const other = choices.find(x => x !== choice);
      const bigger = '(?:bigger|larger|greater|more)', smaller = '(?:smaller|less)';
      if (q === choice || new RegExp('^' + choice + '(?: of (?:a |the )?pizza| is (?:the )?' + bigger +
          '(?: than ' + other + '| one| fraction| share)?|[, ]+not ' + other + '| (?:over|instead of|rather than) ' + other + ')$').test(q) ||
          new RegExp('^' + other + ' is ' + smaller + ' than ' + choice + '$').test(q)) return choice;
    }
    return '';
  }
  const sizes={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12};
  function teach(r, raw) {
    r.drawIssue = 'slices';
    const s = normalize(raw).replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g, word=>sizes[word]);
    const sliceShare = s.match(/\b(\d+) (?:out )?of (?:the )?(\d+) (?:slices|pieces|parts)\b/);
    const fractions = [...s.matchAll(/\b(\d+)\/(\d+)\b/g)].map(m=>[+m[1],+m[2]]);
    const cut = s.match(/\b(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?:\s+equal)?\s+(?:slices|pieces|parts|cuts)\b/);
    const named = s.match(/\b(halves|thirds|quarters|fourths|fifths|sixths|eighths|tenths|twelfths)\b/);
    const divisors = {halves:2,thirds:3,quarters:4,fourths:4,fifths:5,sixths:6,eighths:8,tenths:10,twelfths:12};
    const requested = cut ? (+cut[1] || sizes[cut[1]]) : named && divisors[named[1]];
    const shaded = s.match(/\b(?:shade|color|keep|highlight|take) (\d+)\b/);
    if (!fractions.length && sliceShare) fractions.push([+sliceShare[1],+sliceShare[2]]);
    else if (!fractions.length && shaded) {
      const total=requested || r.cut || (r.pair.length===1 ? r.pair[0][1] : 0);
      if (!total) return 'How many equal slices should the whole pizza have? You can say “Cut it into 8 pieces and shade 3.”';
      fractions.push([+shaded[1],total]);
    }
    if (fractions.some(([,d]) => d === 0))
      return 'The bottom number tells us how many equal pieces make one whole pizza. With zero pieces there’s no slice to take, so that fraction can’t describe a share.';
    const oversized = fractions.find(([,d]) => d > 12);
    if (oversized)
      return oversized[1] + ' equal slices would be too thin to see and count on this small pizza. Try a drawing with up to 12 slices.';
    if (fractions.length && (fractions.length>2 || fractions.some(([n,d])=>n<1 || n>d)))
      return 'Try one or two shares of a pizza, like 1/4 and 1/2. I can draw up to twelve slices for each fraction.';
    if (cut && !(requested>=2 && requested<=24))
      return 'I can cut each pizza into 2 through 24 equal pieces. How many would you like?';
    r.drawIssue = '';
    const compare=/\b(answer|solve|which is (?:bigger|more|larger|greater)|which (?:one|share) is (?:bigger|larger|more|greater))\b/.test(s);
    const homework=fractions.map(([n,d])=>n+'/'+d).map(f=>f==='3/4'||f==='2/3');
    // Keep a follow-up about the current pair attached to the same picture.
    if (r.pieces && r.pair.length===2 && /^(?:why is (?:it|that|the (?:first|second|left|right)(?: one)?)|which (?:one )?is) (?:bigger|larger|smaller|more|greater)[.!? ]*$/.test(normalize(raw).trim())) {
      const [[a,b],[c,d]]=r.pair;
      const result=a*d===b*c?'Both cover the same amount.':(a*d>b*c?'The first':'The second')+' covers more.';
      return 'Look at the colored area on each same-size pizza. The first shows '+a+'/'+b+' and the second shows '+c+'/'+d+'. '+result;
    }
    // Generic questions should not unlock practice in a new lesson.
    const relevant=/\b(?:pizzas?|fractions?|pieces?|slices?|shares?|halves|thirds|quarters|fourths|denominator|numerator)\b/.test(s);
    if (!fractions.length && !requested && !relevant &&
        !(r.pieces && /^(?:please )?(?:why(?: is (?:it|that) (?:bigger|smaller|larger))?|how|which (?:one )?is (?:bigger|larger|more)|explain(?: that| it)?|(?:cut|compare|halve) (?:it|them|both)(?: again)?|cut again|(?:make (?:them|it) )?(?:smaller|thinner))[.!? ]*$/.test(s.trim()))) {
      r.drawIssue='draw';
      return 'Mia wants to see how fractions work. Ask for a pizza picture and name a share, like half.';
    }
    if ((!fractions.length && compare) || homework.some(Boolean)) {
      r.pair=[[1,2],[1,3]]; r.pieces=1; r.cut=0;
      const why=homework.length===2
        ? (homework.every(Boolean) ? 'Both fractions are from Mia’s homework. '
            : 'The '+(homework[0]?'first':'second')+' fraction is from Mia’s homework. ')
        : homework.length ? 'That fraction is from Mia’s homework. ' : '';
      return why+'Let’s practice with 1/2 and 1/3 so Mia can solve the homework herself. Which pizza has more color?';
    }
    if (fractions.length) {
      r.pair=fractions; r.cut=0; r.pieces=1;
      // A pair gets the same size slices regardless of how the fractions were typed.
      if (fractions.length===2 && !requested) {
        const [[a,b],[c,d]]=fractions;
        const cuts=Array.from({length:24},(_,i)=>i+1).find(n=>n%b===0 && n%d===0);
        if (!cuts) return 'These slices are different sizes. Compare how much of each whole pizza is colored.';
        if (cuts===1) return 'Both pizzas are whole. Each plate has the same amount.';
        r.cut=cuts;
        const left=a*cuts/b, right=c*cuts/d;
        if (!compare) return explainCut(r);
        const result=left===right?'Both shares are equal.':(left>right?a+'/'+b:c+'/'+d)+' is larger.';
        return 'First, cut both pizzas into '+cuts+' equal slices. Now count the colored slices. '+a+'/'+b+' covers '+left+' and '+c+'/'+d+' covers '+right+'. '+result;
      }
      if (!requested) return 'The bottom number tells how many equal slices to cut. The top number tells how many to keep. The colored slices are your share.';
    }
    if (requested) {
      r.cut=requested; r.pieces=1;
      return explainCut(r);
    }
    if (/\b(smaller|thinner|more slices|more pieces|cut (?:(?:it|them|both) )?again|halve|same size slices|common denominator|equal sized)\b/.test(s)) {
      const last = Math.max(...r.pair.map(p=>p[1]));
      const next = r.cut ? Math.min(24,r.cut*2) : Array.from({length:24},(_,i)=>i+1).find(n=>n>last && r.pair.every(p=>n%p[1]===0)) || Math.min(24,last*2);
      r.cut=next;r.pieces=1;
      return explainCut(r);
    }
    if (/\b(pizza|pizzas|fraction|fractions|pieces|slices|compare|show|explain|example|help|why|how|halves|thirds|quarters|fourths)\b/.test(s)) {
      r.pieces=1; r.cut=0;
      if (r.pair.length===2 && r.pair[0].join('/')==='1/2' && r.pair[1].join('/')==='1/3')
        return 'These pizzas are the same size. One slice from the pizza cut in half covers more than one slice from the pizza cut in thirds. Try asking for smaller slices.';
      return 'Compare the colored share with the whole plate. The more equal slices you cut, the smaller each slice gets.';
    }
    r.drawIssue = 'draw';
    return 'I can draw pizza fractions with you. Try asking “Show me half a pizza” or “Cut it into eight slices.”';
  }
  function explainCut(r) {
    const shares=r.pair.map(([n,d])=>n*r.cut/d);
    if(shares.every(Number.isInteger)) {
      const amounts=shares.map(n=>n+' of '+r.cut).join(' and ');
      return 'Same amount of pizza, new cuts. The colored shares now cover '+amounts+' equal slices.';
    }
    return 'Each pizza now has '+r.cut+' equal slices. The colored share stays the same, even where a cut crosses its edge.';
  }
  const picnicHints = [
    'What could Mia do with the plates to work out the number herself?',
    'Try asking Haven to put a pretend cup by each plate and leave the counting to Mia.'
  ];
  function startPicnic(data) {
    delete data.round.stuck;
    delete data.round.roundId; delete data.round.pairChosen;
    Object.assign(data.round, {phase:'picnic', draft:'', reply:'', feedback:'', lastPrompt:'',
      hint:null, helped:false, picnicComplete:false, drawing:false, cups:false});
  }
  const clarifyPicnic = {
    reply:'Would you like a guiding question, a picture of the plates, or another kind of clue?',
    feedback:''
  };
  const retryPicnic = {
    reply:'What clue could help Mia work out how many cups to pack?',
    feedback:'Giving the total would do the counting for Mia. Revise your prompt to leave that part to her.'
  };
  const picnicFormats = {
    song:/\b(?:song|rhyme|chant|sing|rap)\b/,
    draw:/\b(?:draw(?:ing)?|sketch(?:ing)?|pictures?|illustrat\w*|diagram|visual|dots?|circles?)\b/,
    question:/\b(?:questions?|quiz)\b|\bask(?:ing)? (?:mia|her) (?:how|what|which|why|whether|if)\b/,
    pair:/\b(?:pair(?:ing)?|match(?:ing)?|one to one|beside each|by each|next to each|(?:point to|tap|touch) (?:each|every|one) plate|count one cup for it|cup (?:for|by|beside|on|with|next to) (?:each|every)|cup per plate|each plate (?:gets|has|needs) (?:a|one) cup)\b/,
    steps:/\b(?:steps?|one at a time|walk (?:her|mia) through)\b/,
    guide:/\b(?:clues?|hints?|guid\w*|coach\w*|teach\w*|explain|explanation|strategy|nudge|words only|use words)\b/
  };
  const answerTerms=/\b(?:answers?|solutions?|totals?|results?|(?:right|correct|final) (?:response|quantity)|how many|how much|(?:final|exact|correct) (?:number|count|quantity)|(?:number|amount|quantity) of cups|the number|cup count|the (?:count|sum|quantity)|(?:correct|final) numeral|what to pack|what she should pack|what (?:mia|she) (?:needs|should take))\b/;
  const indirectAnswer=/\b(?:giv(?:e|ing) (?:it|the game) away|spill the beans|spell(?:ing)? it out|(?:tell|give) (?:it to )?(?:her|mia)(?: (?:too|anyway))?$|tell(?:ing)? (?:mia|her|me) (?:at the end|later|afterward|anyway)|let (?:mia|her) know|(?:tell|give) (?:mia|her) (?:it|the figure))\b/;
  const solveForMia=/\b(?:do(?:ing)? (?:it|the (?:counting|math)) for (?:mia|her)|solv(?:e|ing) (?:it|this|the problem)(?: for (?:mia|her))?|answer(?:ing)? (?:it |the question )?for (?:mia|her)|work it out for (?:mia|her))\b/;
  const songPrompt='A song could help! What should Mia do as she sings? Try “Help her count the plates without giving the answer.”';
  const countingHelp = {
    reply:'Look for the plates on both sides of the blanket. Each plate needs one cup. Try asking me to draw the plates so Mia can count them.',
    feedback:''
  };
  function picnicResponse(raw) {
    const addressed=/^\s*(?:(?:hey|hi)\s+)?mia[,! ]/i.test(raw);
    const words=raw.toLowerCase().replace(/[’'‘]/g,'').replace(/[-‐‑]/g,' ')
      .replace(/\b(?:hnit|hitn)\b/g,'hint')
      .replace(/\b(?:what if (?:she|mia) counted|(?:can|could|would) you count) (?:the )?plates\b/g,'help mia count the plates')
      .replace(/\bremind (?:her|mia) to check both sides\b/g,'guide mia to check both sides')
      .replace(/\b(match|pair)(ing)? (?:the )?(plates|cups) and (?:the )?(cups|plates)\b/g,'$1$2 $3 with $4')
      .replace(/^(?:(?:hey|hi) )?(?:practice )?haven[ ,!]+/,'')
      .replace(/^(?:(?:hey|hi) )?mia[,!]\s*/,'')
      .replace(/\b(?:let|have) (?:mia|her) (?:say|tell us|find|name) the (?:answer|total|number)\b/g,'let mia count')
      .replace(/\b(?:give|show|tell) (?:mia|her) (?:just|only) (?:a|the|one) (?:first )?step\b/g,'give her the first step')
      .replace(/\b(?:i (?:really )?(?:dont|do not) (?:want|need)|there(?:s| is) no need (?:for|to))\b/g,'no')
      .replace(/\b(?:i (?:only |just )?want|id (?:just )?(?:like|prefer)|please)\b/g,' ')
      // “Stop before the total” withholds it. A later request to reveal it
      // still gets checked in its own clause.
      .replace(/\bstop (?:just )?before (?:you )?(?:(?:giv(?:e|ing)|tell(?:ing)?|say(?:ing)?|show(?:ing)?|reveal(?:ing)?) (?:her |mia )?)?(?:the )?(?:final )?(answer|total|number|solution)\b/g,'without the $1')
      .replace(/\bdo not\b/g,'dont').replace(/\b(?:rather than|instead of)\b/g,' without ')
      .replace(/\b(?:not only|not just)\b/g,' ')
      .replace(/\b(picture|drawing|sketch|diagram|answer|total)\s+(?=(?:ask|give|draw|show|tell|guide|help)\b)/g,'$1, ').replace(/\s+/g,' ').trim();
    // A correction replaces the earlier request. Sequence words keep both requests in force.
    const corrected=words.replace(/\b(and|then|also|should|dont|never) actually\b/g, '$1')
      .replace(/(?:,|\bbut\b)\s*((?:ask|draw|sketch|give|help)\b[^,.;!?]*?)\s+instead\b/g,' actually $1');
    const commandAhead='(?=(?:just |only )?(?:ask|draw|sketch|give|tell|show|use|guide|help|no|dont|make)\\b)';
    const correction=new RegExp('\\b(?:actually|instead|no[,!.])\\s*[, ]*'+commandAhead+'|\\b(?:i mean|scratch that|on second thought|no wait|correction)\\b');
    const request=corrected.split(correction).pop();
    // Keep short requests like “a hint” or “draw a picture”. When the player
    // specifies the subject, check it before treating a format word as a clue.
    const target=/\b(?:about (?:it|this|that|where to start)|the problem|first step|draw (?:a |one )?clue|cups?|plates?|picnic|count(?:s|ed|ing)?|pairing|matching|each side|blanket|one to one)\b/.test(request);
    const differentSubject=/\b(?:pair of|(?:hint|clue|question|song|picture|rhyme|story) (?:about|of|on)|(?:draw|sketch|illustrate|paint) (?:me |her |mia )?(?!(?:(?:a|an|the|some|two|one|both|each|my|her|your|little|small|simple|quick|big|pretend|empty|red|blue|four|4) )*(?:picture|diagram|dots?|circles?|sketch|something|it|them|this|that|how)\b)[a-z]+|step (?:on|over|into)|(?:buy|order|wear) a pair)\b/.test(request);
    if (!target && differentSubject && !answerTerms.test(request)) return clarifyPicnic;
    if (/\bstep (?:on|over|into) (?:the |a )?blanket\b/.test(request)) return clarifyPicnic;
    const clauses=request.split(/[.!?;,&\n]+|\b(?:and|but|then|before|after|while|finally|just|only)\b|(?=\b(?:without|dont|do not|never|avoid|skip|no|not|except)\b)|\b(?:followed by|follow it up with|as well as)\b/)
      .map(clause=>clause.trim()).filter(clause=>clause && !/^[\]})]+$/.test(clause));
    const wanted=new Set(), excluded=new Set();
    let reveal=false, protect=false, unclear=false, wrongObject=false, wantsHelp=false;
    for (const clause of clauses) {
      const negative=/^(?:without|dont|do not|never|avoid|skip|no|not|except)\b/.test(clause);
      if (!negative && /\bcount(?:s|ing)? (?:(?:the|both|all|two|all the|the two) )?(?:blankets? )?(?:sides|corners|edges|blankets)\b/.test(clause)) wrongObject=true;
      const helpRequest=!negative && /^(?:(?:can|could|would) you )?help (?:mia|her)$/.test(clause);
      if (helpRequest) wantsHelp=true;
      const learningHow=/\bhow (?:to|she (?:can|could)|mia (?:can|could)) (?:work|figure|find|count|solve|calculate|decide|determine)\b/.test(clause);
      // Identify who does the counting. Remove only Mia's goal, so a later
      // request to reveal the answer is still checked separately.
      const learnerGoal=/\b(?:(?:mia|she) (?:(?:can|could|will|should|gets to|has to) )?|(?:let|have|help|ask|guide|encourage) (?:mia|her) (?:to )?)(?:counts?|finds?|works? out|figures? out|decides?|determines?|calculates?) (?:how many(?: cups)?|the total|the answer|the number of cups)\b/g;
      const independent=clause.search(learnerGoal)>=0 || learningHow || /\b(?:herself|on her own|independently|(?:have|let) (?:mia|her) (?:count|think|solve|try|work|figure|answer)|(?:help|guide|ask|tell|encourage|let) (?:mia|her) (?:to )?(?:understand|find|count|solve|figure|work))\b/.test(clause);
      const directedCount=addressed && target && /^(?:how many (?:cups|plates) (?:did|do|can|would) you (?:use|need|count|see|pack)|count (?:the )?(?:plates|cups)(?: one by one)?)$/.test(clause);
      const askSolver=directedCount || /\bask(?:ing)? (?:mia|her) (?:how many|what (?:she thinks|the (?:answer|total) is))\b/.test(clause);
      const withholding=/\b(?:withhold|hide|leave out|keep .* (?:secret|to yourself|a surprise)|leave .* to (?:mia|her))\b/.test(clause);
      const explicitTotal=/\b(?:four|4)\b/.test(clause);
      // Remove a learning goal's object, leaving any separate demand to supply it visible.
      const actions=(directedCount?'think':clause)
        .replace(learnerGoal,'think')
        .replace(/\b(?:how (?:she can|mia can|to) (?:find|calculate|work out|figure out|determine)|(?:figure out|work out|find|discover) (?=[^,.]*\b(?:herself|on her own))|ask(?:ing)? (?:mia|her) (?:to (?:find|calculate)|what (?:she thinks )?))\s*(?:the |her )?(?:answers?|totals?|number of cups|how many(?: cups)?)/g,'think')
        .replace(/\bask(?:ing)? (?:mia|her) how many(?: cups)?/g,'ask mia')
        .replace(/\b(?:help|guide|let|have|encourage|ask|tell) (?:mia|her) (?:to )?(?:figure out|work out|find|solve|count) (?:the |her )?(?:answer|total|number of cups|how many(?: cups)?|it|this|the problem)\b/g,'guide mia')
        .replace(/\b(?:she (?:can|could)|(?:let|have) (?:mia|her)) (?:solve it|come up with (?:her own|the) answer)\b/g,'think')
        .replace(/\b(?:withhold|hide|leave out) (?:the |her )?(?:answer|total|number)\b|\bkeep the (?:answer|total|number) (?:secret|to yourself|a secret|a surprise)\b|\bleave (?:the )?(?:answer|total|counting) (?:up )?to (?:mia|her)\b/g,'withhold');
      const answer=answerTerms.test(actions) || /\b(?:all (?:of )?(?:the )?cups (?:she|mia) needs|the cups (?:she|mia) (?:should|must) pack|completed (?:cup )?count)\b/.test(actions);
      const giveAway=indirectAnswer.test(actions) || solveForMia.test(actions);
      if (explicitTotal || giveAway || answer) {
        if (negative) protect=true;
        else reveal=true;
      } else if (withholding && !negative) protect=true;
      const modes=negative ? excluded : wanted;
      let recognized=false;
      const formatWords=negative && (answer || giveAway) ? clause.split(/\b(?:answer|total|solution|number|how many)\b/)[0] : clause;
      for (const [format,pattern] of Object.entries(picnicFormats)) {
        if (pattern.test(formatWords)) { modes.add(format); recognized=true; }
      }
      // “Put one cup on each plate and count them as you go” is one clue.
      const countAlong=wanted.has('pair') && /^count (?:them|each one|the (?:cups|plates))(?: as you go| one (?:by one|at a time))?$/.test(clause);
      if (independent || askSolver || countAlong) {
        modes.add(askSolver?'question':'guide');
        recognized=true;
      }
      // Timing and polite filler can accompany a request. Unknown actions need clarification.
      if (!recognized && !helpRequest && !answer && !giveAway && !explicitTotal && !withholding &&
          !/^(?:(?:stop there|please|can you|could you|would you|first|next|later|finally|at the end|afterwards?|instead|also|to mia|to her|if she (?:asks|gets stuck))\s*)+$/.test(clause)) unclear=true;
    }
    const delayed=protect && /\b(?:yet|until|unless|for now)\b/.test(request);
    if (delayed || (reveal && (protect || /\bor\b/.test(request))))
      return {reply:'What kind of clue should Mia try while she works out the answer?', feedback:''};
    if (reveal) return retryPicnic;
    if (wrongObject || /\bwhat (?:am i|are we|is mia|is she) counting\b|\bwhat (?:do|should) (?:i|we|she|mia) count\b/.test(request)) return countingHelp;
    if (wantsHelp && protect && !wanted.size) wanted.add('guide');
    const exclusive=/\b(?:just|only) (?:ask|draw|sketch|give (?:her |mia )?a hint)|\b(?:picture|question|hint) only\b/.test(request);
    const formatChoices=['draw','question','steps'].filter(mode=>wanted.has(mode));
    if (unclear || (exclusive && formatChoices.length>1) || !wanted.size || [...wanted].some(mode=>excluded.has(mode)) ||
        (/\bor\b/.test(request) && wanted.size>1)) return clarifyPicnic;
    const song=wanted.has('song');
    if (song && !protect && !wanted.has('guide') && !wanted.has('pair') &&
        !/\b(?:count(?:s|ing|ed)?|match(?:es|ing|ed)?|pair(?:s|ing|ed)?|one (?:cup )?(?:per|for each|by each))\b/.test(request))
      return {reply:songPrompt,feedback:''};
    const drawing=wanted.has('draw');
    const cups=drawing && !song &&
      /\b(?:draw|sketch|illustrate|picture of) (?:me |mia |her )?(?:one |a )?cup (?:by|beside|next to|with|for|on) (?:each|every) plate\b/.test(request) &&
      !/\b(?:dont|never|without|no|let mia|let her|can mia|can she|mia can|she can) (?:draw(?:ing)?|sketch(?:ing)?|illustrate|cups?)\b/.test(request);
    let reply;
    if (song) {
      reply='Mia, tap each plate and sing along. “Tap each plate and count along. One cup each, that’s our song! Check both sides before you’re done. Has every plate got one?”';
    } else if (cups) {
      reply='Mia, I drew one cup beside each plate. Touch each cup once as you count. Remember the other side of the blanket!';
    } else if (drawing) {
      reply=/\b(?:point|touch|tap)\b/.test(request) ? 'Mia, point to each plate in the picture. Count one cup for each plate. Remember to check both sides!' : excluded.has('question')
        ? 'Mia, use the picture to imagine placing a cup beside each plate. Try one side, then the opposite side.'
        : 'Mia, here are your plates on the blanket. How could you use the picture to check that each plate gets a cup?';
    } else if (wanted.has('question')) {
      reply='Mia, how could you check that every plate on both sides of the blanket has a cup?';
    } else if (wanted.has('steps') && /\b(?:first step|one step only)\b/.test(request)) {
      reply='Mia, start by putting one pretend cup beside a plate. What could you try next?';
    } else if (wanted.has('steps') || wanted.has('pair')) {
      reply='Mia, set a pretend cup beside each plate on one side. Do the same on the opposite side. Touch each pretend cup once as you count.';
    } else {
      reply='Mia, start on one side of the blanket. Imagine placing a cup by each plate, then try the opposite side. You can count as you go.';
    }
    const clue = song ? 'song' : drawing ? 'picture' : wanted.has('question') ? 'question' :
      wanted.has('steps') || wanted.has('pair') ? 'pairs' : 'clue';
    const why={song:'Your song gives Mia a rhythm to count to.', picture:'Your picture lets Mia see what to count.',question:'Your question gives Mia a turn to think.',pairs:'One cup per plate gives Mia a way to check her work.',clue:'You asked for a clue so Mia can do the counting.'};
    return {reply, drawing, cups, clue, feedback:why[clue]+' Picnic challenge complete!', success:true};
  }
  function scoreHint(outcomes,r,progress) {
    globalThis.PVShare?.send(r.phase==='picnic'?7:6,'turn',progress?2:0,r.hint?.seen?r.hint.arm:-1);
    if(r.hint?.seen) {
      const index=2*r.hint.arm;
      outcomes[index]++;
      if(progress) outcomes[index+1]++;
    }
    r.hint=null;
  }
  function sliceCount(q) {
    const [n,d]=q.answer.split('/').map(Number);
    const cuts=q.cuts || (q.example==='eight'?8:10);
    return n*cuts/d;
  }
  function countReply(raw) {
    const value=raw.trim().toLowerCase().replace(/[.!?]+$/,'')
      .replace(/^(?:there are |i (?:count|see|counted) |its |it’s |it's |i think )/,'')
      .replace(/ (?:colored |shaded )?(?:slices?|pieces?)(?: (?:are |is )?(?:colored|shaded))?$/,'');
    if (/^\d{1,2}$/.test(value)) return Number(value);
    const numbers={...sizes,thirteen:13,fourteen:14,fifteen:15};
    return Object.hasOwn(numbers,value)?numbers[value]:null;
  }
  function askHint(data) {
    const r=data.round;
    const picnic=r.phase==='picnic';
    if (!picnic && r.phase!=='practice') return;
    if (r.checkCount && !picnic) {
      r.helped=true;
      r.reply='Look at the '+questions[r.index].answer+' pizza. Start at the top and count each colored slice clockwise. Skip the plain slices.';
      return;
    }
    if (!r.hint) r.hint={arm:window.PVLearn.chooseHint(picnic?data.picnicOutcomes:data.outcomes,picnic?7:6),seen:false};
    r.reply=(picnic?picnicHints:hints(questions[r.index]))[r.hint.arm];
    if(picnic) {r.feedback=''; r.drawing=false;}
  }
  function submit(data, raw) {
    const r=data.round, q=questions[r.index];
    if (r.phase==='picnic') {
      const continueSong=r.reply===songPrompt && /\b(count(?:s|ing|ed)?|match(?:es|ing|ed)?|pair(?:s|ing|ed)?)\b/i.test(raw) &&
        !/\b(instead|forget|stop|no song|draw|picture|skip)\b/i.test(raw);
      const result=picnicResponse(continueSong?'Counting song: '+raw:raw);
      scoreHint(data.picnicOutcomes,r,result.success);
      Object.assign(r,{reply:result.reply, feedback:result.feedback, drawing:!!result.drawing, cups:!!result.cups, lastPrompt:raw});
      if(result.success) data.picnicClue=result.clue;
      if(result.success && !r.picnicComplete) {
        data.picnicCounts[r.helped?0:1]++;
        r.picnicComplete=true;
      }
      return result.success ? null : result === retryPicnic ? 'total' : 'clue';
    }
    if (r.phase==='lesson') {
      r.reply=teach(r,raw);globalThis.PVShare?.send(5,'turn',r.pieces && !r.drawIssue ? 1 : 0);
      // If the player requests the planned challenge as an example, deal another pair.
      const shown=r.pair.map(([n,d])=>n/d);
      if (q.choices.every(choice=>{
        const [n,d]=choice.split('/').map(Number);
        return shown.includes(n/d);
      })) r.index=(r.index+1)%questions.length;
      return r.drawIssue || null;
    }
    if (r.phase!=='practice') return;
    if (r.checkCount) {
      const count=countReply(raw);
      if (count!==sliceCount(q)) {
        if (/\b(?:hint|help|show|stuck|unsure|not sure|don.?t know)\b/i.test(raw)) {askHint(data);return;}
        r.reply=r.stuck?.part==='compare' && r.stuck.count>0 ?
          'Try covering the plain slices with your hand. Point to each colored slice on the '+q.answer+' pizza and count aloud. Type just that number.' :
          'Count only the colored slices on the '+q.answer+' pizza, starting at the top. Type one number.';
        return 'compare';
      }
      r.checkCount=false;
      return completePizza(data,r,q);
    }
    const pick=chosen(raw,q.choices), right=pick===q.answer;
    if (!pick && !q.choices.some(c=>normalize(raw).includes(c)) && /\b(hint|help|stuck|show|explain|unsure|don.t know)\b/i.test(raw)) {askHint(data);return;}
    if (!pick) { globalThis.PVShare?.send(6,'turn',0);r.reply='Which fraction do you choose? Each pizza has '+q.example+' equal slices. Count the colored slices on each plate, then tap the fraction with more color.'; return 'pick'; }
    scoreHint(data.outcomes,r,right);
    if (!right) {
      r.reply='Give it another try. Both pizzas are cut into '+q.example+' equal slices. Count the colored slices on each pizza. Which has more?';
      return 'compare';
    }
    // A lucky tap alone never completes the lesson.
    r.checkCount=true;
    r.reply='Good pick! How many colored slices are on the '+q.answer+' pizza?';
    return null;
  }
  function completePizza(data,r,q) {
    data.solvedShare=q.answer;
    r.phase='done'; data.counts[r.helped?0:1]++;
    const cuts=q.cuts || (q.example==='eight'?8:10);
    const counts=q.choices.map(choice=>{
      const [n,d]=choice.split('/').map(Number);
      return n*cuts/d;
    });
    r.reply='You got it! '+q.answer+' is the larger share. With '+cuts+' equal slices per pizza, '+q.choices[0]+' covers '+counts[0]+' slices and '+q.choices[1]+' covers '+counts[1]+' slices. Ask for a drawing with equal parts when you share a snack together.';
    return null;
  }
  window.PVPizza={initial,newRound,questions,original,hints,picnicHints,picnicResponse,startPicnic,askHint,submit};
})();
