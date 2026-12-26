import { Download, ExternalLink } from "lucide-react";
import type { CareerCard, Lang } from "../types/career";
import { ngoScaleURL, csbScaleURL, bandLabel, payScope, surveyGroup, surveyURL, csvURL, referenceBookURL, govData, hkFacts, indexURL, localLinks, lwb, money, number, overall, persons, signed, table, ugc } from "../utils/hongKong";

export function ReferenceDownloads({ lang }: { lang: Lang }) {
  const tc = lang === "tc";
  return <div className="hk-links">
    <a className="hk-link" href={referenceBookURL()} download>
      <Download size={15} aria-hidden />
      {tc ? "下載雙語數據及計算表（Excel）" : "Bilingual data and calculations (Excel)"}
    </a>
    <a className="hk-link" href={csvURL(lang)} download>
      <Download size={15} aria-hidden />
      {tc ? "下載全部 923 張卡的來源（CSV）" : "Sources for all 923 cards (CSV)"}
    </a>
  </div>;
}

export function SourceLink({ href, label }: { href: string; label: string }) {
  return <a className="hk-link" href={href} target="_blank" rel="noopener noreferrer">
    <span>{label}</span><ExternalLink size={13} aria-hidden />
  </a>;
}

function RecordRow({ title, detail, measure, figure, url, cite }: {
  title: string; detail: string; measure: string; figure: string; url: string; cite: string;
}) {
  return <div className="hk-record">
    <div>
      <strong>{title}</strong>
      <p>{detail}</p>
      <SourceLink href={url} label={cite} />
    </div>
    <div className="hk-number tnum"><b>{figure}</b><span>{measure}</span></div>
  </div>;
}

export function ContextTables({ lang }: { lang: Lang }) {
  const tc = lang === "tc";
  return <>
    <details className="hk-details">
      <summary>{tc ? "全港人力需求推算 · 2025 至 2028 年" : "Hong Kong manpower projections · 2025–28"}</summary>
      <p>{tc
        ? "勞工及福利局按五個大組別推算所需人數。這些組別與上面的統計分類有別，不能推斷個別工種的空缺或短缺。"
        : "The Labour and Welfare Bureau projects manpower requirements across five broad groups. Its categories differ from the survey groups. These projections cannot tell us about vacancies or shortages in a particular job."}</p>
      <div className="hk-x" tabIndex={0}>
        <table>
          <thead><tr><th>{tc ? "職業組別" : "Occupation group"}</th><th>{tc ? "2025 實際" : "2025 actual"}</th><th>{tc ? "2028 推算" : "2028 projected"}</th><th>{tc ? "推算每年變動" : "Projected annual change"}</th></tr></thead>
          <tbody>{lwb.map(r => <tr key={r.en}><th scope="row">{r[lang]}</th><td>{number(r.actual)}</td><td>{number(r.projected)}</td><td>{signed(r.annual)}</td></tr>)}</tbody>
        </table>
      </div>
      <SourceLink href={govData("hk-censtatd-tablechart-b1050016", lang)} label={tc ? "勞工及福利局 · 人力推算統計報告，表 4" : "LWB · Manpower projections, table 4"} />
    </details>
    <details className="hk-details">
      <summary>{tc ? "按學科劃分的畢業生收入 · 2024/25" : "Graduate salaries by area of study · 2024/25"}</summary>
      <p>{tc
        ? "只涵蓋修畢教資會資助全日制學士學位課程並已全職就業的畢業生。月均參考值由該學科平均年薪除以 12，再四捨五入至百元。學科平均數不能用作個別職業的起薪點。"
        : "These graduates completed full-time UGC-funded undergraduate programmes and were working full time. We divide the published mean annual salary for each field by 12 and round to HK$100. This does not establish starting pay for any one job."}</p>
      <div className="hk-x" tabIndex={0}>
        <table>
          <thead><tr><th>{tc ? "學科類別" : "Field of study"}</th><th>{tc ? "平均年薪" : "Mean annual"}</th><th>{tc ? "折算每月約" : "Monthly equiv."}</th></tr></thead>
          <tbody>{ugc.map(r => <tr key={r.en}><th scope="row">{r[lang]}</th><td>{money(r.annualK * 1000)}</td><td>≈ {money(r.monthly)}</td></tr>)}</tbody>
        </table>
      </div>
      <SourceLink href={govData("hk-ugc-ugc-average-annual-salaries-graduates", lang)} label={tc ? "大學教育資助委員會 · 畢業生平均年薪" : "UGC · Average annual salaries of graduates"} />
    </details>
  </>;
}

