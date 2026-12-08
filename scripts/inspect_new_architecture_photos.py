"""Make a contact sheet for candidate architecture references from news sites."""
import io
import json
from pathlib import Path
from urllib.parse import urljoin

import requests
from lxml import html
from PIL import Image, ImageDraw, ImageOps

URLS = [
    "https://homedecorplus.vn/bao-ton-kien-truc-cong-cong-ha-noi-ky-uc-722158.html",
    "https://tapchixaydung.vn/tiep-can-ky-uc-trong-bao-ton-cong-trinh-cong-cong-giai-doan-1954-1986-o-ha-noi-20201224000040778.html",
    "https://znews.vn/nhung-dia-chi-co-mot-khong-hai-o-truong-moi-post351711.html",
    "https://vtcnews.vn/hinh-anh-moi-nhat-cong-parabol-bach-khoa-ha-noi-sau-cuoc-di-doi-xuyen-dem-ar1055826.html",
    "https://thanhnien.vn/xuyen-dem-di-doi-cong-parabol-dai-hoc-bach-khoa-ha-noi-da-o-vi-tri-moi-185261207004422074.htm",
    "https://tuoitre.vn/than-den-se-di-doi-nguyen-khoi-cong-parabol-bach-khoa-trong-10-15-ngay-100261110183930013.htm",
]

ROOT = Path(__file__).resolve().parents[1] / "references" / ".inspection"
ROOT.mkdir(parents=True, exist_ok=True)
session = requests.Session()
session.headers.update({"User-Agent": "Mozilla/5.0"})
candidates = []
for page in URLS:
    response = session.get(page, timeout=25)
    response.raise_for_status()
    doc = html.fromstring(response.content)
    for img in doc.xpath("//img"):
        src = img.get("data-src") or img.get("src") or ""
        if not src:
            continue
        src = urljoin(page, src)
        if "homedecorplus.vn" in page:
            keep = "hdp-bao-ton-kien-truc-ha-noi-02.jpg" in src
        elif "tapchixaydung.vn" in page:
            keep = "a2_08092026144348" in src
        elif "znews.vn" in page:
            keep = "2013_09_12/dh" in src
        elif "vtcnews.vn" in page:
            keep = "cdn-i.vtcnews.vn/resize/th/upload/2026/12/07/" in src
        elif "thanhnien.vn" in page:
            keep = "images2.thanhnien.vn/528068263637045248/2026/12/" in src
        elif "tuoitre.vn" in page:
            keep = "cdn2.tuoitre.vn/thumb_w/1460/" in src and "/2026/11/10/" in src
        else:
            keep = False
        if not keep or any(x["image"] == src for x in candidates):
            continue
        caption = " ".join((img.get("alt") or "").split())
        for parent in img.iterancestors():
            if parent.tag == "figure":
                caption = " ".join(parent.text_content().split()) or caption
                break
        candidates.append({"page": page, "image": src, "caption": caption})

cell_w, cell_h, cols = 220, 190, 5
sheet = Image.new("RGB", (cell_w * cols, cell_h * ((len(candidates) + cols - 1) // cols)), "white")
draw = ImageDraw.Draw(sheet)
for i, item in enumerate(candidates):
    try:
        r = session.get(item["image"], timeout=25)
        r.raise_for_status()
        photo = Image.open(io.BytesIO(r.content)).convert("RGB")
        photo.thumbnail((cell_w - 10, cell_h - 42))
        x, y = i % cols * cell_w, i // cols * cell_h
        sheet.paste(photo, (x + (cell_w - photo.width) // 2, y))
        draw.text((x + 4, y + cell_h - 35), f"{i} {item['page'].split('/')[2]}", fill="black")
        draw.text((x + 4, y + cell_h - 19), item["caption"][:30], fill="black")
        item["ok"] = True
    except Exception as exc:
        item["ok"] = False
        item["error"] = f"{type(exc).__name__}: {exc}"[:100]
        print(i, item["error"])

sheet.save(ROOT / "new_architecture_candidates.jpg", quality=88)
(ROOT / "new_architecture_candidates.json").write_text(json.dumps(candidates, ensure_ascii=False, indent=2), encoding="utf-8")
print("Candidates:", len(candidates), "downloaded:", sum(x["ok"] for x in candidates))
