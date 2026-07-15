# Fettle — the night shift for your team's AI agents

> **Keep every agent in fine fettle.**
> While you sleep, Fettle uses **Codex** to health-check every AI agent your team runs, diagnoses and fixes what's degrading, benchmark-gates every change, and hands you a morning report.

Built for **OpenAI Build Week 2026** · Track: **Work & Productivity** · Powered by **Codex + GPT-5.6**

---

## The problem

Every team now ships AI agents — support bots, internal copilots, workflow automations. But agents **rot silently**:

- A tool's API changes and the agent's calls start failing.
- Prompts get appended to endlessly until token cost doubles.
- Success rate drifts down, latency drifts up — and **nobody notices** until it breaks in production or the bill explodes.

Traditional software has CI/CD, Dependabot, health checks, and alerts to catch this. **AI agents have none of it.** Teams don't need another, smarter agent — they need an ops layer that keeps the agents they already run healthy.

## What Fettle does

Fettle is the **AgentOps night shift**. When your agents go idle, it takes over:

1. **Health check** — reads each agent's traces and computes tool-success rate, prompt size, latency, cost, and error rate; flags what's wrong.
2. **Diagnose & fix with Codex** — hands the health report and the agent's source to **Codex**, which reads the code like an engineer, locates the problem, and **opens a fix PR** (updates stale tool schemas, trims bloated prompts, repairs failing calls).
3. **Benchmark gate** — nothing ships blindly: an eval runs before/after and the fix is **merged only if metrics improve, otherwise rolled back**.
4. **Morning report** — **GPT-5.6** writes a plain-language summary: what got fixed overnight, how much was saved, and what needs your sign-off.

You wake up and last night's work is already done.

## Why this, why now

OpenAI's own Frontier platform proved that self-improving agents (evaluate → optimize loops) are the future — but it's enterprise-grade and closed inside one platform. **Fettle brings that capability to every developer and small team**: open-source and framework-agnostic. Any agent written with the Agents SDK, LangGraph, or your own stack can plug in.

## How it's different

| Tool | What it does | How Fettle differs |
|---|---|---|
| Letta (sleep-time compute) | Rewrites an agent's **memory** while idle | Fettle fixes the **code and prompts** — it edits engineering artifacts |
| AgentOps / Langfuse / Arize | **Observe**: monitor, dashboards, alerts | Fettle doesn't just tell you it broke — **Codex fixes it** |
| OpenAI Frontier | Enterprise, self-optimizing inside the platform | Fettle is open, framework-agnostic, for developers' own agents |

**In one line:** others monitor or tweak config — Fettle lets Codex change the code and gates every release on a benchmark.

---

## Quickstart

> ⚠️ Work in progress during Build Week (2026-07-15 → 07-21). Steps below are filled in as the code lands.

```bash
git clone https://github.com/Vector897/Fettle.git
cd Fettle
cp .env.example .env      # add OPENAI_API_KEY, configure Codex CLI
npm install
npm run db:setup          # seed the demo agents (incl. one deliberately "sick")
npm run dev               # open http://localhost:3000
```

Then open the dashboard and click **Run Night Shift** to watch Fettle health-check, fix, benchmark, and report on the demo agents.

## Tech stack

- **Next.js + TypeScript** (full-stack, API routes)
- **Codex CLI** — the repair engine that reads and edits agent code
- **GPT-5.6** (OpenAI SDK) — health reasoning and morning-report generation
- **SQLite + Prisma** — agent registry, traces, report history
- Deployed on **Vercel**

---

## How Codex accelerated building Fettle

> **Required for judging — do not ship without this section filled in.**

Codex is both the **product's engine** (it repairs the user's agents) and the **tool we built Fettle with**. Key sessions:

| Dev milestone | What Codex did | Codex Session ID |
|---|---|---|
| Project scaffold | _TODO_ | `TODO` |
| Health-check metrics engine | _TODO_ | `TODO` |
| Codex-driven repair integration | _TODO_ | `TODO` |
| Benchmark gate + rollback | _TODO_ | `TODO` |
| Dashboard UI | _TODO_ | `TODO` |

_(Session IDs are recorded per session in our handoff notes and consolidated here before submission.)_

## Demo

- 📺 Demo video (<3 min): _TODO YouTube link_
- 🖼️ Screenshots: _TODO_

## License

_TODO (e.g. MIT)_ — see `LICENSE`.
