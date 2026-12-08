"""Build one self-contained HUST reference index with linked remote photos.

The HTML embeds all metadata and UI; images stay on their publishers' sites.
"""

import html
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parents[1]
REF = ROOT / "references"
OUT = REF / "HUST_architecture_reference_gallery.html"

# These Commons thumbnails were reviewed in a contact sheet and show people as
# the subject, or a screenshot rather than a usable place reference.
COMMONS_EXCLUDE_INDEX = {2, 5, 16, 17, 18, 52}
PEOPLE_TITLE = re.compile(
    r"\b(?:usaid|mission director|person|people|students?|tourists?|"
    r"portrait|ceremony|wedding|bride|groom|speaks|speech|award|"
    r"going about their business|street vendor|street performer)\b",
    re.IGNORECASE,
)

# IDs refer to the original 925 Commons + 84 publisher rows contact sheets.
# Architecture, interiors, grounds and equipment were visually checked.
PUBLISHER_KEEP = {
    932, 938, 939, 940, 943, 944, 945, 946, 947,
    952, 953, 954, 955,
    961, 962, 964, 965, 966, 967,
    971, 972, 973, 974, 975, 976, 977,
    986,
}

# IDs from new_architecture_candidates contact sheet. The HomeDecorPlus C1
# photo and Tạp chí Xây dựng C1 photo are the same image, so keep the primary
# publisher and add HomeDecorPlus as a second source link.
NEWS_KEEP = {1, 6, 7, 15, 17, 18, 19, 20, 22, 24}

SOURCE_LABELS = {
    "tapchixaydung.vn": "Tạp chí Xây dựng",
    "znews.vn": "ZNews",
    "vtcnews.vn": "VTC News",
    "thanhnien.vn": "Thanh Niên",
    "tuoitre.vn": "Tuổi Trẻ",
}
NEW_PLACES = {
    1: "Tòa C1, HUST",
    6: "Hồ Tiền, HUST",
    7: "Cổng Parabol, đường Giải Phóng",
    15: "Cổng Parabol, đường Giải Phóng",
    17: "Cổng Parabol, đường Giải Phóng",
    18: "Cổng Parabol, đường Giải Phóng",
    19: "Cổng Parabol, đường Giải Phóng",
    20: "Khu vực cổng Parabol, đường Giải Phóng",
    22: "Cổng Parabol, đường Giải Phóng",
    24: "Cổng Parabol / cổng Trần Đại Nghĩa",
}


