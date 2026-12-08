import { BuildingFeature, LandmarkPoint, PlaceInfoEntry } from '../types/map';

const LANDMARK_INFO: Record<string, PlaceInfoEntry> = {
  gate_tdn: {
    id: 'gate_tdn',
    title: 'Bia đá Cổng Trần Đại Nghĩa',
    subtitle: 'Lối vào phía Đông • Phố Trần Đại Nghĩa',
    category: 'Cổng & Biểu tượng HUST',
    photoUrl: '/assets/photos/photo_tdn_stone.jpg',
    gallery: [
      {
        url: '/assets/photos/photo_tdn_stone.jpg',
        caption: 'Bia đá ốp gạch kem khắc chữ "ĐẠI HỌC BÁCH KHOA HÀ NỘI" cùng bồn hoa tại Cổng Trần Đại Nghĩa.',
      },
      {
        url: '/assets/photos/hustmap/hm_D3.jpg',
        caption: 'Sân Giảng đường D3 và điểm trông giữ xe D3–D5 ngay bên trong cổng.',
      },
    ],
    photoCredit: 'Ảnh thực tế do bạn cung cấp & HUSTMap',
    address: 'Cổng Trần Đại Nghĩa, phường Bách Khoa, quận Hai Bà Trưng, Hà Nội',
    hours: 'Mở cửa hàng ngày • Khu vực sầm uất 06:30 – 22:30',
    description:
      'Bức tường bia đá kem khắc chữ ĐẠI HỌC BÁCH KHOA HÀ NỘI nằm ngay Cổng Trần Đại Nghĩa — kề sát dãy D3-5 / D5 và Điểm trông giữ xe D3–D5, băng qua vạch kẻ đường là gặp ngay góc quán Highlands Coffee, ADCBook và Mixue.',
    facts: [
      'Ngay bên trong cổng là Điểm trông giữ xe D3–D5 nằm giữa hai dãy D3 và D5 song song.',
      'Ngay phía trước bia đá qua ngã tư Trần Đại Nghĩa – Tạ Quang Bửu là góc Highlands Coffee Bách Khoa.',
      'Quảng trường Trần Đại Nghĩa mới được cải tạo khang trang kết nối thẳng tới khu giảng đường D3–D9.',
    ],
    relatedPlaces: ['Highlands Coffee Bách Khoa', 'Giảng đường D5', 'Giảng đường D3', 'Điểm trông giữ xe D3-D5'],
  },
  tang_da_nha_nam: {
    id: 'tang_da_nha_nam',
    title: 'Tảng Đá Nhà Nấm (Sân C1–C2)',
    subtitle: 'Biểu tượng check-in Quảng trường C1–C2',
    category: 'Cổng & Biểu tượng HUST',
    photoUrl: '/assets/photos/photo_tang_da_c1.jpg',
    gallery: [
      {
        url: '/assets/photos/photo_tang_da_c1.jpg',
        caption: 'Tảng đá khắc chữ "ĐẠI HỌC BÁCH KHOA HÀ NỘI" nhìn thẳng vào Tòa nhà C1.',
      },
      {
        url: '/assets/photos/photo_tang_da.jpg',
        caption: 'Góc nhìn toàn cảnh thảm cỏ và ghế đá xung quanh Tảng đá Nhà Nấm.',
      },
    ],
    photoCredit: 'Wikimedia Commons',
    address: 'Quảng trường C1–C2, trung tâm khuôn viên ĐH Bách khoa Hà Nội',
    hours: 'Mở cửa tự do 24/7 trong khuôn viên trường',
    description:
      'Khối đá tự nhiên nguyên khối đặt trên thảm cỏ trung tâm trước sảnh C1 và khu Nhà Nấm. Đây là điểm chụp ảnh kỷ yếu, khai giảng và check-in truyền thống của nhiều thế hệ sinh viên HUST.',
    facts: [
      'Khắc nổi dòng chữ "ĐẠI HỌC BÁCH KHOA HÀ NỘI — HANOI UNIVERSITY OF SCIENCE AND TECHNOLOGY".',
      'Phía sau là mặt tiền hoa gió đặc trưng của Tòa nhà C1 và cột cờ Quảng trường.',
      'Xung quanh có nhiều hàng ghế đá dưới tán xà cừ cổ thụ.',
    ],
    relatedPlaces: ['Tòa nhà C1', 'Tòa nhà C2 (Hội trường & Đoàn TN)'],
  },
  gate_parabol: {
    id: 'gate_parabol',
    title: 'Cổng Parabol (Đường Giải Phóng)',
    subtitle: 'Số 1 Đại Cồ Việt / Mặt đường Giải Phóng',
    category: 'Cổng & Biểu tượng HUST',
    address: 'Mặt đường Giải Phóng, phường Bách Khoa, Hai Bà Trưng, Hà Nội',
    hours: 'Mở cửa 05:30 – 23:00 hàng ngày',
    description:
      'Cổng vòm parabol bê tông trắng – đỏ mang tính biểu tượng từ năm 1965 (được di dời lùi khoảng 20m vào khuôn viên tháng 12/2026 để mở rộng đường Giải Phóng), đối diện Bệnh viện Bạch Mai. Điểm xuất phát quen thuộc của tân sinh viên IT1.',
    facts: [
      'Kiến trúc vòm parabol lịch sử gắn liền với hình ảnh ĐH Bách khoa Hà Nội suốt hơn 60 năm.',
      'Từ cổng đi thẳng vào trục Đại lộ Parabol hướng tới Hồ Tiền, Thư viện TQB và Quảng trường C1.',
      'Ngay cổng có đội Sinh viên Tình nguyện (SVTN) áo xanh hỗ trợ chỉ đường ngày nhập học.',
    ],
    relatedPlaces: ['Tòa nhà C1', 'Nhà C9', 'Nhà C10', 'BV Bạch Mai'],
    missingPhotoHint:
      'Chưa có ảnh chụp mặt tiền Cổng Parabol rõ nét. Khi đi ngang đường Giải Phóng bạn có thể chụp chính diện vòm Parabol để bổ sung (public/assets/photos/photo_parabol.jpg).',
  },
  gate_dcv: {
    id: 'gate_dcv',
    title: 'Cổng Đại Cồ Việt (Số 1 Đại Cồ Việt)',
    subtitle: 'Cổng chính phía Bắc hướng Công viên Thống Nhất',
    category: 'Cổng & Biểu tượng HUST',
    photoUrl: '/assets/photos/hustmap/hm_C1.jpg',
    gallery: [
      {
        url: '/assets/photos/hustmap/hm_C1.jpg',
        caption: 'Tòa nhà C1 rực rỡ nhìn từ trục Cổng Số 1 Đại Cồ Việt (HUSTMap).',
      },
      {
        url: '/assets/photos/photo_hust_03.jpg',
        caption: 'Trục đường rợp bóng cây cổ thụ nối từ cổng Đại Cồ Việt vào Quảng trường C1.',
      },
    ],
    photoCredit: 'HUSTMap & Wikimedia Commons',
    address: 'Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội',
    hours: '05:30 – 22:30',
    description:
      'Cổng chính thức gắn địa chỉ Số 1 Đại Cồ Việt danh tiếng của ĐH Bách khoa Hà Nội, dẫn thẳng qua quảng trường cây xanh tới sảnh Tòa nhà C1 và Hội trường C2.',
    facts: [
      'Đối diện sang đường là Công viên Thống Nhất.',
      'Hai bên lối vào có Nhà Cựu sinh viên (BK Alumni House) và Nhà Khách Bách Khoa.',
    ],
    relatedPlaces: ['Tòa nhà C1', 'Nhà Cựu sinh viên (BK Alumni House)'],
  },
  gate_b9: {
    id: 'gate_b9',
    title: 'Cổng Ký túc xá B9 (Phố Tạ Quang Bửu)',
    subtitle: 'Cổng khu nội trú sinh viên KTX Bách Khoa',
    category: 'Ký túc xá & An ninh đêm',
    photoUrl: '/assets/photos/hustmap/hm_KTX.jpg',
    photoCredit: 'HUSTMap',
    address: 'Khu KTX Bách Khoa, phố Tạ Quang Bửu',
    hours: 'Đóng cổng kiểm soát ban đêm lúc 23:00',
    description:
      'Cổng chính ra vào cụm KTX B9–B10 hướng phố Tạ Quang Bửu. Sau 23h00 bảo vệ trực chốt chặt và ghi nhận sinh viên về muộn.',
    facts: [
      'Dùng nút [23:15 Đêm B9] ở góc trên bên phải để kích hoạt chế độ tuần tra đèn pin ban đêm.',
      'Phía sau khu B9 có một lỗ hổng uốn cong trên song sắt hàng rào cho nhiệm vụ trèo rào đêm.',
    ],
    relatedPlaces: ['KTX B9', 'Căng tin B5-9', 'Lỗ hổng song sắt KTX B9'],
  },
  fence_b9: {
    id: 'fence_b9',
    title: 'Lỗ hổng song sắt KTX B9',
    subtitle: 'Khe rào chui ra ngoài sau 23h ([C])',
    category: 'Ký túc xá & An ninh đêm',
    photoUrl: '/assets/photos/hustmap/hm_KTX.jpg',
    photoCredit: 'HUSTMap (Khu KTX & Hàng rào bao quanh)',
    address: 'Hàng rào sắt phía sau tòa KTX B9',
    hours: 'Thử thách vượt rào ban đêm 23:00 – 05:00',
    description:
      'Một khe song sắt bị bẻ cong tạo thành lỗ hổng vừa một người chui lọt trên hàng rào khu nội trú KTX B9 — đường tắt huyền thoại của sinh viên trốn ra phố ăn đêm sau 23h00.',
    facts: [
      'Đứng sát khe song sắt và bấm [C] để chui thẳng qua lỗ hổng sang phía bên kia hàng rào.',
      'Ban đêm (23:00–05:00) cần canh lúc nón đèn pin bác bảo vệ quay hướng khác, nếu bị rọi trúng sẽ tăng sao Kỷ luật!',
    ],
    relatedPlaces: ['KTX B9', 'Căng tin B5-9'],
    missingPhotoHint:
      'Nếu đi ngang hàng rào KTX B9 bạn có thể chụp thêm góc cận cảnh lỗ hổng song sắt thực tế (photo_fence_b9.jpg).',
  },
  svd_bk: {
    id: 'svd_bk',
    title: 'Sân vận động Bách Khoa',
    subtitle: 'Khu liên hợp Thể thao & Sân cỏ Bách Khoa',
    category: 'Thể thao & Sự kiện',
    photoUrl: '/assets/photos/hustmap/hm_svdbk.jpg',
    gallery: [
      { url: '/assets/photos/hustmap/hm_svdbk.jpg', caption: 'Toàn cảnh Sân vận động Bách Khoa (HUSTMap).' },
      { url: '/assets/photos/photo_stadium.jpg', caption: 'Góc khán đài và mặt sân cỏ Bách Khoa.' },
    ],
    photoCredit: 'HUSTMap & Wikimedia Commons',
    address: 'Khu Thể thao phía Đông Phố Trần Đại Nghĩa – Lê Thanh Nghị, phường Bách Khoa',
    hours: '06:00 – 21:30',
    description:
      'Sân vận động lịch sử nằm phía Đông phố Trần Đại Nghĩa (giáp phố Lê Thanh Nghị & Tạ Quang Bửu) — nơi diễn ra các giải bóng đá sinh viên Bách Khoa, giờ học Giáo dục thể chất và sự kiện chào tân sinh viên.',
    facts: [
      'Sức chứa khán đài lớn cùng đường chạy điền kinh và mặt sân cỏ trung tâm.',
      'Kề bên là Nhà thi đấu Bách Khoa, Bể bơi Bách Khoa và Nhà TC.',
    ],
    relatedPlaces: ['Nhà thi đấu Bách Khoa', 'Bể bơi Bách Khoa', 'Nhà TC (Giáo dục Thể chất)'],
  },
  bv_bachmai: {
    id: 'bv_bachmai',
    title: 'Bệnh viện Bạch Mai',
    subtitle: 'Số 78 Giải Phóng (Đối diện Cổng Parabol)',
    category: 'Y tế & Khu vực lân cận',
    photoUrl: '/assets/photos/photo_bach_mai.jpg',
    photoCredit: 'Wikimedia Commons',
    address: '78 Giải Phóng, Phương Mai, Đống Đa, Hà Nội',
    hours: 'Cấp cứu 24/7 • Khám bệnh theo giờ hành chính',
    description:
      'Bệnh viện đa khoa hạng đặc biệt nằm ngay phía Tây đường Giải Phóng, đối diện Cổng Parabol của ĐH Bách khoa Hà Nội.',
    facts: [
      'Là điểm mốc giao thông lớn phía Tây bản đồ thực tế HUST.',
      'Các tòa chuyên khoa, Trung tâm Cấp cứu A9, Viện Tim mạch đều vào được với nội thất y tế riêng.',
    ],
    relatedPlaces: ['Cổng Parabol (Đường Giải Phóng)'],
  },
  parking_c7: {
    id: 'parking_c7',
    title: 'Bãi xe C7',
    subtitle: 'Dành cho xe máy • Sát Bia đá Cổng Trần Đại Nghĩa',
    category: 'Bãi gửi xe HUST',
    photoUrl: '/assets/photos/hustmap/hm_C7.jpg',
    photoCredit: 'HUSTMap',
    address: 'Phía Đông Tòa nhà C7, mặt phố Trần Đại Nghĩa',
    hours: '06:00 – 21:00',
    description: 'Bãi gửi xe máy phục vụ Tòa nhà C7, nằm ngay phía Bắc Bia đá Cổng Trần Đại Nghĩa và đối diện KTX B8.',
    facts: [
      'Giá vé chuẩn HUST: 2.000đ thẻ SV • 3.000đ không thẻ.',
      'Ngay phía Nam là lối vào Bia đá Cổng Trần Đại Nghĩa dẫn tới D3–D5 và góc Highlands Coffee.',
    ],
    relatedPlaces: ['Tòa nhà C7', 'Bia đá Cổng Trần Đại Nghĩa', 'Giảng đường D3'],
  },
  parking_d3d5: {
    id: 'parking_d3d5',
    title: 'Điểm trông giữ xe D3 – D5',
    subtitle: 'Dành cho xe máy sinh viên • Dữ liệu HUSTMap',
    category: 'Bãi gửi xe HUST',
    photoUrl: '/assets/photos/hustmap/hm_D3-5.jpg',
    photoCredit: 'HUSTMap (Dữ liệu bãi xe chính thức)',
    address: 'Sân giữa Giảng đường D3 và D5 (lối vào từ Cổng Trần Đại Nghĩa)',
    hours: '06:00 – 21:00',
    description:
      'Bãi gửi xe máy lớn nhất khu giảng đường D, nằm ngay dưới bóng cây giữa dãy D3, Cầu nối D3-5 và D5.',
    facts: [
      '6:00 – 18:00: 2.000đ (có thẻ SV) • 3.000đ (không thẻ SV).',
      'Sau 18:00: 2.000đ (thẻ SV) • 4.000đ (không thẻ SV).',
      'Gửi qua đêm: 20.000đ – 30.000đ.',
    ],
    relatedPlaces: ['Giảng đường D3', 'Giảng đường D5', 'Bia đá Cổng Trần Đại Nghĩa'],
  },
  parking_c5: {
    id: 'parking_c5',
    title: 'Nhà xe C5',
    subtitle: 'Dành cho xe máy • Gần Nhà C5 & C7',
    category: 'Bãi gửi xe HUST',
    photoUrl: '/assets/photos/hustmap/hm_C5.jpg',
    photoCredit: 'HUSTMap',
    address: 'Cạnh Nhà C5 – C10, khu trung tâm ĐH Bách khoa Hà Nội',
    hours: '06:00 – 21:00',
    description: 'Nhà xe có mái che phục vụ sinh viên học tại các tòa C4, C5, C7, C10 và Thư viện Tạ Quang Bửu.',
    facts: [
      'Giá vé chuẩn HUST: 2.000đ có thẻ sinh viên, 3.000đ khách ngoài.',
      'Kết nối thẳng ra sân C7 và trục đường giữa TQB – C10.',
    ],
    relatedPlaces: ['Tòa nhà C7', 'Nhà C10 (Thí nghiệm Điện – Tự động hóa)'],
  },
  parking_c9: {
    id: 'parking_c9',
    title: 'Bãi xe C9 (Quảng trường Trần Đại Nghĩa)',
    subtitle: 'Dành cho xe máy • Gần Cổng Parabol',
    category: 'Bãi gửi xe HUST',
    photoUrl: '/assets/photos/hustmap/hm_C10.jpg',
    photoCredit: 'HUSTMap',
    address: 'Phía Nam Nhà C9, cạnh trục Đại lộ Parabol',
    hours: '06:00 – 21:00',
    description: 'Bãi xe tiện nhất khi đi học từ hướng Cổng Parabol đường Giải Phóng vào khu C9, C10, D2A.',
    facts: ['6:00 – 21:00 hàng ngày • Vé tháng / thẻ sinh viên quẹt nhanh qua barie.'],
    relatedPlaces: ['Nhà C9 (Giảng đường & Hội thảo)', 'Cổng Parabol (Đường Giải Phóng)'],
  },
  parking_d7d9: {
    id: 'parking_d7d9',
    title: 'Điểm trông giữ xe D7 – D9',
    subtitle: 'Dành cho xe máy • Phía Nam Thư viện TQB',
    category: 'Bãi gửi xe HUST',
    photoUrl: '/assets/photos/hustmap/hm_D9.jpg',
    photoCredit: 'HUSTMap',
    address: 'Khoảng sân giữa TQB – D9 – D7, gần Hồ Tiền',
    hours: '06:00 – 21:00',
    description: 'Bãi gửi xe máy nằm sát mặt Nam Thư viện Tạ Quang Bửu và dãy giảng đường D7–D9.',
    facts: ['Thuận tiện đi thẳng lên sảnh Tầng 1 Thư viện TQB hoặc sang tòa D6–D8.'],
    relatedPlaces: ['Thư viện Tạ Quang Bửu', 'Giảng đường D6 – D8'],
  },
};

