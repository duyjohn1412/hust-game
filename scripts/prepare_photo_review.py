"""Fetch bounded thumbnails and prepare contact sheets for visual review.

The cache is temporary. The delivered reference gallery links to source pages;
it does not embed image bytes.
"""

import csv
import io
import json
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

import requests
from PIL import Image, ImageDraw, ImageOps


ROOT = Path(__file__).resolve().parents[1]
REFS = ROOT / "references"
CACHE = REFS / ".inspection"
IMAGES = CACHE / "images"
HEADERS = {"User-Agent": "HustGameReferenceResearch/1.0 (local design review)"}


def read_rows():
    a = list(csv.DictReader((REFS / "hust_photo_references.csv").open(encoding="utf-8-sig")))
    b = list(csv.DictReader((REFS / "other_sources_photo_references.csv").open(encoding="utf-8-sig")))
    rows = []
    for x in a:
        rows.append({"group": "commons", "source": "Wikimedia Commons", "place": x["place"],
                     "title": x["title"], "caption": "", "scope": x["scope"],
                     "image_url": x["preview_url"], "source_page": x["source_page"]})
    for x in b:
        rows.append({"group": "other", "source": x["source_site"], "place": x["place"],
                     "title": x["caption"], "caption": x["caption"], "scope": "nguồn khác",
                     "image_url": x["preview_url"], "source_page": x["source_page"]})
    for n, row in enumerate(rows):
        row["id"] = n
    return rows


def fetch(row):
    n = row["id"]
    path = IMAGES / f"{n:04d}.jpg"
    if path.exists():
        return n, "cached"
    if row["source"] == "VnExpress":
        return n, "blocked_preview"
    try:
        response = requests.get(row["image_url"], headers=HEADERS, timeout=30)
        response.raise_for_status()
        if not response.headers.get("Content-Type", "").startswith("image/"):
            return n, "not_image"
        image = Image.open(io.BytesIO(response.content))
        image = ImageOps.exif_transpose(image).convert("RGB")
        image.thumbnail((540, 420), Image.Resampling.LANCZOS)
        image.save(path, "JPEG", quality=80)
        return n, "ok"
    except Exception as exc:
        return n, f"error:{type(exc).__name__}"


def contact_sheets(rows):
    # 8 columns x 8 rows, large enough to notice human figures.
    cols, chunk, thumb_w, thumb_h = 8, 64, 175, 140
    for start in range(0, len(rows), chunk):
        sheet = Image.new("RGB", (cols * thumb_w, 8 * (thumb_h + 26)), "#202830")
        draw = ImageDraw.Draw(sheet)
        for idx, row in enumerate(rows[start:start + chunk]):
            n = row["id"]
            path = IMAGES / f"{n:04d}.jpg"
            x, y = (idx % cols) * thumb_w, (idx // cols) * (thumb_h + 26)
            if path.exists():
                image = Image.open(path).convert("RGB")
                crop = ImageOps.fit(image, (thumb_w - 4, thumb_h - 4), method=Image.Resampling.LANCZOS)
                sheet.paste(crop, (x + 2, y + 2))
            else:
                draw.rectangle((x + 2, y + 2, x + thumb_w - 2, y + thumb_h - 2), fill="#45515b")
            draw.text((x + 5, y + thumb_h + 4), str(n), fill="white")
        sheet.save(CACHE / f"sheet_{start//chunk:02d}.jpg", quality=85)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    IMAGES.mkdir(parents=True, exist_ok=True)
    rows = read_rows()
    (CACHE / "rows.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    results = {}
    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(fetch, row) for row in rows]
        for done, future in enumerate(as_completed(futures), 1):
            n, status = future.result()
            results[n] = status
            if done % 100 == 0:
                print(f"{done}/{len(rows)} thumbnails processed", flush=True)
    (CACHE / "fetch_status.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    contact_sheets(rows)
    from collections import Counter
    print("Fetch results:", Counter(results.values()), flush=True)
    print("Contact sheets:", len(list(CACHE.glob("sheet_*.jpg"))), flush=True)


if __name__ == "__main__":
    main()
