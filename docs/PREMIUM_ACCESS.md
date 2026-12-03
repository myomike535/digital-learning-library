# Premium books: what the site does, and what it can't do

## What the site does

- A book with `"accessType": "premium"` shows a **Premium** badge and an **inquiry** action
  ("Ask about this book" / "Message on Facebook" / "Message on Telegram") instead of download buttons.
- Inquiry buttons come from `contact` in [`src/config/site.ts`](../src/config/site.ts). Only channels you fill in appear.
  When none are set, the page says *"Contact details for premium books will be added soon."*
- `npm run validate` (and therefore `npm run build`) **fails** if a premium book has a `downloadUrl` or `practicalZipUrl`.
- A premium book *may* have a `previewUrl` (for example a sample chapter) and a `videoUrl`.

## What the site can't do: labels are not access control

This is a static website. Everything in `books.json` is downloaded by every visitor's browser,
including any field the page doesn't display. Anyone can open the browser's developer tools and read it.

So a "Premium" label, a hidden button, or a JavaScript check **does not protect a file**.
If a premium PDF's link were in `books.json`, it would be public. That's why the validator refuses it.

**Never put these in this project:**

- links to paid files
- passwords
- "secret" URLs
- API keys

## How to actually deliver premium files (later, outside this site)

Choose one when you're ready to sell. None of these are built yet, and no payment system exists.

1. **Manual delivery (simplest).** The buyer contacts you through the inquiry button. You share the Drive file with
   **their Google account only**: Share → add their e-mail → Viewer, with "Anyone with the link" turned **off**.
   You can remove access at any time.
2. **A store platform** such as Gumroad, Payhip or Lemon Squeezy. It handles payment and delivers the file.
   The book page then links to the store page, not to the file.
3. **Your own backend.** A serverless function checks the purchase and returns a short-lived signed link.
   This needs a server, a database and payment integration, so it's a separate project.
