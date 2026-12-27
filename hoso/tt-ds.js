/* Thủ tục chưa chuyển sang chat: dẫn tới trang hướng dẫn đang có. Chuyển xong thủ tục nào thì xoá dòng đó. File này nạp cuối cùng. */
(() => {
const n = (nhom, ten, link, tu) => TT.ngoai({nhom, ten, link, tu});
n('Visa', 'Đón vợ/chồng, con', '../kazoku.html', /don (vo|chong|con)|visa gia dinh|kazoku|bao lanh (vo|chong|con)/);
n('Visa', 'Mời người thân sang chơi', '../shinzoku.html', /tham than|moi (bo|me|nguoi than)|bo me sang|du lich/);
n('Visa', 'Ông bà sang chăm cháu', '../mago.html', /cham chau|ong ba/);
n('Visa', 'Làm thêm theo visa', '../fukugyo.html', /lam them|baito|arubaito|fukugyo/);
n('Thuế và tiền', 'Điều chỉnh thuế cuối năm', '../nenmatsu.html', /cuoi nam|nenmatsu|nencho/);
n('Thuế và tiền', 'Tự khai thuế', '../kakutei.html', /khai thue|kakutei|hoan thue/);
n('Thuế và tiền', 'Thuế cư trú', '../juminzei.html', /thue cu tru|juminzei/);
n('Thuế và tiền', 'Rút tiền lương hưu', '../nenkin.html', /luong huu|nenkin/);
n('Đời sống', 'Chuyển nhà', '../hikkoshi.html', /chuyen nha|hikkoshi|doi dia chi/);
n('Đời sống', 'Đổi công ty', '../shozoku.html', /(doi|chuyen) (cong ty|viec|co so)|shozoku/);
n('Đời sống', 'Bảo hiểm khi nghỉ việc', '../taishoku.html', /nghi viec|bao hiem|taishoku/);
n('Đời sống', 'Sinh con ở Nhật', '../shussan.html', /sinh con|khai sinh|shussan/);
TT.mo();
})();
