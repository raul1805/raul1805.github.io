# SECURITY

The site has no accounts, no server and no database. The main risks are the public repository, the cards, the forms and the shared address with the demos.

## Who can read and change what
| Data | Read | Change |
|---|---|---|
| Site, texts, approved reviews, this plan | Everyone | Owner, through an approved pull request |
| Project cards | Everyone (public demo repositories) | Owner, through `/finish-project` |
| Contact and review messages | Owner, by email; Web3Forms as the service | Nobody |
| Review codes | Owner, in a private sheet | Owner |
| Private repositories | Not reachable from the site or its build | none |

## Encryption and keys
- All traffic uses HTTPS, enforced by GitHub Pages.
- No secret keys are used. The Web3Forms access key and the Cloudflare site token are public by design.
- Private notes stay in git-ignored folders.

## What is never stored here
Messages, review codes, addresses, phone numbers, private links, keys, local paths, private notes.

## Abuse and answers
| Abuse | Answer | Requirement |
|---|---|---|
| Harmful text or links in a card | Plain text only, allowed addresses, image checks, build stops | R-051 |
| Script injection, which could also reach the demos on the same address | Content security policy, no HTML from outside | R-053 |
| A changed outside action or package | Exact versions, lock file, fewest permissions | R-055 |
| Fake review | One-time code, checked by the owner; nothing is automatic | R-019 |
| Guessing review codes | 12 random characters; the site never says if a code is valid | R-019 |
| A stolen review code | Works once; the owner knows who got it and reads the text | R-019 |
| Form spam | Trap field, length limits, Web3Forms filter, email as backup | R-054 |
| Personal data left in photos or the CV | Checked and cleaned before the first commit | R-057 |
| A broken build | The old site stays online | R-052 |
| Private information in public docs | Check before every push | R-056 |

## Known limits
- GitHub Pages doesn't let us set security headers. The policy is written in the page, which can't stop other sites from showing this one in a frame. Nothing sensitive can be clicked on the site.
- The trap field stops simple bots only. If spam grows, hCaptcha is available for free, but it loads outside code, so it needs `/change`.
- Whatever is pushed here stays in the public history.
