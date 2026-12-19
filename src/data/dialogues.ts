import { BuildingArchetype, NpcDef } from '../types/map';

export function makeTqbGuardNpc(x: number, y: number): NpcDef {
  return {
    id: 'npc_tqb_guard',
    name: 'Bác Hùng',
    role: 'Bảo vệ Thư viện Tạ Quang Bửu',
    spriteKind: 'guard',
    questId: 'q_tqb_notebook',
    x,
    y,
    startNodeId: 'root',
    nodes: {
      root: {
        id: 'root',
        text: '"Chào cháu tân sinh viên! Vào Thư viện Tạ Quang Bửu nhớ nói khẽ, không mang đồ ăn và đưa mã QR trên app eHUST qua cổng kiểm soát nhé."',
        conditionalRedirects: [
          { requireItem: 'vo_giai_tich', targetNodeId: 'has_vo' },
          { requireFlag: 'tqb_qr_unlocked', targetNodeId: 'unlocked_root' },
        ],
        choices: [
          { label: 'Cháu chào bác, mở app eHUST quét QR ngay ạ!', action: 'unlock_tqb_qr', setFlag: 'tqb_qr_unlocked' },
          { label: 'Bác ơi mùa thi mấy giờ TQB hết chỗ ạ?', nextId: 'rush' },
          { label: 'Cháu nghe đồn trên tầng 9 có "Vở Giải tích Thủ khoa"?', nextId: 'rumor', startQuestId: 'q_tqb_notebook' },
          { label: 'Lách qua cổng luôn không thèm quét!', alertDelta: 1, action: 'unlock_tqb_qr', setFlag: 'tqb_qr_unlocked' },
        ],
      },
      unlocked_root: {
        id: 'unlocked_root',
        text: '"Cháu đã quét QR eHUST rồi đấy à? Cứ lên thẳng thang máy hoặc thang bộ Tầng 2–10 học bài nhé!"',
        choices: [
          { label: 'Bác kể lại vụ "Vở Giải tích Thủ khoa" tầng 9 đi bác!', nextId: 'rumor', startQuestId: 'q_tqb_notebook' },
          { label: 'Bác ơi mùa thi mấy giờ TQB hết chỗ ạ?', nextId: 'rush' },
          { label: 'Dạ cháu lên tầng trên học ngay đây ạ!' },
        ],
      },
      has_vo: {
        id: 'has_vo',
        text: '"Ồ! Cháu tìm thấy thật rồi à? Cuốn Vở Giải tích Thủ khoa K56 có kẹp giấy \'N.V.T - BK Alumni House\' đấy hả? Quý hóa quá!"',
        choices: [
          { label: 'Cháu định mang về Nhà Cựu sinh viên (BK Alumni) trả lại ạ!' },
          { label: 'Mà cháu lỡ ghé Tiệm Photo bên ngoài thử giá thì sao bác?', nextId: 'warn_photo' },
        ],
      },
      warn_photo: {
        id: 'warn_photo',
        text: '"Cháu bán cho hàng photo thì nhiều tiền hơn thật đấy, nhưng trả về Nhà Cựu sinh viên mới đúng cái tình Bách khoa!"',
        choices: [{ label: 'Cháu sẽ suy nghĩ kỹ ạ!' }],
      },
      rush: {
        id: 'rush',
        text: '"Ôi giời ơi, tuần ôn thi cuối kỳ 7 giờ sáng sinh viên đã xếp hàng dài từ sảnh ra tận Hồ Tiền rồi cháu! Muốn có bàn đẹp tầng 4–8 phải dậy từ 6h30."',
        choices: [
          { label: 'Cháu nhớ rồi ạ! Quét QR vào thư viện luôn', forbidFlag: 'tqb_qr_unlocked', action: 'unlock_tqb_qr', setFlag: 'tqb_qr_unlocked' },
          { label: 'Cảm ơn bác, để cháu vào học ngay ạ!' },
        ],
      },
      rumor: {
        id: 'rumor',
        text: '"Nghe mấy anh khóa trên đồn thế thôi chứ bác thấy quyển sổ công thức viết tay hay kẹt ở kệ sách tầng 9–10 góc nhìn ra Hồ Tiền đấy. Lên đấy lục thử xem!"',
        choices: [
          { label: 'Quá đỉnh, cháu quét QR lên tìm luôn!', forbidFlag: 'tqb_qr_unlocked', action: 'unlock_tqb_qr', setFlag: 'tqb_qr_unlocked' },
          { label: 'Để cháu ghi vào Sổ Tay Nhiệm Vụ [J], cảm ơn bác!' },
        ],
      },
    },
  };
}

