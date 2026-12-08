import json
import os
import time
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(r"e:\HUST game")
PHOTOS_DIR = ROOT / "public" / "assets" / "photos"
BLD_DIR = ROOT / "public" / "assets" / "buildings"
UPLOADED_TDN = Path(
    r"C:\Users\ADMIN\.gemini\antigravity\brain\d6c4ad86-521e-423d-bcda-3142ac4c937f\.user_uploaded\media_1796638989845_ef97c0b9.jpg"
)

PHOTOS_DIR.mkdir(parents=True, exist_ok=True)
BLD_DIR.mkdir(parents=True, exist_ok=True)

COMMONS_FILES = {
    "photo_tang_da_c1.jpg": "File:Hanoi University of Science and Technology - DSC04501.JPG",
    "photo_campus_noon.jpg": "File:Hanoi University of Science and Technology.jpg",
    "photo_hust_01.jpg": "File:Đại học Bách khoa Hà Nội 01.JPG",
    "photo_hust_02.jpg": "File:Đại học Bách khoa Hà Nội 02.JPG",
    "photo_hust_03.jpg": "File:Đại học Bách khoa Hà Nội 03.JPG",
    "photo_bka_nhd.jpg": "File:BKA NHD.JPG",
    "photo_c1.jpg": "File:Toà C1.jpg",
    "photo_c1_lobby.jpg": "File:Trước C1.png",
    "photo_tqb.jpg": "File:Đại học Bách khoa Hà Nội (Thư viện điện tử TQB).jpg",
    "photo_tqb_inside.jpg": "File:HUST Library (inside) 2022.jpg",
    "photo_d5.jpg": "File:D5 Đại học bách khoa Hà Nội.jpg",
    "photo_d6_d8.jpg": "File:D6 D8.jpg",
    "photo_b1_soict.jpg": "File:Phía Trước toà B1.jpg",
    "photo_b1_lab.jpg": "File:Phongthuchanh-BachKhoaHN-2021.jpg",
    "photo_stadium.jpg": "File:HUST Stadium 2022.jpg",
    "photo_alumni.jpg": "File:BK Alumni House 2022.jpg",
    "photo_tang_da.jpg": "File:Tảng Đá.jpg",
    "photo_bach_mai.jpg": "File:Bệnh viện Bạch Mai-IMG 0458.jpg",
}

DIRECT_URLS = {
    "photo_c7.jpg": [
        "https://alancorp.vn/wp-content/uploads/2024/06/toa-c7-bach-khoa-3.jpg",
        "https://pointgroup.vn/wp-content/uploads/2021/05/nha-c7-truong-dai-hoc-bach-khoa-1.jpg",
    ],
}


