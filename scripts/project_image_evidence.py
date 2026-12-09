"""Load real project images for browser evidence without changing app loading policy."""

PROJECT_IMAGES = 'img[src^="/projects/"]:visible'
CATALOG_IMAGES = '#work [data-project-capture="real"] img:visible'


def prepare_project_images(page, *, expected_catalog_count=None):
    if expected_catalog_count is not None:
        count = page.locator(CATALOG_IMAGES).count()
        if count != expected_catalog_count:
            raise AssertionError(f"Expected {expected_catalog_count} visible catalog images, got {count}")
    images = page.locator(PROJECT_IMAGES)
    count = images.count()
    if not count:
        raise AssertionError("No visible project images for screenshot evidence")
    loaded = []
    for index in range(count):
        image = images.nth(index)
        source = image.get_attribute("src")
        try:
            # Real scrolling exercises the site's existing lazy-loading policy.
            # Never set loading=eager or replace src for evidence.
            image.scroll_into_view_if_needed(timeout=5000)
            handle = image.element_handle(timeout=5000)
            try:
                page.wait_for_function(
                    "(img) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0",
                    arg=handle, timeout=10000)
                image.evaluate("""img => Promise.race([
                    img.decode(),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Image decode timeout')), 5000))
                ])""")
            finally:
                handle.dispose()
        except Exception as exc:
            raise AssertionError(f"Project evidence image failed to load/decode: {source}") from exc
        loaded.append(source)
    page.evaluate("window.scrollTo({top: 0, left: 0, behavior: 'instant'})")
    page.wait_for_function("window.scrollY === 0 && window.scrollX === 0", timeout=5000)
    if images.count() != count or not images.evaluate_all(
        "imgs => imgs.every(img => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0)"
    ):
        raise AssertionError("Project evidence images changed or disappeared after scrolling")
    return loaded
