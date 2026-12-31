# TEST REPORT

## Milestone M2: Content (T-004 to T-008)
Tested 2026-12-31 on the laptop, commit faf6d69. Extra checks used the finished build, with the Bifalist card present only on the laptop.

**Result:** every acceptance criterion of T-004 to T-008 is met. One low problem was found. The owner still has to confirm the look, the texts and that the real message arrived, and to publish the Bifalist card.

### Problems found
| ID | Severity | Problem | How to see it | Proposed fix |
|---|---|---|---|---|
| P-5 | Low | The English landing page is 3 px wider than the screen, because of the text "CV in Romanian: coming soon" | 768 px wide with text enlarged to 200% | None separate: T-013 removes this text. Tested again there |

### OTP-1, run on screen
The owner asked for the test to run automatically while they watched. It ran in a visible Edge window: 20 of 20 steps passed.
- Both languages, menu, "RO | EN", project filters, Bifalist page and demo button, devlog, review page, tip button, and the main steps at phone size.
- One real message was sent from the contact form. Web3Forms accepted it. **Its arrival by email is still to be confirmed by the owner.**
- All 9 profiles open. LinkedIn shows its sign-in page to visitors who aren't signed in, so its content was not checked. One YouTube channel lost its connection at first and opened on the second try.

### Automatic tests
| Test | Result |
|---|---|
| Without a browser (cards, photos, devlog) | 67 of 67 |
| Chromium | 100 of 100 |
| Edge | 100 of 100 |
| Firefox | 98 pass, 1 skipped (needs Chromium), 1 could not reach the local test server; that file then passed 5 times in a row |
| WebKit | 96 pass, 1 skipped, 3 fail: the known Tab tests, see M1 |
| Type check | 0 errors, 0 warnings |

### Fixes tested again
| Fix | Now |
|---|---|
| FIX-001 short screens, enlarged text, printing | Works. Enlarged text: see P-5 |
| FIX-002 protected branches | `main` and `live` refuse deletion and forced pushes |
| FIX-003 language button, header, glitch | Works |

### Requirements
| Requirement | Result |
|---|---|
| R-004 `#contact` | Opens the form in both languages at all sizes. The live page still opens its own form |
| R-006, R-007, R-015, R-016 about, skills, certificates | Met as built in T-005. The new CV layout comes in T-013 |
| R-008, R-009 services and steps | Met |
| R-010 to R-014 projects | Met with made-up cards and, on the laptop, with the Bifalist card |
| R-017 to R-019, R-065 reviews | Met |
| R-020 devlog | Met |
| R-021, R-054, R-063 forms | Met; the linked privacy page comes in T-009 |
| R-022, R-023 tip button, links | Met |
| R-040 no sideways scrolling | Met on 14 pages, 320 to 2560 px; enlarged text: see P-5 |
| R-041 keyboard and accessibility | axe finds no errors on any page; the contact form was sent with the keyboard only. Screen reader: T-011 |
| R-064 nothing from outside | Met: nothing loads from other sites. Only sending a form contacts Web3Forms |

### Attempts to abuse
| Attempt | Result |
|---|---|
| Markup and scripts written in the contact form | Sent as plain text, nothing runs |
| A review link with a script in place of the code | Stays plain text in the field |
| A bot that ticks the trap field | Nothing is sent |
| A made-up review code | Same answer as for any other code |
| Browser storage blocked | The site, the code link and the language button work |
| Keys and review codes in the public history | None found |

### Privacy and legal
- The site sets no cookies. Personal data leaves the browser only when a form is sent.
- The "Privacy" link next to the forms leads to a missing page until T-009.
- The Web3Forms data agreement annex must be signed before the release.

### Packages
`npm audit` still reports 5 problems (2 high) in packages used only at build time. Check again at T-011.

### Free limits
| Service | Use now | Limit |
|---|---|---|
| Web3Forms | 1 test message sent from the new site; the total is visible only in the owner's account | 250 messages a month |
| GitHub Pages, Actions, card requests | Practically unchanged since M1 | See M1 |

### Not tested
- A real card read from GitHub: `bifalist-demo` has none, so the published site would show no project yet.
- A real phone: the owner tests after the release (T-012). A real Safari and a screen reader: T-011.
- A real review message: T-012.

## Milestone M1: Foundation (T-001 to T-003)
Tested 2026-12-31 on the laptop, commit 0147b2c.

