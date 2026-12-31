# TASKS

12 tasks in 3 milestones. Two are laptop only: T-011 and T-012.

- **M1 Foundation:** T-001 to T-003
- **M2 Content:** T-004 to T-008
- **M3 Finish and release:** T-009 to T-012

"Project setup" is the last part of `/new-project`: this plan goes into the repository, the `live` branch is created and, after the owner's yes, GitHub Pages is switched to it (R-070).

## T-001: Site skeleton, languages and automatic checks [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M1
- Device: 💻📱 Laptop + Phone
- Recommended model: Opus
- Size: M
- Depends on: project setup
- Requirements: R-001, R-002, R-003, R-005, R-041, R-045, R-052, R-055
- Files: `package.json`, `astro.config.mjs`, `src/i18n/`, `src/layouts/`, `src/pages/`, `tests/`, `.github/workflows/check.yml`
- Description and purpose: A working empty site in both languages, with every later change checked automatically.
- Acceptance criteria:
  - [x] `/` and `/ro/` build and show header, menu, language switch, skip link and footer
  - [x] The switch keeps the page and section; a Romanian browser is sent to `/ro/` with `#` and `?` kept; a saved choice wins; without JavaScript `/` is English
  - [x] The phone menu works with touch and keyboard
  - [x] A missing text in one language fails the type check
  - [x] Every push runs type check, build, browser tests and axe; outside actions are fixed by commit
- Ask the owner before starting: none
- Internal steps:
  1. Astro project, versions checked again, build works
  2. Both languages, page frame, menu and switch
  3. Language choice at `/`, with tests
  4. Workflow with type check, build, Playwright and axe
- Test method: Website; 320, 375, 768 and 1280 px, both languages, keyboard, no JavaScript
- What the owner checks: The menu and the language switch on the laptop

## T-002: Visual style: amber glass, glitch and scroll animation [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M1
- Device: 💻📱 Laptop + Phone
- Recommended model: Opus
- Size: M
- Depends on: T-001
- Requirements: R-030, R-031, R-032, R-033, R-040, R-042, R-064
- Files: `src/styles/`, `src/components/`, `public/` icon, self-hosted font
- Description and purpose: The look of the whole site in one place, so later sections only reuse it.
- Acceptance criteria:
  - [x] Dark theme with amber accents; text contrast passes WCAG AA, also over glass
  - [x] Glass has a solid fallback
  - [x] Glitch appears only on the logo, site name and the chosen small spots
  - [x] Sections appear on scroll; with reduced motion or no JavaScript everything is simply visible
  - [x] RD monogram as logo and browser icon; fonts come from the site itself
- Ask the owner before starting: Which of two or three font and colour samples do you prefer?
- Internal steps:
  1. Colours, fonts, spacing, RD logo and icon
  2. Glass cards, buttons and header with fallback
  3. Glitch and scroll animation, with reduced motion
- Test method: Website; all sizes, contrast, reduced motion, no JavaScript
- What the owner checks: The look, on phone and laptop

## T-003: Project cards read automatically from public demo repositories [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M1
- Device: 💻📱 Laptop + Phone
- Recommended model: Opus
- Size: M
- Depends on: T-001
- Requirements: R-010, R-014, R-026, R-050, R-051, R-052
- Files: `scripts/fetch-cards.mjs`, `tests/cards/`, `.github/workflows/check.yml`
- Description and purpose: New approved projects appear without changing the site. Cards are checked strictly.
- Acceptance criteria:
  - [x] Finds every public `*-demo` repository with a card and skips the rest
  - [x] Reads all fields in both languages, and client versions for Sellable projects
  - [x] A missing field, unknown category, foreign link, HTML, wrong or too large image stops the build with a clear message
  - [x] Uses no stored key and can't reach private repositories
  - [x] The real Bifalist card passes, if it is already in `bifalist-demo`; otherwise this is noted in the report
- Ask the owner before starting: none
- Internal steps:
  1. Find repositories and read a card, with a made-up test card
  2. Strict checks for text, links and images, with tests for harmful cards
  3. Connect to the build and the checks
- Test method: Automated only; good, incomplete and harmful cards
- What the owner checks: Nothing special; the report shows what was read

