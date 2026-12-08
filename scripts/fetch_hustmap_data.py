import json
import time
import urllib.error
import urllib.request
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(r"e:\HUST game")
OUT_JSON = ROOT / "data" / "hustmap_official.json"
PHOTOS_DIR = ROOT / "public" / "assets" / "photos" / "hustmap"
PHOTOS_DIR.mkdir(parents=True, exist_ok=True)
OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "Mozilla/5.0", "Origin": "https://hustmap.com", "Referer": "https://hustmap.com/"}


def get_json(url: str):
    req = urllib.request.Request(url, headers=HEADERS)
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception:
        return None


def main() -> None:
    buildings = []
    parkings = []

    for bid in range(1, 75):
        data = get_json(f"https://api.hustmap.com/api/v1/buildings/{bid}")
        if data and data.get("name"):
            buildings.append(data)
            img_rel = data.get("image") or ""
            if img_rel and "waiting" not in img_rel.lower():
                img_url = img_rel if img_rel.startswith("http") else f"https://hustmap.com{img_rel}"
                stem = Path(img_rel).stem
                safe_name = f"hm_{stem}.jpg"
                safe_name = "".join(c if c.isalnum() or c in "._-" else "_" for c in safe_name)
                dest = PHOTOS_DIR / safe_name
                if not dest.exists() or dest.stat().st_size < 5000:
                    try:
                        req = urllib.request.Request(img_url, headers=HEADERS)
                        raw = urllib.request.urlopen(req, timeout=15).read()
                        tmp = dest.with_suffix(".tmp")
                        tmp.write_bytes(raw)
                        with Image.open(tmp) as im:
                            im = ImageOps.exif_transpose(im).convert("RGB")
                            if im.width > 960:
                                nh = max(1, round(im.height * 960 / im.width))
                                im = im.resize((960, nh), Image.Resampling.LANCZOS)
                            im.save(dest, format="JPEG", quality=86, optimize=True)
                        tmp.unlink(missing_ok=True)
                        data["local_photo"] = f"/assets/photos/hustmap/{safe_name}"
                        print(f"Downloaded #{bid} {data['display_name']} -> {safe_name} ({dest.stat().st_size // 1024} KB)")
                    except Exception as e:
                        print(f"Photo failed #{bid} {data['display_name']}: {e}")
                else:
                    data["local_photo"] = f"/assets/photos/hustmap/{safe_name}"
        time.sleep(0.03)

    for pid in range(1, 20):
        pdata = get_json(f"https://api.hustmap.com/api/v1/parkings/{pid}")
        if pdata and pdata.get("name"):
            parkings.append(pdata)
        time.sleep(0.03)

    OUT_JSON.write_text(
        json.dumps({"buildings": buildings, "parkings": parkings}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    with_photo = sum(1 for b in buildings if b.get("local_photo"))
    print(f"Done: {len(buildings)} buildings ({with_photo} with real photos), {len(parkings)} parkings saved to {OUT_JSON}")


if __name__ == "__main__":
    main()
