# Promptville story checks

From the project root, use Node.js 22 or newer to run the checks.

```sh
node --test tests/*.cjs
```

The examples are fictional and run offline. No account, package install or AI key is needed.

- **Birthday** checks spelling mistakes and whether a correction changes only the requested detail.
- **Poster** checks replacements, removals and follow-up requests.
- **Picnic** checks whether a hint gives the answer away, how the game explains what to count, and which clue requests it accepts.
- **Learning** simulates hint choices and checks that both hints get tried. The simulation does not measure how much a person learned.

- **Reporting** rejects duplicate rounds and player records, then checks how retries and missing scores affect the results. A recovery needs a scored miss. Earlier runs stay separate from ordinary starts.

Run `node tools/report.cjs --write` after updating the AI observations. Commit the refreshed report alongside the data.

These checks cover JavaScript logic. Test the actual screens, sound and touch controls separately before release.
