#!/usr/bin/env python3
"""Ghi tiến độ một thủ tục vào hoso/tien-do.json. Chạy ngay khi XONG một bước, rồi commit và push.

  python3 ghi-tien-do.py MA --ten "Xin visa vĩnh trú" --jp 永住許可申請 --buoc 2
  python3 ghi-tien-do.py MA --buoc 3 --ghi "Đủ danh sách giấy, lệ phí, nơi nộp"
  python3 ghi-tien-do.py MA --hoi "Câu cần người dùng trả lời"     (--hoi "" để bỏ câu hỏi)
  python3 ghi-tien-do.py MA --buoc 6 --tt vinhtru                  (tt = id trong TT.them)

Bước: 2 nhận việc, 3 đối chiếu, 4 câu hỏi và điền đơn, 5 chạy thử, 6 đăng lên web.
File này công khai: không ghi tên người, số giấy tờ hay chuyện riêng."""
import argparse, datetime, json, pathlib, sys
p = argparse.ArgumentParser(); p.add_argument('id'); p.add_argument('--buoc', type=int, choices=range(2, 7))
for k in ('ten', 'jp', 'ghi', 'hoi', 'tt'): p.add_argument('--' + k)
a = p.parse_args(); F = pathlib.Path(__file__).parent / 'hoso' / 'tien-do.json'; L = json.loads(F.read_text())
x = next((x for x in L if x['id'] == a.id), None)
if not x:
    if not a.ten: sys.exit('Mã mới thì cần --ten')
    x = {'id': a.id, 'ten': a.ten, 'jp': '', 'buoc': []}; L.insert(0, x)
for k in ('ten', 'jp', 'hoi', 'tt'):
    if getattr(a, k) is not None: x[k] = getattr(a, k)
if a.buoc:
    xong = {b['n'] for b in x['buoc']}
    if a.buoc > 2 and a.buoc - 1 not in xong: sys.exit(f'Chưa ghi bước {a.buoc - 1}')
    if a.buoc == 6 and not x.get('tt'): sys.exit('Bước 6 cần --tt')
    x['buoc'] = [b for b in x['buoc'] if b['n'] != a.buoc] + [{'n': a.buoc, 'luc': datetime.datetime.now().strftime('%Y-%m-%dT%H:%M'), 'ghi': a.ghi or ''}]
    if a.buoc == 6: x['hoi'] = ''
F.write_text(json.dumps(L, ensure_ascii=False, indent=1) + '\n'); print(json.dumps(x, ensure_ascii=False))
