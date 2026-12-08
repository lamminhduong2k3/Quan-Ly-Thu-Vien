import fs from 'node:fs';
import path from 'node:path';
import { Document, Packer, Paragraph, HeadingLevel, TextRun, Table, TableRow, TableCell, WidthType, ImageRun } from 'docx';

const root = process.cwd();
const assetDir = path.join(root, 'report-assets');
fs.mkdirSync(assetDir, { recursive: true });

const p = (text, bold = false) => new Paragraph({ children: [new TextRun({ text, bold })] });
const heading = (text, level = HeadingLevel.HEADING_1) => new Paragraph({ text, heading: level });

const table = (headers, rows) => new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [
    new TableRow({ children: headers.map(value => new TableCell({ children: [p(value, true)] })) }),
    ...rows.map(row => new TableRow({ children: row.map(value => new TableCell({ children: [p(String(value))] })) }))
  ]
});

const testRows = [
  ['1', 'Health API', 'GET /api/health', '200 và status ok', 'Đạt'],
  ['2', 'Đăng nhập sai', 'Sai mật khẩu', '401', 'Đạt'],
  ['3', 'Đăng nhập admin', 'Thông tin demo', '200 và JWT', 'Đạt'],
  ['4', 'Không có quyền', 'POST books không token', '401', 'Đạt'],
  ['5', 'Xem danh sách sách', 'GET /api/books', 'Danh sách và phân trang', 'Đạt'],
  ['6', 'Thêm độc giả sai', 'Email sai', '400', 'Đạt'],
  ['7', 'Admin thêm sách', 'Dữ liệu hợp lệ + JWT', '201', 'Đạt'],
  ['8', 'Trùng ISBN', 'ISBN đã tồn tại', '409', 'Đạt'],
  ['9', 'Tạo phiếu mượn sai', 'Thiếu reader/book', '400', 'Đạt'],
  ['10', 'Trả sách', 'PATCH loan return', '200 và RETURNED', 'Đạt'],
  ['11', 'Tài khoản thường gọi admin', 'JWT role USER', '403', 'Đạt'],
  ['12', 'Giao diện mobile', 'Viewport điện thoại', 'Không vỡ bố cục', 'Đạt']
];

const lighthouseRows = [
  ['Performance', '100', 'Đạt'],
  ['Accessibility', '91', 'Đạt'],
  ['Best Practices', '100', 'Đạt'],
  ['SEO', '100', 'Đạt']
];

const children = [
  heading('TIỂU LUẬN: QUẢN LÝ THƯ VIỆN'),
  p('Học phần: Thiết kế web - INF0823.CM'),
  p('Đề tài: Tiệm sách của Đương - Hệ thống quản lý thư viện'),
  p('Tên sinh viên: ................................'),
  p('Mã số sinh viên: ................................'),
  p('Lớp: ................................'),
  p('Giảng viên: ThS. Lê Thanh Thoại'),
  heading('Chương 1. Tổng quan'),
  p('Ứng dụng quản lý thư viện đáp ứng nhu cầu theo dõi sách, độc giả, mượn/trả và thống kê hoạt động. Người dùng mục tiêu gồm quản trị viên thư viện và độc giả.'),
  heading('Chương 2. Công nghệ'),
  p('Frontend sử dụng React, React Router và Tailwind CSS. Backend sử dụng Node.js, Express và Prisma ORM. Cơ sở dữ liệu demo dùng SQLite; có thể chuyển sang PostgreSQL khi triển khai. Xác thực dùng JWT, mật khẩu mã hóa bằng bcrypt.'),
  heading('Chương 3. Thiết kế giao diện'),
  p('Giao diện gồm trang đăng nhập, tổng quan, kho sách, độc giả và phiếu mượn/trả. Giao diện đáp ứng desktop và điện thoại, dùng thành phần button, card, table, form thống nhất.'),
  heading('Chương 4. Thiết kế hệ thống'),
  p('Frontend gọi API REST; API kiểm tra dữ liệu, xác thực JWT và phân quyền; Prisma truy vấn cơ sở dữ liệu. Các thực thể chính gồm User, Reader, Book và Loan.'),
  heading('Chương 5. Cài đặt'),
  p('Cấu trúc: client chứa React, server chứa Express/Prisma, prisma/migrations chứa migration, lighthouse-results chứa kết quả Lighthouse.'),
  heading('Chương 6. Kiểm thử'),
  table(['STT', 'Nội dung', 'Điều kiện', 'Kết quả mong đợi', 'Trạng thái'], testRows),
  heading('Kết quả Lighthouse production mobile'),
  table(['Mục', 'Điểm', 'Kết luận'], lighthouseRows),
  p('Hình ảnh Lighthouse: lighthouse-results/mobile-production.report.html'),
  p('Tài khoản demo: admin@libraryhub.vn / 123456'),
  heading('Chương 7. Kết luận'),
  p('Sản phẩm đã hoàn thành frontend React, API Express, Prisma, đăng nhập JWT/bcrypt, phân quyền admin, upload ảnh và CRUD cho các đối tượng chính. Hạn chế còn lại là chưa có Figma công khai, website/API đã triển khai lên mạng và video demo.'),
  heading('Phụ lục'),
  p('GitHub: https://github.com/lamminhduong2k3/Quan-Ly-Thu-Vien'),
  p('Figma: https://www.figma.com/design/TZaIzvA0cu2dx2JUKalGZS/Untitled?node-id=3-8&t=FzKIXE2Bmc6YaSBa-1'),
  p('Website: Chưa triển khai'),
  p('Video demo: Chưa quay'),
  p('Công cụ AI: GitHub Copilot hỗ trợ xây dựng mã nguồn, kiểm thử, tài liệu và tối ưu giao diện.')
];

