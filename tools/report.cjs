// Use the game's own validators and counters. No browser storage or player uploads.
const fs = require('node:fs');
const path = require('node:path');
global.window = { PVPlayer: { id: 'report' } };
global.location = { search: '?agent=1' };
require('../rounds.js');
require('../round-charts.js');
const { games, levels, steps } = window.PVRounds;
const { observations, summary } = window.PVCharts;
const learn = require('../learning.js');

function rate(n, d) {
  return d ? n + '/' + d + ' (' + Math.round(100 * n / d) + '%)' : 'No scored tries';
}

function report(raw) {
  if (!Array.isArray(raw)) throw Error('Expected an array of AI rounds');
  const rows = observations(raw, 'ai');
  if (raw.length !== rows.length) throw Error('Check for invalid, duplicate or non-AI rounds');
  const overall = summary(rows);
  const lines = [
    '# Promptville · Practice report', '',
    'These are recorded AI playtests. The same tester can play a story more than once. Each attempt counts as one round.', '',
    '## Completion and first tries', '',
    '| Story | Difficulty | Finished | First scored try moved forward |',
    '| --- | --- | --- | --- |',
  ];
  const issues = [];
  for (const [game, title] of Object.entries(games)) {
    for (const level of levels) {
      const slice = rows.filter(r => r.game === game && r.level === level);
      if (!slice.length) continue;
      const s = summary(slice);
      lines.push('| ' + [title, level, rate(s.finishes, s.starts), rate(s.first, s.scored)].join(' | ') + ' |');
      for (const [key, [errors, tries]] of Object.entries(s.steps)) {
        if (errors) issues.push({ title, level, step: steps[game][key], errors, tries });
      }
    }
  }
  lines.push('| All recorded rounds | Across levels | ' + rate(overall.finishes, overall.starts) +
    ' | ' + rate(overall.first, overall.scored) + ' |', '',
    'Finishing can take several tries. The first-try column excludes rounds with no scored move. In the pizza story, drawing a share is practice. Scoring starts with a comparison or choice.', '',
    '## Where to look next', '');
  issues.sort((a,b) => b.errors - a.errors);
  for (const i of issues) {
    lines.push('- **' + i.title + ' · ' + i.level + '** — ' + i.step + ' had ' + i.errors +
      ' missed ' + (i.errors === 1 ? 'attempt' : 'attempts') + ' out of ' + i.tries + '.');
  }
  if (!issues.length) lines.push('No misses recorded in the supplied steps.');
  lines.push('', 'Step counts include retries. A tester can make a mistake on purpose to check the feedback. Use these counts to choose prompts to replay. Measuring learning would take repeat trials with real players.', '',
    '## How the hint picker responds', '',
    'This separate simulation gives the picker two hints. One always leads to progress and the other never does. After 100 choices the hints swap roles. The picker keeps its earlier results.', '',
    '| Choices | Hint A picked | Hint B picked | Simulated progress |','| --- | --- | --- | --- |');
  const counts = [0,0,0,0];
  for (let i = 0; i < 200; i += 25) {
    let b = 0, wins = 0;
    for (let j=0; j<25; j++) {
      const arm = learn.chooseHint(counts,0);
      const win = Number(arm === Number(i >= 100));
      counts[arm*2]++;
      counts[arm*2+1] += win;
      b += arm;
      wins += win;
    }
    lines.push('| ' + [i+1 + '–' + (i+25), 25-b, b, rate(wins,25)].join(' | ') + ' |');
  }
  lines.push('', '## Check your own progress', '',
    'Play the same story at the same difficulty twice on one device. [Open your round graphs](https://promptville.ishawver.com/#round-stats) to compare those first attempts. Those results stay out of this report.', '',
    'The data comes from [recorded AI rounds](../ai-runs.json). Rebuild with `node tools/report.cjs --write`. The [workflow](../.github/workflows/story-tests.yml) also produces a fresh summary on each run.', '');
  return lines.join('\n');
}

if (require.main === module) {
  const output = report(require('../ai-runs.json'));
  if (process.argv.includes('--write')) {
    fs.mkdirSync(path.join(__dirname, '../reports'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, '../reports/practice.md'), output);
  } else process.stdout.write(output);
}
module.exports = { report };
