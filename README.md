# Promptville

[![Story checks](https://github.com/Bluezip231/play-promptville/actions/workflows/story-tests.yml/badge.svg?branch=main)](https://github.com/Bluezip231/play-promptville/actions/workflows/story-tests.yml)

[![Play four stories](media/try.svg)](https://promptville.ishawver.com/) &nbsp; [How I built it](https://ishawver.com/promptville)

I made Promptville so people could practice talking to AI without having to come up with a first question. Pick a story and a character gives you a problem to solve.

[![Rose and Biscuit at the diner](media/town-story.jpg)](https://promptville.ishawver.com/)

## Pick a story

| Story | What to try |
| --- | --- |
| Give AI the right details | Check the invitation against Rose’s note and correct the time. |
| Ask AI for changes | Put Rose’s Diner on the poster and make the words easier to read. |
| Ask for an explanation | Use pizza to explain fractions to a child. |
| Ask for just a hint | [Ask for one clue](https://promptville.ishawver.com/#story-picnic) and let Mia count the cups herself. |

The practice assistant uses prepared replies. You can play without signing in. Stick to the made-up details in the stories.

## What happens after the first try?

[Read the practice report](reports/practice.md) to see how many AI rounds finished, which steps needed retries and how the hint picker responds when a different hint starts working. Each story gets an ordinary start and a second visit with a planned mistake. The report separates first tries from recoveries and keeps older mixed tests in their own section. [Open the results page](https://stats.ishawver.com/) to see opt-in player totals separately.

[See your own progress](https://promptville.ishawver.com/#round-stats) in the browser where you played. GitHub gets no individual player results from these tests.

## Run it locally

From the repository folder, run the following command.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open [the local game](http://127.0.0.1:8000/). No AI key is needed for the practice conversations.

## How I test it

I try the same goal with different wording and spelling mistakes. For the invitation I check that asking to fix the time keeps the name, place and day intact. I keep simulated playthroughs separate from human feedback.

[Run the story checks](tests/README.md) with Node.js 22. They work offline with fictional examples and no installed packages.
