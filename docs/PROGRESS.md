# Progress

Last updated: 2026-12-31 (laptop)
Project: Portfolio. The portfolio website of Raul Andrei Duia
Type: Portfolio
State: Building
Current milestone: M2
Access granted: GitHub, this repository only (see docs/ACCESS.md)

## Now
Task: M2 milestone test  Status: Awaiting approval  Branch: task/M2-test-report
Step: test done, report written
PR: https://github.com/raul1805/raul1805.github.io/pull/12
Screenshots to take on the laptop: none
Next owner test point: OTP-2, after T-011

Next step: the owner confirms that the test message arrived and approves the report. Then T-009.

## Task status
| ID | Title | Device | Model | Status |
|---|---|---|---|---|
| T-001 | Site skeleton, languages and automatic checks | 💻📱 Laptop + Phone | Opus | Done |
| T-002 | Visual style: amber glass, glitch and scroll animation | 💻📱 Laptop + Phone | Opus | Done |
| T-003 | Project cards read automatically from public demo repositories | 💻📱 Laptop + Phone | Opus | Done |
| T-004 | Landing top, Services and How it works | 💻📱 Laptop + Phone | Sonnet | Done |
| T-005 | About me, skills, certificates and CV | 💻📱 Laptop + Phone | Sonnet | Done |
| T-006 | Projects: featured card, carousel, filters and project pages | 💻📱 Laptop + Phone | Opus | Done |
| T-007 | Contact form and reviews | 💻📱 Laptop + Phone | Opus | Done |
| T-008 | Devlog, links page, footer and tip button | 💻📱 Laptop + Phone | Sonnet | Done |
| T-009 | Privacy, statistics, security policy and search engines | 💻📱 Laptop + Phone | Opus | To do |
| T-010 | Glitchy 404 page with a tiny game | 💻📱 Laptop + Phone | Sonnet | To do |
| T-013 | About me as a professional CV | 💻 Laptop only | Opus | To do |
| T-011 | Final content, speed and full browser test | 💻 Laptop only | Opus | To do |
| T-012 | Release | 💻 Laptop only | Opus | To do |

Statuses: To do, In progress, Awaiting approval, Changes requested, Done, Blocked

## Fixes
| ID | Problem | Severity | Status | Tested again at |
|---|---|---|---|---|
| FIX-001 | Menu on very short screens (P-1), enlarged text (P-2), printing (P-3) | Medium | Done | M2 |
| FIX-002 | `live` and `main` not protected (P-4) | Low | Done | M2 |
| FIX-003 | Round "RO \| EN" button, only RD in the header, stronger glitch | Low | Done | M2 |

## Open questions
1. The details for the About section (T-013)
2. Skills: used in projects or learning (T-005)
3. First devlog post: approved with T-008; should its date change at release (T-012)?
4. Web3Forms data agreement annex: to be signed before T-012. Cloudflare account (owner stop in T-009)

