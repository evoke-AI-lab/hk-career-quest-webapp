# 香港職涯探索卡 · HK Career Quest

[下載離線版 · Open offline](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-3/HK-Career-Quest-Offline.zip) · [繁中測試指引](README-zh-HK.md) · [測試版下載 · Review builds](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/tag/webapp-923-review-3) · [365 integration](docs/365.md)

使用繁體中文或英文瀏覽 923 張職業卡。按一下卡面翻到背面，再按一下即可翻回。底部工具列固定顯示卡號、收藏、對比、問 AI 及詳情。搜尋支援中英文職稱、技能及卡號，例如 `HKHC 025`。

**興趣探索（混合版 2）**先有六題暖身，再逐組展示 15 組圖像及 3 至 5 組跟進題。用下方五個選項表示偏好，亦可略過。問卷在報告階段才揭示興趣分類。配對分數反映偏好相似程度，無法預測能力、取錄或就業機會。卡庫維持卡號排序，篩選及排序由使用者決定。

**興趣稱呼**　首兩項興趣共用一個基本稱呼，共有 15 個。首三項的次序決定完整名稱，合共 120 個組合。例子包括 AER「創意橋王」及 EAR「實務橋王」。故事採用廣東話口頭禪，簡介和例子採用香港書面語。配對仍然參考六項興趣。

## Try Hybrid 2

Start with six activities. Pick between 15 illustrated pairs, then try 3–5 more in new settings. Tapping **Equal** records a tie. **Skip** leaves the comparison open. You can edit earlier answers and see any new questions before updating your report. The optional questions cover working conditions and subjects or skills.

[How we tested the questionnaire · 問卷測試紀錄](docs/hybrid-checks.md)

Extract the entire offline ZIP and open `index.html` in a browser. Keep the cards and education folders alongside it. No Node installation, account or AI key is required.

| Package | Use |
|---|---|
| [Offline](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-3/HK-Career-Quest-Offline.zip) | Open locally for review or classroom use. |
| [Source](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-3/HK-Career-Quest-Source.zip) | Inspect the source and run the tests with Node.js 24 and npm. |
| [Standalone web](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-3/HK-Career-Quest-Web.zip) | Serve the included `dist/` at the site root or run `node server.mjs`. |
| [365 portal](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-3/HK-Career-Quest-365.zip) | Deploy behind the authenticated portal at `/hk-career-quest-webapp/`. See [the deployment guide](docs/365.md). |

### Preview the nicknames

Append `?profile=AER&lang=tc` or `?profile=EAR&lang=en` to the app URL. Swap the leading pair or try the other six variants. In a completed report you can also open the gallery without changing answers or rankings.

Fifteen shared nicknames expand into 120 ordered triples. An adjective reflects all three positions. The story and full report keep equal-score alternatives visible. An unclear response pattern gets no personal nickname. These labels are original memory aids for this app. The matching engine uses all six interests.

### Review checklist

1. Search by title, skill or card number. Switch language, flip a card twice, save it and compare two careers. The bottom controls stay in place. Toggle animation from the library.
2. Try a general question in the offline coach. Attach up to three cards without changing the comparison. Online requests require the user's own key and explicit selection of any summaries to share.
3. Take the illustrated activity as a secondary student, university student or adult. Each screen asks one question. The five response buttons express the degree of preference. Interests are revealed in the report.
4. Try equally positive or neutral answers. A weak signal gives ideas to explore. With sufficient evidence the report shows a story, a full profile and progressively loaded matches. Similarity reflects preferences and is meant for exploration. Returning to the catalogue preserves its order and hides the scores.

The browser holds answers, messages and saved cards in memory. Reloading resets them. Fonts and illustrations ship with the app. The 365 edition uses the existing identity check without a service worker or portal AI credits.

## Development

```sh
npm ci
npm run dev
```

The default development URL is [localhost on port 3005](http://localhost:3005/). Try [five cards in Traditional Chinese](http://localhost:3005/?lang=tc&cards=1,25,45,374,412) or [a sample English report](http://localhost:3005/?lang=en&sample=tech).

```sh
npm run lint
npm test
npm run build
npm run build:singlefile
npm run build:365
node scripts/package-azure.mjs
```

Run `node scripts/audit-hybrid.cjs --stability` for the longer checks of scoring boundaries, work styles, skills, synthetic answers and one-step edits. This runs locally and uses no student data.

The two web builds replace `dist/`. The portable build writes `dist-single/`. Only run the final packaging command immediately after the portal build. It creates `.deploy/app.zip` and does not deploy anything. The existing deployment workflow runs after an approved merge into `main`.

For browser checks, use a test environment with Playwright and Chromium or WebKit installed. Set `CARD_APP_URL` to the served app URL, including its path and trailing slash. Run `node scripts/education/check_cards_home.cjs`, `node scripts/education/check_library.cjs` `node scripts/education/check_journey.cjs` and `node scripts/education/check_loading.cjs` against a production build. Set `BROWSER=webkit` to repeat the interaction checks in WebKit. Run `node scripts/education/check_fit.cjs` in Chromium to scan the whole deck in both languages and three widths. Online coach tests intercept the provider with synthetic data.

## Evidence and permissions

- [Hong Kong data and calculations](public/education/HKHC-923-References.xlsx) · [繁中來源](public/education/HKHC-sources-tc.csv) · [English sources](public/education/HKHC-sources-en.csv). Each reference identifies its date, population and scope. Group income describes the published group. A missing local comparison is left unfilled.
- The [source audit guide](scripts/evidence/README.md) explains how to reproduce this edition. `npm run verify` checks the saved records, images, reports and question routing offline. The earlier top-level Python scripts in `scripts/` target a historical schema. Use `scripts/evidence/` for this edition.
- The [activity notes](public/education/hybrid.html) describe the original picture pairs, scoring and proposed pilot. This is an exploratory activity inspired by the Holland Code (RIASEC) / 霍蘭德職業興趣代碼（RIASEC）. The separately licensed optional item bank is excluded.
- Created by **Starling Mind Limited**. 由 Starling Mind Limited 製作。教育用途可按[授權及鳴謝](DATA_LICENSE.md)複印及翻印。 See the [MIT licence](LICENSE), [software notices](THIRD_PARTY_NOTICES.txt) and [font notices](public/education/Font-Licences.txt).
