# Promptville · Practice report

These are recorded AI playtests. The same tester can play a story more than once. Each attempt counts as one round.

## Completion and first tries

| Story | Difficulty | Finished | First scored try moved forward |
| --- | --- | --- | --- |
| Biscuit’s birthday | Harder | 3/3 (100%) | 3/3 (100%) |
| Rose’s bake sale | Beginner | 3/3 (100%) | 3/3 (100%) |
| Pizza fractions | Harder | 3/3 (100%) | 3/3 (100%) |
| Mia’s picnic | Beginner | 3/3 (100%) | 0/3 (0%) |
| All recorded rounds | Across levels | 12/12 (100%) | 9/12 (75%) |

Finishing can take several tries. The first-try column excludes rounds with no scored move. In the pizza story, drawing a share is practice. Scoring starts with a comparison or choice.

## Where to look next

- **Mia’s picnic · Beginner** — Choosing a clue had 5 missed attempts out of 8.
- **Mia’s picnic · Beginner** — Leaving the counting to Mia had 1 missed attempt out of 1.

Step counts include retries. A tester can make a mistake on purpose to check the feedback. Use these counts to choose prompts to replay. Measuring learning would take repeat trials with real players.

## How the hint picker responds

This separate simulation gives the picker two hints. One always leads to progress and the other never does. After 100 choices the hints swap roles. The picker keeps its earlier results.

| Choices | Hint A picked | Hint B picked | Simulated progress |
| --- | --- | --- | --- |
| 1–25 | 22 | 3 | 22/25 (88%) |
| 26–50 | 24 | 1 | 24/25 (96%) |
| 51–75 | 24 | 1 | 24/25 (96%) |
| 76–100 | 24 | 1 | 24/25 (96%) |
| 101–125 | 6 | 19 | 19/25 (76%) |
| 126–150 | 0 | 25 | 25/25 (100%) |
| 151–175 | 0 | 25 | 25/25 (100%) |
| 176–200 | 0 | 25 | 25/25 (100%) |

## Check your own progress

Play the same story at the same difficulty twice on one device. [Open your round graphs](https://promptville.ishawver.com/#round-stats) to compare those first attempts. Those results stay out of this report.

The data comes from [recorded AI rounds](../ai-runs.json). Rebuild with `node tools/report.cjs --write`. The [workflow](../.github/workflows/story-tests.yml) also produces a fresh summary on each run.
