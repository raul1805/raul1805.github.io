---
description: Review parked ideas, clean up, protect, build, publish and close the project
---

# /finish-project

Only after the final test (see `/task-report`) has passed. Ask for my approval before **each** step below, and stop after each one. Skip the parts this project type doesn't need.

## 1. Parked ideas
Go through `docs/IDEAS.md` one idea at a time. For each, say what it affects now, its size and whether it costs more if it waits. I choose: **in 1.0**, **later update** or **dropped**. Most wait for an update. Ideas for 1.0 become tasks, go through the normal loop and get a short new test before we continue.

## 2. Clean-up
- Interview me about which files stay (docs, test data, scripts, drafts).
- List every file you propose to delete, with one line each on why.
- Ask whether the project's screenshots folder (`<Name> Screenshots`, laptop only, never pushed) stays.
- Delete only what I approve.

## 3. Protection (store and sellable)
Apply `docs/PROTECTION.md`:
- Proprietary license file and copyright notices.
- Minified/obfuscated builds; IL2CPP for Unity.
- License check with the ownership message: "This software belongs to Raul. It can't be used or claimed without a license. Contact <email> / <portfolio link> for your own version." (contacts from IDEA.md).
- Per-client isolation for hosted apps.
- Make sure everything still works fully for me (my own license / instance).

## 4. Legal pages (only if `LEGAL_PLAN.md` asks for them)
- Check every page against the finished features, including crash reports and the bug button.
- After my approval, publish them. Store apps and games: a small public repo `<name>-legal` with GitHub Pages, containing only these pages.
- Open the public link and confirm it works. Remind me that a professional should check them before a paid launch, a client delivery, or an app that minors can use.

## 5. Final builds
Version, changelog and release tag. Full clean build for every platform and every test. Report the results. Anything that needs fixing goes back to me first.

## 6. Publish (by the project type in IDEA.md)
- **Every type except a public site:** first publish the limited demo from its separate public repo `<name>-demo`, following "Demos" in `CLAUDE.md`. Check that it has sample data only and that the full version, private code and keys are not in it. Client projects: only with the client's permission.
- **Personal**: the full project stays in the private repo; a profile mention if I want one.
- **Portfolio/public site**: the site goes online.
- **Store**: private repo, plus a profile mention with the store link. Prepare the store page texts, content rating, ads declaration, data-safety answers and any required closed test. Submissions are mine.
- **Sellable**: listing in my profile README, with the demo link.
- **Client**: handover document with what is delivered, and the accounts and keys transferred.

## 7. Access
- **Live project**: keep only the access it needs to run and be updated; remove the rest.
- **Finished or delivered project**: remove everything.
- Update `docs/ACCESS.md` and list every key, token or account access I must revoke myself, with where to do it.

## 8. Final report
What was built, what was published (links), protection applied, access kept or removed, ideas left for updates, and what's left for me. Update `docs/PROJECT_CARD.md` and ask me to approve it for the portfolio. Mark the project **Live** or **Finished** in PROGRESS.md. These documentation changes go on a branch and reach `main` through `/approve`.

## After launch
- Store and sellable products have automatic crash reports (Firebase Crashlytics for mobile apps, or an equivalent) and a "Report a bug" button that emails me the description, app version and device model. I ask for details or a recording by email; the app stores no user files.
- A confirmed bug becomes a FIX task. A new feature starts with `/change`.
- Before each update, check whether the legal pages and store forms still match, whether store rules or prices changed, whether use is close to a free limit, and which parked ideas are worth doing.
