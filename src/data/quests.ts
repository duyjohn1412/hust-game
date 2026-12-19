import { EasterEggDef, GameItemDef, QuestDef } from '../types/map';

export const GAME_ITEMS: Record<string, GameItemDef> = {
  vo_giai_tich: {
    id: 'vo_giai_tich',
    icon: '📘',
    name: 'Vở Giải tích Thủ khoa K56',
    description: 'Quyển sổ công thức viết tay cực nét tìm thấy ở tầng cao Thư viện TQB, kẹp giấy ký tên "N.V.T - K56 - BK Alumni House".',
  },
  manh_moi_ban_nghieng: {
    id: 'manh_moi_ban_nghieng',
    icon: '🎱',
    name: 'Bằng chứng Bàn nghiêng Phú Kỳ',
    description: 'Ghi chép về bàn số 2 trên tầng 2 Billiards Phú Kỳ bị kê nghiêng mép trái và cây cơ cong của hội Hùng "Rồng".',
  },
  ca_kho_meo: {
    id: 'ca_kho_meo',
    icon: '🐟',
    name: 'Gói Cá khô & Xúc xích',
    description: 'Món khoái khẩu giúp lấy lòng 3 "Hoàng thượng Mèo" quanh Nhà C1, Hồ Tiền và KTX B9.',
  },
  banh_mi_dem: {
    id: 'banh_mi_dem',
    icon: '🥖',
    name: 'Bánh mì nóng Cô Loan',
    description: 'Ổ bánh mì pate chả nóng hổi mua lúc đêm khuya ở góc Trần Đại Nghĩa, tiếp tế cho phòng KTX B9-302.',
  },
  the_sv_roi: {
    id: 'the_sv_roi',
    icon: '🪪',
    name: 'Thẻ Sinh viên nhặt được',
    description: 'Thẻ sinh viên eHUST mang tên Nguyễn Minh Quân (K70 - EE2). Nên mang nộp lại Phòng CTSV (Nhà C1 - Tầng 3).',
  },
  to_cong_thuc_bay: {
    id: 'to_cong_thuc_bay',
    icon: '📄',
    name: 'Tờ Công thức Chuỗi Fourier',
    description: 'Tờ nháp công thức toán học viết tay bay lạc từ giảng đường D3–D5. Đọc giúp thông suốt kiến thức đại cương.',
  },
  hop_dong_co_tro: {
    id: 'hop_dong_co_tro',
    icon: '📑',
    name: 'Ảnh chụp Hợp đồng Cò trọ',
    description: 'Bằng chứng điều khoản bẫy giữ cọc 300k–500k của Lão Tuấn ở đầu ngõ 40 Tạ Quang Bửu.',
  },
  usb_icpc: {
    id: 'usb_icpc',
    icon: '💾',
    name: 'USB Tài liệu ICPC Bách khoa',
    description: 'Bộ test & template thuật toán quý giá do Anh Khoa Grandmaster tặng tại Nhà B1 SoICT.',
  },
};

