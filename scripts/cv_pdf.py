#!/usr/bin/env python3
"""Convert HTML from scripts/gen_cv.ts to role-targeted CV PDFs with WeasyPrint.

No browser or browser automation is used. Run scripts/gen_cv.ts through Vite's
SSR loader first so /tmp/walid-cv-manifest.json is up to date.
"""
from __future__ import annotations

import json
from pathlib import Path

from pypdf import PdfReader
from weasyprint import HTML

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = Path("/tmp/walid-cv-manifest.json")


def main() -> None:
    if not MANIFEST.exists():
        raise SystemExit("Missing /tmp/walid-cv-manifest.json; generate HTML with Vite SSR first.")

    items = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if len(items) != 6:
        raise SystemExit(f"Expected six CV variants, got {len(items)}")

    for item in items:
        html_path = Path(item["html"])
        output = ROOT / "public" / item["file"]
        if not html_path.is_file():
            raise SystemExit(f"Missing generated HTML: {html_path}")
        output.parent.mkdir(parents=True, exist_ok=True)
        HTML(filename=str(html_path), base_url=str(ROOT)).write_pdf(str(output))

        reader = PdfReader(str(output))
        if len(reader.pages) != 1:
            raise SystemExit(f"{output.name}: expected one A4 page, found {len(reader.pages)}")
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
        if len(text.strip()) < 250:
            raise SystemExit(f"{output.name}: PDF text extraction is unexpectedly sparse")
        expected = "وليد سيد" if item["lang"] == "ar" else "Walid Sayed"
        if expected not in text:
            raise SystemExit(f"{output.name}: expected name not found in extracted text")
        print(f"wrote {output} · 1 page · {len(text.strip())} extracted characters")


if __name__ == "__main__":
    main()
