"""
Unified Orthographic 3/4 Pixel-Art Architectural Sprite Generator for HUST Sandbox 2D.
Every building & monument uses ONE consistent top-down 3/4 orthographic projection
(vertical front facade facing South, receding roof above, warm top-left sunlight,
dark-umber #2b1e19 outlines, subtle pixel weathering & dithering — zero plastic look).
"""

import os
import random
import sys
from PIL import Image, ImageDraw

sys.stdout.reconfigure(encoding='utf-8')

OUTLINE = (43, 30, 25, 255)        # Warm dark umber outline (never harsh pure black)
SHADOW_SOFT = (34, 24, 22, 70)
WHITE_CREAM = (242, 236, 222, 255)
CREAM_SHADE = (212, 202, 182, 255)
STONE_LIGHT = (205, 199, 188, 255)
STONE_MID = (164, 158, 148, 255)
STONE_DARK = (118, 113, 105, 255)
GLASS_DEEP = (48, 86, 114, 255)
GLASS_MID = (74, 128, 162, 255)
GLASS_LIGHT = (130, 184, 212, 255)
GLASS_SHINE = (202, 232, 244, 255)
WARM_GLOW = (238, 178, 96, 255)
WARM_GLOW_HI = (252, 216, 138, 255)
WOOD_DARK = (76, 46, 28, 255)
WOOD_MID = (118, 74, 44, 255)
WOOD_LIGHT = (156, 104, 64, 255)
HUST_RED = (168, 36, 44, 255)
HUST_RED_DARK = (118, 24, 30, 255)
HUST_RED_HI = (204, 62, 66, 255)
LEAF_DARK = (44, 82, 40, 255)
LEAF_MID = (72, 124, 56, 255)
LEAF_HI = (116, 166, 78, 255)


def clamp_rgb(r: int, g: int, b: int, a: int = 255):
    return (max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b)), a)


def shift_col(col, dr: int, dg: int, db: int):
    return clamp_rgb(col[0] + dr, col[1] + dg, col[2] + db, col[3] if len(col) > 3 else 255)


