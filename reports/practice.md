# Promptville · Practice report

In each new test session, Haven plays each story twice in separate phone-sized browsers at the same difficulty. One AI player tries to solve it right away. The other starts with a planned mistake, then uses the feedback. These eight visits skip the opening movie. Haven checks the conversations, unrelated requests and shortcuts separately. Each visit counts once, even when the same tester plays again.

A first try counts when the game scores a move. Drawing pizza is practice. Scoring starts with a comparison or choice. New pizza rounds also require a slice count. Older rounds ended after the comparison. These results describe fictional play and cannot measure what a person learned.

## Ordinary first tries

| Story | Difficulty | Finished | First scored try moved forward |
| --- | --- | --- | --- |
| Biscuit’s birthday | Harder | 3/3 (100%) | 3/3 (100%) |
| Rose’s bake sale | Beginner | 3/3 (100%) | 3/3 (100%) |
| Pizza fractions | Harder | 3/3 (100%) | 3/3 (100%) |
| Mia’s picnic | Beginner | 3/3 (100%) | 3/3 (100%) |
| Total | Across levels | 12/12 (100%) | 12/12 (100%) |

Step counts include retries.

No misses recorded in the supplied steps.

## Recovery after a planned mistake

Every round here starts with a scored miss. The useful question is whether the tester can finish after that.

| Story | Difficulty | Finished after the planned miss |
| --- | --- | --- |
| Biscuit’s birthday | Harder | 3/3 (100%) |
| Rose’s bake sale | Beginner | 3/3 (100%) |
| Pizza fractions | Harder | 3/3 (100%) |
| Mia’s picnic | Beginner | 3/3 (100%) |
| Total | Across levels | 12/12 (100%) |

Step counts include the planned opening mistakes and later retries.

- **Biscuit’s birthday · Harder** — Starting the invitation had 3 missed attempts out of 6.
- **Rose’s bake sale · Beginner** — Starting the poster had 3 missed attempts out of 6.
- **Pizza fractions · Harder** — Giving one answer had 3 missed attempts out of 3.
- **Mia’s picnic · Beginner** — Leaving the counting to Mia had 3 missed attempts out of 3.

## Earlier mixed tests

Older rounds combined different testing instructions. Some testers were asked to make mistakes. The first-try rate here cannot stand in for an ordinary start.

| Story | Difficulty | Finished | First scored try moved forward |
| --- | --- | --- | --- |
| Biscuit’s birthday | Harder | 3/3 (100%) | 3/3 (100%) |
| Rose’s bake sale | Beginner | 3/3 (100%) | 3/3 (100%) |
| Pizza fractions | Harder | 3/3 (100%) | 3/3 (100%) |
| Mia’s picnic | Beginner | 3/3 (100%) | 0/3 (0%) |
| Total | Across levels | 12/12 (100%) | 9/12 (75%) |

Step counts include retries.

- **Mia’s picnic · Beginner** — Choosing a clue had 5 missed attempts out of 8.
- **Mia’s picnic · Beginner** — Leaving the counting to Mia had 1 missed attempt out of 1.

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
