# Autonomous Research Program

## Goal

Produce a source-backed reverse-engineering dossier for `Microsoft Word for the web` that is as close as possible to a complete implementation blueprint without claiming access to Microsoft's proprietary code.

Primary metric:
- Name: evidence-backed coverage score
- Better direction: higher is better

Secondary constraints:
- Every required section must contain concrete implementation detail, not just product marketing.
- Every required section must cite at least one public source or be explicitly labeled as an inference.
- Claims about the real Microsoft implementation must stay inside the boundary of public evidence.

## Editable Surface

The agent may edit only:
- `docs/word-online/implementation-dossier.md`
- `docs/word-online/sources.md`

The agent must not edit:
- `research-program.md`
- `scripts/evaluate-research.mjs`
- `results.tsv`
- dependency manifests, lockfiles, or evaluation harnesses

## Setup

Before experiments:

1. Read all in-scope files fully.
2. Verify network access and Node are available.
3. Create or switch to a dedicated run branch.
4. Create `results.tsv` with the header:

   `commit<TAB>metric<TAB>status<TAB>description`

5. Run the baseline without research content and record it.

## Evaluation Command

Run each experiment with:

```bash
node scripts/evaluate-research.mjs > run.log 2>&1
```

Extract results with:

```bash
node scripts/evaluate-research.mjs --metric-only
```

Treat the run as failed if:
- the command exits non-zero
- the expected metric is missing

## Logging

Append one TSV row per experiment:

`commit<TAB>metric<TAB>status<TAB>description`

Status must be one of:
- `keep`
- `discard`
- `crash`

## Experiment Loop

Loop until explicitly stopped:

1. Form one hypothesis about an undocumented subsystem or missing section.
2. Edit only the allowed files.
3. Commit the change.
4. Run the evaluation command.
5. Parse the metric.
6. Log the result.
7. Keep the commit only if it improves the primary metric or materially sharpens the implementation blueprint.
8. Otherwise revert to the prior best commit.

## Crash Policy

If a run crashes:

- fix obvious evaluation mistakes once
- otherwise log `crash`, revert, and move on

Do not spend many iterations debugging one bad idea.

## Behavior Policy

After setup, continue autonomously within the documented research surface.
Pause only if:
- public evidence is insufficient for a claim that would materially affect the blueprint
- a source is gated behind authentication and no public substitute exists
- the environment becomes blocked
