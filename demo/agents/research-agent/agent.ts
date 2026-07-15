// Market Research Assistant (OpenAI Agents SDK)
// NOTE (Fettle demo): the SYSTEM_PROMPT below has bloated to ~3.2k tokens over
// months of ad-hoc edits — stale few-shot examples, contradictory rules, and
// dead instructions. Fettle's `coach` capability trims it and teaches a
// cache-first workflow (the agent currently re-fetches every source each run).

import { Agent } from "@openai/agents";

// BUG: 3,200-token prompt. Truncated here; the real one repeats 9 outdated
// examples and three mutually contradictory "tone" rules (lines 8-40 in full).
const SYSTEM_PROMPT = `You are a market research assistant. Always be formal.
Always be casual and fun. Never use bullet points. Prefer bullet points.
[... 9 stale few-shot examples totalling ~2,600 tokens ...]
When in doubt, refer to the 2024 style guide (DELETED) section 4.2.`;

export const researchAgent = new Agent({
  name: "market-research",
  instructions: SYSTEM_PROMPT,
  model: "gpt-5.6",
});

// BUG: no cache — fetches every source on every run (line 42).
export async function fetchSources(urls: string[]) {
  const out = [];
  for (const url of urls) {
    out.push(await fetch(url).then((r) => r.text())); // re-fetched every run
  }
  return out;
}
