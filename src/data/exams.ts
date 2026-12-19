import { ExamCourseDef, ExamCourseId, ExamRecord } from '../types/map';

export const EXAM_COURSES: ExamCourseDef[] = [
  {
    id: 'MI1111',
    name: 'Giải tích 1',
    credits: 4,
    buildingId: 'd3_d5',
    buildingName: 'Giảng đường D3 – D5',
    roomLabel: 'Phòng thi D3-201',
    gps: { name: 'Giảng đường D3 – D5', x: 2380, y: 1982 },
    retakeFee: 120000,
    improveFee: 80000,
    questions: [
      {
        prompt: 'Tính giới hạn kinh điển: lim (x → 0) của (sin x) / x bằng bao nhiêu?',
        options: ['0', '1', '∞', 'Không tồn tại'],
        correctIndex: 1,
        explanation: 'Giới hạn cơ bản: lim(x→0) (sin x)/x = 1.',
      },
      {
        prompt: 'Đạo hàm cấp 1 của hàm số f(x) = e^(2x) là?',
        options: ['e^(2x)', '2·e^x', '2·e^(2x)', 'x·e^(2x-1)'],
        correctIndex: 2,
        explanation: 'Theo quy tắc hàm hợp: (e^(2x))\' = 2·e^(2x).',
      },
      {
        prompt: 'Nguyên hàm ∫ (1/x) dx trên khoảng (0, +∞) là?',
        options: ['1/x² + C', 'ln(x) + C', '-1/x² + C', 'e^x + C'],
        correctIndex: 1,
        explanation: 'Đạo hàm của ln(x) là 1/x với x > 0.',
      },
      {
        prompt: 'Chuỗi điều hòa ∑ (1/n) với n = 1..∞ có tính chất gì?',
        options: ['Hội tụ về 1', 'Hội tụ về π²/6', 'Phân kỳ ra +∞', 'Đan dấu'],
        correctIndex: 2,
        explanation: 'Chuỗi điều hòa p = 1 ≤ 1 nên phân kỳ!',
      },
      {
        prompt: 'Đạo hàm của hàm hợp f(x) = ln(x² + 1) bằng?',
        options: ['1 / (x² + 1)', '2x / (x² + 1)', '2x · ln(x² + 1)', 'x / (x² + 1)'],
        correctIndex: 1,
        explanation: '(ln u)\' = u\'/u = 2x / (x² + 1).',
      },
    ],
  },
  {
    id: 'MI1141',
    name: 'Đại số Tuyến tính',
    credits: 4,
    buildingId: 'd3_d5',
    buildingName: 'Giảng đường D3 – D5',
    roomLabel: 'Phòng thi D5-302',
    gps: { name: 'Giảng đường D5', x: 2380, y: 2317 },
    retakeFee: 120000,
    improveFee: 80000,
    questions: [
      {
        prompt: 'Ma trận vuông A khả nghịch (tồn tại A⁻¹) khi và chỉ khi?',
        options: ['det(A) = 0', 'det(A) ≠ 0', 'A là ma trận đối xứng', 'Vết tr(A) > 0'],
        correctIndex: 1,
        explanation: 'Ma trận vuông không suy biến khi và chỉ khi định thức det(A) ≠ 0.',
      },
      {
        prompt: 'Định thức của ma trận đơn vị I₃ cấp 3 bằng bao nhiêu?',
        options: ['0', '1', '3', '9'],
        correctIndex: 1,
        explanation: 'Ma trận đơn vị cấp bất kỳ đều có định thức bằng 1.',
      },
      {
        prompt: 'Nếu A là ma trận cỡ 2×3 và B là ma trận cỡ 3×4, ma trận tích AB có cỡ là?',
        options: ['3×3', '4×2', '2×4', 'Không nhân được'],
        correctIndex: 2,
        explanation: 'Nhân (2×3) với (3×4) cho ma trận cỡ (2×4).',
      },
      {
        prompt: 'Hạng (rank) tối đa của một ma trận cỡ 3×5 bằng bao nhiêu?',
        options: ['2', '3', '5', '8'],
        correctIndex: 1,
        explanation: 'rank(A) ≤ min(số hàng, số cột) = min(3, 5) = 3.',
      },
      {
        prompt: 'Giá trị riêng λ của ma trận vuông A thỏa mãn phương trình đặc trưng nào?',
        options: ['det(A + λI) = 1', 'det(A - λI) = 0', 'tr(A - λI) = 0', 'A² = λI'],
        correctIndex: 1,
        explanation: 'λ là trị riêng khi Av = λv với v ≠ 0, tức det(A - λI) = 0.',
      },
    ],
  },
  {
    id: 'IT1110',
    name: 'Tin học Đại cương (C & Giải thuật)',
    credits: 4,
    buildingId: 'hust_1070',
    buildingName: 'Nhà B1 (Trường CNTT SoICT)',
    roomLabel: 'Phòng máy B1-301',
    gps: { name: 'Nhà B1 (SoICT)', x: 3405, y: 2197 },
    retakeFee: 120000,
    improveFee: 80000,
    questions: [
      {
        prompt: 'Độ phức tạp thời gian xấu nhất của Tìm kiếm nhị phân (Binary Search) trên n phần tử là?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'Mỗi bước chia đôi khoảng tìm kiếm nên mất tối đa O(log n).',
      },
      {
        prompt: 'Trong ngôn ngữ C, biểu thức &x trả về gì?',
        options: ['Giá trị nhị phân đảo bit của x', 'Địa chỉ bộ nhớ của biến x', 'Kích thước byte của x', 'Phần dư của x'],
        correctIndex: 1,
        explanation: 'Toán tử & lấy địa chỉ vùng nhớ (address-of) của biến x.',
      },
      {
        prompt: 'Kiểu số nguyên chuẩn int trong C trên hệ 64-bit hiện đại thường chiếm bao nhiêu byte?',
        options: ['1 byte', '2 byte', '4 byte', '16 byte'],
        correctIndex: 2,
        explanation: 'Theo mô hình LP64/LLP64 phổ biến, int chuẩn chiếm 4 byte (32 bit).',
      },
      {
        prompt: 'Cấu trúc dữ liệu hoạt động theo nguyên tắc LIFO (Vào sau ra trước) là?',
        options: ['Hàng đợi (Queue)', 'Ngăn xếp (Stack)', 'Cây nhị phân', 'Bảng băm (Hash Table)'],
        correctIndex: 1,
        explanation: 'Stack hoạt động theo LIFO (Last In, First Out).',
      },
      {
        prompt: 'Trong C, mảng khai báo int a[5]; có các chỉ số hợp lệ từ?',
        options: ['1 đến 5', '0 đến 5', '0 đến 4', '1 đến 4'],
        correctIndex: 2,
        explanation: 'Mảng 5 phần tử đánh chỉ số từ 0 đến n - 1 = 4.',
      },
    ],
  },
  {
    id: 'PH1110',
    name: 'Vật lý Đại cương 1',
    credits: 3,
    buildingId: 'hust_1023',
    buildingName: 'Nhà C10 & ITIMS',
    roomLabel: 'Phòng thi C10-204',
    gps: { name: 'Nhà C10 & ITIMS', x: 2140, y: 1480 },
    retakeFee: 100000,
    improveFee: 70000,
    questions: [
      {
        prompt: 'Định luật II Newton phát biểu mối liên hệ giữa lực F, khối lượng m và gia tốc a là?',
        options: ['F = m / a', 'F = m · a', 'F = m · v²', 'F = 1/2 m · a²'],
        correctIndex: 1,
        explanation: 'Vector hợp lực F = m · a.',
      },
      {
        prompt: 'Đơn vị chuẩn trong hệ SI của Công và Năng lượng là?',
        options: ['Watt (W)', 'Newton (N)', 'Joule (J)', 'Pascal (Pa)'],
        correctIndex: 2,
        explanation: 'Watt đo Công suất, Newton đo Lực, còn Joule (J) đo Công và Năng lượng.',
      },
      {
        prompt: 'Trong va chạm hoàn toàn đàn hồi của một hệ cô lập, đại lượng nào được bảo toàn?',
        options: ['Chỉ động lượng', 'Chỉ động năng', 'Cả động lượng và động năng', 'Không đại lượng nào'],
        correctIndex: 2,
        explanation: 'Va chạm đàn hồi bảo toàn cả tổng động lượng lẫn tổng động năng.',
      },
      {
        prompt: 'Tốc độ ánh sáng trong chân không c có giá trị xấp xỉ?',
        options: ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s', '340 m/s'],
        correctIndex: 1,
        explanation: 'c ≈ 299.792.458 m/s ≈ 3 × 10⁸ m/s (340 m/s là vận tốc âm thanh).',
      },
      {
        prompt: 'Nguyên lý I Nhiệt động lực học ΔU = Q + A thể hiện quy luật tự nhiên nào?',
        options: ['Bảo toàn và chuyển hóa năng lượng', 'Tăng Entropy', 'Nhiệt truyền từ lạnh sang nóng', 'Bất đẳng thức Clausius'],
        correctIndex: 0,
        explanation: 'ΔU = Q + A là biểu thức của định luật bảo toàn năng lượng cho quá trình nhiệt.',
      },
    ],
  },
];