## FIX-001: Short screens, enlarged text and printing [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M1
- Device: 💻📱 Laptop + Phone
- Recommended model: Sonnet
- Size: S
- Depends on: T-003
- Requirements: R-005, R-032, R-040, R-041
- Files: `src/styles/base.css`, `tests/`
- Description and purpose: Problems P-1 to P-3 from `docs/TEST_REPORT.md`.
- Acceptance criteria:
  - [x] At 320 × 256 px every menu link can be reached with mouse, touch and keyboard
  - [x] No sideways scrolling at 320 and 375 px with text at 200%
  - [x] A printed page has dark text and shows every card
- Ask the owner before starting: none
- Internal steps:
  1. The three fixes, each with a test that fails before it
  2. All tests again in every browser
- Test method: Website
- What the owner checks: Nothing special

## T-004: Landing top, Services and How it works [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M2
- Device: 💻📱 Laptop + Phone
- Recommended model: Sonnet
- Size: M
- Depends on: T-002
- Requirements: R-008, R-009, R-024, R-026
- Files: `src/components/`, `src/data/services`, `src/i18n/`
- Description and purpose: The first thing a possible client sees.
- Acceptance criteria:
  - [x] Name, approved title, short text and buttons to projects and contact
  - [x] Services without prices, with the notice about paid orders; PC work with place and remote; 3D printing "coming soon"
  - [x] Five steps that light up on scroll, with the notice visible in the same area
  - [x] App Store "coming soon"; no Google Play or Steam link without a real page
- Ask the owner before starting: Do you approve the short service texts in both languages?
- Internal steps:
  1. Landing top
  2. Services in both languages
  3. How it works with animation
- Test method: Website; all sizes, both languages, reduced motion, keyboard
- What the owner checks: The texts in both languages

## T-005: About me, skills, certificates and CV [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M2
- Device: 💻📱 Laptop + Phone
- Recommended model: Sonnet
- Size: M
- Depends on: T-002
- Requirements: R-005, R-006, R-007, R-015, R-016, R-026, R-057
- Files: `src/components/`, `src/data/skills`, `src/i18n/`
- Description and purpose: The part for recruiters. Works with or without the photo and CV.
- Acceptance criteria:
  - [x] Approved About text and title in both languages; photo space beside the text, above it on phones
  - [x] The round photo in the menu opens About; without a photo it shows RD
  - [x] Skills marked "learning" or "used in projects", as the owner answered
  - [x] Certificates show "Being updated" / "În curs de actualizare"
  - [x] Each CV shows "coming soon" until its file exists; LinkedIn is linked
  - [x] A check refuses photos with hidden data such as location
- Ask the owner before starting: Which technologies have you used in projects and which are you learning?
- Internal steps:
  1. About section and the round menu photo
  2. Skills and certificates
  3. CV and LinkedIn, plus the photo check
- Test method: Website; all sizes, with and without photo and CV
- What the owner checks: The text and the skills list

## FIX-003: Language button, header and glitch [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M2
- Device: 💻📱 Laptop + Phone
- Recommended model: Sonnet
- Size: S
- Depends on: T-005
- Requirements: R-005
- Files: `src/components/Header.astro`, `src/styles/base.css`, `tests/frame.spec.ts`
- Description and purpose: The owner did not like the plain "Română" / "English" link, wants only RD in the header, because the name is on the page, and a more visible glitch in the classic colours.
- Acceptance criteria:
  - [x] One rounded button shows "RO | EN" and changes the language when pressed
  - [x] The language of the page is lighter, the other one darker, and both stay readable
  - [x] The header shows only RD
  - [x] The glitch is grey with red and blue edges and lasts longer, but still stops within 5 seconds and never plays with reduced motion
- Ask the owner before starting: none
- Internal steps:
  1. The button, the header and the glitch, with their tests
  2. All tests again in every browser
- Test method: Website
- What the owner checks: How the button and the glitch look

