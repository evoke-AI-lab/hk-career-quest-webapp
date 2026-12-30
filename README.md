# 香港職涯探索卡 · HK Career Quest

[舊版離線包 · Review 4](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-4/HK-Career-Quest-Offline.zip) · [繁中測試指引](README-zh-HK.md) · [測試版下載 · Review builds](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/tag/webapp-923-review-4) · [365 integration](docs/365.md)

首頁可選擇中學生、大專生或成人。按「免費開始測驗」直接作答，或在「作答方式」改用圖像配對。想了解結果怎樣解讀，可點選示範角色和三張職業卡，或按「試看報告」在新分頁查看完整示範。選擇中學生後，如沒有填寫年級，報告只會顯示「中學生」。

逐項評分時可按「暫停」和「核對答案」，只查看已略過的活動。選一項重新評分，完成後會回到原來的進度。完成興趣題後，可先看故事、直接看報告或繼續填寫工作偏好。返回首頁即可繼續作答、重溫故事或重開報告。

使用圖像配對時，完成興趣題後可選「核對已略過的配對」。按「返回」可保留原來的選擇。修改答案後，如有新增的跟進題，只需補答這些題目或選擇略過。

重新整理或關閉分頁會清除答案。若想日後繼續，可在「暫停」或個人完整報告中選「儲存進度檔」，自行下載 JSON 檔案。在空白分頁的首頁選「從進度檔繼續」，選取檔案再確認。檔案未經加密，只宜存放在私人裝置。重設測驗後，仍須自行刪除檔案，並從垃圾桶移除。

報告的「目錄」可直達興趣解讀、作答紀錄和職業排名。有足夠資料時，可從首三個職業選一個，查看工作內容及升學方向，然後收藏或對比。在應用程式內轉到其他頁面再返回報告，仍可看到剛才所選的職業、搜尋條件和頁數。

選「職業卡」或開啟 `?view=cards`，使用繁體中文或英文瀏覽 923 張職業卡。按一下卡面翻到背面，再按一下即可翻回。窄螢幕每行顯示一張卡，背面會按內容增高。卡底的工具列顯示卡號、收藏、對比、問 AI 及詳情。搜尋支援中英文職稱、技能及卡號，例如 `HKHC 025`。

**逐項評分**是預設方式。按喜好為 30 項活動逐一評分，每個興趣方向有五題。由 1「很不喜歡」至 7「很喜歡」，4「一般」表示沒有特別喜惡。略過的活動不計入平均分。點開報告中的興趣項目，可以逐題核對和修改評分。

**圖像配對（混合版 2）**先有六題暖身，再逐組展示 15 組圖像及 3 至 5 組跟進題。用下方五個選項表示偏好，亦可略過。問卷在報告階段才揭示興趣分類。配對分數反映偏好相似程度，無法預測能力、取錄或就業機會。卡庫維持卡號排序，篩選及排序由使用者決定。

**摺紙角色**　圖鑑依首兩項興趣的次序分為 30 類，每類有 4 個角色，合共 120 個。AE 以藝術型為主，EA 以企業型為主。每個角色附有 10 張按興趣次序選出的職業卡。故事先回顧作答，再逐一說明三個字母，第五頁揭曉角色，第六頁讓你讀一段角色心聲，對照三項興趣和自己的答案，第七頁顯示相似度最高的三個職業或探索例子。喜好隨情境而變時，報告可顯示暫定角色，興趣相似度排名暫供參考。若同分影響角色代碼，可在完整報告自行比較活動。線索不足時，探索嚮導會說明原因並提供下一步建議。

**角色的霍蘭德代碼**　試看 `?profile=RIA&lang=tc`，將第三項換成 S，或調換首兩項成為 IRA。角色專頁、故事第五頁、完整報告和下載的 PDF 及角色卡均標明三個字母。每個角色的建議按完整次序編寫。同分時可比較候選代碼，選擇後仍保留同分標示。

**自我探索**　以 `?sample=varied&chapter=reflection&lang=tc` 直接試看第六頁。選定角色後，先在「心聲」讀一篇短文，再按「興趣」及「答案」對照自己的經驗。每個角色都有自己的開場白、內在動力、盲點和結語。完整報告讓你即場翻閱四個相近角色的心聲。反思不計分，角色維持不變。有指定角色的 PDF 第 2 頁收錄短文，第 7 及 8 頁介紹 KSAO 發展方向、學習、嗜好、求職和工作選擇，第 9 頁連結至研究資料。

