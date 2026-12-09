(() => {
  'use strict';
  const token = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2,'0')).join('');
  const valid = id => typeof id === 'string' && /^[0-9a-f]{24}$/.test(id);
  const indexKey = 'promptville.players.v1', activeKey = 'promptville.currentPlayer';
  function get(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
  let ids = get(indexKey);
  if (!Array.isArray(ids) || !ids.length || !ids.every(valid)) {
    const legacy = get('promptville.birthday.v1')?.learning?.local?.id;
    ids = [valid(legacy) ? legacy : token()];
    try { localStorage.setItem(indexKey, JSON.stringify(ids)); } catch {}
  }
  const selected = get(activeKey);
  const id = ids.includes(selected) ? selected : ids[0];
  // Keep the original keys for the first town. Every tab retains its own save destination.
  const key = name => id === ids[0] ? name : name + '.' + id;
  function switchPlayer(next) {
    const latest = get(indexKey) || ids;
    if (next === 'new') {
      next = token();
      latest.push(next);
      localStorage.setItem(indexKey, JSON.stringify(latest));
    }
    if (!latest.includes(next)) return;
    localStorage.setItem(activeKey, JSON.stringify(next));
    history.replaceState(null, '', location.pathname + location.search);
    location.reload();
  }
  window.PVPlayer = {id, key, get, token, ids, switchPlayer};
})();