def main():
    commons = json.loads((REF / "hust_photo_references.json").read_text(encoding="utf-8"))
    publisher = json.loads((REF / "other_sources_photo_references.json").read_text(encoding="utf-8"))
    new = json.loads((REF / ".inspection" / "new_architecture_candidates.json").read_text(encoding="utf-8"))
    rows = []

    for index, item in enumerate(commons):
        title = item["title"]
        if index in COMMONS_EXCLUDE_INDEX or PEOPLE_TITLE.search(title):
            continue
        # The title names a building at another university, outside the HUST
        # study area, despite a nearby camera coordinate.
        if "đại học thuỷ lợi" in title.casefold():
            continue
        rows.append({
            "place": item["place"], "caption": title, "source": "Wikimedia Commons",
            "page": item["source_page"], "image": item["preview_url"],
            "zone": item["scope"], "evidence": item["place_evidence"],
            "distance": item["distance_from_hust_m"],
            "lat": item["camera_lat"], "lon": item["camera_lon"],
            "extra": [],
        })

    for sheet_id in sorted(PUBLISHER_KEEP):
        item = publisher[sheet_id - 925]
        rows.append({
            "place": item["place"], "caption": item["caption"],
            "source": item["source_site"], "page": item["source_page"],
            "image": item["preview_url"], "zone": "HUST và khuôn viên",
            "evidence": item["evidence"], "distance": "", "lat": "", "lon": "",
            "extra": [],
        })

    for index in sorted(NEWS_KEEP):
        item = new[index]
        if not item.get("ok"):
            raise ValueError(f"New source preview was not verified: {index}")
        domain = urlparse(item["page"]).hostname.removeprefix("www.")
        caption = item["caption"] or ("Hồ Tiền trong khuôn viên HUST" if index == 6 else "")
        rows.append({
            "place": NEW_PLACES[index], "caption": caption,
            "source": SOURCE_LABELS[domain], "page": item["page"],
            "image": item["image"], "zone": "HUST và khuôn viên",
            "evidence": "ảnh và chú thích trong bài nguồn; đã xem ảnh nhỏ",
            "distance": "", "lat": "", "lon": "",
            "extra": ([{
                "label": "HomeDecorPlus (đăng lại ảnh C1)",
                "url": new[0]["page"],
            }] if index == 1 else []),
        })

    # Use URL identity for exact duplicates. Every row refers to a distinct
    # image URL; visually duplicated C1 and other repeated publisher pictures
    # have also been removed in the manual selections above.
    unique = {}
    for row in rows:
        unique.setdefault(row["image"], row)
    rows = list(unique.values())
    source_counts = Counter(row["source"] for row in rows)
    count = len(rows)
    payload = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    sources_html = "".join(
        f'<span class="source-count">{html.escape(name)} <b>{n}</b></span>'
        for name, n in source_counts.most_common()
    )
    document = r'''<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tư liệu kiến trúc và cảnh quan HUST</title>
<style>
:root{color-scheme:dark;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#111b21;color:#f0f4f5}
*{box-sizing:border-box}body{margin:0}header{padding:24px max(18px,calc((100vw - 1300px)/2));background:linear-gradient(135deg,#162e38,#111b21 72%);border-bottom:1px solid #33505a}
h1{font-size:clamp(1.5rem,3vw,2.2rem);margin:0 0 8px}h2{font-size:1rem;margin:0 0 8px}
p{line-height:1.5;color:#b9ccd0;margin:5px 0}strong{color:#fff}.sources{display:flex;gap:7px;flex-wrap:wrap;margin-top:17px}
.source-count{border:1px solid #3a5963;background:#213740;border-radius:20px;padding:5px 10px;font-size:.82rem}
.source-count b{color:#91e0ed}.controls{position:sticky;top:0;z-index:2;background:#111b21ee;backdrop-filter:blur(12px);padding:12px max(18px,calc((100vw - 1300px)/2));display:flex;gap:10px;flex-wrap:wrap;border-bottom:1px solid #2a424c}
input,select{background:#20333b;border:1px solid #41616c;border-radius:7px;color:white;padding:9px 12px;font:inherit}
input{min-width:230px;flex:1}select{max-width:260px}#count{align-self:center;color:#9ee5ed;font-weight:700;white-space:nowrap}
main{max-width:1336px;padding:20px 18px 50px;margin:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:15px}
.card{background:#1b2b33;border:1px solid #2b444d;border-radius:10px;overflow:hidden;min-width:0}
.photo{display:block;background:#263941;height:178px;position:relative}.photo img{width:100%;height:100%;object-fit:cover}.photo .fallback{position:absolute;inset:0;display:none;place-items:center;text-align:center;padding:14px;color:#a9cbd0;background:#263941}.photo img.failed+.fallback{display:grid}
.info{padding:12px}.place{font-weight:700;line-height:1.35;min-height:2.7em}.caption{font-size:.87rem;overflow-wrap:anywhere;min-height:2.3em;max-height:4.6em;overflow:hidden}.meta{font-size:.78rem;color:#a5bbc2;margin-top:8px;line-height:1.35}
.links{display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;font-size:.85rem}a{color:#93e0ec}a:hover{color:#c8f7fc}.links a{text-decoration:none;border-bottom:1px solid #567d87}
footer{max-width:1300px;margin:0 auto;padding:20px;color:#a5bbc2;border-top:1px solid #2b444d;font-size:.85rem}
</style></head><body>
<header><h1>Tư liệu kiến trúc, nội thất và cảnh quan quanh HUST</h1>
<p><strong>__COUNT__ ảnh khác nhau</strong> từ các nguồn công khai, gom trong một tệp. Mỗi ảnh có tên địa điểm, phạm vi và đường dẫn về trang gốc. Ảnh lấy con người hoặc sự kiện làm chủ thể đã được loại theo chú thích và những ảnh xem trước kiểm tra được.</p>
<p>Ảnh đường phố có thể vẫn có người đi ngang ở nền. Tên tệp Wikimedia và tọa độ máy ảnh chỉ là manh mối địa điểm: cần mở ảnh gốc để xác nhận trước khi dựng mô hình. Các ảnh nằm trên website nguồn nên cần mạng để xem; kiểm tra tác giả và quyền sử dụng tại trang nguồn trước khi đưa vào game.</p>
<div class="sources">__SOURCES__</div></header>
<div class="controls"><input id="query" type="search" placeholder="Tìm tòa nhà, đường, hồ, nội thất…" aria-label="Tìm ảnh">
<select id="zone" aria-label="Lọc khu vực"><option value="">Mọi khu vực</option><option value="khuôn viên">Khuôn viên HUST</option><option value="trong khung">Khung map hiện tại</option><option value="lân cận">Khu vực lân cận</option><option value="mở rộng">Bối cảnh Hà Nội mở rộng</option></select>
<select id="source" aria-label="Lọc nguồn"><option value="">Mọi nguồn</option></select><span id="count"></span></div>
<main id="gallery"></main><footer>Chỉ mục ảnh phục vụ nghiên cứu thiết kế; tệp này không chứa bản sao ảnh. Mở liên kết nguồn để xem tác giả, giấy phép và thông tin cập nhật.</footer>
<script>const photos=__PAYLOAD__;
const q=document.querySelector('#query'),zone=document.querySelector('#zone'),source=document.querySelector('#source'),gallery=document.querySelector('#gallery'),counter=document.querySelector('#count');
for(const name of [...new Set(photos.map(p=>p.source))].sort((a,b)=>a.localeCompare(b,'vi'))){const o=document.createElement('option');o.value=name;o.textContent=name;source.append(o)}
function makeCard(p,i){const card=document.createElement('article');card.className='card';
const photo=document.createElement('a');photo.className='photo';photo.href=p.page;photo.target='_blank';photo.rel='noopener noreferrer';
const img=document.createElement('img');img.loading='lazy';img.alt=p.place+' — '+p.caption;img.src=p.image;img.addEventListener('error',()=>img.classList.add('failed'));
const fallback=document.createElement('span');fallback.className='fallback';fallback.textContent='Ảnh xem trước không tải được. Mở trang nguồn ↗';photo.append(img,fallback);
const info=document.createElement('div');info.className='info';const place=document.createElement('div');place.className='place';place.textContent=(i+1)+'. '+p.place;
const caption=document.createElement('p');caption.className='caption';caption.textContent=p.caption;
const meta=document.createElement('div');meta.className='meta';meta.textContent=p.source+' · '+p.zone+(p.distance!==''?' · '+p.distance+' m từ tâm HUST':'')+' · '+p.evidence;
const links=document.createElement('div');links.className='links';const main=document.createElement('a');main.href=p.page;main.target='_blank';main.rel='noopener noreferrer';main.textContent='Trang nguồn ↗';links.append(main);
if(p.lat!==''&&p.lon!==''){const gps=document.createElement('a');gps.href='https://www.openstreetmap.org/?mlat='+p.lat+'&mlon='+p.lon+'#map=17/'+p.lat+'/'+p.lon;gps.target='_blank';gps.rel='noopener noreferrer';gps.textContent='Vị trí chụp ↗';links.append(gps)}
for(const x of p.extra){const a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=x.label+' ↗';links.append(a)}
info.append(place,caption,meta,links);card.append(photo,info);return card}
function render(){const needle=q.value.trim().toLocaleLowerCase('vi'),z=zone.value,s=source.value;const found=photos.map((p,i)=>[p,i]).filter(([p])=>(!needle||(p.place+' '+p.caption+' '+p.source+' '+p.zone).toLocaleLowerCase('vi').includes(needle))&&(!z||p.zone.toLocaleLowerCase('vi').includes(z))&&(!s||p.source===s));gallery.replaceChildren(...found.map(([p,i])=>makeCard(p,i)));counter.textContent=found.length+' / '+photos.length+' ảnh'}
for(const control of [q,zone,source])control.addEventListener('input',render);render();</script></body></html>'''
    document = document.replace("__COUNT__", str(count)).replace("__SOURCES__", sources_html).replace("__PAYLOAD__", payload)
    OUT.write_text(document, encoding="utf-8")
    print(f"Saved {count} unique image links from {len(source_counts)} primary source groups to {OUT}")
    print("Sources:", dict(source_counts))


if __name__ == "__main__":
    main()
