import type { CardKind, Character } from "../components/Downloads.tsx";
import type { Lang } from "../types/career.ts";
import { costume } from "../engine/characterDesign.ts";
import { portraitQuote } from "../engine/characterInsights.ts";
import { interestLabels } from "../utils/cardCopy.ts";

export const formats={
  post:{width:1080,height:1350,ratio:"4:5",tc:"直向帖文",en:"Portrait post"},
  square:{width:1080,height:1080,ratio:"1:1",tc:"正方形帖文",en:"Square post"},
  story:{width:1080,height:1920,ratio:"9:16",tc:"限時動態",en:"Story"},
} as const;
export type SocialFormat=keyof typeof formats;
export type ShareContext="sample"|"result"|"gallery";
export const fps=30;
export const duration=5;

// This is also the privacy boundary for downloads, captions and the share sheet.
// Only public character text and its result status belong in these exports.
export function shareContent(item:Character,lang:Lang,kind:CardKind,context:ShareContext) {
  const {code,character}=item;
  const tc=lang==="tc";
  const status={
    standard:tc?"我的興趣角色":"My interest character",
    chosen:tc?"同分自選角色":"My pick from a tie",
    provisional:tc?"暫定興趣角色":"Provisional character",
    "chosen-provisional":tc?"暫定角色 · 同分自選":"Provisional · tied choice",
  }[kind];
  const badge=context==="gallery" ? (tc?"興趣角色圖鑑":"Character gallery") :
    context==="sample" ? (tc?"示範 · ":"Sample · ")+(kind==="standard"?(tc?"興趣角色":"Interest character"):status) : status;
  const title=item.title[lang];
  const quote=portraitQuote(code,lang);
  const letters=costume(code).map(part=>({...part,name:interestLabels[part.letter][lang]}));
  const caption=[badge+" · "+code+" "+title, quote, "",letters.map(p=>p.name).join(" · "),
    tc?"哪一個字母最像你？":"Which letter feels most like you?","","#RIASEC #"+code+" #HKCareerQuest"].join("\n");
  return {code,character,title,quote,badge,letters,caption,lang};
}
export type ShareContent=ReturnType<typeof shareContent>;
