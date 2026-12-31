---
description: Squash-merge the approved task and update the docs
---

# /approve

Use only when I've approved the task that is `Awaiting approval`. It is the only approval a finished task needs. If the branch has unpushed commits or no PR yet, check for secrets, push and open the PR first, then continue.

1. On the task branch: set the task Status to `Done` in TASKS.md; update PROGRESS.md (done, current state, what's next, last updated + device). Commit and push.
2. Squash-merge the PR: `gh pr merge --squash --delete-branch --subject "T-XXX: <title>"`. If `gh` isn't available (cloud session), tell me to squash-merge it in the GitHub app and wait for my confirmation.
3. `git checkout main && git pull`, and confirm:
   - the docs on `main` show the task as `Done`;
   - nothing exists only on this device: `git status` is clean, local `main` matches `origin/main`, the task branch is gone on GitHub and here (`git fetch --prune`), and `git log --branches --not --remotes` is empty.
   Tell me the result, so I know I can continue from the laptop or the phone.
4. **Last task of a milestone:** say that the milestone test comes next (see `/task-report`, "Milestone test") and ask to start it. Stop.
5. **Owner test point after this task:** give me the test version (local URL on the laptop, or the demo build) and point me to the checklist in `docs/OWNER_TESTS.md`. Say that the next task waits until my notes there are turned into fixes. Stop.
6. Otherwise name the next eligible task for this device (same rules as `/next-task`), with its questions for me, and ask: **"Start T-XXX?"** Stop.
