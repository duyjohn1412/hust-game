import { BuildingArchetype, NpcDef } from '../types/map';

export function makeTqbGuardNpc(x: number, y: number): NpcDef {
  return {
    id: 'npc_tqb_guard',
    name: 'Bác Hùng',
    role: 'Bảo vệ Thư viện Tạ Quang Bửu',
    spriteKind: 'guard',
    x,
    y,
    startNodeId: 'root',
    nodes: {
      root: {
        id: 'root',
        text: '"Chào cháu tân sinh viên! Vào Thư viện Tạ Quang Bửu nhớ nói khẽ, không mang đồ ăn và đưa mã QR trên app eHUST qua cổng kiểm soát nhé."',
        choices: [
          { label: 'Cháu chào bác, mở app eHUST quét QR ngay ạ!', action: 'unlock_tqb_qr' },
          { label: 'Bác ơi mùa thi mấy giờ TQB hết chỗ ạ?', nextId: 'rush' },
          { label: 'Cháu nghe đồn trên tầng 9 có "Vở Giải tích Thủ khoa"?', nextId: 'rumor' },
          { label: 'Lách qua cổng luôn không thèm quét!', alertDelta: 1, action: 'unlock_tqb_qr' },
        ],
      },
      rush: {
        id: 'rush',
        text: '"Ôi giời ơi, tuần ôn thi cuối kỳ 7 giờ sáng sinh viên đã xếp hàng dài từ sảnh ra tận Hồ Tiền rồi cháu! Muốn có bàn đẹp tầng 4–8 phải dậy từ 6h30."',
        choices: [
          { label: 'Cháu nhớ rồi ạ! Quét QR vào thư viện luôn', action: 'unlock_tqb_qr' },
          { label: 'Cảm ơn bác, để cháu đứng ngoài hóng gió thêm lát' },
        ],
      },
      rumor: {
        id: 'rumor',
        text: '"Nghe mấy anh khóa trên đồn thế thôi chứ bác thấy quyển sổ công thức viết tay hay kẹt ở kệ sách tầng 9–10 góc nhìn ra Hồ Tiền đấy. Lên đấy học yên tĩnh lắm!"',
        choices: [
          { label: 'Quá đỉnh, cháu quét QR lên tìm luôn!', action: 'unlock_tqb_qr' },
          { label: 'Để cháu ghi vào Sổ nhớ, cảm ơn bác!' },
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
              { label: 'Chú/anh tư vấn bí quyết qua môn đại cương đi!', nextId: 'tip' },
              { label: 'Em ghé hỏi giá trước ạ!' },
            ],
          },
          print: { id: 'print', text: '"Xong bộ tài liệu dày cộp 500đ/tờ rồi nhé! Mang lên Tạ Quang Bửu cày thôi."', choices: [{ label: 'Quá tiện!' }] },
          tip: { id: 'tip', text: '"Cứ in tập đề thi giữa kỳ & cuối kỳ 5 năm gần nhất ra làm đi làm lại là tự tin qua môn!"', choices: [{ label: 'Tin chuẩn luôn anh!' }] },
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
        spriteKind: 'staff',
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
              { label: isVdz ? 'Hỏi cơ hội trao đổi sinh viên Đức (+1 Kiến thức)' : 'Giao lưu & xin lời khuyên định hướng (+1 ĐRL)', nextId: 'ok', knowledgeDelta: isVdz ? 1 : 0, drlDelta: isVdz ? 0 : 1 },
              { label: 'Em đi tham quan phòng trưng bày tiếp ạ!' },
            ],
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
                    { label: 'Ngành IT có phải đang "thoái trào" như trên mạng nói không thầy?', nextId: 'meta' },
                    { label: 'Thầy cho em xin lời khuyên học IT1 kỳ đầu ạ! (+1 Kiến thức)', nextId: 'advice', knowledgeDelta: 1 },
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
    case 'union_c2':
      return floor === 1
        ? [
            {
              id: `${buildingId}_admin`,
              name: archetype === 'union_c2' ? 'Chị Linh (Đoàn TN C2)' : 'Cô Lan (Phòng CTSV C1)',
              role: archetype === 'union_c2' ? 'Văn phòng Đoàn Thanh niên — Hội Sinh viên C2' : 'Tòa nhà Hành chính Trung tâm C1',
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
                      : '"Chào em! Tòa C1 là trung tâm hành chính của Đại học Bách khoa Hà Nội (Phòng Đào tạo, Phòng CTSV, Hội trường lớn). Em cần hỗ trợ thủ tục gì?"',
                  choices: [
                    { label: 'Em hỏi điều kiện đạt "Sinh viên 5 tốt" ạ!', nextId: 'sv5t' },
                    { label: 'Cho em đăng ký trực hỗ trợ tân sinh viên (+3 ĐRL)', nextId: 'svtn', drlDelta: 3, staminaDelta: -6 },
                    { label: 'Em đi tham quan kiến trúc cổ của tòa nhà ạ!' },
                  ],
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

    case 'd3_d5':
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
                archetype === 'd3_d5'
                  ? floor === 1
                    ? '"Chào bạn! Dãy D3 là nơi đặt Văn phòng Khoa Toán – Tin & Khoa Lý luận Chính trị. Lưu ý Tầng 1 D3 và D5 bị ngăn bởi sân giữa — muốn sang tòa kia trong nhà phải lên Tầng 2–5 băng qua Dãy nối D3-5 nhé!"'
                    : `"Cả lớp chú ý! Hôm nay chúng ta học tiết Giải tích 1 tại tầng ${floor}. Bạn nào đi muộn không kịp quét mã QR trên màn chiếu là mất điểm chuyên cần đấy."`
                  : buildingName.includes('C7')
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
          x: floor === 3 ? 590 : 320,
          y: floor === 3 ? 330 : 280,
          startNodeId: 'root',
          nodes: {
            root: {
              id: 'root',
              text:
                buildingId === 'b9' && floor === 3
                  ? '"Chào ông bạn IT1 mới dọn vào B9-302! Tôi dán hộ ông góc bàn PC rồi đấy. Tối nay rảnh đi ra Billiards Phú Kỳ 148 Lê Thanh Nghị hay đi đá bóng không?"'
                  : `"Ê ông bạn tầng ${floor}! Tối nhớ về trước 23h00 nhé, không là lại phải ra góc hàng rào cuối sân B9 canh đèn pin bảo vệ trèo vào đấy!"`,
              choices: [
                { label: 'Kể tôi nghe vụ hàng rào trèo đêm KTX B9 với!', nextId: 'fence' },
                { label: 'Chút nữa rảnh rủ hội đi Bi-a Phú Kỳ nhé!', nextId: 'phuky' },
                { label: 'Ok ông, tôi đi sắp xếp đồ tiếp đây!' },
              ],
            },
            fence: {
              id: 'fence',
              text: '"Ra ban công tầng 3 nhìn xuống góc Đông Nam sau tòa B9 là thấy rõ hàng rào sắt! Canh lúc bác bảo vệ quay lưng đi tuần thì bấm [C] lách qua nhanh là thoát."',
              choices: [{ label: 'Quá chuẩn bài sinh viên Bách khoa!' }],
            },
            phuky: {
              id: 'phuky',
              text: '"Quán Billiards Phú Kỳ ở 148 Lê Thanh Nghị đi qua cổng Trần Đại Nghĩa một đoạn là tới. Nghe nói dạo này trên tầng 2 có mấy tay xăm trổ hay gài kèo bi-a độ đấy, đi nhớ để ý!"',
              choices: [{ label: 'Đã note vào đầu!' }],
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
              x: 130,
              y: 120,
              startNodeId: 'root',
              nodes: {
                root: {
                  id: 'root',
                  text: '"Chào mấy em Bách khoa! Tầng 1 giá sinh viên 50.000đ/tiếng nhé. Đánh giao lưu ở đây vui vẻ, còn lên tầng 2 thì cẩn thận mấy bàn góc khuất đang có hội xăm trổ đánh độ."',
                  choices: [
                    { label: 'Thuê bàn đánh 1 ván tập tay (-25.000đ, -4 Thể lực, +vui)', nextId: 'play', moneyDelta: -25000, staminaDelta: -4 },
                    { label: 'Anh kể rõ hơn về hội tầng 2 được không?', nextId: 'clue' },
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
                  text: '"Bọn nó hay chọn bàn số 2 trên gác — quán Phú Kỳ 148 Lê Thanh Nghị có gần 30 bàn, giá sinh viên từ ~50.000đ/giờ, nhưng cái bàn góc tầng 2 hơi nghiêng đấy! Người lạ toàn đánh hụt rồi thua oan tiền cược."',
                  choices: [{ label: 'Thông tin đắt giá thật, cảm ơn anh!' }],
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
              x: 280,
              y: 150,
              startNodeId: 'root',
              nodes: {
                root: {
                  id: 'root',
                  text: '"Nhìn cái mặt đeo kính mặc áo đỏ Bách khoa thế này mà cũng dám mò lên tầng 2 Phú Kỳ à? Thằng bạn cùng phòng KTX B9 của mày vừa thua bọn tao kèo bi-a độ 2 triệu rồi đấy!"',
                  choices: [
                    { label: 'Kiểm tra bàn nghiêng & vạch trần mánh gài kèo!', nextId: 'expose', knowledgeDelta: 1 },
                    { label: 'Bình tĩnh nói chuyện, hẹn hôm khác tính tiếp' },
                  ],
                },
                expose: {
                  id: 'expose',
                  text: '"Hừ... thằng nhóc IT1 này mắt tinh phết, nhìn ra được góc bàn nghiêng với cây cơ cong cơ à? Lần này bọn tao nể, xóa bớt nửa nợ cho thằng bạn mày!"',
                  choices: [{ label: 'Lần sau đừng gài sinh viên tụi tôi nữa!' }],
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

export const OUTDOOR_NPCS: Array<{ id: string; landmarkId: string; offsetX: number; offsetY: number; npc: NpcDef }> = [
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
          text: '"Chào tân sinh viên IT1 vừa bước qua Cổng Parabol! Em có cần anh chỉ đường vào Thư viện Tạ Quang Bửu hay khu giảng đường D3–D5, KTX B9 không?"',
          choices: [
            { label: 'Mở HUSTMap xem toàn bộ bản đồ trường', action: 'open_map' },
            { label: 'Kể em nghe sơ qua về trường mình với!', nextId: 'guide' },
            { label: 'Em tự đi khám phá trước ạ!' },
          ],
        },
        guide: {
          id: 'guide',
          text: '"Đi thẳng qua Cổng Parabol sẽ gặp quảng trường Nhà C1 cổ kính, rẽ phải qua Hồ Tiền là Thư viện Tạ Quang Bửu 10 tầng, tiếp nữa là mê cung D3–D5 và tòa C7. Còn KTX B9 nằm phía Đông gần phố Tạ Quang Bửu!"',
          choices: [
            { label: 'Mở HUSTMap đặt GPS luôn!', action: 'open_map' },
            { label: 'Quá rõ ràng, cảm ơn anh!' },
          ],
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
      x: 0,
      y: 0,
      startNodeId: 'root',
      nodes: {
        root: {
          id: 'root',
          text: '"Ngồi xuống làm cốc trà đá 5 nghìn không cháu IT1? Ở cổng Trần Đại Nghĩa này chuyện gì trong Bách khoa cô cũng nắm hết!"',
          choices: [
            { label: 'Uống trà đá & Nghe tin đồn (-5.000đ, +10 Thể lực)', nextId: 'tea', moneyDelta: -5000, staminaDelta: 10 },
            { label: 'Cháu đi dạo quanh phố tiếp ạ!' },
          ],
        },
        tea: {
          id: 'tea',
          text: '"Nghe kỹ nhé: 1) Vào Thư viện TQB nhớ quét QR eHUST (mở 8h–21h T2–T6, 8h–16h cuối tuần). 2) Cò trọ đầu ngõ Tạ Quang Bửu hay lừa cọc lắm đấy. 3) Tối ra Billiards Phú Kỳ 148 Lê Thanh Nghị thấy bàn nào nghiêng thì né ra!"',
          choices: [{ label: 'Tin chuẩn luôn cô ơi, cháu cảm ơn!' }],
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
          text: '"Nhà C1 là nơi đặt Ban Giám đốc, Phòng Đào tạo và Phòng Công tác Sinh viên — giữ [E] trước cửa để vào xem lịch sử Bách khoa và làm thủ tục trên eHUST!"',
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
            { label: 'Chia sẻ kinh nghiệm đăng ký học phần & tính CPA (+1 Kiến thức)', nextId: 'qldt', knowledgeDelta: 1 },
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
