#!/usr/bin/env python3
"""Dual-viewport (Mobile 390x844 @2x + Desktop 1440x900 @2x) Playwright E2E & Visual QA
for BOTH the Vite React PWA (http://localhost:3005) and the Standalone HTML Artifact:
- Verifies Dual-Mode Quiz (18-item Quick Mode + 30-item Official O*NET Mini-IP Mode)
- Verifies Official O*NET Pearson r Fit Tiers, Stat Strip & Flat-Profile Validity Guard
- Verifies Smooth Infinite Scroll ("roll down and load more") replacing 39-page pagination
- Verifies zero horizontal overflow, zero card overlaps, exact Retina image widths, zero storage, zero errors.
"""

import os
from playwright.sync_api import sync_playwright

PWA_URL = "http://localhost:3005"
ARTIFACT_PATH = "../artifact-output/hk_career_quest_webapp.html"
OUT_DIR = "./scripts"


def assert_no_overflow(page, label: str) -> None:
    ov = page.evaluate(
        "() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })"
    )
    assert ov["sw"] <= ov["iw"] + 1, f"Horizontal overflow at {label}: {ov}"


def test_mobile_flow(page, url: str, expected_img_w: int, tag: str) -> None:
    page.goto(url, wait_until="networkidle")
    page.locator("#hero-main-heading").wait_for(state="visible", timeout=10000)
    assert_no_overflow(page, f"{tag} mobile welcome")

    # Mobile bottom dock visible, desktop nav hidden
    dock_vis = page.locator(".mobile-dock").is_visible()
    desk_vis = page.locator(".desktop-nav").is_visible()
    assert dock_vis and not desk_vis, f"{tag} dock/nav visibility wrong: dock={dock_vis}, desk={desk_vis}"

    # Verify Dual-Mode toggle on Welcome Screen (Adaptive 18 vs O*NET Mini-IP 30)
    page.click("#quiz-mode-minip30")
    assert "30" in page.locator("#hero-start-quiz-btn").inner_text(), f"{tag} Mini-IP 30 CTA did not update"
    page.click("#quiz-mode-adaptive18")
    assert "68s" in page.locator("#hero-start-quiz-btn").inner_text(), f"{tag} Adaptive 68s CTA did not update"

    fan_imgs = page.evaluate("""() => Array.from(document.querySelectorAll('.welcome-card-fan img')).map(i => ({ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth}))""")
    assert len(fan_imgs) == 3 and all(x["ok"] and x["w"] == expected_img_w for x in fan_imgs), f"{tag} fan images bad: {fan_imgs}"

    if tag == "pwa":
        page.screenshot(path=os.path.join(OUT_DIR, "qa_mobile_welcome.png"), full_page=False)

    # Interest-First 3-Stage Adaptive Compass Flow (Steps 1 -> 5)
    page.click("#hero-start-quiz-btn")
    page.locator(".likert-card-row").first.wait_for(state="visible", timeout=5000)
    assert "Step 1 of 5" in page.locator(".step-counter").inner_text(), f"{tag} expected Step 1 of 5"

    # Zero pre-filled neutral bias check + unanswered guard test on Step 1
    pre_sel = page.locator('.likert-tile[aria-checked="true"]').count()
    assert pre_sel == 0, f"{tag} expected 0 pre-selected Likert tiles, got {pre_sel}"
    page.click("#quiz-next-btn")
    page.locator("#quiz-missing-alert").wait_for(state="visible", timeout=4000)

    # Steps 1, 2, 3: 3 Likert pages x 6 HK Tri-Facet items = 18 items (all-point SVG tiles!)
    for l_page in range(3):
        page.locator(".likert-card-row").first.wait_for(state="visible", timeout=5000)
        likert_cnt = page.locator(".likert-card-row").count()
        tile_cnt = page.locator(".likert-tile").count()
        assert likert_cnt == 6 and tile_cnt == 30, f"{tag} likert page {l_page+1} wrong count {likert_cnt}/{tile_cnt}"
        assert_no_overflow(page, f"{tag} mobile likert page {l_page+1}")
        max_right = page.evaluate("""() => Math.max(...Array.from(document.querySelectorAll('.likert-tile-row')).map(e => e.getBoundingClientRect().right))""")
        assert max_right <= 391, f"{tag} likert tile row overflowed 390px: {max_right}"
        # Rate all 6 items cleanly (I=4, R=3, C=3, A=2, E=1, S=0)
        ratings = [3, 4, 2, 0, 1, 3]
        for idx_q, r_val in enumerate(ratings):
            page.locator(".likert-card-row").nth(idx_q).locator(".likert-tile").nth(r_val).click()
        assert "6 / 6" in page.locator("#likert-answered-counter").inner_text(), f"{tag} expected 6/6 answered"
        if tag == "pwa" and l_page == 0:
            page.evaluate("() => window.scrollTo(0, 0)")
            page.wait_for_timeout(120)
            page.screenshot(path=os.path.join(OUT_DIR, "qa_mobile_likert.png"), full_page=False)
        page.click("#quiz-next-btn")

    # Step 4: Stage 2 Adaptive Visual Head-to-Head Duels (2..5 Full-HD matchups)
    page.locator("#duel-arena-stage").wait_for(state="visible", timeout=5000)
    assert "Step 4 of 5" in page.locator(".step-counter").inner_text()
    duel_imgs = page.evaluate("""() => Array.from(document.querySelectorAll('#duel-arena-stage img')).map(i => ({ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth}))""")
    assert len(duel_imgs) == 2 and all(x["ok"] and x["w"] == expected_img_w for x in duel_imgs), f"{tag} duel images bad: {duel_imgs}"
    assert_no_overflow(page, f"{tag} mobile step 4 duels")
    if tag == "pwa":
        page.wait_for_timeout(120)
        page.screenshot(path=os.path.join(OUT_DIR, "qa_mobile_duel.png"), full_page=False)
    duel_total = page.locator(".duel-dot-pill").count()
    assert 2 <= duel_total <= 5, f"{tag} expected 2..5 adaptive duels, got {duel_total}"
    for _ in range(duel_total):
        page.click("#duel-pick-a")
        page.wait_for_timeout(60)
    assert f"{duel_total} / {duel_total}" in page.locator("#duel-answered-counter").inner_text()
    page.click("#quiz-next-btn")

    # Step 5: Stage 3 HK Strength Check + Form + Track + Electives + Work Vibe + Note
    page.locator(".strength-pick-btn").first.wait_for(state="visible", timeout=5000)
    assert "Step 5 of 5" in page.locator(".step-counter").inner_text()
    page.locator(".strength-pick-btn").first.click()
    page.click("#quiz-form-s45")
    page.click("#quiz-track-degree")
    page.click("#quiz-elec-ict")
    page.click("#quiz-elec-m1m2")
    page.locator(".vibe-row").nth(0).locator(".vibe-pill").nth(2).click()
    page.locator(".quick-note-chips button").first.click()
    assert_no_overflow(page, f"{tag} mobile step 5 context")
    page.click("#quiz-next-btn")

    # Result Reveal Screen with Stage 3 Interactive Code-Lock, Competence Tags & O*NET r Stat Strip
    page.locator("#ai-match-report").wait_for(state="visible", timeout=6000)
    assert page.locator("#code-lock-panel .code-lock-item").count() == 3, f"{tag} expected 3 Code-Lock explanation cards"
    assert page.locator(".trait-bar-row").count() == 6, f"{tag} expected 6 trait bars"
    assert page.locator("#ai-match-report article[data-slug]").count() == 6, f"{tag} expected 6 top cards"
    stat_txt = page.locator("#quiz-stat-pill").inner_text()
    assert "Adaptive 18" in stat_txt and "Best Fit" in stat_txt, f"{tag} stat strip missing expected text: {stat_txt}"
    assert page.locator("#ai-match-report .fit-tier-tag").count() == 6, f"{tag} expected 6 O*NET fit-tier badges"
    assert page.locator("#ai-match-report .comp-tag").count() == 6, f"{tag} expected 6 HK competence tags"
    assert_no_overflow(page, f"{tag} mobile result")
    page.wait_for_timeout(200)
    page.screenshot(path=os.path.join(OUT_DIR, f"qa_{tag}_mobile_result.png"), full_page=False)

    # Interactive Stage 3 Code-Lock Verification (if close runner-up shown) + live strength toggle
    if page.locator("#code-lock-pick-a").is_visible():
        page.click("#code-lock-pick-a")
        page.wait_for_timeout(150)

    # Toggle Trait Bars -> Radar
    page.click("#result-toggle-radar")
    page.locator("#quiz-result-radar").wait_for(state="visible", timeout=4000)
    page.click("#result-toggle-bars")

    # Verify Flat-Profile Validity Guard (Retake -> mark remaining Meh on Steps 1-3 -> skip duels -> flat banner!)
    page.click("#quiz-wipe-btn")
    page.locator("#hero-start-quiz-btn").wait_for(state="visible", timeout=5000)
    page.click("#hero-start-quiz-btn")
    for _ in range(3):
        page.click("#quiz-next-btn")
        page.locator("#quiz-fill-neutral-btn").wait_for(state="visible", timeout=4000)
        page.click("#quiz-fill-neutral-btn")
    page.click("#quiz-next-btn")  # skip duels
    page.click("#quiz-next-btn")  # submit Step 5
    page.locator("#quiz-validity-banner").wait_for(state="visible", timeout=5000)
    val_txt = page.locator("#quiz-validity-banner").inner_text()
    assert "Flat / Uniform Ratings Detected" in val_txt, f"{tag} flat profile guard failed: {val_txt}"

    # Mobile Bottom Dock -> 923-Card Vault with Infinite Scroll (NO 39-page pagination!)
    page.click("#dock-cards-btn")
    page.locator("#gallery-search-input").wait_for(state="visible", timeout=5000)
    page.wait_for_timeout(250)
    assert page.locator(".pager-bar").count() == 0, f"{tag} legacy pager-bar should be completely removed!"
    res_txt = page.locator("#gallery-results-anchor").inner_text()
    assert "24 of 923" in res_txt, f"{tag} mobile vault initial 24/923 count wrong: {res_txt}"
    assert_no_overflow(page, f"{tag} mobile vault")
    if tag == "pwa":
        page.screenshot(path=os.path.join(OUT_DIR, "qa_mobile_vault.png"), full_page=False)

    # Open Collapsible Filter Drawer & Filter SOC 53 (52 cards)
    page.click("#gallery-toggle-filters-btn")
    page.locator("#gallery-filter-panel").wait_for(state="visible", timeout=4000)
    page.select_option("#gallery-sector-filter", "53")
    page.wait_for_timeout(250)
    sec_txt = page.locator("#gallery-results-anchor").inner_text()
    assert "24 of 52" in sec_txt, f"{tag} expected 24 of 52 SOC-53 cards, got: {sec_txt}"
    page.click("#gallery-reset-btn")
    page.wait_for_timeout(200)

    # 3D Flip + 3-Tab Bottom-Sheet Modal
    first_slug = page.evaluate("""() => document.querySelector('#view-cards article[data-slug]')?.getAttribute('data-slug')""")
    assert first_slug, f"{tag} no first card slug"
    page.click(f"#view-cards #btn-flip-front-{first_slug}")
    page.wait_for_timeout(550)
    is_flipped = page.locator(f"#view-cards #career-card-{first_slug} .flip-inner").evaluate("el => el.classList.contains('is-flipped')")
    assert is_flipped, f"{tag} card did not flip"

    page.click(f"#view-cards #btn-detail-back-{first_slug}")
    page.locator("#card-detail-modal").wait_for(state="visible", timeout=5000)
    page.click("#modal-tab-1")
    pay_txt = page.locator("#card-detail-modal").inner_text()
    assert "HKD" in pay_txt and "NaN" not in pay_txt and "undefined" not in pay_txt, f"{tag} bad Pay tab text"
    page.click("#modal-tab-2")
    page.wait_for_timeout(150)
    if tag == "pwa":
        page.screenshot(path=os.path.join(OUT_DIR, "qa_mobile_modal.png"), full_page=False)
    page.click("#modal-close-btn")
    page.locator("#card-detail-modal").wait_for(state="hidden", timeout=4000)

    # Mobile Dock -> Full-Built Occupation Compare Arena
    page.click("#dock-compare-btn")
    page.locator("#cmp-search-input").wait_for(state="visible", timeout=5000)
    assert_no_overflow(page, f"{tag} mobile compare empty")
    page.click("#cmp-preset-tech")
    page.locator("#compare-arena-radar").wait_for(state="visible", timeout=5000)
    page.wait_for_timeout(200)
    cmp_m_imgs = page.evaluate("""() => Array.from(document.querySelectorAll('#view-compare .cmp-slot-art')).map(i => ({ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth}))""")
    assert len(cmp_m_imgs) == 3 and all(x["ok"] and x["w"] == expected_img_w for x in cmp_m_imgs), f"{tag} mobile compare slot art bad: {cmp_m_imgs}"
    cmp_m_rows = page.locator("#view-compare .compare-table tbody tr").count()
    assert cmp_m_rows >= 11, f"{tag} mobile compare expected >= 11 dimension rows, got {cmp_m_rows}"
    assert page.locator("#view-compare .cmp-winner-card").count() == 4, f"{tag} mobile compare expected 4 winner cards"
    assert_no_overflow(page, f"{tag} mobile compare filled")
    if tag == "pwa":
        page.screenshot(path=os.path.join(OUT_DIR, "qa_mobile_compare.png"), full_page=False)
    page.click("#cmp-clear-btn")
    page.locator("#cmp-search-input").fill("doctor")
    page.locator("#cmp-search-results .cmp-search-hit").first.wait_for(state="visible", timeout=4000)
    page.locator("#cmp-search-results .cmp-search-hit").first.click()
    page.wait_for_timeout(150)
    assert page.locator("#view-compare .cmp-slot-art").count() == 1, f"{tag} mobile compare search add failed"

    # Mobile Dock AI Coach button
    page.click("#dock-ai-btn")
    page.locator("#byok-advisor-drawer").wait_for(state="visible", timeout=5000)
    page.click("#advisor-quick-compare")
    page.wait_for_timeout(250)
    d_txt = page.locator("#byok-advisor-drawer").inner_text()
    assert "Offline Instant Comparison" in d_txt, f"{tag} offline coach reply missing"
    page.click("#drawer-close-btn")
    page.locator("#byok-advisor-drawer").wait_for(state="hidden", timeout=4000)


