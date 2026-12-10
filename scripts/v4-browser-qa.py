#!/usr/bin/env python3
"""V5 end-to-end QA for languages, themes, projects and four new portfolio sections."""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import TimeoutError as PlaywrightTimeoutError, sync_playwright
from project_image_evidence import prepare_project_images

BASE = os.environ.get("ATLAS_BASE_URL", "http://127.0.0.1:4173").rstrip("/")
OUT = Path(os.environ.get("ATLAS_QA_OUTPUT", "atlas-qa-artifacts")) / "v4"
OUT.mkdir(parents=True, exist_ok=True)
COPY = {
    "en": {"backend": "Backend", "tools": "Tools & open source", "all": "All projects", "flow":"System flow", "network":"Network", "portrait":"Neural portrait"},
    "ar": {"backend": "الخلفية", "tools": "الأدوات والمصادر المفتوحة", "all": "كل المشاريع", "flow":"تدفق النظام", "network":"الشبكة", "portrait":"الوجه الرقمي"},
    "tr": {"backend": "Backend", "tools": "Araçlar ve açık kaynak", "all": "Tüm projeler", "flow":"Sistem akışı", "network":"Ağ", "portrait":"Dijital portre"},
}
CASES = [("desktop", 1280, 800), ("mobile", 375, 812)]
report, failures = [], []


