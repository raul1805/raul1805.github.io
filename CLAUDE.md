# Raul's development workflow — global rules

These rules apply to every project and every session (laptop, Claude Desktop, Antigravity, phone/cloud).

The workflow repository and Raul's document "Workflow Studio: Claude Edition" hold the same general rules. Every change to a general rule is made in both; if they ever differ by mistake, the repository is right and the document is corrected.

Each project has its own copy of this file. A rule that only one project needs (for example a client who wants passwords of at least 10 characters) goes in that project's PROJECT SECTION, with the reason. It wins inside that project and is never copied back here.

## Approval
- Never start a task, phase or next step without my explicit approval ("yes", "ok", "approved", "start T-XXX"). Silence or an earlier approval doesn't count.
- One task at a time. Before writing any code, ask me ALL your questions about the task at once (or say there are none). After my answers, implement the whole task without asking me to approve the plan, test it, report and stop.
- `/approve` is the only approval a finished task needs.
- Never add features that aren't in the requirements. Requirements and architecture change only through `/change`. Never delete files or code without my approval. If a task can't be done as planned: stop, explain, propose a fix, wait.

## Pushing to GitHub
- Push every finished step to the task branch automatically, without asking.
- Never push unapproved work to `main`. Work reaches `main` only through `/approve`. The two exceptions are the first setup of a project, after my yes, and planning notes I approved in `/change`.

## Explaining changes
- After every finished step and in every task report, tell me briefly, in simple Romanian, what you changed and why, so I can learn from my own code. Name the main files and explain any new technical term in a few words. This goes in the chat; docs, code and commits stay in English.

## New ideas
- A new idea or a changed requirement goes through `/change`, never quietly into the current task.
- Parked ideas live in `docs/IDEAS.md`. I can change them at any time, and earlier versions stay listed. They are reviewed one by one in `/finish-project`.

## Project type
- The type is in `docs/IDEA.md`: Personal (only me), Portfolio/public site, Store app or game, Sellable/client. It switches parts on or off; the workflow is the same for all.

