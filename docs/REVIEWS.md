# How to get and publish a review

Only for people you really worked with. **Never write a real code in this repository, in a pull request or in a chat.** The codes live only in your private Google Sheet.

## Once: fill the sheet with codes
1. `node scripts/review-codes.mjs` makes 50 random codes with their links, in the git-ignored file `private/review-codes.tsv`. It never shows them.
2. Copy the file without opening it. In PowerShell, in the project folder:

   ```powershell
   Get-Content -Raw private\review-codes.tsv | Set-Clipboard
   ```

3. In your private Google Sheet "Review codes", click cell A1 and press Ctrl+V. Don't share the sheet with anyone.
4. Delete `private/review-codes.tsv`. The sheet is now the only list.

When the codes run out, do the same again, but paste under the last row and delete the repeated first line.

## For every person
1. In the first free row, write the person, the project and today's date.
2. Send them the link from the same row: `Link RO` or `Link EN`. The code is already in it.

## When the email "Review from raul1805.github.io" arrives
1. Look for the code in the sheet. If it is missing or already used, ignore the review. Don't tell the sender why.
2. Check that the name and the project match the row.
3. Write today's date in `Used`.
4. Read the text and decide: publish it as it is, or don't publish it. Never change the words. Good and bad reviews are treated the same.
5. To publish it, ask Claude to add it, giving only the name, the project and the text, **without the code**. It goes in `src/data/reviews.ts` through a normal pull request.
6. Keep the email: it holds the person's consent.

## When someone asks for a review to be removed
Remove it from `src/data/reviews.ts` and publish the site. Older versions stay in the public history of the repository. If the person wants it removed from there too, ask Claude for that separately, because it rewrites the history.
