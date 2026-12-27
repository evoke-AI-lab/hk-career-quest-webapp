import { getActivityArtSrc } from "../utils/format.ts";
import "./activityIllustration.css";

// The two actions share one square-pair illustration. The source panel stays
// with the action when the quiz reverses positions or recalls it in a report.
export function ActivityIllustration({picture,lazy=false}: {picture:string; lazy?:boolean}) {
  const panel = picture.split("/")[1];
  return <span className="activity-illustration" data-picture={picture} data-panel={panel} aria-hidden="true">
    <img key={picture} src={getActivityArtSrc(picture)} alt="" width={1152} height={576}
      draggable={false} loading={lazy ? "lazy" : "eager"}/>
  </span>;
}
