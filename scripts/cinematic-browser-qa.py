"""Cinematic motion browser contract: real static export, three locales, both motion preferences."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT=Path("atlas-qa-artifacts/cinematic")
OUT.mkdir(parents=True,exist_ok=True)
cases=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True)
    for locale,route in [("en","/"),("ar","/ar/"),("tr","/tr/")]:
        for width,height in [(390,844),(1440,900)]:
            for reduced in ("reduce","no-preference"):
                page=browser.new_page(viewport={"width":width,"height":height},reduced_motion=reduced)
                row={"locale":locale,"width":width,"motion":reduced,"pass":False}
                errors=[]
                page.on("pageerror",lambda e:errors.append(str(e)))
                try:
                    response=page.goto("http://127.0.0.1:4173"+route,wait_until="networkidle")
                    assert response and response.status==200
                    scene=page.locator("[data-cinematic-scene]")
                    toggle=page.locator("[data-cinematic-toggle]")
                    root=page.locator("[data-cinematic-portfolio]")
                    depth=page.locator("[data-cinematic-depth]")
                    assert depth.count()==1
                    assert scene.count()==1 and scene.get_attribute("aria-hidden")=="true"
                    assert scene.evaluate("(e)=>getComputedStyle(e).pointerEvents")=="none"
                    assert page.locator("h1").is_visible()
                    chapter=page.locator("#work h2").first
                    assert page.locator("[data-cinematic-chapter]").count()==9
                    assert page.locator("[data-rahman-signature] span[aria-hidden=true]").count()==1
                    assert page.evaluate("document.documentElement.scrollWidth-innerWidth")<=2
                    page.wait_for_function("document.querySelector('[data-cinematic-portfolio]').dataset.cinematicMotion === "+json.dumps("off" if reduced=="reduce" else "on"))
                    if reduced=="reduce":
                        assert not toggle.is_visible()
                        assert scene.evaluate("(e)=>e.getAnimations({subtree:true}).length")==0
                        assert depth.evaluate("(e)=>getComputedStyle(e).transform")=="none"
                        chapter.scroll_into_view_if_needed()
                        assert chapter.is_visible()
                        assert not chapter.get_attribute("data-chapter-arrived")
                    else:
                        assert toggle.is_visible()
                        assert toggle.get_attribute("aria-pressed")=="true"
                        if width==1440:
                            hero=page.locator("[data-editorial-hero]").bounding_box()
                            page.mouse.move(hero["x"]+hero["width"]*.35,hero["y"]+hero["height"]*.3)
                            page.wait_for_function("document.querySelector('[data-cinematic-scene]').style.getPropertyValue('--cinema-x') !== ''")
                            stage=page.locator("[data-featured-showcase]")
                            stage.scroll_into_view_if_needed()
                            box=stage.bounding_box()
                            page.mouse.move(box["x"]+box["width"]*.75,box["y"]+box["height"]*.3)
                            page.wait_for_function("document.querySelector('[data-cinematic-depth]').dataset.depthActive === 'true'")
                            angles=depth.evaluate("(e)=>[parseFloat(e.style.getPropertyValue('--depth-x')),parseFloat(e.style.getPropertyValue('--depth-y'))]")
                            assert all(abs(a)<=4 for a in angles) and any(abs(a)>.1 for a in angles)
                            page.wait_for_timeout(200)
                            assert depth.evaluate("(e)=>getComputedStyle(e).transform")!="none"
                            # Dispatch a synchronous burst before the next frame.
                            # The last sample must win, with at most one hero/stage
                            # geometry read per frame and no synthetic touch response.
                            burst=page.evaluate("""async () => {
                              const hero=document.querySelector('[data-editorial-hero]');
                              const stage=document.querySelector('[data-featured-showcase]');
                              const scene=document.querySelector('[data-cinematic-scene]');
                              const hr=hero.getBoundingClientRect(), sr=stage.getBoundingClientRect();
                              const h=hero.getBoundingClientRect.bind(hero), s=stage.getBoundingClientRect.bind(stage);
                              let heroReads=0, stageReads=0;
                              hero.getBoundingClientRect=()=>{heroReads++;return h()};
                              stage.getBoundingClientRect=()=>{stageReads++;return s()};
                              try {
                                for(let i=0;i<80;i++)hero.dispatchEvent(new PointerEvent('pointermove',{
                                  pointerType:'mouse',clientX:sr.left+sr.width*(.2+i*.6/79),clientY:sr.top+sr.height*.4
                                }));
                                await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                                const actual=parseFloat(scene.style.getPropertyValue('--cinema-x'));
                                const expected=(sr.left+sr.width*.8-hr.left)/hr.width*100;
                                hero.dispatchEvent(new PointerEvent('pointermove',{pointerType:'touch',clientX:0,clientY:0}));
                                await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                                return {heroReads,stageReads,actual,expected,afterTouch:parseFloat(scene.style.getPropertyValue('--cinema-x'))};
                              } finally {delete hero.getBoundingClientRect;delete stage.getBoundingClientRect}
                            }""")
                            row["burst"]=burst
                            assert burst["heroReads"]==1 and burst["stageReads"]==1,burst
                            assert abs(burst["actual"]-burst["expected"])<=.5,burst
                            assert burst["afterTouch"]==burst["actual"],burst
                            page.mouse.move(1,1)
                            page.wait_for_function("!document.querySelector('[data-cinematic-depth]').hasAttribute('data-depth-active')")
                        else:
                            assert not depth.get_attribute("data-depth-active")
                        chapter.scroll_into_view_if_needed()
                        page.wait_for_function("document.querySelector('#work h2').dataset.chapterArrived === 'true'")
                        assert chapter.evaluate("(e)=>getComputedStyle(e,'::after').content")!="none"
                        assert chapter.evaluate("(e)=>getComputedStyle(e).opacity")=="1"
                        toggle.click()
                        assert toggle.get_attribute("aria-pressed")=="false"
                        page.wait_for_function("document.querySelector('[data-cinematic-portfolio]').dataset.cinematicMotion === 'off'")
                        assert scene.evaluate("(e)=>e.getAnimations({subtree:true}).length")==0
                        assert not scene.evaluate("(e)=>e.style.getPropertyValue('--cinema-x')")
                        assert depth.evaluate("(e)=>getComputedStyle(e).transform")=="none"
                        assert not depth.get_attribute("data-depth-active")
                        assert not chapter.get_attribute("data-chapter-arrived")
                        assert chapter.evaluate("(e)=>getComputedStyle(e,'::after').content")=="none"
                        toggle.click()
                        page.wait_for_function("document.querySelector('[data-cinematic-portfolio]').dataset.cinematicMotion === 'on'")
                    assert not errors,errors
                    page.screenshot(path=str(OUT/f"{locale}-{width}-{reduced}.png"),animations="disabled")
                    row["pass"]=True
                except Exception as exc:
                    row["error"]=str(exc)
                finally:
                    cases.append(row)
                    print(row,flush=True)
                    page.close()
    browser.close()
(OUT/"report.json").write_text(json.dumps(cases,indent=2))
print(f"{sum(x['pass'] for x in cases)}/{len(cases)} cinematic checks passed")
raise SystemExit(0 if len(cases)==12 and all(x["pass"] for x in cases) else 1)
