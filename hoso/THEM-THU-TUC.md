# Cách thêm một thủ tục vào tab Thủ Tục Ở Nhật

Đọc file này trước khi thêm hoặc sửa thủ tục. Mọi thủ tục làm theo cùng một mẫu.
Bộ máy chat nằm ở `tt.js`, giữ chung cho mọi thủ tục. Mẫu để chép: `tt-thamthan.js` (điền theo vị trí ô riêng). Mẫu điền theo đường kẻ, có đổi và gia hạn visa: xem `git show 0ad6e05:hoso/tt-visa.js`.

## Yêu cầu đến từ đâu

Người dùng dán hướng dẫn ở tab Thêm thủ tục. Web tìm trang chính thức, tải mẫu đơn về máy họ và soạn một tin nhắn để họ dán cho Claude. Link trong tin nhắn chỉ là điểm bắt đầu, phải tự tìm thêm giấy còn thiếu.

## Ghi tiến độ

Web hiện phần trăm theo 6 bước: web tìm mẫu đơn, Claude nhận việc, đối chiếu trang chính thức, làm câu hỏi và điền đơn, chạy thử và xem PDF, đăng lên web.
Ngay khi nhận tin nhắn, ghi bước 2 với mã trong dòng "Mã tiến độ", rồi commit và push. Xong bước nào ghi bước đó, chưa xong thì không ghi. Cần hỏi người dùng thì dùng `--hoi`. Cách gọi nằm ở đầu file `ghi-tien-do.py`.
`tien-do.json` là file công khai, không ghi thông tin cá nhân.

## Thứ tự làm

1. Mở trang chính thức của cơ quan nhận hồ sơ (moj.go.jp/isa, nta.go.jp, nenkin.go.jp, trang của thành phố). Không lấy danh sách giấy từ blog hay từ AI. Prompt của người dùng chỉ là gợi ý, phải đối chiếu lại.
2. Ghi ra: giấy theo từng trường hợp, nơi nộp, hạn nộp, lệ phí, thời gian xét, đường link tải mẫu đơn. Mở thử từng link.
3. Tải mẫu đơn PDF về `forms/<cơ quan>/`. Xuất mỗi trang cần điền thành ảnh JPG để xem trước.
4. Viết file `tt-<tên>.js`, gọi `TT.them({...})`.
5. Thêm thẻ script vào `thu-tuc.html` (sau `tt.js`; file nạp cuối cùng gọi `TT.mo()`), thêm file mới vào `CORE` trong `sw.js`, tăng `VERSION` và số `?v=`.
6. Xoá thủ tục đó khỏi danh sách gợi ý `GOI` trong `them.js`. Nhiều thủ tục đã từng có trên web, xem lại nội dung cũ ở commit `0ad6e05` rồi đối chiếu với trang chính thức.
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

Mỗi câu hỏi có `id`, `nhan` (tên ngắn), `hoi`, và tuỳ câu: `chon` (gợi ý), `khac` (cho gõ câu khác), `kieu` (`ten`, `ngay`, `dt`, `hochieu`, `the`, `bang`, `nhieu` là chọn nhiều ý...), `khi` (điều kiện hỏi), `giup`, `nhac`, `boqua:false` (bắt buộc), `chung:true` (nhớ để dùng cho thủ tục khác).

## Quy tắc bắt buộc

- Dùng lại đúng `id` câu hỏi đã có cho cùng một thông tin: `ten`, `sinh`, `gt`, `qt`, `dc`, `dt`, `hc`, `hchan`, `the`, `zip`, `dcen`, `tc`. Nhờ vậy người dùng chỉ nhập một lần.
- Thông tin nào đã hỏi thì điền vào mọi ô liên quan trên mọi tờ. Chữ màu đen, nằm trên đường kẻ.
- Để trống chữ ký, ngày ký, chỗ dán ảnh, số tiền trên tờ nộp lệ phí.
- Câu trả lời chỉ ở trên máy người dùng. Không gửi cho AI hay máy chủ nào.
- Không chắc thì ghi rõ là chưa chắc và đưa số điện thoại hoặc link chính thức. Không đoán.
- Không đụng tới dữ liệu của tab Đón bố mẹ (`don3-v`, `don3-t`, `don3-luc`).
- Khoá lưu của tab này: `tt-chat` (cuộc chat), `tt-nguoi` (thông tin dùng lại), `tt-them` (yêu cầu thêm thủ tục).

## Sửa thủ tục ngay trên web

- Người dùng bấm Sửa thủ tục ở trang đầu, hoặc Sửa danh sách giấy ở phần kết quả. Chỗ sửa lưu ở khoá `tt-sua` trên máy đó, không đổi file `tt-*.js`.
- Câu hỏi có `boqua:false` thì sửa chữ được, không xoá được. Câu nào quyết định cần giấy nào thì phải để `boqua:false`.
- Giấy được nhận ra bằng `f` (tờ web điền) hoặc tên gốc `t`. Đổi tên gốc của một giấy trong code thì chỗ sửa cũ của giấy đó không còn khớp.
- Người dùng gửi đoạn "Chỗ sửa thủ tục trên web: {...}" nghĩa là muốn sửa cho mọi máy: chuyển nội dung đó vào file `tt-*.js` tương ứng.
- Câu hỏi về bé và về bố mẹ (`be_*`, `k_*`, `vai`, `cm_*`) nằm ở `TT.C.CON` trong `tt-sinhcon.js`.

## Tab "Thủ tục của con"

`con.html` dùng lại `tt.js` (vẽ PDF), `tt-sinhcon.js`, `tt-khaisinh.js`. `con.js` giữ thông tin bố mẹ bé (localStorage `tt-con`), danh sách việc và phần tải. `con-don.js` giữ toạ độ 4 đơn 出生届, 児童手当, こども医療証, 出産手当金. My Number lưu cùng chỗ đó theo yêu cầu của chủ web, không gửi đi đâu. Chữ ký, ngày nộp, ngày ký luôn để trống.
