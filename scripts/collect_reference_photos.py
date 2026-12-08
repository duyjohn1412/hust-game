"""Build a source-linked HUST photo reference index from Wikimedia Commons.

Only metadata and links are stored. Images remain at Wikimedia Commons.
The GPS coordinate is the camera location, not proof of the depicted subject.
"""

import csv
import html
import json
import math
import re
import time
from pathlib import Path
from urllib.parse import quote

import requests
from lxml import html as lxml_html


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "references"
API = "https://commons.wikimedia.org/w/api.php"
CENTER = (21.0048, 105.8438)
MAX_DISTANCE_M = 4000
TARGET = 1050  # Allow removal of people-centered photos while retaining 1,000 place references.

# Small overlapping searches avoid the API's 500-result geosearch ceiling.
CENTERS = [
    (21.0048, 105.8438),
    (21.0100, 105.8438),
    (20.9996, 105.8438),
    (21.0048, 105.8494),
    (21.0048, 105.8382),
    (21.0100, 105.8494),
    (20.9996, 105.8382),
    (21.0150, 105.8438),
    (20.9946, 105.8438),
    (21.0048, 105.8549),
    (21.0048, 105.8327),
    (21.0298, 105.8438),
    (20.9798, 105.8438),
    (21.0048, 105.8708),
    (21.0048, 105.8168),
    (21.0228, 105.8628),
    (21.0228, 105.8248),
    (20.9868, 105.8628),
    (20.9868, 105.8248),
]

PLACE_RULES = [
    (("hust library", "thuvien taquangbuu", "thư viện tạ quang bửu", "thư viện điện tử tqb"), "Thư viện Tạ Quang Bửu"),
    (("toà c1", "tòa c1", "c1 bachkhoa", "trước c1"), "Tòa C1, HUST"),
    (("d5 đại học", "d6 d8"), "Giảng đường khu D, HUST"),
    (("phía trước toà b1", "b1 soict"), "Tòa B1, HUST"),
    (("bk alumni house",), "Nhà Cựu sinh viên, HUST"),
    (("hust stadium",), "Sân vận động Bách khoa"),
    (("tảng đá",), "Tảng đá trong khuôn viên HUST"),
    (("đại học bách khoa", "bach khoa ha noi", "hanoi university of science and technology", "hanoi university of technology", "hust ", "bka "), "Đại học Bách khoa Hà Nội"),
    (("tạ quang bửu", "ta quang buu"), "Phố Tạ Quang Bửu / khu thư viện HUST"),
    (("trần đại nghĩa", "tran dai nghia"), "Phố Trần Đại Nghĩa"),
    (("lê thanh nghị", "le thanh nghi"), "Phố Lê Thanh Nghị"),
    (("giải phóng", "giai phong"), "Đường Giải Phóng"),
    (("bạch mai hospital", "bach mai hospital", "bệnh viện bạch mai"), "Bệnh viện Bạch Mai"),
    (("đại cồ việt", "dai co viet"), "Đường Đại Cồ Việt"),
    (("b9", "ký túc xá bách khoa", "ki tuc xa bach khoa"), "Ký túc xá Bách khoa / B9"),
    (("phú kỳ", "phu ky"), "Billiards Phú Kỳ"),
    (("công viên thống nhất", "thong nhat park"), "Công viên Thống Nhất"),
    (("ga hà nội", "hanoi railway station"), "Ga Hà Nội"),
]


def distance_m(a, b):
    lat1, lon1 = a
    lat2, lon2 = b
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    h = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 6371000 * 2 * math.asin(math.sqrt(h))


def get_json(session, params):
    for attempt in range(5):
        response = session.get(API, params=params, timeout=45)
        if response.status_code == 429:
            time.sleep(min(60, 5 * (attempt + 1)))
            continue
        response.raise_for_status()
        return response.json()
    raise RuntimeError("Wikimedia API rate limit persisted; try again later")


