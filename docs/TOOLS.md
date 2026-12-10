# Free tools (apps from Utilities.Tool)

The **Tools** page (`/tools`) lists browser apps that are copied from `D:\Software\Utilities.Tool` into `public/apps/`. Each app keeps its own look and opens at `/apps/<File>.html`.

`public/apps/` is **generated**. Never edit it. Change the original app in Utilities.Tool, then copy again.

## Update the apps after changing Utilities.Tool

```powershell
cd D:\Software\MyoLearningLab
npm run sync:tools        # copies the apps listed in src/data/tools.json + the shared files they use
npm run validate          # checks tools.json and that every app file was copied
git add -A; git commit -m "Update tools from Utilities.Tool"; git push
```

If Utilities.Tool lives somewhere else, run `npm run sync:tools -- --from "E:\path\to\Utilities.Tool"`.

## Add or remove an app

Edit [`src/data/tools.json`](../src/data/tools.json), then run `npm run sync:tools`:

```json
{ "id": "regex-tester", "file": "RegexTester.html", "title": "Regex Tester", "subtitle": null, "category": "developer" }
```

| Field | Rule |
|---|---|
| `id` | kebab-case, unique |
| `file` | The file name in the Utilities.Tool root, e.g. `RegexTester.html` |
| `title` / `subtitle` | The app's own name and second name or tagline (Burmese is fine), or `null` |
| `category` | `english` · `developer` · `study` · `dhamma` |

The side menu inside the apps updates itself; it only shows apps that are in `tools.json`.

**Never publish these.** They are private or need secrets:
- PasswordManager
- lowCodeValidator (MecWise work)
- MiniERP
- ExpenseTracker
- ToDo
- BackupRestore
- the AI note-taker and audio apps (they need API keys)

## What the copy changes (the public site is not the private suite)

| Shared file | On the website |
|---|---|
| `_pwa.js`, `sw.js`, `manifest.json` | Off: no service worker or "Install app" |
| `_cloudsync.js` | Off: no GitHub Gist sync |
| `_settings.js` | Off: the settings hub asks for AI keys and a GitHub token |
| `_prompts.js` | Off: AI prompt library |
| `_palette.js` | Off: the Ctrl+K palette searches private notes and passwords |
| `_applock.js` | Off: the PIN lock would greet every visitor |
| `_navrail.js` | Shows only published apps, adds **All tools** / **Learning Lab** links, and the mobile bottom bar points to public apps |
| `index.html` links | Point to `/tools` |

If a Utilities.Tool update changes `_navrail.js` so much that the patch no longer fits, `npm run sync:tools` stops with a clear message. Update the patch in [`scripts/sync-tools.ts`](../scripts/sync-tools.ts).

## Security

The rest of the site uses a strict Content-Security-Policy (no inline scripts). The apps need inline scripts and the Vue runtime, so `/apps/*` gets its own policy in `vercel.json`:
- It allows inline scripts and `eval`.
- It can only connect to the site itself and the Translator API (`api.mymemory.translated.net`).
- It allows the microphone for Pronunciation Lab.

If a new app needs another API, add that host to `connect-src` in the `/apps/(.*)` rule.

The apps share the site's origin, so their `localStorage` sits next to the site's own keys (`mll:*`). The names don't overlap.
