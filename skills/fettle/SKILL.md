---
name: fettle
description: Maintain other AI agents — health-check, fix bugs, coach the workflow, and security-patch an idle agent, with a benchmark gate. Use when an agent is degrading (failing tool calls, bloated prompts, rising cost/latency) or on a schedule as a night-shift maintenance pass.
---

# Fettle — the night shift for your AI agents

Fettle is a coach agent that keeps *other* agents healthy. Invoke it as a skill,
a CLI, a CI step, or a scheduled job — same engine everywhere.

## When to use

- An agent's tool-success rate is dropping, prompts have bloated, or cost/latency is creeping.
- You want an unattended "night shift" that health-checks and repairs idle agents.
- You need a security pass (prompt-injection exposure, leaked secrets) before shipping.

## How to run

```bash
# Health-check every agent Fettle knows about
npx fettle check

# Act on one agent (id from `check`). Runs Codex on a throwaway COPY,
# then a benchmark gate; only --apply merges a passing fix.
npx fettle fix   <id> --apply     # repair bugs
npx fettle coach <id> --apply     # refactor to a better workflow + explain it
npx fettle patch <id> --apply     # close security holes
npx fettle watch --interval 60    # autonomous night shift
```

Add `--dry-run` to see the exact plan Fettle would hand to Codex without running it.
Add `--bypass-sandbox` only in an externally-sandboxed environment (e.g. when the
host sandbox is unavailable).

## Contract

1. Fettle diagnoses from trace data → metrics + findings, each routed to fix / coach / patch.
2. Codex edits a **working copy**, never the live agent.
3. A **benchmark gate** (a machine-checkable definition of "fixed") decides merge vs rollback.
4. Nothing ships unless the gate passes. Every change is reversible.

## Requirements

- Node 18+, and the OpenAI Codex CLI on PATH (`codex --version`).
- Codex authenticated via a ChatGPT plan or an OpenAI API key.
