"""Produce two user-facing CSVs with click-through references and explicit units."""

import csv
from io import StringIO
from hk import FILES

INDEX = "https://www.censtatd.gov.hk/FileManager/EN/699/ISCO-08_CodeList.pdf"
CSB = "hk-csb-csb-gov-vacancies"


def field(v, lang):
    return v.get(lang, "") if v else ""


def links(m, lang):
    edb, esls, sector = m.get("edb"), m.get("esls"), m.get("sector")
    vtc = "https://manpower-survey.vtc.edu.hk" + ("/tc" if lang == "tc" else "") + "/industry/"
    return [
        f"https://lifeplanning.edb.gov.hk/{lang}/career/career-information/" + edb if edb else "",
        esls["code"] if esls else "",
        (
            (
                "https://www.labour.gov.hk/common/public/pdf/sld/ESLS_LCP%28"
                + ("Chi" if lang == "tc" else "Eng")
                + "%29.pdf#page="
                + str(esls[lang])
            )
            if esls
            else ""
        ),
        vtc + sector + ("" if sector == "accountancy" else "/jobs") if sector else "",
    ]


def export(cards, hk, save):
    headers = {
        "en": (
            "Card|Occupation|繁體中文|US O*NET-SOC|US reference occupation|O*NET 31.1 link|Holland Code|R|I|A|S|E|C|"
            "Essential skill ratings available|HK comparison status|Editorial HK family code|Comparison family|Index of occupation codes|"
            "GHS MOCC table key|Broad HK group (excluding FDHs)|Group median earnings HKD/month Q3 2026|Group median HKD/month Q3 2021|"
            "Nominal change % over 5 years|Group median hours in previous 7 days Q3 2026|Group employed thousands Q3 2026|Group employed thousands Q3 2021|"
            "Change in group employment %|C&SD earnings|C&SD hours|C&SD employment|"
            "AEHS group (full-time employees)|Monthly wage P25 HKD May-Jun 2025|P50 HKD|P75 HKD|C&SD wage distribution|"
            "Selected role/trade code|Comparison role/trade|Scope|Survey month|Mean HKD/month|Mean HKD/day|C&SD named example|"
            "CSB job ID|Published|Advertised post|Department|This advert minimum HKD/month|CSB archive|"
            "Count population|Period|Count (registrations or teachers)|Count code|Count source|Related EDB profile|Labour Department ESLS reference post ID|"
            "ESLS guide (scheme only)|VTC related sector survey|"
            "VTC job group ID|VTC industry|VTC sector|Survey date|Related VTC job group|Headcount in survey group|Reported vacancies on survey date|"
            "Most common pay band lower HKD|Upper HKD|Share of reported distribution in modal band %|VTC job list|VTC report (EN, pay table if used)|Source credit|Checked"
        ),
        "tc": (
            "卡號|English|職業|美國 O*NET-SOC|美國參考職業|O*NET 31.1 連結|霍蘭德職業興趣代碼|R|I|A|S|E|C|"
            "有基本技能評分|香港參考狀況|編輯配對的香港職業編碼|參考職類|職業編碼索引|"
            "綜合住戶統計調查 MOCC 表鍵|香港大組別（不包括外籍家庭傭工）|2026年第三季組別每月就業收入中位數（港元）|2021年第三季組別月入中位數（港元）|"
            "五年名義變動百分比|2026年第三季組別過去七天工作時數中位數|2026年第三季組別就業人數（千人）|2021年第三季組別就業人數（千人）|"
            "組別就業人數變動百分比|政府統計處收入表|政府統計處工時表|政府統計處就業人數表|"
            "收入及工時按年統計調查組別（全職僱員）|2025年5至6月每月工資第25百分位數（港元）|第50百分位數（港元）|第75百分位數（港元）|工資分布表|"
            "選定職位或工種編碼|參考職位或工種|統計範圍|參考月份|平均月薪（港元）|平均日薪（港元）|政府統計處職位或工種表|"
            "政府招聘職位編號|刊登日期|招聘職位|部門|該則廣告所列月薪下限（港元）|招聘廣告存檔|"
            "點算對象|時期|人數（註冊人員或教師）|人數表編碼|人數來源|教育局相關職業介紹|勞工處補充勞工優化計劃參考職位編號|"
            "常見職位表（計劃專用）|職訓局相關行業調查|"
            "職訓局職務組別編號|職訓局行業|細分行業|調查參考日期|相關職務組別|調查組別人數|調查當時的空缺|"
            "最常見薪酬組別下限（港元）|上限（港元）|該薪酬組別佔比（%）|職訓局職務列表|職訓局英文報告（如有薪酬則連至相關頁）|來源及版權|核對日期"
        ),
    }
    for lang, header in headers.items():
        tc = lang == "tc"
        header += (
            "|卡面示例|工作例子一|O*NET 任務編號一|工作例子二|O*NET 任務編號二|工作例子三|O*NET 任務編號三|資料庫版本|授權"
            if tc
            else "|Illustrative scene|Example 1|O*NET task ID 1|Example 2|O*NET task ID 2|Example 3|O*NET task ID 3|Source edition|Licence"
        )
        header += (
            "|編輯選配的行業例子|行業統計範圍|行業時期|統計單位|單位數目|涵蓋範圍內就業人數（非該職位）|當時空缺數目（非該職位）|行業表"
            if tc
            else "|Illustrative industry|Industry coverage|Industry period|Unit|Establishments or sites (estimate)|Persons engaged in scope, all roles|Vacancies in scope, all roles|Industry table"
        )
        header += (
            "|職訓局人數口徑|職訓局空缺口徑|參考職位平均每日正常工時|參考職位平均每月標準工作日數"
            if tc
            else "|VTC headcount unit|VTC vacancy unit|Selected job mean normal hours per day|Selected job mean standard working days per month"
        )
        header += (
            "|職訓局薪酬單位|薪酬分布涵蓋人數|聘用範圍|建造業附錄職務編號|建造業就業人數表"
            if tc
            else "|VTC pay unit|Headcount in pay table|Pay distribution coverage|Construction job code|Construction workforce table"
        )
        header += (
            "|職訓局調查級別|其他人數的統計範圍|其他人數|計算空缺率所用僱員人數|調查當時的空缺率（%）|職訓局中文版或雙語報告|另一語言的職務原名"
            if tc
            else "|VTC survey level|Additional count scope|Additional count|Employment base for vacancy rate|Vacancy rate at survey %|VTC Chinese or bilingual report|Source title in other language"
        )
        header += "|職訓局組別簡稱（如有）" if tc else "|Short survey group label if edited"
        header += "|參考行業簡稱（如有）" if tc else "|Short industry label if edited"
        for i in (1, 2):
            header += (
                f"|本地資料 {i}|香港背景 {i}|出處 {i}"
                if tc
                else f"|Local reference {i}|Hong Kong context {i}|Source {i}"
            )
        header += (
            "|教育局參考職稱|職訓局職業資料庫參考職稱|職業資料庫連結|社署非政府機構參考職級|薪級表|起薪點|中點薪級|頂薪點|起薪點港元|中點薪級港元|頂薪點港元|薪級日期|適用範圍|社署出處|公務員事務局薪級對照"
            if tc
            else "|Related EDB title|Related VTC Occupation Dictionary title|VTC Occupation Dictionary|SWD NGO reference rank|Scale|First point|Mid point|Last point|First HKD|Mid HKD|Last HKD|Scale effective|Scope of pay scale|SWD reference|CSB pay point check"
        )
        header += (
            "|相關培訓範疇示例（編輯選配）|資歷架構行業能力標準"
            if tc
            else "|Related skills area chosen by editors|HKQF industry standards"
        )
        header += (
            "|專科名冊機構|專科名稱|專科統計日期|名冊註冊人數（非在職人數）|專科名冊統計出處"
            if tc
            else "|Specialist register authority|Registered specialty|Specialty reference date|Specialist register count (not employment)|Specialty statistics"
        )

        def table(t):
            return f"https://www.censtatd.gov.hk/{lang}/web_table.html?id={t}"

        output = StringIO(newline="")
        writer = csv.writer(output, lineterminator="\r\n")
        writer.writerow(header.split("|"))
        for c in cards:
            m = c["hk"]
            fam = hk["family"].get(m.get("family"), {})
            g = hk["groups"].get(fam.get("group"), {})
            w = hk["ranges"].get(g.get("range"), {})
            month = hk["monthly"].get(m.get("monthly"), {})
            day = hk["daily"].get(m.get("daily"), {})
            job = hk["posts"].get(m.get("post"), {})
            register = hk["counts"].get(m.get("count"), {})
            edu = register.get("series") == "edb"
            example = hk["examples"].get(m.get("survey"), {})
            survey = hk["surveys"].get(example.get("sector"), {})
            band = example.get("band", {})
            reports = survey.get("report", "") + ("#page=" + str(band["pdfPage"]) if band else "")
            link = ""
            if example:
                page = example["page"]
                link = (
                    "https://manpower-survey.vtc.edu.hk"
                    + ("/tc" if tc else "")
                    + "/industry/"
                    + example["sector"]
                    + "/jobs"
                    + ("/page" + str(page) if page > 1 else "")
                )
            status = (
                (
                    "大組別參考，並非個別職位薪酬"
                    if tc
                    else "Broad comparison only. No inferred job salary."
                )
                if g
                else ("未配對本地組別" if tc else "No local comparison assigned")
            )
            credit = (
                "香港特區政府擁有政府統計處網站統計資料的知識產權。美國 O*NET 31.1 改編自 USDOL/ETA，CC BY 4.0。配對由 Starling Mind Limited 編製。"
                if tc
                else "C&SD website statistical information © HKSAR Government. O*NET 31.1 adapted from USDOL/ETA under CC BY 4.0. Links selected by Starling Mind Limited."
            )
            row = [
                "HKHC %03d" % c["id"],
                c["title_en"],
                c["title_tc"],
                c["soc"],
                c["onet_title"],
                c["urls"]["onet"],
                c["riasec_top3"],
                *[c["riasec"][k] for k in "RIASEC"],
                ("有" if tc else "Yes") if c["skills"] else ("缺資料" if tc else "Missing"),
                status,
                m.get("family"),
                field(fam, lang),
                INDEX + "#page=" + str(fam["page"]) if fam else "",
                fam.get("group"),
                field(g, lang),
                g.get("amount"),
                g.get("previous"),
                g.get("change"),
                g.get("hours"),
                g.get("employedK"),
                g.get("previousK"),
                g.get("employmentChange"),
                *[table(t) if g else "" for t in ("210-06317A", "210-06312A", "210-06308A")],
                field(w, lang),
                *w.get("quartiles", ["", "", ""]),
                table("220-23014") if w else "",
                m.get("daily") or m.get("monthly"),
                field(day or month, lang),
                (
                    ("公共部門建築工程" if tc else "Public sector construction")
                    if day
                    else month.get("industry" + lang.title())
                ),
                "2026-09" if day else "2026-06" if month else "",
                month.get("amount"),
                day.get("amount"),
                table("220-20001" if day else "220-19013") if month or day else "",
                m.get("post"),
                job.get("date"),
                field(job, lang),
                job.get("dept" + lang.title()),
                job.get("amount"),
                job.get("archive" + lang.title()),
                field(register, lang),
                ("2025/26" if edu else "2025-12") if register else "",
                register.get("count"),
                m.get("count"),
                (
                    (FILES["teacher-" + lang + ".csv"]["url"] if edu else table("930-92082"))
                    if register
                    else ""
                ),
                *links(m, lang),
                m.get("survey"),
                field(survey, lang),
                example.get("sub" + lang.title()),
                survey.get("date"),
                field(example, lang),
                example.get("staff"),
                example.get("vacancies"),
                band.get("low"),
                band.get("high"),
                band.get("share"),
                link,
                reports,
                credit + (" VTC · 職業訓練局人力調查。" if tc else " VTC Manpower Surveys."),
                "2026-12-23",
            ]
            row.append(c["hook_" + lang])
            for q, t in zip(c["quests_" + lang], c["tasks"], strict=True):
                row.extend([q, t["id"]])
            row.extend(["O*NET 31.1 (US)", "https://creativecommons.org/licenses/by/4.0/"])
            setting = hk["workplaces"].get(m.get("workplace"))
            if setting:
                scope = (
                    ("地盤工人" if tc else "Manual site workers")
                    if setting["sites"]
                    else ("調查涵蓋的行業" if tc else "Surveyed industries")
                )
                units = (
                    ("地盤" if tc else "Sites")
                    if setting["sites"]
                    else ("機構單位" if tc else "Establishments")
                )
                annual = setting["period"] == "2025"
                when = (
                    ("2025 年四季平均，捨入至十位" if tc else "2025 four-quarter average, nearest ten")
                    if annual
                    else setting["period"]
                )

                def show(value):
                    return value if value is not None else ("保密" if tc else "Withheld")

                row.extend(
                    [
                        field(setting, lang),
                        scope + ("（公務員除外）" if tc else ", excluding civil service"),
                        when,
                        units,
                        show(setting["units"]),
                        setting["people"],
                        show(setting["vacancies"]),
                        table(setting["table"]),
                    ]
                )
            else:
                row.extend([""] * 8)
            row.extend(
                [
                    example.get("unit" + lang.title()),
                    example.get("vacancy" + lang.title()),
                    month.get("hours"),
                    month.get("days"),
                ]
            )
            if band:
                daily = band.get("unit") == "day"
                direct = band.get("direct")
                scope = (
                    ("直接聘用的全職僱員" if tc else "Direct full-time employees")
                    if direct
                    else (
                        ("僱員" if tc else "Employees")
                        if example["sector"] in ("maritime-services", "insurance")
                        else ("全職僱員" if tc else "Full-time employees")
                    )
                )
                row.extend(
                    [
                        ("日薪" if tc else "day") if daily else ("月薪" if tc else "month"),
                        direct or example["staff"],
                        scope,
                        band.get("jobCode"),
                        survey["report"] + "#page=" + str(band["employeesPage"]) if direct else "",
                    ]
                )
            else:
                row.extend([""] * 5)
            tc_report = survey.get("reportTc", "") + ("#page=" + str(band["pdfPageTc"]) if band else "")
            row.extend(
                [
                    example.get("level" + lang.title()),
                    example.get("other" + lang.title()),
                    example.get("other"),
                    example.get("base"),
                    example.get("rate"),
                    tc_report,
                    example.get("en" if tc else "tc"),
                ]
            )
            row.append(example.get("short", {}).get(lang))
            row.append(((setting or {}).get("short") or {}).get(lang))
            for key in m.get("guides", []):
                item = hk["guides"][key]
                row.extend([item[lang], item["note" + lang.title()], item["url" + lang.title()]])
            row.extend([""] * 3 * (2 - len(m.get("guides", []))))
            profile = m.get("dictionary")
            row.extend(
                [
                    field(hk["profiles"].get(m.get("edb")), lang),
                    field(hk["profiles"].get(profile), lang),
                    (
                        (
                            "https://occupation-dictionary.vtc.edu.hk/"
                            + ("tc/" if tc else "")
                            + "occupation/"
                            + profile
                        )
                        if profile
                        else ""
                    ),
                ]
            )
            rank = hk["ranks"].get(m.get("rank"))
            if rank:
                code = "43" if rank["scale"] == "MOD" else "42"
                csb = "tc_chi" if tc else "english"
                row.extend(
                    [
                        rank[lang],
                        rank["scale"],
                        *rank["points"],
                        *rank["amounts"],
                        "2026-04-01",
                        (
                            "適用於按傳統模式受資助的非政府機構。整筆撥款機構僅供參考。"
                            if tc
                            else "NGOs on conventional SWD subvention where applicable. General reference only under the Lump Sum Grant."
                        ),
                        FILES[f"swd/{lang}.pdf"]["url"] + "#page=" + str(rank["page"]),
                        FILES[f"swd/{code}-{csb}.html"]["url"],
                    ]
                )
            else:
                row.extend([""] * 12)
            area = m.get("area")
            row.extend(
                [
                    field(hk["areas"].get(area), lang),
                    f"https://www.hkqf.gov.hk/{area}/{lang}/scs" if area else "",
                ]
            )
            spec = hk["specialists"].get(m.get("specialist"))
            if spec:
                row.extend(
                    [
                        spec["board"],
                        spec[lang],
                        str(spec["year"]) + "-12-31",
                        spec["count"],
                        spec["url" + lang.title()],
                    ]
                )
            else:
                row.extend([""] * 5)
            if len(row) != len(header.split("|")):
                raise ValueError("ledger header mismatch")
            if any(isinstance(v, str) and v.lstrip().startswith(("=", "+", "-", "@")) for v in row):
                raise ValueError("unsafe spreadsheet text")
            writer.writerow(row)
        save(f"HKHC-sources-{lang}.csv", output.getvalue().encode("utf-8-sig"))
