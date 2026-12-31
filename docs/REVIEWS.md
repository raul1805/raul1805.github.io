# How to get and publish a review

Only for people you really worked with. **Never write a real code in this repository, in a pull request or in a chat.** The codes live only in your private Google Sheet.

## Once: create the sheet
1. Open https://sheets.new and name it "Review codes". Don't share it with anyone.
2. In the first row write: `Code`, `Person`, `Project`, `Created`, `Used`.

## For every person
1. Make a random code. On the laptop, open PowerShell and run:

   ```powershell
   $a='ABCDEFGHJKMNPQRSTUVWXYZ23456789'; $b=[byte[]]::new(12); [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); (-join ($b | % { $a[$_ % 31] })) -replace '(.{4})(.{4})(.{4})','$1-$2-$3'
   ```

2. Add a row to the sheet: the code, the person, the project and today's date. Leave `Used` empty.
3. Send the person their link, with the code at the end:
   - English: `https://raul1805.github.io/review/#code=XXXX-XXXX-XXXX`
   - Romanian: `https://raul1805.github.io/ro/review/#code=XXXX-XXXX-XXXX`

## When the email "Review from raul1805.github.io" arrives
1. Look for the code in the sheet. If it is missing or already used, ignore the review. Don't tell the sender why.
2. Check that the name and the project match the row.
3. Write today's date in `Used`.
4. Read the text and decide: publish it as it is, or don't publish it. Never change the words. Good and bad reviews are treated the same.
5. To publish it, ask Claude to add it, giving only the name, the project and the text, **without the code**. It goes in `src/data/reviews.ts` through a normal pull request.
6. Keep the email: it holds the person's consent.

## When someone asks for a review to be removed
Remove it from `src/data/reviews.ts` and publish the site. Older versions stay in the public history of the repository. If the person wants it removed from there too, ask Claude for that separately, because it rewrites the history.