## T-006: Projects: featured card, carousel, filters and project pages [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M2
- Device: 💻📱 Laptop + Phone
- Recommended model: Opus
- Size: L
- Depends on: T-002, T-003
- Requirements: R-011, R-012, R-013, R-014, R-024, R-026
- Files: `src/components/`, `src/pages/projects/`, `src/pages/ro/projects/`
- Description and purpose: The main content of the portfolio.
- Acceptance criteria:
  - [x] One project shows a large fixed card; two or more (test cards) show the carousel
  - [x] The carousel can be paused by a visible button, and stops on hover, focus and reduced motion
  - [x] Filters work with keyboard and screen reader; empty categories show "coming soon"; without JavaScript all projects are listed
  - [x] Each project page has screenshots, description, problem, features, technologies and demo link in both languages
  - [x] Client versions appear only when listed in the card; otherwise the placeholder is shown for Sellable projects
- Ask the owner before starting: none
- Internal steps:
  1. Project list with filters
  2. Project pages with screenshots
  3. Featured card and carousel
  4. Client versions and store links
- Test method: Website; one, two and five test cards; all sizes, keyboard, reduced motion, no JavaScript
- What the owner checks: The Bifalist page and texts

## T-007: Contact form and reviews [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M2
- Device: 💻📱 Laptop + Phone
- Recommended model: Opus
- Size: M
- Depends on: T-002
- Requirements: R-004, R-017, R-018, R-019, R-021, R-054, R-063, R-065
- Files: `src/components/`, `src/pages/review`, `src/data/reviews`, `docs/REVIEWS.md`
- Description and purpose: Keeps the existing contact address working and adds reviews that can't be faked easily.
- Acceptance criteria:
  - [x] `/#contact` opens the form in both languages on phone and desktop
  - [x] Contact form: name, email, topic, message, with clear messages for missing fields, success and failure; the text isn't lost on failure
  - [x] Reviews section says there are none yet, explains how they are checked and has the button
  - [x] Review form needs all fields and consent; a personal link fills in the code and then clears it from the address
  - [x] The page never says if a code is valid
  - [x] `docs/REVIEWS.md` explains the steps, without real codes
  - [x] No test sends a real message
  - [x] Owner stop: work pauses, the owner gets the Web3Forms link and steps (keep messages 30 days, data agreement), and work continues only after the owner says it is done
- Ask the owner before starting: none (the owner stop comes during step 3)
- Internal steps:
  1. Contact form and `#contact`
  2. Reviews section and review form
  3. Personal link and consent text; **stop for the owner's Web3Forms settings**, then finish
- Test method: Website; sending simulated: success, error, no connection; keyboard; `#contact` on all sizes
- What the owner checks: Both forms; you change the Web3Forms settings and create the private Google Sheet

## T-008: Devlog, links page, footer and tip button [💻📱 Laptop + Phone]
- Status: Done
- Milestone: M2
- Device: 💻📱 Laptop + Phone
- Recommended model: Sonnet
- Size: M
- Depends on: T-002
- Requirements: R-020, R-022, R-023, R-026
- Files: `src/content/devlog/`, `src/pages/devlog/`, `src/pages/links`, footer
- Description and purpose: Replaces Linktree and gives a place for short news.
- Acceptance criteria:
  - [x] Posts are listed newest first, with a page in each language; a post missing one language fails the build; drafts stay hidden
  - [x] The links page has every link from `IDEA.md`, and nothing about partners or discounts
  - [x] Gaming links appear only on the links page and in the footer (checked by a test)
  - [x] The tip button says "coming soon" and does nothing
- Ask the owner before starting: What should the first devlog post say? A few notes are enough; I write the draft.
- Internal steps:
  1. Devlog list and post pages
  2. First post from the owner's notes
  3. Links page, footer and tip button
- Test method: Website; all sizes, both languages, link list
- What the owner checks: The first post; that every link opens the right profile

## T-009: Privacy, statistics, security policy and search engines [💻📱 Laptop + Phone]
- Status: To do
- Milestone: M3
- Device: 💻📱 Laptop + Phone
- Recommended model: Opus
- Size: M
- Depends on: T-004, T-005, T-006, T-007, T-008
- Requirements: R-044, R-053, R-060, R-061, R-062, R-063, R-064
- Files: `src/pages/privacy`, `src/layouts/`, `astro.config.mjs`, `docs/legal/`
- Description and purpose: Makes the site honest about data, safer, and easy to find and share.
- Acceptance criteria:
  - [ ] The notice and both privacy pages match what the site really does
  - [ ] The statistics script loads only on the published address
  - [ ] The security policy blocks outside code, and nothing on the site breaks
  - [ ] Every page has title, description, main address, language links and sharing image; the sitemap is correct
  - [ ] The points in `LEGAL_PLAN.md` are solved or listed for the owner