export function buildNpcsForArchetype(
  buildingId: string,
  buildingName: string,
  archetype: BuildingArchetype,
  floor: number,
  maxFloor: number
): NpcDef[] {
  const n = buildingName.toLowerCase();

  // Real-world building-specific NPC matching before generic archetype fallback
  if (n.includes('highlands')) {
    return [
      {
        id: `${buildingId}_f${floor}_barista`,
        name: 'Minh Anh (Barista)',
        role: `${buildingName} — Quầy pha chế`,
        spriteKind: 'staff',
        x: 280,
        y: 190,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: `"Chào cậu áo đỏ Bách khoa! Sắp vào ca học chiều chưa? ${buildingName} hôm nay có Phin Sữa Đá, Freeze Trà Xanh và Trà Sen Vàng rất hợp ngồi chạy deadline!"`,
            choices: [
              { label: 'Phin Sữa Đá size S (-29.000đ, +22 Thể lực)', nextId: 'phin', moneyDelta: -29000, staminaDelta: 22 },
              { label: 'Phin Sữa Đá size M (-39.000đ, +30 Thể lực)', nextId: 'phin', moneyDelta: -39000, staminaDelta: 30 },
              { label: 'Freeze Trà Xanh đá xay (-55.000đ, +38 Thể lực)', nextId: 'freeze', moneyDelta: -55000, staminaDelta: 38 },
              { label: 'Ngồi xem menu quán một chút rồi đi!' },
            ],
          },
          phin: {
            id: 'phin',
            text: '"Ly Phin Sữa Đá đậm vị Bách khoa đây ạ! Giờ trưa dân IT hay ngồi tầng 2 cắm sạc code xuyên chiều lắm."',
            choices: [{ label: 'Cảm ơn nhiều nhé!' }],
          },
          freeze: {
            id: 'freeze',
            text: '"Freeze Trà Xanh lớp kem phô mai mịn đây! Tỉnh táo hẳn để cày Giải tích 1 và Đại số tuyến tính nhé."',
            choices: [{ label: 'Tuyệt vời!' }],
          },
        },
      },
      {
        id: `${buildingId}_f${floor}_coder`,
        name: 'Đức K68 (Sinh viên IT)',
        role: 'Khách ngồi chạy deadline',
        spriteKind: 'student',
        x: 520,
        y: 250,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Mình ra Highlands ngay góc Cổng Trần Đại Nghĩa ngồi debug từ sáng tới giờ! Bạn cần chia sẻ tài liệu Giải tích hay đề C++ không?"',
            choices: [
              { label: 'Trao đổi thuật toán cùng đàn anh (+1 Kiến thức, -3 Thể lực)', nextId: 'ok', knowledgeDelta: 1, staminaDelta: -3 },
              { label: 'Thôi cậu cố gánh team đồ án tiếp nhé!' },
            ],
          },
          ok: {
            id: 'ok',
            text: '"Xong! Nhớ nắm chắc con trỏ, struct và cây nhị phân — dân SoICT B1 hay thi sâu phần này lắm."',
            choices: [{ label: 'Quá uy tín anh ơi!' }],
          },
        },
      },
    ];
  }

  if (n.includes('mixue')) {
    return [
      {
        id: `${buildingId}_f${floor}_mixue`,
        name: 'Thu Hà (Nhân viên Mixue)',
        role: `${buildingName} — Kem & Trà sữa`,
        spriteKind: 'staff',
        x: 280,
        y: 190,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Chào bạn sinh viên! Đang trưa nắng bước từ cổng Trần Đại Nghĩa sang Mixue làm cây kem ốc quế 10k hay cốc trà chanh 15k không?"',
            choices: [
              { label: 'Kem ốc quế truyền thống (-10.000đ, +14 Thể lực)', nextId: 'ice', moneyDelta: -10000, staminaDelta: 14 },
              { label: 'Trà chanh tươi / Ô long bốn mùa (-15.000đ, +18 Thể lực)', nextId: 'tea', moneyDelta: -15000, staminaDelta: 18 },
              { label: 'Trà sữa trân châu / Thạch dừa (-25.000đ, +26 Thể lực)', nextId: 'milk', moneyDelta: -25000, staminaDelta: 26 },
              { label: 'Chút nữa quay lại ủng hộ sau!' },
            ],
          },
          ice: { id: 'ice', text: '"Ốc quế 10 nghìn chuẩn giá sinh viên Bách-Kinh-Xây đây! Mát lạnh giải nhiệt luôn."', choices: [{ label: 'Quá rẻ luôn!' }] },
          tea: { id: 'tea', text: '"Cốc nước chanh tươi khổng lồ 15k giúp bạn tỉnh táo cả buổi học chiều trên D3–D5!"', choices: [{ label: 'Cảm ơn nhé!' }] },
          milk: { id: 'milk', text: '"Trà sữa trân châu đường đen 25k đây, uống vừa vừa thôi kẻo tăng cân nhé haha!"', choices: [{ label: 'Ok luôn!' }] },
        },
      },
    ];
  }

  if (n.includes('paris gâteaux')) {
    return [
      {
        id: `${buildingId}_f${floor}_bakery`,
        name: 'Chị Trang',
        role: `${buildingName} — Bánh ngọt & Cà phê`,
        spriteKind: 'staff',
        x: 280,
        y: 195,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Chào em! Sáng sớm ăn nhanh bánh mì kẹp, bánh su kem hay mua trà sữa tươi tại Paris Gâteaux rồi sang giảng đường là hết ý."',
            choices: [
              { label: 'Bánh ngọt & Cà phê sáng (-35.000đ, +32 Thể lực)', nextId: 'buy', moneyDelta: -35000, staminaDelta: 32 },
              { label: 'Em xem tiệm một chút thôi ạ!' },
            ],
          },
          buy: { id: 'buy', text: '"Bánh mới ra lò thơm phức nhé! Chúc bạn học tốt kỳ này."', choices: [{ label: 'Cảm ơn chị!' }] },
        },
      },
    ];
  }

  if (n.includes('adcbook')) {
    return [
      {
        id: `${buildingId}_f${floor}_book`,
        name: 'Chị Hương (ADCBook)',
        role: 'Trung tâm Sách & Thiết bị Giáo dục Trần Đại Nghĩa',
        spriteKind: 'staff',
        x: 340,
        y: 225,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Chào em tân sinh viên! ADCBook (cơ sở Trần Đại Nghĩa) chuyên sách tham khảo, giáo trình đại cương, bách khoa thư khoa học và văn phòng phẩm Bách khoa."',
            choices: [
              { label: 'Mua sách bài tập Giải tích & Đại số (-40.000đ, +2 Kiến thức)', nextId: 'buy', moneyDelta: -40000, knowledgeDelta: 2 },
              { label: 'Mua bút, vở & thước kỹ thuật (-15.000đ, +1 Kiến thức)', nextId: 'pen', moneyDelta: -15000, knowledgeDelta: 1 },
              { label: 'Em dạo xem kệ sách một vòng ạ!' },
            ],
          },
          buy: { id: 'buy', text: '"Bộ đề cương và sách tham khảo này cực sát đề giữa kỳ HUST đấy. Chúc em đạt CPA cao!"', choices: [{ label: 'Em cảm ơn chị!' }] },
          pen: { id: 'pen', text: '"Đủ đồ dùng học tập rồi nhé! Cần giấy vẽ kỹ thuật hay máy tính cầm tay cứ ghé ADCBook."', choices: [{ label: 'Dạ vâng ạ!' }] },
        },
      },
    ];
  }

  if (n.includes('photo') || n.includes('in tuân') || n.includes('in ấn')) {
    return [
      {
        id: `${buildingId}_f${floor}_copy`,
        name: 'Anh Tài',
        role: `${buildingName} — In giáo trình & Đồ án`,
        spriteKind: 'staff',
        x: 350,
        y: 220,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: `"Chào dân Bách khoa! Tới ${buildingName} in slide bài giảng, đề thi các năm trước hay đóng quyển bìa cứng đồ án tốt nghiệp nào?"`,
            choices: [
              { label: 'In bộ đề thi & bài tập Giải tích (-10.000đ, +1 Kiến thức)', nextId: 'print', moneyDelta: -10000, knowledgeDelta: 1 },
              {
                label: '📘 Bán bản gốc "Vở Giải tích Thủ khoa K56" (+200.000đ)',
                requireItem: 'vo_giai_tich',
                forbidFlag: 'returned_vo_k56',
                consumeItem: 'vo_giai_tich',
                moneyDelta: 200000,
                setFlag: 'sold_vo_k56',
                completeQuestId: 'q_tqb_notebook',
                unlockEasterEggId: 'ee_tqb_k56',
                toastMessage: 'Đã giao Vở Thủ khoa K56 cho tiệm Photo (+200.000đ)!',
                toastTone: 'success',
                nextId: 'sold_vo',
              },
              { label: 'Chú/anh tư vấn bí quyết qua môn đại cương đi!', nextId: 'tip' },
              { label: 'Em ghé hỏi giá trước ạ!' },
            ],
          },
          sold_vo: {
            id: 'sold_vo',
            text: '"Trời đất ơi, hàng hiếm Thủ khoa K56 nét chữ như in! Cầm 200k uống trà sữa cả tuần nhé — mấy khóa sau qua ôn thi chắc chắn tìm mua ầm ầm!"',
            choices: [{ label: 'Cảm ơn anh Tài!' }],
          },
          print: { id: 'print', text: '"Xong bộ tài liệu dày cộp 500đ/tờ rồi nhé! Mang lên Tạ Quang Bửu cày thôi."', choices: [{ label: 'Quá tiện!' }] },
          tip: { id: 'tip', text: '"Cứ in tập đề thi giữa kỳ & cuối kỳ 5 năm gần nhất ra làm đi làm lại là tự tin qua môn!"', choices: [{ label: 'Tin chuẩn luôn anh!' }] },
        },
      },
    ];
  }

  if (n.includes('circle k') || n.includes('tạp hóa') || n.includes('sivimart') || n.includes('winmart') || n.includes('nam phong') || n.includes('đồng tâm')) {
    return [
      {
        id: `${buildingId}_f${floor}_mart`,
        name: n.includes('cô hoa') ? 'Cô Hoa Tạp hóa' : 'Nhân viên Cửa hàng Tiện lợi',
        role: `${buildingName} — Mở 24/7`,
        spriteKind: 'vendor',
        x: 330,
        y: 220,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: `"Chào bạn sinh viên HUST! ${buildingName} có đồ ăn nhanh, cà phê lon và cả đồ ăn vặt cho mấy chú mèo quanh trường đấy!"`,
            choices: [
              {
                label: '🐟 Mua Gói Cá khô & Xúc xích cho Mèo Bách Khoa (-15.000đ)',
                forbidItem: 'ca_kho_meo',
                forbidFlag: 'all_cats_fed',
                moneyDelta: -15000,
                giveItem: 'ca_kho_meo',
                startQuestId: 'q_cat_king',
                toastMessage: 'Đã mua Cá khô & Xúc xích! Tìm 3 Hoàng thượng Mèo ở Sân C1, Hồ Tiền & KTX B9 nhé.',
                toastTone: 'success',
                nextId: 'cat_food',
              },
              { label: 'Bánh mì tam giác & Cà phê lon (-22.000đ, +26 Thể lực)', nextId: 'snack', moneyDelta: -22000, staminaDelta: 26 },
              { label: 'Nghe đồn quanh sân trường có 3 "Hoàng thượng Mèo"?', nextId: 'cat_rumor', startQuestId: 'q_cat_king' },
              { label: 'Mình ghé xem chút rồi đi tiếp!' },
            ],
          },
          cat_food: {
            id: 'cat_food',
            text: '"Mấy chú mèo Bách khoa nghiện món này lắm! Nghe nói có một bé ở Tảng Đá Nhà Nấm (C1), một bé ở bờ Đông Hồ Tiền và một bé đen hay trốn gần hàng rào KTX B9."',
            choices: [{ label: 'Quá dễ thương, đi cho mèo ăn ngay!' }],
          },
          snack: { id: 'snack', text: '"Nạp năng lượng xong cày tiếp nào chàng trai IT1!"', choices: [{ label: 'Cảm ơn nhé!' }] },
          cat_rumor: {
            id: 'cat_rumor',
            text: '"Đúng rồi! Sinh viên trường hay gọi là bộ ba Hoàng thượng HUST: Mèo Mướp C1, Mèo Tam Thể Hồ Tiền và Mèo Đen KTX B9. Nhớ mang cá khô cho chúng nhé!"',
            choices: [{ label: 'Đã ghi vào Sổ Tay [J]!' }],
          },
        },
      },
    ];
  }

  if (n.includes('net') || n.includes('cyber') || n.includes('vikings') || n.includes('laptop') || n.includes('linh kiện') || n.includes('sửa pc')) {
    return [
      {
        id: `${buildingId}_f${floor}_tech`,
        name: 'Tuấn "Build PC"',
        role: `${buildingName} — Phố Công nghệ Lê Thanh Nghị`,
        spriteKind: 'student',
        x: 330,
        y: 215,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: `"Chào đồng môn IT1! Phố Lê Thanh Nghị mệnh danh là 'thủ phủ công nghệ' của sinh viên Bách-Kinh-Xây — từ nâng cấp RAM/SSD cho máy code đến cày game thâu đêm tại ${buildingName}."`,
            choices: [
              { label: 'Ngồi cài Linux & luyện thuật toán cùng hội (-15.000đ, +1 Kiến thức)', nextId: 'code', moneyDelta: -15000, knowledgeDelta: 1 },
              { label: 'Thư giãn bắn vài ván nhẹ (-20.000đ, +8 Thể lực tinh thần)', nextId: 'relax', moneyDelta: -20000, staminaDelta: 8 },
              { label: 'Mình đi tham khảo cấu hình tiếp đây!' },
            ],
          },
          code: { id: 'code', text: '"Dual-boot Ubuntu ngon lành rồi nhé! Làm bài Lab Linux/C trên Nhà B1 khỏi sợ lỗi môi trường."', choices: [{ label: 'Đỉnh luôn!' }] },
          relax: { id: 'relax', text: '"Giải tỏa stress xong nhớ giữ sức để sáng mai dậy sớm điểm danh D3–D5 nhé!"', choices: [{ label: 'Nhất trí!' }] },
        },
      },
    ];
  }

  if (n.includes('nhà c3') || n.includes('c3b') || n.includes('cao đẳng nghề')) {
    const isHactech = n.includes('cao đẳng nghề');
    return [
      {
        id: `${buildingId}_f${floor}_mech`,
        name: isHactech ? 'Thầy Dũng (HACTECH)' : 'Thầy Hưng (Trường Cơ khí SME)',
        role: isHactech ? 'Trường CĐ Nghề Bách Khoa (BK Holdings, 2009)' : `${buildingName} — Trường Cơ khí (SME)`,
        spriteKind: 'lecturer',
        x: 420,
        y: 220,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: isHactech
              ? '"Chào em! Trường Cao đẳng Nghề Bách khoa Hà Nội (HACTECH, thành lập 2009 thuộc BK Holdings) đào tạo thực hành tay nghề cao về Cơ khí, Điện–Điện tử và CNTT ngay cạnh khu Bách Khoa."'
              : `"Chào tân sinh viên! ${buildingName} gắn liền với Trường Cơ khí (SME) — nơi có hệ thống máy tiện CNC, xưởng gia công và các lớp đồ án Chi tiết máy kinh điển của Bách khoa."`,
            choices: [
              { label: 'Tìm hiểu quy trình gia công CNC & cơ điện tử (+1 Kiến thức, -4 Thể lực)', nextId: 'learn', knowledgeDelta: 1, staminaDelta: -4 },
              { label: 'Dạ em đi tham quan xưởng tiếp ạ!' },
            ],
          },
          learn: { id: 'learn', text: '"Kỹ sư Bách khoa dù học CNTT hay Cơ khí cũng cần hiểu thực tế sản xuất — từ lập trình nhúng đến điều khiển máy CNC!"', choices: [{ label: 'Quá bổ ích ạ!' }] },
        },
      },
      {
        id: `${buildingId}_f${floor}_cad`,
        name: 'Phong K68 (SV Cơ khí)',
        role: 'Sinh viên làm đồ án CNC',
        spriteKind: 'student',
        x: 600,
        y: 440,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Anh đang căn chỉnh trục phôi trên máy tiện CNC ở xưởng C3. Mấy bạn IT1 sang đây ngắm đồ án Chi tiết máy cho biết mùi xưởng Bách khoa nhé!"',
            choices: [{ label: 'Chúc anh bảo vệ đồ án điểm A+ nhé!' }],
          },
        },
      },
    ];
  }

  if (n.includes('c9')) {
    return [
      {
        id: `${buildingId}_f${floor}_sem`,
        name: 'Cô Thảo (Trường Kinh tế SEM)',
        role: `Trường Kinh tế (SEM) — Nhà C9 Tầng ${floor}`,
        spriteKind: 'lecturer',
        x: 380,
        y: 215,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Chào em! Nhà C9 là văn phòng và giảng đường của Trường Kinh tế (SEM) — đào tạo Quản trị kinh doanh, Tài chính–Ngân hàng và Phân tích dữ liệu kinh doanh ngay giữa trường kỹ thuật."',
            choices: [
              { label: 'Nghe chia sẻ kết hợp IT & Quản trị kinh doanh (+1 Kiến thức)', nextId: 'ok', knowledgeDelta: 1 },
              { label: 'Dạ em chào cô ạ!' },
            ],
          },
          ok: { id: 'ok', text: '"Sinh viên IT1 biết thêm tư duy sản phẩm và kinh tế công nghiệp sau này làm Tech Lead hay Startup cực kỳ lợi thế!"', choices: [{ label: 'Em cảm ơn cô!' }] },
        },
      },
    ];
  }

  if (n.includes('c10') || n.includes('itims') || n.includes('hitech')) {
    return [
      {
        id: `${buildingId}_f${floor}_itims`,
        name: 'TS. Hoàng (Viện ITIMS / Vật lý KT)',
        role: `${buildingName} — Tầng ${floor}`,
        spriteKind: 'lecturer',
        x: 420,
        y: 220,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Chào em! Khu C10 – ITIMS quy tụ Khoa Vật lý Kỹ thuật và Viện Đào tạo Quốc tế về Khoa học Vật liệu (ITIMS), hợp tác sâu với Pháp & Nhật Bản trong nghiên cứu vi mạch bán dẫn, nano và cảm biến."',
            choices: [
              { label: 'Xem mô hình nghiên cứu chip & vật liệu nano (+1 Kiến thức)', nextId: 'ok', knowledgeDelta: 1 },
              { label: '📝 Dự thi học phần Vật lý Đại cương 1 (PH1110)', action: 'open_exam', examCourseId: 'PH1110' },
              { label: 'Dạ em cảm ơn thầy!' },
            ],
          },
          ok: { id: 'ok', text: '"Công nghệ bán dẫn và vật liệu tiên tiến đang là mũi nhọn quốc gia, kết nối chặt với ngành Thiết kế vi mạch của Bách khoa đấy."', choices: [{ label: 'Rất ấn tượng ạ!' }] },
        },
      },
    ];
  }

  if (n.includes('việt đức') || n.includes('cựu sinh viên') || n.includes('nhà khách') || n.includes('a17')) {
    const isVdz = n.includes('việt đức');
    const isAlumni = n.includes('cựu sinh viên');
    return [
      {
        id: `${buildingId}_f${floor}_host`,
        name: isVdz ? 'Cô Mai (Điều phối VDZ)' : isAlumni ? 'Anh Tùng K58 (Cựu SV)' : 'Chị Hạnh (Lễ tân)',
        role: `${buildingName} — Tầng ${floor}`,
        spriteKind: isAlumni ? 'alumni' : 'staff',
        questId: isAlumni ? 'q_tqb_notebook' : undefined,
        x: 360,
        y: 205,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: isVdz
              ? '"Willkommen! Trung tâm Hợp tác KHKT Việt – Đức (VDZ) thành lập từ năm 1999 giữa HUST và Cơ quan Trao đổi Hàn lâm Đức (DAAD), chuyên đào tạo tiếng Đức và kết nối học bổng kỹ thuật CHLB Đức."'
              : isAlumni
                ? '"Chào đàn em K71! Nhà Cựu sinh viên (BK Alumni House) khánh thành tháng 7/2022 là ngôi nhà chung đầu tiên của mạng lưới Cựu sinh viên Bách khoa tại Việt Nam, nơi kết nối cố vấn nghề nghiệp và học bổng doanh nghiệp."'
                : `"Chào em! ${buildingName} phục vụ đón tiếp chuyên gia, hội thảo quốc tế và các lớp kỹ năng liên kết của Bách khoa."`,
            choices: [
              ...(isAlumni
                ? [
                    {
                      label: '📘 Trao trả "Vở Giải tích Thủ khoa K56" cho anh N.V.T',
                      requireItem: 'vo_giai_tich',
                      consumeItem: 'vo_giai_tich',
                      setFlag: 'returned_vo_k56',
                      moneyDelta: 150000,
                      knowledgeDelta: 4,
                      drlDelta: 5,
                      completeQuestId: 'q_tqb_notebook',
                      unlockEasterEggId: 'ee_tqb_k56',
                      toastMessage: 'Đã hoàn trả Vở Thủ khoa K56 cho mạng lưới Cựu SV! (+150.000đ, +4 Kiến thức, +5 ĐRL)',
                      toastTone: 'success' as const,
                      nextId: 'return_vo',
                    },
                  ]
                : []),
              { label: isVdz ? 'Hỏi cơ hội trao đổi sinh viên Đức (+1 Kiến thức)' : 'Giao lưu & xin lời khuyên định hướng (+1 ĐRL)', nextId: 'ok', knowledgeDelta: isVdz ? 1 : 0, drlDelta: isVdz ? 0 : 1 },
              { label: 'Em đi tham quan phòng trưng bày tiếp ạ!' },
            ],
          },
          return_vo: {
            id: 'return_vo',
            text: '"Ôi trời ơi! Đây đúng là cuốn vở ghi chú của anh Tuấn Thủ khoa K56 làm thất lạc hồi ôn thi cao học trên tầng 9 TQB! Cả hội Cựu SV gửi tặng em 150.000đ học bổng khuyến học và chia sẻ bí kíp học Giải tích cực xịn!"',
            choices: [{ label: 'Tự hào truyền thống Bách khoa anh ơi!' }],
          },
          ok: {
            id: 'ok',
            text: isVdz
              ? '"Nắm vững tiếng Anh/Đức cùng CPA > 3.2 là em có rất nhiều suất học bổng DAAD và chương trình liên kết kỹ thuật!"'
              : '"Thế hệ Cựu sinh viên Bách khoa luôn tự hào về truyền thống từ năm 1956 và luôn sẵn sàng nâng bước sinh viên khóa mới!"',
            choices: [{ label: 'Tuyệt vời ạ!' }],
          },
        },
      },
    ];
  }

  if (n.includes('bể bơi')) {
    return [
      {
        id: `${buildingId}_pool_coach`,
        name: 'Thầy Nam (HLV Bể bơi Bách Khoa)',
        role: 'Bể bơi Bách Khoa • Ngõ 40 Tạ Quang Bửu',
        spriteKind: 'lecturer',
        x: 340,
        y: 120,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Chào sinh viên! Bể bơi Bách Khoa mở khung giờ sáng (05h30–09h00) và chiều tối (15h00–20h00). Giá vé ưu đãi sinh viên HUST khoảng 25.000–50.000đ/lượt (khách ngoài 70k–90k)!"',
            choices: [
              { label: 'Mua vé bơi rèn thể lực 30 phút (-30.000đ, -8 Thể lực, +2 ĐRL)', nextId: 'swim', moneyDelta: -30000, staminaDelta: -8, drlDelta: 2 },
              { label: 'Em xem bể rồi ra Sân vận động tiếp ạ!' },
            ],
          },
          swim: { id: 'swim', text: '"Bơi 4 vòng bể xong người khỏe khoắn hẳn! Vận động đều rất tốt cho dân IT hay ngồi máy tính."', choices: [{ label: 'Sảng khoái quá thầy ơi!' }] },
        },
      },
      {
        id: `${buildingId}_swim_stud`,
        name: 'Khánh K70 (CLB Bơi HUST)',
        role: 'Sinh viên tập bơi Bể Bách Khoa',
        spriteKind: 'student',
        x: 560,
        y: 120,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: '"Chiều tầm 16h–18h bể bơi đông vui lắm! Nhớ mang thẻ sinh viên để mua vé 25k–50k nhé."',
            choices: [{ label: 'Ok cảm ơn bạn!' }],
          },
        },
      },
    ];
  }

  if (n.includes('xây dựng')) {
    return [
      {
        id: `${buildingId}_f${floor}_huce`,
        name: 'Hải (Sinh viên ĐH Xây dựng)',
        role: `Trường ĐH Xây dựng Hà Nội (55 Giải Phóng) — ${buildingName}`,
        spriteKind: 'student',
        x: 350,
        y: 210,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text: `"Ơ chào anh bạn áo đỏ Bách khoa sang giao lưu! Bên này là Trường ĐH Xây dựng Hà Nội (55 Giải Phóng). Bộ ba 'Bách – Kinh – Xây' đi đâu cũng chạm mặt nhau ở quán cơm Trần Đại Nghĩa và phố Lê Thanh Nghị!"`,
            choices: [
              { label: 'Hỏi thăm chuyện làm đồ án Kiến trúc – Kết cấu (+1 Kiến thức)', nextId: 'ok', knowledgeDelta: 1 },
              { label: 'Chúc ông bạn qua hết đồ án kỳ này nhé!' },
            ],
          },
          ok: { id: 'ok', text: '"Bên Xây dựng bọn tôi thức đêm vẽ AutoCAD, Revit trắng mắt; còn dân IT Bách khoa thì debug đến sáng — đúng anh em cùng khổ!"', choices: [{ label: 'Chuẩn không cần chỉnh!' }] },
        },
      },
    ];
  }

  switch (archetype) {
    case 'tqb': {
      if (floor === 1) {
        return [
          makeTqbGuardNpc(490, 92),
          {
            id: `${buildingId}_lib_staff`,
            name: 'Cô Mai',
            role: 'Thủ thư sảnh TQB',
            spriteKind: 'staff',
            x: 225,
            y: 590,
            startNodeId: 'root',
            nodes: {
              root: {
                id: 'root',
                text: '"Chào em IT1! Em cần làm thẻ thư viện, tìm giáo trình Giải tích 1 hay đặt phòng tự học nhóm?"',
                choices: [
                  { label: 'Em muốn hỏi kinh nghiệm tự học ở TQB ạ', nextId: 'tips', knowledgeDelta: 1 },
                  { label: 'Em hỏi khu in ấn & máy bán nước ở đâu ạ?', nextId: 'facilities' },
                  { label: 'Dạ em cảm ơn cô ạ!' },
                ],
              },
              tips: {
                id: 'tips',
                text: '"Tầng 2–3 là sảnh đọc mở, tầng 4–8 dành cho tự học đại cương, còn tầng 9–10 rất yên tĩnh để ôn thi sâu. Em chịu khó lên tầng cao sẽ đỡ bị rủ đi chơi net đấy!" (+1 Kiến thức)',
                choices: [{ label: 'Em cảm ơn cô nhiều ạ!' }],
              },
              facilities: {
                id: 'facilities',
                text: '"Ngay phía Đông sảnh tầng 1 có góc tra cứu và máy bán nước tự động 10k/lon cà phê giúp tỉnh táo khi cày đề."',
                choices: [{ label: 'Tuyệt vời, em qua xem ngay!' }],
              },
            },
          },
        ];
      }
      if (floor >= 4) {
        return [
          {
            id: `${buildingId}_f${floor}_stud`,
            name: 'Minh K69',
            role: `Sinh viên đang ôn thi tại TQB-${floor}01`,
            spriteKind: 'student',
            x: 310,
            y: 550,
            startNodeId: 'root',
            nodes: {
              root: {
                id: 'root',
                text: '"Suỵt... nói khẽ thôi ông ơi! Tôi đang vật lộn với tích phân suy rộng và ma trận nghịch đảo đây. Ông có bí kíp gì không?"',
                choices: [
                  { label: 'Ngồi giải chung 1 bài Đại số cho tỉnh (+1 Kiến thức, -5 Thể lực)', nextId: 'study', knowledgeDelta: 1, staminaDelta: -5 },
                  { label: 'Thôi cố lên nhé, tôi đi dạo xem kệ sách tiếp' },
                ],
              },
              study: {
                id: 'study',
                text: '"Đỉnh thật! Hóa ra bước đổi biến kia tách mẫu như thế. Có ông ngồi học cùng vào đầu nhanh hẳn!"',
                choices: [{ label: 'Hẹn hôm nào rảnh ra TQB cày tiếp!' }],
              },
            },
          },
        ];
      }
      return [];
    }

    case 'soict_b1':
      return floor === 1
        ? [
            {
              id: `${buildingId}_prof`,
              name: 'Thầy Minh',
              role: 'Giảng viên Trường CNTT & TT (SoICT — Nhà B1)',
              spriteKind: 'lecturer',
              x: 420,
              y: 200,
              startNodeId: 'root',
              nodes: {
                root: {
                  id: 'root',
                  text: '"Chào tân sinh viên IT1! Đây là Nhà B1 — đại bản doanh của Trường CNTT & Truyền thông (SoICT). Em mới vào năm nhất mà đã mò sang tận đây tìm hiểu trước rồi à?"',
                  choices: [
                    { label: 'Ngành IT có phải đang "thoái trào" như trên mạng nói không thầy?', setFlag: 'talked_soict_prof', nextId: 'meta' },
                    { label: 'Thầy cho em xin lời khuyên học IT1 kỳ đầu ạ! (+1 Kiến thức)', setFlag: 'talked_soict_prof', nextId: 'advice', knowledgeDelta: 1 },
                    { label: '📝 Dự thi học phần Tin học Đại cương (IT1110)', action: 'open_exam', examCourseId: 'IT1110' },
                    { label: 'Dạ em đi tham quan lab tầng trên ạ!' },
                  ],
                },
                meta: {
                  id: 'meta',
                  text: '"Haha, lên mạng đọc ít thôi! Thời đại AI thì kỹ sư lười code vặt mới bị đào thải, còn ai nắm chắc Toán, Giải thuật và Tư duy hệ thống ở Bách khoa vẫn sống khỏe!"',
                  choices: [{ label: 'Em hiểu rồi, cảm ơn thầy đã tiếp lửa!' }],
                },
                advice: {
                  id: 'advice',
                  text: '"Kỳ 1 đừng chủ quan với Giải tích 1 và Đại số — nhiều bạn IT1 mải cày Valorant rồi toang ngay từ đại cương đấy. Lên tầng 3–4 Nhà B1 xem các anh chị làm đồ án nghiên cứu nhé!"',
                  choices: [{ label: 'Dạ em ghi nhớ ạ!' }],
                },
              },
            },
            {
              id: `${buildingId}_senior`,
              name: 'Anh Khoa K66',
              role: 'Sinh viên năm 4 IT1 (SoICT)',
              spriteKind: 'student',
              x: 580,
              y: 432,
              startNodeId: 'root',
              nodes: {
                root: {
                  id: 'root',
                  text: '"Ơ chú em IT1 K71 mặc áo đỏ tươi thế! Thức đêm chạy deadline ở B1 nhìn chú mà anh nhớ hồi mới vào trường còn tóc dày..."',
                  choices: [
                    { label: 'Anh có mẹo sống sót kỳ 1 không chỉ em với!', nextId: 'tips' },
                    { label: 'Chúc anh qua môn đồ án tốt nghiệp nhé!' },
                  ],
                },
                tips: {
                  id: 'tips',
                  text: '"1. Đừng để mất chuyên cần ở D3–D5. 2. Đừng tin cò trọ quanh Tạ Quang Bửu. 3. Nếu tối đi bi-a Phú Kỳ 148 Lê Thanh Nghị thì cẩn thận mấy bàn tầng 2!"',
                  choices: [{ label: 'Quá uy tín, cảm ơn đại ca!' }],
                },
              },
            },
          ]
        : [
            {
              id: `${buildingId}_f${floor}_lab`,
              name: 'Nhóm Lab AI SoICT',
              role: `Phòng Lab B1-${floor}02`,
              spriteKind: 'student',
              x: 560,
              y: 420,
              startNodeId: 'root',
              nodes: {
                root: {
                  id: 'root',
                  text: '"Mấy con GPU trong phòng lab B1 đang train model ù hết cả tai rồi! Chú em muốn xem demo thị giác máy tính không?"',
                  choices: [
                    { label: 'Cho em xem thử với! (+1 Kiến thức)', nextId: 'ok', knowledgeDelta: 1 },
                    { label: 'Thôi em đi xem các tầng khác tiếp đây!' },
                  ],
                },
                ok: {
                  id: 'ok',
                  text: '"Nhìn cái pipeline nhận diện biển số này — sau này học lên năm 3 em cũng sẽ vào mấy lab ở B1 làm nghiên cứu thế này đấy."',
                  choices: [{ label: 'Quá ngầu!' }],
                },
              },
            },
          ];

    case 'c1':
    case 'union_c2': {
      const ctsvChoices: NpcDef['nodes']['root']['choices'] =
        archetype === 'c1'
          ? [
              {
                label: '🪪 Nộp "Thẻ Sinh viên nhặt được" (Nguyễn Minh Quân K70)',
                requireItem: 'the_sv_roi',
                consumeItem: 'the_sv_roi',
                setFlag: 'returned_sv_card',
                drlDelta: 5,
                moneyDelta: 50000,
                toastMessage: 'Đã trả lại thẻ sinh viên cho phòng CTSV! (+5 ĐRL, +50.000đ)',
                toastTone: 'success',
                nextId: 'card_ok',
              },
              {
                label: '📑 Trình báo bị Lão Tuấn Cò Trọ Ngõ 40 lừa tiền cọc 300k!',
                requireFlag: 'scammed_by_broker',
                forbidFlag: 'exposed_broker',
                setFlag: 'exposed_broker',
                clearFlag: 'scammed_by_broker',
                moneyDelta: 300000,
                drlDelta: 4,
                completeQuestId: 'q_scam_broker',
                toastMessage: 'Phòng CTSV phối hợp công an phường buộc hoàn trả +300.000đ (+4 ĐRL)!',
                toastTone: 'success',
                nextId: 'broker_refund',
              },
              {
                label: '📝 Viết bản kiểm điểm & Lao động công ích để xóa ★ Kỷ luật (-10 Thể lực)',
                minAlert: 1,
                staminaDelta: -10,
                action: 'clear_alert',
                toastMessage: 'Phòng CTSV đã xóa sạch ★ Kỷ luật sau khi bạn khắc phục hậu quả!',
                toastTone: 'success',
                nextId: 'cleared_alert',
              },
            ]
          : [];

      if (archetype === 'c1' && floor === 3) {
        return [
          {
            id: 'c1_f3_ctsv',
            name: 'Cô Lan (Phòng CTSV C1)',
            role: 'Phòng Công tác Sinh viên — Tòa C1 Tầng 3',
            spriteKind: 'staff',
            questId: 'q_scam_broker',
            x: 250,
            y: 295,
            startNodeId: 'root',
            nodes: {
              root: {
                id: 'root',
                text: '"Chào em! Đây là Phòng Công tác Sinh viên (CTSV) Tầng 3 Nhà C1 — nơi xét Điểm rèn luyện, tiếp nhận đồ thất lạc và hỗ trợ sinh viên gặp sự cố lừa đảo hay kỷ luật."',
                choices: [
                  ...ctsvChoices,
                  { label: 'Em hỏi điều kiện đạt "Sinh viên 5 tốt" ạ!', nextId: 'sv5t' },
                  { label: 'Dạ em chào cô ạ!' },
                ],
              },
              card_ok: {
                id: 'card_ok',
                text: '"Tuyệt vời! Bạn Quân K70 tìm thẻ sáng giờ đấy. Phòng CTSV cộng nóng +5 ĐRL vào bảng điểm và gửi chút quà cảm ơn 50.000đ!"',
                choices: [{ label: 'Giúp bạn bè trong trường là niềm vui ạ!' }],
              },
              broker_refund: {
                id: 'broker_refund',
                text: '"Cái gã cò trọ Ngõ 40 Tạ Quang Bửu này trường đã cảnh báo nhiều lần rồi! Cô vừa báo bảo vệ và công an phường tịch thu biển giả, hoàn đủ 300.000đ cọc lại cho em!"',
                choices: [{ label: 'Cháu cảm ơn cô Lan nhiều lắm ạ!' }],
              },
              cleared_alert: {
                id: 'cleared_alert',
                text: '"Biết nhận lỗi và sửa sai là tốt. Đã xóa toàn bộ cảnh cáo ★ Kỷ luật trong hồ sơ eHUST của em rồi nhé!"',
                choices: [{ label: 'Lần sau em sẽ cẩn thận hơn ạ!' }],
              },
              sv5t: {
                id: 'sv5t',
                text: '"Để đạt Sinh viên 5 tốt, em vừa phải giữ GPA cao ở các môn Giải tích/Đại số, vừa cần Điểm rèn luyện xuất sắc, tham gia tình nguyện và rèn luyện thể lực tốt đấy!"',
                choices: [{ label: 'Rõ rồi ạ, em cảm ơn!' }],
              },
            },
          },
        ];
      }

      return floor === 1
        ? [
            {
              id: `${buildingId}_admin`,
              name: archetype === 'union_c2' ? 'Chị Linh (Đoàn TN C2)' : 'Chị Hà (Văn thư Tòa C1)',
              role: archetype === 'union_c2' ? 'Văn phòng Đoàn Thanh niên — Hội Sinh viên C2' : 'Đại sảnh Hành chính Trung tâm C1',
              spriteKind: 'staff',
              x: 560,
              y: 250,
              startNodeId: 'root',
              nodes: {
                root: {
                  id: 'root',
                  text:
                    archetype === 'union_c2'
                      ? '"Chào bạn mới! Đây là tòa C2 — nơi tập trung Đoàn Thanh niên, Hội Sinh viên và Đội Sinh viên Tình nguyện Bách khoa. Bạn muốn tìm hiểu hoạt động cộng điểm rèn luyện không?"'
                      : '"Chào em! Tòa C1 là trung tâm hành chính của Đại học Bách khoa Hà Nội (Phòng Đào tạo T2, Phòng CTSV T3, Hội trường lớn). Em cần hỗ trợ thủ tục gì?"',
                  choices: [
                    ...ctsvChoices,
                    { label: 'Em hỏi điều kiện đạt "Sinh viên 5 tốt" ạ!', nextId: 'sv5t' },
                    { label: 'Cho em đăng ký trực hỗ trợ tân sinh viên (+3 ĐRL)', forbidFlag: 'did_svtn_c1', setFlag: 'did_svtn_c1', nextId: 'svtn', drlDelta: 3, staminaDelta: -6 },
                    { label: 'Em đi tham quan kiến trúc cổ của tòa nhà ạ!' },
                  ],
                },
                card_ok: {
                  id: 'card_ok',
                  text: '"Chị đã chuyển ngay về Phòng CTSV Tầng 3! Bạn Quân K70 sẽ vui lắm đây — tặng em +5 ĐRL và 50.000đ tiền cảm ơn!"',
                  choices: [{ label: 'Quá tuyệt vời ạ!' }],
                },
                broker_refund: {
                  id: 'broker_refund',
                  text: '"Phòng CTSV Tầng 3 đã lập tức cử tổ công tác xử lý gã cò trọ Ngõ 40 và thu hồi trọn 300.000đ trả lại cho em rồi nhé!"',
                  choices: [{ label: 'Cảm ơn nhà trường đã bảo vệ sinh viên!' }],
                },
                cleared_alert: {
                  id: 'cleared_alert',
                  text: '"Đã ghi nhận tinh thần khắc phục và xóa hết ★ Kỷ luật trên hệ thống cho em!"',
                  choices: [{ label: 'Em cảm ơn chị ạ!' }],
                },
                sv5t: {
                  id: 'sv5t',
                  text: '"Để đạt Sinh viên 5 tốt, em vừa phải giữ GPA cao ở các môn Giải tích/Đại số, vừa cần Điểm rèn luyện xuất sắc, tham gia tình nguyện và rèn luyện thể lực tốt đấy!"',
                  choices: [{ label: 'Rõ rồi ạ, em cảm ơn!' }],
                },
                svtn: {
                  id: 'svtn',
                  text: '"Hoan nghênh tinh thần xung kích Bách khoa! Đã ghi nhận cho em 3 Điểm rèn luyện đầu tiên trên eHUST."',
                  choices: [{ label: 'Tuyệt vời!' }],
                },
              },
            },
          ]
        : [];
    }

    case 'd3_d5': {
      const baseLec: NpcDef = {
        id: `${buildingId}_f${floor}_lec`,
        name: floor === 1 ? 'Sinh viên trực sảnh' : 'Thầy Đạt (Giảng viên)',
        role: `${buildingName} — Tầng ${floor}`,
        spriteKind: floor === 1 ? 'student' : 'lecturer',
        x: floor === 1 ? 360 : 305,
        y: floor === 1 ? 150 : 196,
        startNodeId: 'root',
        nodes: {
          root: {
            id: 'root',
            text:
              floor === 1
                ? '"Chào bạn! Dãy D3 là nơi đặt Văn phòng Khoa Toán – Tin & Khoa Lý luận Chính trị. Lưu ý Tầng 1 D3 và D5 bị ngăn bởi sân giữa — muốn sang tòa kia trong nhà phải lên Tầng 2–5 băng qua Dãy nối D3-5 nhé!"'
                : `"Cả lớp chú ý! Hôm nay chúng ta học tiết Giải tích 1 tại tầng ${floor}. Bạn nào đi muộn không kịp quét mã QR trên màn chiếu là mất điểm chuyên cần đấy."`,
            choices: [
              ...(floor >= 3
                ? [
                    {
                      label: '🧭 Thầy ơi phòng Giải tích 1 (D3-5-301) của bạn Nam K71 ở cánh nào ạ?',
                      forbidFlag: 'helped_nam_d3d5',
                      setFlag: 'found_d35_room',
                      advanceQuest: { id: 'q_d3d5_maze', step: 2 },
                      toastMessage: 'Đã biết vị trí phòng D3-5-301! Quay xuống Tầng 2 báo cho Nam K71.',
                      toastTone: 'info' as const,
                      nextId: 'room_hint',
                    },
                  ]
                : []),
              { label: 'Nghe giảng tập trung 15 phút (+1 Kiến thức, -4 Thể lực)', nextId: 'learn', knowledgeDelta: 1, staminaDelta: -4 },
              ...(floor >= 2
                ? [
                    { label: '📝 Vào phòng thi học phần Giải tích 1 (MI1111)', action: 'open_exam' as const, examCourseId: 'MI1111' as const },
                    { label: '📝 Vào phòng thi Đại số Tuyến tính (MI1141)', action: 'open_exam' as const, examCourseId: 'MI1141' as const },
                  ]
                : []),
              { label: 'Hỏi tin đồn quanh khu giảng đường', nextId: 'rumor' },
              { label: 'Chào và đi khám phá các phòng khác' },
            ],
          },
          room_hint: {
            id: 'room_hint',
            text: '"Phòng D3-5-301 nằm ngay cánh cầu nối D3-5 phía Đông trên Tầng 3 này! Cậu nhắn bạn Nam K71 đi theo cầu thang nối phía Đông lên tầng 3 là tới ngay."',
            choices: [{ label: 'Dạ em xuống tầng 2 dẫn bạn ấy lên ngay ạ!' }],
          },
          learn: {
            id: 'learn',
            text: '"Tốt lắm! Nắm chắc phần giới hạn và đạo hàm hôm nay là đỡ sợ bài thi giữa kỳ rồi."',
            choices: [{ label: 'Dạ em cảm ơn thầy!' }],
          },
          rumor: {
            id: 'rumor',
            text: '"Trưa nay ra phố Trần Đại Nghĩa ăn cơm bụi nhớ hỏi giá trước, còn chiều rảnh thì ra Sân vận động Bách khoa đá bóng rèn thể lực nhé!"',
            choices: [{ label: 'Ok luôn!' }],
          },
        },
      };

      if (floor === 2) {
        const lostFreshman: NpcDef = {
          id: 'd3d5_f2_nam_lost',
          name: 'Nam K71 (Tân SV)',
          role: 'Đang lạc đường ở Cầu nối D3-5 Tầng 2',
          spriteKind: 'student',
          questId: 'q_d3d5_maze',
          x: 910,
          y: 265,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text: '"Cứu tôi với ông ơi!! Thời khóa biểu ghi phòng Giải tích 1 là D3-5-301 mà tôi đi từ D3 sang D5 ba vòng rồi vẫn không biết lên chỗ nào!"',
              conditionalRedirects: [
                { requireFlag: 'helped_nam_d3d5', targetNodeId: 'already_helped' },
                { requireFlag: 'found_d35_room', targetNodeId: 'guide_done' },
              ],
              choices: [
                {
                  label: 'Để tôi lên Tầng 3 hỏi Thầy Đạt giúp ông ngay! (Nhận nhiệm vụ)',
                  startQuestId: 'q_d3d5_maze',
                  toastMessage: 'Hãy lên Tầng 3 bên D3 (mở cửa D3-301) hỏi Thầy Đạt!',
                  toastTone: 'info',
                  nextId: 'accepted',
                },
                { label: 'Bình tĩnh nhìn bảng chỉ dẫn, chút tôi quay lại!' },
              ],
            },
            accepted: {
              id: 'accepted',
              text: '"Cảm ơn ông nhiều lắm! Nghe bảo Thầy Đạt đang đứng giảng ở phòng D3-301 trên Tầng 3 ngay cầu thang kia!"',
              choices: [{ label: 'Đợi tôi một phút nhé!' }],
            },
            guide_done: {
              id: 'guide_done',
              text: '"A ông quay lại rồi! Hóa ra đi thang bộ cầu nối D3-5 phía Đông này lên thẳng Tầng 3 là vào phòng D3-5-301 luôn hả?!"',
              choices: [
                {
                  label: 'Chuẩn luôn! Đi theo hướng dẫn lên Tầng 3 kẻo muộn điểm danh!',
                  setFlag: 'helped_nam_d3d5',
                  completeQuestId: 'q_d3d5_maze',
                  unlockEasterEggId: 'ee_d3d5_secret',
                  moneyDelta: 60000,
                  knowledgeDelta: 2,
                  drlDelta: 4,
                  toastMessage: '🧭 Giải cứu thành công Nam K71! (+60.000đ, +2 Kiến thức, +4 ĐRL)',
                  toastTone: 'success',
                  nextId: 'thanks',
                },
              ],
            },
            thanks: {
              id: 'thanks',
              text: '"Kịp giờ quét QR điểm danh rồi! Mời ông 60k uống Highlands tạ ơn, từ nay không bao giờ lạc mê cung D3–D5 nữa!"',
              choices: [{ label: 'Học tốt nhé đồng môn!' }],
            },
            already_helped: {
              id: 'already_helped',
              text: '"Nhờ ông chỉ cầu nối D3-5 mà giờ tôi thuộc nằm lòng mê cung D3–D5 như lòng bàn tay rồi!"',
              choices: [{ label: 'Quá uy tín luôn!' }],
            },
          },
        };
        return [baseLec, lostFreshman];
      }
      return [baseLec];
    }

    case 'c7':
    case 'lecture_hall':
      return [
        {
          id: `${buildingId}_f${floor}_lec`,
          name: floor === 1 ? 'Sinh viên trực sảnh' : 'Thầy Đạt (Giảng viên)',
          role: `${buildingName} — Tầng ${floor}`,
          spriteKind: floor === 1 ? 'student' : 'lecturer',
          x: floor === 1 ? 360 : 340,
          y: floor === 1 ? 150 : 210,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text:
                buildingName.includes('C7')
                  ? `"Chào em! Tòa C7 (10 tầng) tập trung Văn phòng Trường Cơ khí, Trường Điện–Điện tử (SEEE) & Khoa Ngoại ngữ (Tầng ${floor}/${maxFloor}). Giờ cao điểm 06:45 và 11:30 thang máy cực đông!"`
                  : buildingName.includes('D8')
                    ? `"Chào em! Tòa D8 là nơi đặt Văn phòng Trường Vật liệu (SMSE) và nhiều giảng đường mới hiện đại (Tầng ${floor}/${maxFloor})."`
                    : `"Chào em! Đây là ${buildingName} (Tầng ${floor}/${maxFloor}). Các phòng học đều đánh số theo tầng rất dễ tìm."`,
              choices: [
                { label: 'Nghe giảng tập trung 15 phút (+1 Kiến thức, -4 Thể lực)', nextId: 'learn', knowledgeDelta: 1, staminaDelta: -4 },
                { label: 'Hỏi tin đồn quanh khu giảng đường', nextId: 'rumor' },
                { label: 'Chào và đi khám phá các phòng khác' },
              ],
            },
            learn: {
              id: 'learn',
              text: '"Tốt lắm! Nắm chắc phần giới hạn và đạo hàm hôm nay là đỡ sợ bài thi giữa kỳ rồi."',
              choices: [{ label: 'Dạ em cảm ơn thầy!' }],
            },
            rumor: {
              id: 'rumor',
              text: '"Trưa nay ra phố Trần Đại Nghĩa ăn cơm bụi nhớ hỏi giá trước, còn chiều rảnh thì ra Sân vận động Bách khoa đá bóng rèn thể lực nhé!"',
              choices: [{ label: 'Ok luôn!' }],
            },
          },
        },
      ];

    case 'chem_lab':
      return [
        {
          id: `${buildingId}_f${floor}_lab`,
          name: 'Kỹ thuật viên Phòng Thí nghiệm',
          role: `${buildingName} — Tầng ${floor}`,
          spriteKind: 'lecturer',
          x: 420,
          y: 260,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text: `"Chào bạn sinh viên IT1! ${buildingName} gắn với khối nghiên cứu Hóa học, Công nghệ Sinh học–Thực phẩm (Trường HCLS) và Khoa học Vật liệu (SMSE). Nhớ tuân thủ an toàn phòng thí nghiệm nhé!"`,
              choices: [
                { label: 'Em xem tham quan quy trình thí nghiệm (+1 Kiến thức)', nextId: 'ok', knowledgeDelta: 1 },
                { label: 'Dạ em chỉ ghé qua xem rồi đi ạ!' },
              ],
            },
            ok: {
              id: 'ok',
              text: '"Bách khoa là trường kỹ thuật hàng đầu mà, nhìn mấy hệ thống đo đạc tự động này cũng nhiều ứng dụng cho dân CNTT lắm đấy."',
              choices: [{ label: 'Quá thú vị ạ!' }],
            },
          },
        },
      ];

    case 'b9':
    case 'dorm':
      if (floor === 1) {
        return [
          {
            id: `${buildingId}_guard`,
            name: 'Bác Tuấn',
            role: `Bảo vệ ${buildingName}`,
            spriteKind: 'guard',
            x: 310,
            y: 120,
            startNodeId: 'root',
            nodes: {
              root: {
                id: 'root',
                text: `"Chào cháu! ${buildingName} thu lệ phí nội trú chuẩn từ 550.000 – 1.050.000đ/sinh viên/tháng (tùy loại phòng 6–10 người). Nhớ tuyệt đối KHÔNG nấu ăn trong phòng (PCCC) và về trước 23h00 đóng cổng; trèo rào sau bị bác rọi đèn pin là lập biên bản ngay!"`,
                choices: [
                  { label: 'Bác ơi mấy giờ bác đổi ca đi tuần ban đêm ạ?', nextId: 'shift' },
                  { label: 'Dạ cháu nhớ nội quy KTX và giờ giới nghiêm rồi ạ!' },
                ],
              },
              shift: {
                id: 'shift',
                text: '"Ấy chết, hỏi dò lịch trực bảo vệ hả? Cứ đúng 23h15 bác đi một vòng từ cổng ra góc hàng rào sau tòa B9, cách 15 giây lại lia đèn pin một lần đấy — đừng có dại!"',
                choices: [{ label: 'Cháu hỏi cho biết thôi ạ haha!' }],
              },
            },
          },
        ];
      }
      return [
        {
          id: `${buildingId}_f${floor}_mate`,
          name: 'Nam (Bạn cùng phòng)',
          role: `${buildingName} — Tầng ${floor}`,
          spriteKind: 'student',
          questId: buildingId === 'b9' && floor === 3 ? 'q_night_b9_stealth' : undefined,
          x: floor === 3 ? 590 : 320,
          y: floor === 3 ? 330 : 280,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text:
                buildingId === 'b9' && floor === 3
                  ? '"Chào ông bạn IT1 mới dọn vào B9-302! Tôi dán hộ ông góc bàn PC rồi đấy. Bụng đang đói cồn cào sau 23h — mà tối nay rảnh đi giải quyết vụ kèo bi-a Phú Kỳ không?"'
                  : `"Ê ông bạn tầng ${floor}! Tối nhớ về trước 23h00 nhé, không là lại phải ra góc hàng rào cuối sân B9 canh đèn pin bảo vệ trèo vào đấy!"`,
              choices: [
                ...(buildingId === 'b9' && floor === 3
                  ? [
                      {
                        label: '🥖 Đưa Bánh mì nóng Cô Loan cứu đói B9-302 (Vừa lén vượt rào đêm!)',
                        requireItem: 'banh_mi_dem',
                        requireFlag: 'sneaked_b9_night',
                        forbidFlag: 'delivered_b9_bread',
                        consumeItem: 'banh_mi_dem',
                        setFlag: 'delivered_b9_bread',
                        completeQuestId: 'q_night_b9_stealth',
                        moneyDelta: 100000,
                        drlDelta: 4,
                        staminaDelta: 25,
                        toastMessage: '🥷 Hoàn thành Điệp vụ 23h15! (+100.000đ, +4 ĐRL, +25 Thể lực)',
                        toastTone: 'success' as const,
                        nextId: 'bread_ninja',
                      },
                      {
                        label: '🥖 Đưa Bánh mì nóng Cô Loan cho bạn phòng (+60.000đ, +2 ĐRL)',
                        requireItem: 'banh_mi_dem',
                        forbidFlag: 'sneaked_b9_night',
                        consumeItem: 'banh_mi_dem',
                        setFlag: 'delivered_b9_bread',
                        completeQuestId: 'q_night_b9_stealth',
                        moneyDelta: 60000,
                        drlDelta: 2,
                        staminaDelta: 20,
                        toastMessage: 'Đã cứu đói phòng B9-302! (+60.000đ, +2 ĐRL, +20 Thể lực)',
                        toastTone: 'success' as const,
                        nextId: 'bread_normal',
                      },
                      {
                        label: '🔥 Nhận Điệp vụ 23h15: Đi mua bánh mì đêm Cô Loan về B9!',
                        forbidFlag: 'delivered_b9_bread',
                        setFlag: 'talked_b9_mate',
                        startQuestId: 'q_night_b9_stealth',
                        nextId: 'fence',
                      },
                    ]
                  : [{ label: 'Kể tôi nghe vụ hàng rào trèo đêm KTX B9 với!', nextId: 'fence' }]),
                {
                  label: '🎱 Chuyện hội Bi-a Phú Kỳ gài kèo ông thế nào kể lại đi!',
                  forbidFlag: 'helped_phuky_debt',
                  setFlag: 'talked_b9_mate',
                  startQuestId: 'q_phuky_debt',
                  nextId: 'phuky',
                },
                { label: 'Ok ông, tôi đi sắp xếp đồ tiếp đây!' },
              ],
            },
            bread_ninja: {
              id: 'bread_ninja',
              text: '"Đỉnh nóc kịch trần luôn!! Đúng 23h15 lách khe song sắt B9 mang bánh mì nóng hổi về mà không dính đèn pin bảo vệ! Gửi ông 100k tiền ship ninja + share luôn nửa ổ!"',
              choices: [{ label: 'Anh em B9-302 mãi đỉnh!' }],
            },
            bread_normal: {
              id: 'bread_normal',
              text: '"Cứu tinh của đời tôi đây rồi! Cầm 60k tiền bánh mì nhé — lần sau thử cảm giác 23h15 trèo lỗ hổng hàng rào sau B9 xem, hồi hộp hơn cả chạy deadline!"',
              choices: [{ label: 'Haha nhất trí luôn!' }],
            },
            fence: {
              id: 'fence',
              text: '"Tầm tối (18h–6h) góc Cổng Trần Đại Nghĩa có xe Bánh mì nóng Cô Loan. Sau 23h00 bảo vệ đóng cổng thì ông ra lỗ hổng song sắt phía sau tòa B9, canh đèn pin quay đi rồi bấm [C] chui vào!"',
              choices: [{ label: 'Quá chuẩn bài sinh viên Bách khoa!' }],
            },
            phuky: {
              id: 'phuky',
              text: '"Quán Billiards Phú Kỳ ở 148 Lê Thanh Nghị. Đám Hùng \'Rồng\' trên tầng 2 gài tôi ván độ 2 triệu trên cái bàn nghiêng! Ông ra hỏi Cô Ba Trà Đá hoặc Anh Thắng tầng 1 lấy bằng chứng giúp tôi với!"',
              choices: [{ label: 'Để tôi xử lý vụ Phú Kỳ cho ông!' }],
            },
          },
        },
      ];

    case 'phu_ky':
      return floor === 1
        ? [
            {
              id: 'pk_cashier',
              name: 'Anh Thắng',
              role: 'Quản lý Billiards Phú Kỳ (148 Lê Thanh Nghị)',
              spriteKind: 'staff',
              questId: 'q_phuky_debt',
              x: 130,
              y: 120,
              startNodeId: 'root',
              nodes: {
                root: {
                  id: 'root',
                  text: '"Chào mấy em Bách khoa! Tầng 1 giá sinh viên 50.000đ/tiếng nhé. Đánh giao lưu ở đây vui vẻ, còn lên tầng 2 thì cẩn thận mấy bàn góc khuất đang có hội xăm trổ đánh độ."',
                  choices: [
                    { label: 'Thuê bàn đánh 1 ván tập tay (-25.000đ, -4 Thể lực, +vui)', nextId: 'play', moneyDelta: -25000, staminaDelta: -4 },
                    {
                      label: 'Anh kể rõ hơn & cho em xin ghi chú về mánh tầng 2 được không?',
                      forbidFlag: 'helped_phuky_debt',
                      giveItem: 'manh_moi_ban_nghieng',
                      startQuestId: 'q_phuky_debt',
                      advanceQuest: { id: 'q_phuky_debt', step: 2 },
                      toastMessage: 'Nhận Bằng chứng Bàn nghiêng Phú Kỳ! Lên Tầng 2 xử lý Hùng "Rồng".',
                      toastTone: 'info',
                      nextId: 'clue',
                    },
                    { label: 'Dạ em đi xem quanh quán chút ạ!' },
                  ],
                },
                play: {
                  id: 'play',
                  text: '"Cơ thẳng, đánh bi cái mượt đấy! Chịu khó luyện thêm là lên tầng 2 cân kèo được."',
                  choices: [{ label: 'Cảm ơn anh!' }],
                },
                clue: {
                  id: 'clue',
                  text: '"Cầm tờ ghi chú này đi: bọn nó chuyên kê nghiêng chân bàn số 2 trên tầng 2 lệch 2 độ và dùng cây cơ cong đầu! Người lạ toàn đánh hụt bi 8 rồi thua oan tiền cược."',
                  choices: [{ label: 'Thông tin đắt giá thật, em lên tầng 2 ngay!' }],
                },
              },
            },
          ]
        : [
            {
              id: 'pk_tattoo_boss',
              name: 'Hùng "Rồng"',
              role: 'Dân chơi Bi-a độ (Tầng 2 Phú Kỳ)',
              spriteKind: 'tattoo',
              questId: 'q_phuky_debt',
              x: 280,
              y: 150,
              startNodeId: 'root',
              nodes: {
                root: {
                  id: 'root',
                  text: '"Nhìn cái mặt đeo kính mặc áo đỏ Bách khoa thế này mà cũng dám mò lên tầng 2 Phú Kỳ à? Thằng bạn cùng phòng KTX B9 của mày vừa thua bọn tao kèo bi-a độ 2 triệu rồi đấy!"',
                  conditionalRedirects: [{ requireFlag: 'helped_phuky_debt', targetNodeId: 'defeated' }],
                  choices: [
                    {
                      label: '🎱 Đưa Bằng chứng bàn nghiêng & vạch trần mánh gài kèo!',
                      requireItem: 'manh_moi_ban_nghieng',
                      consumeItem: 'manh_moi_ban_nghieng',
                      setFlag: 'helped_phuky_debt',
                      completeQuestId: 'q_phuky_debt',
                      unlockEasterEggId: 'ee_phuky_shark',
                      knowledgeDelta: 2,
                      drlDelta: 3,
                      moneyDelta: 100000,
                      toastMessage: '🎱 Vạch trần kèo bẩn thành công! (+100.000đ, +2 Kiến thức, +3 ĐRL)',
                      toastTone: 'success',
                      nextId: 'expose',
                    },
                    {
                      label: '📐 Dùng kiến thức Hình học chỉ thẳng độ nghiêng chân bàn! (Cần Kiến thức ≥ 5)',
                      minKnowledge: 5,
                      setFlag: 'helped_phuky_debt',
                      completeQuestId: 'q_phuky_debt',
                      unlockEasterEggId: 'ee_phuky_shark',
                      drlDelta: 3,
                      moneyDelta: 100000,
                      toastMessage: '🎱 Vạch trần bằng tư duy Bách khoa! (+100.000đ, +3 ĐRL)',
                      toastTone: 'success',
                      nextId: 'expose',
                    },
                    {
                      label: '🎲 Liều mạng hù dọa dù chưa có bằng chứng! (30% thành công / 70% mất 80k)',
                      chance: 0.3,
                      setFlag: 'helped_phuky_debt',
                      completeQuestId: 'q_phuky_debt',
                      unlockEasterEggId: 'ee_phuky_shark',
                      moneyDelta: 50000,
                      toastMessage: 'Hù trúng tim đen! Hùng "Rồng" chột dạ trả lại tiền!',
                      toastTone: 'success',
                      nextId: 'expose',
                      failNextId: 'bluff_fail',
                      failMoneyDelta: -80000,
                      failStaminaDelta: -8,
                      failToast: 'Bị Hùng "Rồng" bắt bài vì thiếu bằng chứng (-80.000đ)!',
                    },
                    { label: 'Để tôi ra bàn 8-Ball Pool Tầng 2 đánh thắng trực tiếp bọn ông!' },
                  ],
                },
                defeated: {
                  id: 'defeated',
                  text: '"Thôi thôi nể cơ thủ Bách khoa rồi! Nợ nần của thằng bạn phòng B9-302 coi như xí xóa sạch, anh em giao lưu vui vẻ thôi."',
                  choices: [{ label: 'Giữ uy tín nhé!' }],
                },
                expose: {
                  id: 'expose',
                  text: '"Hừ... thằng nhóc IT1 này mắt tinh phết, nhìn ra được góc bàn nghiêng với cây cơ cong cơ à? Lần này bọn tao nể, xóa sạch nợ và trả lại 100k bồi thường cho bạn mày!"',
                  choices: [{ label: 'Lần sau đừng gài sinh viên tụi tôi nữa!' }],
                },
                bluff_fail: {
                  id: 'bluff_fail',
                  text: '"Không có bằng chứng mà dám gáy to à nhóc?! Nộp 80k tiền bàn rồi xuống tầng 1 hỏi Anh Thắng hoặc ra bàn 8-Ball thắng bọn tao đi rồi hãy nói chuyện!"',
                  choices: [{ label: 'Hừ, để tôi đi tìm bằng chứng hoặc chơi 8-Ball phục thù!' }],
                },
              },
            },
          ];

    case 'canteen_cafe':
      return [
        {
          id: `${buildingId}_vendor`,
          name: buildingName.includes('Highlands') || buildingName.includes('Mixue') ? 'Nhân viên Pha chế' : 'Cô Hoa',
          role: `${buildingName} — Quầy gọi món`,
          spriteKind: 'staff',
          x: 280,
          y: 220,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text: `"Chào em Bách khoa! Vào ${buildingName} nạp năng lượng nào, hôm nay em muốn gọi món gì?"`,
              choices: [
                { label: 'Suất cơm / Đồ ăn nóng (-25.000đ, +35 Thể lực)', nextId: 'eat', moneyDelta: -25000, staminaDelta: 35 },
                { label: 'Ly cà phê / Trà sữa tỉnh táo (-30.000đ, +22 Thể lực)', nextId: 'drink', moneyDelta: -30000, staminaDelta: 22 },
                { label: 'Cô/Bạn nghe có tin đồn gì quanh trường không?', nextId: 'rumor' },
                { label: 'Em ghé xem quán rồi đi tiếp ạ!' },
              ],
            },
            eat: {
              id: 'eat',
              text: '"Ngon bổ rẻ chuẩn vị sinh viên nhé! Ăn no rồi quay lại cày Giải tích hoặc đi đá bóng Haxball thôi."',
              choices: [{ label: 'Cảm ơn nhiều ạ!' }],
            },
            drink: {
              id: 'drink',
              text: '"Chúc em học tập hăng say, không ngủ gật trên giảng đường D3–D5!"',
              choices: [{ label: 'Tuyệt vời!' }],
            },
            rumor: {
              id: 'rumor',
              text: '"Nghe mấy đứa bảo tối nay 23h KTX B9 khóa cổng sớm lắm, còn khu phố Lê Thanh Nghị thì mở quán net thâu đêm phục vụ dân IT!"',
              choices: [{ label: 'Cảm ơn thông tin quý giá!' }],
            },
          },
        },
      ];

    case 'medical':
      return [
        {
          id: `${buildingId}_doc`,
          name: 'Bác sĩ Lan',
          role: `${buildingName}`,
          spriteKind: 'doctor',
          x: 340,
          y: 220,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text: buildingName.includes('Y tế')
                ? '"Chào em! Trung tâm Y tế Bách khoa chăm sóc sức khỏe ban đầu và sơ cấp cứu cho cán bộ, sinh viên trong trường. Em thấy mệt chỗ nào không?"'
                : `"Chào em! Đây là ${buildingName} (Bệnh viện Bạch Mai, 78 Giải Phóng) — tuyến cuối tiếp nhận từ Cấp cứu A9 tới Viện Tim mạch Quốc gia. Sinh viên Bách khoa thức đêm code hay mệt quá nhớ khám sớm nhé!"`,
              choices: [
                { label: 'Khám & Uống vitamin hồi sức (-20.000đ, +60 Thể lực)', nextId: 'heal', moneyDelta: -20000, staminaDelta: 60 },
                { label: 'Đo mắt cận miễn phí (+10 Thể lực)', nextId: 'free', staminaDelta: 10 },
                { label: 'Em vẫn khỏe lắm, cảm ơn bác sĩ!' },
              ],
            },
            heal: {
              id: 'heal',
              text: '"Xong rồi nhé! Nhớ đừng để Thể lực tụt về 0 giữa đường kẻo phải nhập viện Bạch Mai đấy."',
              choices: [{ label: 'Em nhớ rồi ạ!' }],
            },
            free: {
              id: 'free',
              text: '"Cận nhẹ thêm 0.25 độ rồi đấy chàng trai IT1! Nhớ nghỉ mắt khi nhìn màn hình lâu nhé."',
              choices: [{ label: 'Haha đúng chất dân IT ạ!' }],
            },
          },
        },
      ];

    case 'sport_hall':
      return [
        {
          id: `${buildingId}_coach`,
          name: 'Thầy Hùng (Giáo dục Thể chất)',
          role: `${buildingName}`,
          spriteKind: 'lecturer',
          x: 380,
          y: 240,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text: '"Chào tân sinh viên! Dân IT đừng ngồi lì phòng KTX mãi — chịu khó xuống Sân vận động Bách khoa đá bóng hoặc tập ở Nhà thi đấu để tăng sức bền nhé!"',
              choices: [
                { label: 'Khởi động tập thể lực tại chỗ (-8 Thể lực, +2 ĐRL)', nextId: 'train', staminaDelta: -8, drlDelta: 2 },
                { label: 'Dạ em sẽ ra sân vận động ngay ạ!' },
              ],
            },
            train: {
              id: 'train',
              text: '"Tốt lắm! Có sức khỏe mới chạy kịp giờ vào lớp từ KTX B9 sang giảng đường D5 chứ!"',
              choices: [{ label: 'Quá chuẩn thầy ơi!' }],
            },
          },
        },
      ];

    case 'shop_service':
    case 'apartment_civic':
    default:
      return [
        {
          id: `${buildingId}_f${floor}_host`,
          name: buildingName.includes('ADCBook') ? 'Nhân viên Nhà sách ADCBook' : 'Người dân / Nhân viên',
          role: `${buildingName} (Tầng ${floor})`,
          spriteKind: 'staff',
          x: 340,
          y: 230,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text: `"Chào cậu sinh viên mặc áo đỏ Bách khoa! Cậu ghé thăm ${buildingName} có việc gì không?"`,
              choices: [
                { label: buildingName.includes('ADCBook') ? 'Mua sách tham khảo Giải tích (-40.000đ, +2 Kiến thức)' : 'Hỏi thăm tin tức quanh khu Bách khoa', nextId: 'info', moneyDelta: buildingName.includes('ADCBook') ? -40000 : 0, knowledgeDelta: buildingName.includes('ADCBook') ? 2 : 0 },
                { label: 'Dạ em đi tham quan khu phố thôi ạ!' },
              ],
            },
            info: {
              id: 'info',
              text: buildingName.includes('ADCBook')
                ? '"Cảm ơn em đã ủng hộ ADCBook! Bộ sách bài tập Giải tích & Đại số này ôn thi cuối kỳ cực chuẩn."'
                : '"Khu vực quanh Tạ Quang Bửu – Trần Đại Nghĩa – Lê Thanh Nghị cái gì cũng có, từ cơm bụi, sửa laptop cho tới quán bi-a. Cậu cứ khám phá thoải mái nhé!"',
              choices: [{ label: 'Cảm ơn nhiều ạ!' }],
            },
          },
        },
      ];
  }
}

