# REQUIREMENTS

Each requirement can be tested. "Both languages" means English and Romanian.

## Structure and languages
- **R-001** The site is made of ready-built pages, served by GitHub Pages at `https://raul1805.github.io` from the public repository `raul1805/raul1805.github.io`. Every service used stays on a free plan.
- **R-002** English pages are at `/`, Romanian pages at `/ro/`. Every page exists in both languages, and the switch opens the same page and the same section in the other one.
- **R-003** At `/`, a visitor with a Romanian browser and no saved choice goes to `/ro/`; a saved choice wins. The part after `#` or `?` is kept. Without JavaScript, `/` shows the English page.
- **R-004** `https://raul1805.github.io/#contact` opens the page at the contact form, in both languages, on phone and desktop.
- **R-005** The header links to the main sections and has the language switch. A small round photo stands next to "About me" / "Despre mine" and opens the About section. On phones the menu opens and closes with touch and keyboard.

## Content
- **R-006** The About section on the landing page is laid out like a professional CV and fills the page when it is opened from the menu: photo, approved title and text, experience, education, skills, certificates and languages, in both languages. On phones the photo is above the text. Without a photo it shows the RD monogram. The current job appears only as "R&D technician" / „tehnician R&D”, without the company name.
- **R-007** There is no CV file to download for now; the About section replaces it. LinkedIn is linked.
- **R-008** Services are listed without prices, with "I don't take paid orders yet" / "Încă nu preiau comenzi plătite" next to them. PC work says Târgoviște and nearby, or remote. Custom 3D printing is marked "coming soon".
- **R-009** "How it works" shows contact, quote, build, delivery and support. Each step lights up on scroll. The notice from R-008 is visible in the same area.
- **R-010** Projects appear automatically from the approved cards in the owner's public `*-demo` repositories, with no change to the site's code.
- **R-011** With one project, a large fixed card is shown. From two on, an automatic carousel with a visible pause button is shown; it also stops on hover, on keyboard focus and with reduced motion.
- **R-012** The project list has the filters all, games, apps and websites. A category without projects shows "coming soon".
- **R-013** Each project has a page in both languages with screenshots, description, problem it solves, features, technologies and a link to the demo.
- **R-014** A project of type Sellable shows client versions only if its approved card lists them; otherwise it shows "Your logo goes here" / „Logo-ul tău aici”.
- **R-015** Every skill is marked "learning" or "used in projects". Nothing is described as mastered.
- **R-016** The certificates section says "Being updated" / "În curs de actualizare".
- **R-017** The reviews section says there are no reviews yet, until the first is approved, and has a "Leave a review" / "Lasă o recenzie" button.
- **R-018** The review form asks for the code, name, project, review and consent to publish, all required, and emails them to the owner. A personal link fills in the code; the code is then removed from the address bar.
- **R-019** Codes are random, used once and checked by the owner in a private list outside this repository. The site doesn't say if a code is valid and publishes nothing by itself. The steps are written down for the owner without real codes.
- **R-020** The devlog lists short posts, newest first, each with its own page in both languages. Drafts aren't published.
- **R-021** The contact form asks for name, email, topic and message, and is for contact only. It shows clear messages for missing fields, success and failure, and the email address as an alternative.
- **R-022** The tip button shows "coming soon", links nowhere and is announced correctly by screen readers.
- **R-023** The links page has all links from `IDEA.md`. Gaming channels appear only there and in the footer. There are no partner or discount codes.
- **R-024** Google Play and Steam links appear only when the card has them. App Store shows "coming soon".
- **R-025** Unknown addresses show a glitchy 404 page, in the language of the address, with a link home and a tiny game playable by touch and keyboard. The game is "catch the bug": after about 3 seconds a bug appears and waits, and a round of 20 to 30 seconds starts at the first touch or key. A soft beep plays for each caught bug and a "level up" sound with the score, with a button that turns the sound off. The best score is kept only in the visitor's browser.
- **R-026** Missing content shows "coming soon". Projects, reviews, numbers and certificates are never invented.
- **R-027** The addresses `/card/` and `/dashboard/` stay unused, for later.

## Look
- **R-030** There is one dark theme with amber accents. Glass surfaces have a solid fallback where the effect isn't supported.
- **R-031** The glitch effect is used only on the logo, the site name and a few small spots, never on text people need to read.
- **R-032** Sections animate on scroll. All content is visible without JavaScript.
- **R-033** The "RD" monogram is the logo and the browser icon.

## Quality
- **R-040** No horizontal scrolling from 320 px to large desktops.
- **R-041** Everything works with only a keyboard, with visible focus, and with a screen reader. Automatic WCAG 2.2 AA checks find no errors.
- **R-042** With reduced motion there is no movement, glitch or automatic carousel.
- **R-043** The landing page scores at least 90 for performance on a phone in Lighthouse and loads at most 1 MB at first.
- **R-044** Every page has a title, description, main address, link to the other language and a sharing image. There is a sitemap.
- **R-045** The site works in current Chrome, Edge, Firefox and Safari.

## Security
- **R-050** The site and its build have no access to private repositories and use no stored keys.
- **R-051** Cards are treated as untrusted: only known fields, plain text, allowed link addresses, and PNG, JPEG or WebP images under 2 MB. Anything else stops the build with a clear message.
- **R-052** If the build or a check fails, the published site stays as it was.
- **R-053** A content security policy allows only the site's own files, Web3Forms and Cloudflare Web Analytics.
- **R-054** Forms have a hidden trap field and length limits.
- **R-055** Workflows have the fewest permissions needed, and outside actions are fixed to an exact version by commit.
- **R-056** The public repository has no private notes, local paths, review codes, messages or keys.
- **R-057** Photos have no hidden data (such as location) before they are committed. The About section has no address, phone number or current company name.

## Privacy and legal
- **R-060** A small notice says "No cookies. Only anonymous statistics." / "Fără cookies. Doar statistici anonime." and links to the privacy page.
- **R-061** A privacy page in both languages covers both forms, statistics, hosting, saved language, how long data is kept and people's rights.
- **R-062** Statistics use Cloudflare Web Analytics only, and only on the published address.
- **R-063** Each form has a one-line explanation of where the data goes, with a link to the privacy page.
- **R-064** Fonts, icons and scripts are served by the site itself, except the Cloudflare script.
- **R-065** The reviews section explains how reviews are checked. The consent text says that the review is public, also in the public repository's history, and how to have it removed.

## Release
- **R-070** The live page is served from the separate `live` branch until the owner approves the release. Going back to it takes one setting.
- **R-071** After release the site is built on every merge to `main`, on demand and once a day.
- **R-072** `#contact` is tested on the real address before and after release, with a real message received by the owner.