export function getPlaceInfoForLandmark(lm: LandmarkPoint): PlaceInfoEntry {
  if (LANDMARK_INFO[lm.id]) return LANDMARK_INFO[lm.id];
  return {
    id: lm.id,
    title: lm.name,
    subtitle: 'Địa điểm thực tế HUST',
    category: 'Địa danh Bách Khoa',
    address: 'Khuôn viên ĐH Bách khoa Hà Nội',
    description: lm.description,
    facts: ['Dữ liệu bố cục & thông tin đối chiếu theo bản đồ HUSTMap.'],
  };
}

export function getPlaceInfoForBuilding(b: BuildingFeature): PlaceInfoEntry {
  const n = b.name;
  const enterId = b.enterableId;
  const entId = b.entranceId;

  if (b.enterableId === 'tqb' || n.includes('Tạ Quang Bửu')) {
    return {
      id: 'tqb',
      title: 'Thư viện Tạ Quang Bửu',
      subtitle: 'Tòa nhà 10 tầng • Trung tâm Học liệu lớn nhất HUST',
      category: 'Thư viện & Tự học',
      photoUrl: '/assets/photos/hustmap/hm_TVTQB.jpg',
      gallery: [
        { url: '/assets/photos/hustmap/hm_TVTQB.jpg', caption: 'Mặt tiền Thư viện Tạ Quang Bửu góc chính diện nắng đẹp (HUSTMap).' },
        { url: '/assets/photos/photo_tqb_inside.jpg', caption: 'Không gian phòng đọc mở & sảnh tầng bên trong TQB.' },
        { url: '/assets/photos/photo_tqb.jpg', caption: 'Mặt đứng TQB với bảng chữ vàng và mặt đồng hồ tròn.' },
      ],
      photoCredit: 'HUSTMap & Wikimedia Commons',
      address: 'Trung tâm khuôn viên ĐH Bách khoa Hà Nội (kề Hồ Tiền)',
      hours: '07:30 – 21:00 (Thứ 2 – Thứ 7) • Tối ưu ôn thi cuối kỳ',
      description:
        'Tòa thư viện 10 tầng nổi tiếng bậc nhất Việt Nam trong khuôn viên đại học. Sinh viên dùng thẻ SV hoặc QR eHUST qua cổng kiểm soát Tầng 1 để lên các tầng phòng đọc và phòng đa phương tiện.',
      facts: [
        'Tầng 1 có chốt Bác bảo vệ kiểm tra thẻ / QR eHUST trước khi qua cửa xoay.',
        'Có 2 thang máy hoạt động thời gian thực cùng hệ thống thang bộ hai cánh.',
        'Ngay phía Nam là Điểm trông giữ xe D7–D9 và phía Tây là Hồ Tiền.',
      ],
      relatedPlaces: ['Điểm trông giữ xe D7-D9', 'Giảng đường D3', 'Giảng đường D5', 'Tòa nhà C7'],
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  if (b.enterableId === 'c1' || n === 'Tòa nhà C1') {
    return {
      id: 'c1',
      title: 'Tòa nhà C1 (Nhà Hành chính Trung tâm)',
      subtitle: 'Tòa nhà biểu tượng 4 tầng • Phòng Công tác Sinh viên (CTSV)',
      category: 'Hành chính & Di sản HUST',
      photoUrl: '/assets/photos/hustmap/hm_C1.jpg',
      gallery: [
        { url: '/assets/photos/hustmap/hm_C1.jpg', caption: 'Toàn cảnh mặt tiền Tòa nhà C1 vàng rực (HUSTMap).' },
        { url: '/assets/photos/photo_c1_lobby.jpg', caption: 'Sảnh đón tiếp & hàng cột di sản Nhà C1.' },
        { url: '/assets/photos/photo_tang_da_c1.jpg', caption: 'Tảng đá "ĐẠI HỌC BÁCH KHOA HÀ NỘI" trước sân C1.' },
      ],
      photoCredit: 'HUSTMap & Wikimedia Commons',
      address: 'Quảng trường C1, Số 1 Đại Cồ Việt, Hai Bà Trưng, Hà Nội',
      hours: 'Giờ hành chính 08:00 – 17:00 (Thứ 2 – Thứ 6)',
      description:
        'Công trình kiến trúc di sản xây dựng giai đoạn 1963–1966, nổi bật với khối tường trắng gạch hoa gió chính giữa, cột cờ Quảng trường C1, lá cờ đỏ ĐH Bách khoa và dãy hành lang lan can đỏ rực. Là nơi đặt Ban Giám hiệu và Phòng CTSV.',
      facts: [
        'Hàng cột sảnh C1, hai cây hoa sữa/Lipa và mặt tiền hoa gió trắng là nét kiến trúc biểu tượng của Bách Khoa.',
        'Tầng 1–2 là nơi sinh viên hay lui tới giải quyết thủ tục giấy tờ với chuyên viên CTSV.',
      ],
      relatedPlaces: ['Tảng Đá Nhà Nấm (Sân C1–C2)', 'Tòa nhà C2 (Hội trường & Đoàn TN)', 'Nhà C3 (Viện Cơ khí)'],
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  if (n.includes('C2')) {
    return {
      id: 'c2',
      title: 'Tòa nhà C2 (Hội trường & Đoàn TN)',
      subtitle: 'Hội trường lớn 2 tầng • Văn phòng Đoàn TN & Hội SV',
      category: 'Hội trường & Hoạt động SV',
      photoUrl: '/assets/photos/hustmap/hm_C2.jpg',
      photoCredit: 'HUSTMap',
      address: 'Cạnh Quảng trường C1–C2, ĐH Bách khoa Hà Nội',
      hours: '07:30 – 21:00 (theo lịch sự kiện & sinh hoạt CLB)',
      description:
        'Hội trường C2 lịch sử với tượng đài kỷ niệm phía trước — nơi diễn ra lễ khai giảng, hội thảo, cuộc thi SV và các buổi tập huấn của Đoàn Thanh niên – Hội Sinh viên Bách Khoa.',
      facts: [
        'Bên trong được thiết kế thành khán phòng sân khấu bục gỗ + dãy ghế nhung đỏ tầng 1 và phòng CLB/Đoàn TN ở tầng 2.',
      ],
      relatedPlaces: ['Tòa nhà C1', 'Tảng Đá Nhà Nấm (Sân C1–C2)'],
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  if (b.enterableId === 'c7' || n === 'Tòa nhà C7') {
    return {
      id: 'c7',
      title: 'Tòa nhà C7 (10 tầng hiện đại)',
      subtitle: 'Tòa nhà kỹ thuật cao tầng • Phòng Lab & Giảng đường mới',
      category: 'Giảng đường & Nghiên cứu',
      photoUrl: '/assets/photos/hustmap/hm_C7.jpg',
      gallery: [
        { url: '/assets/photos/hustmap/hm_C7.jpg', caption: 'Ảnh chụp thực tế toàn khối chữ E trắng hiện đại Tòa nhà C7 (HUSTMap).' },
        { url: '/assets/photos/photo_c7.jpg', caption: 'Góc phối cảnh mặt tiền tòa nhà C7.' },
      ],
      photoCredit: 'HUSTMap',
      address: 'Khu trung tâm ĐH Bách khoa Hà Nội (kề D3 & C15)',
      hours: '07:00 – 21:00',
      description:
        'Tòa nhà cao tầng hiện đại bậc nhất trong khu lõi giảng đường C với 3 nhánh vươn dài đặc trưng, quy tụ các văn phòng trường/khoa, phòng thí nghiệm và hội trường lớn.',
      facts: [
        'Trang bị cụm 2 thang máy tốc độ cao phục vụ từ Tầng 1 lên Tầng 10.',
        'Dưới tầng hầm & sân sau có bãi gửi xe C7 phục vụ sinh viên.',
      ],
      relatedPlaces: ['Giảng đường D3', 'Nhà xe C5', 'Tòa nhà C1'],
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  if (b.enterableId === 'd3_d5' || n.includes('Giảng đường D3') || n.includes('Giảng đường D5') || n.includes('Dãy nối D3-5') || n.includes('Cầu nối D3-5')) {
    return {
      id: 'd3_d5',
      title: n,
      subtitle: 'Cụm giảng đường 5 tầng chữ U: D3 // D5 nối liền bằng dãy D3-5 phía Đông',
      category: 'Giảng đường & Học tập',
      photoUrl: '/assets/photos/hustmap/hm_D3.jpg',
      gallery: [
        { url: '/assets/photos/hustmap/hm_D3.jpg', caption: 'Sân trong Giảng đường D3 nhìn thẳng vào sảnh (HUSTMap).' },
        { url: '/assets/photos/hustmap/hm_D3-5.jpg', caption: 'Hành lang dãy nối D3-5 nối thẳng hai dãy song song D3 và D5.' },
        { url: '/assets/photos/photo_d5.jpg', caption: 'Dãy Giảng đường D5 năm tầng với sân cây và chữ BKACAD.' },
      ],
      photoCredit: 'HUSTMap & Wikimedia Commons',
      address: 'Phía Đông khuôn viên HUST (cạnh Cổng Trần Đại Nghĩa)',
      hours: '06:30 – 21:00',
      description:
        'Hai dãy giảng đường dài chạy song song (D3 phía Bắc, D5 phía Nam) nối liền trực tiếp ở đầu Đông bởi dãy nhà D3-5 dài vuông góc tạo hình chữ U đặc trưng. Ở giữa sân là Điểm trông giữ xe D3–D5.',
      facts: [
        'Tầng 1 tách riêng hai lối vào D3 (Bắc) và D5 (Nam); từ Tầng 2–5 đi xuyên suốt qua Dãy nối D3-5.',
        'Đầu Đông giáp phố Trần Đại Nghĩa, kề Bia đá Cổng Trần Đại Nghĩa và góc Highlands Coffee.',
      ],
      relatedPlaces: ['Bia đá Cổng Trần Đại Nghĩa', 'Điểm trông giữ xe D3-D5', 'Highlands Coffee Bách Khoa', 'Thư viện Tạ Quang Bửu'],
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  if (n.includes('Nhà B1') || b.archetype === 'soict_b1') {
    return {
      id: 'soict_b1',
      title: 'Nhà B1 — Trường CNTT & Truyền thông (SoICT)',
      subtitle: 'Đại bản doanh dân IT1 / IT2 / Khoa học Dữ liệu',
      category: 'Trường CNTT & Lab Nghiên cứu',
      photoUrl: '/assets/photos/photo_b1_soict.jpg',
      gallery: [
        { url: '/assets/photos/photo_b1_soict.jpg', caption: 'Cổng vào Nhà B1 rợp sắc hoa phượng đỏ và Ebike Center.' },
        { url: '/assets/photos/photo_b1_lab.jpg', caption: 'Không gian phòng thực hành máy tính của sinh viên Bách Khoa.' },
      ],
      photoCredit: 'Wikimedia Commons',
      address: 'Khu B – Phía Đông trường (gần phố Tạ Quang Bửu)',
      hours: '07:00 – 21:30',
      description:
        'Trụ sở Trường Công nghệ Thông tin và Truyền thông (SoICT) – nơi sinh viên IT1 học thực hành lập trình, nghiên cứu tại các lab AI/An toàn thông tin và phòng máy chủ.',
      facts: [
        'Bên trong có sảnh đón sinh viên, phòng máy tính lập trình, phòng Server Lab và Thầy Minh / Anh Khoa K66.',
        'Ngay sân trước có điểm xe điện Ebike Center và dãy máy bán hàng tự động.',
      ],
      relatedPlaces: ['Căng-tin B1 – Bách Khoa', 'KTX B9', 'Giảng đường D3'],
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  // Real HUSTMap photos for C3, C4, C5, C10, D6, D8, D9, KTX, Sport
  const hustmapDirectMap: Array<[string[], string, string, string]> = [
    [['Nhà C3', 'C3'], '/assets/photos/hustmap/hm_C3.jpg', 'HUSTMap', 'Khu giảng đường & văn phòng Viện Cơ khí nằm ngay phía Đông Quảng trường C1 (trên trục C3–C4–C5).'],
    [['Nhà C4', 'C4'], '/assets/photos/hustmap/hm_C4.jpg', 'HUSTMap', 'Khu phòng thí nghiệm Hóa học & Khoa học Sự sống tại dãy C4.'],
    [['Nhà C5', 'C5'], '/assets/photos/hustmap/hm_C5.jpg', 'HUSTMap', 'Tòa nhà C5 kề bên Nhà xe C5 và giảng đường C10.'],
    [['Nhà C10', 'C10'], '/assets/photos/hustmap/hm_C10.jpg', 'HUSTMap', 'Tòa nhà thí nghiệm Điện – Điện tử & Tự động hóa ngay đầu trục Quảng trường Ngã 5.'],
    [['D6', 'D8'], '/assets/photos/hustmap/hm_D8.jpg', 'HUSTMap', 'Cụm giảng đường D6 và tòa nhà D8 cao 11 tầng hiện đại có thang máy phía Tây Hồ Tiền.'],
    [['D9'], '/assets/photos/hustmap/hm_D9.jpg', 'HUSTMap', 'Giảng đường D9 nằm ngay phía Nam Thư viện Tạ Quang Bửu và bãi xe D7–D9.'],
    [['Bể bơi'], '/assets/photos/hustmap/hm_beboibk.jpg', 'HUSTMap', 'Bể bơi tiêu chuẩn nằm ngay phía Bắc Sân vận động Bách Khoa và phía Đông Nhà thi đấu (giáp phố Tạ Quang Bửu).'],
    [['Nhà thi đấu', 'Nhà TC'], '/assets/photos/hustmap/hm_sanbongro.jpg', 'HUSTMap', 'Khu luyện tập và thi đấu thể thao trong nhà của ĐH Bách khoa Hà Nội, nằm phía Đông phố Trần Đại Nghĩa, sát Bể bơi và Sân vận động Bách Khoa.'],
    [['KTX B9', 'Ký túc xá'], '/assets/photos/hustmap/hm_KTX.jpg', 'HUSTMap', 'Khu Ký túc xá sinh viên ĐH Bách khoa Hà Nội tại phố Tạ Quang Bửu (đóng cổng lúc 23h00).'],
  ];

  for (const [kws, url, credit, desc] of hustmapDirectMap) {
    if (kws.some((k) => n.includes(k))) {
      return {
        id: b.enterableId ?? `osm_${b.id}`,
        title: n,
        subtitle: `${b.levels} tầng • Công trình thực tế ĐH Bách khoa Hà Nội`,
        category: b.category === 'dorm' ? 'Ký túc xá Sinh viên' : b.category === 'sport' ? 'Thể thao HUST' : 'Giảng đường & Nghiên cứu',
        photoUrl: url,
        gallery:
          n.includes('D6') || n.includes('D8')
            ? [
                { url: '/assets/photos/hustmap/hm_D8.jpg', caption: 'Tòa nhà D8 (11 tầng) khu D.' },
                { url: '/assets/photos/hustmap/hm_D6.jpg', caption: 'Tòa nhà D6 kề bên sân D6–D8.' },
              ]
            : undefined,
        photoCredit: credit,
        address: 'Khuôn viên ĐH Bách khoa Hà Nội, Hai Bà Trưng, Hà Nội',
        hours: b.category === 'dorm' ? 'Đóng cổng lúc 23:00' : '06:30 – 21:00',
        description: desc,
        facts: [
          'Bước vào bên trong bằng [Giữ E] để khám phá nội thất đặc trưng và nói chuyện với NPC.',
          b.levels >= 6 ? 'Tòa nhà cao tầng có cụm 2 thang máy hoạt động thời gian thực.' : 'Có cầu thang bộ di chuyển qua các tầng.',
        ],
        enterableBuildingId: enterId,
        entranceId: entId,
      };
    }
  }

  if (n.includes('Cựu sinh viên') || n.includes('Nhà Khách Bách Khoa') || n.includes('Nhà khách Bách Khoa')) {
    const isEast = n.toLowerCase().includes('nhà khách');
    return {
      id: `alumni_${b.id}`,
      title: n,
      subtitle: 'Không gian kết nối Cựu sinh viên & Doanh nghiệp',
      category: 'Dịch vụ & Cộng đồng HUST',
      photoUrl: '/assets/photos/photo_alumni.jpg',
      photoCredit: 'Wikimedia Commons',
      address: isEast
        ? 'Khu Nhà A17 – Phố Tạ Quang Bửu (phía Đông Nhà B1 SoICT)'
        : 'Cạnh Trung tâm Việt Đức & phía Bắc Hồ Tiền, ĐH Bách khoa Hà Nội',
      hours: '08:00 – 18:00',
      description: isEast
        ? 'Nhà khách Bách Khoa nằm cạnh Nhà A17 trên trục phố Tạ Quang Bửu, phục vụ khách mời, chuyên gia và sự kiện của trường.'
        : 'Ngôi nhà chung của mạng lưới Cựu sinh viên Bách khoa nằm ngay phía Đông Trung tâm Việt Đức, phía Bắc Hồ Tiền và nhìn sang Thư viện Tạ Quang Bửu.',
      facts: isEast
        ? ['Nằm kề Nhà A17, Nhà ăn A1-5 và đối diện Trường CNTT Nhà B1 qua phố Tạ Quang Bửu.']
        : ['Vị trí trung tâm cạnh Hồ Tiền, kết nối trực tiếp tới Thư viện Tạ Quang Bửu và Trung tâm Việt Đức.'],
      relatedPlaces: isEast ? ['Nhà B1 (Trường CNTT SoICT)', 'Sân vận động Bách Khoa'] : ['Trung tâm Việt Đức (VDZ)', 'Thư viện Tạ Quang Bửu'],
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  if (b.category === 'hospital' || n.includes('Bạch Mai') || n.includes('Tim mạch') || n.includes('K2')) {
    return {
      id: `hosp_${b.id}`,
      title: n || 'Bệnh viện Bạch Mai',
      subtitle: `${b.levels} tầng • Cụm Y tế Giải Phóng`,
      category: 'Y tế & Khu vực lân cận',
      photoUrl: '/assets/photos/photo_bach_mai.jpg',
      photoCredit: 'Wikimedia Commons',
      address: '78 Giải Phóng, Phương Mai, Đống Đa, Hà Nội',
      hours: 'Cấp cứu 24/7',
      description:
        'Khu khám chữa bệnh thuộc Bệnh viện Bạch Mai nằm ngay bên kia đường Giải Phóng đối diện Cổng Parabol.',
      facts: ['Bên trong có quầy tiếp đón và buồng bệnh y tế riêng biệt với bác sĩ trực.'],
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  if (b.enterableId === 'phu_ky' || n.includes('Phú Kỳ')) {
    return {
      id: 'phu_ky',
      title: 'Billiards Phú Kỳ (148 Lê Thanh Nghị)',
      subtitle: 'Tầng 1 Bàn thường • Tầng 2 Góc khuất & Bi-a độ',
      category: 'Giải trí & Quán phố Bách Khoa',
      address: '148 Lê Thanh Nghị, Hai Bà Trưng, Hà Nội (cạnh khu KTX)',
      hours: '09:00 – 02:00 đêm',
      description:
        'Quán bi-a ruột của sinh viên Bách Khoa – Xây dựng – Kinh tế Quốc dân khu Tam giác Bách Khoa. Lại gần bất kỳ bàn bi-a nào bấm [E] để chơi minigame 8-Ball Pool trực tiếp!',
      facts: [
        'Tầng 1 có 4 bàn chơi giao hữu với bạn phòng B9 (+50.000đ nếu thắng).',
        'Tầng 2 là khu góc khuất VIP với Hùng "Rồng" và kèo độ (+100.000đ / -50.000đ).',
      ],
      relatedPlaces: ['KTX B9', 'Căng tin B5-9'],
      missingPhotoHint:
        'Chưa có ảnh thực tế mặt tiền / biển hiệu Billiards Phú Kỳ 148 Lê Thanh Nghị (public/assets/photos/photo_phu_ky.jpg).',
      enterableBuildingId: enterId,
      entranceId: entId,
    };
  }

  const customMissingHints: Array<[string, string, string, string]> = [
    ['ADCBook', 'Hiệu sách, văn phòng phẩm & giáo trình khu phố Trần Đại Nghĩa – Tạ Quang Bửu.', 'Chưa có ảnh mặt tiền ADCBook khu Bách Khoa (photo_adcbook.jpg).', 'Phố Tạ Quang Bửu – Trần Đại Nghĩa'],
    ['Highlands Coffee', 'Quán cà phê biểu tượng ngay góc ngã tư trước Bia đá Cổng Trần Đại Nghĩa — nơi sinh viên HUST ngồi chạy deadline, họp nhóm và ôn thi.', 'Chưa có ảnh mặt tiền Highlands Coffee Bách Khoa (photo_highlands.jpg).', 'Góc Phố Trần Đại Nghĩa × Phố Tạ Quang Bửu (trước Bia đá Cổng TĐN)'],
    ['Mixue', 'Quán trà sữa – kem sinh viên giá rẻ sát khu cổng và phố ăn vặt Bách Khoa.', 'Chưa có ảnh cửa hàng Mixue khu Bách Khoa (photo_mixue.jpg).', 'Phố Trần Đại Nghĩa'],
    ['Paris Gâteaux', 'Tiệm bánh ngọt – cà phê góc phố sinh viên Bách Khoa.', 'Chưa có ảnh mặt tiền Paris Gâteaux Bách Khoa (photo_paris_gateaux.jpg).', 'Phố Tạ Quang Bửu'],
    ['Căng tin', 'Khu ăn uống bình dân phục vụ cơm sinh viên, bún phở và nước giải khát từ sáng đến tối.', 'Chưa có ảnh khu Căng tin / Nhà ăn sinh viên (photo_canteen.jpg).', 'Khu nội trú & giảng đường Bách Khoa'],
    ['HiTech', 'Trung tâm Nghiên cứu Công nghệ cao & các phòng Lab liên ngành (ITIMS / Việt Đức) của HUST.', 'Chưa có ảnh thực tế tòa HiTech / ITIMS / Việt Đức (photo_hitech.jpg).', 'Khu nghiên cứu ĐH Bách khoa Hà Nội'],
    ['Việt Đức', 'Trung tâm Việt – Đức (VDZ) nơi tổ chức lớp tiếng Đức và nghiên cứu hợp tác quốc tế.', 'Chưa có ảnh thực tế Trung tâm Việt Đức D2C (photo_viet_duc.jpg).', 'Sân D2 – Hồ Tiền'],
  ];

  for (const [kw, desc, hint, addr] of customMissingHints) {
    if (n.includes(kw)) {
      return {
        id: b.enterableId ?? `osm_${b.id}`,
        title: n,
        subtitle: `${b.levels} tầng • ${b.category === 'service' ? 'Dịch vụ & Quán phố' : 'Công trình HUST'}`,
        category: 'Địa điểm cần bổ sung ảnh thực tế',
        address: addr,
        hours: '07:00 – 22:00',
        description: desc,
        facts: [
          'Nội thất bên trong được dựng riêng đúng chức năng của quán/tòa nhà.',
          'Giữ [E] ở cửa để bước vào bên trong trò chuyện với nhân viên & sinh viên.',
        ],
        missingPhotoHint: hint,
        enterableBuildingId: enterId,
        entranceId: entId,
      };
    }
  }

  return {
    id: b.enterableId ?? `osm_${b.id}`,
    title: n || 'Công trình Khu vực Bách Khoa',
    subtitle: `${b.levels} tầng • Có thể vào bên trong`,
    category: b.category === 'academic' ? 'Giảng đường & Phòng Lab' : b.category === 'dorm' ? 'Khu Nội trú' : 'Phố xá Bách Khoa',
    address: 'Khu vực ĐH Bách khoa Hà Nội – Hai Bà Trưng',
    description: `Công trình "${n}" (${b.levels} tầng) với nội thất riêng theo ngành nghề/chức năng thực tế.`,
    facts: ['Bước vào qua cửa chính Tầng 1 để khám phá không gian và trò chuyện cùng NPC tại chỗ.'],
    missingPhotoHint: `Chưa có ảnh thực tế cho "${n}". Bạn có thể chụp mặt tiền tòa nhà/cửa hàng này để bổ sung vào bộ sưu tập.`,
    enterableBuildingId: enterId,
    entranceId: entId,
  };
}
