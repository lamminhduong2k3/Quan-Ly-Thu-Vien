# Tiệm sách của Đương – Website quản lý thư viện

## Chạy thử ngay

1. Mở file `library-web/index.html` bằng trình duyệt.
2. Tài khoản demo:
   - Email: `admin@libraryhub.vn`
   - Mật khẩu: `123456`
3. Thử các chức năng: chuyển trang, tìm kiếm sách/độc giả, thêm dữ liệu, tạo phiếu mượn, trả sách và đăng xuất.

## Chức năng hiện có

- Dashboard thống kê thư viện.
- Quản lý sách: xem, tìm kiếm, lọc, thêm và xóa.
- Quản lý độc giả: xem, tìm kiếm, thêm và xóa.
- Quản lý phiếu mượn: tạo phiếu, xem trạng thái, trả sách.
- Giao diện responsive cho máy tính và điện thoại.
- Dữ liệu demo được lưu bằng `localStorage` nên vẫn còn sau khi tải lại trang.

## Lưu ý

Đây là bản frontend chạy thử, chưa có API, cơ sở dữ liệu thật, JWT và bcrypt. Để đáp ứng đầy đủ bài tiểu luận, bước tiếp theo là tách thành React + Express + Prisma và kết nối PostgreSQL/MySQL.