**職業興趣相似度**　當資料足夠時，完整報告先列出三個職業及相似度說明。923 張職業卡按相似度由高至低排列，同分並列。預設每頁 24 張，亦可選「全部 923 張」或「首 6 張」。按職業名稱或卡號搜尋時會查閱完整清單。點開「為何是這個百分比？」可核對你的六項分數及 O*NET 31.1 的六項職業評分。職業代碼只列出一至三項主要興趣。相似度由本程式計算，不能用來評估能力或預測受聘機會。六項分數完全相同或資料不足時不顯示百分比。

**下載與探索**　在完整報告下載 PDF，或分別下載角色卡正面和背面。打開「120 個角色」，點選任何角色便可查看優勢、盲點、職涯選擇、四項 KSAO 練習及十個相關職業。在職業卡或報告輸入 `ARE` 搜尋相近代碼，輸入 `R -A` 則包含 R 並排除 A。另設 [RIASEC 指南及使用說明](docs/character-reports.md)。

## Start, read and share

Choose your stage and press **Start free quiz** to answer the first activity. **Quiz options** lets you switch to picture pairs. Explore the sample character and the three career cards on the home page, or open **Sample report** in its own tab. Its answers are fictional. Choose **Take my own quiz** for a clean start.

For individual ratings, use **Pause** and **Review answers** to find skipped activities or revise one choice. The quiz returns to where you left off. After the interest questions, choose **See my story** or **Full report**, or continue with optional work preferences. In the same tab, Home lets you resume, replay the story or open the report cover.

For picture pairs, use **Review skipped pairs** after the interest questions. Back keeps a skip. A changed answer can introduce new follow-ups. Answer or skip those to return to your results.

Use **Contents** to find your interests, answers and matches. When the results support a ranking, try selecting one of the top three careers. Check the daily work and study options, save a card or compare careers. The report remembers the selected career, search and page as you move around the app. Refreshing or closing the tab clears this information.

The [bilingual reading and download guide](docs/character-reports.md) lists the links. The illustrated handbook at `?view=learn` includes an interactive hexagon. Select each letter to see six different roles at a school concert. It also includes worked scoring examples. `?view=blog` has eight short articles about choices at school and work. `?view=references` has 30 illustrated source notes. Enlarge each scene, search for a featured character such as `RAC`, or expand a card for the findings and limits. Save the public guide PDF from any of these three pages to get all of the material and a worksheet.

Download the personal PDF from the story or the top of the full report before reloading. Once a character is revealed, **Share image or video** makes a PNG or a five-second silent MP4 on your device. Choose a post, square or story, copy the caption and save the file or use the device share sheet. Answers and scores are left out of social files. The full report includes responses, so keep it private.

## Choose a question format

Each new attempt shuffles the activities and work preferences. Every six individual ratings cover all six interests, as do every three core picture pairs. The app selects follow-ups from your answers before shuffling them. Going back, switching languages, pausing or editing an answer keeps the order in this tab. The activity record in the PDF follows that order too.

**Reloading or closing the tab clears your answers.** To continue later, open **Pause** or your full personal report, expand **Save progress to a file** and download the JSON file. On a blank Home screen, choose **Resume from a file**, pick it and confirm. A new tab lets you keep an existing attempt open. The file is readable by anyone who has it. Keep it on a private device. To erase the copy, delete it from Downloads and Trash, including any duplicates. Resetting the quiz clears the current attempt only. A PDF is for reading and cannot resume a quiz.

Open `?view=quiz&stage=adult&lang=en` for **Individual ratings**. Rate each of 30 original activities independently. Each interest has five questions. Choose from 1 (Dislike a lot) to 7 (Like a lot). A 4 (Neutral) counts towards the average. Skips are excluded. Open any interest in the report to check or change its ratings. If interests tie, choosing a character leaves the career percentages unchanged.

Open `?sample=creative&format=ratings&stage=adult&chapter=report&lang=en` for a worked example. Use `lang=tc` for Traditional Chinese. The report’s link to the other format opens a new tab without sharing the answers. Keep the first tab open to compare results. The app holds your answers only in that tab’s memory.

### Picture pairs (Hybrid 2)

Open `?view=quiz&format=pairs&lang=en` or select **Picture pairs** before starting.

Start with six activities. Pick between 15 illustrated pairs, then try 3–5 more in new settings. Tapping **Equal** records a tie. **Skip** leaves the comparison open. You can edit earlier answers and see any new questions before updating your report. The optional questions cover working conditions and subjects or skills.

