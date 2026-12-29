import { createH264MP4Encoder } from "h264-mp4-encoder";
import { duration, fps } from "./social.ts";
import { artCanvas, type SocialArt } from "./socialArt.ts";

// An embedded, silent H.264 encoder also works in browsers without MediaRecorder MP4.
// Keep only the current frame, and yield between frames for progress, resizing and cancellation.
export async function socialVideo(art:SocialArt,signal:AbortSignal,progress:(percent:number)=>void) {
  signal.throwIfAborted();
  const encoder=await createH264MP4Encoder();
  const frame=artCanvas(art.width,art.height);
  try {
    signal.throwIfAborted();
    const ctx=frame.getContext("2d",{alpha:false,willReadFrequently:true});
    if(!ctx) throw Error("No video canvas");
    encoder.width=art.width;
    encoder.height=art.height;
    encoder.frameRate=fps;
    encoder.speed=4;
    encoder.quantizationParameter=23;
    encoder.groupOfPictures=fps;
    encoder.initialize();
    const count=duration*fps;
    let last=performance.now();
    for(let i=0;i<count;i++){
      signal.throwIfAborted();
      art.draw(ctx,i/fps);
      encoder.addFrameCanvas(frame);
      if(performance.now()-last>45) {
        progress(Math.floor((i+1)*99/count));
        await new Promise(resolve=>setTimeout(resolve,0));
        last=performance.now();
      }
    }
    signal.throwIfAborted();
    return new Blob([new Uint8Array(encoder.finalize())],{type:"video/mp4"});
  } finally {
    encoder.delete();
    frame.width=0;
  }
}
