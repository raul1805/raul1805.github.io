---
description: Save work in progress to GitHub so I can continue on another device
---

# /handoff

Finished steps are already on GitHub. I run `/handoff` when I need to change device in the middle of a step.

1. Commit the work in progress on the current branch (`WIP T-XXX: <what>`) — never secrets or `.env*` files. Push it to the task branch, never to `main`.
2. Write into `docs/PROGRESS.md`: the exact state (last finished step, what's half-done, which files, which branch), anything broken or untested, "Resume from step N", and any "Screenshots to take on the laptop". Add date + device. Commit and push.
3. Verify: `git status` is clean and the local commit matches `origin/<branch>`.
4. Confirm to me that everything is on GitHub (`git log --branches --not --remotes` is empty), with the branch name and the step to resume from, and which session should continue it (the project's cloud session, or the laptop for a [💻 Laptop only] task).
