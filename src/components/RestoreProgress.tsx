import { useRef, useState } from "react";
import { FolderOpen } from "lucide-react";
import type { Lang } from "../types/career.ts";
import type { RestoredProgress } from "../engine/progressFile.ts";
import { maxProgressBytes } from "../engine/quizDefaults.ts";
import { stageLabel } from "../engine/pathways.ts";
import { careers } from "../data/useCareers.ts";
import { views } from "./useViews.ts";
import "./progressFile.css";

export type RestoreAction = (progress: RestoredProgress) => void;

// Render only on a blank start. Selection and confirmation are separate so
// reading a large or invalid file cannot replace an in-progress session.
export function RestoreProgress({lang, onRestore}: {lang:Lang; onRestore:RestoreAction}) {
  const tc=lang==="tc";
  const picker=useRef<HTMLInputElement>(null);
  const [state,setState]=useState<"idle"|"reading"|"invalid"|"unavailable"|RestoredProgress>("idle");
  const chosen=typeof state==="object" ? state : null;
  async function read(file:File) {
    if (!file.size || file.size>maxProgressBytes) return setState("invalid");
    setState("reading");
    try {
      // Only public app bundles are fetched. The selected file stays here.
      const [app,data]=await Promise.all([views.load(),careers.search.load()]);
      try { setState(app.decodeProgress(await file.text(),data)); }
      catch { setState("invalid"); }
    } catch { setState("unavailable"); }
  }
  return <div className="progress-file">
    <input ref={picker} id="progress-file-input" type="file" hidden accept=".json,application/json"
      onChange={e=>{
        const file=e.currentTarget.files?.[0];
        e.currentTarget.value="";
        if (file) void read(file);
      }}/>
    <button type="button" id="progress-open" disabled={state==="reading"} onClick={()=>picker.current?.click()}>
      <FolderOpen size={17} aria-hidden="true"/>{tc?"從進度檔繼續":"Resume from a file"}
    </button>
    <div role="status">
      {state==="reading" && (tc?"正在本機讀取…":"Reading on this device…")}
      {state==="invalid" && (tc?"無法讀取。請選擇本測驗下載的 JSON 進度檔。":"Choose a valid HK Career Quest progress file (.json).")}
      {state==="unavailable" && (tc?"未能載入測驗，請重試。":"The quiz could not load. Please try again.")}
      {chosen && <p>{stageLabel(chosen.quiz,lang)} · {chosen.quiz.mode==="ratings"
        ? tc?"逐項評分":"Individual ratings" : tc?"圖像配對":"Picture pairs"} · {tc?"檔案只在本機讀取。":"File read on this device."}</p>}
    </div>
    {chosen && <div className="progress-actions">
      <button type="button" id="progress-restore" onClick={()=>onRestore(chosen)}>
        {chosen.result ? tc?"開啟報告":"Open report" : tc?"繼續作答":"Continue quiz"}</button>
      <button type="button" onClick={()=>{setState("idle");document.getElementById("progress-open")?.focus();}}>
        {tc?"取消":"Cancel"}</button>
    </div>}
  </div>;
}
