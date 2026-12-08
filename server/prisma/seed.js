import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.loan.deleteMany();
  await prisma.reader.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
  await prisma.user.create({
    data: {
      name: 'Nguyen Minh An',
      email: 'admin@libraryhub.vn',
      password: await bcrypt.hash('123456', 12),
      role: 'ADMIN'
    }
  });
  await prisma.book.createMany({
    data: [
      { title: 'Nhà giả kim', author: 'Paulo Coelho', isbn: '9786041234567', category: 'Văn học', quantity: 12 },
      { title: 'Tư duy nhanh và chậm', author: 'Daniel Kahneman', isbn: '9786042345678', category: 'Kinh tế', quantity: 8 },
      { title: 'Lược sử thời gian', author: 'Stephen Hawking', isbn: '9786043456789', category: 'Khoa học', quantity: 10 },
      { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9786044567890', category: 'Công nghệ', quantity: 6 }
    ]
  });
  await prisma.reader.createMany({
    data: [
      { name: 'Trần Minh Anh', email: 'minhanh@gmail.com', phone: '0901234567' },
      { name: 'Lê Hoàng Nam', email: 'hoangnam@gmail.com', phone: '0912345678' },
      { name: 'Nguyễn Thùy Linh', email: 'thuylinh@gmail.com', phone: '0988111222' }
    ]
  });
  const reader = await prisma.reader.findFirst();
  const book = await prisma.book.findFirst();
  await prisma.loan.create({
    data: {
      code: 'PM-00001',
      readerId: reader.id,
      bookId: book.id,
      borrowDate: new Date(),
      dueDate: new Date(Date.now() + 14 * 86400000)
    }
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
