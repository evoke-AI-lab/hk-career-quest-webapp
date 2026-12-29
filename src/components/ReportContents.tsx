import { visitReportPart } from "./reportSession.ts";
import { useRef } from "react";
import { BookmarkCheck, ChartNoAxesColumn, Compass, FileDown, HandHeart, Layers, List, MessagesSquare, UsersRound, X } from "lucide-react";
import type { Lang } from "../types/career.ts";
import { ResearchLink } from "./ResearchLink.tsx";
import "./reportJourney.css";

type Props = {lang:Lang; pending:boolean; hasCareers:boolean; hasPlan:boolean; sample:boolean};

// Reuse the existing sticky header so readers can jump out of a long list
// of matches without putting another toolbar over the occupation cards.
export function ReportContents({lang,pending,hasCareers,hasPlan,sample}:Props) {
  const tc=lang==="tc";
  const sheet=useRef<HTMLDialogElement>(null);
  const sections=[
    {id:"report-cover-title",icon:FileDown,label:tc?"報告封面及下載 PDF":"Cover and PDF download"},
    ...(pending?[{id:"tie-title",icon:UsersRound,label:tc?"查看同分組合":"Explore tied interests"}]:[]),
    {id:"reflection-heading",icon:HandHeart,label:tc?"認識我的興趣":"Understand the results"},
    {id:"interest-heading",icon:ChartNoAxesColumn,label:tc?"六項興趣與作答紀錄":"Six interests and answers"},
    ...(hasPlan?[{id:"plan-heading",icon:Compass,label:tc?"首三個職業與下一步":"Top three and next steps"}]:[]),
    ...(hasCareers?[{id:"ranked-heading",icon:Layers,label:tc?"職業排名及搜尋":"Rankings and career search"}]:[]),
    {id:"report-support",icon:MessagesSquare,label:tc?"準備職涯提問":"Questions for a career coach"},
  ];
  const title=tc?"報告目錄":"Report contents";
  return <>
    <button className="report-contents" id="report-contents" type="button" aria-label={title} aria-haspopup="dialog"
      onClick={()=>sheet.current?.showModal()}><List aria-hidden="true"/><span>{tc?"目錄":"Contents"}</span></button>
    <dialog ref={sheet} className="report-contents-sheet" aria-labelledby="report-contents-title">
      <header><h2 id="report-contents-title"><BookmarkCheck size={21} aria-hidden="true"/>
        {sample?(tc?"示範報告目錄":"Sample contents"):title}</h2>
        <button type="button" onClick={()=>sheet.current?.close()} aria-label={tc?"關閉":"Close"}><X aria-hidden="true"/></button>
      </header>
      <nav aria-label={title}>
        {sections.map(({id,icon:Icon,label})=>
          <button type="button" data-section={id} key={id} onClick={()=>{
            sheet.current?.close();
            visitReportPart(id);
          }}><Icon aria-hidden="true"/>{label}</button>)}
      </nav>
      <ResearchLink lang={lang}/>
    </dialog>
  </>;
}
