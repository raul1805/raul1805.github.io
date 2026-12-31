---
description: Test the current task like a real user, report, open the pull request and wait for /approve
---

# /task-report

1. Run everything that can be tested for this task: tests, lint, typecheck, build (the project's "Before a task report" commands and the task's "How to test"). Never hide a failing check — report it. Test every FIX of this task on its original problem.
2. **Interface testing, only if the task changes the interface:** use the task's test method from `CLAUDE.md` (website: Playwright in a real browser, headed on the laptop, headless in a cloud session, at 375 px and desktop; Android: emulator, small and large screens; Unity: test build) and go through every user-facing flow of the task in light and dark theme. For a backend-only task, skip this and test the server's access rules instead. On the laptop save the screenshots in the project's screenshots folder (`<Name> Screenshots`, git-ignored) as `YYYY-MM-DD_T-XXX_<what>_<width>_<theme>.png`. In a cloud session keep none: add the shots to take under "Screenshots to take on the laptop" in PROGRESS.md. Anything that can't be tested here (for example it needs Docker or an emulator) is marked for the laptop.
3. Check every acceptance criterion, one by one.
4. Set the task Status to `Awaiting approval` in TASKS.md; update PROGRESS.md (state, next step). Check for secrets, commit (`T-XXX: <title>`), push the task branch and open the PR (`gh pr create`; in a cloud session without `gh`, tell me to open it from the session's PR button or the GitHub app). Put the PR link in PROGRESS.md.
5. Report:
   - **Pe scurt, în română** — first, in simple Romanian: what you changed and why, with any new technical term explained in a few words.
   - **What changed** — files and a short summary.
   - **Checks** — each command and its result (output for failures).
   - **Acceptance criteria** — each one: met / not met (and why).
   - **Solved on the way** — problems you fixed yourself, and why.
   - **Interface tests** — flows, sizes, themes, and the screenshots (paths on the laptop, or the list waiting for the laptop).
   - **Not tested here** — and why (marked for the laptop).
   - **What you should check yourself** — exact steps.
   - **Remaining issues or risks.**
6. Tell me to run `/approve` or say what to correct. Stop. Don't merge and don't start anything else. Corrections to this task go on the same branch, followed by a new report. New ideas go through `/change`.

## Milestone test

When every task of a milestone is `Done` and I approve starting the test, test the whole milestone on the real services, not only on local copies, and write `docs/TEST_REPORT.md`:
1. Every FIX made so far still works and broke nothing else. Fill in "Tested again at" in PROGRESS.md.
2. The requirements and acceptance criteria of the milestone.
3. `docs/SECURITY.md`, including attempts to abuse each feature.
4. Privacy, legal and store gaps.
5. Current use against the free limits in `docs/ACCESS.md`.

List the problems by severity and fix nothing yet. The ones I accept become FIX tasks and go first in the queue.

## Final test

Before `/finish-project`, repeat the milestone test for the whole project. It passes only when all required tasks and critical or high fixes are `Done`, every fix was tested again, tests and builds pass on every platform, every requirement is met, and the required legal pages are written and reviewed by me. Small cosmetic fixes can wait for an update if I agree.
