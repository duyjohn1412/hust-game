# HUST Sandbox 2D — Trường ĐH Bách khoa Hà Nội

**Chơi trực tiếp trên web (GitHub Pages):** https://duyjohn1412.github.io/hust-game/

Game nhập vai khám phá thế giới mở 2D phong cách **orthographic 3/4 pixel-art**, tái hiện khuôn viên **Đại học Bách khoa Hà Nội (HUST)** và các tuyến phố xung quanh (Giải Phóng, Đại Cồ Việt, Trần Đại Nghĩa, Tạ Quang Bửu, Lê Thanh Nghị, Bệnh viện Bạch Mai).

## Tính năng nổi bật

- **Bản đồ 4600 × 3800 mật độ sát thực tế theo Google Maps / OSM**:
  - Đầy đủ các công trình biểu tượng đúng vị trí thực tế: **Cổng Parabol**, **Tòa nhà C1**, **Hội trường C2**, **Cụm C3–C4–C5–C10 & ITIMS** (phía Đông Quảng trường C1), **Tòa nhà C7 (10F)**, **Nhà C9**, **Thư viện Tạ Quang Bửu (10F)**, **Hồ Tiền**, **Cụm chữ U D3 – Dãy nối D3-5 – D5**, **Nhà B1 (SoICT)**, **D2A–D6–D7–D8–D9**, **KTX B9** (có **lỗ hổng song sắt** & nhiệm vụ trèo rào đêm né đèn pin bảo vệ), **Sân vận động, Bể bơi, Nhà thi đấu & Nhà TC** phía Đông Trần Đại Nghĩa, cùng **ĐH Xây dựng Hà Nội**.
  - Các tuyến phố Bách – Kinh – Xây sầm uất: góc **Highlands Coffee Bách Khoa** đối diện **Bia đá Cổng Trần Đại Nghĩa**, **ADCBook**, **Mixue**, **Paris Gâteaux**, **WinMart+**, và **Billiards Phú Kỳ (148 Lê Thanh Nghị)** chơi minigame **8-Ball Pool**.
- **102 công trình 100% có thể đi vào**: 17 mẫu nội thất riêng biệt đúng chức năng, hệ thống thang bộ (`Giữ E` lên / `Giữ Q` xuống) và **thang máy chạy thời gian thực** có giờ cao điểm.
- **Tư liệu & ảnh thực tế HUST**: Nhấn **`[I]`** gần công trình hoặc cổng/bia đá để xem ảnh thực tế (từ **HUSTMap**, **Wikimedia Commons**, và tư liệu kiến trúc HUST) cùng thông tin chi tiết & bảng giá các điểm trông giữ xe.
- **HUSTMap `[M]`**: Phóng to/thu nhỏ trên minimap & bản đồ lớn, tìm kiếm công trình, ghim **GPS**, hoặc **Đi nhanh**.

## Điều khiển

| Phím | Tác dụng |
| :--- | :--- |
| `W A S D` | Di chuyển nhân vật |
| `Shift` | Chạy vừa |
| `E` | Nói chuyện với NPC / Chơi Bi-a 8-Ball Pool |
| `Giữ E` | Mở cửa vào tòa nhà / Ra ngoài / Gọi thang máy / Lên tầng |
| `Giữ Q` | Xuống tầng bằng cầu thang bộ |
| `C` | Chui lỗ hổng song sắt KTX B9 (ban đêm) / Lách cổng QR |
| `I` | Xem ảnh thực tế & thông tin tòa nhà / địa điểm |
| `M` | Mở bản đồ toàn trường **HUSTMap** |

## Cài đặt & Chạy local

Yêu cầu: **Node.js >= 18** (và Python 3 + Pillow nếu muốn dựng lại sprite/bản đồ).

```bash
# 1. Cài đặt thư viện
npm install

# 2. Chạy dev server (mặc định http://localhost:5173)
npm run dev

# 3. Kiểm tra TypeScript & build production
npm run build
```

## Tái tạo tài nguyên & dữ liệu bản đồ (Python)

- **Sinh toàn bộ 35 sprite kiến trúc 3/4 pixel-art** (`public/assets/buildings/`):
  ```bash
  python scripts/generate_pixel_buildings.py
  ```
- **Xuất lại dữ liệu bản đồ khuôn viên & đường phố** (`src/data/hustMapData.json`):
  ```bash
  python scripts/build_hust_map.py
  ```
- **Cập nhật dữ liệu & ảnh chính thức từ HUSTMap**:
  ```bash
  python scripts/fetch_hustmap_data.py
  ```
- **Thư viện ảnh tham chiếu kiến trúc HUST** (1056 ảnh): mở `references/HUST_architecture_reference_gallery.html` trên trình duyệt.

## Công nghệ sử dụng

- [Phaser 3](https://phaser.io/) (`pixelArt: true`, Y-sorted orthographic depth rendering)
- TypeScript + Vite
- Python + Pillow (`PIL`) cho pipeline vẽ pixel-art & dựng map không chồng chéo

## Đóng góp

Mọi người có thể clone repo, bổ sung thêm ảnh chụp thực tế theo `PHOTO_CHECKLIST.md`, tinh chỉnh nội thất/cốt truyện NPC hoặc mở thêm các nhiệm vụ ẩn quanh Bách Khoa!
