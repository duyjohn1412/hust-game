# Ảnh tham chiếu khu vực HUST

Mở `hust_photo_gallery.html` để duyệt ảnh Wikimedia và lọc theo địa điểm. Mở `other_sources_photo_gallery.html` để xem ảnh từ HUST, Thư viện HUST, Trường Cơ khí, Trường Điện - Điện tử, Dân trí, VnExpress và Tiền Phong. Các tệp CSV dùng được trong Excel; tệp JSON dành cho công cụ xử lý dữ liệu.

## Ý nghĩa các cột

- `place`: địa điểm được nêu trong tên tệp hoặc danh mục Wikimedia. Đây là nhãn để tìm ảnh, chưa phải kết luận đã nhận diện mọi chi tiết trong ảnh.
- `place_evidence`: căn cứ đặt nhãn. Hãy mở trang nguồn để xác nhận chủ thể trước khi vẽ tòa nhà cụ thể.
- `camera_lat`, `camera_lon`: tọa độ **nơi chụp** do người tải ảnh cung cấp, không phải tọa độ của vật thể trong ảnh.
- `scope`: ảnh thuộc khung map hiện tại, danh mục HUST, khu vực lân cận (tới 2,5 km), hay bối cảnh Hà Nội mở rộng (trên 2,5 km). Hai nhóm sau chủ yếu hữu ích cho phong cách phố Hà Nội, không xác định bố cục công trình HUST.
- `source_page`: trang tệp gốc, nơi xem ảnh, tác giả và giấy phép. `preview_url` chỉ dùng để xem nhanh.

Danh mục Wikimedia chỉ giữ ảnh có tên hoặc danh mục nêu một địa điểm và loại bỏ nhiều ảnh sự kiện, đồ vật không giúp dựng cảnh. Các nguồn khác có ảnh chụp công trình, cảnh quan và một số ảnh sự kiện bên trong công trình; nhãn địa điểm có thể dựa trên ngữ cảnh bài viết. VnExpress chặn tải trực tiếp ảnh, nên danh mục dẫn đến bài gốc thay vì hiển thị ảnh xem nhanh. Ảnh không có cùng một giấy phép; kiểm tra từng trang nguồn trước khi đưa ảnh hoặc phần cắt ảnh vào game. Các tệp HTML không tải hay lưu ảnh gốc.

Nguồn chính: [danh mục Wikimedia về HUST](https://commons.wikimedia.org/wiki/Category:Hanoi_University_of_Science_and_Technology) và ảnh Commons có tọa độ gần HUST. Nguồn bổ sung để khảo sát thủ công: [thư viện ảnh chính thức của TQB](https://library.hust.edu.vn/en/node/44) và [ảnh cập nhật cổng Parabol ngày 6–7/12/2026](https://hust.edu.vn/vi/news/hoat-dong-chung/cong-parabol-chinh-thuc-duoc-di-doi-vao-vi-tri-moi-tiep-noi-gia-tri-bieu-tuong-bach-khoa-ha-noi-656134.html). Công trình cổng vừa được di chuyển khoảng 20 m; các ảnh cũ không phản ánh vị trí mới.

Chạy lại bằng `python scripts/collect_reference_photos.py` và `python scripts/collect_other_photo_sources.py` (cần `requests` và `lxml`).
