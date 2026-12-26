# Checking the occupation data · 核對職業資料

**Edition of 23 December 2026.** The card numbers identify 923 O*NET-SOC records. An HKHC number is the link between the artwork, the website, the paper deck and the [English](../../public/education/HKHC-sources-en.csv) and [Traditional Chinese](../../public/education/HKHC-sources-tc.csv) source files.

The editors match tasks to Hong Kong descriptions. There is no official conversion between a US occupation and the number or pay of people doing that job here. To audit a card, compare its two job titles, read its three source task statements, then open the local links and check the survey population. The app accepts `?view=cards&hk=604&lang=en` and `?view=cards&hk=604&lang=tc`.

每張卡的 HKHC 編號對應一項美國 O*NET 職業。編輯按職務選配香港例子，卡名與原表職稱可能不同。核對時，請先查閱原有職稱、工作內容和本港參考職位，再核對統計日期、對象和單位。部分海外職業在港缺乏合適對照，因此留空。空白欄位不等於零。不同卡牌可以引用同一組資料，切勿將各卡人數相加。

## Trace a figure

- **HKHC 604, bank teller.** In the banking survey open the job list and the pay table separately. The survey counted 7,061 employees and 258 vacancies. The vacancy rate is 258 ÷ (7,061 + 258) × 100 = 3.5% at the precision in the table. The pay row reports a distribution. Its most frequent interval contains 82.8% of that distribution. An offer can fall outside the interval.
- **HKHC 025, architect.** The construction headcount and the pay table cover different populations. Of 3,663 full-time employees, the pay table covers the 3,653 directly employed. The reference group excludes subcontractors’ employees and self-employed workers.
- **HKHC 676, electrician.** A public works wage is a daily amount. The calculation leaves it in HKD per day. The government vacancy and VTC survey are separate observations with their own titles and dates.
- **HKHC 830, nuclear reactor operator.** This card offers a Hong Kong reading link for context and has no Hong Kong earnings figure. Do not substitute the average across all Hong Kong jobs.

## Reproduce the edition

