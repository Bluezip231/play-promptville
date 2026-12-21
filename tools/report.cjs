// Use the game's own validators and counters. No browser storage or player uploads.
const fs = require('node:fs');
const path = require('node:path');
global.window = { PVPlayer: { id: 'report' } };
global.location = { search: '?agent=1' };
require('../rounds.js');
require('../round-charts.js');
const { games, levels, steps } = window.PVRounds;
const { observations, summary, modes } = window.PVCharts;
const learn = require('../learning.js');

function rate(n, d) {
  return d ? n + '/' + d + ' (' + Math.round(100 * n / d) + '%)' : 'No scored tries';
}

function report(raw) {
  if (!Array.isArray(raw)) throw Error('Expected an array of AI rounds');
  const rows = observations(raw, 'ai');
  if (raw.length !== rows.length) throw Error('Check for invalid, duplicate or non-AI rounds');
  const lines = [
    '# Promptville · Practice report', '',
    'In each new test session, Haven plays each story twice in separate phone-sized browsers at the same difficulty. One AI player tries to solve it right away. The other starts with a planned mistake, then uses the feedback. These eight visits skip the opening movie. Haven checks the conversations, unrelated requests and shortcuts separately. Each visit counts once, even when the same tester plays again.', '',
    'A first try counts when the game scores a move. Drawing pizza is practice. Scoring starts with a comparison or choice. New pizza rounds also require a slice count. Older rounds ended after the comparison. These results describe fictional play and cannot measure what a person learned.', ''
  ];
  for (const [mode, label] of Object.entries(modes)) {
    const group = rows.filter(r => (r.mode ?? 'legacy') === mode);
    if (!group.length) continue;
    const recovery = mode === 'recovery';
    lines.push('## ' + label, '');
    if (recovery) lines.push('Every round here starts with a scored miss. The useful question is whether the tester can finish after that.', '');
    if (mode === 'legacy') lines.push('Older rounds combined different testing instructions. Some testers were asked to make mistakes. The first-try rate here cannot stand in for an ordinary start.', '');
    lines.push(recovery ? '| Story | Difficulty | Finished after the planned miss |' : '| Story | Difficulty | Finished | First scored try moved forward |',
      recovery ? '| --- | --- | --- |' : '| --- | --- | --- | --- |');
    const issues = [];
    function addRow(title,level,s) {
      const cells = [title, level, rate(s.finishes,s.starts)];
      if (!recovery) cells.push(rate(s.first,s.scored));
      lines.push('| ' + cells.join(' | ') + ' |');
    }
    for (const [game, title] of Object.entries(games)) {
      for (const level of levels) {
        const slice = group.filter(r => r.game === game && r.level === level);
        if (!slice.length) continue;
        const s = summary(slice);
        addRow(title,level,s);
        for (const [key,[errors,tries]] of Object.entries(s.steps)) {
          if (errors) issues.push({title,level,step:steps[game][key],errors,tries});
        }
      }
    }
    addRow('Total','Across levels',summary(group));
    lines.push('', recovery ? 'Step counts include the planned opening mistakes and later retries.' : 'Step counts include retries.', '');
    issues.sort((a,b) => b.errors - a.errors);
    for (const i of issues) {
      lines.push('- **' + i.title + ' · ' + i.level + '** — ' + i.step + ' had ' + i.errors +
        ' missed ' + (i.errors === 1 ? 'attempt' : 'attempts') + ' out of ' + i.tries + '.');
    }
    if (!issues.length) lines.push('No misses recorded in the supplied steps.');
    lines.push('');
  }
  if (!rows.length) lines.push('No recorded rounds yet.', '');
  lines.push(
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
