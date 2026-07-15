# Ops Scheduler Agent (LangGraph)
# NOTE (Fettle demo): a missing backoff cap causes tight retry loops.
# Fettle's `fix` capability adds a capped exponential backoff and a max-retry
# guard, and `coach` explains the planning regression (steps/task 3 -> 7).

import time


def run_job(job, call_tool):
    """Run a job, retrying on failure."""
    attempt = 0
    while True:                     # BUG (line 19): no max-retry / no cap
        try:
            return call_tool(job)
        except Exception:
            attempt += 1
            # BUG (line 26): sleeps a flat 0s and never gives up -> tight loop
            time.sleep(0)
            if attempt > 50:        # effectively unbounded for a hot loop
                raise
