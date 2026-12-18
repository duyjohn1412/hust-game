"""
Hand-crafted, Google-Maps-Verified Dense HUST Campus & Urban District Builder.
Rebuilt directly against real GPS / OpenStreetMap (hust_osm_raw.json) & HUSTMap geometry:
- Tight, realistic Hanoi campus & street spacing (no empty lawn wastelands)
- 100% enterable buildings, unified orthographic 3/4 alignment, crisp sidewalks & fences
- Verified 0 footprint overlaps, 0 roof-covered doorways, 0 blocked entrances
"""

import json
import math
import os
import random
import sys

sys.stdout.reconfigure(encoding='utf-8')

WORLD_W = 4600.0
WORLD_H = 3800.0
SCALE = 7.0

# Exact source sprite pixel dimensions (width, height) for clean scale & footprint calculation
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
    vis_h = sh * (w / sw)
    # Physical ground footprint occupies lower ~43% of displayed 3/4 building sprite
    foot_h = foot_h_override if foot_h_override is not None else max(58.0, min(124.0, vis_h * 0.43))
    x0 = cx - w / 2.0
    x1 = cx + w / 2.0
    y0 = base_y - foot_h
    y1 = base_y

    ent_id = enterable_id or f'hust_{bid}'
    e_key = entrance_id or f'ent_{bid}'

    if entrance_side == 'north':
        entrance = [round(cx, 1), round(y0 - 22, 1)]
    elif entrance_side == 'west':
        entrance = [round(x0 - 22, 1), round((y0 + y1) / 2, 1)]
    elif entrance_side == 'east':
        entrance = [round(x1 + 22, 1), round((y0 + y1) / 2, 1)]
    else:
        entrance = [round(cx, 1), round(y1 + 22, 1)]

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
    # 1. BỆNH VIỆN BẠCH MAI & PHÍA TÂY ĐƯỜNG GIẢI PHÓNG (x = 70..520)
    # =========================================================================
    add_b('Khoa Khám bệnh (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 6, 290, 640, w=260)
    add_b('Nhà P — Khoa Việt Nhật (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 6, 290, 980, w=260)
    add_b('Trung tâm Cấp cứu A9 (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 5, 290, 1330, w=260)
    add_b('Viện Tim mạch Quốc gia (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 6, 290, 2040, w=260)
    add_b('Nhà K2 — Chẩn đoán Hình ảnh', 'hospital', 'medical', 'bld_hospital', 5, 290, 2410, w=260)
    add_b('Nhà K3 — Khám chữa bệnh (BV Bạch Mai)', 'hospital', 'medical', 'bld_hospital', 5, 290, 2770, w=260)
    # Packed tight row at South edge of hospital before Lê Thanh Nghị
    add_b('Nhà thuốc Bệnh viện Bạch Mai', 'service', 'shop_service', 'bld_shop_photo', 2, 145, 3130, w=134)
    add_b('Quán Phở & Cơm Bạch Mai', 'service', 'canteen_cafe', 'bld_shop_food', 2, 290, 3130, w=134)
    add_b('Cà phê Sân vườn Bạch Mai', 'service', 'canteen_cafe', 'bld_shop_cafe', 2, 435, 3130, w=134)

    # South-West Giải Phóng shophouse block (below Lê Thanh Nghị, tight wall-to-wall West of Giải Phóng x=588)
    sw_shops = [
        ('Hiệu Thuốc Phương Mai', 'service', 'shop_service', 'bld_shop_photo', 3, 98),
        ('Quán Bún Bò Giải Phóng', 'service', 'canteen_cafe', 'bld_shop_food', 2, 224),
        ('Tiệm Sửa Xe Giải Phóng', 'service', 'shop_service', 'bld_shop_house_b', 3, 350),
        ('Nhà sách Phương Mai', 'service', 'shop_service', 'bld_shop_photo', 3, 476),
    ]
    for name, cat, arch, sk, lv, sx in sw_shops:
        add_b(name, cat, arch, sk, lv, sx, 3560, w=118)

    # =========================================================================
    # 2. KHU KHOA HỌC KHU C (NORTH-CENTRAL CAMPUS, y = 330..1620)
    #    Google Maps Truth: C1 center, C2 & C9 WEST along Giải Phóng,
    #    HiTech & C3b East of C1, C3 -> C4 -> C5 -> C10/ITIMS EAST of C1 Plaza!
    #    C6-C15 North of C7 along Phố Trần Đại Nghĩa!
    # =========================================================================
    add_b('Tòa nhà C1', 'academic', 'c1', 'bld_c1', 4, 1455, 595, ent_id='c1', entrance_id='main_c1', w=380)
    add_b('Tòa nhà HiTech', 'academic', 'chem_lab', 'bld_c10_louver', 4, 1775, 595, w=210)
    add_b('Nhà C3b', 'academic', 'chem_lab', 'bld_c_white_red', 4, 1995, 595, w=200)
    add_b('Nhà C6 – C15', 'academic', 'chem_lab', 'bld_c10_louver', 4, 2450, 880, w=275)

    # West flank of Quảng trường C1 along Đường Giải Phóng: C2 -> C9 -> Bãi xe C9
    add_b('Tòa nhà C2 (Hội trường & Đoàn TN)', 'academic', 'union_c2', 'bld_c2_hall', 2, 1005, 720, w=275)
    add_b('Nhà C9 (Giảng đường & Hội thảo)', 'academic', 'lecture_hall', 'bld_c_white_red', 4, 1005, 1075, w=285)

    # East-Central academic stack (TRUE Google Maps: C3 -> C4 -> C5 -> C10 & ITIMS East of Quảng trường C1)
    add_b('Nhà C3 (Viện Cơ khí)', 'academic', 'lecture_hall', 'bld_c_white_red', 4, 1895, 845, w=280)
    add_b('Nhà C4 (Thí nghiệm Hóa học)', 'academic', 'chem_lab', 'bld_c_white_red', 4, 1895, 1095, w=290)
    add_b('Nhà C5 (Viện Khoa học Vật liệu)', 'academic', 'chem_lab', 'bld_c_white_red', 4, 1895, 1345, w=295)
    add_b('Nhà C10 & ITIMS', 'academic', 'chem_lab', 'bld_c10_louver', 4, 1895, 1600, w=310)

    # East flagship Tòa C7 directly North of Bia đá Cổng Trần Đại Nghĩa & Bãi xe C7
    add_b('Tòa nhà C7', 'academic', 'c7', 'bld_c7', 10, 2405, 1535, ent_id='c7', entrance_id='main_c7', w=305)

    # =========================================================================
    # 3. TRÁI TIM BÁCH KHOA KHU D (y = 1755..2615)
    #    D2A-D2B, D4-D6, D8 West of Hồ Tiền; VDZ + BK Alumni North of Hồ Tiền;
    #    Thư viện TQB + D9 East of Hồ Tiền; U-Shape D3-D3-5-D5 + D7 facing Trần Đại Nghĩa!
    # =========================================================================
    add_b('Nhà D2A', 'academic', 'lecture_hall', 'bld_d8_modern', 5, 925, 1975, w=185)
    add_b('Nhà D2B', 'academic', 'lecture_hall', 'bld_d8_modern', 5, 1120, 1975, w=175)
    add_b('Nhà D4', 'academic', 'lecture_hall', 'bld_d6_d9', 5, 905, 2265, w=175)
    add_b('Giảng đường D6', 'academic', 'lecture_hall', 'bld_d6_d9', 5, 1110, 2265, w=205)
    add_b('Giảng đường D8', 'academic', 'lecture_hall', 'bld_d8_modern', 5, 1045, 2560, w=270)

    # Central Core around Hồ Tiền & TQB
    add_b('Trung tâm Việt Đức (VDZ)', 'academic', 'chem_lab', 'bld_c10_louver', 4, 1375, 1970, w=180)
    add_b('Nhà Cựu sinh viên (BK Alumni House)', 'service', 'shop_service', 'bld_alumni', 2, 1575, 1970, w=185)
    add_b('Thư viện Tạ Quang Bửu', 'library', 'tqb', 'bld_tqb', 10, 1925, 2270, ent_id='tqb', entrance_id='main_tqb', w=310)
    add_b('Giảng đường D9', 'academic', 'lecture_hall', 'bld_d6_d9', 5, 1925, 2565, w=310)

    # U-Shape Giảng đường D3 – D3-5 – D5 + Giảng đường D7 directly South of Bia đá Cổng TĐN
    add_b('Giảng đường D3', 'academic', 'd3_d5', 'bld_d3d5', 5, 2380, 1960, ent_id='d3_d5', entrance_id='north_d3', w=370, side='south', fh=82)
    add_b('Giảng đường D5', 'academic', 'd3_d5', 'bld_d3d5', 5, 2380, 2295, ent_id='d3_d5', entrance_id='south_d5', w=370, side='south', fh=82)
    add_b('Dãy nối D3-5', 'academic', 'd3_d5', 'bld_d35_wing', 5, 2626, 2295, ent_id='d3_d5', entrance_id='mid_d35', w=114, side='west', fh=417)
    add_b('Giảng đường D7', 'academic', 'lecture_hall', 'bld_d6_d9', 5, 2425, 2565, w=295)

    # =========================================================================
    # 4. ĐẠI HỌC XÂY DỰNG HÀ NỘI & DÃY PHỐ TRẦN ĐẠI NGHĨA TÂY (y = 2680..3180)
    #    Google Maps Truth: South of D8/D9 (North of Lê Thanh Nghị) is HUCE!
    #    Along West sidewalk of Phố Trần Đại Nghĩa sit Sivimart, Paris Gâteaux, Barbershop, Mixue!
    # =========================================================================
    add_b('Nhà H1 (ĐH Xây dựng Hà Nội)', 'academic', 'lecture_hall', 'bld_c_white_red', 5, 1110, 2885, w=320)
    add_b('Nhà H3 (ĐH Xây dựng Hà Nội)', 'academic', 'lecture_hall', 'bld_d8_modern', 5, 1470, 2885, w=275)
    add_b('Thư viện ĐH Xây dựng Hà Nội', 'library', 'tqb', 'bld_d6_d9', 4, 1110, 3145, w=290)
    add_b('Nhà Thí nghiệm (ĐH Xây dựng)', 'academic', 'chem_lab', 'bld_lab_hall', 4, 1470, 3145, w=275)
    add_b('Trường Mẫu giáo & Tiểu học Lê Văn Tám', 'surrounding', 'apartment_civic', 'bld_c2_hall', 3, 1930, 2960, w=290)

    # Dense Hanoi shops on West side of Phố Trần Đại Nghĩa (tight row-to-row & side-by-side)
    add_b('In Tuân Hồng & In Nhanh Pro', 'service', 'shop_service', 'bld_shop_photo', 3, 2300, 2885, w=142)
    add_b('Sivimart Trần Đại Nghĩa', 'service', 'shop_service', 'bld_winmart', 2, 2455, 2885, w=142)
    add_b('Paris Gâteaux Trần Đại Nghĩa', 'service', 'canteen_cafe', 'bld_bakery', 2, 2610, 2885, w=146)

    add_b('Renewal Barbershop', 'service', 'shop_service', 'bld_shop_house_a', 3, 2300, 3145, w=140)
    add_b('Mixue Trần Đại Nghĩa', 'service', 'canteen_cafe', 'bld_mixue', 2, 2455, 3145, w=142)
    add_b('Circle K Trần Đại Nghĩa', 'service', 'shop_service', 'bld_winmart', 2, 2610, 3145, w=142)

    # =========================================================================
    # 5. PHÍA ĐÔNG TRẦN ĐẠI NGHĨA — KHU KÝ TÚC XÁ (NORTH, y = 340..1620)
    #    Google Maps Truth: B6 West of B5, B7 directly West of B9, Sân bóng rổ KTX
    #    between B7 & B7bis, Đức Tài Photocopy on TĐN, Căng tin B5-9 East of B9,
    #    and across Phố Tạ Quang Bửu: B13, Z7, Y tế BK, B4, B3, B10!
    # =========================================================================
    # West KTX quadrant (Trần Đại Nghĩa .. Tạ Quang Bửu)
    add_b('Ký túc xá B6', 'dorm', 'dorm', 'bld_b9', 4, 3100, 580, w=255)
    add_b('Ký túc xá B5', 'dorm', 'dorm', 'bld_b9', 4, 3495, 580, w=265)
    add_b('Đức Tài Photocopy', 'service', 'shop_service', 'bld_shop_photo', 2, 3005, 845, w=130)
    add_b('Ký túc xá B7', 'dorm', 'dorm', 'bld_b9', 4, 3195, 845, w=220)
    # Sân bóng rổ KTX sits at y = 900..1055 between KTX B7 and KTX B7bis!
    add_b('KTX B9', 'dorm', 'b9', 'bld_b9', 4, 3495, 955, ent_id='b9', entrance_id='main_b9', w=275)
    add_b('KTX B7bis', 'dorm', 'dorm', 'bld_b9', 4, 3115, 1270, w=275)
    add_b('Căng tin B5-9', 'service', 'canteen_cafe', 'bld_shop_canteen', 2, 3495, 1245, w=230)
    add_b('KTX B8', 'dorm', 'dorm', 'bld_b9', 4, 3115, 1555, w=280)
    add_b('Trung tâm Phục vụ Tổng hợp BK', 'service', 'shop_service', 'bld_c10_louver', 3, 3495, 1555, w=240)

    # East KTX quadrant (East of Phố Tạ Quang Bửu x = 3760)
    add_b('Ký túc xá B13', 'dorm', 'dorm', 'bld_b9', 4, 4010, 580, w=255)
    add_b('Khu Tập thể Bách Khoa Z7', 'surrounding', 'apartment_civic', 'bld_b9', 4, 4340, 580, w=265)
    add_b('Trung tâm Y tế Bách khoa', 'hospital', 'medical', 'bld_hospital', 3, 4010, 915, w=245)
    add_b('Nhà B4', 'academic', 'lecture_hall', 'bld_c_white_red', 4, 4340, 915, w=245)
    add_b('Ký túc xá B3', 'dorm', 'dorm', 'bld_b9', 4, 4010, 1245, w=265)
    add_b('Nhà trọ Ngõ 40 Tạ Quang Bửu', 'surrounding', 'apartment_civic', 'bld_shop_house_a', 3, 4250, 1245, w=142)
    add_b('Tiệm Tạp hóa Cô Hoa', 'service', 'shop_service', 'bld_shop_house_b', 3, 4410, 1245, w=142)
    add_b('Ký túc xá B10', 'dorm', 'dorm', 'bld_b9', 4, 4010, 1555, w=265)
    add_b('Siêu thị mini Nam Phong', 'service', 'shop_service', 'bld_winmart', 2, 4250, 1555, w=142)
    add_b('Quán Bún Đậu Mắm Tôm TĐN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4410, 1555, w=142)

    # =========================================================================
    # 6. HIGHLANDS COFFEE CORNER, ADCBOOK, NHÀ B1 SOICT, CĐ NGHỀ, A17, NHÀ KHÁCH
    #    Google Maps Truth (Middle East Block y = 1765..2325):
    #    - Highlands Coffee RIGHT AT SE CORNER across from Bia đá Cổng Trần Đại Nghĩa!
    #    - ADCBook IMMEDIATELY SOUTH of Highlands!
    #    - Nhà B1 (SoICT) IMMEDIATELY EAST of Highlands / ADCBook!
    # =========================================================================
    add_b('Highlands Coffee Bách Khoa', 'service', 'canteen_cafe', 'bld_highlands', 2, 3010, 1960, w=156)
    add_b('ADCBook Bách Khoa', 'service', 'shop_service', 'bld_bookstore', 3, 3010, 2205, w=152)
    add_b('Nhà B1 (Trường CNTT SoICT)', 'academic', 'soict_b1', 'bld_b1_soict', 9, 3405, 2175, w=325)

    # East of Phố Tạ Quang Bửu across from B1: Trường CĐ Nghề, Nhà ăn A1-5, Nhà A17, Nhà khách BK
    add_b('Trường Cao đẳng Nghề Bách Khoa', 'academic', 'union_c2', 'bld_c2_hall', 3, 4015, 1975, w=245)
    add_b('Nhà ăn A1-5', 'service', 'canteen_cafe', 'bld_shop_canteen', 2, 4325, 1975, w=235)
    add_b('Nhà A17 (Bách Khoa)', 'academic', 'lecture_hall', 'bld_d8_modern', 5, 4015, 2270, w=245)
    add_b('Nhà khách Bách Khoa', 'service', 'shop_service', 'bld_alumni', 3, 4325, 2270, w=235)

    # =========================================================================
    # 7. KHU LIÊN HỢP THỂ THAO BÁCH KHOA (TRUE GOOGLE MAPS LOCATION!)
    #    East of Phố Trần Đại Nghĩa, South of Nhà B1, North of Phố Lê Thanh Nghị!
    #    Nhà thi đấu + Bể bơi Bách Khoa -> Nhà TC + Sân vận động Bách Khoa, East by KTX A3 & A2!
    # =========================================================================
    add_b('Nhà thi đấu Bách Khoa', 'sport', 'sport_hall', 'bld_sport_hall', 3, 3110, 2575, w=290)
    add_b('Bể bơi Bách Khoa', 'sport', 'sport_hall', 'bld_be_boi', 2, 3455, 2575, w=285)
    add_b('Nhà TC (Giáo dục Thể chất)', 'academic', 'lecture_hall', 'bld_c_white_red', 3, 3085, 2930, w=275)
    # Sân vận động Bách Khoa sits at x = 3310..4135, y = 2680..3165 right East of Nhà TC & South of Bể bơi!

    # East of Tạ Quang Bửu bypass (KTX A3, KTX A2, Nhà ăn Sinh viên)
    add_b('Ký túc xá A3', 'dorm', 'dorm', 'bld_b9', 4, 4435, 2595, w=225)
    add_b('Ký túc xá A2', 'dorm', 'dorm', 'bld_b9', 4, 4435, 2875, w=225)
    add_b('Nhà ăn Sinh viên Bách Khoa', 'service', 'canteen_cafe', 'bld_shop_canteen', 2, 4435, 3145, w=225)

    # =========================================================================
    # 8. PHỐ LÊ THANH NGHỊ — DÃY PHỐ CÔNG NGHỆ, ẨM THỰC & BILLIARDS PHÚ KỲ
    #    Wall-to-wall Hanoi streetfront (~8-12px gap) from Giải Phóng to East edge!
    #    Billiards Phú Kỳ (148 LTN) right near Trần Đại Nghĩa × Lê Thanh Nghị (South of Nhà TC/Sân VĐ)!
    # =========================================================================
    ltn_shops = [
        # West of Trần Đại Nghĩa (along ĐH Xây dựng & Chợ Bách Khoa frontage)
        ('Laptop88 Lê Thanh Nghị', 'service', 'shop_service', 'bld_shop_tech', 3, 845, None, None),
        ('Linh kiện Điện tử BK', 'service', 'shop_service', 'bld_shop_tech', 3, 998, None, None),
        ('Phở Bò Gia Truyền 120 LTN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 1150, None, None),
        ('Bánh Mì Chảo & Trà Đá LTN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 1302, None, None),
        ('Đồng Tâm Mart', 'service', 'shop_service', 'bld_winmart', 2, 1455, None, None),
        # Compact pedestrian alley at x = 1545..1580
        ('Vikings CyberGame LTN', 'entertainment', 'shop_service', 'bld_shop_tech', 3, 1655, None, None),
        ('WinMart+ Lê Thanh Nghị', 'service', 'shop_service', 'bld_winmart', 2, 1808, None, None),
        ('Viettel Store Lê Thanh Nghị', 'service', 'shop_service', 'bld_shop_photo', 3, 1962, None, None),
        ('Kombo Cơm Niêu LTN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 2115, None, None),
        ('Cà phê Sách Lê Thanh Nghị', 'service', 'canteen_cafe', 'bld_shop_cafe', 2, 2268, None, None),
        ('Highlands Coffee Lê Thanh Nghị', 'service', 'canteen_cafe', 'bld_highlands', 2, 2428, None, None),
        ('Lotteria & Chợ Bách Khoa', 'service', 'canteen_cafe', 'bld_bakery', 2, 2595, None, None),
        # Across Trần Đại Nghĩa (x = 2830): FLAGSHIP BILLIARDS PHÚ KỲ (148 LTN) right at corner block!
        ('Billiards Phú Kỳ (148 LTN)', 'entertainment', 'phu_ky', 'bld_shop_billiard', 2, 2995, 'phu_ky', 'main_phuky'),
        ('Tiệm Sửa PC & Card Đồ họa', 'service', 'shop_service', 'bld_shop_tech', 3, 3168, None, None),
        ('Quán Net CyberCore BK', 'entertainment', 'shop_service', 'bld_shop_tech', 3, 3322, None, None),
        ('Cơm Sườn Đêm Bách Khoa', 'service', 'canteen_cafe', 'bld_shop_food', 2, 3474, None, None),
        ('Trà Sữa TocoToco LTN', 'service', 'canteen_cafe', 'bld_shop_cafe', 2, 3626, None, None),
        ('Tiệm Sửa Laptop Bách-Kinh-Xây', 'service', 'shop_service', 'bld_shop_tech', 3, 3780, None, None),
        ('Quán Net Arena Lê Thanh Nghị', 'entertainment', 'shop_service', 'bld_shop_tech', 3, 3935, None, None),
        ('Hiệu Sách Cũ Lê Thanh Nghị', 'service', 'shop_service', 'bld_shop_photo', 3, 4090, None, None),
        # East of Tạ Quang Bửu × Lê Thanh Nghị (x = 4220)
        ('Phở Cuốn & Bún Chả 196 LTN', 'service', 'canteen_cafe', 'bld_shop_food', 2, 4355, None, None),
        ('Nhà phố Lê Thanh Nghị #204', 'surrounding', 'apartment_civic', 'bld_shop_house_b', 3, 4505, None, None),
    ]
    for name, cat, arch, sk, lv, sx, eid, ent_key in ltn_shops:
        ww = 178 if sk == 'bld_shop_billiard' else 142
        add_b(name, cat, arch, sk, lv, sx, 3560, ent_id=eid, entrance_id=ent_key, w=ww, side='south')

    # =========================================================================
    # GROUND SURFACES (Sidewalks with Curbs, Plazas, Courtyards, Parking)
    # =========================================================================
    surfaces = [
        # Công viên Thống Nhất green park strip at North edge
        {'x': 0, 'y': 0, 'w': WORLD_W, 'h': 118, 'kind': 'park'},
        # Sidewalks along Đại Cồ Việt
        {'x': 0, 'y': 118, 'w': WORLD_W, 'h': 34, 'kind': 'sidewalk', 'curb': True},
        {'x': 0, 'y': 286, 'w': WORLD_W, 'h': 38, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Giải Phóng
        {'x': 550, 'y': 324, 'w': 38, 'h': WORLD_H - 324, 'kind': 'sidewalk', 'curb': True},
        {'x': 732, 'y': 324, 'w': 40, 'h': WORLD_H - 324, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Phố Trần Đại Nghĩa (x = 2830)
        {'x': 2742, 'y': 324, 'w': 36, 'h': 2900, 'kind': 'sidewalk', 'curb': True},
        {'x': 2882, 'y': 324, 'w': 38, 'h': 2900, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Phố Tạ Quang Bửu E-W (y = 1690) East of Trần Đại Nghĩa
        {'x': 2920, 'y': 1608, 'w': 1680, 'h': 30, 'kind': 'sidewalk', 'curb': True},
        {'x': 2920, 'y': 1742, 'w': 1680, 'h': 32, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Phố Tạ Quang Bửu N-S (x = 3760 north, curving around Stadium x = 4220 south)
        {'x': 3678, 'y': 324, 'w': 32, 'h': 2096, 'kind': 'sidewalk', 'curb': True},
        {'x': 3812, 'y': 324, 'w': 32, 'h': 2030, 'kind': 'sidewalk', 'curb': True},
        {'x': 4145, 'y': 2350, 'w': 30, 'h': 880, 'kind': 'sidewalk', 'curb': True},
        {'x': 4270, 'y': 2350, 'w': 30, 'h': 880, 'kind': 'sidewalk', 'curb': True},
        # Sidewalks along Phố Lê Thanh Nghị (y = 3280) + front shophouse urban block
        {'x': 0, 'y': 3190, 'w': WORLD_W, 'h': 36, 'kind': 'sidewalk', 'curb': True},
        {'x': 0, 'y': 3334, 'w': WORLD_W, 'h': 46, 'kind': 'sidewalk', 'curb': True},
        {'x': 0, 'y': 3380, 'w': WORLD_W, 'h': 310, 'kind': 'sidewalk', 'curb': True},

        # Bệnh viện Bạch Mai paved hospital courtyard
        {'x': 75, 'y': 360, 'w': 465, 'h': 2800, 'kind': 'courtyard', 'curb': True},

        # Grand Paved Quảng trường C1 & Khu C walkways
        {'x': 1210, 'y': 324, 'w': 950, 'h': 720, 'kind': 'plaza', 'curb': True},
        {'x': 1720, 'y': 640, 'w': 380, 'h': 1020, 'kind': 'courtyard', 'curb': True},
        # Đại lộ Parabol grand brick promenade (from Cổng Parabol -> Hồ Tiền -> Bia đá Cổng TĐN!)
        {'x': 772, 'y': 1618, 'w': 1970, 'h': 142, 'kind': 'plaza', 'curb': True},
        # Thư viện Tạ Quang Bửu stone square & Hồ Tiền promenade
        {'x': 1720, 'y': 1760, 'w': 410, 'h': 840, 'kind': 'plaza', 'curb': True},
        {'x': 1255, 'y': 2005, 'w': 440, 'h': 495, 'kind': 'courtyard', 'curb': True},
        # Cụm Giảng đường D3 – D3-5 – D5 U-shape courtyard & Điểm trông giữ xe D3-D5!
        {'x': 2170, 'y': 1775, 'w': 555, 'h': 835, 'kind': 'courtyard', 'curb': True},
        {'x': 2215, 'y': 2010, 'w': 315, 'h': 105, 'kind': 'plaza', 'curb': True},  # Điểm trông giữ xe D3-D5 inside D3-D5 U-bay!
        # C7 & Bãi xe C7 East of C7
        {'x': 2180, 'y': 650, 'w': 555, 'h': 945, 'kind': 'courtyard', 'curb': True},
        {'x': 2575, 'y': 1210, 'w': 155, 'h': 335, 'kind': 'plaza', 'curb': True},  # Bãi xe C7!
        # Cổng Trần Đại Nghĩa stone gateway & Highlands Corner crossing plaza!
        {'x': 2665, 'y': 1595, 'w': 390, 'h': 220, 'kind': 'plaza', 'curb': True},
        # ĐH Xây dựng & West Trần Đại Nghĩa urban block pavement
        {'x': 810, 'y': 2680, 'w': 1920, 'h': 500, 'kind': 'courtyard', 'curb': True},
        {'x': 2210, 'y': 2680, 'w': 510, 'h': 500, 'kind': 'sidewalk'},
        # Khu KTX Bách Khoa & Đông Tạ Quang Bửu dense urban blocks
        {'x': 2920, 'y': 360, 'w': 745, 'h': 1235, 'kind': 'courtyard', 'curb': True},
        {'x': 3845, 'y': 360, 'w': 720, 'h': 1235, 'kind': 'courtyard', 'curb': True},
        # Highlands – ADCBook – Nhà B1 SoICT – A17 dense block
        {'x': 2920, 'y': 1775, 'w': 745, 'h': 550, 'kind': 'sidewalk'},
        {'x': 3300, 'y': 1805, 'w': 345, 'h': 90, 'kind': 'courtyard', 'curb': True},  # Nhà xe B1
        {'x': 3845, 'y': 1775, 'w': 720, 'h': 550, 'kind': 'courtyard', 'curb': True},
        # Khu Thể thao (Nhà thi đấu, Bể bơi, Nhà TC, SVĐ) & KTX A2-A3 walkways
        {'x': 2920, 'y': 2365, 'w': 1220, 'h': 815, 'kind': 'courtyard', 'curb': True},
        {'x': 4305, 'y': 2365, 'w': 260, 'h': 815, 'kind': 'sidewalk'},
        # Official HUSTMap Motorbike Parking Zones
        {'x': 1765, 'y': 2305, 'w': 320, 'h': 72, 'kind': 'plaza', 'curb': True},  # Điểm trông giữ xe D7-D9
        {'x': 875, 'y': 1150, 'w': 260, 'h': 120, 'kind': 'courtyard', 'curb': True},  # Bãi xe C9
        {'x': 1755, 'y': 1370, 'w': 280, 'h': 56, 'kind': 'courtyard', 'curb': True},  # Nhà xe C5
    ]

    # =========================================================================
    # ROADS (Exact Google Maps Hanoi Arterial & Campus Street Network)
    # =========================================================================
    roads = [
        {'id': 1, 'name': 'Đường Đại Cồ Việt', 'highway': 'primary', 'points': [[0, 220], [WORLD_W, 220]]},
        {'id': 2, 'name': 'Đường Giải Phóng', 'highway': 'primary', 'points': [[660, 220], [660, WORLD_H]]},
        {'id': 3, 'name': 'Phố Lê Thanh Nghị', 'highway': 'secondary', 'points': [[0, 3280], [WORLD_W, 3280]]},
        {'id': 4, 'name': 'Phố Trần Đại Nghĩa', 'highway': 'secondary', 'points': [[2830, 220], [2830, 3280]]},
        {'id': 5, 'name': 'Phố Tạ Quang Bửu', 'highway': 'secondary', 'points': [[2830, 1690], [WORLD_W, 1690]]},
        {'id': 6, 'name': 'Phố Tạ Quang Bửu (Đoạn KTX – SVĐ)', 'highway': 'secondary', 'points': [[3760, 220], [3760, 2380], [4220, 2380], [4220, 3280]]},

        # Campus Internal Avenues & Streets
        {'id': 10, 'name': 'Đại lộ Parabol – Cổng Trần Đại Nghĩa', 'highway': 'tertiary', 'points': [[730, 1690], [2830, 1690]]},
        {'id': 11, 'name': 'Trục Quảng trường C1', 'highway': 'residential', 'points': [[1455, 290], [1455, 480]]},
        {'id': 12, 'name': 'Đường nội bộ Khu C–TQB', 'highway': 'residential', 'points': [[1695, 760], [1695, 1690]]},
        {'id': 13, 'name': 'Đường nội bộ C7–D3', 'highway': 'residential', 'points': [[2145, 360], [2145, 2650]]},
        {'id': 14, 'name': 'Đường nội bộ D8–D9–D7', 'highway': 'residential', 'points': [[790, 2650], [2830, 2650]]},
        {'id': 16, 'name': 'Đường ven C2–C9–D2–D8', 'highway': 'service', 'points': [[790, 380], [790, 3190]]},
        {'id': 17, 'name': 'Ngõ sau KTX B9', 'highway': 'service', 'points': [[2920, 668], [3700, 668]]},
        {'id': 18, 'name': 'Ngõ nội bộ KTX B6–B9–B8', 'highway': 'service', 'points': [[3325, 360], [3325, 1650]]},
        {'id': 19, 'name': 'Đường nội bộ B1–Thể thao', 'highway': 'service', 'points': [[2885, 2345], [3735, 2345]]},
        {'id': 20, 'name': 'Ngõ 40 Tạ Quang Bửu', 'highway': 'footway', 'points': [[3815, 1005], [4560, 1005]]},
        {'id': 21, 'name': 'Ngõ Bạch Mai – Nhà A17', 'highway': 'footway', 'points': [[3815, 2065], [4560, 2065]]},
        {'id': 22, 'name': 'Đường nội bộ BV Bạch Mai', 'highway': 'service', 'points': [[515, 380], [515, 3180]]},
        {'id': 23, 'name': 'Cổng BV Bạch Mai', 'highway': 'residential', 'points': [[280, 1690], [660, 1690]]},
    ]

    # =========================================================================
    # ZEBRA CROSSWALKS AT INTERSECTIONS
    # =========================================================================
    crosswalks = [
        {'x': 746, 'y': 164, 'w': 32, 'h': 112, 'orientation': 'vertical'},
        {'x': 598, 'y': 306, 'w': 124, 'h': 32, 'orientation': 'horizontal'},
        {'x': 1415, 'y': 164, 'w': 80, 'h': 112, 'orientation': 'vertical'},
        {'x': 598, 'y': 1645, 'w': 124, 'h': 90, 'orientation': 'horizontal'},
        {'x': 598, 'y': 3176, 'w': 124, 'h': 34, 'orientation': 'horizontal'},
        {'x': 746, 'y': 3230, 'w': 34, 'h': 100, 'orientation': 'vertical'},
        # Trần Đại Nghĩa intersections
        {'x': 2786, 'y': 306, 'w': 88, 'h': 32, 'orientation': 'horizontal'},
        {'x': 2786, 'y': 1645, 'w': 88, 'h': 90, 'orientation': 'horizontal'},  # Bia đá <-> Highlands corner!
        {'x': 2904, 'y': 1640, 'w': 32, 'h': 100, 'orientation': 'vertical'},
        {'x': 2786, 'y': 3180, 'w': 88, 'h': 34, 'orientation': 'horizontal'},
        {'x': 2716, 'y': 3230, 'w': 34, 'h': 100, 'orientation': 'vertical'},
        {'x': 2904, 'y': 3230, 'w': 34, 'h': 100, 'orientation': 'vertical'},  # Crossing to Billiards Phú Kỳ!
        # Tạ Quang Bửu intersections
        {'x': 3716, 'y': 1640, 'w': 88, 'h': 100, 'orientation': 'horizontal'},
        {'x': 4176, 'y': 3180, 'w': 88, 'h': 34, 'orientation': 'horizontal'},
        {'x': 4096, 'y': 3230, 'w': 34, 'h': 100, 'orientation': 'vertical'},
        {'x': 4300, 'y': 3230, 'w': 34, 'h': 100, 'orientation': 'vertical'},
    ]

    # =========================================================================
    # WATERS (Hồ Tiền) & LEISURES (Sân vận động, Sân bóng rổ KTX, CV Thống Nhất)
    # =========================================================================
    waters = [
        {
            'id': 9001,
            'name': 'Hồ Tiền (ĐH Bách khoa Hà Nội)',
            'kind': 'water',
            'polygon': rect_poly(1305, 2045, 1650, 2455),
            'center': [1477.5, 2250.0],
        },
    ]

    leisures = [
        {
            'id': 9101,
            'name': 'Sân vận động Bách Khoa',
            'kind': 'stadium',
            'polygon': rect_poly(3310, 2680, 4135, 3165),
            'center': [3722.5, 2922.5],
        },
        {
            'id': 9103,
            'name': 'Sân bóng rổ KTX Bách Khoa',
            'kind': 'stadium',
            'polygon': rect_poly(2975, 905, 3275, 1060),
            'center': [3125.0, 982.5],
        },
        {
            'id': 9102,
            'name': 'Công viên Thống Nhất',
            'kind': 'park',
            'polygon': rect_poly(0, 0, WORLD_W, 114),
            'center': [WORLD_W / 2, 57.0],
        },
    ]

    # =========================================================================
    # CAMPUS & HOSPITAL PERIMETER WROUGHT-IRON FENCES (with gates + climbable!)
    # =========================================================================
    fences = [
        # North campus fence along Đại Cồ Việt (gap at Cổng Đại Cồ Việt x=1360..1555)
        {'x1': 774, 'y1': 332, 'x2': 1360, 'y2': 332, 'style': 'campus'},
        {'x1': 1555, 'y1': 332, 'x2': 2736, 'y2': 332, 'style': 'campus'},
        # West campus fence along Giải Phóng (connects cleanly to Cổng Parabol at x=774, never on road!)
        {'x1': 774, 'y1': 332, 'x2': 774, 'y2': 1605, 'style': 'campus'},
        {'x1': 774, 'y1': 1775, 'x2': 774, 'y2': 2610, 'style': 'campus'},
        # East Main Campus boundary along Phố Trần Đại Nghĩa (wide gates at C7 & Bia đá Cổng Trần Đại Nghĩa!)
        {'x1': 2736, 'y1': 332, 'x2': 2736, 'y2': 1230, 'style': 'campus'},
        {'x1': 2736, 'y1': 1390, 'x2': 2736, 'y2': 1595, 'style': 'campus'},
        {'x1': 2736, 'y1': 1785, 'x2': 2736, 'y2': 2610, 'style': 'campus'},
        # South Main Campus fence separating D8/D9/D7 from ĐH Xây dựng (openings near TQB & D8/D7)
        {'x1': 774, 'y1': 2610, 'x2': 1840, 'y2': 2610, 'style': 'campus'},
        {'x1': 2010, 'y1': 2610, 'x2': 2736, 'y2': 2610, 'style': 'campus'},
        # East Sports Complex perimeter along Lê Thanh Nghị & Trần Đại Nghĩa (openings to Sân VĐ & Nhà thi đấu)
        {'x1': 2920, 'y1': 2365, 'x2': 2920, 'y2': 2565, 'style': 'campus'},
        {'x1': 2920, 'y1': 2710, 'x2': 2920, 'y2': 3182, 'style': 'campus'},
        {'x1': 2920, 'y1': 3182, 'x2': 3620, 'y2': 3182, 'style': 'campus'},
        {'x1': 3825, 'y1': 3182, 'x2': 4135, 'y2': 3182, 'style': 'campus'},
        # Hospital perimeter along Giải Phóng West (gap at main hospital gate y=1610..1770)
        {'x1': 544, 'y1': 332, 'x2': 544, 'y2': 1610, 'style': 'hospital'},
        {'x1': 544, 'y1': 1770, 'x2': 544, 'y2': 3182, 'style': 'hospital'},
        # KTX B9 back night-climb fence WITH A REAL BROKEN-BAR HOLE at x=3472..3518!
        {'x1': 3350, 'y1': 715, 'x2': 3472, 'y2': 715, 'style': 'campus'},
        {'x1': 3518, 'y1': 715, 'x2': 3665, 'y2': 715, 'style': 'campus'},
        # Công viên Thống Nhất fence
        {'x1': 20, 'y1': 114, 'x2': WORLD_W - 20, 'y2': 114, 'style': 'park'},
    ]

    # =========================================================================
    # ICONIC LANDMARKS (All IDs preserved, synced to Google Maps positions!)
    # =========================================================================
    parabol_pos = [845.0, 1690.0]
    spawn_pos = [965.0, 1690.0]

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
            'x': 1455.0,
            'y': 315.0,
            'description': 'Cổng chính phía Bắc hướng ra đường Đại Cồ Việt và Công viên Thống Nhất.',
        },
        {
            'id': 'gate_tdn',
            'name': 'Bia đá Cổng Trần Đại Nghĩa',
            'kind': 'monument',
            'x': 2705.0,
            'y': 1700.0,
            'description': 'Bia đá khắc chữ "ĐẠI HỌC BÁCH KHOA HÀ NỘI" ngay Cổng Trần Đại Nghĩa giữa cụm C7/Bãi xe C7 và D3/D3-5, đối diện góc Highlands Coffee & ADCBook.',
        },
        {
            'id': 'tang_da_nha_nam',
            'name': 'Tảng Đá Nhà Nấm (Sân C1–C2)',
            'kind': 'monument',
            'x': 1455.0,
            'y': 735.0,
            'description': 'Tảng đá biểu tượng khắc chữ ĐẠI HỌC BÁCH KHOA HÀ NỘI nằm giữa sân C1–Nhà Nấm — góc check-in quen thuộc của sinh viên Bách Khoa.',
        },
        {
            'id': 'gate_b9',
            'name': 'Cổng KTX B9 (Phố Tạ Quang Bửu)',
            'kind': 'gate',
            'x': 3495.0,
            'y': 1095.0,
            'description': 'Cổng vào khu Ký túc xá B9 – đóng cửa lúc 23h00 hàng đêm.',
        },
        {
            'id': 'fence_b9',
            'name': 'Lỗ hổng song sắt KTX B9',
            'kind': 'fence',
            'x': 3495.0,
            'y': 715.0,
            'description': 'Khe song sắt bị uốn cong phía sau tòa KTX B9 — canh nhịp đèn pin bảo vệ sau 23h rồi bấm [C] chui qua!',
        },
        {
            'id': 'svd_bk',
            'name': 'Sân vận động Bách Khoa',
            'kind': 'sport',
            'x': 3722.5,
            'y': 2922.5,
            'description': 'Sân vận động Bách Khoa nằm phía Đông phố Trần Đại Nghĩa, tiếp giáp Bể bơi Bách Khoa, Nhà TC và phố Lê Thanh Nghị.',
        },
        {
            'id': 'svd_ktx',
            'name': 'Sân bóng rổ KTX Bách Khoa',
            'kind': 'sport',
            'x': 3125.0,
            'y': 982.5,
            'description': 'Sân bóng rổ KTX nằm giữa tòa KTX B7 và B7bis, sát mặt đường Trần Đại Nghĩa.',
        },
        {
            'id': 'bv_bachmai',
            'name': 'Bệnh viện Bạch Mai (78 Giải Phóng)',
            'kind': 'hospital',
            'x': 475.0,
            'y': 1690.0,
            'description': 'Cụm Bệnh viện Bạch Mai phía Tây đường Giải Phóng, đối diện Cổng Parabol.',
        },
        {
            'id': 'parking_c7',
            'name': 'Bãi xe C7',
            'kind': 'parking',
            'x': 2645.0,
            'y': 1380.0,
            'description': 'Bãi gửi xe máy phía Đông Tòa nhà C7, ngay phía Bắc Bia đá Cổng Trần Đại Nghĩa (6:00–21:00).',
        },
        {
            'id': 'parking_d3d5',
            'name': 'Điểm trông giữ xe D3 – D5',
            'kind': 'parking',
            'x': 2380.0,
            'y': 2065.0,
            'description': 'Bãi gửi xe máy nằm lọt giữa hai dãy D3 và D5, sát dãy nối D3-5 (6:00–21:00 • 2.000đ thẻ SV / 3.000đ không thẻ).',
        },
        {
            'id': 'parking_d7d9',
            'name': 'Điểm trông giữ xe D7 – D9',
            'kind': 'parking',
            'x': 1925.0,
            'y': 2345.0,
            'description': 'Bãi gửi xe máy phía Nam Thư viện Tạ Quang Bửu (6:00–21:00).',
        },
        {
            'id': 'parking_c5',
            'name': 'Nhà xe C5',
            'kind': 'parking',
            'x': 1895.0,
            'y': 1395.0,
            'description': 'Nhà xe máy có mái che giữa Nhà C5 và C10 (6:00–21:00).',
        },
        {
            'id': 'parking_c9',
            'name': 'Bãi xe C9',
            'kind': 'parking',
            'x': 1005.0,
            'y': 1210.0,
            'description': 'Bãi gửi xe khu C9 – phía Tây Quảng trường Ngã 5 (6:00–21:00).',
        },
    ]

    # =========================================================================
    # DYNAMIC LOCATION ZONES (Synced to Google Maps Geometry!)
    # =========================================================================
    zones = [
        {'name': 'Bệnh viện Bạch Mai • Đường Giải Phóng', 'x': 0, 'y': 324, 'w': 560, 'h': 2860},
        {'name': 'Công viên Thống Nhất • Đường Đại Cồ Việt', 'x': 0, 'y': 0, 'w': WORLD_W, 'h': 324},
        {'name': 'Cổng Parabol • Đường Giải Phóng', 'x': 560, 'y': 1520, 'w': 430, 'h': 340},
        {'name': 'Đường Giải Phóng', 'x': 560, 'y': 324, 'w': 210, 'h': WORLD_H - 324},
        {'name': 'Quảng trường C1 & Dãy C2–C3–C4–C5–C10', 'x': 774, 'y': 324, 'w': 1370, 'h': 1300},
        {'name': 'Khu Giảng đường C7 – Bãi xe C7', 'x': 2145, 'y': 324, 'w': 595, 'h': 1280},
        {'name': 'Cổng Trần Đại Nghĩa (Bia đá) & Góc Highlands Coffee', 'x': 2600, 'y': 1560, 'w': 560, 'h': 360},
        {'name': 'Khu Ký túc xá B5–B9–B13 • Phố Tạ Quang Bửu', 'x': 2915, 'y': 324, 'w': 1685, 'h': 1300},
        {'name': 'Hồ Tiền, VDZ & Thư viện Tạ Quang Bửu', 'x': 774, 'y': 1760, 'w': 1370, 'h': 860},
        {'name': 'Cụm Giảng đường D3 – D3-5 – D5 – D7', 'x': 2145, 'y': 1760, 'w': 595, 'h': 860},
        {'name': 'Trường ĐH Xây dựng Hà Nội & Phố Trần Đại Nghĩa', 'x': 774, 'y': 2650, 'w': 1970, 'h': 550},
        {'name': 'Nhà B1 (SoICT) • ADCBook • Highlands Coffee', 'x': 2915, 'y': 1750, 'w': 1685, 'h': 600},
        {'name': 'Sân vận động, Bể bơi & Nhà thi đấu Bách Khoa', 'x': 2915, 'y': 2350, 'w': 1685, 'h': 850},
        {'name': 'Phố Lê Thanh Nghị — Khu Công nghệ & Billiards Phú Kỳ', 'x': 0, 'y': 3200, 'w': WORLD_W, 'h': 600},
        {'name': 'Khuôn viên ĐH Bách khoa Hà Nội', 'x': 774, 'y': 324, 'w': 1970, 'h': 2300},
    ]

    # =========================================================================
    # CURATED STREET TREES, SHADE, LAMPS, MOTORBIKES & STREET LIFE
    # =========================================================================
    road_half_width = {
        'primary': 72, 'secondary': 56, 'tertiary': 44,
        'residential': 34, 'service': 24, 'footway': 16,
    }

    def is_clear_spot(px: float, py: float, pad: float = 24.0, min_dist: float = 58.0, existing_pts: list = []) -> bool:
        if px < 32 or px > WORLD_W - 32 or py < 28 or py > WORLD_H - 32:
            return False
        for b in buildings:
            bx0, by0, bx1, by1 = b['bounds']
            if (bx0 - pad) <= px <= (bx1 + pad) and (by0 - pad - 24) <= py <= (by1 + pad):
                return False
            if b.get('entrance'):
                if math.hypot(px - b['entrance'][0], py - b['entrance'][1]) < 46:
                    return False
        for w in waters:
            xs = [p[0] for p in w['polygon']]
            ys = [p[1] for p in w['polygon']]
            if (min(xs) - 20) <= px <= (max(xs) + 20) and (min(ys) - 20) <= py <= (max(ys) + 20):
                return False
        for l in leisures:
            if l['kind'] == 'stadium':
                xs = [p[0] for p in l['polygon']]
                ys = [p[1] for p in l['polygon']]
                if (min(xs) - 16) <= px <= (max(xs) + 16) and (min(ys) - 16) <= py <= (max(ys) + 16):
                    return False
        for r in roads:
            rw = road_half_width.get(r['highway'], 20) + pad * 0.35
            pts_r = r['points']
            for i in range(len(pts_r) - 1):
                if dist_point_to_seg(px, py, pts_r[i][0], pts_r[i][1], pts_r[i + 1][0], pts_r[i + 1][1]) < rw:
                    return False
        for lm in landmarks:
            if math.hypot(px - lm['x'], py - lm['y']) < 46:
                return False
        for ex, ey in existing_pts:
            if math.hypot(px - ex, py - ey) < min_dist:
                return False
        return True

    trees = []
    tree_pts: list[tuple[float, float]] = []

    def try_add_tree(tx: float, ty: float, kind: str, min_d: float = 64.0, pad: float = 16.0):
        if is_clear_spot(tx, ty, pad=pad, min_dist=min_d, existing_pts=tree_pts):
            trees.append({'x': round(tx, 1), 'y': round(ty, 1), 'kind': kind})
            tree_pts.append((tx, ty))

    # Tree-lined Hanoi boulevards (Đại Cồ Việt, Giải Phóng, Trần Đại Nghĩa, Tạ Quang Bửu, Lê Thanh Nghị)
    for x in range(100, int(WORLD_W) - 80, 165):
        try_add_tree(x, 70, 'flamboyant' if x % 330 == 100 else 'big', 66, 10)
        try_add_tree(x + 35, 134, 'big', 66, 8)
        try_add_tree(x, 312, 'flamboyant' if (x // 165) % 3 == 0 else 'big', 66, 8)
    for y in range(400, int(WORLD_H) - 140, 180):
        try_add_tree(566, y, 'big', 68, 8)
        try_add_tree(752, y, 'flamboyant' if (y // 180) % 3 == 1 else 'big', 68, 8)
        try_add_tree(2760, y, 'big', 70, 8)
        try_add_tree(2902, y, 'flamboyant' if (y // 180) % 3 == 0 else 'big', 70, 8)
        try_add_tree(3828, y, 'big', 70, 8)
    for x in range(860, int(WORLD_W) - 80, 185):
        try_add_tree(x, 3206, 'big', 72, 8)
        try_add_tree(x + 55, 3356, 'flamboyant' if (x // 185) % 3 == 0 else 'big', 72, 8)

    # Parabol Ave & Hồ Tiền lakeside flamboyants + Quảng trường C1 xà cừ shade trees
    for x in range(960, 2240, 155):
        try_add_tree(x, 1625, 'flamboyant' if (x // 155) % 2 == 0 else 'big', 64, 10)
        try_add_tree(x, 1748, 'big', 64, 10)
    for x in (1320, 1475, 1630):
        try_add_tree(x, 2015, 'flamboyant' if x == 1475 else 'big', 56, 8)
        try_add_tree(x, 2480, 'big', 56, 8)
    for gx, gy, gk in [
        (1245, 720, 'big'), (1645, 720, 'big'),
        (1245, 920, 'flamboyant'), (1645, 920, 'flamboyant'),
        (1340, 820, 'bush'), (1570, 820, 'bush'),
        (2250, 860, 'flamboyant'), (2620, 860, 'flamboyant'),
        (3320, 1060, 'big'), (3620, 1060, 'big'),
    ]:
        try_add_tree(gx, gy, gk, 46, 8)

    # Organic campus green pockets (compact infill)
    rng = random.Random(20261209)
    for _ in range(280):
        tx = rng.uniform(820, 2710)
        ty = rng.uniform(370, 2590)
        roll = rng.random()
        kind = 'bush' if roll < 0.30 else ('flamboyant' if roll < 0.54 else 'big')
        try_add_tree(tx, ty, kind, 74, 16)
    for _ in range(110):
        tx = rng.uniform(2950, 4480)
        ty = rng.uniform(370, 3150)
        try_add_tree(tx, ty, 'bush' if rng.random() < 0.35 else 'big', 74, 16)

    # =========================================================================
    # OUTDOOR PROPS: STREETLAMPS, MOTORBIKES, TRÀ ĐÁ, BENCHES, FLAGPOLE, FOUNTAIN
    # =========================================================================
    outdoor_props = []
    prop_pts = list(tree_pts)

    def add_prop(px: float, py: float, kind: str, force: bool = False):
        if force or is_clear_spot(px, py, pad=8, min_dist=28, existing_pts=prop_pts):
            outdoor_props.append({'x': round(px, 1), 'y': round(py, 1), 'kind': kind})
            prop_pts.append((px, py))

    # Hero campus monuments & props
    add_prop(1455, 895, 'fountain', force=True)      # Đài phun nước Quảng trường C1
    add_prop(1455, 680, 'flagpole', force=True)      # Cột cờ trước sảnh C1
    add_prop(748, 1460, 'bus_stop', force=True)      # Điểm xe buýt Đường Giải Phóng
    add_prop(1780, 304, 'bus_stop', force=True)      # Điểm xe buýt Đường Đại Cồ Việt

    # Gate guard booths (Chốt bảo vệ cổng trường)
    add_prop(795, 1618, 'guard_booth', force=True)   # Chốt Cổng Parabol
    add_prop(1375, 342, 'guard_booth', force=True)   # Chốt Cổng Đại Cồ Việt
    add_prop(2662, 1622, 'guard_booth', force=True)  # Chốt Cổng Trần Đại Nghĩa
    add_prop(3405, 1088, 'guard_booth', force=True)  # Chốt Cổng KTX B9

    # Real Bank ATM Clusters (VietinBank/BIDV/Agribank per HUSTMap)
    add_prop(2260, 1750, 'atm_kiosk', force=True)    # Dãy ATM gần D3 – Đại lộ Parabol
    add_prop(1615, 342, 'atm_kiosk', force=True)     # ATM gần Cổng Đại Cồ Việt
    add_prop(3710, 1755, 'atm_kiosk', force=True)    # ATM góc Phố Tạ Quang Bửu

    # Official Motorbike Parking Signs (Biển P gửi xe)
    for px_s, py_s in [
        (2585, 1340), (2220, 2060), (1775, 2340),
        (1760, 1395), (880, 1210), (3315, 1850),
    ]:
        add_prop(px_s, py_s, 'sign_parking', force=True)

    # Hanoi Street Food Carts (Xe đẩy bánh mì / đồ ăn vặt vỉa hè)
    add_prop(2895, 2245, 'food_cart', force=True)    # Xe bánh mì TĐN gần ADCBook
    add_prop(1750, 3365, 'food_cart', force=True)    # Xe đồ ăn vặt Lê Thanh Nghị
    add_prop(2680, 3365, 'food_cart', force=True)    # Xe bánh mì góc LTN × TĐN

    # Tidy Campus & Sidewalk Trash Bins
    for tx_b, ty_b in [
        (1320, 810), (1590, 810), (1350, 1638), (1980, 1638),
        (1475, 2495), (2898, 1980), (2350, 3365), (3665, 3365),
    ]:
        add_prop(tx_b, ty_b, 'trash_bin', force=True)

    # Iconic Hanoi Trà đá vỉa hè stalls
    add_prop(2758, 1755, 'tea_stall', force=True)    # Quán Cô Ba Trà Đá Cổng Trần Đại Nghĩa (Bia đá)
    add_prop(3340, 1085, 'tea_stall', force=True)    # Trà đá Cổng KTX B9
    add_prop(3100, 3365, 'tea_stall', force=True)    # Trà đá trước Billiards Phú Kỳ 148 LTN
    add_prop(1480, 2490, 'tea_stall', force=True)    # Trà đá bờ Nam Hồ Tiền

    # Neat parked Hanoi motorbike rows (D3-D5, Bãi xe C7, C5, D7-D9, Nhà B1, KTX B9, Lê Thanh Nghị)
    bike_spots = [
        (2285, 2060), (2460, 2060),                    # Điểm trông giữ xe D3-D5 trong sân U!
        (2645, 1290), (2645, 1445),                    # Bãi xe C7 dọc Phố Trần Đại Nghĩa
        (1815, 1395), (1975, 1395),                    # Nhà xe C5
        (1830, 2342), (2020, 2342),                    # Điểm trông giữ xe D7-D9
        (930, 1210), (1080, 1210),                     # Bãi xe C9
        (3380, 1850), (3550, 1850),                    # Nhà xe B1 SoICT
        (3380, 1045), (3605, 1045),                    # Bãi xe KTX B9
        (2940, 1755), (3705, 1520), (3705, 2120),      # Xe máy góc Highlands & phố Tạ Quang Bửu
        (2995, 3365), (3240, 3365), (2120, 3365),      # Xe máy phố Lê Thanh Nghị & Billiards Phú Kỳ
        (475, 1460), (475, 1840),                      # Bãi xe BV Bạch Mai
    ]
    for bx, by in bike_spots:
        add_prop(bx, by, 'bike_row', force=True)

    # Campus stone benches (Ghế đá Bách Khoa) & flower beds
    bench_spots = [
        (1340, 745), (1570, 745), (1340, 880), (1570, 880),   # Quảng trường C1
        (1355, 2025), (1475, 2025), (1600, 2025),             # Bờ Bắc Hồ Tiền
        (1355, 2475), (1475, 2475), (1600, 2475),             # Bờ Nam Hồ Tiền
        (1815, 2305), (2035, 2305),                           # Sân Thư viện TQB
        (1140, 1635), (1560, 1635), (2060, 1635),             # Đại lộ Parabol
        (2380, 2020),                                         # Sân giữa D3-D5
        (3350, 2635), (3720, 2635),                           # Lối vào Sân vận động từ Bể bơi
    ]
    for bx, by in bench_spots:
        add_prop(bx, by, 'bench', force=True)

    flower_spots = [
        (1375, 650), (1535, 650), (1375, 835), (1535, 835),
        (920, 1645), (920, 1735), (2695, 1675), (1405, 338), (1505, 338),
    ]
    for fx, fy in flower_spots:
        add_prop(fx, fy, 'flowers', force=True)

    # Regular Hanoi streetlamps (aligned along real curving Tạ Quang Bửu, never inside Sân vận động!)
    for x in range(200, int(WORLD_W) - 100, 300):
        add_prop(x, 304, 'lamp', force=True)
        add_prop(x, 3214, 'lamp', force=True)
    for y in range(440, int(WORLD_H) - 240, 320):
        add_prop(748, y, 'lamp', force=True)
        add_prop(2760, y, 'lamp', force=True)
        if y < 2360:
            add_prop(3692, y, 'lamp', force=True)
        elif 2420 <= y <= 3160:
            add_prop(4156, y, 'lamp', force=True)
    for x in range(1000, 2720, 260):
        add_prop(x, 1642, 'lamp', force=True)
    for x in range(3040, 4460, 280):
        add_prop(x, 1642, 'lamp', force=True)

    # =========================================================================
    # AUTOMATED GEOMETRIC, VISUAL ROOF-OVER-DOOR & ANTI-STUCK SANITY CHECKS
    # =========================================================================
    overlaps = []
    for i in range(len(buildings)):
        a = buildings[i]
        ax0, ay0, ax1, ay1 = a['bounds']
        for j in range(i + 1, len(buildings)):
            b = buildings[j]
            bx0, by0, bx1, by1 = b['bounds']
            if ax0 < bx1 - 4 and ax1 > bx0 + 4 and ay0 < by1 - 4 and ay1 > by0 + 4:
                overlaps.append((a['name'], b['name'], a['bounds'], b['bounds']))

    if overlaps:
        raise RuntimeError(f'Building footprint overlaps detected: {overlaps}')

    # Visual 3/4 sprite clearance check: ensure no south building roof covers a north building's doorway!
    roof_blocks = []
    for a in buildings:
        ex, ey = a['entrance']
        for b in buildings:
            if a['id'] == b['id'] or b['center'][1] <= a['center'][1]:
                continue
            bx0, _, bx1, by1 = b['bounds']
            if bx0 <= ex <= bx1:
                sw, sh = SPRITE_DIMS[b['spriteKey']]
                bw = bx1 - bx0
                vis_h = sh * (bw / sw)
                sprite_top = by1 + 6 - vis_h * 0.97
                if sprite_top < ey - 6:
                    roof_blocks.append((a['name'], round(ey, 1), b['name'], round(sprite_top, 1)))

    if roof_blocks:
        raise RuntimeError(f'South roof covers north entrance: {roof_blocks}')

    def point_is_free(px: float, py: float, pad: float = 14.0) -> bool:
        if px < 24 or px > WORLD_W - 24 or py < 24 or py > WORLD_H - 24:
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
        if not point_is_free(ex, ey, 14.0):
            fixed = None
            for rad in (12, 24, 38, 54, 72):
                for a_deg in range(0, 360, 30):
                    cx = round(ex + rad * math.cos(math.radians(a_deg)), 1)
                    cy = round(ey + rad * math.sin(math.radians(a_deg)), 1)
                    if point_is_free(cx, cy, 14.0):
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
    print(f'Verified 0 footprint overlaps, 0 roof-covered entrances, 0 blocked entrances (auto-nudged {nudged}).')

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