export function getCourseById(id: ExamCourseId): ExamCourseDef {
  return EXAM_COURSES.find((c) => c.id === id) ?? EXAM_COURSES[0];
}

export function scoreToHustGrade(
  correct: number,
  _total = 5
): { letter: string; point: number; passed: boolean; label: string } {
  if (correct >= 5) return { letter: 'A+', point: 4.0, passed: true, label: 'Xuất sắc (Thủ khoa phòng thi!)' };
  if (correct === 4) return { letter: 'A', point: 4.0, passed: true, label: 'Giỏi (Chuẩn học bổng HUST!)' };
  if (correct === 3) return { letter: 'B', point: 3.0, passed: true, label: 'Khá (Qua môn nhẹ nhàng)' };
  if (correct === 2) return { letter: 'D+', point: 1.5, passed: true, label: 'Đạt (Qua môn hú hồn!)' };
  return { letter: 'F', point: 0.0, passed: false, label: 'Trượt môn — Phải đăng ký Học lại!' };
}

export function computeCpa(records: Record<string, ExamRecord>): {
  cpa: number;
  passedCount: number;
  failedCount: number;
  totalCreditsPassed: number;
  standing: string;
} {
  let weightedSum = 0;
  let totalAttemptCredits = 0;
  let passedCount = 0;
  let failedCount = 0;
  let totalCreditsPassed = 0;

  for (const c of EXAM_COURSES) {
    const rec = records[c.id];
    if (!rec) continue;
    totalAttemptCredits += c.credits;
    weightedSum += rec.gradePoint * c.credits;
    if (rec.passed) {
      passedCount++;
      totalCreditsPassed += c.credits;
    } else {
      failedCount++;
    }
  }

  const cpa = totalAttemptCredits > 0 ? Number((weightedSum / totalAttemptCredits).toFixed(2)) : 0;
  let standing = 'Chưa dự thi';
  if (totalAttemptCredits > 0) {
    if (passedCount < EXAM_COURSES.length && failedCount > 0) {
      standing = 'Cảnh báo học vụ (Có môn F)';
    } else if (cpa >= 3.6) {
      standing = 'Xuất sắc (Đủ chuẩn Học bổng Loại A)';
    } else if (cpa >= 3.2) {
      standing = 'Giỏi (Đủ chuẩn Học bổng Loại B)';
    } else if (cpa >= 2.5) {
      standing = 'Khá (Đủ chuẩn Học bổng Khuyến khích)';
    } else if (cpa >= 1.5) {
      standing = 'Trung bình (Cố cày cải thiện!)';
    } else {
      standing = 'Yếu — Nguy cơ Học lại!';
    }
  }

  return { cpa, passedCount, failedCount, totalCreditsPassed, standing };
}
