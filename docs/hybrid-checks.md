# Hybrid 2 | 混合版 2

**26 December 2026 · 2026 年 12 月 26 日**

This activity helps people choose work activities to explore. A percentage describes similarity to the preferences in this session. It cannot estimate ability, eligibility, success or the chance of getting hired. The thresholds are provisional. A Hong Kong study with participants is still needed to measure repeatability and validity, including equivalence across languages.

這項活動協助使用者找出想嘗試的工作。百分比表示職業與本次偏好的相似程度，無法推算能力、入學資格、工作表現或獲聘機會。計分門檻仍在試行，尚待香港參加者的重測、效度及中英文等值研究。

## Paper characters and names | 摺紙角色及名稱

A clear order gives three letters. The first pair, in either order, selects one of 15 nouns. Each noun has two orders and four remaining choices for third place, giving eight titles. The adjective is written for the whole sequence. The 120 names and colloquial lines are discussion prompts created for this app. They have no diagnostic status or scoring weight.

首兩項興趣決定角色類型。每種類型有兩種次序，第三項另有四個選擇，合共 15 × 2 × 4 個組合。形容詞按完整次序編寫。顯示分數相同時可比較不同組合，偏好未分明時不會指定角色。這些名稱和口頭禪只供討論，不代表能力。

- Open `?profile=AER&lang=tc` and swap A and E. The camera and paint roller distinguish the two characters. The shared noun and spoken line stay the same.
- 比較 AER 和 EAR。再用兩份首三項相同、後三項不同的答卷，確認名稱相同，職業配對仍會參考全部六項興趣。
- Try `?sample=applied&chapter=profile&lang=en`. RCI (Practical Strategist, 現實策略家) appears with a pocket radio in the second chapter and full report. Switch languages, replay the story and confirm the character stays the same. The shortcut is available only for built-in examples.
- 試用 `?sample=creative&chapter=profile&lang=tc`。AEI 和 AES 並列時可查看兩個角色。超過六個組合同分時，可在完整報告逐一選看。全選「一樣」則不指定角色。

- `?sample=oneSide&chapter=report&lang=tc` 會顯示探索嚮導，解釋為甚麼選擇大多在同一邊時未能配對。按「重溫故事」查看地圖、熱氣球和望遠鏡。
- `?sample=mixed&chapter=report&lang=en` opens a synthetic report where choices vary by situation. The guide appears without a Holland code or career percentages. The other sample keys are `insufficient`, `similar` and `lowInterest`. The scoring logic processes all of these examples just as it would a completed quiz.

## Try these cases | 建議試法

| English | 繁體中文 |
| --- | --- |
| Rate every warm-up highly and choose Equal throughout. The report suggests six different examples without ranking them. | 暖身全部選「很想」，之後每組選「一樣」。報告列出六個不同方向的例子，不會排名。 |
| Choose the same side every time. Try a second run with every comparison skipped. Check that each report explains the different reason and hides percentages. | 先試每次都選同一邊，再試每組都略過。兩份報告會說明不同原因，均不顯示配對百分比。 |
| Follow an activity you enjoy even when its side changes. Look inside the six interests in the report to see the choices behind each one. | 即使圖像左右對調，仍按自己喜歡的活動選擇。點開報告的六項興趣，重看各項選擇。 |
| Edit an answer. If new follow-ups appear, answer or skip them before updating. Discarded questions no longer count. | 修改答案。如有新配對，先選擇或略過，再更新報告。舊路線上已移除的題目不會計分。 |
| Compare school, university and adult paths. Stage changes the next steps. Adding subjects or skills can affect the job list without changing the six interests. | 比較中學、大專和成人路線。各階段有不同建議。選填科目或技能可影響職業排序，六項興趣分數維持不變。 |

## Reproduce the software checks | 重現測試

Run with Node.js 24 in a clean checkout. All scoring inputs below are synthetic. No student data is needed.

```sh
npm ci
npm run lint
npm test
node scripts/audit-hybrid.cjs --stability
```

To check the public guides, character pages and the journey back to a report, install Playwright in your QA environment. Run these checks after the offline build. Set `BROWSER=webkit` to repeat them in WebKit. The default is Chromium.

完成離線版建置後，可在已安裝 Playwright 的環境執行以下指令，測試中英文興趣指南、角色專頁，以及從首頁返回報告的流程。預設使用 Chromium，設定 `BROWSER=webkit` 可改用 WebKit。

```sh
npm run build:singlefile
export CARD_APP_URL="file://$PWD/dist-single/index.html"
node scripts/education/check_interest_guide.cjs
node scripts/education/check_result_story.cjs
node scripts/education/check_open_results.cjs
node scripts/education/check_report_restart.cjs
node scripts/education/check_compare.cjs
node scripts/education/check_journey.cjs
```

| Check · 測試 | Observed · 結果 |
| --- | --- |
| Six interests in every strict order and its mirror · 六項興趣所有明確排序及左右對調 | 720 orders, each tested both ways |
| Every decisive A/B path **with all six warm-ups neutral** · 暖身全部中立、其後每題明確選 A 或 B | 509,312 paths, including 2,240 otherwise eligible paths exactly at the 0.60 threshold. All decisions agreed with an integer calculation. |
| Change one strong answer to slight on the same side, with all other comparisons following the original strict order · 把一項明確偏好改為稍偏向，其他選擇保留原來次序 | 10,800 edits. The first interest and first job stayed the same in this scenario. The leading percentage changed by up to five points. |
| Reverse every follow-up · 跟進題全部改選相反方向 | All 720 orders returned exploration prompts without a ranking. |
| All 81 work-style sets and 176 skill selections including blank choices · 全部工作偏好和技能選項組合，包括留空 | 74,763 style and 162,448 skill comparisons across 923 jobs agreed with a separate fixed-point calculation. |
| Independent uniform random choices on the five-point scales · 以五個選項等機會隨機作答 | Across seeds 20261226, 365808 and 923017, 2,647 of 60,000 received rankings. The highest score was 78%. |

Random choices can form consistent patterns by chance. The simulation results are specific to these input rules. They do not predict performance with students. The 509,312 paths exclude slight, equal and skipped answers. The random trials include slight and equal responses and exclude skips.

隨機選擇也有機會形成一致的偏好。以上結果只適用於指定的模擬條件，不能推算學生的測驗準確率。509,312 條路線只包括明確選 A 或 B 的情況。隨機測試另包括「稍偏向」和「一樣」，不包括略過。

[Scoring, worked example, research and proposed pilot · 計分、例子、研究及試行建議](../public/education/hybrid.html)