- Ask the owner before starting: Do you have a Cloudflare account (free, no card)?
- Internal steps:
  1. Privacy pages and notice
  2. **Stop for the owner's Cloudflare entry** (link and steps given), then statistics and security policy
  3. Search and sharing information
- Test method: Website; network requests, blocked scripts, page information
- What the owner checks: The privacy pages; you create the Cloudflare site entry

## T-010: Glitchy 404 page with a tiny game [💻📱 Laptop + Phone]
- Status: To do
- Milestone: M3
- Device: 💻📱 Laptop + Phone
- Recommended model: Sonnet
- Size: S
- Depends on: T-002
- Requirements: R-025, R-031, R-042
- Files: `src/pages/404.astro`, `src/components/`
- Description and purpose: The Easter egg.
- Acceptance criteria:
  - [ ] A wrong address under `/ro/` shows Romanian, others English, with a link home
  - [ ] The title is a joke about a bug, followed by a simple explanation
  - [ ] "Catch the bug" works by touch and keyboard, can be left at any time and loads only on this page
  - [ ] The bug appears after about 3 seconds and waits; the round of 20 to 30 seconds starts at the first touch or key
  - [ ] A soft beep for each caught bug, a "level up" sound with the score, and a button that turns the sound off
  - [ ] The best score is kept only in the browser; blocked storage breaks nothing
  - [ ] With reduced motion there is no glitch and the game stays playable or offers a calm version
- Ask the owner before starting: none (answered on 2026-12-31)
- Internal steps:
  1. Page in both languages with glitch
  2. The game
- Test method: Website; phone and desktop, touch, keyboard, reduced motion
- What the owner checks: The game on your phone

## T-013: About me as a professional CV [💻 Laptop only]
- Status: To do
- Milestone: M3
- Device: 💻 Laptop only
- Recommended model: Opus
- Size: M
- Depends on: T-005
- Requirements: R-006, R-007, R-057
- Files: `src/components/About.astro`, `src/components/Skills.astro`, `src/data/`, `src/i18n/`, `src/assets/photo.jpg`
- Description and purpose: The owner wants the existing About section to fill the page and show more, laid out like a professional CV, instead of a small block or a separate page. Needs the laptop for the photo, which is only there.
- Acceptance criteria:
  - [ ] "About me" in the menu opens a section that fills the page, laid out like a professional CV, in both languages
  - [ ] It shows only details given by the owner; no address, phone number or current company name
  - [ ] The approved photo is on the site, in the section and in the menu, without hidden data
  - [ ] The "CV: coming soon" texts are gone; LinkedIn stays
  - [ ] It reads well from 320 px and with enlarged text
- Ask the owner before starting: Experience with years, education with years, spoken languages and levels, skills, certificates. Should Skills and Certificates move into this section?
- Internal steps:
  1. The photo, and the details in both languages
  2. The CV layout, with its tests
- Test method: Website; all sizes, both languages
- What the owner checks: Every detail and the look

## T-011: Final content, speed and full browser test [💻 Laptop only]
- Status: To do
- Milestone: M3
- Device: 💻 Laptop only
- Recommended model: Opus
- Size: M
- Depends on: T-009, T-010, T-013
- Requirements: R-006, R-007, R-027, R-040, R-041, R-042, R-043, R-045, R-056, R-057
- Files: fixes where needed, `docs/TEST_REPORT.md`
- Description and purpose: Checks the final content and tests the whole site.
- Acceptance criteria:
  - [ ] The final texts and photo have no hidden data, address, phone or current company name
  - [ ] Chromium, Firefox and WebKit pass at 320, 375, 768 and 1280 px in both languages
  - [ ] Lighthouse on a phone gives at least 90 for performance, and the first load is at most 1 MB
  - [ ] Full keyboard check and a screen reader check of the main pages
  - [ ] No private notes, local paths or codes in the repository; `/card/` and `/dashboard/` are unused
