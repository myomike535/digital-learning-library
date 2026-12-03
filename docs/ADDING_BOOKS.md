# Adding and updating books

Everything about a book lives in **one file: [`src/data/books.json`](../src/data/books.json)**.
You never need to touch React code to add, edit, release or remove a book.

---

## Quick start: add a new book in 5 steps

1. Open `src/data/books.json`.
2. Copy one of the [templates below](#templates) and paste it **at the end of the list**. Put a comma after the `}` of the previous book.
3. Fill in what you know. **Anything you don't know stays `null`.** Never make up URLs, page counts or dates.
4. (Optional) Put the cover image in `public/covers/<slug>.webp` and set `"coverImage": "/covers/<slug>.webp"`.
5. Run the checker:

   ```bash
   npm run validate            # errors + a one-line summary
   npm run validate -- --verbose   # also lists every field still to fill in
   ```

   `✔ Catalog OK` means you're done. `npm run build` runs the same check and **refuses to build** while there are errors.

---

## Templates

### Free, published book

```json
{
  "id": "git-handbook",
  "slug": "git-handbook",
  "title": "Git Handbook",
  "subtitle": null,
  "description": {
    "en": null,
    "my": null
  },
  "category": "devops",
  "tags": ["git", "version-control"],
  "difficulty": null,
  "author": null,
  "volume": null,
  "edition": null,
  "pageCount": null,
  "lessonCount": null,
  "coverImage": null,
  "previewUrl": null,
  "downloadUrl": null,
  "practicalZipUrl": null,
  "videoUrl": null,
  "accessType": "free",
  "status": "published",
  "publishedAt": null,
  "featured": false,
  "learningObjectives": []
}
```

### Premium book

Same as above, but:

```json
  "accessType": "premium",
  "downloadUrl": null,
  "practicalZipUrl": null,
```

A premium book **must not** have a `downloadUrl` or `practicalZipUrl`. Everything in `books.json` is sent to every visitor's browser, so a link there is public even if the page hides it. The site shows an **Inquiry** button for premium books. A "Premium" label in the browser is not access control; real protection needs a server or restricted Drive sharing. See [PLAN.md §8](../PLAN.md).

### Coming-soon book

```json
  "status": "coming-soon",
  "downloadUrl": null,
  "practicalZipUrl": null,
  "publishedAt": null,
```

---

## Field reference

| Field | Required? | Format | Notes |
|---|---|---|---|
| `id` | ✅ | kebab-case, e.g. `"sql-complete-handbook"` | **Never change it after publishing.** Visitors' favorites are saved by id. |
| `slug` | ✅ | kebab-case | The page address: `/books/<slug>`. Changing it breaks links people have shared. |
| `title` | ✅ | text | Without volume/edition, e.g. `"OOP Concept Mastery"`. |
| `subtitle` | – | text or `null` | |
| `description.en` / `description.my` | – | text or `null` | English and Burmese (Unicode). Keep English technical terms in English. |
| `category` | ✅ | an `id` from [`categories.json`](../src/data/categories.json) | See [Categories](#categories). |
| `tags` | ✅ | list of kebab-case words, `[]` if none | Used by search. |
| `difficulty` | – | `"beginner"` \| `"intermediate"` \| `"advanced"` \| `null` | |
| `author` | – | text or `null` | |
| `volume` | – | whole number or `null` | `1` is shown as **VOL. 01**. |
| `edition` | – | text or `null` | e.g. `"Illustrated Edition"`. |
| `pageCount`, `lessonCount` | – | whole number > 0 or `null` | Only real numbers, no estimates. |
| `coverImage` | – | `"/covers/<file>.webp"` or `null` | `null` shows a generated cover. The file must exist. |
| `previewUrl` | – | https link or `null` | Google Drive link for the PDF preview. |
| `downloadUrl` | – | https link or `null` | **Free and published books only.** |
| `practicalZipUrl` | – | https link or `null` | Source code download. Free and published books only. |
| `videoUrl` | – | https link or `null` | YouTube / TikTok / Drive video. |
| `accessType` | ✅ | `"free"` \| `"premium"` | |
| `status` | ✅ | `"published"` \| `"coming-soon"` | |
| `publishedAt` | – | `"YYYY-MM-DD"` or `null` | Used for "Latest releases" and "Newest" sorting. |
| `featured` | ✅ | `true` \| `false` | Shows the book in **Featured** (published books only). |
| `learningObjectives` | ✅ | list of text, `[]` if none | Shown on the book page. |

**Rules the checker enforces:**

- Every field must be present. Use `null`, `[]` or `false` rather than leaving a field out.
- Unknown or misspelled fields such as `downloadURL` are errors.
- Empty text `""` is not allowed. Use `null` instead.
- Ids and slugs must be unique.
- Links must start with `https://` and point to an allowed host: Google Drive/Docs, GitHub, YouTube, TikTok, Facebook or Telegram. To allow another host, add it to `ALLOWED_LINK_HOSTS` in [`src/lib/links.ts`](../src/lib/links.ts).

---

## Google Drive links

1. In Google Drive, right-click the PDF → **Share** → General access: **Anyone with the link** → role **Viewer**.
2. Click **Copy link**. It looks like
   `https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing`
3. Paste it as-is into `previewUrl` (and `downloadUrl` for free books).

To replace a file later, upload the new version in Drive with **Manage versions → Upload new version**. The link stays the same, so `books.json` doesn't change.

---

## Cover images

- Save the cover as **`public/covers/<slug>.webp`**, for example `public/covers/sql-complete-handbook.webp`.
- Use a **3 : 4** portrait ratio. **600 × 800 px** is recommended.
- Keep each file at **60 KB or less** in WebP format. Squoosh (squoosh.app) or `ImageCompressor.html` in Utilities.Tool both work. `.avif`, `.jpg` and `.png` are also accepted.
- Use lower-case file names with no spaces.
- Set `"coverImage": "/covers/sql-complete-handbook.webp"`.

---

## Common tasks

**Release a coming-soon book.** Change `"status"` to `"published"`, set `"publishedAt"` to today's date, then add the links.

**Feature or un-feature a book.** Set `"featured"` to `true` or `false`.

**Remove a book.** Delete its `{ … }` block, including the comma that separates it from its neighbour. Visitors who saved it as a favorite simply won't see it any more.

**Choose the order of "Latest releases".** Books with a `publishedAt` date are sorted newest first. Books without a date come after them, and among those, the ones further down the file count as newer. In the Library's "Newest" and "Oldest" sorts, coming-soon books are always listed after released ones.

---

## Categories

Categories live in [`src/data/categories.json`](../src/data/categories.json):

```json
{ "id": "web-security", "label": { "en": "Web Security", "my": "Web Security" }, "icon": "code" }
```

`icon` must be one of the names in [`src/lib/categoryIcons.ts`](../src/lib/categoryIcons.ts):
`boxes`, `plug`, `database`, `palette`, `smartphone`, `server-cog`, `sparkles`, `code`, `book-open`.
To use a new icon, a developer adds it to that list and to `src/components/book/CategoryIcon.tsx`. TypeScript reports an error if the two lists don't match.

---

## Reading checker errors

| Message | Fix |
|---|---|
| `cannot be read as JSON` | Look for a missing comma, a trailing comma after the last item, or an unclosed `"`. |
| `missing field — add it with null` | Add the field, e.g. `"videoUrl": null`. |
| `unknown field — check the spelling` | Field names are case-sensitive: `downloadUrl`, not `downloadURL`. |
| `must be kebab-case` | Lower-case letters, digits and single hyphens, e.g. `oop-vol-02`. |
| `is not an id in categories.json` | Use an existing category id or add the category first. |
| `host "…" is not allowed` | Use a Drive/GitHub/YouTube link, or add the host to `src/lib/links.ts`. |
| `must be null for premium books` | Remove the download link. Premium books use the Inquiry button. |
| `file public/covers/… does not exist` | Upload the image or set `coverImage` to `null`. |

---

## Learning paths

[`src/data/learning-paths.json`](../src/data/learning-paths.json) holds ordered reading lists:

```json
{
  "id": "data-and-apis",
  "title": { "en": "Data & APIs", "my": "Data နှင့် API" },
  "description": { "en": "From SQL and JSON to working with APIs and SDKs.", "my": null },
  "bookIds": ["sql-complete-handbook", "json-api-fundamentals", "api-sdk-concept-mastery-v1"],
  "featured": true
}
```

- `bookIds` are book **ids** (not slugs), listed in reading order.
- `"featured": true` shows the path on the home page.

## Video courses

[`src/data/courses.json`](../src/data/courses.json) is empty (`[]`) until real courses exist. Until then, the site shows a "Follow on TikTok" panel. To add a course:

```json
{
  "id": "sql-in-short-videos",
  "title": "SQL in short videos",
  "description": { "en": null, "my": null },
  "platform": "tiktok",
  "url": "https://www.tiktok.com/@myolearninglab/video/…",
  "episodeCount": null,
  "relatedBookIds": ["sql-complete-handbook"],
  "status": "published"
}
```

- `platform` is `"tiktok"`, `"youtube"` or `"facebook"`.
- A `"published"` course needs a `url`. Use `"coming-soon"` with `"url": null` to announce a course before it's out.
- `episodeCount` must be the real number of videos, or `null` if you don't know it.

## Brand, social links and contact

Edit [`src/config/site.ts`](../src/config/site.ts). It's the only place for:

- the brand name
- the tagline
- the mission text
- the TikTok and Facebook links
- the premium-inquiry contacts (email, Facebook, Telegram)

Any value left as `null` is hidden on the site. For example, the Facebook icon appears as soon as you set `social.facebook`.
