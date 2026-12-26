"""Optional offline integration test. Requires Playwright for Python and Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def exercise(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 850}, offline=True)
    page.set_default_timeout(4000)
    errors, network = [], []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("console", lambda event: errors.append(event.text) if event.type == "error" else None)
    page.on("request", lambda req: network.append(req.url) if req.url.startswith(("http:", "https:")) else None)
    page.goto((ROOT / "index.html").as_uri())
    get = page.locator
    expect(get("#score")).to_have_text("5/7")
    expect(get(".row.fix")).to_have_count(2)
    get(".entry summary").first.click()
    expect(get(".evidence")).to_contain_text("sample/receipts")
    get("#passes").click()
    expect(get(".row.pass")).to_have_count(5)
    get("#dev").check()
    expect(get("#score")).to_have_text("5/9")
    get("#language").click()
    expect(get("html")).to_have_attribute("lang", "hi")
    expect(get("#headline")).to_contain_text("बदलाव")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    get("#language").click()
    get("#clear").click()
    expect(get("#rows")).to_be_empty()
    get("#run").click()
    expect(get("#error")).to_be_visible()
    get("#file").set_input_files(str(ROOT / "examples" / "store.lock"))
    expect(get("#fileName")).to_have_text("composer.lock")
    get("#php").fill("8.3.12")
    get("#extensions").fill("json pdo_mysql gd mbstring zip intl")
    get("#run").click()
    expect(get("#score")).to_have_text("7/7")
    expect(get(".row.pass")).to_have_count(7)
    get("#php").fill("8.2.20")
    expect(get("#save")).to_be_disabled()
    get("#run").click()
    expect(get("#score")).to_have_text("6/7")
    with page.expect_download() as capture:
        get("#save").click()
    report = capture.value.path().read_text(encoding="utf8")
    assert "php | fix | mismatch" in report and "sample/" not in report and "DEMO" not in report
    get("#pasteSection summary").click()
    get("#manifest").fill("{broken")
    get("#apply").click()
    expect(get("#error")).to_be_visible()
    expect(get("#results")).to_be_hidden()
    get("#manifest").fill('{"require":{"php":">=8.2.4","ext-zip":"^1.20"}}')
    get("#apply").click()
    get("#php").fill("8.2")
    get("#run").click()
    expect(get(".row.review")).to_have_count(2)
    expect(get("#notice")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    get("#demo").click()
    get("#file").set_input_files(str(ROOT / "examples" / "composer.json"))
    expect(get("#fileName")).to_have_text("composer.json")
    expect(get("#php")).to_have_value("")
    expect(get("#extensions")).to_have_value("")
    expect(get("#save")).to_be_disabled()
    assert not network, network
    assert not errors, errors
    page.close()
    print("Passed offline browser flow at", width, "px")


if __name__ == "__main__":
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
        for viewport in [320, 390, 768, 1280]:
            exercise(chromium, viewport)
        chromium.close()