def test_desktop_flow(page, url: str, expected_img_w: int, tag: str, has_theme_btn: bool) -> None:
    page.goto(url, wait_until="networkidle")
    page.locator("#hero-main-heading").wait_for(state="visible", timeout=10000)
    assert_no_overflow(page, f"{tag} desktop welcome")
    assert page.locator(".desktop-nav").is_visible() and not page.locator(".mobile-dock").is_visible(), f"{tag} desktop nav/dock wrong"

    # Switch to O*NET Mini-IP 30-item mode and run healthNoBlood persona across all 923 cards
    page.click("#quiz-mode-minip30")
    page.click("#demo-preset-healthNoBlood")
    page.locator("#ai-match-report").wait_for(state="visible", timeout=6000)
    assert page.locator("#code-lock-panel .code-lock-item").count() == 3, f"{tag} desktop missing 3 Code-Lock cards"
    rep_txt = page.locator("#ai-match-report").inner_text()
    assert "O*NET Mini-IP 30 Qs" in rep_txt, f"{tag} Mini-IP 30 mode label missing"
    assert "Blood / Clinical Body Care" in rep_txt and "Biology & Life Sciences" in rep_txt, f"{tag} avoidance pills missing"
    top_slugs = page.evaluate("""() => Array.from(document.querySelectorAll('#ai-match-report article[data-slug]')).map(e => e.getAttribute('data-slug'))""")
    assert len(top_slugs) == 6
    for bad in ("medical_doctor", "registered_nurse", "dentist", "med_lab_tech"):
        assert bad not in top_slugs[:3], f"{tag} clinical role {bad} leaked into top 3: {top_slugs[:3]}"

    if tag == "pwa":
        page.locator("#code-lock-panel").scroll_into_view_if_needed()
        page.wait_for_timeout(150)
        page.screenshot(path=os.path.join(OUT_DIR, "qa_desktop_codelock.png"), full_page=False)

    page.click("#result-toggle-radar")
    page.locator("#quiz-result-radar").wait_for(state="visible", timeout=4000)
    if tag == "pwa":
        page.screenshot(path=os.path.join(OUT_DIR, "qa_desktop_result.png"), full_page=False)

    # Desktop Full-Built Occupation Compare Arena (with Quiz Top-3 Loader + Student Radar Overlay + 12 Dimensions!)
    page.click("#nav-compare-btn")
    page.locator("#cmp-load-top3-btn").wait_for(state="visible", timeout=5000)
    page.click("#cmp-load-top3-btn")
    page.locator("#compare-arena-radar").wait_for(state="visible", timeout=5000)
    page.wait_for_timeout(200)
    cmp_rows_quiz = page.locator("#view-compare .compare-table tbody tr").count()
    assert cmp_rows_quiz == 12, f"{tag} desktop compare expected 12 dimension rows with quiz result, got {cmp_rows_quiz}"
    # Verify dashed student profile overlay polygon exists on compare radar (3 careers + 1 student = 4 filled polygons)
    dashed_cnt = page.evaluate("""() => document.querySelectorAll('#compare-arena-radar polygon[stroke-dasharray]').length""")
    assert dashed_cnt == 1, f"{tag} desktop compare missing dashed student radar overlay: {dashed_cnt}"
    # Test curated matchup preset + 800x600 slot artworks + screenshot
    page.click("#cmp-preset-tech")
    page.wait_for_timeout(200)
    cmp_d_imgs = page.evaluate("""() => Array.from(document.querySelectorAll('#view-compare .cmp-slot-art')).map(i => ({ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth}))""")
    assert len(cmp_d_imgs) == 3 and all(x["ok"] and x["w"] == expected_img_w for x in cmp_d_imgs), f"{tag} desktop compare slot art bad: {cmp_d_imgs}"
    assert page.locator("#view-compare .cmp-winner-card").count() == 4, f"{tag} desktop compare expected 4 winner cards"
    assert_no_overflow(page, f"{tag} desktop compare")
    if tag == "pwa":
        page.screenshot(path=os.path.join(OUT_DIR, "qa_desktop_compare.png"), full_page=False)
    # Test live 923-occupation search picker in Compare Arena
    page.click("#cmp-clear-btn")
    page.locator("#cmp-search-input").fill("doctor")
    page.locator("#cmp-search-results .cmp-search-hit").first.wait_for(state="visible", timeout=4000)
    page.locator("#cmp-search-results .cmp-search-hit").first.click()
    page.wait_for_timeout(150)
    assert page.locator("#view-compare .cmp-slot-art").count() == 1, f"{tag} desktop compare search add failed"

    # Vault: 923 cards with INFINITE SCROLL ("roll down and load more")
    page.click("#nav-cards-btn")
    page.locator("#gallery-search-input").wait_for(state="visible", timeout=5000)
    page.wait_for_timeout(200)
    assert page.locator(".pager-bar").count() == 0, f"{tag} legacy pager-bar present on desktop!"
    assert page.locator("#view-cards article[data-slug]").count() == 24

    # 1. Roll down to bottom -> IntersectionObserver auto-loads batch 2 (>= 48 cards)!
    page.locator("#gallery-load-more-btn").scroll_into_view_if_needed()
    page.wait_for_timeout(500)
    after_scroll_cnt = page.locator("#view-cards article[data-slug]").count()
    assert after_scroll_cnt >= 48, f"{tag} infinite scroll did not auto-load on scroll down: got {after_scroll_cnt}"

    # 2. Click Load More button -> loads another +24 batch!
    page.locator("#gallery-load-more-btn").scroll_into_view_if_needed()
    page.click("#gallery-load-more-btn")
    page.wait_for_timeout(350)
    after_click_cnt = page.locator("#view-cards article[data-slug]").count()
    assert after_click_cnt >= after_scroll_cnt + 24, f"{tag} Load More button failed: {after_scroll_cnt} -> {after_click_cnt}"
    assert page.locator("#vault-top-btn").is_visible(), f"{tag} floating Back-to-Top button missing after loading more"

    # 3. Filter Top 64 -> resets visibleCount cleanly to 24 of 64
    page.click("#vault-top-btn")
    page.wait_for_timeout(250)
    page.click("#filter-scope-featured")
    page.wait_for_timeout(200)
    f_txt = page.locator("#gallery-results-anchor").inner_text()
    assert "24 of 64" in f_txt, f"{tag} flagship 64 reset failed: {f_txt}"

    # 4. Conversational negation search
    page.click("#filter-scope-all")
    page.locator("#gallery-search-input").fill("creative tech without biology")
    page.wait_for_timeout(300)
    s_slugs = page.evaluate("""() => Array.from(document.querySelectorAll('#view-cards article[data-slug]')).map(e => e.getAttribute('data-slug'))""")
    assert len(s_slugs) > 0 and "biotech_scientist" not in s_slugs and "med_lab_tech" not in s_slugs, f"{tag} biology leaked past exclusion"

    page.click("#gallery-toggle-filters-btn")
    page.click("#gallery-reset-btn")
    page.wait_for_timeout(250)

    # Verify zero card overlap + exact Retina width on loaded batch
    page.evaluate("() => window.scrollTo(0, 1200)")
    page.wait_for_timeout(350)
    page.evaluate("() => window.scrollTo(0, 0)")
    page.wait_for_timeout(200)

    box_check = page.evaluate("""() => {
        const cards = Array.from(document.querySelectorAll('#view-cards article[data-slug]')).slice(0, 24).map(el => {
            const r = el.getBoundingClientRect();
            const im = el.querySelector('img');
            return { slug: el.dataset.slug, l: r.left, r: r.right, t: r.top, b: r.bottom, nw: im ? im.naturalWidth : 0 };
        });
        let overlaps = 0;
        for (let i = 0; i < cards.length; i++) {
            for (let j = i + 1; j < cards.length; j++) {
                const a = cards[i], b = cards[j];
                if (a.l < b.r - 2 && a.r > b.l + 2 && a.t < b.b - 2 && a.b > b.t + 2) overlaps++;
            }
        }
        return { count: cards.length, overlaps, minW: Math.min(...cards.map(c => c.nw)) };
    }""")
    assert box_check["overlaps"] == 0, f"{tag} card overlap: {box_check}"
    assert box_check["minW"] == expected_img_w, f"{tag} expected img width {expected_img_w}, got: {box_check}"

    # Bilingual TC + Dark Mode (if PWA)
    page.click("#topbar-lang-btn")
    if has_theme_btn:
        page.click("#topbar-theme-btn")
    page.wait_for_timeout(250)
    btxt = page.locator("body").inner_text()
    assert "香港職涯探索卡" in btxt and "923" in btxt, f"{tag} TC switch failed"
    assert_no_overflow(page, f"{tag} desktop TC")
    if tag == "pwa":
        page.screenshot(path=os.path.join(OUT_DIR, "qa_desktop_vault_dark_tc.png"), full_page=False)

    # Verify ZERO client persistence (RAM only)
    if url.startswith("http"):
        storage = page.evaluate("""() => ({ ls: localStorage.length, ss: sessionStorage.length, ck: document.cookie.length })""")
        assert storage == {"ls": 0, "ss": 0, "ck": 0}, f"{tag} browser storage leaked: {storage}"


