(() => {
  'use strict';
  const key = window.PVPlayer.key('promptville.keepChats');
  const hiddenTurns = new WeakSet();
  const retainedFields = new WeakMap();
  let choice = true, visitOnlyChoice = false;
  function keep() {
    if (visitOnlyChoice) return choice;
    try { choice = localStorage.getItem(key) !== 'off'; } catch {}
    return choice;
  }
  function choose(value) {
    choice = value;
    try { localStorage.setItem(key, value ? 'on' : 'off'); visitOnlyChoice = false; return true; }
    catch { visitOnlyChoice = true; return false; }
  }
  // Keep earlier saved values available during a visit with history paused.
  function edit(object, fields, change) {
    const retaining = keep();
    const saved = retainedFields.get(object) || {};
    for (const field of fields) {
      if (retaining) delete saved[field];
      else if (!(field in saved)) saved[field] = object[field];
    }
    retainedFields.set(object, saved);
    change();
  }
  function stored(object) { return {...object, ...retainedFields.get(object)}; }
  function addTurn(chat, turn) {
    if (!keep()) hiddenTurns.add(turn);
    chat.turns.push(turn);
  }
  function chatData(db) {
    return {...db, chats: db.chats.map(chat => ({
      ...stored(chat), turns: chat.turns.filter(turn => !hiddenTurns.has(turn))
    }))};
  }
  window.PVHistory = {keep, choose, edit, stored, addTurn, chatData};
})();