**Result:** every acceptance criterion of T-001 to T-003 is met. Extra tests found four problems: one medium, three low. The owner accepted all four: P-1 to P-3 are FIX-001, P-4 is FIX-002.

### Problems found
| ID | Severity | Problem | How to see it | Proposed fix |
|---|---|---|---|---|
| P-1 | Medium | On a very short screen the open menu is taller than the screen, and scrolling doesn't help. "Contact" and the language switch can't be reached with mouse or touch | 320 × 256 px, the same as a 1280 × 1024 screen at 400% zoom | Let the open menu scroll inside the screen |
| P-2 | Low | With text enlarged to 200% on a phone, the email button is wider than the screen | 320 and 375 px with double text size | Let long button texts wrap |
| P-3 | Low | On paper the text is pale and cards further down are missing | Print the page | Dark text and no animation when printing |
| P-4 | Low | `live` and `main` aren't protected on GitHub. A mistaken forced push or deletion of `live` would take the current page offline | Repository settings, Branches | A free rule that blocks forced pushes and deletion |

### Automatic tests
| Test | Result |
|---|---|
| Card reader | 55 of 55 |
| Chromium | 31 of 31 |
| Edge, visible window | 31 of 31 |
| Firefox, visible window | 30 pass, 1 skipped (needs Chromium) |
| WebKit, visible window | 27 pass, 1 skipped, 3 fail |
| Type check | 0 errors, 0 warnings |
| GitHub check on `main` | Passes |

The three WebKit failures press Tab. Playwright's WebKit on Windows skips links with Tab on any page, also without our code, so this says nothing about a real Safari.

### Problems solved during the tasks, tested again
| Problem | Now |
|---|---|
| The page jumped when a header link got focus (T-001) | Still solved |
| Scroll animation was lost when the site was built (T-002) | Still solved |

### Requirements
| Requirement | Result |
|---|---|
| R-002, R-003 languages, switch, saved choice | Met, also with storage blocked, a wrong saved value and strange addresses |
| R-004 `#contact` | The section opens in both languages at all sizes; the form comes in T-007. The current live page still opens its form |
| R-005 header and phone menu | Met except P-1; the round photo comes in T-005 |
| R-010 automatic cards | Met with a made-up card. On the real GitHub, `bifalist-demo` is found and skipped, because it has no card yet |
| R-014 client versions | Reading is met; showing them comes in T-006 |
| R-026 nothing invented | Met: empty sections say "coming soon" |
| R-030 to R-033 look | Met |
| R-040 no sideways scrolling | Met from 320 to 2560 px at normal text size; see P-2 |
| R-041 keyboard and accessibility | axe finds no errors; focus is always visible; see P-1. Screen reader: T-011 |
| R-042 reduced motion | Met |
| R-045 browsers | Met in Chromium, Edge and Firefox. A real Safari is not tested |
| R-050, R-051 cards | Met |
| R-052 a failed build changes nothing | A bad card stops the build. Publishing itself comes in T-012 |
| R-055 workflow | Met: read-only permission, actions fixed by commit |
| R-064 nothing from outside | Met |

### Attempts to abuse
| Attempt | Result |
|---|---|
| About 1.9 million randomly damaged cards | No crash, no HTML, no foreign link accepted; slowest 3 ms |
| 50 prepared harmful or incomplete cards and files | All refused with a clear message |
| Private repositories and forks in the list | Never asked for |
| Addresses with scripts or another site after `?` or `#` | The visitor stays on the site; nothing runs |
| Secrets, local paths and private notes in the public history | None found |

### Privacy and legal
- No cookies, no requests to other sites. The browser stores one value, the chosen language, and only after a click on the switch.
- Nothing in M1 collects personal data. The points in `LEGAL_PLAN.md` belong to T-007 and T-009.

### Packages
`npm audit` reports 5 problems (2 high) in `svgo`, a part of Astro used only at build time on our own files. Nothing vulnerable is published. Check again at T-011.

### Free limits
| Service | Use now | Limit |
|---|---|---|
| GitHub Pages | 112 KB uncompressed for a first visit to the new page | 100 GB a month |
| GitHub Actions | One short run at each push | Free for public repositories |
| GitHub requests for cards | 1 at each build | 60 an hour without sign-in |

### Not tested
- A real card from a public demo repository: `bifalist-demo` has none yet.
- iPhone, a real Safari, a screen reader, and speed on weak phones (T-011).
