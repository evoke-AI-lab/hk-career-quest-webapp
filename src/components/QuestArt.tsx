import { ActivityIllustration } from "./ActivityIllustration.tsx";
import { getArtProps } from "../utils/layeredArt.ts";
import { interestName } from "../engine/interestNames.ts";
import type { Lang } from "../types/career.ts";
import { PaperCharacter } from "./InterestProfile.tsx";

// A fixed welcome scene. The guides and their names stay outside the questions.
export function WelcomeCast({lang}: {lang: Lang}) {
  return <div className="welcome-cast" aria-hidden="true">
    {["RCI", "SIA", "IEA"].map(code=>
      <PaperCharacter key={code} item={interestName(code)!} lang={lang}/>)}
  </div>;
}

export function ActivityScene({picture}:{picture: string}) {
  return <div className="activity-scene" aria-hidden="true">
    <div className="activity-mat">
      <div className="activity-window">
        {picture.includes("/") ? <ActivityIllustration picture={picture}/> :
          <img src={getArtProps(picture).src} alt="" width={800} height={600} draggable="false" />}
      </div>
    </div>
  </div>;
}