export interface OutdoorNpcPlacement {
  id: string;
  landmarkId?: string;
  x?: number;
  y?: number;
  offsetX?: number;
  offsetY?: number;
  npc: NpcDef;
}

export const OUTDOOR_NPCS: OutdoorNpcPlacement[] = [
  {
    id: 'out_svtn_parabol',
    landmarkId: 'gate_parabol',
    offsetX: 90,
    offsetY: 36,
    npc: {
      id: 'npc_out_svtn_parabol',
      name: 'Anh Minh (SVTN Áo xanh)',
      role: 'Đội Sinh viên Tình nguyện Cổng Parabol',
      spriteKind: 'student',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Chào tân sinh viên IT1 vừa bước qua Cổng Parabol! Em có cần anh chỉ đường vào Thư viện Tạ Quang Bửu hay mở Sổ Tay Nhiệm Vụ [J] xem những bí mật đang chờ quanh trường không?"',
          choices: [
            { label: '📋 Mở Sổ Tay Nhiệm Vụ & Easter Eggs [J]', action: 'open_journal' },
            { label: '🗺️ Mở HUSTMap xem toàn bộ bản đồ trường [M]', action: 'open_map' },
            { label: 'Kể em nghe lịch sử 1956 & sơ lược trường mình với!', nextId: 'guide', unlockEasterEggId: 'ee_parabol_photo' },
            { label: 'Em tự đi khám phá trước ạ!' },
          ],
        },
        guide: {
          id: 'guide',
          text: '"Trường ĐH Bách khoa Hà Nội thành lập ngày 15/10/1956 — nhớ con số 1956 đấy nhé! Đi thẳng qua Cổng Parabol sẽ gặp quảng trường Nhà C1 cổ kính, rẽ phải qua Hồ Tiền là Thư viện Tạ Quang Bửu 10 tầng, tiếp nữa là mê cung D3–D5 và tòa C7. Còn KTX B9 nằm phía Đông gần phố Tạ Quang Bửu!"',
          choices: [
            { label: 'Mở HUSTMap đặt GPS luôn!', action: 'open_map' },
            { label: 'Quá rõ ràng, cảm ơn anh!' },
          ],
        },
      },
    },
  },
  {
    id: 'out_xeom_parabol',
    landmarkId: 'gate_parabol',
    offsetX: -86,
    offsetY: 46,
    npc: {
      id: 'npc_out_xeom_parabol',
      name: 'Anh Bình (Xe ôm Công nghệ)',
      role: 'Chờ khách trước Cổng Parabol Giải Phóng',
      spriteKind: 'vendor',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Ê em trai Bách khoa! Nắng nôi hoặc sắp trễ điểm danh không? Anh chở thẳng qua KTX B9, Nhà B1 SoICT hoặc Billiards Phú Kỳ 148 Lê Thanh Nghị giá đồng hạng 15.000đ nhé!"',
          choices: [
            {
              label: '🛵 Chở tới Cổng KTX B9 (-15.000đ)',
              moneyDelta: -15000,
              action: 'fast_travel',
              travelTarget: { x: 3495, y: 1150, label: 'Cổng KTX B9' },
            },
            {
              label: '🛵 Chở tới Nhà B1 SoICT (-15.000đ)',
              moneyDelta: -15000,
              action: 'fast_travel',
              travelTarget: { x: 3340, y: 2270, label: 'Nhà B1 SoICT' },
            },
            {
              label: '🛵 Chở tới Billiards Phú Kỳ 148 LTN (-15.000đ)',
              moneyDelta: -15000,
              action: 'fast_travel',
              travelTarget: { x: 2995, y: 3500, label: 'Billiards Phú Kỳ (148 LTN)' },
            },
            {
              label: '🤝 Trả giá sinh viên còn 5.000đ ra Nhà B1 (55% thành công)',
              chance: 0.55,
              moneyDelta: -5000,
              action: 'fast_travel',
              travelTarget: { x: 3340, y: 2270, label: 'Nhà B1 SoICT (giá hữu nghị 5k)' },
              toastMessage: 'Trả giá thành công 5.000đ! Lên xe phi tới Nhà B1!',
              toastTone: 'success',
              failNextId: 'haggle_fail',
              failMoneyDelta: -20000,
              failToast: 'Anh Bình: "Xăng tăng giá rồi em ơi, cuốc mở hàng lấy 20k nhé!"',
            },
            { label: 'Thôi em đi bộ rèn thể lực ạ!' },
          ],
        },
        haggle_fail: {
          id: 'haggle_fail',
          text: '"Khổ quá xăng lên giá từng tuần em ơi, thôi anh lấy 20.000đ tiền mở hàng buổi sáng nhé, đừng trả giá nữa haha!"',
          choices: [{ label: 'Thôi đành chịu vậy anh ơi haha!' }],
        },
      },
    },
  },
  {
    id: 'out_tea_lady',
    landmarkId: 'gate_tdn',
    offsetX: 60,
    offsetY: 42,
    npc: {
      id: 'npc_out_tea_lady',
      name: 'Cô Ba Trà Đá',
      role: 'Quán Trà đá Cổng Trần Đại Nghĩa',
      spriteKind: 'staff',
      questId: 'q_phuky_debt',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Ngồi xuống làm cốc trà đá 5 nghìn không cháu IT1? Ở cổng Trần Đại Nghĩa này chuyện gì trong Bách khoa cô cũng nắm hết — từ cò trọ Ngõ 40 tới sới bi-a Phú Kỳ!"',
          choices: [
            {
              label: '🥤 Uống trà đá & Nghe tin mật (-5.000đ, +10 Thể lực, nhận manh mối)',
              nextId: 'tea',
              moneyDelta: -5000,
              staminaDelta: 10,
              setFlag: 'heard_broker_warning',
              giveItem: 'manh_moi_ban_nghieng',
              advanceQuest: { id: 'q_phuky_debt', step: 2 },
              toastMessage: 'Đã biết mánh Lão Tuấn Cò Trọ & nhận Bằng chứng Bàn nghiêng Phú Kỳ!',
              toastTone: 'success',
            },
            { label: 'Cháu đi dạo quanh phố tiếp ạ!' },
          ],
        },
        tea: {
          id: 'tea',
          text: '"Nghe kỹ nhé: 1) Thằng Lão Tuấn Cò Trọ đứng cổng KTX B9 chuyên dùng hợp đồng giả lừa cọc 300k đấy! 2) Quán Bi-a Phú Kỳ trên tầng 2 bọn Hùng Rồng kê bàn số 2 nghiêng mép — cầm mảnh giấy ghi chép này của cô lên mà vạch mặt nó! 3) Đêm 22h–4h ngoài bờ Hồ Tiền hay thấy bóng áo hoodie lạ lắm..."',
          choices: [{ label: 'Tin chuẩn không cần chỉnh cô ơi, cháu cảm ơn!' }],
        },
      },
    },
  },
  {
    id: 'out_chutu_day',
    landmarkId: 'gate_tdn',
    offsetX: -82,
    offsetY: 42,
    npc: {
      id: 'npc_out_chutu_day',
      name: 'Chú Tư Nước Mía',
      role: 'Xe Nước mía Cổng Trần Đại Nghĩa (06:00–18:00)',
      spriteKind: 'vendor',
      visibleHours: [6, 18],
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Nước mía siêu sạch ép tắc mát lạnh 12k một ly đây sinh viên ơi! Hôm nay chú có chương trình bốc thăm nắp chai trúng thưởng 20k nữa đấy!"',
          choices: [
            { label: 'Mua ly Nước mía tắc (-12.000đ, +18 Thể lực)', moneyDelta: -12000, staminaDelta: 18, nextId: 'buy' },
            {
              label: '🎲 Bốc thăm may mắn Nắp chai (40% trúng 20.000đ, 60% mất 12.000đ)',
              chance: 0.4,
              moneyDelta: 20000,
              staminaDelta: 15,
              toastMessage: '🎉 Bốc trúng nắp Đặc biệt! Được ly nước mía miễn phí + 20.000đ!',
              toastTone: 'success',
              nextId: 'win',
              failNextId: 'lose',
              failMoneyDelta: -12000,
              failStaminaDelta: 15,
              failToast: 'Trượt giải nhưng vẫn được uống ly nước mía mát lạnh (-12.000đ)!',
            },
            { label: 'Chút nữa tan học cháu quay lại uống ạ!' },
          ],
        },
        buy: { id: 'buy', text: '"Chúc cháu sang giảng đường D3–D5 học sung sức nhé!"', choices: [{ label: 'Cháu cảm ơn chú Tư!' }] },
        win: { id: 'win', text: '"Ôi giời đỏ thế!! Sinh viên Bách khoa bốc đúng nắp vàng 20k rồi, nhận luôn tiền thưởng với ly nước mía miễn phí nhé!"', choices: [{ label: 'Quá hên luôn chú ơi!' }] },
        lose: { id: 'lose', text: '"Chúc bạn may mắn lần sau nhé — vẫn có ly nước mía giải nhiệt 12k ngon lành!"', choices: [{ label: 'Haha cảm ơn chú!' }] },
      },
    },
  },
  {
    id: 'out_coloan_night',
    landmarkId: 'gate_tdn',
    offsetX: -82,
    offsetY: 42,
    npc: {
      id: 'npc_out_coloan_night',
      name: 'Cô Loan Bánh Mì Đêm',
      role: 'Xe Bánh mì nóng & Xôi đêm (18:00–06:00)',
      spriteKind: 'vendor',
      visibleHours: [18, 6],
      questId: 'q_night_b9_stealth',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Tối muộn rồi đói bụng hả cháu IT1? Bánh mì pate chả nóng hổi vừa thổi vừa ăn 20k — mua mang về KTX B9 cứu đói cho thằng bạn cùng phòng luôn không?"',
          choices: [
            {
              label: '🥖 Mua Bánh mì nóng Cô Loan (-20.000đ, +25 Thể lực, nhận đồ Điệp vụ B9)',
              moneyDelta: -20000,
              staminaDelta: 25,
              giveItem: 'banh_mi_dem',
              startQuestId: 'q_night_b9_stealth',
              advanceQuest: { id: 'q_night_b9_stealth', step: 2 },
              toastMessage: 'Đã mua Bánh mì nóng! Hãy lách qua khe rào sau KTX B9 sau 23h!',
              toastTone: 'success',
              nextId: 'bought',
            },
            { label: 'Cô có thấy gì lạ quanh Hồ Tiền ban đêm không?', nextId: 'rumor' },
            { label: 'Cháu ghé hỏi thăm cô chút thôi ạ!' },
          ],
        },
        bought: {
          id: 'bought',
          text: '"Nóng giòn thơm phức nhé! Nếu KTX B9 đóng cổng lúc 23h00 thì cháu ra góc song sắt sau tòa B9, đợi đèn pin bảo vệ quay lưng hãy chui vào!"',
          choices: [{ label: 'Cháu cảm ơn cô Loan nhiều ạ!' }],
        },
        rumor: {
          id: 'rumor',
          text: '"Khuya từ 22h trở đi bên bờ Đông Hồ Tiền hay có cậu sinh viên mặc hoodie tím ngồi ngủ gật, ai cũng tưởng bóng ma K60 đấy, thử ra xem thử đi!"',
          choices: [{ label: 'Nghe rùng rợn mà tò mò ghê cô ơi!' }],
        },
      },
    },
  },
  {
    id: 'out_dcv_guard',
    landmarkId: 'gate_dcv',
    offsetX: 72,
    offsetY: 42,
    npc: {
      id: 'npc_out_dcv_guard',
      name: 'Bác Hải (Bảo vệ Cổng Số 1)',
      role: 'Cổng Số 1 Đại Cồ Việt',
      spriteKind: 'guard',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Chào tân sinh viên! Đây là Cổng Số 1 Đại Cồ Việt danh tiếng đối diện Công viên Thống Nhất. Đi thẳng vào sân là Tòa nhà Hành chính C1 và Tảng đá Nhà Nấm."',
          choices: [
            { label: 'Cháu hỏi giờ làm việc Phòng Đào tạo & CTSV trong C1 ạ!', nextId: 'c1' },
            { label: 'Cháu chào bác, cháu đi tham quan quảng trường ạ!' },
          ],
        },
        c1: {
          id: 'c1',
          text: '"Nhà C1 là nơi đặt Ban Giám đốc, Phòng Đào tạo (Tầng 2) và Phòng Công tác Sinh viên (Tầng 3) — giữ [E] trước cửa để vào làm thủ tục trên eHUST!"',
          choices: [{ label: 'Cháu cảm ơn bác ạ!' }],
        },
      },
    },
  },
  {
    id: 'out_linh_k69',
    landmarkId: 'tang_da_nha_nam',
    offsetX: -76,
    offsetY: 20,
    npc: {
      id: 'npc_out_linh_k69',
      name: 'Linh K69',
      role: 'Sinh viên Trường Kinh tế (SEM — C9)',
      spriteKind: 'student',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Hi cậu K71! Tớ đang đợi bạn chụp ảnh check-in Tảng Đá Nhà Nấm trước Nhà C1. Cậu đã quen lịch đăng ký học phần trên cổng QLĐT / eHUST chưa?"',
          choices: [
            { label: 'Chia sẻ kinh nghiệm đăng ký học phần & tính CPA (+1 Kiến thức)', nextId: 'qldt', knowledgeDelta: 1, forbidFlag: 'linh_qldt_done', setFlag: 'linh_qldt_done' },
            { label: 'Tớ dạo quanh sân C1 thêm lát nhé!' },
          ],
        },
        qldt: {
          id: 'qldt',
          text: '"Đêm mở cổng đăng ký tín chỉ trên hệ thống QLĐT mạng lag còn hơn đánh boss! Mẹo là chuẩn bị sẵn danh sách mã lớp (Giải tích 1, Đại số, Tin học đại cương) trước 15 phút và dùng Wi-Fi 5G."',
          choices: [{ label: 'Quá chuẩn, cảm ơn cậu nhiều!' }],
        },
      },
    },
  },
  {
    id: 'out_photo_nhi',
    landmarkId: 'tang_da_nha_nam',
    offsetX: -108,
    offsetY: -36,
    npc: {
      id: 'npc_out_photo_nhi',
      name: 'Chị Nhi (Nhiếp ảnh Kỷ yếu)',
      role: 'Quảng trường C1 — Tảng Đá Nhà Nấm',
      spriteKind: 'staff',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Chào tân sinh viên áo đỏ Bách khoa! Góc Tảng Đá Nhà Nấm nhìn thẳng sang mặt tiền Nhà C1 và Cổng Parabol lên ảnh đẹp lắm — làm một bộ ảnh kỷ niệm K71 không em?"',
          conditionalRedirects: [{ minAlert: 1, targetNodeId: 'messy' }],
          choices: [
            {
              label: '📸 Chụp bộ ảnh check-in HUST (-20.000đ, +2 ĐRL, mở khóa Easter Egg)',
              moneyDelta: -20000,
              drlDelta: 2,
              unlockEasterEggId: 'ee_parabol_photo',
              setFlag: 'took_c1_photo',
              toastMessage: 'Đã lưu bộ ảnh check-in Bách khoa! (+2 ĐRL)',
              toastTone: 'success',
              nextId: 'shot_ok',
            },
            { label: 'Để hôm nào mặc vest kỷ yếu rồi chụp ạ!' },
          ],
        },
        messy: {
          id: 'messy',
          text: '"Ơ khoan... sao áo đỏ của em có vết bụi rào sắt với còi bảo vệ thế kia? Hình như em đang dính ★ Kỷ luật đấy — sang gặp Bác Sơn C7 hoặc Phòng CTSV C1 (T3) giải quyết trước rồi quay lại chị chụp cho đẹp nhé!"',
          choices: [{ label: 'Haha mắt chị tinh thật, em đi xử lý ngay!' }],
        },
        shot_ok: {
          id: 'shot_ok',
          text: '"Tách tách! Góc sáng này lên cực kỳ oách với áo đỏ HUST và logo Bách khoa phía sau luôn!"',
          choices: [{ label: 'Em cảm ơn chị Nhi!' }],
        },
      },
    },
  },
  {
    id: 'out_cat_c1',
    landmarkId: 'tang_da_nha_nam',
    offsetX: 92,
    offsetY: 42,
    npc: {
      id: 'npc_out_cat_c1',
      name: 'Mèo Mướp "Hoàng Thượng C1"',
      role: 'Thủ lĩnh Mèo Sân C1 – Nhà Nấm',
      spriteKind: 'cat',
      questId: 'q_cat_king',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Meoww~ 🐱 Một chú mèo mướp béo tròn nằm phơi nắng ngay bên Tảng Đá Nhà Nấm, liếc mắt nhìn túi đồ của bạn như đòi cống nạp!"',
          conditionalRedirects: [{ requireFlag: 'fed_cat_c1', targetNodeId: 'fed_done' }],
          choices: [
            {
              label: '🐟 Đút "Gói Cá khô & Xúc xích" cho Hoàng thượng C1!',
              requireItem: 'ca_kho_meo',
              setFlag: 'fed_cat_c1',
              startQuestId: 'q_cat_king',
              advanceQuest: { id: 'q_cat_king', step: 2 },
              drlDelta: 1,
              staminaDelta: 8,
              toastMessage: '🐱 Đã vỗ béo Hoàng thượng Mèo C1! (Còn mèo ở Hồ Tiền & KTX B9)',
              toastTone: 'success',
              nextId: 'fed_now',
            },
            {
              label: '👋 Vuốt ve cái bụng tròn (65% rừ rừ hồi lực / 35% bị cào nhẹ)',
              chance: 0.65,
              staminaDelta: 12,
              drlDelta: 1,
              toastMessage: 'Mèo Mướp kêu rừ rừ đáng yêu (+12 Thể lực, +1 ĐRL)!',
              toastTone: 'success',
              nextId: 'pet_ok',
              failNextId: 'pet_fail',
              failStaminaDelta: -4,
              failToast: 'Á! Hoàng thượng không vui khi bị sờ tay không (-4 Thể lực)!',
            },
            { label: 'Để tôi ra Circle K mua cá khô cho boss nhé!' },
          ],
        },
        fed_now: {
          id: 'fed_now',
          text: '"Meowww~ ❤️ Mèo Mướp ăn ngon lành rồi cọ đầu vào ống quần bạn! Nghe tiếng kêu chắc nó đang báo còn hai đồng bạn ở bờ Đông Hồ Tiền và sau hàng rào KTX B9 nữa."',
          choices: [{ label: 'Đi tìm tiếp 2 Hoàng thượng còn lại!' }],
        },
        fed_done: {
          id: 'fed_done',
          text: '"Rừ rừ~ 🐱 Mèo Mướp no nê đang nằm lim dim vẫy đuôi chào ân nhân!"',
          choices: [{ label: 'Ngoan nhé boss!' }],
        },
        pet_ok: { id: 'pet_ok', text: '"Rừ rừ~ Mèo Mướp cho phép bạn nựng cằm 5 giây! Tâm trạng tốt hẳn lên."', choices: [{ label: 'Dễ thương xỉu!' }] },
        pet_fail: { id: 'pet_fail', text: '"Khè!! Chưa mua Cá khô (ở Circle K hoặc Tạp hóa Cô Hoa) mà dám sờ trẫm tay không à?!"', choices: [{ label: 'Haha xin lỗi boss!' }] },
      },
    },
  },
  {
    id: 'out_cat_hotien',
    x: 1720,
    y: 2245,
    npc: {
      id: 'npc_out_cat_hotien',
      name: 'Mèo Tam Thể "Bờ Hồ Tiền"',
      role: 'Thủ lĩnh Mèo Bờ Đông Hồ Tiền',
      spriteKind: 'cat',
      questId: 'q_cat_king',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Meow~ 🐱 Bé mèo tam thể đang rình cá dưới bóng cây bên bờ Đông Hồ Tiền, vẫy đuôi nhìn bạn!"',
          conditionalRedirects: [{ requireFlag: 'fed_cat_hotien', targetNodeId: 'fed_done' }],
          choices: [
            {
              label: '🐟 Chia Gói Cá khô & Xúc xích cho Mèo Hồ Tiền!',
              requireItem: 'ca_kho_meo',
              setFlag: 'fed_cat_hotien',
              startQuestId: 'q_cat_king',
              advanceQuest: { id: 'q_cat_king', step: 2 },
              drlDelta: 1,
              staminaDelta: 8,
              toastMessage: '🐱 Đã cho Mèo Tam Thể Hồ Tiền ăn!',
              toastTone: 'success',
              nextId: 'fed_now',
            },
            { label: 'Ngắm Hồ Tiền mát gió cùng bé mèo một chút rồi đi!' },
          ],
        },
        fed_now: {
          id: 'fed_now',
          text: '"Măm măm! Mèo Tam Thể ăn xong liếm mép rồi nhìn ra ghế đá bên bờ hồ — hình như tầm đêm khuya 22h–4h hay có một anh áo hoodie K60 ngồi ngủ quên ở đúng chỗ này đấy!"',
          choices: [{ label: 'Ghi nhớ bí mật đêm Hồ Tiền!' }],
        },
        fed_done: {
          id: 'fed_done',
          text: '"Meow~ 🐱 Bé tam thể đang phơi gió mát rượi cạnh mặt Hồ Tiền."',
          choices: [{ label: 'Tạm biệt nhé!' }],
        },
      },
    },
  },
  {
    id: 'out_cat_b9',
    landmarkId: 'fence_b9',
    offsetX: -68,
    offsetY: 32,
    npc: {
      id: 'npc_out_cat_b9',
      name: 'Mèo Đen "KTX B9"',
      role: 'Thủ lĩnh Mèo Khe Song sắt B9',
      spriteKind: 'cat',
      questId: 'q_cat_king',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Mew! 🐱 Một chú mèo đen mắt vàng lấp ló ngay cạnh lỗ hổng song sắt KTX B9!"',
          conditionalRedirects: [{ requireFlag: 'fed_cat_b9', targetNodeId: 'fed_done' }],
          choices: [
            {
              label: '🐟 Đút Cá khô & Xúc xích cho Mèo Đen B9!',
              requireItem: 'ca_kho_meo',
              setFlag: 'fed_cat_b9',
              startQuestId: 'q_cat_king',
              advanceQuest: { id: 'q_cat_king', step: 2 },
              drlDelta: 1,
              staminaDelta: 8,
              toastMessage: '🐱 Đã cho Mèo Đen KTX B9 ăn!',
              toastTone: 'success',
              nextId: 'fed_now',
            },
            { label: 'Thủ thỉ hỏi mèo giờ bảo vệ B9 đi tuần!' },
          ],
        },
        fed_now: {
          id: 'fed_now',
          text: '"Meow~ 🐱 Mèo Đen ăn ngon lành rồi ra hiệu cho bạn: cứ thấy ánh đèn pin vàng của bác bảo vệ quét về bên kia là bấm [C] chui khe rào cái vèo!"',
          choices: [{ label: 'Quá xịn luôn!' }],
        },
        fed_done: {
          id: 'fed_done',
          text: '"Mew~ 🐱 Mèo Đen gật gù như một ninja thực thụ canh khe rào B9."',
          choices: [{ label: 'Hẹn gặp lại nhé!' }],
        },
      },
    },
  },
  {
    id: 'out_broker_b9',
    landmarkId: 'gate_b9',
    offsetX: -118,
    offsetY: 16,
    npc: {
      id: 'npc_out_broker_b9',
      name: 'Lão Tuấn "Cò Trọ"',
      role: 'Cò môi giới Ngõ 40 Tạ Quang Bửu',
      spriteKind: 'broker',
      questId: 'q_scam_broker',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Suỵt... tân sinh viên K71 phải không? Đang tìm trọ hả? Ngõ 40 ngay kia chú có phòng khép kín full đồ 1 triệu rưỡi bao điện nước, đặt cọc giữ phòng 300k luôn không hết đấy!"',
          conditionalRedirects: [
            { requireFlag: 'exposed_broker', targetNodeId: 'exposed_done' },
            { requireFlag: 'scammed_by_broker', targetNodeId: 'after_scam' },
          ],
          choices: [
            {
              label: '🕵️ Vạch mặt điều khoản lừa đảo Ngõ 40! (Đã nghe Cô Ba Trà Đá hoặc Kiến thức ≥ 4)',
              requireFlag: 'heard_broker_warning',
              setFlag: 'exposed_broker',
              giveItem: 'hop_dong_co_tro',
              completeQuestId: 'q_scam_broker',
              drlDelta: 6,
              moneyDelta: 80000,
              toastMessage: 'Đã vạch mặt Cò trọ Ngõ 40 cứu Huy K71! (+80.000đ, +6 ĐRL)',
              toastTone: 'success',
              nextId: 'expose_ok',
            },
            {
              label: '🧠 Phân tích lỗ hổng pháp lý hợp đồng giả! (Cần Kiến thức ≥ 4)',
              minKnowledge: 4,
              forbidFlag: 'heard_broker_warning',
              setFlag: 'exposed_broker',
              giveItem: 'hop_dong_co_tro',
              completeQuestId: 'q_scam_broker',
              drlDelta: 6,
              moneyDelta: 80000,
              toastMessage: 'Đã vạch mặt Cò trọ bằng kiến thức thực tế! (+80.000đ, +6 ĐRL)',
              toastTone: 'success',
              nextId: 'expose_ok',
            },
            {
              label: '💸 Tin lời cọc ngay 300.000đ giữ phòng giá hời!',
              moneyDelta: -300000,
              setFlag: 'scammed_by_broker',
              startQuestId: 'q_scam_broker',
              advanceQuest: { id: 'q_scam_broker', step: 2 },
              toastMessage: 'Cảnh báo: Bị Cò trọ lấy mất 300.000đ! Hãy tới Phòng CTSV C1 (Tầng 3) báo ngay!',
              toastTone: 'warn',
              nextId: 'scammed',
            },
            { label: 'Thôi cháu ở KTX B9 rồi, không thuê ngoài đâu ạ!' },
          ],
        },
        expose_ok: {
          id: 'expose_ok',
          text: '"Hả?! Sao nhóc biết hợp đồng này không có dấu chủ nhà lại còn biết chiêu thu cọc biến mất?! Thôi chết bảo vệ B9 đang ra... ta chuồn đây!"',
          choices: [{ label: 'Không cho gã này lừa sinh viên Bách khoa nữa!' }],
        },
        scammed: {
          id: 'scammed',
          text: '"Hehe cảm ơn 300k tiền cọc nhé, chiều chú gọi chủ nhà... ờ mà số máy thuê bao rồi nhóc ạ! (Mẹo: Mang biên lai lên Phòng CTSV Tòa C1 Tầng 3 gặp Cô Lan đòi lại công bằng!)"',
          choices: [{ label: 'Chết dở! Mình phải lên Nhà C1 Phòng CTSV báo ngay!' }],
        },
        after_scam: {
          id: 'after_scam',
          text: '"Cháu có biên lai viết tay thì cứ lên Phòng CTSV Nhà C1 mà kiện nhé, chú không trả đâu haha!"',
          choices: [{ label: 'Đợi đấy, tôi lên Phòng CTSV C1 ngay!' }],
        },
        exposed_done: {
          id: 'exposed_done',
          text: '"Thôi tha cho tôi đi sinh viên IT1... Từ hôm bị các cậu và Phòng CTSV lập biên bản, tôi bỏ nghề cò trọ Ngõ 40 luôn rồi..."',
          choices: [{ label: 'Biết điều thế là tốt!' }],
        },
      },
    },
  },
  {
    id: 'out_huy_k71',
    landmarkId: 'gate_b9',
    offsetX: -124,
    offsetY: 74,
    npc: {
      id: 'npc_out_huy_k71',
      name: 'Huy K71 (Tân SV)',
      role: 'Đứng phân vân trước Cổng KTX B9',
      spriteKind: 'student',
      questId: 'q_scam_broker',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Cậu ơi ông chú áo đỏ sẫm kia bảo có phòng Ngõ 40 giá rẻ lắm mà bắt cọc trước 300k, tớ đang phân vân quá..."',
          conditionalRedirects: [{ requireFlag: 'exposed_broker', targetNodeId: 'saved' }],
          choices: [
            {
              label: 'Đừng cọc vội! Để tôi kiểm tra Cô Ba Trà Đá hoặc vạch mặt lão ấy giúp cậu!',
              startQuestId: 'q_scam_broker',
              nextId: 'wait_help',
            },
            { label: 'Thận trọng kiểm tra giấy tờ chính chủ nhé!' },
          ],
        },
        wait_help: {
          id: 'wait_help',
          text: '"May quá có cậu nhắc! Tớ đợi ở đây nhé — nghe bảo Cô Ba Trà Đá ở Cổng Trần Đại Nghĩa biết rõ lai lịch lão cò trọ này lắm!"',
          choices: [{ label: 'Để tôi đi hỏi hoặc tự vạch mặt lão!' }],
        },
        saved: {
          id: 'saved',
          text: '"Ôi may quá có cậu vạch mặt Lão Tuấn giúp tớ giữ được 300k tiền ăn cả tuần! Mời cậu 20k trà chanh cảm ơn nhé!"',
          choices: [
            {
              label: 'Cảm ơn Huy nhé! (+20.000đ)',
              forbidFlag: 'huy_thanked',
              setFlag: 'huy_thanked',
              moneyDelta: 20000,
              toastMessage: 'Nhận quà cảm ơn từ Huy K71 (+20.000đ)!',
              toastTone: 'success',
            },
            { label: 'Anh em K71 giúp nhau thôi, không cần đâu!' },
          ],
        },
      },
    },
  },
  {
    id: 'out_lam_k60',
    x: 1645,
    y: 2245,
    npc: {
      id: 'npc_out_lam_k60',
      name: 'Anh Lâm "K60 Bờ Hồ Tiền"',
      role: 'Xuất hiện khung giờ Đêm 22:00–05:00',
      spriteKind: 'hoodie',
      visibleHours: [22, 5],
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"...Này cậu em mặc áo đỏ... Khóa K60 mà giờ này anh vẫn còn ngồi bên Hồ Tiền chưa ra nổi khỏi trường đây... Có thấy lạnh sống lưng không? 👻"',
          conditionalRedirects: [{ requireFlag: 'met_lam_k60', targetNodeId: 'chill' }],
          choices: [
            {
              label: '😰 Bắt chuyện: Anh là tiền bối khóa K60 thật hay tin đồn ma Hồ Tiền?!',
              setFlag: 'met_lam_k60',
              knowledgeDelta: 3,
              unlockEasterEggId: 'ee_ho_tien_midnight',
              toastMessage: '🌙 Khám phá Truyền thuyết K60 Bờ Hồ Tiền! (+3 Kiến thức)',
              toastTone: 'success',
              nextId: 'reveal',
            },
            { label: 'Thôi đêm khuya em xin phép đi trước ạ!!' },
          ],
        },
        reveal: {
          id: 'reveal',
          text: '"Haha đùa chút thôi! Anh là Lâm K60 học cao học bên SoICT, chiều làm đồ án mệt quá ngủ quên trên ghế đá tới đêm! Tặng chú em 3 điểm Kiến thức và 1 mật mã bí mật: khi đi ngoài sân trường hãy gõ đúng 4 phím số năm thành lập HUST (1-9-5-6) thử xem điều kỳ diệu nhé!"',
          choices: [{ label: 'Ôi giời hết cả hồn, cảm ơn bí mật 1956 của anh!' }],
        },
        chill: {
          id: 'chill',
          text: '"Gió Hồ Tiền nửa đêm mát thật! Nhớ thử gõ bí mật 4 phím \'1956\' lúc đứng ngoài trời để mở khóa phần thưởng thành lập trường nhé!"',
          choices: [{ label: 'Em nhớ rồi anh ơi!' }],
        },
      },
    },
  },
  {
    id: 'out_khoa_icpc',
    x: 3340,
    y: 2225,
    npc: {
      id: 'npc_out_khoa_icpc',
      name: 'Anh Khoa "ICPC Grandmaster"',
      role: 'Trước sảnh Nhà B1 SoICT — Đấu trường Thuật toán',
      spriteKind: 'hoodie',
      questId: 'q_soict_bug',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Chào tân binh IT1 đứng trước đại bản doanh B1 SoICT! Muốn lấy USB Tài liệu ICPC & học bổng 200k của CLB Thuật toán không? Vượt qua 3 câu hỏi Debug – Toán học thực chiến của anh!"',
          conditionalRedirects: [{ requireFlag: 'passed_icpc_quiz', targetNodeId: 'already_passed' }],
          choices: [
            {
              label: '💻 Chấp nhận Thử thách Debug ICPC!',
              startQuestId: 'q_soict_bug',
              advanceQuest: { id: 'q_soict_bug', step: 2 },
              nextId: 'q1',
            },
            { label: 'Để em ôn thêm Giải tích & C rồi quay lại!' },
          ],
        },
        q1: {
          id: 'q1',
          text: '"Câu 1/3: Tìm kiếm nhị phân (Binary Search) trên mảng đã sắp xếp kích thước n có độ phức tạp thời gian xấu nhất là bao nhiêu?"',
          choices: [
            { label: 'A. O(n)', staminaDelta: -4, nextId: 'wrong_q1' },
            { label: 'B. O(log n)', nextId: 'q2' },
            { label: 'C. O(n log n)', staminaDelta: -4, nextId: 'wrong_q1' },
          ],
        },
        wrong_q1: {
          id: 'wrong_q1',
          text: '"Chưa chuẩn! Mỗi bước chia đôi khoảng tìm kiếm nên số bước tối đa tỉ lệ theo logarit cơ số 2. (-4 Thể lực) Thử lại nhé!"',
          choices: [{ label: 'Thử lại Câu 1', nextId: 'q1' }],
        },
        q2: {
          id: 'q2',
          text: '"Chính xác! Câu 2/3: Trong ngôn ngữ C (nhập môn lập trình B1), nguyên nhân kinh điển nhất gây lỗi Segmentation Fault là gì?"',
          choices: [
            { label: 'A. Quên dấu chấm phẩy cuối dòng (;) khi biên dịch', staminaDelta: -4, nextId: 'wrong_q2' },
            { label: 'B. Truy cập vùng nhớ không hợp lệ / con trỏ NULL / tràn chỉ số mảng', nextId: 'q3' },
            { label: 'C. Dùng vòng lặp for thay cho while', staminaDelta: -4, nextId: 'wrong_q2' },
          ],
        },
        wrong_q2: {
          id: 'wrong_q2',
          text: '"Sai rồi! Thiếu dấu ; là lỗi Compile Error, còn Segfault xảy ra lúc chạy (Runtime) do chạm nhầm bộ nhớ! (-4 Thể lực)"',
          choices: [{ label: 'Làm lại Câu 2', nextId: 'q2' }],
        },
        q3: {
          id: 'q3',
          text: '"Quá mượt! Câu cuối 3/3 (Giải tích Bách khoa): Đạo hàm của hàm hợp f(x) = ln(x² + 1) bằng gì?"',
          choices: [
            { label: 'A. 1 / (x² + 1)', staminaDelta: -4, nextId: 'wrong_q3' },
            { label: 'B. 2x / (x² + 1)', nextId: 'victory', setFlag: 'passed_icpc_quiz', giveItem: 'usb_icpc', completeQuestId: 'q_soict_bug', moneyDelta: 200000, knowledgeDelta: 5, drlDelta: 3, toastMessage: '💾 Vượt qua Thử thách SoICT B1! (+200.000đ, +5 Kiến thức, +3 ĐRL, USB ICPC)', toastTone: 'success' },
            { label: 'C. 2x · ln(x² + 1)', staminaDelta: -4, nextId: 'wrong_q3' },
          ],
        },
        wrong_q3: {
          id: 'wrong_q3',
          text: '"Quên nhân đạo hàm hàm trong (x² + 1)\' = 2x rồi chú em ơi! (-4 Thể lực)"',
          choices: [{ label: 'Chọn lại Câu 3', nextId: 'q3' }],
        },
        victory: {
          id: 'victory',
          text: '"Tuyệt đối điện ảnh!! Cả Giải thuật, Con trỏ C lẫn Giải tích đều qua ngon ơ! Cầm ngay USB Tài liệu ICPC + 200.000đ quỹ CLB, lên năm 2 nhớ vào đội tuyển SoICT nhé!"',
          choices: [{ label: 'Quá đỉnh anh Khoa ơi!' }],
        },
        already_passed: {
          id: 'already_passed',
          text: '"Chú em IT1 đạt chuẩn ICPC rồi! Đem USB tài liệu về phòng KTX B9-302 mà cày đề nhé!"',
          choices: [{ label: 'Chiến thôi anh!' }],
        },
      },
    },
  },
  {
    id: 'out_parking_d3d5',
    landmarkId: 'parking_d3d5',
    offsetX: -75,
    offsetY: 26,
    npc: {
      id: 'npc_out_parking_d3d5',
      name: 'Anh Long',
      role: 'Nhân viên Bãi giữ xe D3 – D5',
      spriteKind: 'staff',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Vào bãi D3–D5 nhớ xếp xe gọn gàng đúng vạch nhé em! Ở đây gửi từ 6h sáng tới 21h tối: thẻ sinh viên 2.000đ, không thẻ 3.000đ (tối 4.000đ)."',
          choices: [
            { label: 'Anh ơi phân biệt giúp em tòa D3 với D5 với ạ!', nextId: 'help' },
            { label: 'Dạ em cảm ơn anh!' },
          ],
        },
        help: {
          id: 'help',
          text: '"Dãy phía Bắc (sát Cổng Trần Đại Nghĩa / C7) là D3 — có Khoa Toán Tin; dãy song song phía Nam là D5; còn khối nhà nối dọc đầu Đông giữa 2 tòa chính là Dãy nối D3-5!"',
          choices: [{ label: 'Dễ nhớ hẳn luôn anh ơi!' }],
        },
      },
    },
  },
  {
    id: 'out_son_c7',
    landmarkId: 'parking_c7',
    offsetX: -66,
    offsetY: 38,
    npc: {
      id: 'npc_out_son_c7',
      name: 'Bác Sơn (Bảo vệ C7)',
      role: 'Trực Bãi xe & Sảnh Tòa C7',
      spriteKind: 'guard',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Chào tân sinh viên! Trước tòa C7 giờ cao điểm 7h sáng với 11h30 trưa hàng nghìn xe ra vào, ai cũng vội chạy kịp thang máy!"',
          conditionalRedirects: [{ minAlert: 1, targetNodeId: 'alert_help' }],
          choices: [
            { label: 'Bác ơi Tòa C7 gồm các viện/trường nào ạ?', nextId: 'info' },
            { label: 'Cháu chào bác, cháu đi tiếp ạ!' },
          ],
        },
        info: {
          id: 'info',
          text: '"Nhà C7 10 tầng cực kỳ khang trang — đặt văn phòng Trường Cơ khí, Trường Điện–Điện tử (SEEE), Khoa Ngoại ngữ và cả tầng thực hành máy tính đấy!"',
          choices: [{ label: 'Dạ cháu cảm ơn bác Sơn!' }],
        },
        alert_help: {
          id: 'alert_help',
          text: '"Ơ cậu sinh viên kia có dấu cảnh báo ★ Kỷ luật trên hệ thống đúng không? Nếu biết hối cải thì phụ bác dọn xếp hàng xe máy bãi C7 10 phút, bác báo xóa hết ★ Kỷ luật cho!"',
          choices: [
            {
              label: '🛠️ Phụ bác Sơn sắp xếp bãi xe C7 để xóa ★ Kỷ luật (-12 Thể lực)',
              staminaDelta: -12,
              action: 'clear_alert',
              toastMessage: 'Đã dọn gọn bãi xe C7 cùng bác Sơn & xóa sạch ★ Kỷ luật!',
              toastTone: 'success',
              nextId: 'cleared',
            },
            { label: 'Cháu xin lỗi, lát cháu quay lại phụ bác ạ!' },
          ],
        },
        cleared: {
          id: 'cleared',
          text: '"Tốt lắm, làm việc nhiệt tình gọn gàng đấy! Bác đã xóa sạch lỗi vi phạm lần này cho cháu rồi."',
          choices: [{ label: 'Cháu cảm ơn bác nhiều lắm ạ!' }],
        },
      },
    },
  },
  {
    id: 'out_vy_k70',
    landmarkId: 'svd_ktx',
    offsetX: -70,
    offsetY: 50,
    npc: {
      id: 'npc_out_vy_k70',
      name: 'Vy K70 (CLB Bóng rổ)',
      role: 'Sân Bóng rổ KTX Bách Khoa',
      spriteKind: 'student',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Ê cậu áo đỏ K71 đi ngang sân KTX đấy à? Thử ném 1 quả 3 điểm cùng tụi tớ không — trúng là thưởng ngay 30k tiền nước với +3 ĐRL!"',
          choices: [
            {
              label: '🏀 Thử ném quả 3 điểm (50% vào rổ -> +30.000đ & +3 ĐRL)',
              chance: 0.5,
              moneyDelta: 30000,
              drlDelta: 3,
              staminaDelta: -5,
              toastMessage: '🏀 BỤP! Cú ném 3 điểm ngọt lịm! (+30.000đ, +3 ĐRL)',
              toastTone: 'success',
              nextId: 'swish',
              failNextId: 'brick',
              failStaminaDelta: -5,
              failToast: 'Bóng đập vành bật ra ngoài (-5 Thể lực)! Làm lại không?',
            },
            { label: 'Hẹn chiều tớ ra giao lưu sau nhé!' },
          ],
        },
        swish: {
          id: 'swish',
          text: '"Swishhh!! Dân IT1 mà tay ném chuẩn thế! Đây 30k mua nước tăng lực với cộng thêm điểm thể thao cho cậu!"',
          choices: [{ label: 'Đỉnh luôn Vy ơi!' }],
        },
        brick: {
          id: 'brick',
          text: '"Ối hơi nhẹ lực tí rồi, bóng dội vành ra ngoài mất tiêu! Chịu khó tập thêm ở Nhà TC nhé haha."',
          choices: [{ label: 'Lần sau chắc chắn vào rổ!' }],
        },
      },
    },
  },
  {
    id: 'out_svd_coach',
    landmarkId: 'svd_bk',
    offsetX: -120,
    offsetY: 0,
    npc: {
      id: 'npc_out_svd_coach',
      name: 'Thầy Quang',
      role: 'Khoa Giáo dục Thể chất — Sân VĐ Bách Khoa',
      spriteKind: 'lecturer',
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Chào tân sinh viên! Chiều nay sân cỏ Bách khoa mát gió lắm, vào chạy 2 vòng đường pitch rèn sức bền chuẩn bị kiểm tra chạy bền GDTC không?"',
          choices: [
            { label: 'Chạy 2 vòng Sân vận động (-10 Thể lực, +2 ĐRL)', nextId: 'run', staminaDelta: -10, drlDelta: 2 },
            { label: 'Hẹn thầy lát nữa em chạy ạ!' },
          ],
        },
        run: {
          id: 'run',
          text: '"Sức bền cải thiện rõ rệt đấy! Dân Bách khoa học giỏi nhưng cũng phải khỏe mới leo nổi thang bộ C7 khi hỏng thang máy!"',
          choices: [{ label: 'Chuẩn luôn thầy ơi!' }],
        },
      },
    },
  },
];