def texture_rect(img: Image.Image, x0: int, y0: int, x1: int, y1: int, base_col, seed: int, variance: int = 8, streak: bool = True):
    """Fill a wall/roof rectangle with subtle organic plaster/concrete micro-texture (no plastic flat fills)."""
    rng = random.Random(seed)
    pix = img.load()
    w, h = img.size
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(w - 1, x1), min(h - 1, y1)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            roll = rng.random()
            delta = 0
            if roll < 0.22:
                delta = -variance
            elif roll < 0.36:
                delta = -variance // 2
            elif roll > 0.84:
                delta = variance // 2
            # Subtle warm top lighting & damp weathering near bottom plinth
            if y <= y0 + 2:
                delta += 5
            elif y >= y1 - 3:
                delta -= 8
            pix[x, y] = shift_col(base_col, delta, delta, delta - (2 if delta < 0 else 0))

    if streak and (x1 - x0) > 12 and (y1 - y0) > 10:
        for _ in range(max(2, (x1 - x0) // 22)):
            sx = rng.randint(x0 + 2, x1 - 2)
            slen = rng.randint(4, min(14, y1 - y0))
            for sy in range(y0 + 1, min(y1, y0 + 1 + slen)):
                c = pix[sx, sy]
                pix[sx, sy] = shift_col(c, -10, -10, -8)


def draw_tiled_pitched_roof(
    img: Image.Image,
    d: ImageDraw.ImageDraw,
    x0: int,
    y0: int,
    x1: int,
    y1: int,
    inset: int,
    roof_main,
    roof_dark,
    roof_hi,
    seed: int = 1,
):
    """Draw a rich 3/4 pitched terracotta/shingle roof with staggered tiles, ridge cap & eave shadow."""
    pts = [(x0, y1), (x0 + inset, y0), (x1 - inset, y0), (x1, y1)]
    d.polygon(pts, fill=roof_main, outline=OUTLINE)

    # Shingle tile rows inside the trapezoid
    rng = random.Random(seed)
    pix = img.load()
    h = max(1, y1 - y0)
    for y in range(y0 + 2, y1):
        t = (y - y0) / h
        lx = int(x0 + inset * (1 - t)) + 1
        rx = int(x1 - inset * (1 - t)) - 1
        row_idx = (y - y0) // 4
        is_row_edge = (y - y0) % 4 == 3
        is_row_hi = (y - y0) % 4 == 0
        for x in range(lx, rx + 1):
            col_step = 5
            offset = (row_idx % 2) * 2
            is_seam = (x + offset) % col_step == 0
            if is_row_edge:
                c = roof_dark
            elif is_seam:
                c = shift_col(roof_dark, 6, 4, 4)
            elif is_row_hi:
                c = roof_hi if rng.random() > 0.3 else roof_main
            else:
                v = rng.randint(-6, 5)
                c = shift_col(roof_main, v, v, v)
            pix[x, y] = c

    # Ridge beam at top
    d.rectangle([x0 + inset - 1, y0 - 1, x1 - inset + 1, y0 + 2], fill=roof_hi, outline=OUTLINE)
    # Dark eave lip at bottom
    d.line([(x0 + 1, y1), (x1 - 1, y1)], fill=OUTLINE)
    d.line([(x0 + 2, y1 - 1), (x1 - 2, y1 - 1)], fill=roof_dark)


def draw_flat_hanoi_roof(
    img: Image.Image,
    d: ImageDraw.ImageDraw,
    x0: int,
    y0: int,
    x1: int,
    y1: int,
    parapet_col,
    slab_col=(154, 148, 138, 255),
    water_tanks: int = 1,
    hvac: int = 1,
    stair_box: bool = False,
    seed: int = 10,
):
    """Draw a 3/4 flat Vietnamese concrete terrace roof with parapet, water tanks & HVAC."""
    d.rectangle([x0, y0, x1, y1], fill=parapet_col, outline=OUTLINE)
    d.rectangle([x0 + 3, y0 + 3, x1 - 3, y1 - 3], fill=slab_col, outline=shift_col(parapet_col, -45, -45, -40))
    texture_rect(img, x0 + 4, y0 + 4, x1 - 4, y1 - 4, slab_col, seed, variance=7, streak=False)
    # Top highlight bevel on front parapet
    d.line([(x0 + 1, y1 - 2), (x1 - 1, y1 - 2)], fill=shift_col(parapet_col, 16, 14, 12))
    d.line([(x0 + 1, y1 - 1), (x1 - 1, y1 - 1)], fill=shift_col(parapet_col, -20, -20, -18))

    rng = random.Random(seed + 77)
    roof_h = y1 - y0
    if stair_box and (x1 - x0) > 60 and roof_h >= 16:
        bx = (x0 + x1) // 2 - 12
        by = y0 + 3
        d.rectangle([bx, by, bx + 24, by + 11], fill=parapet_col, outline=OUTLINE)
        d.rectangle([bx + 2, by + 1, bx + 22, by + 4], fill=shift_col(parapet_col, 14, 12, 10))
        d.rectangle([bx + 9, by + 5, bx + 15, by + 10], fill=STONE_DARK, outline=OUTLINE)

    # Stainless steel Sơn Hà water tanks
    for i in range(water_tanks):
        tx = x0 + 10 + i * 24 + rng.randint(0, 6)
        if tx + 14 < x1 - 8 and roof_h >= 12:
            ty = y0 + 4
            d.rectangle([tx + 2, ty + 7, tx + 10, ty + 9], fill=STONE_DARK)
            d.rectangle([tx, ty + 1, tx + 12, ty + 7], fill=(196, 206, 214, 255), outline=OUTLINE)
            d.line([(tx + 1, ty + 2), (tx + 11, ty + 2)], fill=(236, 242, 246, 255))
            d.line([(tx + 4, ty + 1), (tx + 4, ty + 7)], fill=(142, 152, 162, 255))
            d.line([(tx + 8, ty + 1), (tx + 8, ty + 7)], fill=(142, 152, 162, 255))

    # HVAC boxes
    for i in range(hvac):
        hx = x1 - 24 - i * 20
        if hx > x0 + 26 and roof_h >= 12:
            hy = y0 + 4
            d.rectangle([hx, hy, hx + 14, hy + 8], fill=STONE_LIGHT, outline=OUTLINE)
            d.rectangle([hx + 2, hy + 2, hx + 6, hy + 6], fill=STONE_DARK)
            d.rectangle([hx + 8, hy + 2, hx + 12, hy + 6], fill=STONE_DARK)


def draw_window(
    d: ImageDraw.ImageDraw,
    x: int,
    y: int,
    w: int,
    h: int,
    style: str = 'classic',
    lit: bool = False,
):
    """Draw a detailed pixel-art window with frame, mullions, glass gradient, and sill shadow."""
    # Drop shadow under sill
    d.line([(x, y + h + 1), (x + w, y + h + 1)], fill=(65, 48, 38, 120))
    if style == 'shutter_green':
        # Classic Hanoi green wooden louvered shutters
        d.rectangle([x - 2, y, x, y + h], fill=(56, 102, 74, 255), outline=OUTLINE)
        d.rectangle([x + w, y, x + w + 2, y + h], fill=(56, 102, 74, 255), outline=OUTLINE)
        d.rectangle([x, y, x + w, y + h], fill=WOOD_DARK, outline=OUTLINE)
        inner_col = WARM_GLOW if lit else GLASS_DEEP
        d.rectangle([x + 1, y + 1, x + w - 1, y + h - 1], fill=inner_col)
        if not lit and w >= 5:
            d.line([(x + 1, y + 2), (x + 2, y + 1)], fill=GLASS_LIGHT)
    elif style == 'modern':
        d.rectangle([x, y, x + w, y + h], fill=GLASS_DEEP, outline=OUTLINE)
        d.rectangle([x + 1, y + 1, x + w - 1, y + h - 1], fill=WARM_GLOW if lit else GLASS_MID)
        d.rectangle([x + 1, y + 1, x + w - 1, y + max(2, h // 3)], fill=WARM_GLOW_HI if lit else GLASS_LIGHT)
        # Diagonal sky sheen
        if w >= 6 and h >= 6 and not lit:
            d.line([(x + 2, y + h - 2), (x + min(w - 2, 5), y + 2)], fill=GLASS_SHINE)
    else:
        d.rectangle([x, y, x + w, y + h], fill=WOOD_DARK, outline=OUTLINE)
        d.rectangle([x + 1, y + 1, x + w - 1, y + h - 1], fill=WARM_GLOW if lit else GLASS_MID)
        d.line([(x + 1, y + 1), (x + w - 1, y + 1)], fill=GLASS_DEEP)
        if w >= 6:
            mx = x + w // 2
            d.line([(mx, y + 1), (mx, y + h - 1)], fill=WHITE_CREAM)
        if h >= 7:
            my = y + h // 2
            d.line([(x + 1, my), (x + w - 1, my)], fill=WHITE_CREAM)
        if not lit:
            d.point((x + 2, y + 2), fill=GLASS_SHINE)
    # Stone sill
    d.line([(x - 1, y + h), (x + w + 1, y + h)], fill=WHITE_CREAM)


def draw_awning(d: ImageDraw.ImageDraw, x0: int, y0: int, x1: int, h: int, col_a, col_b, stripe_w: int = 4):
    """Draw a striped Vietnamese shop canvas awning (mái hiên di động) with shadow below."""
    d.rectangle([x0 + 1, y0 + h, x1 - 1, y0 + h + 3], fill=(35, 24, 20, 125))
    d.rectangle([x0, y0, x1, y0 + h], fill=col_a, outline=OUTLINE)
    for sx in range(x0 + 1, x1, stripe_w):
        is_a = ((sx - x0) // stripe_w) % 2 == 0
        c = col_a if is_a else col_b
        ex = min(x1 - 1, sx + stripe_w - 1)
        d.rectangle([sx, y0 + 1, ex, y0 + h - 2], fill=c)
        d.line([(sx, y0 + h - 1), (ex, y0 + h - 1)], fill=shift_col(c, -35, -35, -35))
        d.line([(sx, y0 + 1), (ex, y0 + 1)], fill=shift_col(c, 18, 18, 14))


def draw_ac_unit(d: ImageDraw.ImageDraw, x: int, y: int):
    """Draw a tiny realistic Vietnamese outdoor AC condenser unit on a facade."""
    d.rectangle([x, y, x + 7, y + 5], fill=(224, 222, 214, 255), outline=OUTLINE)
    d.rectangle([x + 1, y + 1, x + 4, y + 4], fill=(82, 86, 92, 255))
    d.point((x + 6, y + 2), fill=(150, 152, 156, 255))


def draw_potted_shrub(d: ImageDraw.ImageDraw, x: int, y: int):
    """Draw a crisp potted plant beside an entrance (x,y = top-left of 9x13 box)."""
    d.rectangle([x + 1, y + 7, x + 7, y + 12], fill=(158, 78, 46, 255), outline=OUTLINE)
    d.line([(x + 1, y + 7), (x + 7, y + 7)], fill=(196, 108, 68, 255))
    d.ellipse([x, y, x + 8, y + 8], fill=LEAF_DARK, outline=OUTLINE)
    d.ellipse([x + 1, y + 1, x + 7, y + 6], fill=LEAF_MID)
    d.ellipse([x + 2, y + 1, x + 5, y + 4], fill=LEAF_HI)


def save_2x(img: Image.Image, out_dir: str, filename: str):
    out = img.resize((img.width * 2, img.height * 2), Image.Resampling.NEAREST)
    path = os.path.join(out_dir, filename)
    out.save(path, 'PNG')
    print(f'  OK {filename:26s} -> {out.width}x{out.height}')


# =============================================================================
# FLAGSHIP HUST BUILDINGS (100% Unified Orthographic 3/4 Front View)
# =============================================================================

def build_c1(out_dir: str):
    """Tòa nhà C1 — Real white 4-story modernist HUST centerpiece (hm_C1.jpg) with central hoa gió atrium & red railings."""
    pw, ph = 200, 120
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (244, 244, 242, 255)
    soft_w = (224, 224, 222, 255)
    corr_dark = (58, 62, 68, 255)
    rail_red = (196, 36, 44, 255)

    # Rooftop flagpole with waving red flag
    d.line([(68, 4), (68, 20)], fill=(180, 186, 192, 255))
    d.polygon([(68, 5), (78, 7), (76, 11), (68, 10)], fill=rail_red, outline=OUTLINE)

    # Long flat white terrace roof on left & right wings
    draw_flat_hanoi_roof(img, d, 6, 18, 193, 28, parapet_col=pure_w, slab_col=(184, 186, 188, 255), water_tanks=0, hvac=2, stair_box=False, seed=101)

    # Main 4-story white wing facades
    d.rectangle([6, 28, 193, 108], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 7, 29, 192, 107, pure_w, seed=102, variance=4, streak=False)

    # 3 upper open-corridor stories on Left (8..56) and Right (128..190) wings + ground bay
    for fl in range(4):
        fy = 31 + fl * 18
        for wx0, wx1 in [(10, 56), (128, 188)]:
            d.rectangle([wx0, fy, wx1, fy + 14], fill=corr_dark, outline=OUTLINE)
            # Classroom windows inside shaded corridor
            for cx in range(wx0 + 4, wx1 - 10, 14):
                d.rectangle([cx, fy + 2, cx + 9, fy + 11], fill=GLASS_MID, outline=(42, 46, 52, 255))
                d.line([(cx + 4, fy + 2), (cx + 4, fy + 11)], fill=WHITE_CREAM)
            # Crisp white floor slab edge
            d.rectangle([wx0, fy + 12, wx1, fy + 16], fill=pure_w, outline=OUTLINE)
            if fl < 3:
                # Signature thin red balcony railing + slender red pipe columns
                d.line([(wx0 + 1, fy + 9), (wx1 - 1, fy + 9)], fill=rail_red)
                d.line([(wx0 + 1, fy + 11), (wx1 - 1, fy + 11)], fill=rail_red)
                for rx in range(wx0 + 10, wx1 - 3, 15):
                    d.line([(rx, fy), (rx, fy + 12)], fill=rail_red)

    # Central protruding white C1 atrium (58..126, y=14..108) with hoa gió perforated breeze-blocks
    d.rectangle([57, 14, 127, 108], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 58, 15, 126, 107, pure_w, seed=103, variance=3, streak=False)
    d.line([(58, 15), (126, 15)], fill=(255, 255, 255, 255))
    # Perforated white hoa gió concrete screen grid across upper 3 floors
    d.rectangle([62, 20, 104, 72], fill=(238, 238, 236, 255), outline=OUTLINE)
    for hy in range(23, 70, 5):
        for hx in range(65, 102, 5):
            d.rectangle([hx, hy, hx + 2, hy + 2], fill=(92, 96, 102, 255))
    # Vertical rib columns through hoa gió
    for px in (76, 90, 104):
        d.rectangle([px, 18, px + 2, 74], fill=pure_w, outline=soft_w)

    # Signature vertical HUST red crest banner + golden C1 emblem on right pier
    d.rectangle([109, 24, 120, 56], fill=rail_red, outline=OUTLINE)
    d.rectangle([111, 26, 114, 30], fill=(250, 212, 64, 255))
    d.rectangle([111, 35, 118, 52], fill=pure_w)
    d.rectangle([112, 64, 121, 70], fill=(198, 156, 56, 255), outline=OUTLINE)  # 'C1' gold mark

    # Recessed grand entrance canopy & dark-grey lobby under hoa gió atrium
    d.rectangle([60, 74, 110, 81], fill=pure_w, outline=OUTLINE)
    d.line([(61, 80), (109, 80)], fill=soft_w)
    d.rectangle([63, 81, 107, 108], fill=(46, 50, 56, 255), outline=OUTLINE)
    for px in (66, 78, 92, 102):
        d.rectangle([px, 81, px + 3, 108], fill=pure_w, outline=OUTLINE)
    d.rectangle([80, 90, 90, 108], fill=GLASS_DEEP, outline=OUTLINE)

    # Wide dark-granite ceremonial stairs + small red "HUST" shrubs
    for step in range(4):
        sy = 107 + step * 3
        d.rectangle([58 - step * 4, sy, 126 + step * 4, sy + 3], fill=(92, 96, 104, 255) if step % 2 == 0 else (68, 72, 78, 255), outline=OUTLINE)
    draw_potted_shrub(d, 46, 99)
    draw_potted_shrub(d, 132, 99)
    save_2x(img, out_dir, 'bld_c1.png')


def build_tqb(out_dir: str):
    """Thư viện Tạ Quang Bửu — Real crisp white 10-story stepped tower with royal-blue crown & round clock (hm_TVTQB.jpg)."""
    pw, ph = 190, 198
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (244, 246, 248, 255)
    wing_w = (224, 228, 232, 255)
    tqb_blue = (34, 68, 156, 255)
    tqb_blue_hi = (66, 108, 204, 255)

    # Left & Right slightly recessed 8-story side wings (x=8..36 and x=154..182)
    draw_flat_hanoi_roof(img, d, 8, 28, 38, 36, parapet_col=wing_w, water_tanks=0, hvac=0, seed=201)
    draw_flat_hanoi_roof(img, d, 151, 28, 181, 36, parapet_col=wing_w, water_tanks=0, hvac=0, seed=202)
    d.rectangle([8, 36, 38, 184], fill=wing_w, outline=OUTLINE)
    d.rectangle([151, 36, 181, 184], fill=wing_w, outline=OUTLINE)
    for fl in range(8):
        fy = 42 + fl * 16
        draw_window(d, 12, fy, 22, 9, style='modern')
        draw_window(d, 155, fy, 22, 9, style='modern')

    # Main central protruding 10-story white tower (x=34..155)
    draw_flat_hanoi_roof(img, d, 36, 4, 153, 18, parapet_col=pure_w, slab_col=(186, 192, 198, 255), water_tanks=0, hvac=2, stair_box=False, seed=203)
    # Rooftop telecom/antenna masts matching hm_TVTQB.jpg
    d.line([(46, 1), (46, 9)], fill=STONE_DARK)
    d.line([(68, 2), (68, 9)], fill=STONE_DARK)

    # Royal-blue crown cornice band
    d.rectangle([34, 15, 155, 21], fill=tqb_blue, outline=OUTLINE)
    d.line([(35, 16), (154, 16)], fill=tqb_blue_hi)

    d.rectangle([34, 21, 155, 185], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 35, 22, 154, 184, pure_w, seed=204, variance=4, streak=False)

    # Top floor colonnaded panoramic loggia (8 white pillars, dark glass behind)
    d.rectangle([42, 25, 147, 46], fill=GLASS_DEEP, outline=OUTLINE)
    for px in range(44, 146, 14):
        d.rectangle([px, 25, px + 3, 46], fill=pure_w, outline=OUTLINE)

    # Upper floors of wide horizontal library windows
    for fl in range(5):
        fy = 52 + fl * 13
        for bx in (46, 67, 88, 109, 129):
            draw_window(d, bx, fy, 17, 9, style='modern', lit=((fl + bx) % 9 == 0))

    # Signature central overhanging entrance block with horizontal louver slats & ROUND CLOCK!
    d.rectangle([36, 118, 153, 124], fill=tqb_blue, outline=OUTLINE)
    d.rectangle([36, 124, 153, 151], fill=(214, 218, 222, 255), outline=OUTLINE)
    for ly in range(126, 150, 4):
        d.line([(38, ly), (151, ly)], fill=(78, 86, 96, 255))
    # Gold title bar hint ("THƯ VIỆN TẠ QUANG BỬU")
    d.rectangle([106, 120, 142, 124], fill=(224, 184, 72, 255))
    # Iconic round clock centered on the louver bay!
    d.ellipse([85, 127, 105, 147], fill=WHITE_CREAM, outline=OUTLINE)
    d.ellipse([87, 129, 103, 145], fill=(248, 250, 252, 255), outline=(44, 58, 92, 255))
    d.line([(95, 137), (95, 131)], fill=OUTLINE)
    d.line([(95, 137), (100, 139)], fill=OUTLINE)

    # Shaded double-height entrance portico & twin pairs of round columns
    d.rectangle([40, 151, 149, 185], fill=(42, 48, 58, 255), outline=OUTLINE)
    d.rectangle([76, 158, 114, 185], fill=GLASS_MID, outline=OUTLINE)
    d.line([(95, 158), (95, 185)], fill=OUTLINE)
    for px in (48, 56, 131, 139):
        d.rectangle([px, 151, px + 4, 185], fill=pure_w, outline=OUTLINE)

    # Wide granite entrance steps + tiny iconic red "HUST" 3D letters on the plaza edge
    for step in range(4):
        sy = 184 + step * 3
        d.rectangle([36 - step * 3, sy, 153 + step * 3, sy + 3], fill=STONE_LIGHT if step % 2 == 0 else STONE_MID, outline=OUTLINE)
    d.rectangle([80, 182, 110, 187], fill=HUST_RED, outline=OUTLINE)
    for hx in (83, 90, 97, 104):
        d.line([(hx, 183), (hx, 186)], fill=HUST_RED_HI)

    draw_potted_shrub(d, 26, 177)
    draw_potted_shrub(d, 154, 177)
    save_2x(img, out_dir, 'bld_tqb.png')


def build_c7(out_dir: str):
    """Tòa nhà C7 — Real crisp all-white multi-wing 10-story SAHEP complex (hm_C7.jpg)."""
    pw, ph = 164, 194
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (244, 246, 246, 255)
    shade_w = (218, 222, 226, 255)

    # Recessed stepped roof + mechanical penthouses & warm terracotta corner stair caps (seen in hm_C7 aerial)
    draw_flat_hanoi_roof(img, d, 10, 4, 153, 24, parapet_col=pure_w, slab_col=(188, 192, 196, 255), water_tanks=0, hvac=3, stair_box=True, seed=301)
    d.rectangle([126, 8, 146, 19], fill=(176, 82, 58, 255), outline=OUTLINE)  # Terracotta stair core cap seen in hm_C7.jpg

    # Main crisp pure-white body (NO fictional red side stripes!)
    d.rectangle([8, 24, 155, 182], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 9, 25, 154, 181, pure_w, seed=302, variance=4, streak=False)
    # Recessed inner courtyard shadow band suggesting the U/H multi-wing massing
    d.rectangle([58, 26, 105, 154], fill=shade_w, outline=(196, 200, 206, 255))

    # 8 floors of uniform dark-steel/blue window pairs separated by crisp white piers
    for fl in range(8):
        fy = 29 + fl * 15
        for wx in range(14, 146, 16):
            if fl >= 6 and 62 <= wx <= 94:
                continue
            draw_window(d, wx, fy, 11, 10, style='modern', lit=((fl * 5 + wx) % 13 == 0))

    # Double-height modern glass lobby & cantilevered white canopy
    d.rectangle([48, 152, 115, 182], fill=GLASS_DEEP, outline=OUTLINE)
    d.rectangle([54, 154, 109, 181], fill=GLASS_MID)
    d.rectangle([68, 160, 95, 181], fill=GLASS_LIGHT, outline=OUTLINE)
    d.line([(81, 160), (81, 181)], fill=OUTLINE)
    d.rectangle([42, 149, 121, 155], fill=pure_w, outline=OUTLINE)
    d.rectangle([14, 156, 36, 174], fill=GLASS_MID, outline=OUTLINE)
    d.rectangle([127, 156, 149, 174], fill=GLASS_MID, outline=OUTLINE)

    for step in range(3):
        sy = 182 + step * 3
        d.rectangle([54 - step * 3, sy, 109 + step * 3, sy + 3], fill=STONE_LIGHT if step % 2 == 0 else STONE_MID, outline=OUTLINE)
    draw_potted_shrub(d, 38, 174)
    draw_potted_shrub(d, 117, 174)
    save_2x(img, out_dir, 'bld_c7.png')


def build_d3d5(out_dir: str):
    """Giảng đường D3 / D5 — Real long 5-story warm butter-yellow HUST corridor block (photo_d5.jpg)."""
    pw, ph = 236, 116
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    butter = (242, 224, 172, 255)
    butter_dark = (208, 188, 134, 255)
    cream_col = (248, 242, 226, 255)
    corridor_shadow = (76, 66, 56, 255)

    draw_flat_hanoi_roof(img, d, 6, 4, 229, 20, parapet_col=cream_col, water_tanks=2, hvac=2, stair_box=True, seed=401)

    # Long horizontal 5-story cream-yellow facade
    d.rectangle([6, 20, 229, 108], fill=butter, outline=OUTLINE)
    texture_rect(img, 7, 21, 228, 107, butter, seed=402, variance=5)

    # 5 horizontal open-corridor levels across 10 wide classroom bays
    for fl in range(5):
        fy = 23 + fl * 17
        d.rectangle([10, fy, 225, fy + 12], fill=corridor_shadow, outline=OUTLINE)
        # Windows & doors recessed inside open corridor
        for cx in range(14, 218, 21):
            d.rectangle([cx, fy + 2, cx + 13, fy + 9], fill=(124, 148, 162, 255), outline=(48, 40, 36, 255))
            d.rectangle([cx + 15, fy + 2, cx + 18, fy + 11], fill=WOOD_MID)
        # Cream floor slab & crisp horizontal balcony railing
        d.rectangle([10, fy + 11, 225, fy + 15], fill=cream_col, outline=OUTLINE)
        if fl < 4:
            d.line([(11, fy + 8), (224, fy + 8)], fill=(198, 184, 152, 255))
            d.line([(11, fy + 10), (224, fy + 10)], fill=(164, 152, 128, 255))
        # Structural vertical pillars separating the 10 bays
        for colx in range(10, 226, 21):
            d.rectangle([colx, fy, colx + 3, fy + 15], fill=butter, outline=OUTLINE)

    # Red 'BK ACAD' / building badge accent & ground entrance canopy
    d.rectangle([102, 42, 134, 47], fill=HUST_RED, outline=OUTLINE)
    d.rectangle([104, 86, 132, 91], fill=cream_col, outline=OUTLINE)
    d.rectangle([108, 91, 128, 108], fill=GLASS_DEEP, outline=OUTLINE)
    d.line([(118, 91), (118, 108)], fill=OUTLINE)
    for step in range(2):
        sy = 108 + step * 3
        d.rectangle([104 - step * 3, sy, 132 + step * 3, sy + 3], fill=STONE_LIGHT if step == 0 else STONE_MID, outline=OUTLINE)

    save_2x(img, out_dir, 'bld_d3d5.png')


def build_d35_wing(out_dir: str):
    """Dãy nối D3-5 — Long perpendicular North-South 5-story cream wing joining East ends of D3 and D5 (hm_D3-5.jpg)."""
    pw, ph = 68, 288
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    butter = (238, 220, 168, 255)
    cream = (246, 240, 224, 255)
    slab = (176, 172, 162, 255)
    rail_red = (188, 50, 48, 255)

    # West open-corridor gallery wall (x=4..22, running nearly full N-S height)
    d.rectangle([4, 6, 24, ph - 10], fill=(82, 70, 58, 255), outline=OUTLINE)
    for cy in range(16, ph - 26, 24):
        d.rectangle([4, cy, 24, cy + 16], fill=butter, outline=OUTLINE)
        # Signature red corridor railing seen in hm_D3-5.jpg!
        d.rectangle([6, cy + 2, 18, cy + 14], fill=(64, 54, 46, 255), outline=OUTLINE)
        d.line([(7, cy + 8), (7, cy + 14)], fill=rail_red)
        d.line([(12, cy + 2), (12, cy + 14)], fill=rail_red)

    # Long N-S concrete rooftop terrace with stair penthouses & Sơn Hà water tanks
    draw_flat_hanoi_roof(img, d, 22, 6, 62, ph - 32, parapet_col=cream, slab_col=slab, water_tanks=0, hvac=0, stair_box=False, seed=420)
    for wy in (44, 138, 212):
        # Rooftop stair box & water tanks spaced along the long spine
        d.rectangle([30, wy, 54, wy + 18], fill=butter, outline=OUTLINE)
        d.rectangle([32, wy + 2, 52, wy + 7], fill=cream)
        d.rectangle([32, wy + 22, 50, wy + 30], fill=(198, 208, 216, 255), outline=OUTLINE)
        d.line([(33, wy + 24), (49, wy + 24)], fill=WHITE_CREAM)

    # South front elevation face (where D3-5 meets D5) with cream walls, red handrails & ground arch passage
    d.rectangle([22, ph - 48, 62, ph - 10], fill=butter, outline=OUTLINE)
    for fy in (ph - 44, ph - 34, ph - 24):
        d.rectangle([26, fy, 58, fy + 6], fill=GLASS_DEEP, outline=OUTLINE)
        d.line([(26, fy + 5), (58, fy + 5)], fill=rail_red)
    # Open covered ground entrance passage facing West/South courtyard
    d.rectangle([28, ph - 18, 56, ph - 10], fill=STONE_MID, outline=OUTLINE)
    d.rectangle([34, ph - 16, 50, ph - 10], fill=GLASS_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_d35_wing.png')


def build_d3d5_bridge(out_dir: str):
    """Cầu nối D3-5 (compact connector alias if needed)."""
    pw, ph = 84, 72
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    ochre = (238, 220, 168, 255)
    draw_flat_hanoi_roof(img, d, 6, 4, 77, 14, parapet_col=ochre, water_tanks=0, hvac=0, seed=410)
    d.rectangle([6, 14, 77, 52], fill=ochre, outline=OUTLINE)
    texture_rect(img, 7, 15, 76, 51, ochre, seed=411, variance=5, streak=False)
    for fl in range(2):
        fy = 18 + fl * 15
        draw_window(d, 12, fy, 60, 10, style='modern')
        for mx in range(20, 70, 10):
            d.line([(mx, fy + 1), (mx, fy + 9)], fill=WHITE_CREAM)
    d.rectangle([10, 52, 22, 68], fill=STONE_MID, outline=OUTLINE)
    d.rectangle([62, 52, 74, 68], fill=STONE_MID, outline=OUTLINE)
    d.rectangle([22, 52, 62, 57], fill=(70, 56, 46, 160))
    save_2x(img, out_dir, 'bld_d3d5_bridge.png')


def build_b1_soict(out_dir: str):
    """Nhà B1 — Real crisp white 9-story SoICT complex with rounded central glass rotunda (photo_b1_soict.jpg)."""
    pw, ph = 176, 166
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (244, 246, 248, 255)
    wing_w = (224, 228, 234, 255)
    soict_blue = (42, 86, 148, 255)

    # Stepped white upper terrace roofs + mechanical penthouse
    draw_flat_hanoi_roof(img, d, 14, 10, 161, 22, parapet_col=pure_w, slab_col=(188, 192, 196, 255), water_tanks=0, hvac=2, stair_box=True, seed=501)
    # Tiny blue 'B1' emblem at top-right parapet like real photo!
    d.rectangle([144, 14, 155, 20], fill=soict_blue, outline=OUTLINE)

    # Main 9-story crisp white wing blocks
    d.rectangle([8, 22, 167, 154], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 9, 23, 166, 153, pure_w, seed=502, variance=4, streak=False)
    # Recessed side wings shade
    d.rectangle([8, 22, 34, 154], fill=wing_w, outline=OUTLINE)
    d.rectangle([141, 22, 167, 154], fill=wing_w, outline=OUTLINE)

    # Continuous horizontal window ribbons across upper 7 floors
    for fl in range(7):
        fy = 27 + fl * 14
        for wx0, wx1 in [(12, 31), (39, 73), (103, 136), (144, 163)]:
            draw_window(d, wx0, fy, wx1 - wx0, 8, style='modern', lit=((fl + wx0) % 11 == 0))

    # Signature central rounded cylindrical glass rotunda tower (x=72..104)
    d.rectangle([72, 16, 104, 154], fill=(234, 238, 242, 255), outline=OUTLINE)
    d.line([(74, 17), (74, 153)], fill=(255, 255, 255, 255))
    d.line([(101, 17), (101, 153)], fill=wing_w)
    for fl in range(7):
        fy = 27 + fl * 14
        draw_window(d, 76, fy, 24, 8, style='modern')
        d.line([(83, fy + 1), (83, fy + 7)], fill=WHITE_CREAM)
        d.line([(92, fy + 1), (92, fy + 7)], fill=WHITE_CREAM)

    # Prominent rounded lower glass atrium & entrance portico
    d.rectangle([64, 120, 112, 154], fill=GLASS_DEEP, outline=OUTLINE)
    draw_window(d, 68, 122, 40, 14, style='modern', lit=True)
    d.rectangle([60, 136, 116, 140], fill=STONE_LIGHT, outline=OUTLINE)
    d.rectangle([74, 140, 102, 154], fill=GLASS_LIGHT, outline=OUTLINE)
    d.line([(88, 140), (88, 154)], fill=OUTLINE)

    for step in range(3):
        sy = 154 + step * 3
        d.rectangle([66 - step * 3, sy, 110 + step * 3, sy + 3], fill=STONE_LIGHT if step % 2 == 0 else STONE_MID, outline=OUTLINE)
    draw_potted_shrub(d, 48, 146)
    draw_potted_shrub(d, 118, 146)
    save_2x(img, out_dir, 'bld_b1_soict.png')


def build_b9_dorm(out_dir: str):
    """KTX B9 / Dormitory — Authentic 4-story Hanoi student dorm with balconies, shutters & laundry."""
    pw, ph = 188, 116
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    ochre = (224, 184, 112, 255)
    draw_flat_hanoi_roof(img, d, 8, 4, 179, 20, parapet_col=ochre, water_tanks=2, hvac=0, stair_box=True, seed=601)

    d.rectangle([8, 20, 179, 108], fill=ochre, outline=OUTLINE)
    texture_rect(img, 9, 21, 178, 107, ochre, seed=602, variance=8)

    # 3 upper floors of dorm balconies with green shutters, iron railings & student life details
    for fl in range(3):
        fy = 25 + fl * 22
        # Left & right corner shuttered windows
        draw_window(d, 16, fy + 2, 10, 12, style='shutter_green', lit=(fl == 1))
        draw_window(d, 161, fy + 2, 10, 12, style='shutter_green', lit=(fl == 2))

        # Open dorm balcony wings
        for bx0, bx1 in [(34, 84), (103, 153)]:
            d.rectangle([bx0, fy, bx1, fy + 16], fill=(96, 76, 56, 255), outline=OUTLINE)
            # Room doors & green shutters inside balcony
            draw_window(d, bx0 + 6, fy + 2, 10, 11, style='shutter_green', lit=(fl == 1 and bx0 == 34))
            draw_window(d, bx0 + 28, fy + 2, 10, 11, style='shutter_green')
            # Iron balcony railing
            d.rectangle([bx0, fy + 11, bx1, fy + 16], fill=STONE_MID, outline=OUTLINE)
            for rx in range(bx0 + 3, bx1, 4):
                d.line([(rx, fy + 11), (rx, fy + 15)], fill=OUTLINE)
            # Student clothes hanging on balcony line!
            if (fl + bx0) % 2 == 0:
                d.rectangle([bx0 + 18, fy + 6, bx0 + 22, fy + 11], fill=(220, 62, 62, 255))
                d.rectangle([bx0 + 23, fy + 7, bx0 + 26, fy + 11], fill=(240, 244, 248, 255))
            # AC unit
            if fl == 1:
                draw_ac_unit(d, bx1 - 9, fy + 4)

    # Central stairwell openings
    for fl in range(3):
        fy = 26 + fl * 22
        d.rectangle([88, fy, 99, fy + 15], fill=(64, 52, 46, 255), outline=OUTLINE)
        d.line([(89, fy + 11), (98, fy + 11)], fill=STONE_LIGHT)

    # Ground floor dorm windows & covered porch entry
    for wx in (16, 40, 62, 118, 140, 161):
        draw_window(d, wx, 91, 10, 12, style='shutter_green')
    # Porch roof + entrance doors
    d.polygon([(80, 93), (94, 83), (108, 93)], fill=(172, 66, 52, 255), outline=OUTLINE)
    d.rectangle([83, 93, 105, 108], fill=WOOD_DARK, outline=OUTLINE)
    d.rectangle([86, 95, 102, 108], fill=GLASS_DEEP)
    d.line([(94, 95), (94, 108)], fill=OUTLINE)
    for step in range(2):
        sy = 108 + step * 3
        d.rectangle([82 - step * 2, sy, 106 + step * 2, sy + 3], fill=STONE_LIGHT if step == 0 else STONE_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_b9.png')


def build_c2_hall(out_dir: str):
    """Hội trường C2 — Real crisp white 2-story modernist building with slotted L/T parapet frieze & red flags (hm_C2.jpg)."""
    pw, ph = 184, 104
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (242, 244, 242, 255)
    rail_red = (198, 36, 44, 255)

    draw_flat_hanoi_roof(img, d, 8, 4, 175, 16, parapet_col=pure_w, slab_col=(186, 190, 194, 255), water_tanks=0, hvac=1, seed=701)
    d.rectangle([8, 16, 175, 95], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 9, 17, 174, 94, pure_w, seed=702, variance=4, streak=False)

    # Signature geometric slotted concrete frieze across upper parapet (seen in hm_C2.jpg!)
    d.rectangle([14, 19, 169, 32], fill=(224, 228, 228, 255), outline=OUTLINE)
    for fx in range(18, 164, 14):
        d.line([(fx, 22), (fx + 8, 22)], fill=(54, 58, 64, 255))
        d.line([(fx + 4, 22), (fx + 4, 29)], fill=(54, 58, 64, 255))
        d.line([(fx + 8, 26), (fx + 11, 26)], fill=(54, 58, 64, 255))

    # Tall glass gallery bays with Youth Union crimson pennant string on 2F railing
    d.rectangle([14, 35, 169, 95], fill=(64, 68, 74, 255), outline=OUTLINE)
    for wx in range(18, 166, 16):
        draw_window(d, wx, 37, 12, 24, style='modern')
        draw_window(d, wx, 68, 12, 24, style='modern')
    d.rectangle([14, 61, 169, 67], fill=pure_w, outline=OUTLINE)
    for fx in range(20, 162, 9):
        d.rectangle([fx, 56, fx + 4, 60], fill=rail_red, outline=OUTLINE)
        d.point((fx + 2, 58), fill=(250, 214, 72, 255))

    # Structural white piers
    for px in (10, 48, 88, 128, 169):
        d.rectangle([px, 34, px + 4, 95], fill=pure_w, outline=OUTLINE)

    for step in range(3):
        sy = 95 + step * 3
        d.rectangle([64 - step * 3, sy, 120 + step * 3, sy + 3], fill=STONE_LIGHT if step % 2 == 0 else STONE_MID, outline=OUTLINE)
    draw_potted_shrub(d, 48, 86)
    draw_potted_shrub(d, 127, 86)
    save_2x(img, out_dir, 'bld_c2_hall.png')


def build_c_white_red(out_dir: str):
    """Khu C (C3, C4, C5, C9) — Crisp white 3-story HUST open-corridor wing with red balcony railings (hm_C3/C4/C5.jpg)."""
    pw, ph = 164, 108
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (244, 246, 246, 255)
    rail_red = (198, 42, 46, 255)
    draw_flat_hanoi_roof(img, d, 6, 4, 157, 16, parapet_col=pure_w, water_tanks=1, hvac=1, seed=810)
    d.rectangle([6, 16, 157, 98], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 7, 17, 156, 97, pure_w, seed=811, variance=4, streak=False)

    for fl in range(3):
        fy = 21 + fl * 25
        d.rectangle([12, fy, 151, fy + 19], fill=(56, 62, 68, 255), outline=OUTLINE)
        for cx in range(16, 146, 18):
            d.rectangle([cx, fy + 3, cx + 11, fy + 14], fill=GLASS_MID, outline=(42, 46, 52, 255))
            d.line([(cx + 5, fy + 3), (cx + 5, fy + 14)], fill=WHITE_CREAM)
        d.rectangle([12, fy + 17, 151, fy + 22], fill=pure_w, outline=OUTLINE)
        if fl < 2:
            d.line([(13, fy + 12), (150, fy + 12)], fill=rail_red)
            d.line([(13, fy + 15), (150, fy + 15)], fill=rail_red)
            for rx in range(22, 148, 20):
                d.line([(rx, fy), (rx, fy + 17)], fill=rail_red)
    # Entrance portico overhang on bottom floor
    d.rectangle([58, 70, 106, 75], fill=pure_w, outline=OUTLINE)
    d.rectangle([72, 75, 92, 98], fill=GLASS_DEEP, outline=OUTLINE)
    d.line([(82, 75), (82, 98)], fill=OUTLINE)
    for step in range(2):
        sy = 98 + step * 3
        d.rectangle([66 - step * 3, sy, 98 + step * 3, sy + 3], fill=STONE_LIGHT if step == 0 else STONE_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_c_white_red.png')


def build_c10_louver(out_dir: str):
    """Nhà C10 / C6 / VDZ — White 4-story building with iconic horizontal concrete lam gió sunshades (hm_C10.jpg)."""
    pw, ph = 164, 112
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (242, 244, 244, 255)
    draw_flat_hanoi_roof(img, d, 6, 4, 157, 16, parapet_col=pure_w, water_tanks=1, hvac=2, seed=820)
    d.rectangle([6, 16, 157, 102], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 7, 17, 156, 101, pure_w, seed=821, variance=4, streak=False)

    for fl in range(4):
        fy = 21 + fl * 20
        for wx in range(14, 148, 22):
            if fl == 3 and 56 <= wx <= 104:
                continue
            d.rectangle([wx, fy, wx + 16, fy + 14], fill=(64, 72, 80, 255), outline=OUTLINE)
            # Signature horizontal slatted sunshades across upper half of each bay
            for sy in range(fy + 2, fy + 9, 3):
                d.line([(wx + 1, sy), (wx + 15, sy)], fill=pure_w)
            d.rectangle([wx, fy + 12, wx + 16, fy + 15], fill=CREAM_SHADE)
    # Flat concrete entrance porch on left-center like hm_C10.jpg
    d.rectangle([50, 76, 114, 82], fill=pure_w, outline=OUTLINE)
    d.rectangle([56, 82, 108, 102], fill=(56, 62, 68, 255), outline=OUTLINE)
    d.rectangle([72, 84, 92, 102], fill=GLASS_MID, outline=OUTLINE)
    for step in range(2):
        sy = 102 + step * 3
        d.rectangle([62 - step * 3, sy, 102 + step * 3, sy + 3], fill=STONE_LIGHT if step == 0 else STONE_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_c10_louver.png')


def build_d6_d9(out_dir: str):
    """Giảng đường D6 / D7 / D9 — Real crisp white 5-story block with red railings & round entrance columns (hm_D6/hm_D9.jpg)."""
    pw, ph = 180, 120
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (246, 246, 244, 255)
    rail_red = (196, 36, 44, 255)
    draw_flat_hanoi_roof(img, d, 6, 4, 173, 18, parapet_col=pure_w, water_tanks=1, hvac=1, stair_box=True, seed=830)
    d.rectangle([6, 18, 173, 110], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 7, 19, 172, 109, pure_w, seed=831, variance=4, streak=False)

    for fl in range(5):
        fy = 21 + fl * 17
        d.rectangle([12, fy, 167, fy + 13], fill=(64, 68, 72, 255), outline=OUTLINE)
        for cx in range(16, 160, 20):
            d.rectangle([cx, fy + 2, cx + 12, fy + 10], fill=GLASS_MID, outline=(44, 48, 52, 255))
        d.rectangle([12, fy + 11, 167, fy + 15], fill=pure_w, outline=OUTLINE)
        if fl < 4:
            d.line([(13, fy + 8), (166, fy + 8)], fill=rail_red)
            d.line([(13, fy + 10), (166, fy + 10)], fill=rail_red)
            for colx in range(26, 164, 28):
                d.rectangle([colx, fy, colx + 3, fy + 14], fill=pure_w, outline=OUTLINE)

    # Cream-soffit cantilevered entrance portico with round columns (seen in hm_D9.jpg!)
    d.rectangle([62, 84, 118, 91], fill=(242, 232, 194, 255), outline=OUTLINE)
    d.rectangle([68, 91, 72, 110], fill=WHITE_CREAM, outline=OUTLINE)
    d.rectangle([108, 91, 112, 110], fill=WHITE_CREAM, outline=OUTLINE)
    d.rectangle([78, 91, 102, 110], fill=GLASS_MID, outline=OUTLINE)
    for step in range(3):
        sy = 110 + step * 3
        d.rectangle([64 - step * 3, sy, 116 + step * 3, sy + 3], fill=STONE_LIGHT if step % 2 == 0 else STONE_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_d6_d9.png')


def build_d8_modern(out_dir: str):
    """Nhà D8 / D2A — Renovated two-tone tan lower brick + white upper floors & blue glass entrance canopy (hm_D8/hm_D2A.jpg)."""
    pw, ph = 168, 122
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (244, 246, 246, 255)
    tan_base = (196, 174, 144, 255)
    draw_flat_hanoi_roof(img, d, 6, 4, 161, 18, parapet_col=pure_w, water_tanks=1, hvac=2, seed=840)

    # Upper 3 white stories
    d.rectangle([6, 18, 161, 70], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 7, 19, 160, 69, pure_w, seed=841, variance=4, streak=False)
    for fl in range(3):
        fy = 23 + fl * 15
        for wx in range(14, 152, 24):
            draw_window(d, wx, fy, 18, 10, style='modern')

    # Lower 2 floors clad in warm beige-tan brick tile (hm_D8.jpg!)
    d.rectangle([6, 70, 161, 112], fill=tan_base, outline=OUTLINE)
    texture_rect(img, 7, 71, 160, 111, tan_base, seed=842, variance=6, streak=False)
    for fl in range(2):
        fy = 74 + fl * 18
        for wx in range(14, 152, 24):
            if fl == 1 and 58 <= wx <= 104:
                continue
            draw_window(d, wx, fy, 18, 12, style='modern')

    # Blue steel-and-glass cantilevered canopy & black granite entrance steps
    d.rectangle([58, 86, 110, 91], fill=(116, 178, 206, 255), outline=OUTLINE)
    d.rectangle([66, 91, 102, 112], fill=GLASS_DEEP, outline=OUTLINE)
    d.rectangle([74, 95, 94, 112], fill=GLASS_LIGHT, outline=OUTLINE)
    for step in range(3):
        sy = 112 + step * 3
        d.rectangle([60 - step * 3, sy, 108 + step * 3, sy + 3], fill=(48, 52, 58, 255), outline=OUTLINE)
    save_2x(img, out_dir, 'bld_d8_modern.png')


def build_be_boi(out_dir: str):
    """Bể bơi Bách Khoa — Pastel mint-aqua clubhouse with brown hoa gió vents + open outdoor turquoise pool (hm_beboibk.jpg)."""
    pw, ph = 176, 116
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    mint = (182, 224, 218, 255)
    mint_dark = (138, 188, 182, 255)
    draw_flat_hanoi_roof(img, d, 6, 10, 169, 20, parapet_col=mint, slab_col=mint_dark, water_tanks=0, hvac=0, seed=1010)
    # Twin tall floodlight towers seen in hm_beboibk.jpg
    for lx in (28, 146):
        d.line([(lx, 1), (lx, 14)], fill=STONE_DARK)
        d.rectangle([lx - 4, 1, lx + 4, 5], fill=WHITE_CREAM, outline=OUTLINE)

    # 2-story clubhouse facade
    d.rectangle([6, 20, 169, 72], fill=mint, outline=OUTLINE)
    # Left & right mint corner pavilions
    d.rectangle([6, 16, 30, 72], fill=mint_dark, outline=OUTLINE)
    d.rectangle([145, 16, 169, 72], fill=mint_dark, outline=OUTLINE)
    # Upper gallery glass strip
    d.rectangle([34, 24, 141, 42], fill=GLASS_DEEP, outline=OUTLINE)
    for px in range(46, 140, 18):
        d.rectangle([px, 24, px + 3, 42], fill=mint, outline=OUTLINE)
    # Ground brown decorative hoa gió panels & sandstone columns + crimson doorway!
    for gx in (36, 60, 106, 128):
        d.rectangle([gx, 48, gx + 14, 68], fill=(142, 104, 74, 255), outline=OUTLINE)
    for px in (52, 76, 98, 122):
        d.rectangle([px, 46, px + 5, 72], fill=(224, 204, 184, 255), outline=OUTLINE)
    d.rectangle([80, 50, 96, 72], fill=HUST_RED, outline=OUTLINE)
    d.rectangle([83, 54, 93, 72], fill=GLASS_DEEP)

    # Open outdoor swimming pool basin directly in front (y=72..112)
    d.rectangle([10, 72, 165, 112], fill=(220, 232, 238, 255), outline=OUTLINE)
    d.rectangle([16, 76, 159, 106], fill=(18, 148, 236, 255), outline=(12, 104, 178, 255))
    # Bright white/aqua lane stripes + floating lane ropes
    for ly in (84, 92, 100):
        d.line([(18, ly), (157, ly)], fill=(128, 218, 252, 255))
        for rx in range(22, 156, 12):
            d.point((rx, ly), fill=(250, 214, 72, 255))
    # Red-and-yellow side pool deck accent walls
    d.rectangle([10, 76, 15, 106], fill=HUST_RED)
    d.rectangle([160, 76, 165, 106], fill=(240, 198, 62, 255))
    save_2x(img, out_dir, 'bld_be_boi.png')


def build_lab_hall(out_dir: str):
    """Classic 4-story HUST ochre academic / lab wing (C3–C10, D4–D8, E, K)."""
    pw, ph = 164, 112
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    ochre = (228, 200, 146, 255)
    d.rectangle([8, 26, 155, 102], fill=ochre, outline=OUTLINE)
    texture_rect(img, 9, 27, 154, 101, ochre, seed=801, variance=6)
    draw_tiled_pitched_roof(
        img, d, 4, 4, 159, 28, inset=14,
        roof_main=(168, 74, 54, 255),
        roof_dark=(120, 48, 36, 255),
        roof_hi=(198, 98, 74, 255),
        seed=802,
    )
    # 3 upper rows of windows with concrete sunshades
    for fl in range(3):
        fy = 34 + fl * 18
        d.rectangle([10, fy - 2, 153, fy], fill=WHITE_CREAM)
        for wx in range(16, 144, 19):
            draw_window(d, wx, fy + 1, 11, 12, style='classic', lit=((wx + fl) % 9 == 0))
    # Ground floor + central entrance
    for wx in (16, 35, 111, 130):
        draw_window(d, wx, 87, 11, 11, style='classic')
    d.rectangle([64, 80, 100, 85], fill=STONE_LIGHT, outline=OUTLINE)
    d.rectangle([70, 85, 94, 102], fill=WOOD_MID, outline=OUTLINE)
    d.rectangle([73, 88, 81, 98], fill=GLASS_MID)
    d.rectangle([83, 88, 91, 98], fill=GLASS_MID)
    for step in range(3):
        sy = 102 + step * 3
        d.rectangle([66 - step * 2, sy, 98 + step * 2, sy + 3], fill=STONE_LIGHT if step % 2 == 0 else STONE_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_lab_hall.png')


def build_alumni(out_dir: str):
    """Nhà Cựu sinh viên (BK Alumni House) — Pure white 2F pavilion with gold 'BK ALUMNI HOUSE' roof sign & left lattice (photo_alumni.jpg)."""
    pw, ph = 148, 86
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pure_w = (244, 246, 246, 255)
    draw_flat_hanoi_roof(img, d, 8, 4, 139, 16, parapet_col=pure_w, water_tanks=0, hvac=0, seed=901)
    d.rectangle([8, 16, 139, 77], fill=pure_w, outline=OUTLINE)
    texture_rect(img, 9, 17, 138, 76, pure_w, seed=902, variance=4, streak=False)
    # Gold 'BK ALUMNI HOUSE' sign frieze across upper parapet
    for lx in range(42, 106, 4):
        d.rectangle([lx, 18, lx + 2, 21], fill=(212, 168, 56, 255))
    # Upper recessed dark-glass gallery
    d.rectangle([16, 24, 131, 41], fill=GLASS_DEEP, outline=OUTLINE)
    for px in (44, 74, 104):
        d.rectangle([px, 24, px + 3, 41], fill=pure_w, outline=OUTLINE)
    # Left asymmetric geometric lattice facade + ground full glass lobby + cantilevered blue glass canopy
    for gy in range(46, 74, 6):
        for gx in range(14, 34, 6):
            d.rectangle([gx, gy, gx + 4, gy + 4], fill=(48, 56, 62, 255))
    d.rectangle([52, 43, 96, 48], fill=(120, 184, 212, 255), outline=OUTLINE)
    draw_window(d, 40, 48, 68, 27, style='modern', lit=True)
    d.rectangle([64, 50, 84, 77], fill=WARM_GLOW_HI, outline=OUTLINE)
    d.line([(74, 50), (74, 77)], fill=OUTLINE)
    for step in range(2):
        sy = 77 + step * 3
        d.rectangle([58 - step * 3, sy, 90 + step * 3, sy + 3], fill=STONE_LIGHT if step == 0 else STONE_MID, outline=OUTLINE)
    draw_potted_shrub(d, 10, 68)
    draw_potted_shrub(d, 129, 68)
    save_2x(img, out_dir, 'bld_alumni.png')


def build_sport_hall(out_dir: str):
    """Nhà thi đấu & Bể bơi Bách Khoa — Wide arched teal-steel sports arena."""
    pw, ph = 186, 98
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Arched corrugated metal teal roof
    d.polygon([(6, 34), (24, 10), (162, 10), (180, 34)], fill=(66, 124, 118, 255), outline=OUTLINE)
    d.polygon([(24, 10), (50, 4), (136, 4), (162, 10)], fill=(92, 152, 144, 255), outline=OUTLINE)
    for rx in range(24, 165, 10):
        d.line([(rx, 10), (rx, 33)], fill=(48, 94, 90, 255))
    # Main arena concrete wall
    d.rectangle([10, 34, 175, 88], fill=(224, 222, 214, 255), outline=OUTLINE)
    texture_rect(img, 11, 35, 174, 87, (224, 222, 214, 255), seed=1001, variance=5)
    # Clerestory glass band
    for wx in range(16, 166, 22):
        draw_window(d, wx, 40, 16, 12, style='modern')
    # Structural piers & wide entrance
    for px in (12, 46, 134, 168):
        d.rectangle([px, 34, px + 5, 88], fill=STONE_MID, outline=OUTLINE)
    d.rectangle([62, 60, 124, 65], fill=HUST_RED, outline=OUTLINE)
    d.rectangle([68, 65, 118, 88], fill=GLASS_MID, outline=OUTLINE)
    for dx in (80, 93, 106):
        d.line([(dx, 65), (dx, 88)], fill=OUTLINE)
    for step in range(3):
        sy = 88 + step * 3
        d.rectangle([64 - step * 3, sy, 122 + step * 3, sy + 3], fill=STONE_LIGHT if step % 2 == 0 else STONE_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_sport_hall.png')


def build_hospital(out_dir: str):
    """Bệnh viện Bạch Mai — Clean 5-story pale-blue & white clinical tower with red cross."""
    pw, ph = 176, 134
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    med_white = (232, 238, 244, 255)
    med_blue = (122, 162, 194, 255)
    draw_flat_hanoi_roof(img, d, 8, 4, 167, 20, parapet_col=med_blue, water_tanks=1, hvac=2, seed=1101)
    d.rectangle([8, 20, 167, 124], fill=med_white, outline=OUTLINE)
    texture_rect(img, 9, 21, 166, 123, med_white, seed=1102, variance=4, streak=False)

    # Red Cross emblem on central top parapet
    d.rectangle([76, 12, 99, 29], fill=WHITE_CREAM, outline=OUTLINE)
    d.rectangle([85, 15, 90, 26], fill=(214, 42, 42, 255))
    d.rectangle([82, 18, 93, 23], fill=(214, 42, 42, 255))

    for fl in range(4):
        fy = 32 + fl * 18
        d.line([(9, fy + 14), (166, fy + 14)], fill=med_blue)
        for wx in range(16, 156, 20):
            draw_window(d, wx, fy, 13, 11, style='modern', lit=((wx + fl) % 8 == 0))

    # Covered ambulance/patient drop-off portico
    d.rectangle([54, 100, 121, 106], fill=med_blue, outline=OUTLINE)
    d.rectangle([58, 106, 63, 124], fill=WHITE_CREAM, outline=OUTLINE)
    d.rectangle([112, 106, 117, 124], fill=WHITE_CREAM, outline=OUTLINE)
    d.rectangle([70, 106, 105, 124], fill=GLASS_LIGHT, outline=OUTLINE)
    d.line([(87, 106), (87, 124)], fill=OUTLINE)
    for step in range(2):
        sy = 124 + step * 3
        d.rectangle([62 - step * 3, sy, 113 + step * 3, sy + 3], fill=STONE_LIGHT if step == 0 else STONE_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_hospital.png')


# =============================================================================
# HANOI STREET SHOPHOUSE & CANTEEN FAMILY (Dense, Authentic Hanoi Streetscape)
# =============================================================================

def build_shophouse_variant(
    out_dir: str,
    filename: str,
    pw: int,
    ph: int,
    floors: int,
    wall_col,
    roof_style: str,
    roof_cols,
    awning_cols,
    sign_col,
    ground_lit: bool = True,
    window_style: str = 'classic',
    seed: int = 1,
):
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    roof_h = 22 if roof_style == 'pitched' else 14
    body_top = roof_h
    body_bot = ph - 10

    if roof_style == 'pitched':
        draw_tiled_pitched_roof(
            img, d, 3, 3, pw - 4, roof_h + 2, inset=10,
            roof_main=roof_cols[0], roof_dark=roof_cols[1], roof_hi=roof_cols[2], seed=seed,
        )
    else:
        draw_flat_hanoi_roof(img, d, 5, 3, pw - 6, roof_h + 1, parapet_col=wall_col, water_tanks=1, hvac=0, seed=seed)

    # Main wall body
    d.rectangle([5, body_top, pw - 6, body_bot], fill=wall_col, outline=OUTLINE)
    texture_rect(img, 6, body_top + 1, pw - 7, body_bot - 1, wall_col, seed=seed + 5, variance=7)

    # Upper floors
    ground_h = 30
    upper_area = max(16, (body_bot - ground_h) - (body_top + 4))
    upper_floors = max(1, floors - 1)
    fl_h = upper_area // upper_floors

    for fl in range(upper_floors):
        fy = body_top + 5 + fl * fl_h
        # Subtle balcony or cornice
        d.line([(6, fy + fl_h - 2), (pw - 7, fy + fl_h - 2)], fill=shift_col(wall_col, -28, -26, -22))
        num_wins = max(2, (pw - 24) // 20)
        spacing = (pw - 20) // num_wins
        for wi in range(num_wins):
            wx = 12 + wi * spacing + (spacing - 10) // 2
            draw_window(d, wx, fy + 2, 10, min(13, fl_h - 6), style=window_style, lit=((fl + wi + seed) % 4 == 0))
        # Iron balcony railing on 2nd floor
        if fl == upper_floors - 1 and pw >= 68:
            ry = fy + fl_h - 7
            d.rectangle([10, ry, pw - 11, ry + 5], fill=(64, 52, 48, 120), outline=OUTLINE)
            for rx in range(13, pw - 12, 4):
                d.line([(rx, ry), (rx, ry + 5)], fill=OUTLINE)
            # Flower box on balcony
            d.rectangle([14, ry - 1, 28, ry + 2], fill=LEAF_MID, outline=OUTLINE)
            d.point((17, ry), fill=(240, 82, 118, 255))
            d.point((23, ry), fill=(250, 210, 72, 255))
        if fl == 0 and pw >= 68:
            draw_ac_unit(d, pw - 17, fy + 5)

    # Shop signage fascia above ground floor
    sign_y = body_bot - ground_h - 2
    d.rectangle([7, sign_y, pw - 8, sign_y + 7], fill=sign_col, outline=OUTLINE)
    d.line([(12, sign_y + 3), (pw - 13, sign_y + 3)], fill=WHITE_CREAM)
    d.line([(16, sign_y + 5), (pw - 22, sign_y + 5)], fill=shift_col(sign_col, 60, 60, 50))

    # Striped Hanoi awning
    draw_awning(d, 4, sign_y + 7, pw - 5, 7, awning_cols[0], awning_cols[1], stripe_w=5)

    # Ground floor storefront windows & recessed doorway
    gf_top = sign_y + 14
    d.rectangle([9, gf_top, pw - 10, body_bot], fill=WOOD_DARK, outline=OUTLINE)
    door_w = 16
    door_x = (pw - door_w) // 2
    # Left & right glowing shop windows
    if door_x - 12 >= 8:
        draw_window(d, 11, gf_top + 2, door_x - 14, body_bot - gf_top - 4, style='modern', lit=ground_lit)
        draw_window(d, door_x + door_w + 3, gf_top + 2, pw - 11 - (door_x + door_w + 3), body_bot - gf_top - 4, style='modern', lit=ground_lit)
    # Recessed wooden/glass door
    d.rectangle([door_x, gf_top + 1, door_x + door_w, body_bot], fill=WOOD_MID, outline=OUTLINE)
    d.rectangle([door_x + 3, gf_top + 3, door_x + door_w - 3, body_bot - 6], fill=WARM_GLOW_HI if ground_lit else GLASS_MID, outline=WOOD_DARK)
    d.line([(door_x + door_w // 2, gf_top + 1), (door_x + door_w // 2, body_bot)], fill=OUTLINE)

    # Front concrete steps & potted plants
    d.rectangle([door_x - 3, body_bot, door_x + door_w + 3, body_bot + 3], fill=STONE_LIGHT, outline=OUTLINE)
    d.rectangle([door_x - 5, body_bot + 3, door_x + door_w + 5, body_bot + 6], fill=STONE_MID, outline=OUTLINE)
    draw_potted_shrub(d, 6, body_bot - 7)
    draw_potted_shrub(d, pw - 15, body_bot - 7)

    save_2x(img, out_dir, filename)


def build_canteen(out_dir: str):
    """Căng-tin / Nhà ăn Sinh viên — Wide airy 2-story campus dining hall."""
    pw, ph = 152, 92
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    wall_col = (238, 214, 174, 255)
    d.rectangle([8, 24, 143, 82], fill=wall_col, outline=OUTLINE)
    texture_rect(img, 9, 25, 142, 81, wall_col, seed=1301, variance=6)
    draw_tiled_pitched_roof(
        img, d, 4, 4, 147, 26, inset=12,
        roof_main=(182, 72, 54, 255),
        roof_dark=(128, 46, 36, 255),
        roof_hi=(212, 98, 76, 255),
        seed=1302,
    )
    for wx in range(16, 130, 22):
        draw_window(d, wx, 32, 14, 13, style='classic', lit=True)
    draw_awning(d, 8, 50, 143, 7, (186, 52, 48, 255), WHITE_CREAM, stripe_w=6)
    for wx in (16, 40, 100, 122):
        draw_window(d, wx, 59, 16, 17, style='modern', lit=True)
    d.rectangle([64, 59, 88, 82], fill=WOOD_MID, outline=OUTLINE)
    d.rectangle([67, 62, 85, 76], fill=WARM_GLOW_HI, outline=WOOD_DARK)
    d.line([(76, 59), (76, 82)], fill=OUTLINE)
    for step in range(2):
        sy = 82 + step * 3
        d.rectangle([60 - step * 3, sy, 92 + step * 3, sy + 3], fill=STONE_LIGHT if step == 0 else STONE_MID, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_shop_canteen.png')


# =============================================================================
# ICONIC HUST MONUMENTS & GATES (100% Clean Alpha, Zero Magenta Fringe!)
# =============================================================================

def build_parabol_gate(out_dir: str):
    """Cổng Parabol ĐH Bách khoa Hà Nội — Iconic white & crimson parabolic arch + brick guardhouse."""
    pw, ph = 180, 114
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    brick = (176, 82, 58, 255)
    brick_dark = (128, 56, 38, 255)

    # Low brick & wrought-iron campus fence wings (left & right)
    for fx0, fx1 in [(4, 46), (134, 175)]:
        d.rectangle([fx0, 88, fx1, 106], fill=brick, outline=OUTLINE)
        d.line([(fx0 + 1, 89), (fx1 - 1, 89)], fill=STONE_LIGHT)
        # Iron vertical bars (clean dark iron, transparent gaps!)
        d.line([(fx0 + 2, 70), (fx1 - 2, 70)], fill=OUTLINE)
        d.line([(fx0 + 2, 84), (fx1 - 2, 84)], fill=OUTLINE)
        for bx in range(fx0 + 4, fx1 - 2, 5):
            d.line([(bx, 66), (bx, 88)], fill=(48, 44, 46, 255))
            d.point((bx, 65), fill=(180, 166, 120, 255))

    # Iconic Parabolic Arch (smooth mathematical parabola!)
    cx = 90
    for x in range(44, 137):
        dx = (x - cx) / 42.0
        # Outer arch y
        y_outer = int(8 + 68 * (dx * dx))
        # Inner arch y
        if abs(dx) < 0.78:
            y_inner = int(26 + 76 * (dx * dx))
        else:
            y_inner = 104
        if y_inner > y_outer:
            # Outer dark outline
            d.point((x, y_outer - 1), fill=OUTLINE)
            # Cream concrete outer rim
            d.line([(x, y_outer), (x, min(y_inner, y_outer + 4))], fill=WHITE_CREAM)
            # Signature HUST crimson inner band
            if y_outer + 5 < y_inner:
                d.line([(x, y_outer + 5), (x, min(y_inner, y_outer + 10))], fill=HUST_RED)
            if y_outer + 11 < y_inner:
                d.line([(x, y_outer + 11), (x, y_inner - 1)], fill=CREAM_SHADE)
            d.point((x, y_inner), fill=OUTLINE)

    # Arch base stone & brick pillars
    for px in (40, 126):
        d.rectangle([px, 66, px + 14, 108], fill=brick, outline=OUTLINE)
        texture_rect(img, px + 1, 67, px + 13, 107, brick, seed=px, variance=7, streak=False)
        d.rectangle([px - 2, 62, px + 16, 68], fill=WHITE_CREAM, outline=OUTLINE)
        d.rectangle([px - 1, 102, px + 15, 108], fill=STONE_MID, outline=OUTLINE)

    # Brick guardhouse tucked on the right side
    d.rectangle([120, 82, 146, 108], fill=brick, outline=OUTLINE)
    d.polygon([(117, 83), (133, 71), (149, 83)], fill=(154, 52, 42, 255), outline=OUTLINE)
    draw_window(d, 127, 88, 12, 10, style='modern', lit=True)

    # Flower planters at gate base
    draw_potted_shrub(d, 26, 95)
    draw_potted_shrub(d, 150, 95)
    save_2x(img, out_dir, 'bld_parabol_gate.png')


def build_tdn_stone(out_dir: str):
    """Bia đá Cổng Trần Đại Nghĩa — Cream travertine stone monument + green hedge + parking barrier."""
    pw, ph = 92, 54
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Shadow
    d.ellipse([6, 44, 84, 52], fill=SHADOW_SOFT)

    # Cream travertine stone block wall
    stone_cream = (236, 224, 194, 255)
    d.rectangle([8, 6, 74, 42], fill=stone_cream, outline=OUTLINE)
    texture_rect(img, 9, 7, 73, 41, stone_cream, seed=1501, variance=6, streak=False)
    # Stone brick masonry lines
    for ry in range(12, 40, 6):
        d.line([(9, ry), (73, ry)], fill=(208, 194, 162, 255))
        off = 5 if (ry // 6) % 2 == 0 else 0
        for rx in range(14 + off, 72, 10):
            d.line([(rx, ry - 6), (rx, ry)], fill=(210, 196, 166, 255))
    # Top stone bevel highlight
    d.line([(9, 7), (73, 7)], fill=(252, 246, 230, 255))

    # Bronze carved inscription lines ("ĐẠI HỌC BÁCH KHOA HÀ NỘI" / "HUST")
    for bx in range(14, 68, 3):
        if bx % 9 != 0:
            d.rectangle([bx, 17, bx + 1, 20], fill=(74, 58, 44, 255))
    for bx in range(16, 66, 2):
        if bx % 8 != 0:
            d.point((bx, 24), fill=(96, 78, 60, 255))

    # Trimmed green hedge in stone planter at base
    d.rectangle([6, 36, 76, 46], fill=LEAF_DARK, outline=OUTLINE)
    d.rectangle([8, 37, 74, 43], fill=LEAF_MID)
    for gx in range(10, 72, 6):
        d.rectangle([gx, 37, gx + 3, 40], fill=LEAF_HI)
    d.rectangle([6, 44, 76, 48], fill=STONE_MID, outline=OUTLINE)

    # Parking barrier post on right side (matching real photo!)
    d.rectangle([76, 20, 84, 46], fill=STONE_LIGHT, outline=OUTLINE)
    d.rectangle([77, 17, 83, 21], fill=(224, 96, 38, 255), outline=OUTLINE)
    d.rectangle([78, 26, 82, 38], fill=(66, 72, 82, 255))

    save_2x(img, out_dir, 'prop_tdn_stone.png')


def build_tang_da(out_dir: str):
    """Tảng Đá Nhà Nấm (Sân C1–C2) — Natural granite monolith boulder on manicured flower mound."""
    pw, ph = 80, 52
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Manicured green turf mound + flowers
    d.ellipse([4, 30, 76, 49], fill=LEAF_DARK, outline=OUTLINE)
    d.ellipse([7, 32, 73, 46], fill=LEAF_MID)
    for fx, fy, fc in [(14, 38, HUST_RED_HI), (26, 42, (250, 214, 76, 255)), (54, 41, HUST_RED_HI), (64, 37, (250, 214, 76, 255))]:
        d.rectangle([fx, fy, fx + 2, fy + 2], fill=fc)

    # Natural granite boulder silhouette
    pts = [(12, 38), (15, 16), (26, 8), (54, 7), (65, 16), (68, 38)]
    d.polygon(pts, fill=(146, 152, 156, 255), outline=OUTLINE)
    # Stone facets & texture
    d.polygon([(16, 18), (27, 10), (53, 9), (60, 17), (56, 22), (20, 22)], fill=(172, 178, 182, 255))
    d.polygon([(14, 36), (17, 26), (63, 26), (66, 36)], fill=(116, 122, 128, 255))
    # Engraved golden/dark HUST lettering hint
    for bx in range(22, 58, 3):
        if bx % 9 != 0:
            d.rectangle([bx, 20, bx + 1, 22], fill=(56, 48, 42, 255))
    for bx in range(25, 55, 2):
        d.point((bx, 25), fill=(70, 62, 56, 255))

    save_2x(img, out_dir, 'prop_tang_da.png')


def build_highlands(out_dir: str):
    """Highlands Coffee — Dark-espresso & deep-crimson corner storefront with twin red patio umbrellas."""
    pw, ph = 96, 96
    img = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    dark_wood = (78, 44, 34, 255)
    highlands_red = (166, 30, 38, 255)
    cream = (242, 232, 212, 255)

    draw_flat_hanoi_roof(img, d, 6, 4, pw - 7, 16, parapet_col=dark_wood, water_tanks=0, hvac=1, seed=1401)
    d.rectangle([6, 16, pw - 7, 82], fill=cream, outline=OUTLINE)
    texture_rect(img, 7, 17, pw - 8, 81, cream, seed=1402, variance=5, streak=False)
    # 2F warm timber balcony & glowing corner windows
    d.rectangle([10, 20, pw - 11, 40], fill=dark_wood, outline=OUTLINE)
    for wx in (14, 42, 68):
        draw_window(d, wx, 23, 16, 14, style='modern', lit=True)

    # Signature deep Highlands Coffee crimson signboard fascia
    d.rectangle([4, 42, pw - 5, 52], fill=highlands_red, outline=OUTLINE)
    d.line([(12, 47), (pw - 13, 47)], fill=WHITE_CREAM)
    draw_awning(d, 3, 52, pw - 4, 6, highlands_red, cream, stripe_w=5)

    # Warm wood wrap-around storefront & bright coffee-glow interior
    d.rectangle([8, 58, pw - 9, 82], fill=dark_wood, outline=OUTLINE)
    draw_window(d, 11, 60, 24, 18, style='modern', lit=True)
    draw_window(d, 61, 60, 24, 18, style='modern', lit=True)
    d.rectangle([38, 60, 58, 82], fill=WOOD_MID, outline=OUTLINE)
    d.rectangle([41, 63, 55, 77], fill=WARM_GLOW_HI, outline=WOOD_DARK)
    d.line([(48, 60), (48, 82)], fill=OUTLINE)

    # Twin signature red Highlands patio umbrellas out front!
    for ux in (16, 76):
        d.line([(ux + 5, 76), (ux + 5, 91)], fill=STONE_DARK)
        d.polygon([(ux - 3, 77), (ux + 5, 69), (ux + 13, 77)], fill=highlands_red, outline=OUTLINE)
        d.line([(ux + 5, 69), (ux + 5, 77)], fill=WHITE_CREAM)
        d.rectangle([ux + 2, 87, ux + 8, 91], fill=WOOD_LIGHT, outline=OUTLINE)
    d.rectangle([34, 82, 62, 86], fill=STONE_LIGHT, outline=OUTLINE)
    save_2x(img, out_dir, 'bld_highlands.png')


def main():
    out_dir = os.path.join('public', 'assets', 'buildings')
    os.makedirs(out_dir, exist_ok=True)
    print('Generating unified 3/4 orthographic pixel-art building family...')

    build_c1(out_dir)
    build_tqb(out_dir)
    build_c7(out_dir)
    build_d3d5(out_dir)
    build_d35_wing(out_dir)
    build_d3d5_bridge(out_dir)
    build_b1_soict(out_dir)
    build_b9_dorm(out_dir)
    build_c2_hall(out_dir)
    build_c_white_red(out_dir)
    build_c10_louver(out_dir)
    build_d6_d9(out_dir)
    build_d8_modern(out_dir)
    build_be_boi(out_dir)
    build_lab_hall(out_dir)
    build_alumni(out_dir)
    build_sport_hall(out_dir)
    build_hospital(out_dir)
    build_canteen(out_dir)
    build_highlands(out_dir)

    # Distinct HUST street shophouses & branded facades (100% orthographic 3/4!)
    build_shophouse_variant(
        out_dir, 'bld_mixue.png', pw=84, ph=92, floors=2,
        wall_col=(246, 244, 240, 255), roof_style='flat', roof_cols=None,
        awning_cols=((212, 42, 52, 255), WHITE_CREAM),
        sign_col=(212, 42, 52, 255), ground_lit=True, window_style='modern', seed=1405,
    )
    build_shophouse_variant(
        out_dir, 'bld_bakery.png', pw=86, ph=94, floors=2,
        wall_col=(240, 224, 188, 255), roof_style='pitched',
        roof_cols=((38, 92, 62, 255), (24, 62, 40, 255), (62, 128, 86, 255)),
        awning_cols=((34, 88, 58, 255), (242, 212, 134, 255)),
        sign_col=(28, 72, 46, 255), ground_lit=True, window_style='classic', seed=1406,
    )
    build_shophouse_variant(
        out_dir, 'bld_bookstore.png', pw=86, ph=102, floors=3,
        wall_col=(236, 240, 244, 255), roof_style='flat', roof_cols=None,
        awning_cols=((28, 94, 178, 255), (248, 206, 62, 255)),
        sign_col=(24, 78, 152, 255), ground_lit=True, window_style='modern', seed=1407,
    )
    build_shophouse_variant(
        out_dir, 'bld_winmart.png', pw=84, ph=94, floors=2,
        wall_col=(244, 236, 224, 255), roof_style='flat', roof_cols=None,
        awning_cols=((206, 36, 44, 255), (248, 198, 52, 255)),
        sign_col=(184, 28, 36, 255), ground_lit=True, window_style='modern', seed=1408,
    )
    build_shophouse_variant(
        out_dir, 'bld_shop_billiard.png', pw=96, ph=92, floors=2,
        wall_col=(224, 194, 146, 255), roof_style='pitched',
        roof_cols=((142, 48, 42, 255), (96, 30, 28, 255), (174, 68, 58, 255)),
        awning_cols=((30, 124, 74, 255), WHITE_CREAM),
        sign_col=(18, 92, 58, 255), ground_lit=True, window_style='classic', seed=1201,
    )
    build_shophouse_variant(
        out_dir, 'bld_shop_cafe.png', pw=88, ph=94, floors=2,
        wall_col=(236, 222, 198, 255), roof_style='pitched',
        roof_cols=((164, 56, 46, 255), (114, 36, 30, 255), (194, 80, 66, 255)),
        awning_cols=(HUST_RED, WHITE_CREAM),
        sign_col=HUST_RED_DARK, ground_lit=True, window_style='modern', seed=1202,
    )
    build_shophouse_variant(
        out_dir, 'bld_shop_food.png', pw=82, ph=90, floors=2,
        wall_col=(232, 202, 138, 255), roof_style='pitched',
        roof_cols=((176, 78, 54, 255), (126, 52, 36, 255), (206, 102, 74, 255)),
        awning_cols=((208, 94, 38, 255), (248, 232, 192, 255)),
        sign_col=(168, 44, 36, 255), ground_lit=True, window_style='shutter_green', seed=1203,
    )
    build_shophouse_variant(
        out_dir, 'bld_shop_photo.png', pw=82, ph=102, floors=3,
        wall_col=(226, 230, 228, 255), roof_style='flat',
        roof_cols=None,
        awning_cols=((42, 102, 168, 255), WHITE_CREAM),
        sign_col=(32, 78, 138, 255), ground_lit=True, window_style='modern', seed=1204,
    )
    build_shophouse_variant(
        out_dir, 'bld_shop_tech.png', pw=86, ph=104, floors=3,
        wall_col=(214, 220, 226, 255), roof_style='flat',
        roof_cols=None,
        awning_cols=((44, 72, 108, 255), (176, 212, 234, 255)),
        sign_col=(28, 52, 86, 255), ground_lit=True, window_style='modern', seed=1205,
    )
    build_shophouse_variant(
        out_dir, 'bld_shop_house_a.png', pw=74, ph=102, floors=3,
        wall_col=(228, 218, 194, 255), roof_style='flat',
        roof_cols=None,
        awning_cols=((62, 114, 82, 255), WHITE_CREAM),
        sign_col=(82, 108, 92, 255), ground_lit=False, window_style='shutter_green', seed=1206,
    )
    build_shophouse_variant(
        out_dir, 'bld_shop_house_b.png', pw=74, ph=98, floors=3,
        wall_col=(226, 196, 148, 255), roof_style='pitched',
        roof_cols=((162, 68, 52, 255), (112, 44, 34, 255), (192, 92, 72, 255)),
        awning_cols=((142, 86, 56, 255), (242, 228, 198, 255)),
        sign_col=(104, 64, 44, 255), ground_lit=True, window_style='classic', seed=1207,
    )
    # Keep legacy alias bld_shophouse.png pointing to a clean orthographic shophouse
    build_shophouse_variant(
        out_dir, 'bld_shophouse.png', pw=84, ph=94, floors=2,
        wall_col=(234, 206, 152, 255), roof_style='pitched',
        roof_cols=((168, 66, 50, 255), (118, 44, 34, 255), (198, 88, 68, 255)),
        awning_cols=(HUST_RED, WHITE_CREAM),
        sign_col=HUST_RED_DARK, ground_lit=True, window_style='classic', seed=1208,
    )

    build_parabol_gate(out_dir)
    build_tdn_stone(out_dir)
    build_tang_da(out_dir)
    print('All unified orthographic 3/4 building sprites generated!')


if __name__ == '__main__':
    main()
