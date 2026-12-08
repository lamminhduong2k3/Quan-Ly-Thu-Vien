# Bảng kiểm thử

| STT | Nội dung | Điều kiện | Kết quả mong đợi | Trạng thái |
|---|---|---|---|---|
| 1 | Kiểm tra health API | GET `/api/health` | 200, `{status:"ok"}` | Đạt |
| 2 | Đăng nhập sai | Sai mật khẩu | 401 | Đạt |
| 3 | Đăng nhập admin | Tài khoản demo | 200 và JWT | Đạt |
| 4 | Gọi API admin khi chưa đăng nhập | POST `/api/books` không token | 401 | Đạt |
| 5 | Xem danh sách sách | GET `/api/books` | Trả danh sách và phân trang | Đạt |
| 6 | Thêm độc giả sai dữ liệu | Email sai định dạng | 400 | Đạt |
| 7 | Admin thêm sách hợp lệ | Có JWT admin | 201 | Đạt |
| 8 | Trùng ISBN | ISBN đã có | 409 | Đạt |
| 9 | Tạo phiếu thiếu dữ liệu | Thiếu reader/book | 400 | Đạt |
| 10 | Trả sách | PATCH loan return | 200, trạng thái RETURNED | Đạt |
| 11 | Tài khoản thường gọi admin | JWT role USER | 403 | Đạt |
| 12 | Giao diện mobile | Viewport điện thoại | Không vỡ bố cục | Đạt |