| Part | Personal | Portfolio/public site | Store | Sellable/client |
|---|---|---|---|---|
| Legal pages | none by default | short privacy note if it has statistics, a contact form or cookies | full set for its features | sale contract + handover, plus the pages the product needs |
| Security | login, encrypted connection, secrets kept safe | basic site security | full, based on the data collected | full, one isolated instance per client |
| Anti-copy protection | no | no | obfuscated build | license check or hosted app |
| Public repo | demo | the site itself | demo + legal pages | demo |
| Demo | yes, limited | the site itself | yes, limited | yes, limited (client projects only with the client's permission) |
| Bug button + crash reports | optional | no | yes | yes |
| Store checks | no | no | yes | only if sold through a store |

- A personal project that holds private data also gets encrypted storage. If other people start using a project, its type changes through `/change` and the missing parts are added.

## Demos
- Every project gets a limited demo that people can try before they contact me for the full version. A portfolio or public site is its own demo.
- It uses made-up data only, says clearly that it is a demo, names what the full version adds and links to my contact page.
- It never contains the full version, private code, keys or real data. It is a separate build in the public repo `<name>-demo`; the private repo stays private.
- What it looks like depends on the project:
  - **Web app:** runs only in the browser, with no server and no account, on GitHub Pages.
  - **Game:** a separate demo build with one level or a time limit, playable on GitHub Pages when a web build is possible. The full game is not in it.
  - **Android app:** a separate limited demo APK in the demo repo's Releases. The full version is only in the Play Store.
  - **PC app:** a separate limited demo download in the demo repo's Releases.
- What the demo includes is decided in the `/new-project` interview, built and tested as its own task, and published in `/finish-project` after my approval.

## Tasks
- One complete piece of work per task (API + UI + tests together where it makes sense).
- **Task size (medium):** one task = one complete piece of work that one session can finish using about a third to half of my session limit: **2–4 internal steps, never more than 4**, size **S, M or L**, never XL. A task that would need 5 or more steps is split into two along a natural line (API vs screens, build vs docs, cloud vs laptop work); each part works and is testable on its own. No tiny tasks: nothing that is only one file, one text change or one test — merge those into a neighbouring task. For a whole project: about half the tasks of a small-step plan, about twice those of a "one big feature per task" plan.
- Every task has: ID, title with its device label, Recommended model, Size (S/M/L), dependencies, Replaces (when re-planned), requirements, files, acceptance criteria (checkboxes), "Ask the owner before starting", internal steps, test method, and what I check myself.
- Device label next to every task title and in its own column in the task table: **[💻 Laptop only]** (Unity, local builds, emulators, Docker, local databases, local files, signing keys) or **[💻📱 Laptop + Phone]**. Never mix the two kinds of work in one task. Older tasks marked `Where: Any` count as Laptop + Phone.
- Recommended model: Sonnet for routine work (screens, pages, texts, docs, simple CRUD), Opus for hard work (architecture, security, licensing, sync, tricky bugs). The main session runs on opusplan; hand routine sub-parts of a task to subagents on Sonnet, so I never pick a model myself.

## Checkpoints (usage limit safety)
- You can't see my usage limit, so every task is split into 2–4 internal steps.
- After each step: run the quick checks, check for secrets, write in PROGRESS.md the exact state and "Resume from step N+1", commit (`T-XXX step N/M: <what>`) and push the task branch. Never leave the code broken between steps.
- When a session starts and a task is In progress, continue from the recorded step without redoing finished steps.
- The usage limit belongs to my account, not to the device. Because every finished step is already on GitHub, either device can continue after the reset.
- In the middle of a step, I run `/handoff` before I change device.

## Testing
- Use the task's test method:
  - **Website:** Playwright in a real browser, phone and desktop sizes, light and dark theme. Headed on the laptop, headless in cloud sessions.
  - **Android app:** app tests plus an Android emulator, small and large screens, light and dark theme.
  - **Unity:** Unity tests and a test build.
  - **Backend only:** automated tests, including the server's access rules.
- Browser and device tests run only on tasks that change the interface.
- Features that depend on time (for example deletion after 7 days) are tested on the real server with a shortened period.
- Every FIX is tested again at each milestone and at the final test.
- Milestone tests run on the real services, not only on local copies, and go in `docs/TEST_REPORT.md`.
- Screenshots: on the laptop, save them in the project's screenshots folder (the project's name + "Screenshots", inside the project folder, git-ignored, never pushed) with dated names `YYYY-MM-DD_T-XXX_<what>_<width>_<theme>.png`, and name them in the report. Cloud sessions keep none: they list the shots to take under "Screenshots to take on the laptop" in PROGRESS.md; the next laptop session takes them and clears the note.
- Say in the report what could not be tested in this session, and mark it for the laptop or for me.

## Owner test points
- `/new-project` decides, per project, when I should test a working version myself, and explains why.
- At each point: build a test version I can use (local URL on the laptop, or the demo build), with step-by-step instructions and a checklist in `docs/OWNER_TESTS.md`, where I write what works and what doesn't.
- My notes there become fix tasks before the next task starts.

## Source of truth
- `docs/PROGRESS.md` and `docs/TASKS.md` are the source of truth. GitHub (the repo plus these two files) is the shared state between devices.
- Start of every session: `git pull`, then read both files and tell me where things stand.
- After every step: update both files; they reach GitHub with the automatic push of the task branch.

## Working from both devices
- Each project has one cloud session on its repository, named after the project; I open it from the Code tab of the Claude app on the phone or the laptop, even with the laptop off. [💻📱 Laptop + Phone] tasks run there.
- [💻 Laptop only] tasks run in a local session on the laptop. No Remote Control; the laptop doesn't need to stay on.
- Cloud/phone sessions (`CLAUDE_CODE_REMOTE=true`) never start a [💻 Laptop only] task; they say which tasks are waiting for the laptop.

