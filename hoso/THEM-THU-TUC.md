# Cách thêm một thủ tục vào tab Thủ Tục Ở Nhật

Đọc file này trước khi thêm hoặc sửa thủ tục. Mọi thủ tục làm theo cùng một mẫu.
Bộ máy chat nằm ở `tt.js`, giữ chung cho mọi thủ tục. Mẫu để chép: `tt-visa.js`.

## Thứ tự làm

1. Mở trang chính thức của cơ quan nhận hồ sơ (moj.go.jp/isa, nta.go.jp, nenkin.go.jp, trang của thành phố). Không lấy danh sách giấy từ blog hay từ AI. Prompt của người dùng chỉ là gợi ý, phải đối chiếu lại.
2. Ghi ra: giấy theo từng trường hợp, nơi nộp, hạn nộp, lệ phí, thời gian xét, đường link tải mẫu đơn. Mở thử từng link.
3. Tải mẫu đơn PDF về `forms/<cơ quan>/`. Xuất mỗi trang cần điền thành ảnh JPG để xem trước.
4. Viết file `tt-<tên>.js`, gọi `TT.them({...})`.
5. Thêm thẻ script vào `thu-tuc.html` (đứng trước `tt-ds.js`), thêm file mới vào `CORE` trong `sw.js`, tăng `VERSION` và số `?v=`.
6. Nếu thủ tục đang có dòng trong `tt-ds.js` thì xoá dòng đó.
7. Chạy thử với người giả, tải PDF, xem từng trang.
8. Gửi người dùng bản nháp kèm nguồn và những chỗ chưa chắc. Họ đồng ý mới đăng.

## Các trường của một thủ tục

| Trường | Nội dung |
| --- | --- |
| `id`, `ten`, `jp`, `nhom` | Mã, tên tiếng Việt, tên tiếng Nhật, nhóm |
| `tu` | Biểu thức nhận ra thủ tục từ tin nhắn đã bỏ dấu |
| `kiemtra`, `nguon` | Ngày xem trang chính thức và link |
| `hoi` | Danh sách câu hỏi |
| `dung(a)` | Trả về lời giải thích nếu trường hợp này chưa hỗ trợ |
| `canco(a)` | Các nhóm giấy: web đã điền, bạn chuẩn bị, nơi khác chuẩn bị |
| `giay(a)` | Các tờ PDF và vị trí chữ |
| `luuy`, `tom`, `hoidap`, `han` | Cảnh báo, bốn ô tóm tắt, phần hỏi đáp, hạn nộp |

Mỗi câu hỏi có `id`, `nhan` (tên ngắn), `hoi`, và tuỳ câu: `chon` (gợi ý), `khac` (cho gõ câu khác), `kieu` (`ten`, `ngay`, `dt`, `hochieu`, `the`, `bang`...), `khi` (điều kiện hỏi), `giup`, `nhac`, `boqua:false` (bắt buộc), `chung:true` (nhớ để dùng cho thủ tục khác).

## Quy tắc bắt buộc

- Dùng lại đúng `id` câu hỏi đã có cho cùng một thông tin: `ten`, `sinh`, `gt`, `qt`, `dc`, `dt`, `hc`, `hchan`, `the`, `que`. Nhờ vậy người dùng chỉ nhập một lần.
- Thông tin nào đã hỏi thì điền vào mọi ô liên quan trên mọi tờ. Chữ màu đen, nằm trên đường kẻ.
- Để trống chữ ký, ngày ký, chỗ dán ảnh, số tiền trên tờ nộp lệ phí.
- Câu trả lời chỉ ở trên máy người dùng. Không gửi cho AI hay máy chủ nào.
- Không chắc thì ghi rõ là chưa chắc và đưa số điện thoại hoặc link chính thức. Không đoán.
- Không đụng tới dữ liệu của tab Đón bố mẹ (`don3-v`, `don3-t`, `don3-luc`).
- Khoá lưu của tab này: `tt-chat` (cuộc chat), `tt-nguoi` (thông tin dùng lại), `tt-ke-hoach` (danh sách chờ chuyển sang Kế hoạch, không có thông tin cá nhân).