function IndustryExample({ card, lang }: { card: CareerCard; lang: Lang }) {
  const { workplace } = hkFacts(card);
  if (!workplace) return null;
  const tc = lang === "tc";
  const annual = workplace.period === "2025";
  const when = annual ? tc ? "2025 年平均" : "2025 average" : tc ? "2026 年 9 月" : "Sep 2026";
  const show = (value: number | string | null) => typeof value === "number" ? number(value)
    : value === "<10" ? "< 10" : tc ? "保密" : "Withheld";
  return <section className="hk-survey">
    <div className="hk-date">{tc ? "香港行業例子" : "One Hong Kong industry to explore"} · {when}</div>
    <h4>{workplace[lang]}</h4>
    <div className="hk-quartiles">
      <div>
        <span>{workplace.sites ? tc ? "地盤工人" : "Manual site workers" : tc ? "各職位合計就業人數" : "People across all roles"}</span>
        <b className="tnum">{number(workplace.people)}</b>
      </div>
      <div>
        <span>{workplace.sites ? tc ? "地盤數目" : "Sites" : tc ? "機構單位" : "Establishments"}</span>
        <b className="tnum">{show(workplace.units)}</b>
      </div>
      <div>
        <span>{tc ? "當時空缺總數" : "Total vacancies then"}</span>
        <b className="tnum">{show(workplace.vacancies)}</b>
      </div>
    </div>
    <p>{tc ? "這是編輯選配的行業例子。數字涵蓋調查範圍內的各類職位，公務員除外，不能據此推算本職位的人數或空缺。"
      : "We chose this industry as an example. Counts cover all roles in the survey’s scope, excluding the civil service. They cannot tell us how many people hold this particular job or how many openings it has."}
      {annual && (tc ? " 數字為全年四季平均，捨入至十位。細分行業的估計誤差可能較大。"
        : " Figures are four-quarter averages rounded to the nearest ten. Estimates for small industries can be imprecise.")}</p>
    <SourceLink href={table(workplace.table,lang)} label={(tc ? "政府統計處 · " : "C&SD · ") + workplace.table} />
  </section>;
}

