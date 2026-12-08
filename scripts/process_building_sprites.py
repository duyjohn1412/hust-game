import os
import sys
from collections import deque
from PIL import Image, ImageDraw

sys.stdout.reconfigure(encoding='utf-8')

TARGET_WIDTHS = {
    'bld_tqb': 340,
    'bld_c7': 280,
    'bld_d3d5': 340,
    'bld_b9': 310,
    'bld_b1_soict': 300,
    'bld_shophouse': 200,
    'bld_parabol_gate': 260,
}


def is_bg_pixel(r: int, g: int, b: int, bg_samples: list[tuple[int, int, int]]) -> bool:
    for br, bg, bb in bg_samples:
        if abs(r - br) + abs(g - bg) + abs(b - bb) < 78:
            return True
    if r > 150 and b > 150 and g < 115 and (r - g) > 52 and (b - g) > 52:
        return True
    return False


def remove_background_flood(img: Image.Image) -> Image.Image:
    rgba = img.convert('RGBA')
    w, h = rgba.size
    pix = rgba.load()

    coords = [
        (0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
        (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2),
    ]
    bg_samples = [(pix[sx, sy][0], pix[sx, sy][1], pix[sx, sy][2]) for sx, sy in coords]

    visited = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx]:
                r, g, b, _ = pix[x, y]
                if is_bg_pixel(r, g, b, bg_samples):
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx]:
                r, g, b, _ = pix[x, y]
                if is_bg_pixel(r, g, b, bg_samples):
                    visited[idx] = 1
                    q.append((x, y))

    # Also seed center for open archways (e.g. Parabol Gate) if magenta
    for sx, sy in [(w // 2, h // 2), (w // 2, int(h * 0.58))]:
        r, g, b, _ = pix[sx, sy]
        if is_bg_pixel(r, g, b, bg_samples):
            idx = sy * w + sx
            if not visited[idx]:
                visited[idx] = 1
                q.append((sx, sy))

    while q:
        cx, cy = q.popleft()
        pix[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    r, g, b, _ = pix[nx, ny]
                    if is_bg_pixel(r, g, b, bg_samples):
                        visited[nidx] = 1
                        q.append((nx, ny))

    # Also remove any enclosed pure/strong magenta islands (e.g. iron fence bars, balcony railings)
    for y in range(h):
        for x in range(w):
            r, g, b, a = pix[x, y]
            if a == 0:
                continue
            if r > 145 and b > 145 and g < 115 and (r - g) > 48 and (b - g) > 48:
                pix[x, y] = (0, 0, 0, 0)

    # Remove 1px magenta fringe adjacent to transparent pixels
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = pix[x, y]
            if a == 0:
                continue
            adj_trans = (
                pix[x - 1, y][3] == 0
                or pix[x + 1, y][3] == 0
                or pix[x, y - 1][3] == 0
                or pix[x, y + 1][3] == 0
            )
            if adj_trans and r > 120 and b > 120 and g < 120 and (r + b - 2 * g) > 80:
                pix[x, y] = (0, 0, 0, 0) if (r - g) > 85 else (59, 37, 28, 255)
    return rgba


def process_one(src_path: str, dst_path: str, target_w: int) -> None:
    img = Image.open(src_path)
    rgba = remove_background_flood(img)
    bbox = rgba.getbbox()
    if not bbox:
        raise RuntimeError(f'Empty image after bg removal: {src_path}')
    cropped = rgba.crop(bbox)

    cw, ch = cropped.size
    pixel_w = max(90, target_w // 2)
    pixel_h = max(60, round(ch * (pixel_w / cw)))
    small = cropped.resize((pixel_w, pixel_h), Image.Resampling.NEAREST)

    alpha = small.getchannel('A')
    rgb_quant = small.convert('RGB').quantize(colors=48, method=Image.Quantize.MEDIANCUT).convert('RGBA')
    rgb_quant.putalpha(alpha)

    final_w = pixel_w * 2
    final_h = pixel_h * 2
    out = rgb_quant.resize((final_w, final_h), Image.Resampling.NEAREST)

    total_px = final_w * final_h
    trans_px = sum(1 for a in out.getchannel('A').getdata() if a == 0)
    trans_ratio = trans_px / total_px
    if trans_ratio < 0.04 or trans_ratio > 0.92:
        raise RuntimeError(f'Suspicious alpha ratio {trans_ratio:.2f} for {src_path}')

    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    out.save(dst_path, 'PNG')
    print(f'OK {os.path.basename(dst_path)}: {final_w}x{final_h}, transparent={trans_ratio*100:.1f}%')


def build_procedural_c1(dst_path: str) -> None:
    # Detailed Stardew/Bloomtown-style pixel-art Building C1 (180x110 pixel grid -> 2x = 360x220)
    pw, ph = 180, 110
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    OUTLINE = '#3b251c'
    WALL_MAIN = '#f1d99f'
    WALL_SHADE = '#d9b977'
    WALL_DARK = '#b89452'
    ROOF_RED = '#b84336'
    ROOF_DARK = '#8c2d23'
    ROOF_HIGH = '#d45c4d'
    PILLAR = '#f5efe2'
    PILLAR_SHADE = '#cfc4b0'
    WIN_BLUE = '#3b7ea1'
    WIN_HIGH = '#87ceeb'
    STONE = '#a8a29e'
    STONE_HIGH = '#d6d3d1'
    WOOD = '#6b3e1e'
    WOOD_DARK = '#4a2b13'

    # 1. Main body plaster rectangle (4 stories)
    d.rectangle([10, 26, 169, 98], fill=WALL_MAIN, outline=OUTLINE)
    d.rectangle([11, 27, 168, 32], fill=WALL_SHADE)
    # Horizontal floor cornices
    for fy in (46, 64, 82):
        d.rectangle([11, fy, 168, fy + 2], fill=WALL_DARK)
        d.line([(11, fy), (168, fy)], fill=PILLAR)
    # Stone plinth base
    d.rectangle([9, 93, 170, 99], fill=STONE, outline=OUTLINE)
    d.line([(10, 94), (169, 94)], fill=STONE_HIGH)

    # 2. Pitched terracotta tiled roof
    roof_pts = [(4, 30), (22, 6), (157, 6), (175, 30)]
    d.polygon(roof_pts, fill=ROOF_RED, outline=OUTLINE)
    for rx in range(22, 160, 8):
        d.line([(rx, 8), (rx - 4, 28)], fill=ROOF_DARK)
    for ry in (12, 18, 24):
        d.line([(16, ry), (163, ry)], fill=ROOF_HIGH)
    d.rectangle([20, 4, 159, 8], fill=ROOF_HIGH, outline=OUTLINE)

    # 3. Classic pediment above central colonnade
    ped_pts = [(56, 30), (90, 12), (124, 30)]
    d.polygon(ped_pts, fill=PILLAR, outline=OUTLINE)
    d.polygon([(62, 28), (90, 16), (118, 28)], fill=ROOF_RED, outline=OUTLINE)
    d.ellipse([86, 19, 94, 26], fill='#facc15', outline=OUTLINE)  # HUST emblem

    # 4. Wing windows across floors 1..3 + flower boxes
    win_xs = [18, 30, 42, 128, 140, 152]
    for fy in (34, 51, 69):
        for wx in win_xs:
            d.rectangle([wx, fy, wx + 8, fy + 11], fill=WOOD, outline=OUTLINE)
            d.rectangle([wx + 1, fy + 1, wx + 7, fy + 10], fill=WIN_BLUE)
            d.line([(wx + 4, fy + 1), (wx + 4, fy + 10)], fill=PILLAR)
            d.line([(wx + 1, fy + 5), (wx + 7, fy + 5)], fill=PILLAR)
            d.point((wx + 2, fy + 3), fill=WIN_HIGH)
            if fy == 69:  # Flower boxes on lower windows
                d.rectangle([wx - 1, fy + 11, wx + 9, fy + 13], fill=WOOD_DARK, outline=OUTLINE)
                d.point((wx + 1, fy + 10), fill='#22c55e')
                d.point((wx + 4, fy + 10), fill='#ef4444')
                d.point((wx + 7, fy + 10), fill='#facc15')

    # 5. Central Grand Stone Colonnade & Tall Arched Doors
    d.rectangle([58, 30, 122, 95], fill=WALL_DARK, outline=OUTLINE)
    # Recessed grand wooden doors
    d.rectangle([78, 66, 102, 95], fill=WOOD, outline=OUTLINE)
    d.line([(90, 66), (90, 95)], fill=WOOD_DARK)
    d.rectangle([81, 70, 88, 82], fill=WIN_BLUE, outline=WOOD_DARK)
    d.rectangle([92, 70, 99, 82], fill=WIN_BLUE, outline=WOOD_DARK)
    # 4 White Stone Pillars
    for px in (61, 73, 103, 115):
        d.rectangle([px, 32, px + 5, 95], fill=PILLAR, outline=OUTLINE)
        d.line([(px + 4, 33), (px + 4, 94)], fill=PILLAR_SHADE)
        d.rectangle([px - 1, 30, px + 6, 33], fill=STONE_HIGH, outline=OUTLINE)
        d.rectangle([px - 1, 92, px + 6, 95], fill=STONE_HIGH, outline=OUTLINE)

    # 6. Wide Front Stone Steps & Potted Shrubs
    for step in range(4):
        sy = 95 + step * 3
        sx0 = 66 - step * 3
        sx1 = 114 + step * 3
        d.rectangle([sx0, sy, sx1, sy + 3], fill=STONE_HIGH if step % 2 == 0 else STONE, outline=OUTLINE)
    for sx in (53, 121):
        d.rectangle([sx, 95, sx + 7, 102], fill='#9a3412', outline=OUTLINE)
        d.ellipse([sx - 1, 86, sx + 8, 96], fill='#2b6a27', outline=OUTLINE)
        d.ellipse([sx + 1, 87, sx + 6, 92], fill='#6dc254')

    out = img.resize((pw * 2, ph * 2), Image.Resampling.NEAREST)
    out.save(dst_path, 'PNG')
    print(f'OK {os.path.basename(dst_path)} (procedural C1): {pw*2}x{ph*2}')


def main() -> None:
    raw_dir = 'raw_assets'
    out_dir = os.path.join('public', 'assets', 'buildings')
    os.makedirs(out_dir, exist_ok=True)

    for key, tw in TARGET_WIDTHS.items():
        src = os.path.join(raw_dir, f'{key}.jpg')
        if not os.path.exists(src):
            print(f'MISSING: {src}')
            continue
        dst = os.path.join(out_dir, f'{key}.png')
        process_one(src, dst, tw)

    build_procedural_c1(os.path.join(out_dir, 'bld_c1.png'))


if __name__ == '__main__':
    main()
