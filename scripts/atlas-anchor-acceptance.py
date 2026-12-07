"""Read-only browser reproduction of Atlas heading occlusion on real hash navigation."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = "http://127.0.0.1:4173"
OUT = Path("anchor-evidence")
OUT.mkdir(exist_ok=True)
SHA = os.environ["EXPECTED_SHA"]
REPORT = []
SIZES = [(320,700),(390,844),(761,1000),(820,1000),(1024,768),(1440,900)]
GEOMETRY = """() => {
 const header = document.querySelector('[data-portfolio-header]');
 const heading = document.querySelector('#ai-lab-heading');
 const h = header.getBoundingClientRect(), t = heading.getBoundingClientRect();
 const style = getComputedStyle(header);
 const obstruction = Math.max(0, Math.min(h.bottom,innerHeight));
 return {hash:location.hash,headerPosition:style.position,headerBottom:h.bottom,
  headingTop:t.top,headingBottom:t.bottom,viewport:innerHeight,
  scrollY,margin:getComputedStyle(document.querySelector('#ai-lab')).scrollMarginTop,
  visible:t.top>=obstruction-1 && t.bottom<=innerHeight+1 && t.height>0};
}"""
def observe(page, label):
    page.wait_for_function("location.hash === '#ai-lab'",timeout=8000)
    # Wait for scroll to settle; do not hide headers or change page CSS.
    previous=None
    stable=0
    for _ in range(50):
        current=page.evaluate(GEOMETRY)
        if previous is not None and abs(current["scrollY"]-previous["scrollY"])<1:
            stable+=1
        else:
            stable=0
        if stable>=4 and current["scrollY"]>0:
            break
        previous=current
        page.wait_for_timeout(100)
    result=page.evaluate(GEOMETRY)
    page.screenshot(path=str(OUT/(label+".png")),animations="disabled")
    return result

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True)
    for path,lang in [("/","en"),("/ar/","ar"),("/tr/","tr")]:
        for width,height in SIZES:
            for reduced in (["reduce","no-preference"] if width==820 else ["reduce"]):
                for action in ("fragment","navigation"):
                    label=f"{lang}-{width}-{reduced}-{action}"
                    page=browser.new_page(viewport={"width":width,"height":height},reduced_motion=reduced)
                    row={"locale":lang,"width":width,"height":height,"motion":reduced,"action":action}
                    try:
                        response=page.goto(ROOT+path+("#ai-lab" if action=="fragment" else ""),wait_until="networkidle",timeout=30000)
                        assert response and response.status==200
                        assert page.locator("[data-deploy-commit]").first.get_attribute("data-deploy-commit")==SHA
                        if action=="navigation":
                            if width<=1220:
                                page.locator("button[aria-controls='portfolio-mobile-links']").click()
                                page.locator("#portfolio-mobile-links a[href='#ai-lab']").click()
                            else:
                                page.locator("[data-portfolio-header] a[href='#ai-lab']").filter(visible=True).first.click()
                        row.update(observe(page,label))
                        row["pass"]=row["visible"]
                    except Exception as exc:
                        row.update({"pass":False,"error":str(exc)[:1000]})
                    finally:
                        REPORT.append(row)
                        print(label, "PASS" if row["pass"] else "FAIL",flush=True)
                        page.close()
    browser.close()
(OUT/"report.json").write_text(json.dumps({"sha":SHA,"cases":REPORT},indent=2))
print(f"{sum(r['pass'] for r in REPORT)}/{len(REPORT)} anchor cases passed",flush=True)
raise SystemExit(0 if all(r["pass"] for r in REPORT) else 1)
