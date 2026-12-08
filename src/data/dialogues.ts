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
                    ? '"Cẩn thận lạc đường nhé bạn ơi! Tầng 1 của D3 và D5 bị ngăn bởi sân giữa — muốn đi trong nhà sang tòa bên cạnh phải leo lên Tầng 2–5 rồi băng qua cầu nối D3-5 phía Đông!"'
                    : `"Cả lớp chú ý! Hôm nay chúng ta học tiết Giải tích 1 tại tầng ${floor}. Bạn nào đi muộn không kịp quét mã QR trên màn chiếu là mất điểm chuyên cần đấy."`
                  : `"Chào em! Đây là ${buildingName} (Tầng ${floor}/${maxFloor}). ${maxFloor >= 8 ? 'Giờ cao điểm thang máy hơi đông, em có thể leo thang bộ nếu vội.' : 'Các phòng học đều đánh số theo tầng rất dễ tìm.'}"`,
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
              text: `"Chào bạn sinh viên IT1! ${buildingName} chuyên các phòng thí nghiệm kỹ thuật – vật liệu – công nghệ cao. Đừng chạm linh tinh vào máy móc thí nghiệm nhé!"`,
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
                text: `"Chào cháu! ${buildingName} đóng cổng chính lúc 23h00 đúng giờ nhé. Đi đâu về muộn quá 23h mà trèo rào sau bị bác rọi đèn pin bắt được là ăn biên bản KTX ngay!"`,
                choices: [
                  { label: 'Bác ơi mấy giờ bác đổi ca đi tuần ban đêm ạ?', nextId: 'shift' },
                  { label: 'Dạ cháu nhớ giờ giới nghiêm rồi ạ!' },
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
                  text: '"Bọn nó hay chọn bàn số 2 trên gác — cái bàn hơi bị nghiêng góc trái ấy! Người lạ không biết toàn đánh hụt rồi thua oan tiền cược."',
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
              text: `"Chào em! Đây là ${buildingName}. Sinh viên Bách khoa hay thức đêm code với ôn thi đến kiệt sức lắm, em cần kiểm tra sức khỏe không?"`,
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
          text: '"Nghe kỹ nhé: 1) Vào Thư viện TQB nhớ quét QR eHUST. 2) Cò trọ đầu ngõ Tạ Quang Bửu hay lừa cọc lắm đấy. 3) Tối ra Billiards Phú Kỳ 148 Lê Thanh Nghị thấy bàn nào nghiêng thì né ra!"',
          choices: [{ label: 'Tin chuẩn luôn cô ơi, cháu cảm ơn!' }],
        },
      },
    },
  },
];
