// The browser gets the careers in parts (src/data/split.ts). The search, the test and the offline coach must answer with
// those exactly what they answer with the whole of careers_oss.json.
import { before, test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createCareers } from '../data/careers.ts'
import { splitCareers } from '../data/split.ts'
import { advisorTargets, analyzeStudent, conversationalSearch, DEMO_PRESETS, generateLocalAdvisorReply, getActiveQuizItems, RIASEC_KEYS } from './aiEngine.ts'
import { buildAnonymizedContext } from './byokClient.ts'

const source = JSON.parse(readFileSync(new URL('../data/careers_oss.json', import.meta.url), 'utf8'))
const careers = createCareers(JSON.parse(JSON.stringify(splitCareers(source))))
let loaded
before(async () => { loaded = await careers.search.load() })

/** The same numbers on every run. */
function random(seed) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
}

const slugs = (cards) => cards.map((card) => card.slug)
const searchAnswer = ({ hits, ...rest }) => ({ ...rest, hits: hits.map(({ card, ...hit }) => [card.slug, hit]) })
const testAnswer = ({ allScored, bySlug, topMatches, wildcard, ...rest }) => ({
  ...rest,
  ranking: allScored.map(({ card, ...scored }) => [card.slug, scored]),
  top: slugs(topMatches.map((m) => m.card)),
  wildcard: wildcard.card.slug,
  known: Object.keys(bySlug),
})

const WORDS = [
  'doctor', 'hospital', 'biology', 'code', 'python', 'design', 'music', 'law', 'teach kids', 'animals', 'chef', 'pilot', 'bank', 'math', 'sports',
  'excel', 'critical thinking', '29-1', 'engineer', 'robotics', 'VTC', 'Accounting', 'x', 'film & video', 'green energy',
  '醫生', '生物', '寫code', '設計', '音樂', '法律', '教學', '動物', '廚師', '機師', '銀行', '數學', '運動', '工程', '環保', '見血', '公共衞生', '電腦', '護士', '補習',
]
const JOINS = [' ', ' and ', ' without ', ' but not ', ', no ', '，不要', '，但討厭', ' 同 ', '，唔想', ' 但喜歡 ', '、']

test('every search finds the same careers, in the same order', () => {
  const next = random(923)
  const word = () => WORDS[Math.floor(next() * WORDS.length)]
  const queries = ['', '   ', 'zzzz', ...WORDS, ...Array.from({ length: 150 }, () => word() + JOINS[Math.floor(next() * JOINS.length)] + word())]
  // and words that are only in one career's own texts
  for (let n = 0; n < 923; n += 41) {
    const career = source.cards[n]
    queries.push(career.title_en, career.title_tc, career.onet_title, career.hook_en, career.hook_tc.slice(0, 6), career.soc, career.tags.at(-2))
  }
  for (const query of queries) {
    assert.deepEqual(searchAnswer(conversationalSearch(loaded, query)), searchAnswer(conversationalSearch(source, query)), query)
  }
})

test('the test gives the same result, ranking, reasons and prompt for the same answers', () => {
  const next = random(68)
  const pick = (list) => list[Math.floor(next() * list.length)]
  const inputs = Object.values(DEMO_PRESETS).flatMap((preset) => [preset, { ...preset, mode: 'minip30' }])
  for (let n = 0; n < 60; n++) {
    const mode = pick(['adaptive18', 'minip30'])
    const answers = getActiveQuizItems(mode).map((item) => [item.id, Math.floor(next() * 5)])
    const [a, b, c] = [...RIASEC_KEYS].sort(() => next() - 0.5)
    inputs.push({
      mode,
      form: pick(['s13', 's45', 's6']),
      track: pick(['unsure', 'degree', 'applied']),
      electives: source.electives.map((e) => e.id).filter(() => next() < 0.2),
      riasecAnswers: Object.fromEntries(next() < 0.1 ? [] : answers),
      duelAnswers: next() < 0.6 ? { [`duel_${a}_${b}`]: pick([a, b, 'tie']), [`verify_${b}_${c}`]: b } : {},
      strengthTraits: next() < 0.5 ? [a, c] : [],
      sliders: { handsDigital: pick([15, 50, 85]), soloPeople: pick([15, 50, 85]), structCreative: pick([15, 50, 85]), fastAcademic: pick([15, 50, 85]) },
      freeText: next() < 0.6 ? pick(WORDS) + pick(JOINS) + pick(WORDS) : '',
    })
  }
  for (const input of inputs) {
    assert.deepEqual(testAnswer(analyzeStudent(loaded, input)), testAnswer(analyzeStudent(source, input)), JSON.stringify(input))
  }
})

test('the coach says the same, and the context for an AI is the same, in both languages', async () => {
  const quiz = { ...DEMO_PRESETS.creative, step: 5 }
  const withResult = (data) => {
    const aiResult = analyzeStudent(data, quiz)
    const bySlug = new Map(data.cards.map((c) => [c.slug, c]))
    const some = ['medical_doctor', 'correctional_officers_jailers', 'ux_ui_designer'].map((slug) => bySlug.get(slug))
    return [
      { aiResult: null, focusCard: null, compareCards: [] },
      { aiResult, focusCard: null, compareCards: [] },
      { aiResult, focusCard: some[1], compareCards: [] },
      { aiResult: null, focusCard: some[0], compareCards: some },
    ]
  }
  const was = withResult(source)
  const is = withResult(loaded)
  for (const lang of ['en', 'tc']) {
    for (const n of was.keys()) {
      const targets = await careers.loadDetails(advisorTargets(is[n]))
      for (const topic of ['compare', 'portfolio', 'backup', 'aiproof', 'custom']) {
        const reply = generateLocalAdvisorReply(lang, topic, targets, 'Maths?')
        assert.equal(reply, generateLocalAdvisorReply(lang, topic, advisorTargets(was[n]), 'Maths?'))
        assert.doesNotMatch(reply, /undefined|NaN/)
      }
      const [focus = null] = await careers.loadDetails(is[n].focusCard ? [is[n].focusCard] : [])
      assert.equal(
        buildAnonymizedContext(lang, quiz, is[n].aiResult, focus, is[n].compareCards),
        buildAnonymizedContext(lang, quiz, was[n].aiResult, was[n].focusCard, was[n].compareCards),
      )
    }
  }
})
