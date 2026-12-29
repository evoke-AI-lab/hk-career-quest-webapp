import { createPortal } from "react-dom";
import { useRef, useState } from "react";
import { ClipboardCheck, X } from "lucide-react";
import type { Lang, QuizInput } from "../types/career.ts";
import { reviewItems, returnFromReview } from "../engine/visitorJourney.ts";
import { ratingScale, SKIP_RATING } from "../engine/individualRatings.ts";

type Props = {quiz:QuizInput; lang:Lang; onSelect:(next:QuizInput)=>void; disabled?:boolean};

// A visitor can correct one tap without stepping through every later item.
// Keep the area and any scoring information out of the review.
export function AnswerReview({ quiz, lang, onSelect, disabled }:Props) {
  const tc=lang==="tc";
  const dialog=useRef<HTMLDialogElement>(null);
  const list=useRef<HTMLOListElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const [skipsOnly,setFilter]=useState(false);
  const items=reviewItems(quiz);
  if (!items.length) return null;
  const skipped=items.filter(({value})=>value===SKIP_RATING);
  const filter=(only:boolean)=>{
    setFilter(only);
    if(list.current) list.current.scrollTop=0;
  };
  return <>
    <button type="button" ref={trigger} disabled={disabled} id="review-answers" aria-haspopup="dialog"
      onClick={()=>{filter(false);dialog.current?.showModal();}}>
      <ClipboardCheck size={18} aria-hidden="true"/>{tc?"核對答案":"Review answers"}
      {!!skipped.length && <span>{tc?"略過 "+skipped.length:skipped.length+" skipped"}</span>}
    </button>
    {createPortal(<dialog className="answer-review" ref={dialog} aria-labelledby="answers-title" aria-describedby="answers-hint"
      onClose={()=>trigger.current?.focus({preventScroll:true})} onKeyDown={e=>e.stopPropagation()}>
      <div>
        <header>
          <h2 id="answers-title">{tc?"核對活動評分":"Check your ratings"}</h2>
          <button type="button" onClick={()=>dialog.current?.close()} aria-label={tc?"關閉":"Close"}><X size={22} aria-hidden="true"/></button>
        </header>
        <p id="answers-hint">{tc?"選一項重新評分，完成後會回到原來的進度。":"Choose an activity to rate again. You’ll return to where you left off."}</p>
        <div role="group" aria-label={tc?"顯示答案":"Show answers"}>
          <button type="button" aria-pressed={!skipsOnly} onClick={()=>filter(false)}>{tc?"全部":"All"} · {items.length}</button>
          <button type="button" id="review-skipped" disabled={!skipped.length} aria-pressed={skipsOnly} onClick={()=>filter(true)}>{tc?"已略過":"Skipped"} · {skipped.length}</button>
        </div>
        <ol ref={list} role="list">
          {(skipsOnly?skipped:items).map(({item,position,value})=><li key={item.id}>
            <button type="button" data-review-position={position} onClick={()=>{
              dialog.current?.close();
              onSelect(returnFromReview(quiz,position));
            }}>
              <span>{position}</span><strong>{item[lang]}</strong>
              <b data-skipped={value===SKIP_RATING||undefined}>{value===SKIP_RATING
                ? (tc?"略過":"Skipped") : (value+1)+" · "+ratingScale[value][lang]}</b>
            </button>
          </li>)}
        </ol>
      </div>
    </dialog>,document.body)}
  </>;
}