export const QUESTS: QuestDef[] = [
  {
    id: 'q_tqb_notebook',
    title: 'Truy tìm Vở Giải tích Thủ khoa K56',
    category: 'main',
    giver: 'Bác Hùng (Bảo vệ TQB)',
    summary: 'Tìm quyển vở bí mật kẹt ở kệ sách tầng cao Thư viện Tạ Quang Bửu và quyết định số phận của nó.',
    rewardText: '+150.000đ ~ +200.000đ • +4 Kiến thức • +5 ĐRL • Easter Egg',
    steps: [
      {
        step: 1,
        text: 'Quét QR eHUST vào Thư viện TQB, lên tầng 9–10 kiểm tra kệ sách góc nhìn ra Hồ Tiền.',
        gps: { name: 'Thư viện Tạ Quang Bửu', x: 1925, y: 1980 },
      },
      {
        step: 2,
        text: 'Mang "Vở Giải tích Thủ khoa K56" tới Nhà Cựu sinh viên (BK Alumni House) gặp Anh Tùng K58 — hoặc mang ra tiệm Photo.',
        gps: { name: 'Nhà Cựu sinh viên (BK Alumni House)', x: 1670, y: 1915 },
      },
    ],
  },
  {
    id: 'q_phuky_debt',
    title: 'Giải cứu Kèo Bi-a Độ Phú Kỳ',
    category: 'main',
    giver: 'Nam (Bạn phòng KTX B9-302)',
    summary: 'Tìm bằng chứng mánh khóe của nhóm Hùng "Rồng" và giải vây cho bạn cùng phòng tại 148 Lê Thanh Nghị.',
    rewardText: '+100.000đ ~ +150.000đ • +4 ĐRL • Easter Egg Cơ thủ',
    steps: [
      {
        step: 1,
        text: 'Hỏi thăm Cô Ba Trà Đá (Cổng TĐN) hoặc Anh Thắng quản lý Tầng 1 Phú Kỳ để lấy manh mối bàn nghiêng.',
        gps: { name: 'Billiards Phú Kỳ (148 LTN)', x: 2995, y: 3582 },
      },
      {
        step: 2,
        text: 'Lên Tầng 2 Billiards Phú Kỳ vạch trần Hùng "Rồng" (cần Kiến thức ≥ 4 hoặc bằng chứng) HOẶC thắng trực tiếp 1 ván 8-Ball Pool Tầng 2!',
        gps: { name: 'Tầng 2 Billiards Phú Kỳ', x: 2995, y: 3582 },
      },
    ],
  },
  {
    id: 'q_scam_broker',
    title: 'Vạch mặt Cò trọ Ngõ 40 Tạ Quang Bửu',
    category: 'side',
    giver: 'Huy K71 / Lão Tuấn Cổng B9',
    summary: 'Ngăn chặn chiêu trò gài đặt cọc phòng trọ ma gần Cổng KTX B9 (hoặc nhờ Phòng CTSV C1 đòi lại tiền nếu lỡ dính bẫy).',
    rewardText: '+80.000đ (+hoàn cọc nếu bị lừa) • +6 ĐRL',
    steps: [
      {
        step: 1,
        text: 'Nghe cảnh báo từ Cô Ba Trà Đá (hoặc rèn Kiến thức ≥ 4) rồi đối chất Lão Tuấn "Cò Trọ" trước Cổng KTX B9.',
        gps: { name: 'Cổng KTX B9 (Tạ Quang Bửu)', x: 3495, y: 1095 },
      },
      {
        step: 2,
        text: 'Nếu lỡ bị lừa tiền cọc, mang biên lai lên Phòng CTSV Tòa C1 (Tầng 3) gặp Cô Lan xử lý!',
        gps: { name: 'Tòa nhà C1 (Phòng CTSV)', x: 1455, y: 620 },
      },
    ],
  },
  {
    id: 'q_d3d5_maze',
    title: 'Giải cứu Tân SV Lạc Mê cung D3–D5',
    category: 'side',
    giver: 'Nam K71 (Tầng 2 D3–D5)',
    summary: 'Giúp cậu bạn tân sinh viên đang hoa mắt giữa cụm nhà liên thông D3 – D3-5 – D5 tìm đúng phòng học Giải tích 1.',
    rewardText: '+60.000đ • +2 Kiến thức • +4 ĐRL • Easter Egg',
    steps: [
      {
        step: 1,
        text: 'Vào cụm D3–D5, lên Tầng 2 hỏi Nam K71 đang lạc đường và nhớ đi qua Dãy nối D3-5.',
        gps: { name: 'Giảng đường D3 – D5', x: 2380, y: 2065 },
      },
      {
        step: 2,
        text: 'Lên Tầng 3 gặp Thầy Đạt xác nhận vị trí phòng D3-5-301, rồi quay xuống Tầng 2 báo tin cho Nam K71.',
        gps: { name: 'Giảng đường D3 – D5 (Tầng 2–3)', x: 2380, y: 2065 },
      },
    ],
  },
  {
    id: 'q_night_b9_stealth',
    title: 'Điệp vụ 23h15: Tiếp tế Bánh mì KTX B9',
    category: 'side',
    giver: 'Bạn cùng phòng KTX B9-302',
    summary: 'Sau giờ đóng cổng 23h00, mua bánh mì nóng Cô Loan và chui qua lỗ hổng song sắt B9 an toàn để cứu đói phòng B9-302.',
    rewardText: '+100.000đ • +4 ĐRL • +25 Thể lực • Easter Egg Ninja',
    steps: [
      {
        step: 1,
        text: 'Chọn mốc giờ "23:15 Đêm B9" (hoặc đợi từ 18h–6h), ra góc Cổng Trần Đại Nghĩa mua Bánh mì nóng Cô Loan.',
        gps: { name: 'Xe Bánh mì Cô Loan (Cổng TĐN)', x: 2705, y: 1700 },
      },
      {
        step: 2,
        text: 'Ra Lỗ hổng song sắt sau KTX B9, canh lúc đèn pin bảo vệ quay đi rồi bấm [C] lách qua an toàn.',
        gps: { name: 'Lỗ hổng song sắt KTX B9', x: 3495, y: 715 },
      },
      {
        step: 3,
        text: 'Vào KTX B9 lên Tầng 3 (Phòng B9-302) đưa bánh mì cho bạn cùng phòng!',
        gps: { name: 'KTX B9', x: 3495, y: 977 },
      },
    ],
  },
  {
    id: 'q_soict_bug',
    title: 'Thử thách Debug Huyền thoại SoICT B1',
    category: 'side',
    giver: 'Anh Khoa "ICPC Grandmaster" (Trước Nhà B1)',
    summary: 'Vượt qua 3 câu hỏi Thuật toán – C – Giải tích của đàn anh trước sảnh Nhà B1 Trường CNTT & TT.',
    rewardText: '+200.000đ • +5 Kiến thức • +3 ĐRL • USB ICPC',
    steps: [
      {
        step: 1,
        text: 'Gặp Anh Khoa đứng trước Nhà B1 (SoICT) và nhận lời thách đấu trả lời liên hoàn 3 câu hỏi.',
        gps: { name: 'Nhà B1 (Trường CNTT SoICT)', x: 3405, y: 2197 },
      },
      {
        step: 2,
        text: 'Trả lời chính xác cả 3 câu hỏi về Độ phức tạp, Con trỏ C và Đạo hàm tại chỗ.',
        gps: { name: 'Nhà B1 (Trường CNTT SoICT)', x: 3405, y: 2197 },
      },
    ],
  },
  {
    id: 'q_cat_king',
    title: 'Hoàng thượng Mèo Bách Khoa',
    category: 'secret',
    giver: 'Mèo Mướp C1 / Tin đồn sân trường',
    summary: 'Mua đồ ăn vặt và vỗ béo đủ 3 chú mèo trứ danh ở sân C1, bờ Hồ Tiền và sau KTX B9.',
    rewardText: '+5 ĐRL • +20 Thể lực • Easter Egg Hoàng thượng',
    steps: [
      {
        step: 1,
        text: 'Ghé Circle K Trần Đại Nghĩa hoặc Tạp hóa Cô Hoa mua "Gói Cá khô & Xúc xích" (15.000đ).',
        gps: { name: 'Circle K Trần Đại Nghĩa', x: 2610, y: 3167 },
      },
      {
        step: 2,
        text: 'Cho ăn đủ 3 chú mèo: Mèo Mướp (Sân C1), Mèo Tam Thể (Bờ Hồ Tiền) và Mèo Đen (Khe rào B9).',
        gps: { name: 'Tảng Đá Nhà Nấm (Sân C1)', x: 1455, y: 735 },
      },
    ],
  },
  {
    id: 'q_exam_season',
    title: 'Kỳ Thi Học Kỳ I — Săn Học Bổng Bách Khoa',
    category: 'main',
    giver: 'Hội đồng Thi HUST (Cổng Kỳ Thi [K])',
    summary: 'Hoàn thành 4 học phần đại cương kinh điển: Giải tích 1, Đại số Tuyến tính, Tin học Đại cương & Vật lý Đại cương 1 để xét CPA và nhận Học bổng!',
    rewardText: 'CPA ≥ 3.6: Học bổng +600.000đ & +10 ĐRL (hoặc 200k–400k theo mức CPA)',
    steps: [
      {
        step: 1,
        text: 'Mở Cổng Kỳ Thi [K] (hoặc tới D3–D5, Nhà B1, C10 gặp giảng viên) để dự thi đủ 4 môn học phần.',
        gps: { name: 'Giảng đường D3 – D5 (Phòng thi)', x: 2380, y: 1982 },
      },
      {
        step: 2,
        text: 'Đạt điểm qua môn tất cả 4 học phần (≥ D+) để hoàn tất Học kỳ I và tự động nhận Học bổng Khuyến khích học tập.',
        gps: { name: 'Nhà B1 (SoICT — Thi IT1110)', x: 3405, y: 2197 },
      },
    ],
  },
];