def fetch_commons_thumbs(titles: list[str]) -> dict[str, str]:
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
        {
            "action": "query",
            "titles": "|".join(titles),
            "prop": "imageinfo",
            "iiprop": "url|size",
            "iiurlwidth": 960,
            "format": "json",
        }
    )
    req = urllib.request.Request(url, headers={"User-Agent": "HustGameMapBot/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    out: dict[str, str] = {}
    for page in data.get("query", {}).get("pages", {}).values():
        title = page.get("title")
        infos = page.get("imageinfo") or []
        if title and infos:
            thumb = infos[0].get("thumburl") or infos[0].get("url")
            if thumb:
                out[title] = thumb
    return out


def download_and_normalize_jpg(url: str, dest: Path, max_w: int = 960) -> bool:
    tmp = dest.with_suffix(".tmp")
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (compatible; HustGameMapBot/1.0)",
            "Accept": "image/*,*/*;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as r:
        tmp.write_bytes(r.read())
    with Image.open(tmp) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        if im.width > max_w:
            nh = max(1, round(im.height * max_w / im.width))
            im = im.resize((max_w, nh), Image.Resampling.LANCZOS)
        im.save(dest, format="JPEG", quality=86, optimize=True)
    tmp.unlink(missing_ok=True)
    return True


def pixelize_monument_tdn(src_jpg: Path, dest_png: Path) -> None:
    """Pixelize Bia đá Cổng Trần Đại Nghĩa into a crisp 140x96 transparent PNG sprite."""
    with Image.open(src_jpg) as raw:
        im = raw.convert("RGB")
        w, h = im.size
        crop = im.crop((int(w * 0.20), int(h * 0.13), int(w * 0.79), int(h * 0.85)))

    px_w, px_h = 68, 46
    small = crop.resize((px_w, px_h), Image.Resampling.BILINEAR)
    quant = small.quantize(colors=20, method=Image.Quantize.MEDIANCUT).convert("RGBA")

    mask = Image.new("L", (px_w, px_h), 0)
    md = ImageDraw.Draw(mask)
    md.rectangle([2, 2, px_w - 3, px_h - 3], fill=255)
    quant.putalpha(mask)

    up = quant.resize((px_w * 2, px_h * 2), Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (140, 98), (0, 0, 0, 0))
    sd = ImageDraw.Draw(canvas)
    sd.ellipse([8, 82, 134, 96], fill=(31, 20, 13, 85))
    sd.rounded_rectangle([1, 1, 137, 92], radius=3, fill=(59, 37, 28, 255))
    canvas.paste(up, (2, 2), up)
    canvas.save(dest_png, format="PNG")


def pixelize_tang_da(src_jpg: Path, dest_png: Path) -> None:
    """Pixelize Tảng Đá C1/Nhà Nấm boulder + green lawn island into a 112x68 transparent PNG sprite."""
    with Image.open(src_jpg) as raw:
        im = raw.convert("RGB")
        w, h = im.size
        # Tight crop on the engraved rock & green grass base from DSC04501
        crop = im.crop((int(w * 0.16), int(h * 0.62), int(w * 0.58), int(h * 0.90)))

    px_w, px_h = 52, 30
    small = crop.resize((px_w, px_h), Image.Resampling.BILINEAR)
    quant = small.quantize(colors=20, method=Image.Quantize.MEDIANCUT).convert("RGBA")

    # Organic boulder silhouette mask (curved rock top + flat lawn curb bottom)
    mask = Image.new("L", (px_w, px_h), 0)
    md = ImageDraw.Draw(mask)
    md.polygon(
        [
            (6, 6), (16, 2), (38, 2), (47, 7),
            (50, 20), (50, 27), (2, 27), (3, 18),
        ],
        fill=255,
    )
    quant.putalpha(mask)

    up = quant.resize((px_w * 2, px_h * 2), Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (110, 68), (0, 0, 0, 0))
    sd = ImageDraw.Draw(canvas)
    sd.ellipse([6, 52, 104, 66], fill=(31, 20, 13, 85))
    sd.polygon(
        [
            (13, 12), (33, 3), (78, 3), (97, 14),
            (104, 41), (104, 58), (4, 58), (6, 36),
        ],
        fill=(59, 37, 28, 255),
    )
    canvas.paste(up, (3, 3), up)
    canvas.save(dest_png, format="PNG")


def pixelize_building_card(src_jpg: Path, dest_png: Path, roof_tint: tuple[int, int, int]) -> None:
    """Create a crisp 3/4 pixel-art facade sprite (~240x180) from a real building photo."""
    with Image.open(src_jpg) as raw:
        im = raw.convert("RGB")
        w, h = im.size
        crop = im.crop((int(w * 0.06), int(h * 0.14), int(w * 0.94), int(h * 0.90)))

    px_w, px_h = 116, 82
    small = crop.resize((px_w, px_h), Image.Resampling.BILINEAR)
    quant = small.quantize(colors=28, method=Image.Quantize.MEDIANCUT).convert("RGBA")

    up = quant.resize((px_w * 2, px_h * 2), Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (240, 180), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    # Shadow + pitched roof cap + 2px pixel outline
    draw.rectangle([8, 160, 236, 178], fill=(31, 20, 13, 80))
    draw.polygon([(14, 2), (226, 2), (236, 14), (4, 14)], fill=roof_tint)
    draw.rectangle([2, 12, 237, 174], fill=(59, 37, 28, 255))
    draw.polygon([(14, 2), (226, 2), (236, 12), (4, 12)], fill=roof_tint, outline=(59, 37, 28, 255))
    canvas.paste(up, (4, 12), up)
    # Bottom porch trim
    draw.rectangle([4, 166, 235, 172], fill=(214, 185, 140, 255))
    canvas.save(dest_png, format="PNG")


def main() -> None:
    # 1. Copy & normalize user uploaded TDN stone monument photo
    tdn_dest = PHOTOS_DIR / "photo_tdn_stone.jpg"
    with Image.open(UPLOADED_TDN) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        if im.width > 960:
            im = im.resize((960, round(im.height * 960 / im.width)), Image.Resampling.LANCZOS)
        im.save(tdn_dest, format="JPEG", quality=88, optimize=True)
    print(f"Saved uploaded TDN stone photo -> {tdn_dest}")

    # 2. Fetch Wikimedia Commons thumb URLs in batch
    thumbs = fetch_commons_thumbs(list(COMMONS_FILES.values()))
    for fname, title in COMMONS_FILES.items():
        dest = PHOTOS_DIR / fname
        if dest.exists() and dest.stat().st_size > 12_000:
            print(f"Cached: {fname}")
            continue
        url = thumbs.get(title)
        if not url:
            print(f"MISSING Commons URL for {title}")
            continue
        try:
            download_and_normalize_jpg(url, dest)
            print(f"Downloaded {fname} ({dest.stat().st_size // 1024} KB)")
            time.sleep(0.35)
        except Exception as exc:
            print(f"FAILED {fname}: {exc}")

    # 3. Direct URLs (C7)
    for fname, urls in DIRECT_URLS.items():
        dest = PHOTOS_DIR / fname
        if dest.exists() and dest.stat().st_size > 12_000:
            print(f"Cached: {fname}")
            continue
        for url in urls:
            try:
                download_and_normalize_jpg(url, dest)
                print(f"Downloaded {fname} from {url} ({dest.stat().st_size // 1024} KB)")
                break
            except Exception as exc:
                print(f"Attempt failed for {fname} ({url}): {exc}")

    # 4. Pixelize sprites from real photos
    pixelize_monument_tdn(PHOTOS_DIR / "photo_tdn_stone.jpg", BLD_DIR / "prop_tdn_stone.png")
    print("Generated prop_tdn_stone.png")
    if (PHOTOS_DIR / "photo_tang_da_c1.jpg").exists():
        pixelize_tang_da(PHOTOS_DIR / "photo_tang_da_c1.jpg", BLD_DIR / "prop_tang_da.png")
        print("Generated prop_tang_da.png")
    if (PHOTOS_DIR / "photo_alumni.jpg").exists():
        pixelize_building_card(PHOTOS_DIR / "photo_alumni.jpg", BLD_DIR / "bld_alumni.png", (166, 75, 58, 255))
        print("Generated bld_alumni.png")
    if (PHOTOS_DIR / "photo_d6_d8.jpg").exists():
        pixelize_building_card(PHOTOS_DIR / "photo_d6_d8.jpg", BLD_DIR / "bld_d6_d8.png", (184, 67, 54, 255))
        print("Generated bld_d6_d8.png")


if __name__ == "__main__":
    main()