Run `npm run verify` in the project directory. It is offline and checks structure, arithmetic, both CSVs, the quiz and the art. To go back to primary documents, use Python 3.12, `curl` and Poppler's `pdftotext`. These commands keep the upstream files outside the source tree. The downloads can be large.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r scripts/evidence/requirements.txt
CACHE=../hkhc-sources-2026-12-23
python3 scripts/evidence/build.py "$CACHE" --fetch --strict --check
python3 scripts/evidence/check_surveys.py "$CACHE" --fetch
python3 scripts/evidence/check_context.py "$CACHE" --fetch
```

- `--fetch` fills missing files. Omit it to run the same checks entirely from a saved cache. No login, AI provider or secret key is used.
- `--strict` requires exact upstream SHA-256 values. `--check` compares the two JSON files and both CSVs byte for byte without replacing them. Government tables that extend every quarter can change their hash even when older rows are intact. Dynamic webpages can also change. A changed hash merits a comparison of the actual page, date, headings, units and selected rows. A URL alone is insufficient.
- For a planned update, use a fresh cache. Run `build.py` with `--check` to see whether the fixed periods reproduce. The non-strict check warns about different source bytes. `check_surveys.py --output` accepts a separate candidate file for review. Never mix newly downloaded sector lists and old pay distributions without confirming that they cover the same survey.
- After reviewing changes, update the mapping, source dates, fingerprints and labels together. Use `build.py "$CACHE" --strict` to write the data. Repeat the checks. Regenerate the offline preview, bilingual downloads and both print editions as described in the [project instructions](../../README.md). A change to a job title or reference can affect line lengths. Check in both languages.

## Source files

| Input | How it is used |
| --- | --- |
| `source-files.json` | Download locations and exact file hashes for the numerical tables, official advertisements, pay scales and O*NET workbook archive. |
| `cards.csv` | Stable card ID, slug, artwork, editorial titles and scenes, source task IDs, three short teaching examples per language. |
| `links.csv` | Explicit per-card decisions for the Hong Kong occupation family, local roles, sector, registers, standards and supporting links. Each non-empty key should be checked on its own merits. |
| `hk-index.json` | Bilingual labels and PDF pages in the [Hong Kong occupation index](https://www.censtatd.gov.hk/en/page_699.html). |
| `surveys.json`, `survey-pages.csv`, `construction.csv` | Dated VTC publications, page coordinates and construction job codes. `survey-jobs.json` is the reviewed extract, independently reconstructed by `check_surveys.py`. |
| `profile-titles.json`, `local-context.json`, `context-links.json`, `hkqf-areas.json` | Original local profile titles, editorial context, reviewed links with hashes, and sector pages for further reading. A page check proves the selected publication was retrieved. Assessing an analogy between roles still needs human judgement. |
| `industry-labels.csv` and `survey-labels.csv` | Short captions for the printed card. Full labels are retained in the web view and CSV. |
| `activities.txt` and `catalogue.json` | Translated activities and subject names. Suggested subjects are for exploration and confer no qualification. |

## What each source can answer

The reference date for this release is 23 December 2026. A table can describe an earlier period. Read the date beside each number. Figures from different sources can concern different workers, industries and pay definitions.

| Source and reference period | Population and calculation |
| --- | --- |
| C&SD [occupation index](https://www.censtatd.gov.hk/en/page_699.html) and [earnings](https://www.censtatd.gov.hk/en/web_table.html?id=210-06317A), [working hours](https://www.censtatd.gov.hk/en/web_table.html?id=210-06312A) and [employment](https://www.censtatd.gov.hk/en/web_table.html?id=210-06308A) | The 886 linked cards share nine broad groups. Use the main occupation, both sexes combined, excluding foreign domestic helpers. For Q3 2026 report monthly earnings and hours worked in the seven days before interview as medians. Employment is in thousands. Compare Q3 2021 and Q3 2026 as `100 × (current / earlier − 1)` rounded to 0.1 percentage point. Earnings are nominal. The remaining 37 cards have no assigned group. |
| C&SD [Annual Earnings and Hours Survey](https://www.censtatd.gov.hk/en/web_table.html?id=220-23014) | Full-time employees, May–June 2025, grouped as published in this survey. The 25th, 50th and 75th percentiles describe monthly wages. The two outer figures mark the middle half of observations. |
| C&SD [selected occupations](https://www.censtatd.gov.hk/en/web_table.html?id=220-19013) and [public works](https://www.censtatd.gov.hk/en/web_table.html?id=220-20001) | June 2026 average monthly wage for a named occupation in the indicated industry, plus average normal hours per day and standard days per month. September 2026 public sector construction wages are daily averages by trade. No assumed number of paid days converts them to monthly figures. |
| C&SD [industry detail](https://www.censtatd.gov.hk/en/web_table.html?id=215-16010), [selected sectors](https://www.censtatd.gov.hk/en/web_table.html?id=215-16003) and [industry groups](https://www.censtatd.gov.hk/en/web_table.html?id=215-16005) | These counts cover the selected workplace across roles. Keep 2025 four-quarter averages, rounded to tens, separate from the September 2026 snapshot. The site series covers manual workers on construction sites. Civil service is outside the series. Preserve `<10`, suppressed cells and reported zeros separately. |
| VTC manpower surveys, 2022–2025 | Each row has a date, sector, title and source page. Use the staff and vacancy columns for the same row. Where reported, the vacancy rate is `100 × vacancies / (staff + vacancies)`. Show a pay interval only if the source identifies a unique most frequent band and the reviewed row meets the minimum of 20 employees. Retain the survey's units, population exclusions and reported share. A pay band with the largest share can still contain fewer than half the employees. |
| [Civil Service Bureau advertisements](https://data.gov.hk/en-data/dataset/hk-csb-csb-gov-vacancies) and [Social Welfare Department salary scales](https://www.swd.gov.hk/storage/asset/section/586/tc/Salary_Scale_of_Common_Posts.pdf) | Government advertisements give the minimum monthly amount for one identified post on a particular date. They may have closed. SWD examples refer to ranks under the stated NGO pay scale, with the points checked against the CSB schedules effective 1 April 2026. |
| [Health personnel](https://www.censtatd.gov.hk/en/web_table.html?id=930-92082), Education Bureau and professional registers | End-2025 registrations and 2025/26 teacher counts have their own definitions. Retain the profession or teacher group on every card. Specialist registers have separate dates. Registration alone cannot establish employment or demand. |
| Labour and Welfare Bureau manpower projections and University Grants Committee graduate salaries | Use the published projection for the stated broad group, 2025 to 2028. For the 2024/25 undergraduate field, convert mean annual salary in thousands of HKD into a monthly equivalent with `annual × 1,000 / 12`, rounded to HK$100. These describe groups across jobs. |

The 355 cards with a related pay reference are the union of cards with a named wage, a published VTC pay band, a government advertisement or a social welfare rank scale. An occupation can have several such references. The other 568 have none of these. Broad comparisons are displayed separately and never fill a missing role-level value. Survey or salary links do not imply current vacancies. Counts of references measure the coverage of this deck only.

### Joining the tables

- Use the explicit mapping in `links.csv`. For the household survey, map HK occupation major groups 1–5 to the same MOCC keys and 6, 7, 8, 9 to 9, 6, 7, 8 respectively. Check the published labels in both languages. The earnings and hours survey uses its own categories.
- A local profile, training programme, competency standard or recruitment example is a pointer for further reading. It cannot establish the qualifications or pay of every person in a profession. Labour Department scheme references retain the published occupation code and page as a lookup.
- The on-screen short titles and task examples are editorial teaching text. Match the underlying SOC, task ID and US source text to see what was adapted. US O*NET scores stay in their original scales. Up to three subjects are suggested from mapped knowledge ratings of at least 3/5. They have no admissions or registration status.
- The hybrid report uses `round(100 × w × (1 − √((1 − r) / 2)))` for interest similarity. In Hybrid 2, r correlates the occupation profile with six order scores. Compare each unrounded preference index with each of the five others. Divide each signed gap by 8, clamp to [−1, 1] and average. The factor w reflects coverage, spread and consistency. See the [bilingual scoring example](../../public/education/hybrid.html). Weight interests 70, work preferences 15 and subject or skill overlap 15. Omit unavailable components and divide by the sum of the remaining weights. Subject overlap is the percentage of the shorter list in common. Flat or insufficient answers lead to unranked exploration without percentages. Pay, employment, credentials and free text have no weight in hybrid mode. [Scoring code](../../src/engine/aiEngine.ts).
- 混合探索第二版按六項興趣的相對次序與職業興趣分布計算相似度，再按作答覆蓋、差異和一致性調整。興趣、工作偏好和科目或技能分別佔 70、15、15。回答不足或沒有清晰偏好時只提供探索例子。相似度不代表能力或獲聘機會。

### Keeping downloads in sync

The generated files are `src/data/careers_oss.json`, `src/data/hk.json` and the two CSVs. The [bilingual workbook](../../public/education/HKHC-923-References.xlsx) is a separately reviewed snapshot. When data changes, refresh the workbook and check the 923 card IDs, source links, units, blank cells, formula results and English/Chinese totals. Inspect samples in a spreadsheet application. Only then update the three SHA-256 values in `reference-edition.json`. Run `npm run verify` again. Updating the checksums without reviewing the workbook can conceal stale numbers.

每次更新，請核對來源日期、原表職稱、涵蓋對象、幣值及單位。切勿把行業人數當作單一職位的人數，亦不要把日薪自行換算成月薪。興趣配對分數由本程式計算，不能用來預測求職成功率。更新資料後必須重新核對試算表、列印版及離線版。
