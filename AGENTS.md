# HK Career Quest

A Vite, React and TypeScript app that helps Hong Kong secondary students explore careers. It runs on any static host, or
under the 365 portal behind `server.mjs`. `README.md` describes the app; `docs/365.md` the portal side.

The 365 integration follows [365-app-template](https://github.com/evoke-AI-lab/365-app-template/tree/da6884f0b3df45772990ccb5b360b9d5a5482bb7). Keep `lib/guide.ts` aligned with the template. Check the linked print files with `npm test`. The optional portal model is a server setting only. This app deliberately keeps answers in memory and exports progress only on request.

## Commands

| Command | When |
|---|---|
| `npm run dev` | Development server, http://localhost:3005 |
| `npm run lint` | Linter (oxlint) |
| `node --test server.test.mjs` | One test file, while you work |
| `npm test` | All tests |
| `npm run build` | Build to run on its own, with the type check |
| `npm run build:365` | Build for the portal, under `/hk-career-quest-webapp/` |
| `npm run build:singlefile` | One script with all the data, works without a server |

Use npm here, not pnpm.

## Done means

- `npm run lint`, `npm test` and **both** builds pass.
- New behaviour, or a fixed bug, has a test that failed before the change. For something only seen on screen, look at it
  in a browser, in Chinese and in English.
- You say plainly what you did not run or could not check.

## Rules that are easy to break

- **Students' answers stay on their device, in memory only.** No cookie, no browser storage, no analytics, no new outside
  service. The app promises this to its users.
- **Under the portal there is one way to an AI:** the page, `POST api/coach` in `server.mjs`, the portal. No key, no provider and
  no other address, because the portal counts each call for the visitor. It asks only when the visitor presses Send, and sends
  that question with the summaries they ticked. Never log a question, a summary or an answer.
- **A user's own AI key** exists only in a copy that runs on its own. It lives in React state only, and goes only to the provider
  they chose. Never log or store it.
- **What the coach is told** is in `coach-rules.mjs`, for both ways. Nothing that a visitor writes goes into it.
- **`server.mjs` is the lock under the portal.** Keep it free of dependencies (`coach-rules.mjs` is packed with it), and let no
  request except the health check through without a valid identity token. Never log the token.
- **No service worker or PWA manifest in the portal build.** The build that runs on its own keeps both.
- **Figures and career data** come only from the sources in `DATA_LICENSE.md`. Never invent or guess a number, and keep the
  required notices.
- **The first page stays light.** `careers_oss.json` is never imported by the app: the build splits it, and what a screen
  needs loads in parts (`src/data/careers.ts`). A new field of a career goes into a list in `src/data/split.ts`.
- **Text on screen** is in English and Chinese. Chinese is written Chinese in Hong Kong wording, not spoken Cantonese.

## Ask an owner first

- **Merging.** A merge into `main` goes straight to production. Work on a branch and open a pull request; only an owner
  merges, after a review.
- Changing a setting on Azure or GitHub.

Never commit a secret, a person's name or an email address.