def check(expression, message):
    if not expression:
        raise AssertionError(message)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True)
    for locale in ("en", "ar", "tr"):
        route = "/" if locale == "en" else "/" + locale + "/"
        for theme in ("light", "dark"):
            for label, width, height in CASES:
                name = f"{locale}-{theme}-{label}"
                context = browser.new_context(viewport={"width":width, "height":height},
                    color_scheme=theme, reduced_motion="reduce")
                context.add_init_script("if (!localStorage.getItem('portfolio-appearance')) localStorage.setItem('portfolio-appearance', " + json.dumps(theme) + ");")
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
                try:
                    response = page.goto(BASE + route, wait_until="networkidle", timeout=60000)
                    check(response is not None and response.status == 200, f"{name}: HTTP failure")
                    page.locator(f'html[data-theme="{theme}"]').wait_for(timeout=15000)
                    check(page.locator("html").get_attribute("lang") == locale,
                          f"{name}: wrong html lang")
                    directory = page.locator("[data-development-directory]")
                    check(directory.count() == 1 and directory.locator("[data-development-project]").count() == 15, f"{name}: incomplete development directory")
                    groups = directory.locator("[data-development-group]")
                    check(groups.count() == 4, f"{name}: missing development categories")
                    check(groups.evaluate_all("els => els.map(e => e.querySelectorAll('[data-development-project]').length)") == [6, 4, 3, 2], f"{name}: development category counts changed")
                    ids = directory.locator("[data-development-project]").evaluate_all("els => els.map(e => e.id)")
                    check(len(set(ids)) == 15 and all(ids) and "tabzest" in ids, f"{name}: development anchors missing or duplicated")
                    check(directory.locator("#tabzest a").get_attribute("href") == "https://www.linkedin.com/feed/update/urn:li:activity:7534354177750278145/", f"{name}: TABZEST evidence link changed")
                    directory_nav = directory.locator("[data-development-navigation]")
                    expected_groups = ["business", "tools", "platforms", "learning"]
                    check(directory_nav.locator("a").count() == 4 and
                          directory_nav.locator("a").evaluate_all("els => els.map(e => e.getAttribute('href'))") ==
                          ["#development-group-" + group for group in expected_groups],
                          f"{name}: development category navigation incomplete")
                    check(directory_nav.locator("a").evaluate_all("els => els.every(e => e.getBoundingClientRect().height >= 44 && document.querySelector(e.getAttribute('href')))"),
                          f"{name}: development category target or touch size invalid")
                    directory_nav.locator('a[href="#development-group-tools"]').click()
                    heading = directory.locator("#development-group-tools")
                    check(page.evaluate("location.hash") == "#development-group-tools",
                          f"{name}: native development category link failed")
                    check(heading.evaluate("""el => {
                        const top = el.getBoundingClientRect().top;
                        const header = document.querySelector('[data-portfolio-header]');
                        const pinned = header && ['sticky','fixed'].includes(getComputedStyle(header).position);
                        const bottom = pinned ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
                        return top >= bottom - 2 && top < innerHeight;
                    }"""), f"{name}: category heading obscured after native navigation")
                    page.evaluate("history.replaceState(null, '', location.pathname + location.search); window.scrollTo(0,0)")

                    if label == "mobile":
                        check(directory.locator("[data-development-project]").evaluate_all("items => items.filter(i => !i.querySelector('a')).every(i => i.getBoundingClientRect().height <= 180)"), f"{name}: directory is not compact on mobile")
                    check(page.locator("[data-portfolio-header]").count() == 1, f"{name}: expected exactly one main portfolio header")
                    stage = page.locator('[data-featured-showcase]')
                    check(stage.count() == 1, f"{name}: interactive project theatre missing")
                    if label == "mobile":
                        hero_meta = page.locator("[data-hero-meta]")
                        check(hero_meta.count() == 1 and hero_meta.locator("[data-hero-cv]").count() == 1 and
                              hero_meta.locator("[data-brand-profiles] a").count() == 3 and
                              hero_meta.locator("[data-hero-proof]").count() > 0,
                              f"{name}: mobile supporting links or proof were lost")
                        stage_box = stage.bounding_box()
                        meta_box = hero_meta.bounding_box()
                        check(stage_box is not None and meta_box is not None and
                              stage_box["y"] <= 600 and
                              meta_box["y"] >= stage_box["y"] + stage_box["height"] - 2,
                              f"{name}: featured image is not surfaced before secondary hero links: {stage_box}, {meta_box}")
                    visual_layout = stage.evaluate("""el => {
                        const screen = el.querySelector('[data-active-project]').getBoundingClientRect();
                        const details = el.querySelector('[class*="projectDetails"]').getBoundingClientRect();
                        return {screenBottom: screen.bottom, detailsTop: details.top};
                    }""")
                    check(visual_layout["detailsTop"] >= visual_layout["screenBottom"] - 2,
                          f"{name}: project copy obscures the real application screenshot")
                    # Actual rendered text must stay inside its action, not only
                    # the outer button rectangle (the old nowrap rule clipped text).
                    action_bounds = stage.evaluate("""el => {
                      const actions = [...el.querySelectorAll('[class*="detailsActions"] > a, [class*="detailsActions"] > button')];
                      return actions.map(action => {
                        const rect = action.getBoundingClientRect();
                        const range = document.createRange();
                        range.selectNodeContents(action);
                        const text = [...range.getClientRects()];
                        return {left:rect.left,right:rect.right,height:rect.height,
                          contained:text.every(r => r.left >= rect.left-1 && r.right <= rect.right+1 && r.top >= rect.top-1 && r.bottom <= rect.bottom+1)};
                      });
                    }""")
                    check(len(action_bounds) == 2 and all(a["contained"] and a["height"] >= 44 and a["left"] >= -2 and a["right"] <= width + 2 for a in action_bounds),
                          f"{name}: featured action text clipped or out of bounds: {action_bounds}")
                    fitflow_tab = stage.get_by_role("button", name="01 FitFlow", exact=True)
                    mizan_tab = stage.get_by_role("button", name="02 Mizan Finance", exact=True)
                    check(fitflow_tab.count() == 1 and mizan_tab.count() == 1,
                          f"{name}: project preview controls missing")
                    check(fitflow_tab.get_attribute("aria-pressed") == "true",
                          f"{name}: featured project initial state missing")
                    check(stage.locator('[data-active-project="fitflow"]').get_attribute("data-user-selected") == "false", f"{name}: initial LCP image must not animate")
                    if label == "mobile":
                        initial_cover = stage.locator('[data-active-project="fitflow"] img')
                        page.wait_for_function("() => { const im = document.querySelector('[data-active-project=fitflow] img'); return im && im.complete && im.naturalWidth > 0; }", timeout=15000)
                        check(initial_cover.evaluate("el => el.currentSrc.endsWith('/projects/fitflow-real-interface-720.webp')"),
                              f"{name}: low-density viewport did not select responsive hero derivative")
                    mizan_tab.click()
                    check(stage.locator('[data-active-project="mizan"]').get_attribute("data-user-selected") == "true", f"{name}: user-driven project transition not marked")
                    check(stage.locator('[data-active-project="mizan"] img').evaluate("(el) => getComputedStyle(el).animationName") == "none", f"{name}: reduced motion must suppress project transition")
                    check(mizan_tab.get_attribute("aria-pressed") == "true" and
                          fitflow_tab.get_attribute("aria-pressed") == "false",
                          f"{name}: featured tab did not switch")
                    check(stage.locator('[data-active-project="mizan"]').count() == 1 and
                          stage.locator('img[src="/projects/mizan-live-dashboard.webp"]').count() == 1 and
                          stage.locator('a[href="/work/mizan/"]').count() == 1,
                          f"{name}: Mizan featured preview missing screenshot or study")
                    fitflow_tab.focus()
                    fitflow_tab.press("Enter")
                    check(stage.locator('[data-active-project="fitflow"]').count() == 1 and
                          stage.locator('img[src="/projects/fitflow-real-interface.webp"]').count() == 1 and
                          stage.locator('a[href="/work/fitflow/"]').count() == 1,
                          f"{name}: keyboard could not restore FitFlow preview")
                    check(fitflow_tab.get_attribute("aria-pressed") == "true",
                          f"{name}: featured tab state not restored")
                    for project_id, screenshot in [
                        ("fitflow", "/projects/fitflow-real-interface.webp"),
                        ("mizan", "/projects/mizan-live-dashboard.webp"),
                    ]:
                        if project_id == "mizan":
                            mizan_tab.click()
                        cover = stage.locator(f'img[src="{screenshot}"]')
                        try:
                            # The cover swaps when the tab changes: wait (bounded) for this
                            # exact source to finish loading. A never-loading image still fails below.
                            page.wait_for_function(
                                "(src) => { const el = document.querySelector("
                                "`[data-featured-showcase] img[src=\"${src}\"]`);"
                                " return !!el && el.complete && el.naturalWidth > 0; }",
                                arg=screenshot, timeout=10000)
                        except PlaywrightTimeoutError:
                            pass
                        check(cover.count() == 1 and cover.evaluate(
                            "(el) => el.complete && el.naturalWidth > 0"),
                            f"{name}: {project_id} real screenshot not loaded")
                        check(stage.locator(f'a[href="{screenshot}"]').count() == 1,
                            f"{name}: {project_id} full-resolution capture link missing")
                    fitflow_tab.click()
                    enlarge = {
                        "en": "Enlarge screenshot",
                        "ar": "تكبير الصورة",
                        "tr": "Görseli büyüt",
                    }[locale]
                    enlarge_button = stage.get_by_role("button", name=enlarge, exact=True)
                    enlarge_button.click()
                    dialog = stage.locator("dialog")
                    check(dialog.count() == 1 and dialog.evaluate("(el) => el.open"),
                          f"{name}: full-image preview did not open")
                    full_image = dialog.locator('img[src="/projects/fitflow-real-interface.webp"]')
                    full_image.wait_for(state="visible", timeout=5000)
                    page.wait_for_function("""() => {
                      const img = document.querySelector('dialog[open] img');
                      return Boolean(img && img.complete && img.naturalWidth > 0);
                    }""", timeout=5000)
                    check(dialog.locator('a[href="/projects/fitflow-real-interface.webp"]').count() == 1,
                          f"{name}: lightbox missing original image link")
                    page.keyboard.press("Escape")
                    check(not dialog.evaluate("(el) => el.open"),
                          f"{name}: native Escape did not close full-image preview")
                    if label == "mobile":
                        vw = page.evaluate("window.innerWidth")
                        bounds = page.locator("#top h1").evaluate("""(el) => {
                            const range = document.createRange();
                            range.selectNodeContents(el);
                            const r = range.getBoundingClientRect();
                            return {left:r.left,right:r.right};
                        }""")
                        check(bounds["left"] >= -2 and bounds["right"] <= vw + 2,
                              f"{name}: visible hero heading text spills outside mobile viewport ({bounds}, width={vw})")
                        header_box = page.locator("[data-portfolio-header]").bounding_box()
                        check(header_box is not None and header_box["height"] <= 90,
                              f"{name}: mobile header still takes multiple rows")
                        github_metric = page.locator('section[class*="metrics"] > a[href="https://github.com/rahman-997"]')
                        github_box = github_metric.bounding_box()
                        check(github_box is not None and github_box["height"] <= 76 and
                              github_metric.evaluate("(el) => getComputedStyle(el).whiteSpace") == "nowrap",
                              f"{name}: GitHub metric URL wraps on mobile")
                        check(page.locator("[data-portfolio-header] button[title]").first.is_visible(),
                              f"{name}: theme toggle hidden on mobile")
                        menu = page.locator('button[aria-controls="portfolio-mobile-links"]')
                        check(menu.is_visible() and menu.get_attribute("aria-expanded") == "false",
                              f"{name}: mobile navigation trigger unavailable")
                        menu.click()
                        check(menu.get_attribute("aria-expanded") == "true" and
                              page.locator("#portfolio-mobile-links a[href='#work']").count() == 1,
                              f"{name}: mobile navigation did not reveal project link")
                        check(page.locator("#portfolio-mobile-links a[href='/ar/']").count() == 1 and
                              page.locator("#portfolio-mobile-links a[href='/tr/']").count() == 1,
                              f"{name}: mobile language switcher missing")
                        page.locator("#portfolio-mobile-links a[href='#work']").click()
                        check(menu.get_attribute("aria-expanded") == "false",
                              f"{name}: mobile navigation remains open after selection")
                        for target, expected_label in [
                            ("development", {"en":"In development","ar":"قيد التطوير","tr":"Geliştirilen projeler"}[locale]),
                            ("contact", {"en":"Contact","ar":"التواصل","tr":"İletişim"}[locale]),
                        ]:
                            menu.click()
                            shortcut = page.locator(f"#portfolio-mobile-links a[href='#{target}']")
                            check(shortcut.count() == 1 and expected_label in shortcut.inner_text(),
                                  f"{name}: missing localized {target} shortcut")
                            check(shortcut.bounding_box()["height"] >= 44,
                                  f"{name}: {target} shortcut touch target too small")
                            shortcut.click()
                            page.wait_for_function("(id) => location.hash === '#' + id", arg=target)
                            check(menu.get_attribute("aria-expanded") == "false",
                                  f"{name}: menu did not close after {target} shortcut")
                            page.wait_for_function("""id => {
                                const element = document.getElementById(id);
                                const header = document.querySelector('[data-portfolio-header]');
                                if (!element || !header) return false;
                                const top = element.getBoundingClientRect().top;
                                const pinned = ['sticky','fixed'].includes(getComputedStyle(header).position);
                                return top >= (pinned ? Math.max(0, header.getBoundingClientRect().bottom) : 0) - 2 && top < innerHeight;
                            }""", arg=target, timeout=5000)
                        page.evaluate("history.replaceState(null, '', location.pathname + location.search); window.scrollTo({top:0,behavior:'instant'})")
                        menu.click()
                        page.keyboard.press("Escape")
                        check(menu.get_attribute("aria-expanded") == "false" and
                              menu.evaluate("(el) => document.activeElement === el"),
                              f"{name}: Escape failed to dismiss mobile menu and return focus")
                        menu.click()
                        page.mouse.click(width / 2, height - 20)
                        check(menu.get_attribute("aria-expanded") == "false",
                              f"{name}: outside click failed to close mobile menu")
                        # Keyboard-only disclosure: ArrowDown opens and moves focus
                        # to the first link, then Shift+Tab out should dismiss it.
                        menu.focus()
                        menu.press("ArrowDown")
                        first_link = page.locator("#portfolio-mobile-links a[href='#work']")
                        check(menu.get_attribute("aria-expanded") == "true" and
                              first_link.evaluate("(el) => document.activeElement === el"),
                              f"{name}: ArrowDown did not open menu and focus first link")
                        page.keyboard.press("Shift+Tab")
                        check(menu.evaluate("(el) => document.activeElement === el"),
                              f"{name}: tab navigation could not return to menu")
                        page.keyboard.press("Shift+Tab")
                        check(menu.get_attribute("aria-expanded") == "false",
                              f"{name}: menu remained open after focus left navigation")
                    expected_dir = "rtl" if locale == "ar" else "ltr"
                    check(page.locator("html").get_attribute("dir") == expected_dir,
                          f"{name}: wrong document direction")
                    work = page.locator("#work")
                    check(work.locator("article").count() == 7,
                          f"{name}: missing public repositories")
                    check(work.locator('[data-project-capture="real"] figcaption').count() == 3 and
                          work.locator('[data-project-capture="unavailable"] img').count() == 0 and
                          work.locator('[data-project-capture="unavailable"]').count() == 4,
                          f"{name}: screenshot evidence labels do not match actual captures")
                    compact_evidence = work.locator('[data-project-capture="unavailable"]')
                    for panel in compact_evidence.all():
                        bounds = panel.bounding_box()
                        check(bounds is not None and 0 < bounds["height"] <= 96,
                              f"{name}: missing-capture panel consumes excessive space")
                        check(panel.locator("img").count() == 0 and bool(panel.inner_text().strip()),
                              f"{name}: missing capture is not disclosed")
                    fork_card = work.locator('[data-project-id="free-claude-code"]')
                    check(fork_card.get_attribute("data-project-media") == "text",
                          f"{name}: source-only fork incorrectly marked as image evidence")
                    check(work.locator("[data-card-study]").count() == 5,
                          f"{name}: case study paths missing")
                    bookhaven_card = work.locator('[data-project-id="bookbookhaven"]')
                    check(bookhaven_card.locator('img[src="/projects/bookhaven-real-interface.webp"]').count() == 1,
                          f"{name}: reviewed BookHaven screenshot missing from project card")
                    storage_notice = bookhaven_card.locator("[data-demo-notice]")
                    expected_storage = {"en":"temporary database storage","ar":"قاعدة بيانات مؤقتة","tr":"geçici veritabanı"}[locale]
                    check(storage_notice.count() == 1 and expected_storage in storage_notice.inner_text(),
                          f"{name}: BookHaven storage disclosure missing")
                    check(bookhaven_card.locator('[data-availability="limited"]').count() == 1,
                          f"{name}: BookHaven limited preview mislabeled")
                    eventify_card = work.locator('[data-project-id="eventify"]')
                    notice = eventify_card.locator("[data-demo-notice]")
                    check(notice.count() == 1 and len(notice.inner_text()) > 35,
                          f"{name}: Eventify dated demo limitations missing")
                    expected_notice = {"en": ("7 Dec 2026", "Full booking and delivery flows remain unverified"),
                                       "ar": ("7 كانون الأول 2026", "لم يُتحقق بعد"),
                                       "tr": ("7 Aralık 2026", "henüz tam doğrulanmadı")}[locale]
                    check(all(part in notice.inner_text() for part in expected_notice),
                          f"{name}: Eventify evidence date or remaining limitation missing")
                    limited_label = {"en":"limited", "ar":"محدودة", "tr":"sınırlı"}[locale]
                    check(limited_label in eventify_card.locator('a[href="https://eventify-web.onrender.com"]').inner_text().lower(),
                          f"{name}: Eventify demo link falsely implies full availability")
                    check(page.locator("#ai-lab").count() == 1, f"{name}: Atlas missing")
                    # V5: new sections must stay navigable and complete in all locales/themes.
                    for section in ("highlights", "process", "collaborate", "faq"):
                        check(page.locator("#" + section).count() == 1,
                              f"{name}: missing #{section}")
                    for slug in ("eventify", "bookhaven", "fitflow", "venues-api"):
                        check(page.locator(f'#highlights a[href="/work/{slug}/"]').count() == 1,
                              f"{name}: evidence link missing for {slug}")
                    check(page.locator("#process [data-workflow-step]").count() == 4,
                          f"{name}: wrong process step count")
                    check(page.locator("#collaborate [data-collaboration-card]").count() == 3,
                          f"{name}: wrong collaboration card count")
                    eyebrow = page.locator("[data-hero-eyebrow]")
                    check(eyebrow.count() == 1, f"{name}: hero identity eyebrow missing")
                    eyebrow_layout = eyebrow.evaluate("""el => {
                      const mark = el.querySelector('[data-hero-eyebrow-mark]');
                      const copy = el.querySelector('[data-hero-eyebrow-copy]');
                      if (!mark || !copy) return null;
                      const range = document.createRange();
                      range.selectNodeContents(copy);
                      const line = range.getClientRects()[0];
                      if (!line) return null;
                      const dot = mark.getBoundingClientRect();
                      const box = el.getBoundingClientRect();
                      return { aligned: Math.abs((dot.top + dot.bottom - line.top - line.bottom) / 2) <= 5,
                        inside: dot.left >= box.left - 2 && dot.right <= box.right + 2,
                        decorative: mark.getAttribute('aria-hidden') === 'true',
                        text: copy.textContent.trim().length > 0 };
                    }""")
                    check(eyebrow_layout is not None and all(eyebrow_layout.values()),
                          f"{name}: hero identity mark detached from first text line")
                    hero_actions = page.locator("#top [data-hero-actions]")
                    check(hero_actions.locator("a").count() == 2, f"{name}: hero paths not distinct")
                    for link in hero_actions.locator("a").all():
                        bounds = link.bounding_box()
                        check(bounds is not None and bounds["height"] >= 44 and
                              bounds["x"] >= -2 and bounds["x"] + bounds["width"] <= width + 2,
                              f"{name}: clipped or undersized hero action")
                    check(page.locator("#top [data-hero-proof]").count() == 3,
                          f"{name}: hero capability labels missing")
                    check(page.locator("#top [data-hero-cv]").get_attribute("aria-describedby") == "hero-cv-context",
                          f"{name}: CV link context missing")
                    hero_cta = page.locator('[data-studio-cta="hero"]')
                    check(hero_cta.count() == 1 and hero_cta.get_attribute("href") == "#collaborate",
                          f"{name}: project inquiry entry point missing")
                    check(page.locator("#collaborate [data-service-evidence]").count() == 3,
                          f"{name}: service evidence links missing")
                    brief = page.locator('#collaborate [data-brief-download]')
                    check(brief.count() == 1 and brief.get_attribute("href") == f"/briefs/project-brief-{locale}.txt",
                          f"{name}: localized brief download missing")
                    with page.expect_download(timeout=15000) as download_info:
                        brief.click()
                    download = download_info.value
                    check(download.suggested_filename == f"project-brief-{locale}.txt",
                          f"{name}: incorrect brief filename")
                    brief_text = download.path().read_text(encoding="utf-8")
                    check(all(f"{i}." in brief_text for i in range(1, 6)) and "linkedin.com/in/" in brief_text,
                          f"{name}: downloaded project brief content incomplete")
                    builder = page.locator("[data-brief-builder]")
                    builder.locator("summary").click()
                    generate = builder.locator("[data-brief-generate]")
                    clear_brief = builder.locator("[data-brief-clear]")
                    copy_brief = builder.locator("[data-brief-copy]")
                    preview_brief = builder.locator("[data-brief-preview]")
                    copy_status = builder.locator("[data-brief-copy-status]")
                    check(generate.is_disabled() and clear_brief.is_disabled() and copy_brief.is_disabled() and preview_brief.count() == 0,
                          f"{name}: empty brief actions enabled")
                    first_brief_field = builder.locator('[data-brief-field="0"]')
                    first_brief_field.fill("  ")
                    check(generate.is_disabled() and clear_brief.is_enabled() and copy_brief.is_disabled() and preview_brief.count() == 0,
                          f"{name}: whitespace-only draft cannot be cleared or can be downloaded/copied")
                    clear_brief.click()
                    check(first_brief_field.input_value() == "" and clear_brief.is_disabled(),
                          f"{name}: whitespace-only draft was not cleared")
                    brief_fields = {
                        "en": ["Project brief", "Product or business goal", "Target users and platforms", "Essential features", "Timeline and budget (optional)"],
                        "ar": ["وصف المشروع", "هدف المنتج أو النشاط التجاري", "المستخدمون والمنصات المستهدفة", "الميزات الأساسية", "المدة والميزانية (اختياري)"],
                        "tr": ["Proje özeti", "Ürün veya işletme hedefi", "Hedef kullanıcılar ve platformlar", "Temel özellikler", "Süre ve bütçe (isteğe bağlı)"],
                    }[locale]
                    brief_values = ["QA local brief — مثال", "Android / Web", "Offline — çevrimdışı", ""]
                    for index, value in enumerate(brief_values):
                        field = builder.locator(f'[data-brief-field="{index}"]')
                        check(field.locator("..").inner_text().strip() == brief_fields[index + 1], f"{name}: incorrect localized brief label {index}")
                        field.fill("  " + value + "  ")
                    check(generate.is_enabled(), f"{name}: brief download not enabled")
                    with page.expect_download(timeout=15000) as generated_info:
                        generate.click()
                    generated = generated_info.value
                    expected_brief = "\n".join([brief_fields[0], "", *[part for index, value in enumerate(brief_values) for part in [brief_fields[index + 1], value, ""]]])
                    check(generated.suggested_filename == f"my-project-brief-{locale}.txt" and generated.path().read_text(encoding="utf-8") == expected_brief, f"{name}: generated localized brief incorrect")
                    check(preview_brief.input_value() == expected_brief and preview_brief.get_attribute("readonly") is not None and copy_brief.is_enabled(), f"{name}: preview does not match download")
                    native_clipboard_tested = False
                    # Native clipboard writes are restricted to the disposable GitHub-hosted QA runner.
                    # Local developers and custom QA origins must never lose their clipboard contents.
                    if os.environ.get("GITHUB_ACTIONS") == "true" and os.environ.get("RUNNER_ENVIRONMENT") == "github-hosted" and BASE == "http://127.0.0.1:4173":
                        context.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE)
                        check(page.evaluate("isSecureContext && !!navigator.clipboard?.writeText"), f"{name}: native clipboard unavailable")
                        try:
                            copy_brief.click()
                            success_text = {"en":"Text copied.","ar":"تم نسخ النص.","tr":"Metin kopyalandı."}[locale]
                            page.wait_for_function("text => document.querySelector('[data-brief-copy-status]').textContent === text", arg=success_text)
                            check(page.evaluate("navigator.clipboard.readText()") == expected_brief, f"{name}: native clipboard differs")
                            native_clipboard_tested = True
                        finally:
                            page.evaluate("navigator.clipboard.writeText('')")
                            context.clear_permissions()
                    # Mock clipboard only in this isolated QA page, never the user's clipboard.
                    page.evaluate("""() => {
                        Object.defineProperty(navigator, 'clipboard', {configurable:true,value:{writeText:async text=>{window.__briefQaCopy=text}}})
                    }""")
                    try:
                        copy_brief.click()
                        page.wait_for_function("() => typeof window.__briefQaCopy === 'string'")
                        check(page.evaluate("window.__briefQaCopy") == expected_brief, f"{name}: copied text differs")
                        check(copy_status.inner_text().strip() == {"en":"Text copied.","ar":"تم نسخ النص.","tr":"Metin kopyalandı."}[locale], f"{name}: success announcement missing")
                        page.evaluate("""() => {
                            Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('QA denial')}}})
                        }""")
                        copy_brief.click()
                        page.wait_for_function("""() => {
                            const p=document.querySelector('[data-brief-preview]');
                            return document.activeElement===p && p.selectionStart===0 && p.selectionEnd===p.value.length;
                        }""")
                        check(copy_status.inner_text().strip() == {"en":"Automatic copying unavailable. Select and copy the preview text manually.","ar":"النسخ التلقائي غير متاح. حدّد نص المعاينة وانسخه يدوياً.","tr":"Otomatik kopyalama kullanılamıyor. Önizleme metnini seçip elle kopyalayın."}[locale], f"{name}: manual copy announcement missing")
                        # A missing API is different from a rejected permission.
                        page.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined})")
                        copy_brief.click()
                        page.wait_for_function("""() => {
                            const p=document.querySelector('[data-brief-preview]');
                            return document.activeElement===p && p.selectionStart===0 && p.selectionEnd===p.value.length;
                        }""")
                        check(copy_status.inner_text().strip() != "", f"{name}: missing-API fallback not announced")
                        # Control the promise resolution to exercise asynchronous stale-result guards.
                        page.evaluate("""() => {
                            Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
                                writeText:()=>new Promise((resolve,reject)=>{window.__briefAttempts=(window.__briefAttempts||0)+1;window.__briefPending={resolve,reject}})
                            }})
                        }""")
                        copy_brief.click()
                        page.wait_for_function("() => !!window.__briefPending")
                        check(copy_brief.is_disabled() and copy_brief.get_attribute("aria-busy") == "true", f"{name}: copy action not locked while pending")
                        first_brief_field.fill("QA changed")
                        check(copy_brief.is_disabled(), f"{name}: editing released pending clipboard lock")
                        copy_brief.evaluate("(el) => el.click()")
                        check(page.evaluate("window.__briefAttempts") == 1, f"{name}: overlapping clipboard writes")
                        page.evaluate("""async () => {
                            window.__briefPending.reject(new Error('QA late denial'));
                            delete window.__briefPending;
                            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
                        }""")
                        check(copy_status.inner_text().strip() == "" and page.evaluate("document.activeElement !== document.querySelector('[data-brief-preview]')"), f"{name}: stale rejection moved focus or announced an outdated draft")
                        check(copy_brief.is_enabled() and copy_brief.get_attribute("aria-busy") == "false", f"{name}: clipboard lock not released after rejection")
                        copy_brief.click()
                        page.wait_for_function("() => !!window.__briefPending")
                        builder.locator("[data-brief-clear]").click()
                        check(copy_brief.is_disabled() and copy_brief.get_attribute("aria-busy") == "true", f"{name}: clear released an unresolved clipboard lock")
                        page.evaluate("""async () => {
                            window.__briefPending.resolve();
                            delete window.__briefPending;
                            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
                        }""")
                        check(copy_status.inner_text().strip() == "" and copy_brief.get_attribute("aria-busy") == "false", f"{name}: stale success or unreleased lock after clear")
                    finally:
                        page.evaluate("() => {delete navigator.clipboard;delete window.__briefQaCopy;delete window.__briefPending;delete window.__briefAttempts}")
                    check(clear_brief.is_disabled(), f"{name}: cleared draft action still enabled")
                    check(generate.is_disabled() and copy_brief.is_disabled() and preview_brief.count() == 0 and all(builder.locator(f'[data-brief-field="{index}"]').input_value() == "" for index in range(4)), f"{name}: brief draft not cleared")
                    builder.locator("summary").click()
                    check(page.locator("#faq details").count() == 4,
                          f"{name}: FAQ details unavailable")
                    faq_first = page.locator("#faq details").first
                    faq_first.locator("summary").click()
                    check(faq_first.evaluate("(el) => el.open"),
                          f"{name}: native FAQ did not open")
                    faq_first.locator("summary").press("Enter")
                    check(not faq_first.evaluate("(el) => el.open"),
                          f"{name}: keyboard could not close FAQ")
                    check(page.locator("#work").get_by_role("link", name="Source code" if locale == "en" else "الكود المصدري" if locale == "ar" else "Kaynak kod").count() == 7,
                          f"{name}: project source links missing")
                    allowed_public = {"eventify","bookbookhaven","fitflow-gym","venues-api","mizan-finance","portfolio","free-claude-code"}
                    repository_links = page.locator('a[href^="https://github.com/rahman-997/"]').evaluate_all(
                        "(links) => links.map(a => a.getAttribute('href')).filter(Boolean)")
                    for link in repository_links:
                        repo_id = link.split("https://github.com/rahman-997/", 1)[1].split("/", 1)[0]
                        check(repo_id in allowed_public, f"{name}: unexpected GitHub repository link")
                    for count,kind in [(1,"backend"),(2,"tools"),(7,"all")]:
                        page.get_by_role("button", name=COPY[locale][kind], exact=True).click()
                        check(work.locator("article").count() == count,
                              f"{name}: {kind} filter expected {count} projects")
                    availability = work.locator("#portfolio-availability")
                    for kind, count in [("demo", 2), ("limited", 2), ("source", 2), ("api", 1)]:
                        availability.select_option(kind)
                        check(work.locator("article").count() == count and
                              work.locator(f'[data-availability="{kind}"]').count() == count,
                              f"{name}: availability filter {kind} mismatch")
                    availability.select_option("all")
                    sort_control = page.locator("#portfolio-project-sort")
                    check(sort_control.count() == 1, f"{name}: project sort control missing")
                    initial_ids = work.locator("article").evaluate_all("(els) => els.map(e => e.dataset.projectId)")
                    sort_control.select_option("name")
                    page.wait_for_function("() => document.querySelector('#work article')?.dataset.projectId === 'bookbookhaven'")
                    check(work.locator("article").count() == 7, f"{name}: sorting changed project count")
                    sort_control.select_option("study")
                    page.wait_for_function("() => document.querySelector('#work article')?.dataset.projectId === 'fitflow-gym'")
                    check(work.locator("article").evaluate_all("(els) => els.slice(0,5).every(e => e.querySelector('[data-card-study]'))"), f"{name}: case study sorting failed")
                    sort_control.select_option("featured")
                    page.wait_for_function("(ids) => JSON.stringify([...document.querySelectorAll('#work article')].map(e => e.dataset.projectId)) === JSON.stringify(ids)", arg=initial_ids)

                    check(work.locator("article").count() == 7, f"{name}: availability reset failed")
                    search = page.get_by_role("searchbox")
                    check(search.count() == 1 and search.is_visible(),
                          f"{name}: project search unavailable")
                    work.locator("button").first.focus()
                    page.keyboard.press("/")
                    check(not search.evaluate("(el) => document.activeElement === el"),
                          f"{name}: unmodified slash must not steal focus")
                    page.keyboard.press("Alt+/")
                    check(search.evaluate("(el) => document.activeElement === el"),
                          f"{name}: Alt+/ shortcut did not focus project search")
                    check(search.get_attribute("aria-keyshortcuts") == "Alt+/", f"{name}: shortcut metadata missing")
                    availability.select_option("source")
                    search.fill("Mizan")
                    check(work.locator("article").count() == 1 and
                          work.locator("article h3").first.inner_text() == "Mizan Finance",
                          f"{name}: project search failed to find Mizan")
                    work.locator('button[data-project-view="list"]').click()
                    check(work.locator('[data-project-layout="list"]').count() == 1 and
                          work.locator("article").count() == 1 and
                          not work.locator("article figure").is_visible(),
                          f"{name}: compact layout lost filtered results or failed to hide media")
                    work.locator('button[data-project-view="gallery"]').click()
                    check(work.locator('[data-project-layout="gallery"]').count() == 1 and
                          work.locator("article figure").is_visible(),
                          f"{name}: gallery layout did not restore media")
                    work.locator("button[data-project-reset]").click()
                    check(work.locator("article").count() == 7 and search.input_value() == "" and availability.input_value() == "all",
                          f"{name}: explicit filter reset failed")
                    search.fill("not-a-real-project-928364")
                    check(work.locator("article").count() == 0 and
                          work.locator("[data-empty-project-results]").is_visible(),
                          f"{name}: empty-state search regression")
                    work.locator("[data-empty-project-results] button").click()
                    check(work.locator("article").count() == 7 and search.input_value() == "" and availability.input_value() == "all",
                          f"{name}: clearing project search failed")
                    project_index = work.locator("[data-project-index]")
                    project_index.locator("summary").click()
                    check(project_index.locator("a").count() == 7, f"{name}: project index count")
                    project_index.locator('a[href="#project-mizan-finance"]').click()
                    check(page.evaluate("location.hash") == "#project-mizan-finance" and
                          work.locator("#project-mizan-finance").count() == 1,
                          f"{name}: native project deep link failed")
                    project_index.locator("summary").click()
                    search.fill("FitFlow")
                    recovery = work.locator("[data-project-recovery]")
                    check(recovery.is_visible() and search.input_value() == "FitFlow" and
                          work.locator("#project-mizan-finance").count() == 0,
                          f"{name}: hidden linked project did not preserve filters or offer recovery")
                    recovery.locator("button").click()
                    check(search.input_value() == "" and work.locator("article").count() == 7 and
                          work.locator("#project-mizan-finance").evaluate("(el) => document.activeElement === el") and
                          recovery.count() == 0,
                          f"{name}: linked project recovery or focus failed")
                    page.locator("#ai-lab").scroll_into_view_if_needed()
                    check(page.locator("#ai-lab").get_attribute("data-atlas-motion") == "paused" and
                          page.locator("#ai-lab animateMotion").count() == 0,
                          f"{name}: reduced-motion Atlas runs decorative animation")
                    page.get_by_role("button", name=COPY[locale]["flow"], exact=True).click()
                    check(page.get_by_label("Illustrative five-stage engineering flow").count() == 1,
                          f"{name}: atlas mode switch broken")
                    page.get_by_role("button", name=COPY[locale]["network"], exact=True).click()
                    check(page.locator("#ai-lab [role='group'] button[data-atlas-node][aria-pressed]").count() == 8,
                          f"{name}: Atlas network lost nodes")
                    page.get_by_role("button", name=COPY[locale]["portrait"], exact=True).click()
                    # The portrait is code-split. Wait for the real SVG, not its loading status.
                    portrait = page.locator("#ai-lab [role='img']").filter(has=page.locator("svg"))
                    portrait.wait_for(state="visible", timeout=10000)
                    check(portrait.count() == 1 and
                          page.locator("#ai-lab [aria-busy='true']").count() == 0,
                          f"{name}: portrait view missing or still loading")
                    page.get_by_role("button", name=COPY[locale]["network"], exact=True).click()
                    # Offscreen rendering must not break native fragment navigation or content.
                    for fragment, selector, minimum in (
                        ("process", "#process [data-workflow-step]", 4),
                        ("systems", "#systems article", 3),
                    ):
                        page.evaluate("(fragment) => { location.hash = fragment; }", fragment)
                        cards = page.locator(selector)
                        check(cards.count() >= minimum, f"{name}: #{fragment} cards missing")
                        for card in cards.all():
                            card.scroll_into_view_if_needed(timeout=10000)
                            # Full-page captures must not omit static card contents.
                            check(card.evaluate("el => getComputedStyle(el).contentVisibility === 'visible' || !('contentVisibility' in getComputedStyle(el))"),
                                  f"{name}: #{fragment} static card may be skipped in full-page captures")
                            heading = card.locator("h3")
                            heading.wait_for(state="visible", timeout=10000)
                            check(bool(heading.inner_text().strip()) and heading.evaluate(
                                "el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; }"),
                                f"{name}: offscreen #{fragment} heading not rendered")
                    page.evaluate("() => { history.replaceState(null, '', location.pathname + location.search); }")
                    # Theme toggle must work and persist after page navigation.
                    button = page.locator('button[title*="theme"], button[title*="الوضع"], button[title*="temaya"]')
                    if button.count() == 0:
                        button = page.locator("[data-portfolio-header] button").first
                    button.click()
                    next_theme = "light" if theme == "dark" else "dark"
                    page.locator(f'html[data-theme="{next_theme}"]').wait_for(timeout=5000)
                    check(page.evaluate("localStorage.getItem('portfolio-appearance')") == next_theme,
                          f"{name}: theme not saved")
                    page.reload(wait_until="networkidle")
                    page.locator(f'html[data-theme="{next_theme}"]').wait_for(timeout=15000)
                    # Toggle back to initial state before taking the reference screenshot.
                    page.locator("[data-portfolio-header] button").first.click()
                    page.locator(f'html[data-theme="{theme}"]').wait_for(timeout=5000)
                    if label == "mobile":
                        page.add_script_tag(path=os.environ.get("ATLAS_AXE_SCRIPT", "node_modules/axe-core/axe.min.js"))
                        for section_id in ("header", "top", "work", "highlights", "process", "collaborate", "faq", "contact"):
                            violations = page.evaluate("""async (section) => {
                                const root = section === "header" ? document.querySelector("[data-portfolio-header]") : document.getElementById(section);
                                if (!root) throw new Error("Missing accessibility audit root: " + section);
                                const issues = await axe.run(root, {
                                    runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']},
                                    rules: {'region': {enabled: false}},
                                });
                                return issues.violations.map(v => ({
                                    id: v.id, nodes: v.nodes.map(n => n.target),
                                }));
                            }""", section_id)
                            check(not violations, f"{name}: {section_id} accessibility: {violations}")
                    # Atlas is interactive below the fold, but it must remain painted
                    # in exported full-page screenshots as well. CSS content-visibility:
                    # auto on its ancestor creates a blank rectangle in CI evidence.
                    atlas_paint = page.locator("#ai-lab").evaluate(
                        "(el) => getComputedStyle(el.parentElement).contentVisibility")
                    check(atlas_paint != "auto",
                          f"{name}: Atlas would render as a blank offscreen region in full-page capture")
                    overflow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                    check(overflow <= 2, f"{name}: horizontal overflow {overflow}px")
                    loaded_images = prepare_project_images(page, expected_catalog_count=3)
                    check(not errors, f"{name}: browser exceptions {errors}")
                    if label == "mobile":
                        page.screenshot(path=str(OUT / (name + ".png")), full_page=True,
                                        animations="disabled")
                    report.append({"case":name,"status":"pass","projects":7,
                                   "overflow":overflow,"themePersistence":"pass",
                                   "decodedProjectImages":loaded_images,"briefNativeClipboardTested":native_clipboard_tested,"briefAsyncGuards":True})
                    print("PASS", name, "RTL", expected_dir, "filter / theme / Atlas", flush=True)
                except Exception as exc:
                    failures.append({"case":name,"error":str(exc)})
                    print("FAIL", name, exc, file=sys.stderr, flush=True)
                    try:
                        page.screenshot(path=str(OUT/(name+"-failure.png")), full_page=True, timeout=8000)
                    except Exception:
                        pass
                finally:
                    context.close()
    # With motion allowed, decorative effects start only while Atlas is visible.
    context = browser.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="no-preference")
    page = context.new_page()
    try:
        page.goto(BASE + "/", wait_until="networkidle")
        atlas = page.locator("#ai-lab")
        check(atlas.get_attribute("data-atlas-motion") == "paused" and atlas.locator("animateMotion").count() == 0,
              "offscreen Atlas must start static")
        atlas.scroll_into_view_if_needed()
        page.locator('#ai-lab[data-atlas-motion="running"]').wait_for(timeout=5000)
        check(atlas.locator("animateMotion").count() == 1, "visible Atlas animation missing")
        page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
        page.locator('#ai-lab[data-atlas-motion="paused"]').wait_for(timeout=5000)
        check(atlas.locator("animateMotion").count() == 0, "offscreen Atlas animation not stopped")
        report.append({"case":"atlas-motion-visibility","status":"pass"})
    except Exception as exc:
        failures.append({"case":"atlas-motion-visibility","error":str(exc)})
    finally:
        context.close()
    # Locale navigation must not download other routes before a visitor chooses them.
    context = browser.new_context(viewport={"width":1280,"height":800})
    page = context.new_page()
    requests = []
    page.on("request", lambda request: requests.append(request.url))
    try:
        page.goto(BASE + "/", wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(1500)
        from urllib.parse import urlsplit
        paths = [urlsplit(url).path for url in requests if url.startswith(BASE + "/")]
        unexpected = [path for path in paths if path == "/ar" or path == "/tr" or
                      path.startswith(("/ar/", "/tr/", "/ar.txt", "/tr.txt", "/ar.rsc", "/tr.rsc"))]
        check(not unexpected, f"Unrequested locale routes downloaded: {unexpected}")
        page.locator('[data-portfolio-header] a[href="/ar/"]:visible').first.click()
        page.wait_for_url(BASE + "/ar/", timeout=15000)
        page.locator('html[lang="ar"][dir="rtl"]').wait_for(timeout=15000)
        report.append({"case":"locale-navigation-no-prefetch","status":"pass"})
    except Exception as exc:
        failures.append({"case":"locale-navigation-no-prefetch","error":str(exc)})
    finally:
        context.close()
    # True no-JavaScript test: verify localized direction is present on raw static HTML.
    for locale in ("ar","tr"):
        context = browser.new_context(java_script_enabled=False)
        page = context.new_page()
        try:
            page.goto(BASE + "/" + locale + "/", wait_until="domcontentloaded")
            check(page.locator("html").get_attribute("lang") == locale, f"{locale}: no-JS lang")
            check(page.locator("html").get_attribute("dir") == ("rtl" if locale == "ar" else "ltr"),
                  f"{locale}: no-JS dir")
            check(page.locator("#work article").count() == 7, f"{locale}: no-JS projects")
        except Exception as exc:
            failures.append({"case":locale+"-no-js","error":str(exc)})
        finally:
            context.close()
    # Direct standalone routes must restore a stored theme and retain it across navigation.
    for width in (320, 1280):
        context = browser.new_context(viewport={"width":width,"height":820}, reduced_motion="reduce")
        context.add_init_script("if (!localStorage.getItem('portfolio-appearance')) localStorage.setItem('portfolio-appearance', 'light');")
        page = context.new_page()
        name = f"standalone-appearance-{width}"
        try:
            page.goto(BASE + "/resume/", wait_until="networkidle")
            page.locator('html[data-theme="light"][lang="en"][dir="ltr"]').wait_for()
            reader = page.locator("[data-reader-navigation]")
            check(page.locator("h1").bounding_box()["y"] < reader.bounding_box()["y"], f"{name}: resume heading below language panel")
            check(page.locator("[data-hero-language-jump] a").count() == 2, f"{name}: missing compact resume language shortcuts")
            check(reader.locator('a[href="/ar/#about"]').count() == 1 and reader.locator('a[href="/tr/#about"]').count() == 1, f"{name}: resume locale links missing")
            for language, direction in (("ar","rtl"),("tr","ltr")):
                translated = page.locator(f'[data-resume-translation="{language}"]')
                check(translated.count() == 1 and translated.get_attribute("dir") == direction, f"{name}: resume translation missing")
                translated.locator("summary").click()
                check(translated.locator("[data-resume-section]").count() == 5 and translated.locator('[data-resume-section="projects"]').is_visible(), f"{name}: incomplete resume translation")
                check(page.evaluate("document.documentElement.scrollWidth - innerWidth") <= 2, f"{name}: translated resume overflow")
                translated.locator("summary").click()
            page.locator('[data-translation-links] a[href="#resume-ar"]').click()
            page.wait_for_function("document.querySelector('[data-resume-translation=ar]').open")
            check(page.evaluate("location.hash") == "#resume-ar", f"{name}: direct resume fragment missing")
            page.locator('[data-resume-translation="ar"] summary').click()
            control = page.locator("[data-standalone-theme]")
            check(control.is_visible(), f"{name}: missing resume theme control")
            check(page.evaluate("document.documentElement.scrollWidth - innerWidth") <= 2, f"{name}: resume overflow")
            control.click()
            page.locator('html[data-theme="dark"]').wait_for()
            check(page.evaluate("localStorage.getItem('portfolio-appearance')") == "dark", f"{name}: theme not stored")
            page.goto(BASE + "/work/fitflow/", wait_until="networkidle")
            page.locator('html[data-theme="dark"][lang="en"][dir="ltr"]').wait_for()
            page.locator("[data-standalone-theme]").click()
            page.locator('html[data-theme="light"]').wait_for()
            page.reload(wait_until="networkidle")
            page.locator('html[data-theme="light"]').wait_for()
            reader = page.locator("[data-reader-navigation]")
            check(reader.locator('[data-localized-study-summary] section[lang="ar"][dir="rtl"]').count() == 1 and reader.locator('[data-localized-study-summary] section[lang="tr"]').count() == 1, f"{name}: missing bilingual project summary")
            reader.locator('a[href="/ar/#work"]').click()
            page.wait_for_url(BASE + "/ar/#work")
            page.locator('html[data-theme="light"][lang="ar"][dir="rtl"]').wait_for()
            report.append({"case":name,"status":"pass"})
        except Exception as exc:
            failures.append({"case":name,"error":str(exc)})
        finally:
            context.close()
    # Case-study QA: project pages are part of the portfolio experience.
    # Check the actual rendered heading text bounds, not only document scrollWidth
    # (overflow:hidden could otherwise hide a clipped heading).
    for width in (320, 390, 820):
        context = browser.new_context(viewport={"width": width, "height": 820}, reduced_motion="reduce")
        page = context.new_page()
        for slug in ("fitflow", "mizan", "bookhaven", "eventify", "venues-api"):
            name = f"case-study-{slug}-{width}"
            try:
                response = page.goto(BASE + "/work/" + slug + "/", wait_until="networkidle", timeout=60000)
                check(response is not None and response.status == 200,
                      f"{name}: page did not load")
                title = page.locator("article h1")
                check(title.count() == 1 and title.is_visible(),
                      f"{name}: missing visible title")
                check(title.bounding_box()["y"] < page.locator("[data-reader-navigation]").bounding_box()["y"], f"{name}: project title below language panel")
                check(page.locator("[data-hero-language-jump] a").count() == 2, f"{name}: missing compact case-study language shortcuts")
                text_bounds = title.evaluate("""(el) => {
                    const range = document.createRange();
                    range.selectNodeContents(el);
                    const rect = range.getBoundingClientRect();
                    return {left:rect.left, right:rect.right, width:rect.width};
                }""")
                check(text_bounds["left"] >= -2 and text_bounds["right"] <= width + 2,
                      f"{name}: clipped case study heading {text_bounds}")
                check(page.locator('a[href^="https://github.com/rahman-997/"]').count() >= 1,
                      f"{name}: no verifiable source link")
                if slug in ("mizan", "fitflow", "bookhaven"):
                    img = page.locator("article figure img")
                    check(img.count() == 1 and img.evaluate("(el) => el.complete && el.naturalWidth > 0"),
                          f"{name}: project image did not load")
                    src = img.get_attribute("src") or ""
                    check(src.startswith("/projects/"),
                          f"{name}: static export must use a local asset, got {src}")
                    caption = page.locator("article figure figcaption")
                    check(caption.count() == 1 and len(caption.inner_text().strip()) > 12,
                          f"{name}: missing project image description")
                check(page.locator("[data-study-brand]").count() == 1, f"{name}: editorial identity missing")
                contents = page.locator("[data-study-contents]")
                check(contents.locator("a").count() == 6, f"{name}: contents links missing")
                contents.locator('a[href="#architecture"]').click()
                check(page.evaluate("location.hash") == "#architecture" and page.locator("#architecture").count() == 1, f"{name}: native contents navigation failed")
                related = page.locator("[data-related-studies]")
                check(related.locator('a[href^="/work/"]').count() == 4 and related.locator(f'a[href="/work/{slug}/"]').count() == 0, f"{name}: related case studies invalid")
                if slug in ("fitflow", "mizan", "bookhaven", "eventify", "venues-api"):
                    for language, direction in (("ar","rtl"),("tr","ltr")):
                        translated = page.locator(f'[data-study-translation="{language}"]')
                        check(translated.count() == 1 and translated.get_attribute("dir") == direction, f"{name}: translated case study missing")
                        translated.locator("summary").click()
                        check(translated.locator('[data-translation-section="architecture"]').is_visible() and translated.locator("[data-translation-section]").count() == 8, f"{name}: translated content incomplete")
                        translated.locator("summary").click()
                page.locator('[data-translation-links] a[href="#study-tr"]').click()
                page.wait_for_function("document.querySelector('[data-study-translation=tr]').open")
                check(page.evaluate("location.hash") == "#study-tr", f"{name}: direct study fragment missing")
                page.locator('[data-study-translation="tr"] summary').click()
                expected_availability = {"fitflow":"demo","bookhaven":"limited","mizan":"source","eventify":"limited","venues-api":"api"}[slug]
                check(page.locator(f'[data-study-availability="{expected_availability}"]').count() == 1,
                      f"{name}: availability disclosure missing")
                demo = page.locator("[data-study-demo]")
                check(demo.count() == (0 if slug == "mizan" else 1), f"{name}: unexpected demo link")
                if slug == "eventify":
                    check("limited" in demo.inner_text().lower(), f"{name}: limited preview mislabeled")
                    check(page.locator("article figure img").count() == 0,
                          f"{name}: unverified preview image should stay hidden")
                overflow = page.evaluate("document.documentElement.scrollWidth - window.innerWidth")
                check(overflow <= 2, f"{name}: horizontal overflow {overflow}px")
                if width == 390 and slug in ("mizan", "fitflow", "bookhaven"):
                    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
                    page.screenshot(path=str(OUT/(name+".png")), animations="disabled")
                report.append({"case":name,"status":"pass","overflow":overflow})
                print("PASS", name, flush=True)
            except Exception as exc:
                failures.append({"case":name,"error":str(exc)})
                print("FAIL", name, exc, file=sys.stderr, flush=True)
                try:
                    page.screenshot(path=str(OUT/(name+"-failure.png")), animations="disabled")
                except Exception:
                    pass
        context.close()
    browser.close()
(OUT/"report.json").write_text(json.dumps({"passed":report,"failed":failures},ensure_ascii=False,indent=2))
if failures:
    raise SystemExit(1)
print("Portfolio V5 browser QA passed: languages, themes, workflow, FAQ and WCAG, no-JS RTL",flush=True)