export const EASTER_EGGS: EasterEggDef[] = [
  {
    id: 'ee_parabol_photo',
    icon: '🏛️',
    title: 'Tân SV Chính hiệu Cổng Parabol',
    hint: 'Xem ảnh thực tế [I] tại Cổng Parabol hoặc chụp ảnh kỷ yếu cùng Chị Nhi ở Tảng Đá Nhà Nấm.',
    story: 'Chụp tấm ảnh kỷ niệm dưới mái vòm Parabol lịch sử — biểu tượng tự hào của ĐH Bách khoa Hà Nội từ năm 1956.',
    rewardText: '+2 ĐRL',
  },
  {
    id: 'ee_tqb_k56',
    icon: '📘',
    title: 'Di sản Thủ khoa K56',
    hint: 'Lên tầng 9–10 Thư viện TQB tìm quyển vở Giải tích bí ẩn hoặc hoàn trả nó tại Nhà Cựu sinh viên.',
    story: 'Từng dòng chữ viết tay từ khóa K56 vẫn nằm yên trên kệ sách tầng 9 TQB, tiếp lửa cho thế hệ IT1 K71.',
    rewardText: 'Mở khóa Vở Thủ khoa & Truyền thuyết TQB',
  },
  {
    id: 'ee_ho_tien_midnight',
    icon: '🌙',
    title: 'Truyền thuyết K60 Bờ Hồ Tiền',
    hint: 'Dạo bước quanh bờ Đông Hồ Tiền vào khung giờ 22:00 – 04:59 đêm khuya...',
    story: 'Bóng áo hoodie ngồi bên Hồ Tiền lúc nửa đêm hóa ra là một đàn anh K60 cày luận văn ngủ quên — người nắm giữ mật mã thành lập trường!',
    rewardText: '+3 Kiến thức & Mật mã 1956',
  },
  {
    id: 'ee_cat_emperor',
    icon: '🐱',
    title: 'Con sen của Hoàng thượng Bách Khoa',
    hint: 'Mua cá khô và cho ăn đủ cả 3 chú mèo ở Sân C1, Hồ Tiền và KTX B9.',
    story: 'Cả 3 "đại boss" khuôn viên HUST đã công nhận bạn là người bạn thân thiết nhất khóa K71!',
    rewardText: '+5 ĐRL • Vinh danh Hoàng thượng',
  },
  {
    id: 'ee_b9_ninja',
    icon: '🥷',
    title: 'Ninja Song Sắt 23h15',
    hint: 'Chuyển giờ về 23:15 Đêm B9 rồi dùng [C] lách qua Lỗ hổng song sắt KTX B9 mà không bị ánh đèn pin bảo vệ chiếu trúng.',
    story: 'Một pha căn nhịp đèn pin hoàn hảo đi vào huyền thoại nội trú KTX B9 Bách khoa!',
    rewardText: 'Danh hiệu Ninja KTX B9',
  },
  {
    id: 'ee_phuky_shark',
    icon: '🎱',
    title: 'Cơ thủ Phố Lê Thanh Nghị',
    hint: 'Thắng kèo 8-Ball Pool Tầng 2 Billiards Phú Kỳ hoặc lật tẩy mánh bàn nghiêng của Hùng "Rồng".',
    story: 'Không một bàn bi-a nghiêng hay cây cơ cong nào qua nổi con mắt tính toán góc hình học của dân Bách khoa!',
    rewardText: '+100.000đ • Xóa nợ cho bạn phòng',
  },
  {
    id: 'ee_d3d5_secret',
    icon: '🧭',
    title: 'Bậc thầy Mê cung D3–D5',
    hint: 'Giúp Nam K71 tìm đúng giảng đường giữa cụm nhà D3 – D3-5 – D5.',
    story: 'Bạn đã giải mã hoàn toàn kiến trúc liên thông tầng 2–5 nổi tiếng dễ lạc bậc nhất giảng đường Bách khoa.',
    rewardText: 'La bàn Mê cung D3–D5',
  },
  {
    id: 'ee_konami_hust',
    icon: '🎆',
    title: 'Mật mã Thành lập 1956',
    hint: 'Năm thành lập Trường ĐH Bách khoa Hà Nội là gì? Hãy gõ 4 phím số đó khi đang dạo bước ngoài trời (hoặc hỏi Anh Lâm bên Hồ Tiền)!',
    story: 'Ngày 15/10/1956 — Trường Đại học Bách khoa Hà Nội chính thức thành lập. Một phần quà bí mật dành cho sinh viên nhớ cội nguồn!',
    rewardText: '+195.600đ • +3 ĐRL • Pháo hoa',
  },
  {
    id: 'ee_cpa_40',
    icon: '🎓',
    title: 'Thủ Khoa Tuyệt Đối CPA 4.0',
    hint: 'Đạt điểm A hoặc A+ (4.0) ở cả 4 học phần Kỳ I trong Cổng Kỳ Thi [K].',
    story: 'Bảng điểm toàn A / A+ trên hệ thống QLĐT — niềm mơ ước tối thượng của mọi sinh viên K71 Bách khoa!',
    rewardText: 'CPA 4.00 • Danh hiệu Thủ khoa Kỳ I',
  },
];

export function isHourInRange(hour: number, minH?: number, maxH?: number): boolean {
  if (minH === undefined && maxH === undefined) return true;
  const h = ((hour % 24) + 24) % 24;
  const lo = minH ?? 0;
  const hi = maxH ?? 24;
  if (lo <= hi) {
    return h >= lo && h < hi;
  }
  return h >= lo || h < hi;
}
