"""
Hand-crafted, Real-World-Inspired HUST Hanoi Campus & Surrounding Urban District Builder.
Guided by real HUSTMap / OpenStreetMap geography & building inventory, engineered on a
cohesive, dense, realistic Hanoi urban grid — ZERO empty grey wastelands, 100% enterable
buildings, unified orthographic 3/4 alignment, real sidewalks, curbs, crosswalks & street life.
"""

import json
import math
import os
import random
import sys

sys.stdout.reconfigure(encoding='utf-8')

WORLD_W = 5400.0
WORLD_H = 4200.0
SCALE = 8.0

# Exact sprite display sizes (width, height) in world pixels for clean footprint alignment
SPRITE_DIMS = {
    'bld_c1': (400, 240),
    'bld_tqb': (360, 376),
    'bld_c7': (310, 366),
    'bld_d3d5': (460, 226),
    'bld_d35_wing': (136, 576),
    'bld_d3d5_bridge': (156, 134),
    'bld_b1_soict': (330, 312),
    'bld_b9': (340, 210),
    'bld_c2_hall': (330, 186),
    'bld_c_white_red': (300, 198),
    'bld_c10_louver': (290, 198),
    'bld_d6_d9': (320, 214),
    'bld_d8_modern': (290, 210),
    'bld_be_boi': (330, 218),
    'bld_lab_hall': (270, 184),
    'bld_alumni': (260, 152),
    'bld_sport_hall': (330, 174),
    'bld_hospital': (300, 228),
    'bld_shop_canteen': (264, 160),
    'bld_highlands': (184, 184),
    'bld_mixue': (164, 180),
    'bld_bakery': (168, 184),
    'bld_bookstore': (168, 198),
    'bld_winmart': (164, 184),
    'bld_shop_billiard': (192, 184),
    'bld_shop_cafe': (170, 182),
    'bld_shop_food': (160, 176),
    'bld_shop_photo': (160, 196),
    'bld_shop_tech': (168, 200),
    'bld_shop_house_a': (148, 196),
    'bld_shop_house_b': (148, 190),
    'bld_shophouse': (164, 182),
}


def rect_poly(x0: float, y0: float, x1: float, y1: float) -> list[list[float]]:
    return [[round(x0, 1), round(y0, 1)], [round(x1, 1), round(y0, 1)], [round(x1, 1), round(y1, 1)], [round(x0, 1), round(y1, 1)]]


def make_building(
    bid: int,
    name: str,
    category: str,
    archetype: str,
    sprite_key: str,
    levels: int,
    cx: float,
    base_y: float,
    enterable_id: str | None = None,
    entrance_id: str | None = None,
    width_override: float | None = None,
    entrance_side: str = 'south',
    foot_h_override: float | None = None,
):
    sw, sh = SPRITE_DIMS[sprite_key]
    w = width_override if width_override else sw
    # Physical ground footprint occupies the lower ~44% of the 3/4 building sprite
    # (or explicit foot_h_override for long N-S wings like Dãy nối D3-5)
    foot_h = foot_h_override if foot_h_override is not None else max(72.0, min(140.0, sh * 0.44))
    x0 = cx - w / 2.0
    x1 = cx + w / 2.0
    y0 = base_y - foot_h
    y1 = base_y

    ent_id = enterable_id or f'hust_{bid}'
    e_key = entrance_id or f'ent_{bid}'

    if entrance_side == 'north':
        entrance = [round(cx, 1), round(y0 - 24, 1)]
    elif entrance_side == 'west':
        entrance = [round(x0 - 26, 1), round((y0 + y1) / 2, 1)]
    elif entrance_side == 'east':
        entrance = [round(x1 + 26, 1), round((y0 + y1) / 2, 1)]
    else:
        entrance = [round(cx, 1), round(y1 + 26, 1)]

    return {
        'id': bid,
        'name': name,
        'category': category,
        'archetype': archetype,
        'spriteKey': sprite_key,
        'levels': levels,
        'polygon': rect_poly(x0, y0, x1, y1),
        'center': [round(cx, 1), round((y0 + y1) / 2.0, 1)],
        'bounds': [round(x0, 1), round(y0, 1), round(x1, 1), round(y1, 1)],
        'enterableId': ent_id,
        'entrance': entrance,
        'entranceId': e_key,
    }


def dist_point_to_seg(px: float, py: float, x1: float, y1: float, x2: float, y2: float) -> float:
    dx = x2 - x1
    dy = y2 - y1
    len2 = dx * dx + dy * dy
    if len2 == 0:
        return math.hypot(px - x1, py - y1)
    t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / len2))
    return math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))


