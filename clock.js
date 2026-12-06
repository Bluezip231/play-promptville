(() => {
  'use strict';
  const days = 'Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday';
  const dayPattern = new RegExp('\\b(' + days + ')\\b', 'i');
  const hours = 'one two three four five six seven eight nine ten eleven twelve';
  const hourPattern = hours.split(' ').join('|') + '|\\d{1,2}';
  const clockPattern = new RegExp('\\b(?:half past\\s+)?(' + hourPattern + ')(?::(\\d+)|\\s+(thirty|fifteen|forty-five))?(?:\\s*o[’\']?clock)?(?:\\s*(am|pm)\\b|\\s+in the (morning|afternoon|evening)\\b)?', 'ig');
  const periodPattern = /^(?:(?:in the|the|i meant|make it|actually)\s+)*(morning|afternoon|evening|am|pm)[.! ]*$/i;
  function readTime(text, pending) {
    const named = text.match(/\b(?:noon|midnight)\b/gi) || [];
    const matches = [...text.matchAll(clockPattern)].filter(m => {
      const after = text.slice(m.index + m[0].length);
      if (/^[\d:]|^\s*(?:years?\b|guests?\b|people\b|candles?\b)/i.test(after)) return false;
      if (m[2] || m[3] || m[4] || m[5] || /half past|clock/i.test(m[0])) return true;
      return /^\s*(?:[,.!?]|$|at\b|on\b|in\b|please\b|instead\b)/i.test(after)
        || dayPattern.test(after.trim().split(/\s/)[0]);
    });
    if (matches.length + named.length > 1) return { invalid: true, tokens: [...named, ...matches.map(match => match[0])] };
    if (named.length) return { value: /^noon$/i.test(named[0]) ? '12 PM' : '12 AM', token: named[0] };
    const m = matches[0];
    if (!m) {
      const alone = text.match(periodPattern);
      if (!alone) return {};
      const period = /^(?:am|morning)$/i.test(alone[1]) ? 'AM' : 'PM';
      return pending ? { value: pending + ' ' + period, token: alone[0] } : { period, token: alone[0] };
    }
    const hour = /^\d/.test(m[1]) ? Number(m[1]) : hours.split(' ').indexOf(m[1].toLowerCase()) + 1;
    const mins = m[2] || ({thirty:'30', fifteen:'15', 'forty-five':'45'})[m[3]?.toLowerCase()] || (/half past/i.test(m[0]) ? '30' : '');
    if (hour > 23 || (mins && !/^[0-5]\d$/.test(mins)) || ((m[4] || m[5]) && (hour === 0 || hour > 12))) return { invalid: true, tokens: [m[0]] };
    const period = m[4]?.toUpperCase() || (m[5] ? (/morning/i.test(m[5]) ? 'AM' : 'PM') : hour >= 13 ? 'PM' : hour === 0 ? 'AM' : '');
    const clock = String(hour % 12 || 12) + (mins && mins !== '00' ? ':' + mins : '');
    return period ? { value: clock + ' ' + period, token: m[0] } : { clock, token: m[0] };
  }

  // In a reschedule request the first weekday is the old one.
  const movedDay = new RegExp('\\b(?:from\\s+)?(?:' + days + ')\\s+to\\s+(?=(?:' + days + ')\\b)', 'gi');
  function applyReschedule(text) {
    return text.replace(movedDay, '').replace(/\bfrom\s+([^,;!?]+?)\s+to\s+([^,;!?]+)/gi,
      (phrase, origin, target) => {
        const oldTime = readTime(origin);
        const newTime = readTime(target);
        return (oldTime.value || oldTime.clock) && (newTime.value || newTime.clock) ? target : phrase;
      });
  }
  const clock = { readTime, hours, days, applyReschedule };
  if (typeof module !== 'undefined' && module.exports) module.exports = clock;
  else window.PromptvilleClock = clock;
})();