const doc = new Document({
  sections: [{
    properties: {},
    children
  }]
});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(path.join(root, 'BaoCao_TieuLuan.docx'), buffer);

const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><title>Báo cáo tiểu luận</title>
<style>
@page { margin: 2cm 2cm 2cm 3cm; }
body { font-family: "Times New Roman", serif; font-size: 13pt; line-height: 1.3; }
h1 { font-size: 20pt; } h2 { font-size: 16pt; } table { border-collapse: collapse; width: 100%; font-size: 10pt; } th,td { border: 1px solid #777; padding: 6px; } th { background: #eee; }
.cover { text-align:center; padding: 100px 0 180px; } .scores { font-weight:bold; } img { max-width: 100%; border:1px solid #ddd; }
</style></head><body>
<div class="cover"><h1>TIỂU LUẬN THIẾT KẾ WEB</h1><h2>Tiệm sách của Đương - Hệ thống quản lý thư viện</h2><p>Học phần: Thiết kế web - INF0823.CM</p><p>Họ tên: ................................</p><p>MSSV: ................................</p><p>Lớp: ................................</p><p>Giảng viên: ThS. Lê Thanh Thoại</p></div>
<h1>Chương 1. Tổng quan</h1><p>Ứng dụng quản lý thư viện đáp ứng nhu cầu theo dõi sách, độc giả, mượn/trả và thống kê hoạt động. Người dùng mục tiêu gồm quản trị viên thư viện và độc giả.</p>
<h1>Chương 2. Công nghệ</h1><p>Frontend dùng React, React Router và Tailwind CSS. Backend dùng Node.js, Express và Prisma. Cơ sở dữ liệu demo dùng SQLite; có thể chuyển sang PostgreSQL khi triển khai. Xác thực dùng JWT và bcrypt.</p>
<h1>Chương 3. Thiết kế giao diện</h1><p>Giao diện gồm đăng nhập, tổng quan, kho sách, độc giả và mượn/trả, đáp ứng desktop và mobile.</p>
<h1>Chương 4. Thiết kế hệ thống</h1><p>Frontend gọi REST API; API kiểm tra dữ liệu, xác thực JWT và phân quyền; Prisma truy vấn cơ sở dữ liệu. Thực thể chính: User, Reader, Book và Loan.</p>
<h1>Chương 5. Cài đặt</h1><p><b>Cấu trúc:</b> client chứa React, server chứa Express/Prisma, prisma/migrations chứa migration, lighthouse-results chứa kết quả Lighthouse.</p>
<h2>Ảnh giao diện</h2><img src="report-assets/login.png" alt="Trang đăng nhập"><p>Hình 1. Trang đăng nhập</p><img src="report-assets/dashboard.png" alt="Trang tổng quan"><p>Hình 2. Trang tổng quan</p>
<h1>Chương 6. Kiểm thử</h1><table><tr><th>STT</th><th>Nội dung</th><th>Điều kiện</th><th>Kết quả mong đợi</th><th>Trạng thái</th></tr>${testRows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table>
<h2>Kết quả Lighthouse production mobile</h2><table><tr><th>Mục</th><th>Điểm</th><th>Kết luận</th></tr>${lighthouseRows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table>
<p class="scores">Performance 100 - Accessibility 91 - Best Practices 100 - SEO 100</p>
<h1>Chương 7. Kết luận</h1><p>Sản phẩm đã hoàn thành frontend React, API Express, Prisma, đăng nhập JWT/bcrypt, phân quyền admin, upload ảnh và CRUD. Hạn chế còn lại là Figma công khai, website/API triển khai lên mạng và video demo.</p>
<h1>Tài liệu tham khảo và phụ lục</h1><p>GitHub: https://github.com/lamminhduong2k3/Quan-Ly-Thu-Vien</p><p>Figma: https://www.figma.com/design/TZaIzvA0cu2dx2JUKalGZS/Untitled?node-id=3-8&amp;t=FzKIXE2Bmc6YaSBa-1</p><p>Website: Chưa triển khai</p><p>Video demo: Chưa quay</p><p>Công cụ AI: GitHub Copilot hỗ trợ xây dựng mã nguồn, kiểm thử, tài liệu và tối ưu giao diện.</p>
</body></html>`;

fs.writeFileSync(path.join(root, 'BaoCao_TieuLuan.html'), html);