When choices vary, the character and the interest similarity ranking may be tentative. Try `?sample=varied&chapter=report&lang=en` for the RSC example. An optional comparison can clarify a tie without changing the six scores. Suggestions about career paths still use the original evidence checks.

**Interest similarity** compares the six displayed scores with an occupation’s six O*NET 31.1 interest ratings. The full report shows three occupation names and the meaning of similarity before the artwork. The 923 careers are ranked by similarity with equal percentages sharing a rank. The default is **24 per page**. Choose **All 923** or **Top 6**, or search across the entire list by name or card number. Both sides of a card show the same percentage and rank.

Expand **Why this percentage?** for a profile comparison and all six values. O*NET publishes job ratings and one to three leading letters. The app calculates the percentage from all six interests. It cannot measure ability or predict hiring chances. Choosing a tied character leaves the percentages unchanged. A flat profile or insufficient evidence gives no percentage. To open the first row of a sample report, use `?sample=mixed&chapter=report&lang=en#similarity-list`.

[How we tested the questionnaire · 問卷測試紀錄](docs/hybrid-checks.md)

Extract the entire offline ZIP and open `index.html` in a browser. Keep the cards, characters, scenes and education folders alongside it. No Node installation, account or AI key is required.

The links below are the archived Review 4 packages. To try the illustrated guide in this branch, run `npm run build:singlefile` and open `dist-single/index.html`.

| Package | Use |
|---|---|
| [Offline](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-4/HK-Career-Quest-Offline.zip) | Open locally for review or classroom use. |
| [Source](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-4/HK-Career-Quest-Source.zip) | Inspect the source and run the tests with Node.js 24 and npm. |
| [Standalone web](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-4/HK-Career-Quest-Web.zip) | Serve the included `dist/` at the site root or run `node server.mjs`. |
| [365 portal](https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases/download/webapp-923-review-4/HK-Career-Quest-365.zip) | Deploy behind the authenticated portal at `/hk-career-quest-webapp/`. See [the deployment guide](docs/365.md). |

### Preview the paper characters

For a sample result, append `?sample=applied&chapter=profile&lang=tc` or `?sample=applied&chapter=profile&lang=en` to the app URL. Choose **完整報告** or **Full report**. You should see the same character in both places. Try `?sample=creative&chapter=profile&lang=tc` to compare a tied result.

Open `?view=quiz&lang=tc` to start, `?view=riasec&lang=tc` for the six interests or `?view=characters&lang=tc` for the searchable directory. Change `lang=tc` to `lang=en` for English. The guide uses a school concert to illustrate six ways to take part. Below the six cards, the A4 poster download puts all six illustrated roles on one page.

Open `?profile=RCI&lang=tc` for 現實策略家 (Practical Strategist), or try `?profile=AER&lang=en` and swap the leading pair. Home returns to the introduction. Use **Cards** or `?view=cards` to open the career library. Use the quiz or report tab to resume in the same session. The public guides and character pages work before and after the quiz. Reloading clears answers and saved cards.

Each of the 120 ordered three-letter codes has its own paper character. The first two letters in order identify one of 30 categories. AE leads with Artistic and EA with Enterprising. Each category has four possible third letters. Each character has a bilingual reading, questions about study, hobbies, job search and work, and ten career cards. The sixth story page lets readers check the interpretation against quiz responses. A separate reference library explains how the sources informed the guide. Open `?view=characters&category=AE` to explore an ordered pair. The story and full report keep equal-score alternatives visible. When a result cannot support a character match, an illustrated guide explains why. The guide has no RIASEC code and does not affect scores. These labels are original memory aids for this app. The matching engine uses all six interests.

Compare `?profile=RIA&lang=en`, `?profile=RIS&lang=en` and `?profile=IRA&lang=en`. Chapter five, the report, PDF cover and downloaded cards explicitly name the character’s full Holland code. Each topic gives one practical consideration per letter, in order. The report lists the possible codes for an unresolved tie and identifies a choice made from that tie.

Open `?sample=varied&chapter=reflection&lang=en` for chapter six. Read **Portrait** first. Try **Interests** for strengths and trade-offs and **Answers** for a check against your choices. The full report lets you explore the four closest variants in place. Reading any of them leaves your scores and character choice unchanged. With a selected character, PDF page 2 includes its portrait, pages 7 and 8 explore development and life choices, and page 9 links to the sources.

