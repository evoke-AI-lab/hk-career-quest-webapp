import { ui } from "../../lib/i18n";
import { useEffect, useRef } from "react";
import { BookOpen, Code2, FileDown, PanelsTopLeft, SwatchBook, X } from "lucide-react";
import { hasMiniIp } from "../engine/aiEngine.ts";
import type { Lang } from "../types/career.ts";
import { ReferenceDownloads } from "./HongKongPanel";
import { acknowledgement, creator, educationTerms, hollandCode, reprint } from "../utils/education.ts";
import licence from "../../LICENSE?raw";
import "./education.css";

interface LicensePrivacyModalProps {
  open: boolean;
  quizHelp: boolean;
  individual: boolean;
  wordsOnly: boolean;
  setWordsOnly: (v:boolean)=>void;
  lang: Lang;
  onClose: () => void;
}

import bundledFiles from "../data/downloads.json";

const resources = [
  { file: "Five-Cards.html", icon: PanelsTopLeft, en: "Compare five cards", tc: "中英對照五張卡" },
  { file: "Six-Colours.html", icon: SwatchBook, en: "Explore six textures", tc: "六款職業興趣底紋" },
  { file: "HKHC-5.pdf", icon: FileDown, en: "Print five sample cards", tc: "列印五張樣本卡" },
];

