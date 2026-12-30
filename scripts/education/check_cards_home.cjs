// Exercise the bare launch URL. The portal URL should point at a test portal with a synthetic signed-in user.
const { chromium, webkit } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const url = process.env.CARD_APP_URL || 'http://127.0.0.1:3651/'
const useWebKit = process.env.BROWSER === 'webkit'
const output = process.env.CARD_SHOTS

async function inspect(browser, width, height, locale) {
  const phone = width < 769
  const page = await browser.newPage({viewport: {width, height}, locale, reducedMotion:'reduce', hasTouch:phone, isMobile:phone})
  const failures = []
  page.setDefaultTimeout(14000)
  page.on('pageerror', e => failures.push(e.message))
  page.on('response', r => { if (r.status() >= 400) failures.push([r.status(),new URL(r.url()).pathname]) })
  const nav = name => page.locator('#' + (phone?'dock':'nav') + '-' + name + '-btn')
  const shot = async side => {
    if (!output) return
    fs.mkdirSync(output, { recursive:true })
    await page.screenshot({path:path.join(output, [locale,width,side].join('-') + '.png')})
  }
  try {
    await page.goto(url, {waitUntil:'domcontentloaded'})
    await page.locator('#entry-start').waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('#view-home #entry-sample').getAttribute('target'),'_blank')
    assert.equal(await page.locator('.entry-cast [data-character-code]').count(),3)
    assert.equal(await page.locator('#gallery-grid').count(),0)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    assert.ok(await page.locator('.topbar-inner').evaluate(el=>el.offsetHeight<85))
    if (phone) assert.ok(await page.locator('#entry-start').evaluate(el =>
      el.getBoundingClientRect().bottom <= document.querySelector('.mobile-dock').getBoundingClientRect().top
    ),'Start quiz is in view')
    await shot('entrance')
    await nav('cards').click()
    const cards = page.locator('#gallery-grid article')
    const first = cards.first()
    await first.waitFor()
    await page.waitForFunction(() => document.querySelector('#gallery-grid .flip-front img')?.naturalWidth > 0)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.getAttribute('html','lang'), locale)
    assert.equal(await nav('cards').getAttribute('aria-current'),'page')
    assert.equal(await nav('cards').evaluate(el => el.parentElement.firstElementChild===el),true)
    assert.equal(await nav('cards').isVisible(),true)
    assert.equal(await page.locator('#hero-start-quiz-btn').count(),0)
    assert.match(await page.innerText('#gallery-results-count'),/923/)
    assert((await cards.count())>=24)
    assert.equal(await first.getAttribute('data-slug'),'medical_doctor')
    assert.equal(await first.locator('.tcg-card-name').first().textContent(), locale==='en'?'Family Doctor':'家庭醫生')
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    const edges = await first.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return [r.width/r.height,r.bottom,document.querySelector('.mobile-dock').getBoundingClientRect().top]
    })
    assert(Math.abs(edges[0] - 63/88) < 0.005, JSON.stringify(edges))
    if (phone && height >= 800) assert(edges[1] <= edges[2], 'Dock overlaps the card '+JSON.stringify(edges))
    await page.evaluate(async () => {
      await Promise.all(Array.from(document.querySelectorAll('#gallery-grid .flip-front img')).filter(e=>e.getBoundingClientRect().top<innerHeight).map(e=>e.decode()))
    })
    await shot('deck')
    assert.equal(await page.locator('.mobile-dock button').count(),6)
    assert.equal(await nav('riasec').isVisible(),true)
    assert.equal(await nav('riasec').evaluate(el=>el.previousElementSibling.id),phone?'dock-characters-btn':'nav-characters-btn')
    assert.equal(await nav('riasec').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true)
    assert.equal(await nav('characters').isVisible(),true)
    assert.equal(await nav('characters').evaluate(el=>el.previousElementSibling.id),phone?'dock-cards-btn':'nav-cards-btn')
    assert.equal(await nav('characters').evaluate(el=>el.getAttribute('aria-label') || el.innerText),
      locale==='en'?'120 Characters':'120 個角色')
    assert.equal(await page.locator('#topbar-theme-btn,#gallery-mystery-btn,#gallery-flip-all-btn,#gallery-display-options,#gallery-scope-select,#gallery-interest-select').count(),0)
    assert.equal(await page.locator('#gallery-grid .match-banner').count(),0)
    assert.equal(await first.locator('footer').count(),1)
    assert.equal(await first.locator('footer button').count(),4)
    assert.equal(await first.locator('.flip-face button').count(),0)
    const bar = first.locator('footer')
    const before = await bar.boundingBox()
    const labels = await bar.innerText()
    await first.locator('.tcg-art-window').click()
    await first.locator('.flip-back:not([inert])').waitFor()
    if(width>780) assert.deepEqual(await bar.boundingBox(),before)
    await first.locator('.tcg-quest-list li').first().waitFor({state:'attached'})
    await first.locator('.tcg-local .hk-group').waitFor({state:'attached'})
    if(width>780) assert.deepEqual(await bar.boundingBox(),before)
    else {
      const list=first.locator('.tcg-quest-list')
      assert(await list.evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=16))
      assert(await first.locator('.tcg-back-scroll').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
      assert(await bar.locator('button').evaluateAll(ns=>ns.every(n=>n.offsetHeight>=44 && n.offsetWidth>=44)))
    }
    assert.equal(await bar.innerText(),labels)
    await shot('back')
    await bar.locator('[id^="btn-save-"]').click()
    assert.equal(await first.locator('.is-flipped').count(),1)
    await first.locator('.flip-back .tcg-card-name').click()
    await first.locator('.flip-front:not([inert])').waitFor()
    await bar.locator('[id^="btn-compare-"]').click()
    await cards.nth(1).locator('footer [id^="btn-compare-"]').click()
    await nav('compare').locator('em,.nav-count').waitFor()
    assert.ok(await page.locator('.topbar').evaluate(el=>el.getBoundingClientRect().height<=72),'Keep header controls on one line')
    assert.ok(await nav('characters').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Character label fits its button')
    await nav('characters').click()
    await page.waitForSelector('#view-characters')
    assert.equal(await nav('characters').getAttribute('aria-current'),'page')
    assert.equal(await page.locator('[data-library-code]').count(),120)
    assert.equal(await nav('compare').locator('em,.nav-count').innerText(),'2')
    assert.equal(await nav('deck').locator('em,.nav-count').innerText(),'1')
    await nav('compare').click()
    assert.equal(await nav('compare').getAttribute('aria-current'),'page')
    await page.getByText(/Family Doctor|家庭醫生/).first().waitFor({state:'attached'})
    assert.match(await page.locator('main').innerText(), /Family Doctor|家庭醫生/)
    await nav('deck').click()
    await page.waitForSelector('main article[data-slug="medical_doctor"]')
    await nav('quiz').click()
    await page.waitForSelector('#hero-start-quiz-btn')
    await page.locator('.brand-btn').click()
    await page.locator('#entry-start').waitFor()
    await nav('cards').click()
    await first.waitFor()
    assert.equal(await nav('cards').getAttribute('aria-current'),'page')
    assert.equal(await first.locator('[id^="btn-save-"]').getAttribute('aria-pressed'),'true')
    await page.locator('#topbar-lang-btn').click()
    await page.waitForFunction(lang=>document.documentElement.lang!==lang,locale)
    assert.equal(await first.locator('.tcg-card-name').first().textContent(),locale==='en'?'家庭醫生':'Family Doctor')
    assert.deepEqual(failures,[])
    console.log('PASS', locale, width, height, 'Library, flip both ways, save, compare, quiz, home, language')
  } finally { await page.close() }
}

;(async()=>{
  const browser = await (useWebKit ? webkit : chromium).launch(process.env.TEST_BROWSER_PATH
    ? {executablePath:process.env.TEST_BROWSER_PATH}
    : !useWebKit && process.env.CHROME_CHANNEL ? {channel:process.env.CHROME_CHANNEL}:{})
  try {
    for(const [w,h,locale] of [[390,844,'zh-HK'],[390,844,'en'],[1366,940,'en'],[1366,940,'zh-HK'],[360,800,'zh-HK'],[320,568,'zh-HK'],[320,568,'en'],[769,900,'en'],[850,910,'zh-HK']]) {
      await inspect(browser,w,h,locale)
    }
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
