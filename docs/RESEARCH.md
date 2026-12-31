# RESEARCH

Checked on 2026-12-31. Versions are checked again in T-001.

## Stack
| Part | Choice | Why | Alternatives |
|---|---|---|---|
| Site generator | Astro 7.5.6 ([npm](https://www.npmjs.com/package/astro)), Node 22.23.4 or newer | Ready HTML pages with little JavaScript, built-in [languages](https://docs.astro.build/en/guides/internationalization/) and image processing | Plain HTML (two languages by hand), Next.js (more JavaScript than needed) |
| Types | TypeScript 6, not 7 | [`@astrojs/check`](https://www.npmjs.com/package/@astrojs/check) 0.9.12 accepts only `^5 \|\| ^6` | none |
| Tests | [Playwright](https://www.npmjs.com/package/@playwright/test) 1.66.1, [axe](https://www.npmjs.com/package/@axe-core/playwright) 4.14.1, Node's own test runner | Real browser and accessibility tests; no extra unit-test library | Vitest |
| Animation | CSS and `IntersectionObserver` | No library needed | GSAP, Motion |
| Hosting | GitHub Pages with GitHub Actions | Existing address, free | Cloudflare Pages (address would change) |

## Reading the cards of private projects
GitHub's narrowest read permission covers the contents of a whole repository, not one file, so any key that reads `docs/PROJECT_CARD.md` also reads the code. This holds for [GitHub Apps and tokens](https://docs.github.com/en/organizations/managing-programmatic-access-to-your-organization/github-credential-types) and for [deploy keys](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys), which also never expire.

**Decision (owner, 2026-12-31):** no access. `/finish-project` copies the approved card and screenshots to the public `<name>-demo` repository, and the site reads only public repositories.

## Platform rules
- GitHub Pages: sites up to 1 GB, 100 GB of traffic a month (soft limit) ([limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)).
- GitHub Pages may not run an online business, a shop or a site mainly meant for commercial transactions. Donation buttons are allowed ([terms](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features)). A portfolio without orders or payments fits.
- Scheduled workflows in a public repository stop after 60 days without repository activity ([docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)). The daily build is a backup, not the only trigger.
- GitHub's API allows 60 requests an hour without sign-in ([docs](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)). The build uses the workflow's own short-lived token.

## Privacy and law
- **Cloudflare Web Analytics** doesn't use cookies or `localStorage` and doesn't fingerprint visitors ([FAQ](https://developers.cloudflare.com/web-analytics/faq/)). It is still statistics, so the site says "No cookies. Only anonymous statistics."
- **Web3Forms** may store the sender's IP address and browser. Messages are kept **three years by default**; the owner can shorten this to seven days per form ([privacy policy](https://web3forms.com/privacy)). The 30-day history in the free plan only limits what the dashboard shows. The company is based in India ([FAQ](https://docs.web3forms.com/getting-started/faq)).
- **GDPR:** people must be told who handles their data, why, for how long, who receives it and what rights they have ([art. 13](https://gdpr-info.eu/art-13-gdpr/)). A short privacy page is needed.
- **Reviews:** EU consumer rules treat fake or unverified reviews as misleading ([overview of OUG 58/2022](https://www.dlapiper.com/insights/publications/2022/05/change-of-an-era-geo-58-2022)). The site explains how reviews are checked. The exact Romanian wording wasn't found in an official text; see `legal/LEGAL_PLAN.md`.
- **Public history:** anything pushed to this repository stays in its Git history, also after it is removed from the site. This matters for reviews, the photo and the CV.

## Costs
| Service | Free limit | Card needed | Above the limit | 100 visitors/month | 1,000 | 10,000 |
|---|---|---|---|---|---|---|
| GitHub Pages | 100 GB/month | No | GitHub may ask to reduce use | 0 | 0 (about 2 GB) | 0 (about 20 GB) |
| GitHub Actions | [Free for public repositories](https://docs.github.com/en/billing/concepts/product-billing/github-actions) (standard machines) | No | none | 0 | 0 | 0 |
| Web3Forms | [250 messages/month](https://web3forms.com/pricing) | No | New messages stop until the next month; Pro is €14/month | 0 | 0 | 0 up to 2.5% of visitors writing |
| Cloudflare Web Analytics | [10 sites](https://developers.cloudflare.com/web-analytics/limits/) | No | none for one site | 0 | 0 | 0 |

Traffic assumes about 2 MB per visitor. Nothing is upgraded without the owner's approval.

## Risks
| Risk | Answer |
|---|---|
| Merging to `main` changes the live page too early | The current page is served from a separate `live` branch until release |
| `#contact` is lost when the language changes | The redirect keeps the hash; tested before and after release |
| A wrong or harmful card breaks the site | Strict check; a failed build keeps the old site online |
| A demo update deletes the card | The demo update steps must keep `PROJECT_CARD.md` and `card/` |
| Glass effects are slow on weak phones | Few glass layers, solid fallback, speed target |
| Demos share the address `raul1805.github.io`, so also its browser storage | The site uses its own storage name and keeps nothing sensitive |
| Form spam uses up the 250 messages | Hidden trap field and length limits; the email address is always shown |

## What can delay the launch
1. The owner's photo and CV. The site can launch without them, showing "coming soon".
2. The owner's Cloudflare site entry and Web3Forms retention setting.
3. Notes from the owner test points.
4. The Bifalist card in `bifalist-demo`. Without it there is no project to show.

No store review or closed test applies.
