import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

DOCS_DIR = Path(r"c:\Users\dzikri\Downloads\1sLabs-website\product_1slabs\docs")
ASSETS_DIR = DOCS_DIR / "assets"
WPSCOUT_DIR = Path(r"c:\Users\dzikri\Downloads\1sLabs-website\product_1slabs\WPScout")

HTML_PATH = DOCS_DIR / "WPScout-Proposal-dan-Dokumentasi-1sLabs.html"
PDF_DOCS_PATH = DOCS_DIR / "WPScout-Proposal-dan-Dokumentasi-1sLabs.pdf"
PDF_WPSCOUT_PATH = WPSCOUT_DIR / "WPScout-Proposal-dan-Dokumentasi-1sLabs.pdf"
PDF_WPSCOUT_DOCS_PATH = WPSCOUT_DIR / "docs" / "WPScout-Proposal-dan-Dokumentasi-1sLabs.pdf"


def main():
    ASSETS_DIR.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=[
                "--host-resolver-rules=MAP wpscout.1slabs.my.id 103.119.237.132",
                "--ignore-certificate-errors",
            ],
        )
        context = browser.new_context(
            viewport={"width": 1440, "height": 900},
            ignore_https_errors=True,
        )
        page = context.new_page()

        # 1. Login Page
        page.goto("https://wpscout.1slabs.my.id/login", wait_until="networkidle")
        page.wait_for_timeout(800)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-01-login.png"))
        print("1/13 Captured wpscout-01-login.png")

        # Sign In
        page.click("text=Sign In to Workspace")
        page.wait_for_url("**/dashboard", timeout=15000)
        page.wait_for_load_state("networkidle")
        try:
            page.wait_for_selector("tbody tr td button", timeout=10000)
        except Exception:
            pass
        page.wait_for_timeout(2500)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-02-dashboard.png"))
        print("2/13 Captured wpscout-02-dashboard.png")

        # 3. Domain Discovery (Method A, B, C)
        page.goto("https://wpscout.1slabs.my.id/discovery", wait_until="networkidle")
        page.wait_for_timeout(800)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-03-discovery-keyword.png"))
        print("3/13 Captured wpscout-03-discovery-keyword.png")

        page.click("text=Method B: Domain Import")
        page.wait_for_timeout(500)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-04-discovery-import.png"))
        print("4/13 Captured wpscout-04-discovery-import.png")

        page.click("text=Method C: Visual Custom Query Builder")
        page.wait_for_timeout(500)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-05-discovery-builder.png"))
        print("5/13 Captured wpscout-05-discovery-builder.png")

        # 4. Domain Explorer & Quick Preview Drawer
        page.goto("https://wpscout.1slabs.my.id/explorer", wait_until="networkidle")
        page.wait_for_timeout(900)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-06-explorer.png"))
        print("6/13 Captured wpscout-06-explorer.png")

        page.click("tbody tr:first-child td:nth-child(2)")
        page.wait_for_timeout(600)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-07-explorer-drawer.png"))
        print("7/13 Captured wpscout-07-explorer-drawer.png")

        # 5. Website Analysis Detail
        page.goto("https://wpscout.1slabs.my.id/domains/4", wait_until="networkidle")
        page.wait_for_timeout(1000)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-08-analysis-detail.png"))
        print("8/13 Captured wpscout-08-analysis-detail.png")

        # 6. Technology Intelligence
        page.goto("https://wpscout.1slabs.my.id/technology", wait_until="networkidle")
        page.wait_for_timeout(900)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-09-technology.png"))
        print("9/13 Captured wpscout-09-technology.png")

        # 7. Security Insights
        page.goto("https://wpscout.1slabs.my.id/security", wait_until="networkidle")
        page.wait_for_timeout(900)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-10-security.png"))
        print("10/13 Captured wpscout-10-security.png")

        # 8. Search History
        page.goto("https://wpscout.1slabs.my.id/history", wait_until="networkidle")
        page.wait_for_timeout(800)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-11-history.png"))
        print("11/13 Captured wpscout-11-history.png")

        # 9. Export Center
        page.goto("https://wpscout.1slabs.my.id/export", wait_until="networkidle")
        page.wait_for_timeout(900)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-12-export.png"))
        print("12/13 Captured wpscout-12-export.png")

        # 10. Settings
        page.goto("https://wpscout.1slabs.my.id/settings", wait_until="networkidle")
        page.wait_for_timeout(800)
        page.screenshot(path=str(ASSETS_DIR / "wpscout-13-settings.png"))
        print("13/13 Captured wpscout-13-settings.png")

        # Render Proposal + Documentation HTML to PDF
        pdf_page = context.new_page()
        html_uri = HTML_PATH.as_uri()
        pdf_page.goto(html_uri, wait_until="networkidle")
        pdf_page.wait_for_timeout(1000)
        pdf_page.pdf(
            path=str(PDF_DOCS_PATH),
            format="A4",
            print_background=True,
            margin={"top": "8mm", "right": "8mm", "bottom": "8mm", "left": "8mm"},
        )
        print(f"Generated PDF at: {PDF_DOCS_PATH}")

        browser.close()

    # Copy PDF to WPScout root and WPScout/docs
    shutil.copy2(PDF_DOCS_PATH, PDF_WPSCOUT_PATH)
    shutil.copy2(PDF_DOCS_PATH, PDF_WPSCOUT_DOCS_PATH)
    print(f"Copied PDF to: {PDF_WPSCOUT_PATH}")
    print(f"Copied PDF to: {PDF_WPSCOUT_DOCS_PATH}")
    print("PROPOSAL & DOCUMENTATION PDF GENERATION COMPLETE!")


if __name__ == "__main__":
    main()

