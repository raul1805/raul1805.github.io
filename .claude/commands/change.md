---
description: Check a new idea or changed requirement, then add it now, park it or drop it
---

# /change

I can run this at any time, also in the middle of a task. **Write no code.** The current task keeps its scope.

1. Read `docs/IDEAS.md`. If the idea is already parked, treat this as a new version of it.
2. If something is unclear, ask me all your questions at once.
3. Report in short:
   - **Affects:** requirements, architecture, security, legal pages, finished tasks.
   - **Size:** S, M or L, and how many tasks.
   - **New cost or access**, if any.
   - **Costs more if it waits:** yes or no, and why.
   - Your recommendation.
4. Ask: **"Now, parked or dropped?"** Stop and wait.
5. After my answer:
   - **Now:** update REQUIREMENTS, ARCHITECTURE, SECURITY and legal files where needed, add its own task(s) to TASKS.md in the right order, and update PROGRESS.md.
   - **Parked:** save it in `docs/IDEAS.md` with status Parked. For a new version, replace the current text and move the old one, with its date, to "Earlier versions".
   - **Dropped:** change nothing. If it was parked, set its status to Dropped.
6. Put the document changes in one commit (`docs: change I-XXX <title>`): on the task branch if a task is in progress, otherwise on `main`. Push it; my answer in step 4 is the approval for these notes only, never for code.
7. Say where we were and continue only what was already approved.
