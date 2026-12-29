---
name: diagnosing-bugs
description: Find the cause of a hard bug or performance regression by building a fast failing check first. Use when a bug is intermittent, its cause is unclear after a first look, an earlier fix did not hold, or Niklas asks to diagnose something. Skip it for errors whose cause is already evident.
---

# Diagnosing bugs

Read the project's instructions and the decision records for the affected area first. Keep credentials in the environment, and write `<REDACTED>` for any secret in commands, output or captured files you show.

## 1. Build a failing check

This step decides the outcome. Build **one command** that goes **red** on this exact bug and green once it is fixed. Leave theories until it exists.

Pick the cheapest one that reaches the bug:

1. A failing test at the public entry point.
2. A CLI run with a fixture, compared with known-good output.
3. An HTTP request against a local server, or a script that drives the UI.
4. A captured request, event log or file, replayed through the code path.
5. A small throwaway program that runs only the affected part.
6. A property test, fuzz run or [deterministic simulation](../niklas-preferences/references/simulation.md) for "sometimes wrong" bugs. Keep the seed.
7. `git bisect run` when it worked in an earlier version, or the same input through the old and new versions.
8. As a last resort, ask Niklas for one named action and what he sees.

Then tighten it: seconds instead of minutes, asserting the reported symptom, with time, randomness, files and network under control. For an intermittent bug, raise the failure rate with repetition, load or narrower timing until you can debug against it.

**Done when** you have run the command, seen it fail with the symptom Niklas reported, and can run it again unattended.

If you cannot build one, stop and say so. List what you tried, and ask for access to the failing environment, a redacted log or recording, or permission to add temporary instrumentation.

## 2. Reduce it

Remove inputs, configuration, data and steps one at a time, and rerun after each cut. **Done when** removing anything that is left makes the failure disappear.

## 3. Rank hypotheses

Write three to five possible causes, most likely first. Give each one a prediction: "If X is the cause, changing Y makes the failure disappear." Drop any cause without a testable prediction. Show Niklas the list in a short update and continue without waiting, since he may already know which ones to rule out.

## 4. Test one at a time

Change one variable per run, and tie each probe to a prediction. Prefer a debugger, then a few targeted logs. Give temporary logs a unique prefix such as `[DEBUG-a4f2]` so one search finds them all.

For a performance regression, measure a baseline first, then profile or bisect. Compare every change with that baseline.

## 5. Fix and prove it

1. Turn the reduced case into a regression test at a level that exercises the real failure, following the [testing preferences](../niklas-preferences/references/testing.md). Watch it fail.
2. Fix the cause, then watch the test pass.
3. Rerun the check from step 1 against the original, unreduced case.

If no test can reach the real failure, report that as a finding about the design. A shallow test that would have passed anyway gives false confidence.

## 6. Clean up

Remove the debug logs (search for the prefix) and throwaway programs. State the confirmed cause in the commit message. If the finding would save someone time in another project, use [capture-knowledge](../capture-knowledge/SKILL.md).

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills) at `558baad` (MIT, see [LICENSE](LICENSE)).