export function HongKongPanel({ card, lang }: { card: CareerCard; lang: Lang }) {
  const tc = lang === "tc";
  const { family, group, monthly, daily, count, specialist, post, range, job, survey, guides, rank } = hkFacts(card);
  const school = count?.series === "edb";
  const links = localLinks(card, lang);
  const csd = tc ? "政府統計處" : "C&SD";
  const cite = (id: string) => ({ url: table(id, lang), cite: `${csd} · ${id}` });
  return <div className="hk-panel">
    <section>
      <h3>{tc ? "香港職位參考" : "Hong Kong references"}</h3>
      {guides?.map(item => <div key={item.urlEn} className="hk-guide-note">
        <p>{tc ? item.noteTc : item.noteEn}</p>
        <SourceLink href={tc ? item.urlTc : item.urlEn} label={item[lang]} />
      </div>)}
      {(monthly || daily || post || count || job || rank) ? <p>{tc
        ? "以下是編輯選取的相關職位或專業。請核對原職稱、行業及統計範圍，實際職責及入職條件可能不同。"
        : "Check the source title and scope below. These are related examples selected by the editors. Duties and entry requirements may differ."}</p>
        : <p>{tc ? "本卡沒有足夠資料估算此職位在香港的一般薪酬。" : "The available information does not establish a typical Hong Kong salary for this job."}</p>}
      {monthly && <RecordRow title={monthly[lang]} detail={tc
          ? `2026 年 6 月 · ${monthly.industryTc}。平均每日正常工時 ${monthly.hours} 小時，每月平均標準工作日數 ${monthly.days} 天。`
          : `June 2026 · ${monthly.industryEn}. The job averaged ${monthly.hours} normal hours a day and ${monthly.days} standard workdays a month.`}
        measure={tc ? "平均月薪" : "Mean monthly salary"} figure={money(monthly.amount)} {...cite("220-19013")} />}
      {daily && <RecordRow title={daily[lang]} detail={tc ? "2026 年 9 月 · 僅限公共部門建築工程" : "September 2026 · Public sector construction projects only"}
        measure={tc ? "平均日薪" : "Mean daily wage"} figure={money(daily.amount)} {...cite("220-20001")} />}
      {job && survey && <div className="hk-survey">
        <div className="hk-date">{tc ? "職訓局人力調查" : "VTC Manpower Survey"} · {survey.date}</div>
        <h4>{surveyGroup(job,lang)}</h4>
        <p>{[survey[lang], tc ? job.subTc : job.subEn, tc ? job.levelTc : job.levelEn].filter(Boolean).join(" · ")}</p>
        {card.hk.survey === "25645" && <p>{tc
          ? "調查編號 260 的中英文職稱不同，數字涵蓋整組職務。"
          : "The two source titles differ for survey job 260. Figures cover the whole group."} {job.en} · {job.tc}</p>}
        <div className="hk-quartiles">
          {job.band && <div>
            <span>{job.band.unit === "day"
              ? tc ? "最常見平均日薪組別" : "Most common daily wage band"
              : tc ? "最常見月均薪酬組別" : "Most common monthly pay band"}</span>
            <b className="tnum">{bandLabel(job.band)}</b>
            <small>{tc ? `佔薪酬分布 ${job.band.share}%` : `${job.band.share}% of the pay distribution`}</small>
          </div>}
          <div>
            <span>{tc ? job.unitTc : job.unitEn}</span>
            <b className="tnum">{number(job.staff)}</b>
          </div>
          {job.vacancies !== null && <div>
            <span>{tc ? "當時" + job.vacancyTc : job.vacancyEn + " then"}</span>
            <b className="tnum">{number(job.vacancies)}</b>
            {job.rate && <small>{tc ? `空缺率 ${job.rate}%` : `${job.rate}% vacancy rate`}</small>}
          </div>}
          {job.other && <div>
            <span>{tc ? job.otherTc : job.otherEn}</span>
            <b className="tnum">{number(job.other)}</b>
          </div>}
        </div>
        {job.vacancies !== null && job.rate && job.base && <details className="hk-rate">
          <summary>{tc ? "當時的空缺率怎樣計算？" : "How was the vacancy rate calculated?"}</summary>
          <p>{tc ? "空缺 ÷（僱員人數 ＋ 空缺）" : "Vacancies ÷ (employees + vacancies)"}
            {" · "}{number(job.vacancies)} ÷ ({number(job.base)} + {number(job.vacancies)}) × 100% ≈ {job.rate}%</p>
          <p>{tc ? "比率按原表精度四捨五入，不能預測現時獲聘機會。" : "Rounded as published. This historical rate cannot predict an applicant’s chance of being hired."}
            {job.sector === "maritime-services" && (tc ? " 海事服務業的計算涵蓋本港及非本港僱員。" : " Maritime figures use the combined HK and non-HK employee count.")}</p>
        </details>}
        {job.band && <p>{tc
          ? `薪酬表列有 ${number(job.band.direct ?? job.staff)} 名${payScope(job,lang)}。上方顯示已呈報薪酬中佔比最高的組別。${job.band.direct ? "薪酬統計不包括分包商僱員及自僱人士。" : ""}個人起薪可能不同。`
          : `The pay table lists ${number(job.band.direct ?? job.staff)} ${payScope(job,lang)}. This band had the largest share of reported pay. ${job.band.direct ? "The pay figures exclude subcontractors’ staff and self-employed workers. " : ""}Starting pay can differ.`}</p>}
        <p>{tc ? "人數和空缺只反映調查當日該行業的相關職務組別。" : "Headcounts and vacancies refer to this job group in the named industry on the survey date."}</p>
        {job.staff < 20 && <p>{tc ? "該職務組別人數很少，請小心解讀。" : "This is a very small group. Interpret its headcount with care."}</p>}
        <div className="hk-links">
          <SourceLink href={surveyURL(job,lang)} label={tc ? `職務列表 · 第 ${job.page} 頁` : `Job list · page ${job.page}`} />
          {job.band?.jobCode && <SourceLink href={survey.report+"#page="+job.band.employeesPage}
            label={tc ? `人數表 · 職務 ${job.band.jobCode}` : `Staff table · job ${job.band.jobCode}`} />}
          {job.band && <SourceLink href={tc ? survey.reportTc+"#page="+job.band.pdfPageTc : survey.report+"#page="+job.band.pdfPage}
            label={tc ? `薪酬表 · PDF 第 ${job.band.pdfPageTc} 頁` : `Pay table · PDF page ${job.band.pdfPage}`} />}
          {job.band && tc && survey.reportTc !== survey.report && <SourceLink href={survey.report+"#page="+job.band.pdfPage} label={`英文原表 · 第 ${job.band.pdfPage} 頁`} />}
          {!job.band && <SourceLink href={tc ? survey.reportTc : survey.report} label={tc ? "職訓局報告" : "VTC report"} />}
        </div>
      </div>}
      {post && <RecordRow title={post[lang]}
        detail={(tc ? post.deptTc : post.deptEn) + " · " + post.date + (tc ? " 刊登。僅代表該次招聘，職位可能已截止申請。" : " · One historical offer. Applications may have closed.")}
        measure={tc ? "該次招聘月薪下限" : "Advertised minimum / mo"} figure={money(post.amount)}
        url={tc ? post.archiveTc : post.archiveEn} cite={(tc ? "政府招聘存檔 · 在 JSON 搜尋 jobid " : "Govt archive · Find jobid in JSON ") + card.hk.post} />}
      {specialist && <RecordRow title={specialist[lang]}
        detail={tc ? `截至 ${specialist.year} 年 12 月 31 日，該專科名冊的註冊人數。這項數字不反映在職人數或空缺。`
          : `Entries in this specialty on 31 December ${specialist.year}. Registration alone cannot establish how many people are working or how many posts are available.`}
        measure={tc ? "專科名冊人數" : "Specialist register"} figure={number(specialist.count)}
        url={tc ? specialist.urlTc : specialist.urlEn}
        cite={specialist.board === "DCHK" ? tc ? "香港牙醫管理委員會 · 2022 年報第 7.7 節（英文）" : "Dental Council of Hong Kong · 2022, section 7.7"
          : tc ? "香港醫務委員會 · 2025 年報表 10" : "Medical Council of Hong Kong · 2025, table 10"} />}
      {count && <RecordRow title={count[lang]}
        detail={school ? tc ? "2025/26 學年 · 該類學校的教師總人數" : "2025/26 · All teachers in the given school category"
          : tc ? "2025 年底 · 該專業的註冊人數，涵蓋不同職務及就業狀況。" : "End of 2025 · Registered in the specified profession, across roles and employment statuses."}
        measure={school ? tc ? "教師" : "Teachers" : tc ? "註冊人數" : "On register"} figure={number(count.count)}
        {...(school ? { url: govData("hk-edb-figustat-num-tea-edu-ins-sex", lang), cite: tc ? "教育局 · 教師人數" : "EDB · Teacher numbers" } : cite("930-92082"))} />}
      {rank && <section className="hk-survey hk-scale">
        <div className="hk-date">{tc ? "社署 · 非政府機構薪級例子 · 2026 年 4 月起" : "SWD · NGO pay scale example · From April 2026"}</div>
        <h4>{rank[lang]} · {rank.scale === "MOD" ? tc ? "第一標準薪級表" : "Model Scale 1" : tc ? "總薪級表" : "Master Pay Scale"}</h4>
        <div className="hk-quartiles">{rank.points.map((point,i) => <div key={point}>
          <span>{(tc ? ["起薪點","中點薪級","頂薪點"] : ["First point","Mid point","Last point"])[i]} {point}</span>
          <b className="tnum">{money(rank.amounts[i])}</b>
        </div>)}</div>
        <p>{tc ? "這是按社會福利署列出的職級薪點查得的月薪，適用於按傳統模式受資助的相關機構。對整筆撥款機構只供參考。中點薪級並非市場薪酬中位數。"
          : "The Social Welfare Department lists these monthly pay points for applicable posts under conventional subvention. NGOs receiving the Lump Sum Grant use them for reference only. The midpoint is a step on the pay scale."}</p>
        <div className="hk-links">
          <SourceLink href={ngoScaleURL(lang,rank.page)} label={tc ? "社署 · 非政府機構一般職位之薪級" : "SWD · Salary scale of common posts"} />
          <SourceLink href={csbScaleURL(lang,rank.scale)} label={tc ? "公務員事務局 · 核對薪點" : "CSB · Check the pay points"} />
        </div>
      </section>}
      {links.length > 0 && <div className="hk-lookup">
        <h4>{tc ? "查閱相關本地職務" : "Explore related roles in Hong Kong"}</h4>
        <p>{tc ? "以下連結沿用來源的職稱，可比較職責及入職條件。相關職位的職級、執業資格及待遇可能有別。"
          : "Follow the source titles to compare duties and entry routes. These roles may differ in seniority, registration requirements and pay."}</p>
        <div className="hk-links">{links.map(l => <SourceLink key={l.url} href={l.url} label={l.label} />)}</div>
      </div>}
      {card.hk.esls && <p>{tc ? "勞工處的職位要求及工資只適用於該計劃。" : "The Labour Department’s job criteria and wages apply to that scheme only."}</p>}
    </section>
    <IndustryExample card={card} lang={lang} />
    {family && group ? <>
      <section className="hk-context">
        <h3>{tc ? "香港職業組別" : "Hong Kong comparison group"} · {group[lang]}</h3>
        <p>{tc
          ? "編輯按工作內容選配最接近的香港分類。以下數據涵蓋整個大組別，不包括外籍家庭傭工，並非這份工作的薪酬或工時。"
          : "We selected a Hong Kong occupation family by comparing duties. Figures cover the whole broad group, excluding foreign domestic helpers. Individual pay and hours can differ."}</p>
        <SourceLink href={`${indexURL}#page=${family.page}`} label={`${csd} · ${card.hk.family} ${family[lang]}`} />
        <div className="hk-records">
          <RecordRow title={tc ? "每月就業收入中位數" : "Median monthly employment earnings"}
            detail={tc ? `2021 年第三季 ${money(group.previous)}。五年名義變動 ${signed(group.change)}。` : `Q3 2021 · ${money(group.previous)} · ${signed(group.change)} over five years in nominal terms.`}
            measure={tc ? "2026 年第三季" : "Q3 2026"} figure={money(group.amount)} {...cite("210-06317A")} />
          <RecordRow title={tc ? "組別就業人數" : "People employed in this group"}
            detail={tc ? `2021 年第三季約 ${persons(group.previousK)} 人。五年變動 ${signed(group.employmentChange)}。` : `Q3 2021 · ≈ ${persons(group.previousK)} · ${signed(group.employmentChange)} over five years.`}
            measure={tc ? "2026 年第三季" : "Q3 2026"} figure={"≈ " + persons(group.employedK)} {...cite("210-06308A")} />
          <RecordRow title={tc ? "工作時數中位數" : "Median hours worked"}
            detail={tc ? "受訪前 7 天內的工作時數。" : "Hours worked in the seven days before the interview."}
            measure={tc ? "2026 年第三季" : "Q3 2026"} figure={group.hours + (tc ? " 小時" : " h")} {...cite("210-06312A")} />
        </div>
        <p>{tc ? `同期全港每月就業收入中位數為 ${money(overall.amount)}（同一統計範圍）。五年變動按（2026 年第三季數值 ÷ 2021 年第三季數值 − 1）× 100% 計算，未扣除通脹。調查估計受抽樣誤差影響。`
          : `Hong Kong median in the same survey · ${money(overall.amount)}/month. Five-year change = (Q3 2026 ÷ Q3 2021 − 1) × 100%, before adjusting for inflation. Survey estimates are subject to sampling error.`}</p>
      </section>
      {range && <details className="hk-details">
        <summary>{tc ? "全職僱員每月工資分布 · 2025 年 5 至 6 月" : "Monthly wages for full-time employees · May–June 2025"}</summary>
        <p><strong>{range[lang]}</strong></p>
        <p>{tc ? "收入及工時按年統計調查採用另一套組別及工資定義。中間一半全職僱員的每月工資介乎第 25 及第 75 百分位數。" : "The Annual Earnings and Hours Survey uses different groups and a different definition of wages. The middle half of full-time employees in this group fall between the 25th and 75th percentiles."}</p>
        <div className="hk-quartiles">{range.quartiles.map((n, i) => <div key={i}><span>{tc ? `第 ${(i+1)*25} 百分位` : ["25th percentile", "Median", "75th percentile"][i]}</span><b className="tnum">{money(n)}</b></div>)}</div>
        <SourceLink href={table("220-23014", lang)} label={csd + " · 220-23014"} />
      </details>}
    </> : <section className="hk-context"><h3>{tc ? "未配對本地組別" : "No local group assigned"}</h3>
      <p>{tc ? "此卡以美國職業為例。未能確認相近的香港職務，並不表示香港一定沒有這類工作。" : "The card describes a US occupation. We could not establish a reliable comparison. This does not imply that the work is absent in Hong Kong."}</p></section>}
    <ContextTables lang={lang} />
    <footer>
      <ReferenceDownloads lang={lang} />
      <p>{tc ? "統計資料來自香港政府統計處網站，知識產權屬香港特別行政區政府。編輯配對僅供探索職業之用。" : "Statistics from the Census and Statistics Department website. The HKSAR Government owns the intellectual property in these statistics. The editorial comparisons are for career exploration."}</p>
    </footer>
  </div>;
}