def main() -> None:
    buildings = []
    bid = 1000

    def add_b(name, cat, arch, sk, lv, cx, base_y, ent_id=None, entrance_id=None, w=None, side='south', fh=None):
        nonlocal bid
        bid += 1
        b = make_building(bid, name, cat, arch, sk, lv, cx, base_y, ent_id, entrance_id, w, side, fh)
        buildings.append(b)
        return b

    # =========================================================================
    # 1. BỆNH VIỆN BẠCH MAI & PHÍA TÂY ĐƯỜNG GIẢI PHÓNG (x = 80..820)
    # =========================================================================
    add_b('Khoa Khám bệnh (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 6, 440, 820)
    add_b('Nhà P — Khoa Việt Nhật (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 6, 440, 1260)
    add_b('Trung tâm Cấp cứu A9 (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 5, 440, 1740)
    add_b('Viện Tim mạch Quốc gia (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 6, 440, 2320)
    add_b('Nhà K2 — Chẩn đoán Hình ảnh', 'hospital', 'medical', 'bld_hospital', 5, 440, 2760)
    # Front row shops along West sidewalk of Giải Phóng (below hospital yard)
    add_b('Nhà thuốc Bệnh viện Bạch Mai', 'service', 'shop_service', 'bld_shop_photo', 2, 230, 3260)
    add_b('Quán Phở & Cơm Bạch Mai', 'service', 'canteen_cafe', 'bld_shop_food', 2, 420, 3260)
    add_b('Cà phê Sân vườn Bạch Mai', 'service', 'canteen_cafe', 'bld_shop_cafe', 2, 620, 3260)

    # South-West Giải Phóng shophouse block (below Lê Thanh Nghị)
    sw_shops = [
        ('Hiệu Thuốc Phương Mai', 'service', 'shop_service', 'bld_shop_photo', 3, 210),
        ('Quán Bún Bò Giải Phóng', 'service', 'canteen_cafe', 'bld_shop_food', 2, 390),
        ('Tiệm Sửa Xe Giải Phóng', 'service', 'shop_service', 'bld_shop_house_b', 3, 560),
        ('Nhà sách Phương Mai', 'service', 'shop_service', 'bld_shop_photo', 3, 730),
    ]
    for name, cat, arch, sk, lv, sx in sw_shops:
        add_b(name, cat, arch, sk, lv, sx, 3920)

    # =========================================================================
    # 2. KHU QUẢNG TRƯỜNG C1–C2 & CÁC NHÀ KHU C (NORTH-CENTRAL CAMPUS)
    # =========================================================================
    # North gate reception near Cổng Đại Cồ Việt (x=2240)
    add_b('Nhà Khách Bách Khoa', 'service', 'shop_service', 'bld_alumni', 3, 1820, 580)

    # Iconic white modernist Tòa nhà C1 centerpiece facing South onto Quảng trường C1
    add_b('Tòa nhà C1', 'academic', 'c1', 'bld_c1', 4, 2240, 860, ent_id='c1', entrance_id='main_c1')

    # West of Quảng trường C1: C2, C3, C9 (real white wings + C2 modernist facade)
    add_b('Tòa nhà C2 (Hội trường & Đoàn TN)', 'academic', 'union_c2', 'bld_c2_hall', 2, 1480, 820)
    add_b('Nhà C3 (Viện Cơ khí)', 'academic', 'lecture_hall', 'bld_c_white_red', 4, 1480, 1140)
    add_b('Nhà C9 (Giảng đường & Hội thảo)', 'academic', 'lecture_hall', 'bld_c_white_red', 4, 1480, 1480)

    # Central-East Zone (West of Đường nội bộ C7-D3 x=2760): C4, C5, C10 & ITIMS
    add_b('Nhà C4 (Thí nghiệm Hóa học)', 'academic', 'chem_lab', 'bld_c_white_red', 4, 2380, 1150)
    add_b('Nhà C5 (Viện Khoa học Vật liệu)', 'academic', 'chem_lab', 'bld_c_white_red', 4, 2380, 1440, w=340)
    add_b('Nhà C10 & ITIMS', 'academic', 'chem_lab', 'bld_c10_louver', 4, 2380, 1770, w=360)

    # East Campus Zone along Phố Trần Đại Nghĩa (x=3740): C6-C15 North & Tòa C7 right North of Red Circle (y=1940)!
    add_b('Nhà C6 – C15', 'academic', 'chem_lab', 'bld_c10_louver', 4, 3160, 840)
    add_b('Tòa nhà C7', 'academic', 'c7', 'bld_c7', 10, 3160, 1740, ent_id='c7', entrance_id='main_c7', w=360)

    # =========================================================================
    # 3. TRÁI TIM BÁCH KHOA (SOUTH OF Y=1940): D2A-D8, VDZ, BK ALUMNI, HỒ TIỀN, TQB, D3-D5-D7-D9
    # =========================================================================
    # West flank of Hồ Tiền (along Giải Phóng): D2A-D2B, D6, D8
    add_b('Nhà D2A – D2B', 'academic', 'lecture_hall', 'bld_d8_modern', 5, 1360, 2240, w=260)
    add_b('Giảng đường D6', 'academic', 'lecture_hall', 'bld_d6_d9', 5, 1360, 2560, w=280)
    add_b('Giảng đường D8', 'academic', 'lecture_hall', 'bld_d8_modern', 5, 1360, 2870, w=280)

    # Central Core around Hồ Tiền (x=1680..2110, y=2330..2760): VDZ & BK Alumni House right North of Hồ Tiền, TQB East, D9 South!
    add_b('Trung tâm Việt Đức (VDZ)', 'academic', 'chem_lab', 'bld_c10_louver', 4, 1780, 2230, w=210)
    add_b('Nhà Cựu sinh viên (BK Alumni House)', 'service', 'shop_service', 'bld_alumni', 2, 2040, 2230, w=220)
    add_b('Thư viện Tạ Quang Bửu', 'library', 'tqb', 'bld_tqb', 10, 2470, 2560, ent_id='tqb', entrance_id='main_tqb', w=350)
    add_b('Giảng đường D9', 'academic', 'lecture_hall', 'bld_d6_d9', 5, 2470, 2895, w=330)

    # Real U-Shape Cụm Giảng đường D3 – D3-5 – D5 (Directly South of Bia đá Cổng Trần Đại Nghĩa y=2005!)
    add_b('Giảng đường D3', 'academic', 'd3_d5', 'bld_d3d5', 5, 3100, 2240, ent_id='d3_d5', entrance_id='north_d3', w=450, side='south', fh=96)
    add_b('Giảng đường D5', 'academic', 'd3_d5', 'bld_d3d5', 5, 3100, 2660, ent_id='d3_d5', entrance_id='south_d5', w=450, side='south', fh=96)
    add_b('Dãy nối D3-5', 'academic', 'd3_d5', 'bld_d35_wing', 5, 3398, 2660, ent_id='d3_d5', entrance_id='mid_d35', w=136, side='west', fh=516)
    add_b('Giảng đường D7', 'academic', 'lecture_hall', 'bld_d6_d9', 5, 3200, 2925, w=310)

    # =========================================================================
    # 4. KHU LIÊN HỢP THỂ THAO (y = 3030..3440, South of academic lane y=2980)
    # =========================================================================
    add_b('Nhà thi đấu Bách Khoa', 'sport', 'sport_hall', 'bld_sport_hall', 3, 1440, 3145)
    add_b('Bể bơi Bách Khoa', 'sport', 'sport_hall', 'bld_be_boi', 2, 1440, 3405)
    add_b('Nhà TC (Giáo dục Thể chất)', 'academic', 'lecture_hall', 'bld_c_white_red', 3, 3340, 3130)
    add_b('Nhà ăn Sinh viên Bách Khoa', 'service', 'canteen_cafe', 'bld_shop_canteen', 2, 3340, 3395)

    # =========================================================================
    # 5. KHU KÝ TÚC XÁ (B6, B9, B10, B7bis, B8) & NHÀ B1 (SoICT) PHÍA ĐÔNG TRẦN ĐẠI NGHĨA
    # =========================================================================
    add_b('Đức Tài Photocopy', 'service', 'shop_service', 'bld_shop_photo', 2, 3935, 620)
    add_b('Ký túc xá B6', 'dorm', 'dorm', 'bld_b9', 4, 4210, 620, w=260)
    add_b('Ký túc xá B10', 'dorm', 'dorm', 'bld_b9', 4, 4480, 620, w=200)
    # Flagship KTX B9 above Phố Tạ Quang Bửu branch (y=1368), with back fence hole at y=792!
    add_b('KTX B9', 'dorm', 'b9', 'bld_b9', 4, 4140, 1140, ent_id='b9', entrance_id='main_b9')
    add_b('Căng tin B5-9', 'service', 'canteen_cafe', 'bld_shop_canteen', 2, 4450, 1140, w=220)
    # KTX B7bis & KTX B8 right across Phố Trần Đại Nghĩa from C7 & North of Highlands corner!
    add_b('KTX B7bis', 'dorm', 'dorm', 'bld_b9', 4, 4110, 1520, w=300)
    add_b('KTX B8', 'dorm', 'dorm', 'bld_b9', 4, 4110, 1810, w=320)

    # =========================================================================
    # 6. PHỐ TRẦN ĐẠI NGHĨA & PHỐ TẠ QUANG BỬU (PACKED HANOI STREETSCAPE!)
    # =========================================================================
    # Highlight Corner South of Phố Tạ Quang Bửu (y = 1940) across from Bia đá Red Circle:
    # Highlands Coffee sits RIGHT AT THE SE CORNER; ADCBook sits directly SOUTH of Highlands!
    tqb_corner_row = [
        ('Highlands Coffee Bách Khoa', 'service', 'canteen_cafe', 'bld_highlands', 2, 3935),
        ('Mixue Trần Đại Nghĩa', 'service', 'canteen_cafe', 'bld_mixue', 2, 4135),
        ('Paris Gâteaux Bách Khoa', 'service', 'canteen_cafe', 'bld_bakery', 2, 4320),
        ('WinMart+ Bách Khoa', 'service', 'shop_service', 'bld_winmart', 2, 4500),
    ]
    for name, cat, arch, sk, lv, sx in tqb_corner_row:
        add_b(name, cat, arch, sk, lv, sx, 2210)

    # ADCBook directly SOUTH of Highlands Coffee along Phố Trần Đại Nghĩa + SoICT B1 East!
    add_b('ADCBook Bách Khoa', 'service', 'shop_service', 'bld_bookstore', 3, 3935, 2525)
    add_b('Bún Chả & Bún Đậu TĐN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4105, 2525)
    add_b('Nhà B1 (Trường CNTT SoICT)', 'academic', 'soict_b1', 'bld_b1_soict', 9, 4370, 2640, w=330)

    # Lower-Mid row (y = 2970)
    add_b('Photo In ấn Bách Khoa 24h', 'service', 'shop_service', 'bld_shop_photo', 3, 3935, 2970)
    add_b('Quán Net CyberCore BK', 'entertainment', 'shop_service', 'bld_shop_tech', 3, 4115, 2970)
    add_b('Căng-tin B1 – Bách Khoa', 'service', 'canteen_cafe', 'bld_shop_canteen', 2, 4390, 2970, w=240)

    # South block approaching Lê Thanh Nghị (y = 3360)
    tqb_row5 = [
        ('Barbershop Sinh viên BK', 'service', 'shop_service', 'bld_shop_house_a', 3, 3935),
        ('Tiệm Sửa Laptop Tạ Quang Bửu', 'service', 'shop_service', 'bld_shop_tech', 3, 4120),
        ('Cơm gà Kombo Tạ Quang Bửu', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4310),
        ('Nhà sách Cũ Trần Đại Nghĩa', 'service', 'shop_service', 'bld_bookstore', 3, 4495),
    ]
    for name, cat, arch, sk, lv, sx in tqb_row5:
        add_b(name, cat, arch, sk, lv, sx, 3360)

    # =========================================================================
    # 7. PHÍA ĐÔNG PHỐ TRẦN ĐẠI NGHĨA (DENSE HANOI RESIDENTIAL & FOOD SHOPS)
    # =========================================================================
    east_tdn_rows = [
        (680, [
            ('Khu Tập thể Bách Khoa Z7', 'surrounding', 'apartment_civic', 'bld_b9', 4, 5070, 320),
        ]),
        (1140, [
            ('Trà Đá & Cơm Rang TĐN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4915, None),
            ('Nhà trọ Ngõ 40 Tạ Quang Bửu', 'surrounding', 'apartment_civic', 'bld_shop_house_a', 3, 5090, None),
            ('Tiệm Tạp hóa Cô Hoa', 'service', 'shop_service', 'bld_shop_house_b', 3, 5260, None),
        ]),
        (1640, [
            ('Quán Bún Đậu Mắm Tôm TĐN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4915, None),
            ('Photo & Đóng Sách Đồ án', 'service', 'shop_service', 'bld_shop_photo', 3, 5090, None),
            ('Cà phê Trứng Phố Cổ', 'service', 'canteen_cafe', 'bld_shop_cafe', 2, 5260, None),
        ]),
        (2140, [
            ('Cơm Tấm Sài Gòn TĐN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4915, None),
            ('Tiệm Sửa Điện thoại BK', 'service', 'shop_service', 'bld_shop_tech', 3, 5090, None),
            ('Nhà ống Trần Đại Nghĩa #42', 'surrounding', 'apartment_civic', 'bld_shop_house_a', 3, 5260, None),
        ]),
        (2640, [
            ('Trà Sữa TocoToco TĐN', 'service', 'canteen_cafe', 'bld_shop_cafe', 2, 4915, None),
            ('Nhà sách & Văn phòng phẩm', 'service', 'shop_service', 'bld_shop_photo', 3, 5090, None),
            ('Phòng trọ Ngõ Tự Do #12', 'surrounding', 'apartment_civic', 'bld_shop_house_b', 3, 5260, None),
        ]),
        (3140, [
            ('Bánh Mì Dân Tổ Bách Khoa', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4915, None),
            ('Gaming Gear & Chuột Phím', 'service', 'shop_service', 'bld_shop_tech', 3, 5090, None),
            ('Nhà phố Trần Đại Nghĩa #88', 'surrounding', 'apartment_civic', 'bld_shop_house_a', 3, 5260, None),
        ]),
    ]
    for ry, items in east_tdn_rows:
        for name, cat, arch, sk, lv, sx, ww in items:
            add_b(name, cat, arch, sk, lv, sx, ry, w=ww)

    # =========================================================================
    # 8. PHỐ LÊ THANH NGHỊ — DÃY PHỐ CÔNG NGHỆ, ẨM THỰC & BILLIARDS PHÚ KỲ
    #    Continuous dense Hanoi shophouse row from Giải Phóng to East edge!
    # =========================================================================
    ltn_shops = [
        ('Laptop88 Lê Thanh Nghị', 'service', 'shop_service', 'bld_shop_tech', 3, 1200, None, None),
        ('Linh kiện Điện tử BK', 'service', 'shop_service', 'bld_shop_tech', 3, 1390, None, None),
        ('Phở Bò Gia Truyền 120 LTN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 1575, None, None),
        ('Bánh Mì Chảo & Trà Đá LTN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 1755, None, None),
        # Open pedestrian alley at x = 1845..1920!
        ('Vikings CyberGame LTN', 'entertainment', 'shop_service', 'bld_shop_tech', 3, 2005, None, None),
        ('Sivimart Lê Thanh Nghị', 'service', 'shop_service', 'bld_winmart', 2, 2190, None, None),
        ('Viettel Store Lê Thanh Nghị', 'service', 'shop_service', 'bld_shop_photo', 3, 2375, None, None),
        ('Highlands Coffee Lê Thanh Nghị', 'service', 'canteen_cafe', 'bld_highlands', 2, 2565, None, None),
        # Open pedestrian alley right beside Billiards Phú Kỳ at x = 2660..2780!
        # FLAGSHIP BILLIARDS PHÚ KỲ (148 LTN) — Playable 8-Ball Pool & 2F VIP!
        ('Billiards Phú Kỳ (148 LTN)', 'entertainment', 'phu_ky', 'bld_shop_billiard', 2, 2890, 'phu_ky', 'main_phuky'),
        ('Tiệm Sửa PC & Card Đồ họa', 'service', 'shop_service', 'bld_shop_tech', 3, 3110, None, None),
        ('Cà phê Sách Lê Thanh Nghị', 'service', 'canteen_cafe', 'bld_shop_cafe', 2, 3305, None, None),
        ('Cơm Sườn Đêm Bách Khoa', 'service', 'canteen_cafe', 'bld_shop_food', 2, 3495, None, None),
        # Across Tạ Quang Bửu intersection (x = 3740)
        ('Tiệm Cắt Tóc Nam 172 LTN', 'service', 'shop_service', 'bld_shop_house_a', 3, 3945, None, None),
        ('Trà Đá & Xôi Đêm 178 LTN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4125, None, None),
        ('Quán Net Arena Lê Thanh Nghị', 'entertainment', 'shop_service', 'bld_shop_tech', 3, 4310, None, None),
        ('Hiệu Sách Cũ Lê Thanh Nghị', 'service', 'shop_service', 'bld_shop_photo', 3, 4495, None, None),
        # Across Trần Đại Nghĩa intersection (x = 4680)
        ('Phở Cuốn & Bún Chả 196 LTN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4915, None, None),
        ('Tiệm Sửa Laptop Bách-Kinh-Xây', 'service', 'shop_service', 'bld_shop_tech', 3, 5095, None, None),
        ('Nhà phố Lê Thanh Nghị #204', 'surrounding', 'apartment_civic', 'bld_shop_house_b', 3, 5270, None, None),
    ]
    for name, cat, arch, sk, lv, sx, eid, ent_key in ltn_shops:
        # Facing North onto Phố Lê Thanh Nghị sidewalk (y=3640), so entrance is South or North!
        # Keep orthographic front facing South with a crisp back/front walkway at y=3960 AND sidewalk at y=3640
        add_b(name, cat, arch, sk, lv, sx, 3910, ent_id=eid, entrance_id=ent_key, side='south')

    # =========================================================================
    # GROUND SURFACES (Sidewalks with Curbs, Plazas, Courtyards, Parking)
    # =========================================================================
    surfaces = [
        # Công viên Thống Nhất green park strip at North edge
        {'x': 0, 'y': 0, 'w': WORLD_W, 'h': 138, 'kind': 'park'},
        # Sidewalks along Đại Cồ Việt
        {'x': 0, 'y': 138, 'w': WORLD_W, 'h': 36, 'kind': 'sidewalk', 'curb': True},
        {'x': 0, 'y': 306, 'w': WORLD_W, 'h': 42, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Giải Phóng
        {'x': 846, 'y': 348, 'w': 40, 'h': WORLD_H - 348, 'kind': 'sidewalk', 'curb': True},
        {'x': 1034, 'y': 348, 'w': 44, 'h': WORLD_H - 348, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Phố Tạ Quang Bửu (N-S & E-W branch)
        {'x': 3650, 'y': 348, 'w': 38, 'h': 3156, 'kind': 'sidewalk', 'curb': True},
        {'x': 3792, 'y': 348, 'w': 38, 'h': 3156, 'kind': 'sidewalk', 'curb': True},
        {'x': 3830, 'y': 1296, 'w': 758, 'h': 32, 'kind': 'sidewalk', 'curb': True},
        {'x': 3830, 'y': 1408, 'w': 758, 'h': 32, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Phố Trần Đại Nghĩa
        {'x': 4588, 'y': 348, 'w': 38, 'h': WORLD_H - 348, 'kind': 'sidewalk', 'curb': True},
        {'x': 4734, 'y': 348, 'w': 38, 'h': WORLD_H - 348, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Phố Lê Thanh Nghị
        {'x': 0, 'y': 3466, 'w': WORLD_W, 'h': 38, 'kind': 'sidewalk', 'curb': True},
        {'x': 0, 'y': 3616, 'w': WORLD_W, 'h': 44, 'kind': 'sidewalk', 'curb': True},
        # South alleyway / front promenade along Lê Thanh Nghị shophouses
        {'x': 0, 'y': 3910, 'w': WORLD_W, 'h': 130, 'kind': 'sidewalk', 'curb': True},

        # Bệnh viện Bạch Mai paved hospital courtyard
        {'x': 120, 'y': 420, 'w': 700, 'h': 2940, 'kind': 'courtyard', 'curb': True},

        # Grand Paved Quảng trường C1 (Cổng Đại Cồ Việt -> C1 -> Tảng Đá Nhà Nấm -> Fountain!)
        {'x': 1680, 'y': 348, 'w': 1080, 'h': 1040, 'kind': 'plaza', 'curb': True},
        # Đại lộ Parabol grand brick promenade (from Cổng Parabol -> Hồ Tiền & TQB -> Red Circle Bia đá Cổng TĐN!)
        {'x': 1078, 'y': 1858, 'w': 2560, 'h': 164, 'kind': 'plaza', 'curb': True},
        # Thư viện Tạ Quang Bửu grand stone square & lakeside promenade
        {'x': 2180, 'y': 2020, 'w': 560, 'h': 880, 'kind': 'plaza', 'curb': True},
        # Hồ Tiền lakeside concrete promenade border
        {'x': 1620, 'y': 2270, 'w': 540, 'h': 540, 'kind': 'courtyard', 'curb': True},
        # Cụm Giảng đường D3 – D3-5 – D5 U-shape courtyard & Điểm trông giữ xe D3-D5!
        {'x': 2830, 'y': 2060, 'w': 780, 'h': 900, 'kind': 'courtyard', 'curb': True},
        {'x': 2890, 'y': 2290, 'w': 420, 'h': 140, 'kind': 'plaza', 'curb': True},  # Điểm trông giữ xe D3-D5 inside D3-D5 U-bay!
        {'x': 2840, 'y': 640, 'w': 780, 'h': 1160, 'kind': 'courtyard', 'curb': True},
        {'x': 3400, 'y': 1320, 'w': 220, 'h': 460, 'kind': 'courtyard', 'curb': True},  # Bãi xe C7 East of C7!
        # Cổng Trần Đại Nghĩa stone gateway & Highlands Corner crossing plaza!
        {'x': 3520, 'y': 1820, 'w': 400, 'h': 260, 'kind': 'plaza', 'curb': True},
        # Khu KTX B9, B7bis, B8 & Sân bóng rổ KTX courtyard
        {'x': 3860, 'y': 440, 'w': 700, 'h': 840, 'kind': 'courtyard', 'curb': True},
        {'x': 3830, 'y': 1405, 'w': 758, 'h': 460, 'kind': 'courtyard', 'curb': True},
        # Phố Trần Đại Nghĩa & Tạ Quang Bửu dense urban street blocks (tiled pavement, NO empty bare grass!)
        {'x': 3830, 'y': 2020, 'w': 758, 'h': 1446, 'kind': 'sidewalk'},
        {'x': 3830, 'y': 1846, 'w': 758, 'h': 32, 'kind': 'sidewalk', 'curb': True},
        {'x': 3830, 'y': 2002, 'w': 758, 'h': 36, 'kind': 'sidewalk', 'curb': True},
        {'x': 4772, 'y': 348, 'w': 600, 'h': 3118, 'kind': 'sidewalk'},
        # Khu Thể thao walkways
        {'x': 1160, 'y': 2995, 'w': 580, 'h': 465, 'kind': 'courtyard', 'curb': True},
        {'x': 3140, 'y': 2995, 'w': 460, 'h': 450, 'kind': 'courtyard', 'curb': True},
        # Official HUSTMap Motorbike Parking Zones (marked paved bays)
        {'x': 2290, 'y': 2610, 'w': 360, 'h': 110, 'kind': 'courtyard', 'curb': True},  # Điểm trông giữ xe D7-D9
        {'x': 1340, 'y': 1595, 'w': 280, 'h': 100, 'kind': 'courtyard', 'curb': True},  # Bãi xe C9
        {'x': 2240, 'y': 1485, 'w': 280, 'h': 100, 'kind': 'courtyard', 'curb': True},  # Nhà xe C5
    ]

    # =========================================================================
    # ROADS (Clean Hanoi Street Network + Campus Avenues)
    # =========================================================================
    roads = [
        # Major Hanoi Arterials (Real HUSTMap alignment: Phố Trần Đại Nghĩa borders East side of C7 & D3-D5!)
        {'id': 1, 'name': 'Đường Đại Cồ Việt', 'highway': 'primary', 'points': [[0, 240], [WORLD_W, 240]]},
        {'id': 2, 'name': 'Đường Giải Phóng', 'highway': 'primary', 'points': [[960, 240], [960, WORLD_H]]},
        {'id': 3, 'name': 'Phố Lê Thanh Nghị', 'highway': 'secondary', 'points': [[0, 3560], [WORLD_W, 3560]]},
        {'id': 4, 'name': 'Phố Trần Đại Nghĩa', 'highway': 'secondary', 'points': [[3740, 240], [3740, 3560]]},
        {'id': 5, 'name': 'Phố Tạ Quang Bửu (Nhánh KTX B9)', 'highway': 'tertiary', 'points': [[3740, 1368], [4680, 1368]]},
        {'id': 6, 'name': 'Phố Tạ Quang Bửu', 'highway': 'secondary', 'points': [[3740, 1940], [WORLD_W, 1940]]},
        {'id': 7, 'name': 'Phố Tạ Quang Bửu – Bạch Mai', 'highway': 'secondary', 'points': [[4680, 240], [4680, WORLD_H]]},

        # Campus Internal Avenues & Paved Streets
        {'id': 10, 'name': 'Đại lộ Parabol – Cổng Trần Đại Nghĩa', 'highway': 'tertiary', 'points': [[1035, 1940], [3740, 1940]]},
        {'id': 11, 'name': 'Trục Quảng trường C1', 'highway': 'residential', 'points': [[2240, 310], [2240, 620]]},
        {'id': 12, 'name': 'Đường nội bộ Khu C–TQB', 'highway': 'residential', 'points': [[2220, 1180], [2220, 2000]]},
        {'id': 13, 'name': 'Đường nội bộ C7–D3–Thể thao', 'highway': 'residential', 'points': [[2760, 440], [2760, 3500]]},
        {'id': 14, 'name': 'Đường nội bộ Nam TQB – D7', 'highway': 'residential', 'points': [[1100, 2980], [3740, 2980]]},
        {'id': 16, 'name': 'Đường ven C2–C3–D6–D8', 'highway': 'service', 'points': [[1120, 480], [1120, 3480]]},
        {'id': 17, 'name': 'Ngõ sau KTX B9', 'highway': 'service', 'points': [[3792, 760], [4625, 760]]},
        # Neighborhood alleys (Ngõ Hà Nội) inside Trần Đại Nghĩa & Lê Thanh Nghị
        {'id': 18, 'name': 'Ngõ 40 Tạ Quang Bửu', 'highway': 'footway', 'points': [[3792, 2320], [4625, 2320]]},
        {'id': 19, 'name': 'Ngõ 30 Tạ Quang Bửu', 'highway': 'footway', 'points': [[3792, 2760], [4625, 2760]]},
        {'id': 20, 'name': 'Ngõ Tự Do', 'highway': 'footway', 'points': [[4734, 1800], [5380, 1800]]},
        {'id': 21, 'name': 'Ngõ Trần Đại Nghĩa', 'highway': 'footway', 'points': [[4734, 2800], [5380, 2800]]},
        {'id': 22, 'name': 'Đường nội bộ BV Bạch Mai', 'highway': 'service', 'points': [[780, 520], [780, 3440]]},
        {'id': 23, 'name': 'Cổng BV Bạch Mai', 'highway': 'residential', 'points': [[440, 1940], [960, 1940]]},
    ]

    # =========================================================================
    # ZEBRA CROSSWALKS AT INTERSECTIONS
    # =========================================================================
    crosswalks = [
        # Đại Cồ Việt × Giải Phóng
        {'x': 1068, 'y': 178, 'w': 32, 'h': 124, 'orientation': 'vertical'},
        {'x': 896, 'y': 332, 'w': 128, 'h': 32, 'orientation': 'horizontal'},
        # Cổng Đại Cồ Việt crossing
        {'x': 2200, 'y': 178, 'w': 80, 'h': 124, 'orientation': 'vertical'},
        # Cổng Parabol crossing on Giải Phóng
        {'x': 896, 'y': 1895, 'w': 128, 'h': 90, 'orientation': 'horizontal'},
        # Giải Phóng × Lê Thanh Nghị
        {'x': 896, 'y': 3452, 'w': 128, 'h': 36, 'orientation': 'horizontal'},
        {'x': 1066, 'y': 3508, 'w': 36, 'h': 104, 'orientation': 'vertical'},
        # Trần Đại Nghĩa × Đại Cồ Việt
        {'x': 3696, 'y': 330, 'w': 88, 'h': 32, 'orientation': 'horizontal'},
        # Trần Đại Nghĩa × KTX B9 branch
        {'x': 3696, 'y': 1272, 'w': 88, 'h': 32, 'orientation': 'horizontal'},
        # Trần Đại Nghĩa × Cổng Trần Đại Nghĩa (Red Circle!) / Highlands Corner!
        {'x': 3696, 'y': 1895, 'w': 88, 'h': 90, 'orientation': 'horizontal'},
        {'x': 3824, 'y': 1888, 'w': 34, 'h': 104, 'orientation': 'vertical'},
        # Trần Đại Nghĩa × Lê Thanh Nghị
        {'x': 3696, 'y': 3454, 'w': 88, 'h': 34, 'orientation': 'horizontal'},
        {'x': 3616, 'y': 3508, 'w': 34, 'h': 104, 'orientation': 'vertical'},
        {'x': 3824, 'y': 3508, 'w': 34, 'h': 104, 'orientation': 'vertical'},
        # Tạ Quang Bửu × Bạch Mai
        {'x': 4634, 'y': 1888, 'w': 92, 'h': 104, 'orientation': 'horizontal'},
        # Phố Bạch Mai × Lê Thanh Nghị
        {'x': 4634, 'y': 3454, 'w': 92, 'h': 34, 'orientation': 'horizontal'},
        {'x': 4554, 'y': 3508, 'w': 34, 'h': 104, 'orientation': 'vertical'},
        {'x': 4766, 'y': 3508, 'w': 34, 'h': 104, 'orientation': 'vertical'},
    ]

    # =========================================================================
    # WATERS (Hồ Tiền) & LEISURES (Sân vận động Bách Khoa, Sân bóng rổ KTX)
    # =========================================================================
    waters = [
        {
            'id': 9001,
            'name': 'Hồ Tiền (ĐH Bách khoa Hà Nội)',
            'kind': 'water',
            'polygon': rect_poly(1680, 2330, 2110, 2760),
            'center': [1895.0, 2545.0],
        },
    ]

    leisures = [
        {
            'id': 9101,
            'name': 'Sân vận động Bách Khoa',
            'kind': 'stadium',
            'polygon': rect_poly(1860, 3035, 3020, 3425),
            'center': [2440.0, 3230.0],
        },
        {
            'id': 9103,
            'name': 'Sân bóng rổ KTX Bách Khoa',
            'kind': 'stadium',
            'polygon': rect_poly(4330, 1440, 4565, 1680),
            'center': [4447.5, 1560.0],
        },
        {
            'id': 9102,
            'name': 'Công viên Thống Nhất',
            'kind': 'park',
            'polygon': rect_poly(0, 0, WORLD_W, 134),
            'center': [WORLD_W / 2, 67.0],
        },
    ]

    # =========================================================================
    # CAMPUS & HOSPITAL PERIMETER WROUGHT-IRON FENCES (with wide open gates!)
    # =========================================================================
    fences = [
        # North campus fence along Đại Cồ Việt (gap at Cổng Đại Cồ Việt x=2120..2350)
        {'x1': 1085, 'y1': 356, 'x2': 2120, 'y2': 356, 'style': 'campus'},
        {'x1': 2350, 'y1': 356, 'x2': 3645, 'y2': 356, 'style': 'campus'},
        # West campus fence along Giải Phóng (connects cleanly to Cổng Parabol pillars, never on road!)
        {'x1': 1085, 'y1': 356, 'x2': 1085, 'y2': 1848, 'style': 'campus'},
        {'x1': 1085, 'y1': 2032, 'x2': 1085, 'y2': 3455, 'style': 'campus'},
        # East campus boundary along Phố Trần Đại Nghĩa (wide gates at C7/B9 & Cổng Trần Đại Nghĩa y=1830..2050!)
        {'x1': 3645, 'y1': 356, 'x2': 3645, 'y2': 740, 'style': 'campus'},
        {'x1': 3645, 'y1': 920, 'x2': 3645, 'y2': 1830, 'style': 'campus'},
        {'x1': 3645, 'y1': 2050, 'x2': 3645, 'y2': 3455, 'style': 'campus'},
        # South campus fence along Lê Thanh Nghị (openings near stadium & Trần Đại Nghĩa)
        {'x1': 1085, 'y1': 3455, 'x2': 2360, 'y2': 3455, 'style': 'campus'},
        {'x1': 2560, 'y1': 3455, 'x2': 3645, 'y2': 3455, 'style': 'campus'},
        # Hospital perimeter along Giải Phóng West (gap at main hospital gate y=1880..2010)
        {'x1': 840, 'y1': 356, 'x2': 840, 'y2': 1870, 'style': 'hospital'},
        {'x1': 840, 'y1': 2020, 'x2': 840, 'y2': 3455, 'style': 'hospital'},
        # KTX B9 back night-climb fence WITH A REAL BROKEN-BAR HOLE at x=4118..4162!
        {'x1': 3840, 'y1': 792, 'x2': 4118, 'y2': 792, 'style': 'campus'},
        {'x1': 4162, 'y1': 792, 'x2': 4565, 'y2': 792, 'style': 'campus'},
        # Công viên Thống Nhất fence
        {'x1': 20, 'y1': 134, 'x2': WORLD_W - 20, 'y2': 134, 'style': 'park'},
    ]

    # =========================================================================
    # ICONIC LANDMARKS (Preserving ALL IDs + Official HUSTMap Parkings!)
    # =========================================================================
    # Placed cleanly on campus entrance plaza edge (x=1175), completely clear of Giải Phóng road (x=890..1030)
    parabol_pos = [1175.0, 1940.0]
    spawn_pos = [1305.0, 1940.0]

    landmarks = [
        {
            'id': 'gate_parabol',
            'name': 'Cổng Parabol (Đường Giải Phóng)',
            'kind': 'gate',
            'x': parabol_pos[0],
            'y': parabol_pos[1],
            'description': 'Cổng biểu tượng lịch sử của ĐH Bách khoa Hà Nội trên đường Giải Phóng. Điểm xuất phát của tân sinh viên IT1.',
        },
        {
            'id': 'gate_dcv',
            'name': 'Cổng Đại Cồ Việt (Số 1 Đại Cồ Việt)',
            'kind': 'gate',
            'x': 2240.0,
            'y': 370.0,
            'description': 'Cổng chính phía Bắc hướng ra đường Đại Cồ Việt và Công viên Thống Nhất.',
        },
        {
            'id': 'gate_tdn',
            'name': 'Bia đá Cổng Trần Đại Nghĩa',
            'kind': 'monument',
            'x': 3595.0,
            'y': 2005.0,
            'description': 'Bia đá khắc chữ "ĐẠI HỌC BÁCH KHOA HÀ NỘI" ngay cửa ngõ Cổng Trần Đại Nghĩa giữa cụm C7/Bãi xe C7 và D3/D3-5, nhìn thẳng ra góc Highlands Coffee.',
        },
        {
            'id': 'tang_da_nha_nam',
            'name': 'Tảng Đá Nhà Nấm (Sân C1–C2)',
            'kind': 'monument',
            'x': 2240.0,
            'y': 1040.0,
            'description': 'Tảng đá biểu tượng khắc chữ ĐẠI HỌC BÁCH KHOA HÀ NỘI nằm giữa sân C1–Nhà Nấm — góc check-in quen thuộc của sinh viên Bách Khoa.',
        },
        {
            'id': 'gate_b9',
            'name': 'Cổng KTX B9 (Phố Tạ Quang Bửu)',
            'kind': 'gate',
            'x': 4140.0,
            'y': 1292.0,
            'description': 'Cổng vào khu Ký túc xá B9 – đóng cửa lúc 23h00 hàng đêm.',
        },
        {
            'id': 'fence_b9',
            'name': 'Lỗ hổng song sắt KTX B9',
            'kind': 'fence',
            'x': 4140.0,
            'y': 792.0,
            'description': 'Khe song sắt bị uốn cong phía sau tòa KTX B9 — canh nhịp đèn pin bảo vệ sau 23h rồi bấm [C] chui qua!',
        },
        {
            'id': 'svd_bk',
            'name': 'Sân vận động Bách Khoa',
            'kind': 'sport',
            'x': 2440.0,
            'y': 3230.0,
            'description': 'Sân bóng đá & khu thể thao Bách khoa – nơi luyện thể lực và diễn ra các giải sinh viên.',
        },
        {
            'id': 'svd_ktx',
            'name': 'Sân bóng rổ KTX Bách Khoa',
            'kind': 'sport',
            'x': 4447.5,
            'y': 1560.0,
            'description': 'Sân bóng rổ KTX nằm phía Đông đường Trần Đại Nghĩa, giữa khu KTX B7bis–B8–B9.',
        },
        {
            'id': 'bv_bachmai',
            'name': 'Bệnh viện Bạch Mai (78 Giải Phóng)',
            'kind': 'hospital',
            'x': 740.0,
            'y': 1940.0,
            'description': 'Cụm Bệnh viện Bạch Mai phía Tây đường Giải Phóng, đối diện Cổng Parabol.',
        },
        {
            'id': 'parking_c7',
            'name': 'Bãi xe C7',
            'kind': 'parking',
            'x': 3510.0,
            'y': 1580.0,
            'description': 'Bãi gửi xe máy phía Đông Tòa nhà C7, ngay phía Bắc Bia đá Cổng Trần Đại Nghĩa (6:00–21:00).',
        },
        {
            'id': 'parking_d3d5',
            'name': 'Điểm trông giữ xe D3 – D5',
            'kind': 'parking',
            'x': 3100.0,
            'y': 2360.0,
            'description': 'Bãi gửi xe máy nằm lọt giữa hai dãy D3 và D5, sát dãy nối D3-5 (6:00–21:00 • 2.000đ thẻ SV / 3.000đ không thẻ).',
        },
        {
            'id': 'parking_d7d9',
            'name': 'Điểm trông giữ xe D7 – D9',
            'kind': 'parking',
            'x': 2470.0,
            'y': 2665.0,
            'description': 'Bãi gửi xe máy phía Nam Thư viện Tạ Quang Bửu (6:00–21:00).',
        },
        {
            'id': 'parking_c5',
            'name': 'Nhà xe C5',
            'kind': 'parking',
            'x': 2380.0,
            'y': 1535.0,
            'description': 'Nhà xe máy có mái che giữa Nhà C5 và C10 (6:00–21:00).',
        },
        {
            'id': 'parking_c9',
            'name': 'Bãi xe C9',
            'kind': 'parking',
            'x': 1480.0,
            'y': 1645.0,
            'description': 'Bãi gửi xe khu C9 – phía Tây Quảng trường Ngã 5 (6:00–21:00).',
        },
    ]

    # =========================================================================
    # DYNAMIC LOCATION ZONES (Clean, Accurate Top Location Banner!)
    # =========================================================================
    zones = [
        {'name': 'Bệnh viện Bạch Mai • Đường Giải Phóng', 'x': 0, 'y': 340, 'w': 860, 'h': 3140},
        {'name': 'Công viên Thống Nhất • Đường Đại Cồ Việt', 'x': 0, 'y': 0, 'w': WORLD_W, 'h': 345},
        {'name': 'Cổng Parabol • Đường Giải Phóng', 'x': 860, 'y': 1760, 'w': 480, 'h': 360},
        {'name': 'Đường Giải Phóng', 'x': 850, 'y': 345, 'w': 230, 'h': 3855},
        {'name': 'Quảng trường C1 — ĐH Bách khoa Hà Nội', 'x': 1660, 'y': 345, 'w': 1100, 'h': 1520},
        {'name': 'Khu Giảng đường C7 – Bãi xe C7', 'x': 2760, 'y': 345, 'w': 900, 'h': 1480},
        {'name': 'Cổng Trần Đại Nghĩa (Bia đá) & Góc Highlands Coffee', 'x': 3480, 'y': 1810, 'w': 560, 'h': 420},
        {'name': 'Khu Ký túc xá B7bis – B8 – B9 • Phố Trần Đại Nghĩa', 'x': 3800, 'y': 345, 'w': 800, 'h': 1520},
        {'name': 'Hồ Tiền, Nhà Cựu SV & Thư viện Tạ Quang Bửu', 'x': 1140, 'y': 2020, 'w': 1620, 'h': 940},
        {'name': 'Cụm Giảng đường D3 – D3-5 – D5', 'x': 2760, 'y': 2020, 'w': 900, 'h': 960},
        {'name': 'Sân vận động & Khu Thể thao Bách Khoa', 'x': 1100, 'y': 2980, 'w': 2540, 'h': 500},
        {'name': 'Phố Trần Đại Nghĩa – Tạ Quang Bửu (SoICT B1 / ADCBook)', 'x': 3640, 'y': 1885, 'w': 950, 'h': 1600},
        {'name': 'Phố Tạ Quang Bửu – Khu phố Sinh viên', 'x': 4590, 'y': 345, 'w': 810, 'h': 3140},
        {'name': 'Phố Lê Thanh Nghị — Khu Công nghệ & Bi-a', 'x': 0, 'y': 3480, 'w': WORLD_W, 'h': 720},
        {'name': 'Khuôn viên ĐH Bách khoa Hà Nội', 'x': 1080, 'y': 345, 'w': 2580, 'h': 3140},
    ]

    # =========================================================================
    # CURATED STREET TREES, CAMPUS SHADE, LAMPS, MOTORBIKES & STREET LIFE
    # =========================================================================
    road_half_width = {
        'primary': 76, 'secondary': 62, 'tertiary': 48,
        'residential': 36, 'service': 26, 'footway': 18,
    }

    def is_clear_spot(px: float, py: float, pad: float = 28.0, min_dist: float = 64.0, existing_pts: list = []) -> bool:
        if px < 40 or px > WORLD_W - 40 or py < 36 or py > WORLD_H - 40:
            return False
        for b in buildings:
            bx0, by0, bx1, by1 = b['bounds']
            # Also leave space slightly above base_y for sprite visual clearance
            if (bx0 - pad) <= px <= (bx1 + pad) and (by0 - pad - 34) <= py <= (by1 + pad):
                return False
            if b.get('entrance'):
                if math.hypot(px - b['entrance'][0], py - b['entrance'][1]) < 56:
                    return False
        for w in waters:
            xs = [p[0] for p in w['polygon']]
            ys = [p[1] for p in w['polygon']]
            if (min(xs) - 24) <= px <= (max(xs) + 24) and (min(ys) - 24) <= py <= (max(ys) + 24):
                return False
        for l in leisures:
            if l['kind'] == 'stadium':
                xs = [p[0] for p in l['polygon']]
                ys = [p[1] for p in l['polygon']]
                if (min(xs) - 18) <= px <= (max(xs) + 18) and (min(ys) - 18) <= py <= (max(ys) + 18):
                    return False
        for r in roads:
            rw = road_half_width.get(r['highway'], 20) + pad * 0.4
            pts_r = r['points']
            for i in range(len(pts_r) - 1):
                if dist_point_to_seg(px, py, pts_r[i][0], pts_r[i][1], pts_r[i + 1][0], pts_r[i + 1][1]) < rw:
                    return False
        for lm in landmarks:
            if math.hypot(px - lm['x'], py - lm['y']) < 54:
                return False
        for ex, ey in existing_pts:
            if math.hypot(px - ex, py - ey) < min_dist:
                return False
        return True

    trees = []
    tree_pts: list[tuple[float, float]] = []

    def try_add_tree(tx: float, ty: float, kind: str, min_d: float = 68.0, pad: float = 20.0):
        if is_clear_spot(tx, ty, pad=pad, min_dist=min_d, existing_pts=tree_pts):
            trees.append({'x': round(tx, 1), 'y': round(ty, 1), 'kind': kind})
            tree_pts.append((tx, ty))

    # 1) Iconic tree-lined Hanoi boulevards (Đại Cồ Việt, Giải Phóng, Parabol Ave, Tạ Quang Bửu, Trần Đại Nghĩa, Lê Thanh Nghị)
    for x in range(120, int(WORLD_W) - 100, 175):
        try_add_tree(x, 86, 'flamboyant' if x % 350 == 120 else 'big', 72, 12)
        try_add_tree(x + 40, 152, 'big', 72, 10)
        try_add_tree(x, 336, 'flamboyant' if (x // 175) % 3 == 0 else 'big', 72, 10)
    for y in range(440, int(WORLD_H) - 140, 190):
        try_add_tree(862, y, 'big', 72, 10)
        try_add_tree(1058, y, 'flamboyant' if (y // 190) % 3 == 1 else 'big', 72, 10)
        try_add_tree(3666, y, 'big', 76, 10)
        try_add_tree(4606, y, 'flamboyant' if (y // 190) % 3 == 0 else 'big', 76, 10)
        try_add_tree(4756, y, 'big', 76, 10)
    for x in range(1140, int(WORLD_W) - 100, 195):
        try_add_tree(x, 3482, 'big', 76, 10)
        try_add_tree(x + 60, 3638, 'flamboyant' if (x // 195) % 3 == 0 else 'big', 76, 10)

    # 2) Parabol Avenue & Hồ Tiền lakeside flamboyants + Quảng trường C1 xà cừ shade trees!
    for x in range(1220, 2900, 165):
        try_add_tree(x, 1872, 'flamboyant' if (x // 165) % 2 == 0 else 'big', 70, 12)
        try_add_tree(x, 2028, 'big', 70, 12)
    # Hồ Tiền lakeside trees
    for x in (1700, 1895, 2090):
        try_add_tree(x, 2295, 'flamboyant' if x == 1895 else 'big', 64, 10)
        try_add_tree(x, 2795, 'big', 64, 10)
    # Quảng trường C1 symmetrical xà cừ & flowering bushes
    for gx, gy, gk in [
        (1940, 1000, 'big'), (2540, 1000, 'big'),
        (1940, 1240, 'flamboyant'), (2540, 1240, 'flamboyant'),
        (2060, 1100, 'bush'), (2400, 1100, 'bush'),
        (2060, 1300, 'bush'), (2400, 1300, 'bush'),
        (2920, 1100, 'flamboyant'), (3480, 1100, 'flamboyant'),
        (3960, 860, 'big'), (4360, 860, 'big'),
    ]:
        try_add_tree(gx, gy, gk, 52, 8)

    # 3) Organic campus green pockets (lawn gardens & parks)
    rng = random.Random(20261208)
    for _ in range(360):
        tx = rng.uniform(1120, 3620)
        ty = rng.uniform(410, 3420)
        roll = rng.random()
        kind = 'bush' if roll < 0.28 else ('flamboyant' if roll < 0.52 else 'big')
        try_add_tree(tx, ty, kind, 82, 22)
    # Hospital garden trees
    for _ in range(55):
        tx = rng.uniform(110, 810)
        ty = rng.uniform(420, 3400)
        try_add_tree(tx, ty, 'bush' if rng.random() < 0.35 else 'big', 78, 18)

    # =========================================================================
    # OUTDOOR PROPS: STREETLAMPS, MOTORBIKES, TRÀ ĐÁ, BENCHES, FLAGPOLE, FOUNTAIN
    # =========================================================================
    outdoor_props = []
    prop_pts = list(tree_pts)

    def add_prop(px: float, py: float, kind: str, force: bool = False):
        if force or is_clear_spot(px, py, pad=8, min_dist=32, existing_pts=prop_pts):
            outdoor_props.append({'x': round(px, 1), 'y': round(py, 1), 'kind': kind})
            prop_pts.append((px, py))

    # Hero campus monuments & landmarks props
    add_prop(2240, 1260, 'fountain', force=True)      # Đài phun nước Quảng trường C1
    add_prop(2240, 975, 'flagpole', force=True)       # Cột cờ trước sảnh C1
    add_prop(1062, 1680, 'bus_stop', force=True)      # Điểm xe buýt Đường Giải Phóng
    add_prop(2560, 326, 'bus_stop', force=True)       # Điểm xe buýt Đường Đại Cồ Việt

    # Iconic Hanoi Trà đá vỉa hè stalls
    add_prop(3635, 2075, 'tea_stall', force=True)     # Quán Cô Ba Trà Đá Cổng Trần Đại Nghĩa (Bia đá)
    add_prop(3810, 1280, 'tea_stall', force=True)     # Trà đá Cổng KTX B9
    add_prop(2995, 3640, 'tea_stall', force=True)     # Trà đá trước Billiards Phú Kỳ
    add_prop(1920, 2810, 'tea_stall', force=True)     # Trà đá bờ Nam Hồ Tiền

    # Neat parked Hanoi motorbike rows (Nhà xe D3-D5, Bãi xe C7, C5, D7-D9, KTX B9, Phố!)
    bike_spots = [
        (2940, 2325), (2940, 2395), (3190, 2325), (3190, 2395),  # Điểm trông giữ xe D3-D5 trong sân U!
        (3455, 1420), (3455, 1620),                               # Bãi xe C7 dọc Phố Trần Đại Nghĩa
        (2290, 1530), (2470, 1530),                               # Nhà xe C5
        (2330, 2655), (2610, 2655),                               # Điểm trông giữ xe D7-D9
        (4220, 2760), (4480, 2760),                               # Bãi xe Nhà B1 SoICT
        (3920, 1215), (4340, 1215),                               # Bãi xe KTX B9
        (3850, 2050), (4608, 1760), (4608, 2600),                 # Xe máy góc Highlands & phố Tạ Quang Bửu
        (2810, 3642), (3140, 3642), (2420, 3642), (1620, 3642),   # Xe máy phố Lê Thanh Nghị
        (740, 1460), (740, 2080),                                 # Bãi xe BV Bạch Mai
    ]
    for bx, by in bike_spots:
        add_prop(bx, by, 'bike_row', force=True)

    # Campus stone benches (Ghế đá Bách Khoa) & flower beds
    bench_spots = [
        (2100, 1030), (2380, 1030), (2100, 1220), (2380, 1220),  # Quảng trường C1
        (1740, 2300), (1895, 2300), (2050, 2300),                # Bờ Bắc Hồ Tiền
        (1740, 2790), (1895, 2790), (2050, 2790),                # Bờ Nam Hồ Tiền
        (2310, 2610), (2630, 2610),                              # Sân Thư viện TQB
        (1460, 1882), (1760, 1882), (2560, 1882),                # Đại lộ Parabol
        (3000, 2295), (3240, 2295),                              # Sân giữa D3-D5
        (4020, 1245), (4260, 1245),                              # Sân KTX B9
        (2140, 3005), (2440, 3005), (2740, 3005),                # Lối vào Sân vận động
    ]
    for bx, by in bench_spots:
        add_prop(bx, by, 'bench', force=True)

    flower_spots = [
        (2140, 960), (2340, 960), (2140, 1160), (2340, 1160),
        (1240, 1890), (1240, 2005), (2330, 2615), (2620, 2615),
        (2150, 415), (2330, 415), (3630, 1985),
    ]
    for fx, fy in flower_spots:
        add_prop(fx, fy, 'flowers', force=True)

    # Regular Hanoi streetlamps along every major avenue & campus walkway (glow warmly at night!)
    for x in range(240, int(WORLD_W) - 120, 320):
        add_prop(x, 324, 'lamp', force=True)
        add_prop(x, 3488, 'lamp', force=True)
    for y in range(520, int(WORLD_H) - 220, 340):
        add_prop(1056, y, 'lamp', force=True)
        add_prop(3670, y, 'lamp', force=True)
        add_prop(4610, y, 'lamp', force=True)
    for x in range(1320, 3600, 280):
        add_prop(x, 1895, 'lamp', force=True)
    for x in (1980, 2460, 3080, 3480):
        add_prop(x, 2955, 'lamp', force=True)
    add_prop(4000, 1304, 'lamp', force=True)
    add_prop(4320, 1304, 'lamp', force=True)
    add_prop(2040, 1080, 'lamp', force=True)
    add_prop(2420, 1080, 'lamp', force=True)

    # =========================================================================
    # AUTOMATED GEOMETRIC & ANTI-STUCK ENTRANCE SANITY CHECKS
    # =========================================================================
    overlaps = []
    for i in range(len(buildings)):
        a = buildings[i]
        ax0, ay0, ax1, ay1 = a['bounds']
        for j in range(i + 1, len(buildings)):
            b = buildings[j]
            bx0, by0, bx1, by1 = b['bounds']
            if ax0 < bx1 - 4 and ax1 > bx0 + 4 and ay0 < by1 - 4 and ay1 > by0 + 4:
                overlaps.append((a['name'], b['name']))

    if overlaps:
        raise RuntimeError(f'Building footprint overlaps detected: {overlaps}')

    def point_is_free(px: float, py: float, pad: float = 16.0) -> bool:
        if px < 28 or px > WORLD_W - 28 or py < 28 or py > WORLD_H - 28:
            return False
        for other in buildings:
            ox0, oy0, ox1, oy1 = other['bounds']
            if ox0 - pad <= px <= ox1 + pad and oy0 - pad <= py <= oy1 + pad:
                return False
        for w in waters:
            xs = [p[0] for p in w['polygon']]
            ys = [p[1] for p in w['polygon']]
            if min(xs) - pad <= px <= max(xs) + pad and min(ys) - pad <= py <= max(ys) + pad:
                return False
        for f in fences:
            if dist_point_to_seg(px, py, f['x1'], f['y1'], f['x2'], f['y2']) < pad - 2:
                return False
        return True

    nudged = 0
    for b in buildings:
        assert b.get('enterableId') and b.get('entrance') and b.get('spriteKey') and b.get('name'), f'Invalid building: {b}'
        ex, ey = b['entrance']
        if not point_is_free(ex, ey, 15.0):
            # Auto-nudge outward along concentric rings until guaranteed unstuck
            fixed = None
            for rad in (12, 24, 38, 54, 72):
                for a in range(0, 360, 30):
                    cx = round(ex + rad * math.cos(math.radians(a)), 1)
                    cy = round(ey + rad * math.sin(math.radians(a)), 1)
                    if point_is_free(cx, cy, 15.0):
                        fixed = [cx, cy]
                        break
                if fixed:
                    break
            if not fixed:
                raise RuntimeError(f"Entrance of {b['name']} cannot be cleared near ({ex},{ey})")
            b['entrance'] = fixed
            nudged += 1

    sx, sy = spawn_pos
    assert point_is_free(sx, sy, 14.0), f'Spawn point trapped at {spawn_pos}'
    print(f'Verified 0 blocked entrances (auto-nudged {nudged}).')

    output = {
        'meta': {
            'width': WORLD_W,
            'height': WORLD_H,
            'scalePxPerMeter': SCALE,
            'latMin': 21.0012,
            'latMax': 21.0080,
            'lonMin': 105.8403,
            'lonMax': 105.8492,
            'spawn': spawn_pos,
        },
        'buildings': buildings,
        'roads': roads,
        'waters': waters,
        'leisures': leisures,
        'trees': trees,
        'outdoorProps': outdoor_props,
        'landmarks': landmarks,
        'surfaces': surfaces,
        'crosswalks': crosswalks,
        'fences': fences,
        'zones': zones,
    }

    out_path = os.path.join('src', 'data', 'hustMapData.json')
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, separators=(',', ':'))

    print(
        f'Built {out_path}: world={WORLD_W}x{WORLD_H}, buildings={len(buildings)} (100% enterable), '
        f'roads={len(roads)}, surfaces={len(surfaces)}, trees={len(trees)}, outdoorProps={len(outdoor_props)}'
    )


if __name__ == '__main__':
    main()
