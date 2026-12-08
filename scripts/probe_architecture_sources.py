"""Inspect candidate article image links for HUST architecture references."""
import sys
from urllib.parse import urljoin
import requests
from lxml import html

sys.stdout.reconfigure(encoding="utf-8")
URLS = [
    "https://homedecorplus.vn/bao-ton-kien-truc-cong-cong-ha-noi-ky-uc-722158.html",
    "https://tapchixaydung.vn/tiep-can-ky-uc-trong-bao-ton-cong-trinh-cong-cong-giai-doan-1954-1986-o-ha-noi-20201224000040778.html",
    "https://znews.vn/nhung-dia-chi-co-mot-khong-hai-o-truong-moi-post351711.html",
    "https://vtcnews.vn/hinh-anh-moi-nhat-cong-parabol-bach-khoa-ha-noi-sau-cuoc-di-doi-xuyen-dem-ar1055826.html",
    "https://thanhnien.vn/xuyen-dem-di-doi-cong-parabol-dai-hoc-bach-khoa-ha-noi-da-o-vi-tri-moi-185261207004422074.htm",
    "https://tuoitre.vn/than-den-se-di-doi-nguyen-khoi-cong-parabol-bach-khoa-trong-10-15-ngay-100261110183930013.htm",
]
for url in URLS:
    try:
        response = requests.get(url, headers={"User-Agent": "Mozilla/5.0 HustGameReferenceResearch/1.0"}, timeout=25)
        response.raise_for_status()
        root = html.fromstring(response.content)
        print("\nSOURCE", url, "IMAGES", len(root.xpath("//img")))
        for image in root.xpath("//img"):
            src = image.get("data-src") or image.get("src") or ""
            if not src or src.startswith("data:"):
                continue
            alt = " ".join((image.get("alt") or "").split())
            for parent in image.iterancestors():
                if parent.tag == "figure":
                    cap = " ".join(parent.text_content().split())
                    if cap:
                        alt = cap
                    break
            print("IMAGE", alt[:120], urljoin(url, src)[:180])
    except Exception as exc:
        print("ERROR", type(exc).__name__, str(exc)[:160])
