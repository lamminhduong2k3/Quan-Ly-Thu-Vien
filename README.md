# Tiệm sách của Đương - Hệ thống quản lý thư viện

Ứng dụng full-stack quản lý sách, độc giả và phiếu mượn trả. Giao diện React dùng Tailwind CSS; máy chủ Express và cơ sở dữ liệu SQLite qua Prisma.

## Công nghệ

- React 19, React Router, Tailwind CSS, Vite
- Node.js, Express
- Prisma ORM, SQLite
- JWT, bcryptjs, Multer

## Chạy dự án

Yêu cầu Node.js 20 trở lên.

```powershell
npm install
Copy-Item server/.env.example server/.env
npm run db:setup
npm run dev
```

Frontend: `http://127.0.0.1:5173`

API: `http://127.0.0.1:5000`

## Tài khoản demo

- Quản trị viên: `admin@libraryhub.vn`
- Mật khẩu: `123456`

## Chức năng

- Đăng ký, đăng nhập, xác thực JWT và đăng xuất
- Phân quyền quản trị viên
- Dashboard thống kê
- Tìm kiếm và phân trang danh sách sách
- Thêm, sửa, xóa sách
- Upload ảnh bìa
- Quản lý độc giả
- Tạo phiếu mượn, kiểm tra số lượng và hạn mượn
- Trả sách
- API kiểm tra dữ liệu, mã trạng thái HTTP và phân quyền

## Cấu trúc thư mục

```text
client/   Giao diện React và Tailwind
server/   API Express, Prisma và dữ liệu upload
  prisma/schema.prisma
  prisma/migrations/
  prisma/seed.js
```

## API chính

| Phương thức | Đường dẫn | Chức năng |
|---|---|---|
| POST | `/api/auth/register` | Đăng ký |
| POST | `/api/auth/login` | Đăng nhập |
| GET | `/api/auth/me` | Lấy thông tin đăng nhập |
| GET | `/api/books` | Xem/tìm/phân trang sách |
| POST | `/api/books` | Thêm sách, admin |
| PUT | `/api/books/:id` | Sửa sách, admin |
| DELETE | `/api/books/:id` | Xóa sách, admin |
| GET | `/api/readers` | Xem độc giả, admin |
| POST | `/api/readers` | Thêm độc giả, admin |
| DELETE | `/api/readers/:id` | Xóa độc giả, admin |
| GET | `/api/loans` | Xem phiếu mượn, admin |
| POST | `/api/loans` | Tạo phiếu mượn, admin |
| PATCH | `/api/loans/:id/return` | Trả sách, admin |

## Bảo mật

- Mật khẩu được mã hóa bằng bcrypt.
- API admin kiểm tra JWT và role `ADMIN`.
- Không commit file `.env` hoặc khóa bí mật.
- Upload chỉ cho phép JPEG, PNG và WEBP, tối đa 2 MB.
- CORS giới hạn theo `CLIENT_URL`.

## Triển khai

Sao chép `server/.env.example` thành `.env` trên máy chủ, đặt `DATABASE_URL`, `JWT_SECRET`, `PORT` và `CLIENT_URL`. Frontend có thể triển khai trên Vercel và API trên Render. SQLite chỉ phù hợp bản demo/local; khi triển khai lâu dài nên chuyển Prisma sang PostgreSQL và đặt URL database trên Neon hoặc dịch vụ tương tự.
