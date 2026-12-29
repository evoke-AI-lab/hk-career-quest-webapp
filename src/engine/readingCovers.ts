import type { Scene } from "./concertScenes.ts";

// Kept small so the entrance can show these three links without loading the full library.
export const readingCovers={
  library:{
    id:"library",code:"ISC",
    tc:"ISC 和兩位同伴在圖書館裏，細看一本立體書中的維港。",
    en:"ISC and two friends explore a pop-up book of Victoria Harbour in the library.",
  },
  guide:{
    id:"guide-cover",code:"SIA",tc:"SIA、AER 和 IRC 在山上打開地圖，商量往海港的路線。",
    en:"SIA, AER and IRC look at a trail map together above the harbour.",
  },
  blog:{
    id:"blog-family-conversation",code:"EAC",tc:"EAC 在飯桌上向家人展示修改過的設計和藍色蝴蝶結。",
    en:"EAC shares a revised design and a blue ribbon with a parent over dinner.",
  },
} satisfies Record<string,Scene>;
