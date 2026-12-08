"""Index individually linked HUST reference photos from several publisher sites.

This stores metadata and links only. These photos are for visual research;
publisher rights must be checked before using any image as a game asset.
"""

import csv
import html
import json
import sys
from pathlib import Path
from urllib.parse import urljoin, urlsplit

import requests
from lxml import html as lxml_html


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "references"
SOURCES = [
    {
        "site": "HUST", "place": "Cổng Parabol, HUST", "type": "hust_news",
        "url": "https://hust.edu.vn/vi/news/hoat-dong-chung/cong-parabol-chinh-thuc-duoc-di-doi-vao-vi-tri-moi-tiep-noi-gia-tri-bieu-tuong-bach-khoa-ha-noi-656134.html",
    },
    {
        "site": "HUST", "place": "Tòa C7, HUST", "type": "hust_news",
        "url": "https://hust.edu.vn/vi/news/tin-tuc-su-kien/khanh-thanh-toa-nha-c7-du-an-sahep-buoc-chuyen-minh-manh-me-cua-bach-khoa-ha-noi-654787.html",
    },
    {
        "site": "HUST", "place": "Các biểu tượng trong khuôn viên HUST", "type": "hust_history",
        "url": "https://hust.edu.vn/vi/news/tin-tuc-su-kien/chao-mung-ky-niem-70-nam-thanh-lap-dai-hoc-bach-khoa-ha-noi-70-nam-qua-cac-bieu-tuong-vuot-thoi-gian-655996.html",
    },
    {
        "site": "HUST", "place": "Cảnh quan cây xanh trong khuôn viên HUST", "type": "hust_news",
        "url": "https://hust.edu.vn/vi/news/tin-tuc-su-kien/yen-binh-voi-bach-khoa-xanh-612877.html",
    },
    {
        "site": "Thư viện HUST", "place": "Thư viện Tạ Quang Bửu", "type": "library_gallery",
        "url": "https://library.hust.edu.vn/en/node/44",
    },
    {
        "site": "Thư viện HUST", "place": "Cảnh quan và công trình trong HUST", "type": "library_places",
        "url": "https://library.hust.edu.vn/vi/node/826",
    },
    {
        "site": "Trường Cơ khí HUST", "place": "Trung tâm Kỹ thuật Cơ khí, HUST", "type": "sme_facilities",
        "url": "https://sme.hust.edu.vn/vi/khoa-trung-tam/trung-tam-ky-thuat-co-khi/co-so-vat-chat-85.html",
    },
    {
        "site": "Trường Điện - Điện tử HUST", "place": "Phòng Truyền thống E626, tòa C7", "type": "seee_room",
        "url": "https://seee.hust.edu.vn/vi/tin-tuc/2026-10-14_khanh-thanh-phong-truyen-thong-seee/",
    },
    {
        "site": "Dân trí", "place": "Cổng Parabol trước khi di dời", "type": "dantri_gate",
        "url": "https://dantri.com.vn/khoa-hoc/loi-ke-cua-giao-su-92-tuoi-ve-duong-cong-o-cong-parabol-dai-hoc-bach-khoa-20261112195929309.htm",
    },
    {
        "site": "VnExpress", "place": "Khuôn viên HUST (bộ ảnh năm 2016)", "type": "vnexpress_album",
        "url": "https://vnexpress.net/sinh-vien-bach-khoa-chup-anh-hoai-co-mung-truong-60-tuoi-3483226.html",
    },
    {
        "site": "Tiền Phong", "place": "Ký túc xá B9, HUST", "type": "tienphong_b9",
        "url": "https://tienphong.vn/sinh-vien-vat-va-chong-nong-trong-chao-lua-ha-noi-post955976.tpo",
    },
]

LANDMARK_TERMS = ("c1", "parabol", "tạ quang bửu", "quảng trường", "lipa", "khối đá", "học xá", "sảnh", "trái tim bách khoa")


def caption_for(image):
    for parent in image.iterancestors():
        if parent.tag == "figure":
            caption = " ".join(parent.text_content().split())
            if caption:
                return caption[:260]
            break
    return " ".join((image.get("alt") or "").split())[:260]