def place_label(title):
    title = title.removeprefix("File:")
    value = title.casefold()
    for needles, label in PLACE_RULES:
        if any(needle in value for needle in needles):
            return label, "tên tệp nêu địa điểm; cần xem ảnh để xác nhận chủ thể"
    clean = re.sub(r"^(?:20\d{6}\s+|\d{4}[-/]\d{2}[-/]\d{2}\s+)", "", title, flags=re.I)
    if "charging station" in value:
        return None, "trạm sạc ngoài phạm vi thiết kế"
    for pattern, prefix in [
        (r"^(.{3,55}?)\s+(?:Street|Road|Rd|Boulevard),\s*(?:Ha Noi|Hanoi)", "Phố/đường "),
        (r"^(?:Phố|Đường|Ngõ)\s+(.{3,55}?),\s*Hà Nội", "Phố/đường "),
        (r"^(.{3,55}?)\s+(?:Underpass|Station|Park|Temple),?", "Công trình "),
        (r"^(?:Nhà|Chùa|Cổng|Cầu|Hồ|Bệnh viện|Trường)\s+(.{3,55}?),\s*Hà Nội", "Địa điểm "),
    ]:
        match = re.search(pattern, clean, re.I)
        if match:
            return prefix + match.group(1).strip(), "tên tệp nêu địa điểm; cần xem ảnh để xác nhận chủ thể"
    return None, "không đủ bằng chứng xác định địa điểm/chủ thể"


