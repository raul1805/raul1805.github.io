---
description: Continue the task in progress, or pick the next task for this device and ask before starting it
---

# /next-task

Also used when I say "start T-XXX".

1. `git checkout main && git pull` (if a task branch is in progress, check it out and pull it instead).
2. Read `docs/PROGRESS.md` and `docs/TASKS.md`. Note whether this is a cloud/phone session (`CLAUDE_CODE_REMOTE=true`) or the laptop.
3. **A task is `In progress`:** if it is [💻 Laptop only] and this is a cloud session, say it waits for the laptop and stop. Otherwise tell me the recorded step and continue from "Resume from step N" without redoing finished steps (go to 8).
4. **A task is `Awaiting approval`:** remind me to review the PR and run `/approve`. Stop.
5. **Laptop session:** if PROGRESS.md lists "Screenshots to take on the laptop", offer to take them first.
6. **Owner test notes:** if `docs/OWNER_TESTS.md` has notes marked as not working that aren't fix tasks yet, propose the fix tasks first and wait.
7. Find the next eligible task, FIX tasks first: Status `To do`, every dependency `Done`, and runnable here (a cloud session never takes a [💻 Laptop only] task; name the ones waiting for the laptop). If it needs access not yet granted in `docs/ACCESS.md`, explain exactly what, why, its free limit and any cost, and ask first. Show its title with the device label, model, size, requirements and acceptance criteria, then ask ALL my "Ask the owner before starting" questions and any of yours at once — or say there are none — and ask **"Start T-XXX?"** Stop.
8. Only after my yes and my answers:
   - `git checkout -b task/T-XXX-short-name` (new task only); set its Status to `In progress` in TASKS.md and PROGRESS.md; record my answers in the task's notes.
   - If the task has more than 4 internal steps (an older plan), stop before starting and propose splitting it under the size rule in `CLAUDE.md`.
   - Implement the whole task, step by step, without asking me to approve the plan. Nothing extra. Routine sub-parts go to subagents on Sonnet.
   - After each internal step: quick checks (typecheck, lint, tests), secret check, in PROGRESS.md the exact state and "Resume from step N+1", commit `T-XXX step N/M: <what>`, and push the task branch without asking. Then tell me briefly, in simple Romanian, what you changed and why. Never leave the code broken.
   - If I bring up a new idea meanwhile, handle it with `/change`; the current task keeps its scope.
   - If it can't be done as planned: stop, explain, propose a fix, wait.
   - Then run `/task-report`.
