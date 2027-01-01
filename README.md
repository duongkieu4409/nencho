# Giấy Tờ Thủ Tục Ở Nhật

Web tĩnh giúp người Việt làm thủ tục ở Nhật. Mọi file nằm trong `hoso/`, trang gốc chỉ chuyển hướng.

| Tab | File | Việc làm |
| --- | --- | --- |
| Thủ Tục Ở Nhật | `thu-tuc.html`, `tt.js`, `tt-thamthan.js` | Chat hỏi từng câu, ra danh sách giấy, tải PDF đã điền |
| Gửi ảnh để tự điền | `tt-anh.js`, `tt-doc.js`, `doc-anh/` | Đọc chữ trong ảnh ngay trên máy, điền theo mã câu hỏi (`ten`, `cu_ten`, `moi_ten`, `cty`, `lamviec`, `ls`...). Thủ tục mới dùng lại các mã này thì tự điền được |
| Đón bố mẹ | `don.html`, `don.js` | Hồ sơ riêng cho 3 người, dữ liệu `don3-*` |
| Thêm thủ tục | `them.html`, `them.js` | Dán hướng dẫn, tìm và tải mẫu đơn, soạn tin nhắn gửi Claude |

- `bo-me.js`: vị trí ô và nội dung các tờ 外務省, dùng chung cho hai tab đầu. `bo-me.html`, `hoso.js`, `core.js`, `people.js`: trang cách điền từng tờ.
- `tien-do.json`, `tien-do.js`: tiến độ từng thủ tục mới, ghi bằng `ghi-tien-do.py`.
- Thêm thủ tục: đọc `hoso/THEM-THU-TUC.md`.
- Bản có đủ thủ tục cũ (thuế cuối năm, khai thuế, visa, chuyển nhà...), Bộ hồ sơ và Kế hoạch: commit `0ad6e05`.
- Dữ liệu chỉ nằm trên máy người dùng. Thư viện kèm theo: pdf-lib (MIT), font Be Vietnam Pro (OFL).