- Ask the owner before starting: none
- Internal steps:
  1. Check of the final content
  2. Full browser and accessibility test, with fixes
  3. Speed, and check of the public repository
- Test method: Website; everything, headed on the laptop, with screenshots
- What the owner checks: OTP-2, the whole site

## T-012: Release [💻 Laptop only]
- Status: To do
- Milestone: M3
- Device: 💻 Laptop only
- Recommended model: Opus
- Size: M
- Depends on: T-011, OTP-2
- Requirements: R-001, R-004, R-052, R-055, R-070, R-071, R-072
- Files: `.github/workflows/deploy.yml`, `README.md`, `docs/PROJECT_CARD.md`
- Description and purpose: Replaces the live page, only after the owner says yes. Needs the laptop for the Pages setting and the live test.
- Acceptance criteria:
  - [ ] `#contact` works on the live page before the change
  - [ ] The owner approved the release in chat, right before it
  - [ ] The new site is online; `#contact`, the Bifalist demo button and the QR address open the form
  - [ ] One real contact message and one real review message reach the owner
  - [ ] The site builds on merge, on demand and daily; a failed build leaves the site online
  - [ ] The owner tested the published site on a phone, and problems became fix tasks
  - [ ] Going back to the `live` branch was explained and its setting checked
- Ask the owner before starting: Do you approve the release now? Can you scan the QR code from the video after it?
- Internal steps:
  1. Publishing workflow, and test of the live page before the change
  2. After the owner's yes: switch the Pages setting and publish
  3. Tests on the real address, README and project card
- Test method: Website; the real address, on laptop and phone
- What the owner checks: Scan the QR code; confirm both emails arrived

## Task table

| ID | Title | Device | Model | Depends on | Size | Steps |
|---|---|---|---|---|---|---|
| T-001 | Site skeleton, languages and automatic checks | 💻📱 Laptop + Phone | Opus | project setup | M | 4 |
| T-002 | Visual style: amber glass, glitch and scroll animation | 💻📱 Laptop + Phone | Opus | T-001 | M | 3 |
| T-003 | Project cards read automatically from public demo repositories | 💻📱 Laptop + Phone | Opus | T-001 | M | 3 |
| T-004 | Landing top, Services and How it works | 💻📱 Laptop + Phone | Sonnet | T-002 | M | 3 |
| T-005 | About me, skills, certificates and CV | 💻📱 Laptop + Phone | Sonnet | T-002 | M | 3 |
| T-006 | Projects: featured card, carousel, filters and project pages | 💻📱 Laptop + Phone | Opus | T-002, T-003 | L | 4 |
| T-007 | Contact form and reviews | 💻📱 Laptop + Phone | Opus | T-002 | M | 3 |
| T-008 | Devlog, links page, footer and tip button | 💻📱 Laptop + Phone | Sonnet | T-002 | M | 3 |
| T-009 | Privacy, statistics, security policy and search engines | 💻📱 Laptop + Phone | Opus | T-004, T-005, T-006, T-007, T-008 | M | 3 |
| T-010 | Glitchy 404 page with a tiny game | 💻📱 Laptop + Phone | Sonnet | T-002 | S | 2 |
| T-013 | About me as a professional CV | 💻 Laptop only | Opus | T-005 | M | 2 |
| T-011 | Final content, speed and full browser test | 💻 Laptop only | Opus | T-009, T-010, T-013 | M | 3 |
| T-012 | Release | 💻 Laptop only | Opus | T-011, OTP-2 | M | 3 |

## Owner test points

| Point | After | Where | What | Why then |
|---|---|---|---|---|
| OTP-1 | T-008 | Local address on the laptop; the phone is tested on the published site (T-012) | Look, texts, menu, projects, forms, links | All sections exist, and changes are still cheap |
| OTP-2 | T-011 | Local address on the laptop; the phone is tested on the published site (T-012) | The whole site, as a client and as a recruiter | Last check before the live page is replaced |

## Not tasks of this project
- Corrections to the current live page and the GitHub profile: small changes, each approved separately.
- The Bifalist card copy and the new contact text in its demo: done in the Bifalist project.