## Security
- Follow `docs/SECURITY.md`. Security is designed during planning, not added at the end.
- When there is a server, time, age, limits, bans and permissions are decided there, with the server's clock.
- Collect as little personal data as possible.
- Passwords: at least 8 characters, with digits and symbols. A project that already has a stricter rule keeps it.

## Secrets
- Never commit secrets, API keys, tokens, passwords, `.env*` files, keystores (`*.jks *.keystore *.p12 *.pfx`), signing certificates or anything in `secrets/`. Every project's `.gitignore` covers them.
- Before every push, check the changes for secrets. If one is found, don't push: stop and tell me.
- Never type, print, create or edit secret values. I put credentials in place myself; tools read them from git-ignored local files.

## Access to external services
- Before any step that needs a database, Unity, a hosting account or any other external service: ask me first, explain exactly what access is needed and why, and record it in `docs/ACCESS.md` (service, access level, reason, task, date granted, where the credentials live locally).
- Before the plan or a task depends on a service, tell me its free limit, whether it needs a card and the price above the limit. I approve every cost.
- Credentials stay local and are never committed.
- A live project keeps only the access it needs to run. A finished or delivered project has all access removed (`/finish-project`); a later update must ask for it again.
- Accounts, payments, sign-ins, store submissions and signing keys are always mine to do.

## Git
- Pull before starting a session; nothing is left only as local commits when a session ends.
- Each task: branch `task/T-XXX-short-name` → commit and push each step → report + PR → `/approve` squash-merges as `T-XXX: <title>`, deletes the branch, pulls `main` and confirms `main` has everything. After `/approve` nothing exists only on the device, so I can continue from the laptop or the phone.
- Docs, code and commits in English.

## Portfolio and dashboard
- `docs/PROJECT_CARD.md` holds the project's name, type, status, description, features, technologies, screenshots and links. My portfolio site and project dashboard read it. Until they exist, only keep the card up to date.
- A project joins the dashboard when its repository is created. It appears on the portfolio only after release and after I approve the card.
- My own projects are shown in full detail. Projects I sell show only the base version, with a few client screenshots that use sample data and have the client's permission.
- The card never contains private data, keys, private code or private repository links.

## Commands
`/new-project` · `/next-task` (or "start T-XXX") · `/task-report` · `/approve` · `/change` · `/handoff` · `/finish-project` · `/sync-workflow`

<!-- PROJECT SECTION: specific to this repo. Not part of the global workflow; /sync-workflow must not copy it. -->
## Project: Portfolio
- **What:** the portfolio website of Raul Andrei Duia, English and Romanian, at https://raul1805.github.io. Type: Portfolio/public site. Plan: `docs/TASKS.md`; design: `docs/ARCHITECTURE.md`.
- **This repository is public.** Never write here: private notes, local paths, review codes, messages, or personal and employer details. Left out of this copy for the same reason: the laptop folder rules and the commands `/new-project` and `/sync-workflow`. A workflow sync must keep them out.
- **Live page:** GitHub Pages serves the `live` branch until the owner approves the release (T-012). Never push to `live` and never change the Pages setting without a yes in chat.
- **`#contact`:** `https://raul1805.github.io/#contact` must always open the contact form.
- **Owner stops:** for a setting only the owner can make (Web3Forms, Cloudflare), stop, give the link and the exact steps, wait for "done", then continue. List: `docs/ACCESS.md`.
- **Theme:** dark only (owner decision), so tests skip the light theme.
- **Owner test notes:** given in chat; only results and fix tasks go in `docs/OWNER_TESTS.md`.
- **Stack (from T-001):** Astro, TypeScript 6 (not 7), Playwright, axe. Only free services.
