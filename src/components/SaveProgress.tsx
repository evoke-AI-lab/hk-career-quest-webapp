import { useState } from "react";
import { Download } from "lucide-react";
import type { AIAnalysisResult, Lang, QuizInput } from "../types/career.ts";
import { encodeProgress } from "../engine/progressFile.ts";
import { hasWork } from "../utils/entrance.ts";
import "./progressFile.css";

export function SaveProgress({quiz, lang, result}: {quiz:QuizInput; lang:Lang; result?:AIAnalysisResult}) {
  const tc=lang==="tc";
  const [download,setDownload]=useState<"idle"|"requested"|"error">("idle");
  if (!hasWork(quiz) || quiz.mode==="minip30") return null;
  function save() {
    try {
      const blob=new Blob([encodeProgress(quiz,result)],{type:"application/json"});
      const link=document.createElement("a");
      link.download="HK-Career-Quest-progress.json";
      const url=URL.createObjectURL(blob);
      link.href=url;
      document.body.appendChild(link);
      try { link.click(); setDownload("requested"); }
      finally {
        link.remove();
        window.setTimeout(()=>URL.revokeObjectURL(url),30000);
      }
    } catch { setDownload("error"); }
  }
  return <details className="progress-file">
    <summary id="progress-save">{tc?"儲存進度檔":"Save progress to a file"}</summary>
    <p>{tc?"進度檔包含階段、題目次序及所選答案。文字備註、收藏及對話不會存入檔案。檔案沒有加密，請只儲存在私人裝置。"
      :"The file includes your stage, question order and selections. It leaves out notes, saved cards and chats. Anyone with the file can read your answers. Use a private device."}</p>
    <p>{tc?"在首頁選「從進度檔繼續」。如要清除副本，請在「下載項目」刪除檔案，並從垃圾桶移除。重設測驗不會刪除檔案。"
      :"Choose “Resume from a file” on Home. To erase your copy, delete it from Downloads and Trash. Resetting the quiz leaves downloaded files intact."}</p>
    <button type="button" id="progress-download" onClick={save}><Download size={17} aria-hidden="true"/>
      {tc?"下載我的進度檔（JSON）":"Download my progress (.json)"}</button>
    <div role="status">
      {download==="requested" && (tc?"關閉分頁前，請確認檔案已下載。":"Check your downloads before closing this tab.")}
      {download==="error" && (tc?"未能下載。請保持這個分頁開啟。":"Download unavailable. Keep this tab open.")}
    </div>
  </details>;
}
