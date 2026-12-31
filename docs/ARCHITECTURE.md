# ARCHITECTURE

## Overview
```
Private project repo --(/finish-project, after approval)--> public <name>-demo repo
                                                            PROJECT_CARD.md + card/
                                                                     |
Texts, posts, reviews (this repo) --> GitHub Actions build <---------+
                                      1. fetch and check cards
                                      2. type check, build, tests
                                      3. publish
                                             |
                                      GitHub Pages --> visitor
                                                        |-- form --> Web3Forms --> owner's email
                                                        '-- visit --> Cloudflare Web Analytics
```
There is no server and no database.

## Structure
| Path | Holds | Requirements |
|---|---|---|
| `astro.config.mjs` | Address, languages, security policy, sitemap | R-001, R-002, R-044, R-053 |
| `src/i18n/` | Interface texts in both languages; a missing text is a type error | R-002, R-008, R-016 |
| `src/layouts/` | Page frame: head, header, footer, privacy notice | R-005, R-033, R-044, R-060 |
| `src/components/` | Sections and small parts | R-006 to R-009, R-011, R-012, R-014 to R-018, R-021, R-022, R-024, R-063, R-065 |
| `src/styles/` | Colours, glass, glitch, animation | R-030 to R-032, R-040, R-042 |
| `src/content/devlog/<post>/en.md`, `ro.md` | Devlog posts | R-020 |
| `src/data/` | Links, skills, services, approved reviews | R-008, R-015, R-017, R-023, R-026 |
| `src/pages/`, `src/pages/ro/` | Thin pages that call the same components | R-002, R-013, R-023, R-025, R-061 |
| `scripts/fetch-cards.mjs` | Finds, checks and saves the cards | R-010, R-050, R-051 |
| `public/` | Icon, sharing image, CV files | R-007, R-033, R-057 |
| `tests/` | Card checks and browser tests | all |
| `.github/workflows/check.yml` | Checks on every push and pull request | R-041, R-052, R-055 |
| `.github/workflows/deploy.yml` | Build and publish, from the release on | R-052, R-055, R-071 |

## Addresses
| Page | English | Romanian |
|---|---|---|
| Landing (`#about`, `#services`, `#projects`, `#contact` …) | `/` | `/ro/` |
| Projects | `/projects/`, `/projects/<name>/` | `/ro/projects/…` |
| Devlog | `/devlog/`, `/devlog/<post>/` | `/ro/devlog/…` |
| Links | `/links/` | `/ro/links/` |
| Leave a review | `/review/` | `/ro/review/` |
| Privacy | `/privacy/` | `/ro/privacy/` |
| Not found | `/404.html`, one file for both languages; it picks the language from the address | same |

`/card/` and `/dashboard/` are kept free (R-027). No page may have the name of a public repository with its own Pages site, such as `/bifalist-demo/`.

## Language choice (R-003, R-004)
A small script at the top of `/` reads the saved choice (`portfolio.lang`) or the browser language. For Romanian it opens `/ro/` plus the original `?` and `#` parts. The section names after `#` are the same in both languages.

## Project cards (R-010, R-050, R-051)
1. List the owner's public repositories whose name ends in `-demo`. Skip any without `PROJECT_CARD.md`.
2. Read the known fields and lists as plain text, in both languages. A missing field, unknown category or link outside the allowed list stops the build.
3. Allowed links: `raul1805.github.io`, `play.google.com`, `store.steampowered.com`.
4. Check the type and size of the images from their contents, not their names, then save everything in a git-ignored folder for Astro.
5. Tests use made-up cards based on the sample stored in `tests/`, which are never published. `tests/sites.mjs` builds the site with 0, 1, 2 and 5 of them.

The build reads public data with the workflow's own short-lived token, used only for the request limit.

A client project without a public demo needs its own decision through `/change`.

## Forms (R-018, R-019, R-021, R-054)
- Both use the existing Web3Forms form. Its access key is public by design; it can only send messages to the owner.
- The personal review link is `/review/#code=XXXX-XXXX-XXXX`. The part after `#` isn't sent to the server when the page loads.
- The form can't say whether a code is valid, because a public site can't keep a secret list. The owner checks the code in a private Google Sheet, marks it as used and then approves the review text.

**Steps for a review:**
1. After a collaboration, take the next free code from the private sheet and add the person, the project and the date. The random 12-character codes are made in advance by `scripts/review-codes.mjs`.
2. Send the person the link from the same row.
3. When the email arrives, find the code. Unknown or used code: ignore the review.
4. Mark the code as used. Approve or refuse the text.
5. An approved review is added to `src/data/` in a normal task. The code never enters the repository.

## Outside services on the page (R-062, R-064)
Only two: Web3Forms, when a form is sent, and the Cloudflare statistics script, which is added only when the page is on the published address. Fonts, icons and all other scripts come from the site.

## Errors
- No connection or a Web3Forms error: the text stays in the form, a message appears and the email address is offered.
- A card or build problem: publishing stops, the old site stays online and GitHub emails the owner.
- No JavaScript: content, links and the email address still work; the filters show all projects, the carousel becomes a list and the forms use the browser's normal sending.

## Tests
- **Unit:** card reading and checking, including harmful cards.
- **Browser (Playwright):** 320, 375, 768 and 1280 px, dark theme, both languages, Chromium; Firefox and WebKit before release (R-045). Keyboard use, reduced motion, no JavaScript, `#contact`, forms with sending simulated.
- **Accessibility:** axe on every page.
- **Speed:** Lighthouse on the built site (R-043).
- **Real services:** one real message through each form at release.

## Release (R-070 to R-072)
1. During project setup, a `live` branch gets the current page and GitHub Pages is switched to serve it. The visible page doesn't change.
2. `main` can then change freely.
3. At release, the Pages source becomes GitHub Actions and `deploy.yml` publishes the new site.
4. To go back, set the Pages source to the `live` branch.