def image_rows(spec, root):
    kind = spec["type"]
    if kind == "tienphong_b9":
        labels = [
            "Phòng ký túc xá HUST (chưa rõ tòa)",
            "Phòng ký túc xá HUST (chưa rõ tòa)",
            "Phòng ký túc xá HUST (chưa rõ tòa)",
            "Phòng tự học HUST",
            "Hành lang tầng 4 ký túc xá B9",
            "Phòng ký túc xá B9",
            "Phòng ký túc xá B9",
            "Phòng ký túc xá B9",
            "Góc cầu thang ký túc xá B9",
        ]
        for index, figure in enumerate(root.xpath("//figure")[:9]):
            images = figure.xpath(".//img")
            if not images:
                continue
            url = images[0].get("data-src") or images[0].get("src") or ""
            if not url.startswith("https://cdn.tienphong.vn/images/"):
                continue
            yield {
                "place": labels[index], "caption": "Ảnh số " + str(index + 1) + " trong bài về sinh viên HUST chống nóng năm 2017",
                "evidence": "chú thích cạnh ảnh trong bài nguồn", "source_site": spec["site"],
                "source_page": spec["url"], "preview_url": url,
            }
        return
    for image in root.xpath("//img"):
        raw = image.get("data-src") or image.get("src") or ""
        if not raw or raw.startswith("data:"):
            continue
        url = urljoin(spec["url"], raw)
        caption = caption_for(image)
        low = (caption + " " + url).casefold()
        if kind in ("hust_news", "hust_history"):
            if "/uploads/sys/news/" not in url:
                continue
            if kind == "hust_history" and not any(term in low for term in LANDMARK_TERMS):
                continue
        elif kind == "library_gallery":
            if "/styles/juicebox_medium/public/" not in url:
                continue
        elif kind == "library_places":
            filename = urlsplit(url).path.rsplit("/", 1)[-1]
            if not filename[:1].isdigit() or "/sites/default/files/" not in url:
                continue
        elif kind == "sme_facilities":
            if "/uploads/sme/khoa-trung-tam/" not in url:
                continue
        elif kind == "seee_room":
            if "2026-10-14_khanh-thanh-phong-truyen-thong" not in url:
                continue
        elif kind == "dantri_gate":
            if not ("thumb_w/980/2026/11/" in url and "Parabol" in caption):
                continue
        elif kind == "vnexpress_album":
            if "bo-anh-bach-khoa-ngay-ay-va-bay-gio" not in url:
                continue
            url = url.split("?", 1)[0]
        else:
            continue
        if not url.lower().split("?", 1)[0].endswith((".jpg", ".jpeg", ".png", ".webp")):
            continue
        place = spec["place"]
        if kind == "library_places":
            filename = urlsplit(url).path.rsplit("/", 1)[-1]
            if filename.startswith("1"):
                place = "Cổng Parabol"
            elif filename.startswith("2"):
                place = "Thư viện Tạ Quang Bửu"
            elif filename.startswith("3"):
                place = "Hồ Tiền"
            elif filename.startswith("4"):
                place = "Đường đi trong khuôn viên HUST"
            elif filename.startswith("5"):
                place = "Quảng trường C1"
        if kind == "hust_history":
            for term, label in [("parabol", "Cổng Parabol"), ("c1", "Tòa C1 / Quảng trường C1"), ("tạ quang bửu", "Tòa nhà / Quảng trường Tạ Quang Bửu"), ("học xá", "Khuôn viên HUST thời kỳ đầu")]:
                if term in low:
                    place = label
                    break
        yield {
            "place": place,
            "caption": caption or "Không có chú thích riêng; xem ngữ cảnh bài nguồn",
            "evidence": "chú thích ảnh" if caption else "ngữ cảnh bài nguồn",
            "source_site": spec["site"],
            "source_page": spec["url"],
            "preview_url": url,
        }


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    session = requests.Session()
    session.headers["User-Agent"] = "Mozilla/5.0 HustGameReferenceResearch/1.0"
    rows = []
    seen = set()
    for spec in SOURCES:
        try:
            response = session.get(spec["url"], timeout=30)
            response.raise_for_status()
            root = lxml_html.fromstring(response.content)
            candidates = list(image_rows(spec, root))
            for row in candidates:
                key = row["preview_url"].split("?", 1)[0]
                if key not in seen:
                    seen.add(key)
                    rows.append(row)
            print(f"{spec['site']}: {len(candidates)} images from {spec['url']}", flush=True)
        except requests.RequestException as exc:
            print(f"Skipped {spec['url']}: {exc}", flush=True)
    OUT.mkdir(exist_ok=True)
    with (OUT / "other_sources_photo_references.csv").open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    (OUT / "other_sources_photo_references.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")

    esc = lambda value: html.escape(str(value), quote=True)
    cards = []
    for n, row in enumerate(rows, 1):
        preview = (f'<img loading="lazy" src="{esc(row["preview_url"])}" alt="{esc(row["place"])}">'
                   if row["source_site"] != "VnExpress" else '<div class="blocked">Xem ảnh trên trang VnExpress</div>')
        cards.append(f'''<article><a href="{esc(row['source_page'])}" target="_blank" rel="noopener">{preview}</a><div class="body"><b>{n}. {esc(row['place'])}</b><p>{esc(row['caption'])}</p><small>{esc(row['source_site'])} · {esc(row['evidence'])}</small><a href="{esc(row['source_page'])}" target="_blank" rel="noopener">Trang nguồn ↗</a></div></article>''')
    page = '''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ảnh HUST từ nhiều nguồn</title><style>body{font:15px system-ui;background:#151b21;color:#eaf0f2;margin:0;padding:24px}h1{margin:0 0 8px}p{line-height:1.5;color:#b9c6cd}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}article{background:#222d36;border-radius:9px;overflow:hidden}img,.blocked{width:100%;height:165px;object-fit:cover;background:#2d3942}.blocked{display:grid;place-items:center;color:#c6d7df;text-align:center}.body{padding:12px}.body p{color:#d2dce0;margin:8px 0;overflow-wrap:anywhere}.body small{display:block;color:#9db0bb;margin:5px 0}.body a{color:#89d9ee}</style><h1>Ảnh HUST từ nhiều nguồn</h1><p>Ảnh liên kết từ trang của nhà xuất bản. Nhãn có thể dựa trên ngữ cảnh bài viết; mở bài nguồn để xác nhận chi tiết và xin quyền trước khi đưa ảnh vào game.</p><main>''' + "\n".join(cards) + "</main></html>"
    (OUT / "other_sources_photo_gallery.html").write_text(page, encoding="utf-8")
    print(f"Saved {len(rows)} images from {len(SOURCES)} pages and {len({r['source_site'] for r in rows})} source sites")


if __name__ == "__main__":
    main()
