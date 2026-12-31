# TEST REPORT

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
