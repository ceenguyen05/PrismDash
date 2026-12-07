# Prism Dash release checklist

The public game files are in `prism-dash-web/`. The repository also contains the README, license, media, and design notes. Internal QA screenshots in `qa/` are ignored by Git.

## Run the game locally

Run this from the repository root, then open [http://localhost:3000](http://localhost:3000).

```powershell
npx --yes serve prism-dash-web --listen tcp://127.0.0.1:3000
```

Node.js is the only local prerequisite. After one successful online load, the browser caches the game for offline play.

## Before each release

- [ ] Update the version in three places: the title screen and credits in `prism-dash-web/index.html`, and `CACHE_VERSION` in `prism-dash-web/sw.js`. Returning players only receive new files after `CACHE_VERSION` changes.
- [ ] If you add, rename, or remove a file in `prism-dash-web/`, update the `PRECACHE` list in `sw.js`. Installation fails when a listed file is missing.
- [ ] Run `node scripts/check.mjs` from the repository root. It checks the JSON files, the `PRECACHE` list, the version strings, and every level. CI runs the same checks.
- [ ] Open the game, run `window.__omGame.runSelfTests()` in the browser console, and confirm every entry has `pass: true`.

## CI

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs on every pull request and every push to `main`. It syntax-checks the JavaScript, then runs `node scripts/check.mjs`. Vercel deploys separately through its GitHub integration.

## Publish the repository

- [ ] Review the files you intend to commit, then commit and push to GitHub.
- [ ] Check that GitHub displays the README image and the trailer link.

## Deploy on Vercel

- [ ] Import the GitHub repository as a new Vercel project or connect it to your existing project.
- [ ] Set **Root Directory** to `prism-dash-web` and **Framework Preset** to **Other**.
- [ ] Leave **Build Command** empty. Use `.` as the **Output Directory**. The game requires no environment variables. [Vercel static build settings](https://vercel.com/docs/builds/configure-a-build)
- [ ] Deploy and open the HTTPS URL. Start a course on desktop and mobile, then reload with the connection disabled after the first online visit to check offline behavior.
- [ ] For social cards that work across crawlers, add the production page URL as `og:url` and use the absolute HTTPS cover URL in the `og:image` and `twitter:image` tags in `prism-dash-web/index.html`. [Open Graph metadata](https://ogp.me/)

Keep the DJVI credit when sharing the game or trailer. The trailer credit and license are in [media/README.md](media/README.md). The original track is published under CC BY-NC-SA 3.0, which does not allow commercial use. [Original release](https://www.newgrounds.com/audio/listen/522654) · [License](https://creativecommons.org/licenses/by-nc-sa/3.0/)