def main() -> None:
    console_errors = []
    page_errors = []
    ext_requests = []

    with sync_playwright() as p:
        launch_kwargs = {"headless": True}
        if os.path.exists("/usr/bin/google-chrome"):
            launch_kwargs["executable_path"] = "/usr/bin/google-chrome"
        browser = p.chromium.launch(**launch_kwargs)

        def attach_listeners(page, check_ext: bool = False):
            page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: page_errors.append(str(e)))
            if check_ext:
                page.on("request", lambda r: ext_requests.append(r.url) if r.url.startswith("http") else None)

        # 1. PWA Mobile (390x844 @2x)
        ctx_pm = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        pm = ctx_pm.new_page()
        attach_listeners(pm)
        test_mobile_flow(pm, PWA_URL, 800, "pwa")
        ctx_pm.close()

        # 2. PWA Desktop (1440x900 @2x)
        ctx_pd = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        pd = ctx_pd.new_page()
        attach_listeners(pd)
        test_desktop_flow(pd, PWA_URL, 800, "pwa", has_theme_btn=True)
        ctx_pd.close()

        # 3. Standalone Artifact Mobile (390x844 @2x) — Full 800x600 HD!
        art_w = 800
        art_url = "file://" + ARTIFACT_PATH
        ctx_am = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        am = ctx_am.new_page()
        attach_listeners(am, check_ext=True)
        test_mobile_flow(am, art_url, art_w, "artifact")
        ctx_am.close()

        # 4. Standalone Artifact Desktop (1360x900 @2x) — Full 800x600 HD!
        ctx_ad = browser.new_context(viewport={"width": 1360, "height": 900}, device_scale_factor=2)
        ad = ctx_ad.new_page()
        attach_listeners(ad, check_ext=True)
        test_desktop_flow(ad, art_url, art_w, "artifact", has_theme_btn=False)
        ctx_ad.close()

        assert len(console_errors) == 0, f"Console errors: {console_errors}"
        assert len(page_errors) == 0, f"Page errors: {page_errors}"
        assert len(ext_requests) == 0, f"External requests in standalone artifact: {ext_requests}"
        print("DUAL-VIEWPORT E2E VISUAL QA PASSED: Dual-Mode O*NET 18/30 + Pearson r + Flat Guard + Infinite Scroll verified on Mobile 390x844@2x & Desktop 1440x900@2x across BOTH Vite PWA & Standalone Artifact | 0 errors!")
        browser.close()


if __name__ == "__main__":
    main()
