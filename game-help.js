(() => {
  'use strict';
  const parts = {
    birthday: {
      start: ['Starting an invitation', 'Ask for an invitation and say who it’s for.', 'Make a birthday invitation for Biscuit.'],
      person: ['Birthday guest', 'Whose name goes on the invitation? Check my note.', 'It’s for Biscuit.'],
      details: ['Party details', 'Start with one detail from my note, like the day. We can add the others next.', 'On Saturday.'],
      day: ['Party day', 'Tell Haven which day the guests should come.', 'On Saturday.'],
      time: ['Party time', 'Give the hour and say whether it’s morning or afternoon.', 'Make the time 3 PM.'],
      period: ['Morning or afternoon', 'Haven has the hour. Just say which part of the day I meant.', 'In the afternoon.'],
      place: ['Meeting place', 'Tell Haven where the guests should meet.', 'At Rose’s Diner.'],
      note: ['Sharing the note', 'Open my note, attach it, then tap Send.', 'Tap Rose’s note, then Attach Rose’s note and Send.'],
      check: ['Checking the card', 'Compare the details on the card with my note.', 'Check the guest, day, time and place before hanging it.']
    },
    bake: {
      start: ['Making a poster', 'Tell Haven what I can hang in the park to announce the sale.', 'Make a bake sale poster.'],
      size: ['Reading the lettering', 'Ask for one change that makes my sign easier to read from the bench.', 'Make the letters bigger.'],
      day: ['Sale day', 'Check my note for the day and ask Haven to change just that.', 'Move the sale to Saturday.'],
      time: ['Sale time', 'Give Haven one start time, including morning or afternoon.', 'Start the sale at 10 AM.'],
      color: ['Picking a color', 'Pick one ink color so Haven knows which one to use.', 'Use blue lettering.'],
      edit: ['Changing the poster', 'Pick one thing to change on my sign, like the color or the treats.', 'Add cupcakes.']
    },
    pizza: {
      draw: ['Drawing a share', 'Ask Haven to draw the part of the pizza you want to see.', 'Show me half a pizza.'],
      slices: ['Choosing slices', 'Use a whole number of equal slices that will fit on the plate. Then say how many to shade.', 'Cut it into 8 pieces and shade 3.'],
      compare: ['Comparing two shares', 'Count the colored slices on each plate. When the slices are the same size, which plate has more?', 'Imagine two pizzas cut into six equal slices each. Four shaded slices cover more pizza than two.'],
      pick: ['Giving one answer', 'Tap the fraction under the plates that names the larger share.', 'If a plate has three of six slices colored, its label could say 1/2.']
    },
    picnic: {
      clue: ['Choosing a clue', 'Ask for one thing I can try with my plates, like drawing a picture.', 'Draw the plates so I can count for myself.'],
      total: ['Leaving Mia the answer', 'Let me do the counting. Ask Haven for the first step and tell it where to stop.', 'Give Mia one clue without telling her the total.']
    }
  };
  function birthdayPart(result) {
    if (result?.kind === 'clarify' && /attach/i.test(result.text)) return 'note';
    if (result?.state.ask) return result.state.ask;
    if (!result?.state.card) return 'start';
    const facts = result.state.card, goal = window.PromptvilleStory.goal;
    const clean = v => String(v).toLowerCase().replace(/[^a-z0-9]/g, '');
    return Object.keys(goal).find(k => clean(facts[k]) !== clean(goal[k])) || 'check';
  }
  function bakePart(result) {
    const state = result?.state;
    if (state?.ask) return state.ask;
    if (!state?.poster) return 'start';
    if (state.poster.size < 2) return 'size';
    if (state.poster.day !== 'Saturday') return 'day';
    return state.poster.time !== '10 AM' ? 'time' : 'edit';
  }
  function attempt(owner, part) {
    if (!part) { delete owner.stuck; return; }
    const count = owner.stuck?.part === part ? owner.stuck.count + 1 : 1;
    owner.stuck = {part, count: Math.min(3, count)};
  }
  // The second measured hint gives a concrete starting point. Both leave the full example optional.
  const starters = {
    birthday: {
      start: 'Start with “Make an invitation for…” and add the birthday guest.',
      person: 'Try finishing “It’s for…” with the name from my note.',
      details: 'Try finishing “The party is on…” with the day from my note.',
      day: 'Start with “Change the day to…” and look for the day in my note.',
      time: 'Try “Change the time to…” and include AM or PM.',
      period: 'Try finishing “In the…” with morning or afternoon. You can leave the hour alone.',
      place: 'Start with “Meet us at…” and add the place from my note.',
      note: 'Look for the button with my name. Open it and choose Attach before you send.',
      check: 'Read the card like a guest. For any detail that looks off, try “Change just the…”'
    },
    bake: {
      start: 'Start with “Make a sign for…” and add the event from my note.',
      size: 'Try finishing “Make the letters…” so the people on the far bench can read them.',
      day: 'Try “Keep the design, but change the day to…”',
      time: 'Start with “The sale starts at…” and include AM or PM.',
      color: 'Finish “Make the ink…” with one color you like.',
      edit: 'Start with “Keep everything except…” and describe one change.'
    }
  };
  function markup(game, stuck, arm=0) {
    const entry = parts[game]?.[stuck?.part];
    if (!entry) return '';
    if (stuck.count===1) return '<p class="first-clue"><strong>'+ (game==='pizza'||game==='picnic'?'Mia':'Rose') +' · </strong>'+entry[1]+'</p>';
    const who = game === 'pizza' || game === 'picnic' ? 'Mia' : 'Rose';
    const clue = arm === 1 && starters[game]?.[stuck.part] || entry[1];
    return '<aside class="takeaway part-help"><strong>' + who + '</strong><p>' + clue +
      '</p><details' + (stuck.count >= 3 ? ' open' : '') + '><summary>Show an example</summary><p>' + entry[2] +
      '</p></details><button class="link" data-action="confusion">Which part was confusing?</button></aside>';
  }
  window.PVGameHelp = {parts, birthdayPart, bakePart, attempt, markup};
})();
