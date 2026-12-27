// Synthetic regression cases. Stage, intended order and response counts come
// from the handoff. Unspecified warm-ups are neutral. The two skipped pairs
// and style settings are representative, not a recording of a participant.
const { roundRobin, warmUps } = require("../../src/engine/choiceBank.ts");
const { followUps, scaleAnswer } = require("../../src/engine/choiceScoring.ts");
const { createDefaultQuizInput } = require("../../src/engine/quizDefaults.ts");

const cases = [
  { id:"IAS", stage:"school", order:"IASCRE", name:"Nostalgic Dreamer" },
  { id:"RIC", stage:"university", order:"RICSAE", name:"Methodical Explorer" },
  { id:"SEA", stage:"adult", order:"SEACIR", name:"Playful Guide" },
  { id:"CIR", stage:"school", order:"CIRESA", name:"Methodical Thinker", skip:[6,12], skipped:2 },
  { id:"ASI", stage:"adult", order:"ASIRCE", name:"Nostalgic Champion", slight:true },
  { id:"ECS", stage:"school", order:"ECSARI", name:"Considerate Achiever", tied:"RI", equal:2, style:true },
  { id:"equal", stage:"school", reason:"similar", cycle:[2], answered:20, equal:20 },
  { id:"skip", stage:"adult", reason:"insufficient", cycle:[5], answered:0, skipped:20 },
  { id:"side", stage:"university", reason:"oneSide", cycle:[0], answered:19, mirror:true },
  // Ratings in warm-up order R,S,A,C,I,E. This reconstruction reproduces
  // the supplied six indices, count, agreement and on-screen button cycle.
  { id:"mixed", stage:"university", reason:"mixed", cycle:[0,3,2,4,1,5], ratings:"132402",
    answered:17, skipped:3, equal:3, name:"Dependable Ally" },
];

function replay(c) {
  const quiz = createDefaultQuizInput();
  quiz.form = c.stage === "school" ? "s45" : c.stage;
  quiz.mirror = c.mirror ?? false;
  if (c.style) for (const key of Object.keys(quiz.sliders)) quiz.sliders[key] = 85;
  const ratings = [...(c.ratings ?? "222222")].map(Number);
  warmUps.forEach((w,i) => { quiz.riasecAnswers[w.id] = ratings[i]; });
  const steps = [];
  function choose(scene) {
    const i = steps.length;
    const { a, b } = scene;
    let button;
    if (c.cycle) button = c.cycle[i % c.cycle.length];
    else if (c.skip?.includes(i + 1)) button = 5;
    else if (c.tied?.includes(a.area) && c.tied.includes(b.area)) button = 2;
    else button = c.order.indexOf(a.area) < c.order.indexOf(b.area) ? (c.slight ? 1 : 0) : (c.slight ? 3 : 4);
    quiz.pairs[scene.id] = button === 5 ? "skip" : scaleAnswer(scene, quiz.mirror, button);
    steps.push({ scene, button });
  }
  roundRobin.forEach(choose);
  followUps(quiz).forEach(choose);
  return { quiz, ratings, steps };
}
module.exports = { cases, replay };