export function LicensePrivacyModal({ open, lang, onClose, quizHelp, individual, wordsOnly, setWordsOnly }: LicensePrivacyModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const files: Record<string, number> = bundledFiles;
  const tc = lang === "tc";
  const path = (location.protocol === "file:" ? "./" : import.meta.env.BASE_URL) + "education/";

  useEffect(() => {
    if (!open || !dialog.current) return;
    const modal = dialog.current;
    modal.showModal();
    return () => modal.close();
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={dialog}
      id="license-privacy-modal"
      className="education-dialog"
      aria-labelledby="lic-modal-title"
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="education-content">
        <header>
          <BookOpen size={21} aria-hidden="true" />
          <h2 id="lic-modal-title">{quizHelp ? (tc?"探索指引":"Activity help") : tc ? "教材、授權與私隱" : "Teaching materials and licences"}</h2>
          <button
            type="button"
            id="lic-close-btn"
            className="pill-btn"
            onClick={onClose}
            aria-label={tc ? "關閉" : "Close"}
          >
            <X size={17} />
          </button>
        </header>
        <div className="education-body">
          <p className="build-label">{tc ? "版本" : "Build"} · {import.meta.env.HKCQ_BUILD}</p>
          {quizHelp ? <>
            <h3>{tc ? "想像自己正在做這件事" : "Picture yourself doing the activity"}</h3>
            <p>{tc ? "假設你有機會學習，想做就選。暫時放下成績、經驗和別人的期望。"
              : "Imagine you could learn each activity. Set aside grades, experience and other people’s expectations."}</p>
            {individual ? <>
              <p>{tc ? "請按喜好逐項評分，點選或按數字鍵 1 至 7。多項活動可以同分。4「一般」表示沒有特別喜惡，會計入平均分。未能判斷可略過，該題不計分。"
                : "Tap a rating or press a number key from 1 to 7. You can give several activities the same rating. A 4 (Neutral) counts towards the average. If you can’t judge an activity, skip it and it won’t count."}</p>
              <p>{tc ? "每個方向有五項活動。每項分數只影響一個方向。每個方向至少要評分四項，才可比較職業。"
                : "Each interest has five activities. A rating only affects one interest. Rate at least four in each area to compare careers."}</p>
            </> : <><p>{tc ? "暖身時，按表情表示有多想試。兩項活動都吸引你時，想想只有一小時會先試哪一項。"
              : "In the warm-up, tap a face to show how keen you are. If you like both choices in a pair, imagine you have one free hour. What would you try first?"}</p>
            <p>{ui(lang)("pairHelp")}</p></>}
            <label className="quiz-picture-switch">
              <input id="quiz-words-only" type="checkbox" checked={wordsOnly} onChange={e=>setWordsOnly(e.target.checked)}/>
              {tc ? "只顯示活動文字" : "Show activities without pictures"}
            </label>
            <p>{tc ? "按「返回」可以改答案。重新整理或關閉分頁會清除答案。如要稍後繼續，請按「暫停」下載進度檔，再於首頁開啟。"
              : "Use Back to change a choice. Refreshing or closing this tab clears the answers. To continue later, pause, save a file and reopen it on Home."}</p>
          </> : <>
          <p className="education-credit">{creator[lang]}</p>
          <h3>{reprint[lang]}</h3>
          <p>{educationTerms[lang]}</p>
          {resources.some(({ file }) => files[file]) && (
            <div className="education-downloads">
              {resources.map(({ file, icon: Icon, ...label }) =>
                files[file] ? (
                  <a
                    key={file}
                    href={path + file}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icon size={19} aria-hidden="true" />
                    <span>{label[lang]}</span>
                    <small>
                      {file.split(".").pop()?.toUpperCase()} · {(files[file] / 1e6).toFixed(1)} MB
                    </small>
                  </a>
                ) : null,
              )}
            </div>
          )}
          <p><a href="https://github.com/evoke-AI-lab/hk-career-quest-webapp/releases" target="_blank" rel="noopener noreferrer">
            <Code2 size={16} aria-hidden /> {tc ? "程式碼及下載包（GitHub）" : "Source code and downloads on GitHub"}
          </a></p>
          <h3>{tc ? "香港職業資料" : "Hong Kong occupations"}</h3>
          <p>{tc ? "查閱每張卡的統計範圍、日期、數據表及來源連結。" : "Check the population, date, publication and original links for each card."}</p>
          <ReferenceDownloads lang={lang} />
          <h3>{hollandCode[lang]}</h3>
          <p>{acknowledgement[lang]}</p>
          <p><a href={path + "hybrid.html#" + lang} target="_blank" rel="noreferrer">
            {tc ? "探索活動的研究依據、計分方法及試行計劃" : "Research, scoring and pilot plan for the activity"}
          </a></p>
          <p>
            {tc
              ? "由外至內的三層彩色卡框依次對應三個字母。插畫背景沿用首個字母的顏色。配色參考香港輔導教師協會（HKACMGM）的生涯規劃教材。"
              : "Read the three coloured frames from the outside in. The illustration background repeats the first letter’s colour. The palette follows HKACMGM career guidance materials."}
          </p>
          <details>
            <summary>{tc ? "資料來源與鳴謝" : "Sources and acknowledgements"}</summary>
            <p>
              <a href="https://www.onetcenter.org/license_db.html" target="_blank" rel="noreferrer">
                O*NET® 31.1 Database
              </a>
              {" · "}
              <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
                CC BY 4.0
              </a>
            </p>
            <p>
              {tc
                ? "職業資料來自美國勞工部就業及培訓署（USDOL/ETA）。Starling Mind Limited 按香港情況選編、翻譯及整合資料。O*NET® 為 USDOL/ETA 的商標。該署並無核准、認可或測試有關改編。"
                : "The U.S. Department of Labor, Employment and Training Administration (USDOL/ETA) provides the occupational data and owns the O*NET® trademark. Starling Mind Limited selected, translated and grouped the data for Hong Kong. USDOL/ETA has not reviewed, tested or endorsed these changes."}
            </p>
            <p>
              <a href="https://www.censtatd.gov.hk/en/page_31.html" target="_blank" rel="noreferrer">
                {tc ? "政府統計處網站" : "Census and Statistics Department website"}
              </a>
              {" · "}
              <a href="https://data.gov.hk/en/terms-and-conditions" target="_blank" rel="noreferrer">
                DATA.GOV.HK
              </a>
            </p>
            <p>
              {tc
                ? "香港特區政府擁有政府統計處等部門原有統計資料的知識產權。其他本地資料來自職業訓練局、教育局、勞工處、勞工及福利局、社會福利署、公務員事務局、大學教育資助委員會秘書處、香港醫務委員會及香港牙醫管理委員會。職業配對及比較由本教材編輯擬定，原有機構各自保留版權。"
                : "The HKSAR Government owns the original Census and Statistics Department and other government statistics. Other local sources include the Vocational Training Council, Education Bureau, Labour Department, Labour and Welfare Bureau, Social Welfare Department, Civil Service Bureau, University Grants Committee Secretariat, Medical Council of Hong Kong and Dental Council of Hong Kong. Each source retains its rights. Occupational comparisons are editorial choices."}
            </p>
            {hasMiniIp && (
              <p>
                {tc
                  ? "本機另備 30 題活動，取材自 USDOL/ETA 的 O*NET® Mini Interest Profiler，加入翻譯及配對題。教育版原始碼套件不含此題庫。"
                  : "The optional 30-item activity adapts the USDOL/ETA O*NET® Mini Interest Profiler with translations and follow-up choices. Its question bank is excluded from the education download. "}
                <a
                  href="https://www.onetcenter.org/license_toolsdev.html"
                  target="_blank"
                  rel="noreferrer"
                >
                  O*NET® Tools Developer License
                </a>
              </p>
            )}
          </details>
          <details>
            <summary>{tc ? "開源程式碼與 MIT 授權" : "Open source and MIT licence"}</summary>
            <p>
              {tc
                ? "原創程式碼及雙語文案沿用 MIT 授權。分發時請保留以下聲明。第三方資料按各自的授權條款使用。"
                : "The original code and bilingual copy retain their MIT licence. Include the notice below when redistributing them. Third-party data retain their own terms."}
            </p>
            <pre lang="en">{licence}</pre>
          </details>
          </>}
          <details>
            <summary>{tc ? "私隱與選用 AI 功能" : "Privacy and optional AI features"}</summary>
            <p>{tc?"你可在暫停時或在報告中自行下載進度檔。檔案未經加密，只在本機讀取。要完全清除進度，請重設測驗，並刪除所有已下載的副本及清空垃圾桶內的副本。"
              :"Saving is optional. Use Pause or your report to download an unencrypted file. This app reads it on your device. To erase progress, reset the quiz and delete any copies from Downloads and Trash."}</p>
            <p>
              {tc
                ? "測驗答案與收藏保留在本頁的記憶體，重新載入後會重設。選用外部 AI 時，只會傳送這次的問題及你勾選的資料給指定供應商。請勿輸入學生姓名或其他個人資料。"
                : "Quiz answers and bookmarks stay in this page’s memory and reset on reload. Using an external AI service sends your current question and only the context you select to your chosen provider. Leave out student names and other personal details."}
            </p>
          </details>
        </div>
      </div>
    </dialog>
  );
}