## Decisions and notes
- 2026-12-31: Change approved by the owner: no CV file for now; the existing About section fills the page and is laid out like a CV (T-013, before T-011). The photo is approved and is added in T-013.
- 2026-12-31: Change approved by the owner: the 404 game is "catch the bug", with sound and a best score (R-025, T-010).
- 2026-12-31: The phone could not open the local test version. The owner tests on the phone when the site is online (T-012), so phone problems are found only after the release; going back to the `live` branch stays possible.
- 2026-12-31: T-008: The owner gave no notes for the first post, so it was drafted only from texts already approved for the site. The owner approves it with the task. A new post is a folder in `src/content/devlog/` with `en.md` and `ro.md`; `draft: true` hides it.
- 2026-12-31: T-007: The owner set 30 days in Web3Forms, asked for the data agreement annex by email and made the private sheet. The owner does not want to make review codes by hand, so `scripts/review-codes.mjs` makes 50 at once, in a private file.
- 2026-12-31: T-006 approved and merged (PR https://github.com/raul1805/raul1805.github.io/pull/9).
- 2026-12-31: T-006: The owner wants the demo to open in a new tab; the rest of the task is fine.
- 2026-12-31: T-006: Tests build the site with 0, 1, 2 and 5 made-up projects (`tests/sites.mjs`, ports 4330 to 4335). The site shows no real project until the Bifalist card is published in `bifalist-demo`, which needs the owner's yes.
- 2026-12-31: FIX-003 approved and merged (PR https://github.com/raul1805/raul1805.github.io/pull/8).
- 2026-12-31: T-005 approved and merged (PR https://github.com/raul1805/raul1805.github.io/pull/7).
- 2026-12-31: T-005: The owner approved the split of the technologies into used and learning (`src/data/skills.ts`).
- 2026-12-31: T-004 approved and merged (PR https://github.com/raul1805/raul1805.github.io/pull/6).
- 2026-12-31: T-004: The owner approved the texts of the landing top, services and steps in both languages. They are in `src/data/services.ts` and `src/i18n/`.
- 2026-12-31: FIX-001 approved and merged (PR https://github.com/raul1805/raul1805.github.io/pull/5). Milestone M1 is complete.
- 2026-12-31: FIX-002: the GitHub rule "Protect live and main" blocks deletion and forced pushes on both branches.
- 2026-12-31: Milestone M1 tested: all criteria met, four problems found (one medium, three low). See `docs/TEST_REPORT.md`.
- 2026-12-31: T-003 approved and merged (PR https://github.com/raul1805/raul1805.github.io/pull/3). All tasks of M1 are done.
- 2026-12-31: T-003: The full card format, with client versions, is `tests/cards/sample.md`. A card is accepted only with a status that starts with Live or Finished, and with the same number of features in both languages.
- 2026-12-31: T-003: `bifalist-demo` has no card yet, so the real build reads 0 projects. The prepared Bifalist card passes the checks locally.
- 2026-12-31: T-002 approved and merged (PR https://github.com/raul1805/raul1805.github.io/pull/2).
- 2026-12-31: T-002: The owner chose style A "Whisky": Bricolage Grotesque for titles, Hanken Grotesk for text, amber on dark brown.
- 2026-12-31: T-002: The glitch plays twice when a page opens and once on hover, not forever: WCAG 2.2.2 asks for a pause button when movement lasts over 5 seconds.
- 2026-12-31: T-002: Scroll animation is CSS only. A browser without `animation-timeline` shows the cards without movement.
- 2026-12-31: T-001 approved and merged (PR https://github.com/raul1805/raul1805.github.io/pull/1).
- 2026-12-31: T-001: `npm audit` reports 5 problems (2 high) in `svgo`, a part of Astro that only runs at build time on our own files. The offered fix goes back to Astro 5, so it isn't applied. Check again at T-011.
- 2026-12-31: T-001: On the laptop, Windows blocks Playwright's own visible Chromium. Visible tests use Edge (`channel: 'msedge'`) and Firefox; hidden Chromium works.
- 2026-12-31: For T-011: Playwright's WebKit on Windows skips every link with Tab, also on a plain page without our code (Alt+Tab doesn't help), so three keyboard tests can't pass there. The keyboard on a real Safari is not tested.
- 2026-12-31: The owner approved the plan.
- 2026-12-31: Project setup done. GitHub Pages serves the `live` branch (commit 7e92851, the same page as before). `/#contact` was checked on the real address at 375 and 1280 px.
- 2026-12-31: No access to private repositories. Approved cards are copied to the public demo repositories.
- 2026-12-31: The current page moves to a `live` branch, so work on `main` can't change it before release.
- 2026-12-31: One dark theme; theme tests cover dark only.
- 2026-12-31: Services without prices or paid orders; tip button "coming soon"; no partner codes.
- 2026-12-31: Reviews use one-time codes checked by the owner in a private Google Sheet.
- 2026-12-31: Settings only the owner can make are owner stops: work pauses, the owner gets the link and steps, then work continues.
- 2026-12-31: The current job is shown without the company name.
- 2026-12-31: Personal test notes are given in chat; only the resulting fixes are written here.
- 2026-12-31: `CLAUDE.md` and the commands are copied here without local paths.