def main():
    session = requests.Session()
    session.headers["User-Agent"] = "HustGameReferenceResearch/1.0 (local noncommercial reference index)"
    found = {}
    for index, (lat, lon) in enumerate(CENTERS, 1):
        params = {
            "action": "query", "list": "geosearch", "gscoord": f"{lat}|{lon}",
            "gsradius": 1500, "gsnamespace": 6, "gslimit": 500, "format": "json",
        }
        data = get_json(session, params)
        items = data.get("query", {}).get("geosearch", [])
        for item in items:
            title = item["title"]
            if not title.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff")):
                continue
            lat_i, lon_i = item["lat"], item["lon"]
            dist = distance_m(CENTER, (lat_i, lon_i))
            if dist > MAX_DISTANCE_M:
                continue
            label, evidence = place_label(title)
            if label is None:
                continue
            name = title.removeprefix("File:")
            page = "https://commons.wikimedia.org/wiki/" + quote(title.replace(" ", "_"), safe=":()_,")
            preview = "https://commons.wikimedia.org/wiki/Special:FilePath/" + quote(name, safe="") + "?width=320"
            within_map = 21.0012 <= lat_i <= 21.008 and 105.8403 <= lon_i <= 105.8492
            scope = ("trong khung map hiện tại" if within_map else
                     "khu vực lân cận" if dist <= 2500 else "bối cảnh Hà Nội mở rộng")
            found[item["pageid"]] = {
                "title": name, "place": label, "place_evidence": evidence,
                "camera_lat": lat_i, "camera_lon": lon_i,
                "distance_from_hust_m": round(dist),
                "scope": scope,
                "source_page": page, "preview_url": preview,
            }
        print(f"{index}/{len(CENTERS)}: {len(items)} results; {len(found)} unique relevant GPS entries", flush=True)
        time.sleep(2)

    # The campus category includes valuable files without individual GPS tags.
    category_url = "https://commons.wikimedia.org/wiki/Category:Hanoi_University_of_Science_and_Technology"
    category_response = session.get(category_url, timeout=30)
    category_response.raise_for_status()
    category_page = lxml_html.fromstring(category_response.content)
    existing_titles = {row["title"].casefold() for row in found.values()}
    for link in category_page.xpath('//a[starts-with(@href,"/wiki/File:")]'):
        title = link.get("href", "").removeprefix("/wiki/File:").replace("_", " ")
        title = requests.utils.unquote(title)
        if "ĐHCNHN" in title or "students in ao dai" in title.casefold():
            continue
        if not title.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff")):
            continue
        if title.casefold() in existing_titles:
            continue
        existing_titles.add(title.casefold())
        label, _ = place_label(title)
        page = "https://commons.wikimedia.org/wiki/File:" + quote(title.replace(" ", "_"), safe="()_,")
        preview = "https://commons.wikimedia.org/wiki/Special:FilePath/" + quote(title, safe="") + "?width=320"
        found["category:" + title] = {
            "title": title, "place": label or "Đại học Bách khoa Hà Nội (chưa rõ tòa)",
            "place_evidence": "danh mục Wikimedia HUST; cần xem ảnh để xác nhận chủ thể",
            "camera_lat": "", "camera_lon": "", "distance_from_hust_m": "",
            "scope": "khuôn viên HUST (theo danh mục)",
            "source_page": page, "preview_url": preview,
        }

    scope_rank = {"trong khung map hiện tại": 0, "khuôn viên HUST (theo danh mục)": 0,
                  "khu vực lân cận": 1, "bối cảnh Hà Nội mở rộng": 2}
    rows = sorted(found.values(), key=lambda r: (
        r["place_evidence"].startswith("chỉ có"),
        scope_rank[r["scope"]],
        r["distance_from_hust_m"] or 0, r["title"],
    ))[:TARGET]
    OUT.mkdir(exist_ok=True)
    csv_path = OUT / "hust_photo_references.csv"
    with csv_path.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    (OUT / "hust_photo_references.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")

    cards = []
    for n, row in enumerate(rows, 1):
        esc = lambda value: html.escape(str(value), quote=True)
        cards.append(f'''<article class="card" data-scope="{esc(row['scope'])}" data-evidence="{esc(row['place_evidence'])}">
<a href="{esc(row['source_page'])}" target="_blank" rel="noopener"><img loading="lazy" src="{esc(row['preview_url'])}" alt="{esc(row['title'])}"></a>
<div class="body"><b>{n}. {esc(row['place'])}</b><p>{esc(row['title'])}</p><small>{esc(row['scope'])}{' · ' + esc(row['distance_from_hust_m']) + ' m từ tâm HUST' if row['distance_from_hust_m'] != '' else ''}</small><small>{esc(row['place_evidence'])}</small><a href="{esc(row['source_page'])}" target="_blank" rel="noopener">Nguồn và giấy phép ↗</a></div></article>''')
    gallery = '''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ảnh tư liệu quanh HUST</title>
<style>body{font:15px system-ui;background:#151b21;color:#eaf0f2;margin:0;padding:24px}h1{margin:0 0 8px}p{line-height:1.5;color:#b9c6cd}input,select{padding:10px;background:#24303a;color:white;border:1px solid #53636d;border-radius:6px;margin:0 8px 18px 0}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}.card{background:#222d36;border-radius:9px;overflow:hidden}.card img{width:100%;height:165px;object-fit:cover;background:#2d3942}.body{padding:12px}.body p{color:#d2dce0;margin:8px 0;overflow-wrap:anywhere}.body small{display:block;color:#9db0bb;margin:5px 0}.body a{color:#89d9ee}</style>
<h1>Ảnh tư liệu quanh HUST</h1><p>Ảnh mở từ Wikimedia Commons; tệp này chỉ lưu liên kết. Tọa độ là nơi chụp, không tự chứng minh chủ thể trong ảnh. Mở trang nguồn để xem ảnh, tác giả và giấy phép trước khi dùng làm asset.</p>
<input id="q" placeholder="Tìm địa điểm hoặc tên ảnh"><select id="scope"><option value="">Mọi khu vực</option><option>trong khung map hiện tại</option><option>khuôn viên HUST (theo danh mục)</option><option>khu vực lân cận</option><option>bối cảnh Hà Nội mở rộng</option></select><select id="evidence"><option value="">Mọi mức xác minh</option><option value="tên tệp">Tên tệp nêu địa điểm</option><option value="danh mục">Danh mục HUST</option></select><span id="count"></span><main>''' + "\n".join(cards) + '''</main><script>const cards=[...document.querySelectorAll('.card')];function f(){let q=document.querySelector('#q').value.toLocaleLowerCase(),s=document.querySelector('#scope').value,e=document.querySelector('#evidence').value,n=0;for(let c of cards){let yes=c.textContent.toLocaleLowerCase().includes(q)&&(!s||c.dataset.scope===s)&&(!e||c.dataset.evidence.startsWith(e));c.hidden=!yes;if(yes)n++}document.querySelector('#count').textContent=n+' ảnh'}for(let x of document.querySelectorAll('input,select'))x.addEventListener('input',f);f()</script></html>'''
    (OUT / "hust_photo_gallery.html").write_text(gallery, encoding="utf-8")
    print(f"Saved {len(rows)} references to {csv_path}")


if __name__ == "__main__":
    main()