For a direct report preview, use `?sample=oneSide&chapter=report&lang=tc` or `?sample=mixed&chapter=report&lang=en`. Select **Replay story** for all seven chapters. These examples use synthetic answers. A real report stays in memory and never puts answers in the URL.

[How to use character notes, KSAO exercises, search and exports](docs/character-reports.md)

### Review checklist

1. Search by title, skill or card number. Switch language, flip a card twice, save it and compare two careers. On narrow screens the back can grow to fit the text. The controls stay below the card. Toggle animation from the library.
2. Try a general question in the offline coach. Attach up to three cards without changing the comparison. Online requests need an explicit selection of any summaries to share. Under the 365 portal they use the portal's AI and the visitor's AI credit; in a copy that runs on its own, the visitor's own key.
3. Take the illustrated activity as a secondary student, university student or adult. Individual ratings uses seven levels. Picture pairs offers five comparison choices, including Equal. Both allow skipping. Interests are revealed in the report.
4. Try equally positive or neutral answers. A weak signal gives ideas to explore. With sufficient evidence the report shows a story, a full profile and progressively loaded matches. Similarity reflects preferences and is meant for exploration. The card library keeps its own order and shows available percentages.

The browser holds answers, messages and saved cards in memory. Reloading resets them. The optional local progress file includes stage, question order, selections and skips. It excludes notes, saved cards, chats and AI credentials. The app reads the chosen file locally and recalculates results. Fonts and illustrations ship with the app. The 365 edition uses the existing identity check without a service worker.

To identify a build, open the information button or look in the footer. The label shows the source revision and build time in UTC. `+local` means the build included working-tree changes. An archive without revision information shows `archive`. A similar question sequence alone cannot identify a deployment.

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

With Playwright available and a production build running locally, set `CARD_APP_URL` to the preview URL. Run `node scripts/education/check_first_visit.cjs` to exercise a new visit through to the report, and `node scripts/education/check_loading.cjs` to simulate stalled and failed requests. Set `BROWSER=webkit` to repeat these checks in WebKit.

The [local regression plan](docs/hybrid-checks.md#local-review-checks) covers progress file round trips, narrow layouts, bilingual keyboard and touch emulation, search timings and checks to repeat on physical devices.

Run `node scripts/audit-hybrid.cjs --stability` for the longer checks of scoring boundaries, work styles, skills, synthetic answers and one-step edits. This runs locally and uses no student data.

The two web builds replace `dist/`. The portable build writes `dist-single/`. Only run the final packaging command immediately after the portal build. It creates `.deploy/app.zip` and does not deploy anything. The existing deployment workflow runs after an approved merge into `main`.

For browser checks, use a test environment with Playwright and Chromium or WebKit installed. Set `CARD_APP_URL` to the served app URL, including its path and trailing slash. Run `node scripts/education/check_cards_home.cjs`, `node scripts/education/check_library.cjs` `node scripts/education/check_journey.cjs` and `node scripts/education/check_loading.cjs` against a production build. Set `BROWSER=webkit` to repeat the interaction checks in WebKit. Run `node scripts/education/check_fit.cjs` in Chromium to scan the whole deck in both languages and three widths. Online coach tests intercept the provider with synthetic data.

## Evidence and permissions

- [Hong Kong data and calculations](public/education/HKHC-923-References.xlsx) · [繁中來源](public/education/HKHC-sources-tc.csv) · [English sources](public/education/HKHC-sources-en.csv). Each reference identifies its date, population and scope. Group income describes the published group. A missing local comparison is left unfilled.
- The [source audit guide](scripts/evidence/README.md) explains how to reproduce this edition. `npm run verify` checks the saved records, images, reports and question routing offline. The earlier top-level Python scripts in `scripts/` target a historical schema. Use `scripts/evidence/` for this edition.
- The [activity notes](public/education/hybrid.html) describe both formats, how an interest can change places, the scoring and the proposed pilot. This is an exploratory activity inspired by the Holland Code (RIASEC) / 霍蘭德職業興趣代碼（RIASEC）. The separately licensed optional item bank is excluded.
- Created by **Starling Mind Limited**. 由 Starling Mind Limited 製作。教育用途可按[授權及鳴謝](DATA_LICENSE.md)複印及翻印。 See the [MIT licence](LICENSE), [software notices](THIRD_PARTY_NOTICES.txt) and [font notices](public/education/Font-Licences.txt).
