import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
const port = Number(process.env.PORT || 5000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(uploadsDir));

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(file.mimetype))
});

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET || 'development-only-secret', { expiresIn: '8h' });
}

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Chưa đăng nhập.' });
  try {
    req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET || 'development-only-secret');
    next();
  } catch {
    res.status(401).json({ message: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
  }
}

function authorizeAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Chỉ quản trị viên mới được thực hiện thao tác này.' });
  next();
}

function validateText(value, field, min = 2) {
  if (typeof value !== 'string' || value.trim().length < min) {
    return `${field} phải có ít nhất ${min} ký tự`;
  }
  return null;
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const error = validateText(name, 'Họ tên') || validateText(password, 'Mật khẩu', 6);
    if (error) return res.status(400).json({ message: error });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''))) {
      return res.status(400).json({ message: 'Email không hợp lệ.' });
    }
    if (await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } })) {
      return res.status(409).json({ message: 'Email đã được sử dụng.' });
    }
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: await bcrypt.hash(password, 12),
        role: 'USER'
      },
      select: { id: true, name: true, email: true, role: true }
    });
    res.status(201).json({ token: signToken(user), user });
  } catch (error) { next(error); }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu.' });
    const user = await prisma.user.findUnique({ where: { email: String(email).trim().toLowerCase() } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng.' });
    }
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ token: signToken(user), user: safeUser });
  } catch (error) { next(error); }
});

app.get('/api/auth/me', authenticate, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true }
    });
    if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
    res.json(user);
  } catch (error) { next(error); }
});

app.get('/api/books', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
    const search = String(req.query.search || '').trim();
    const category = String(req.query.category || '').trim();
    const where = {
      ...(search && { OR: [{ title: { contains: search } }, { author: { contains: search } }] }),
      ...(category && { category })
    };
    const [items, total] = await Promise.all([
      prisma.book.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: { _count: { select: { loans: true } } },
        orderBy: { id: 'desc' }
      }),
      prisma.book.count({ where })
    ]);
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
  } catch (error) { next(error); }
});

app.post('/api/books', authenticate, authorizeAdmin, upload.single('image'), async (req, res, next) => {
  try {
    const { title, author, isbn, category, quantity } = req.body;
    const error = validateText(title, 'Tên sách') || validateText(author, 'Tác giả') || validateText(isbn, 'ISBN', 5);
    if (error) return res.status(400).json({ message: error });
    const parsedQuantity = Number(quantity);
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
      return res.status(400).json({ message: 'Số lượng phải là số nguyên lớn hơn 0.' });
    }
    const book = await prisma.book.create({
      data: {
        title: title.trim(),
        author: author.trim(),
        isbn: isbn.trim(),
        category: String(category || 'Khác').trim(),
        quantity: parsedQuantity,
        imageUrl: req.file ? `/uploads/${req.file.filename}` : null
      }
    });
    res.status(201).json(book);
  } catch (error) {
    if (error.code === 'P2002') return res.status(409).json({ message: 'ISBN đã tồn tại.' });
    next(error);
  }
});

app.put('/api/books/:id', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { title, author, category, quantity } = req.body;
    const error = validateText(title, 'Tên sách') || validateText(author, 'Tác giả');
    if (error) return res.status(400).json({ message: error });
    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      return res.status(400).json({ message: 'Số lượng không hợp lệ.' });
    }
    res.json(await prisma.book.update({ where: { id }, data: { title, author, category, quantity: Number(quantity) } }));
  } catch (error) { next(error); }
});

app.delete('/api/books/:id', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    await prisma.book.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (error) { next(error); }
});

app.get('/api/readers', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const readers = await prisma.reader.findMany({
      where: search ? { OR: [{ name: { contains: search } }, { email: { contains: search } }] } : undefined,
      include: { _count: { select: { loans: true } } },
      orderBy: { id: 'desc' }
    });
    res.json(readers);
  } catch (error) { next(error); }
});

app.post('/api/readers', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;
    const error = validateText(name, 'Họ tên');
    if (error) return res.status(400).json({ message: error });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''))) {
      return res.status(400).json({ message: 'Email không hợp lệ.' });
    }
    const reader = await prisma.reader.create({ data: { name: name.trim(), email: email.trim(), phone: String(phone || '') } });
    res.status(201).json(reader);
  } catch (error) {
    if (error.code === 'P2002') return res.status(409).json({ message: 'Email độc giả đã tồn tại.' });
    next(error);
  }
});

app.delete('/api/readers/:id', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    await prisma.reader.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (error) { next(error); }
});

app.get('/api/loans', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const loans = await prisma.loan.findMany({
      include: { reader: true, book: true },
      orderBy: { id: 'desc' }
    });
    res.json(search ? loans.filter(item =>
      `${item.code} ${item.reader.name} ${item.book.title}`.toLowerCase().includes(search.toLowerCase())
    ) : loans);
  } catch (error) { next(error); }
});

app.post('/api/loans', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const readerId = Number(req.body.readerId);
    const bookId = Number(req.body.bookId);
    const dueDate = new Date(req.body.dueDate);
    if (!readerId || !bookId) return res.status(400).json({ message: 'Vui lòng chọn độc giả và sách.' });
    if (Number.isNaN(dueDate.getTime()) || dueDate <= new Date()) {
      return res.status(400).json({ message: 'Hạn trả phải ở tương lai.' });
    }
    const [reader, book, activeCount] = await Promise.all([
      prisma.reader.findUnique({ where: { id: readerId } }),
      prisma.book.findUnique({ where: { id: bookId }, include: { loans: { where: { status: 'BORROWED' } } } }),
      prisma.loan.count({ where: { readerId, status: 'BORROWED' } })
    ]);
    if (!reader) return res.status(404).json({ message: 'Không tìm thấy độc giả.' });
    if (!book) return res.status(404).json({ message: 'Không tìm thấy sách.' });
    if (book.loans.length >= book.quantity) return res.status(409).json({ message: 'Sách đã hết bản có thể cho mượn.' });
    if (activeCount >= 5) return res.status(409).json({ message: 'Độc giả đã mượn tối đa 5 cuốn.' });
    const count = await prisma.loan.count();
    const loan = await prisma.loan.create({
      data: { code: `PM-${String(count + 1).padStart(5, '0')}`, readerId, bookId, dueDate },
      include: { reader: true, book: true }
    });
    res.status(201).json(loan);
  } catch (error) { next(error); }
});

app.patch('/api/loans/:id/return', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const loan = await prisma.loan.update({
      where: { id: Number(req.params.id) },
      data: { status: 'RETURNED', returnedAt: new Date() },
      include: { reader: true, book: true }
    });
    res.json(loan);
  } catch (error) { next(error); }
});

app.get('/api/dashboard', authenticate, async (_req, res, next) => {
  try {
    const [books, readers, loans, active, overdue] = await Promise.all([
      prisma.book.count(),
      prisma.reader.count(),
      prisma.loan.count(),
      prisma.loan.count({ where: { status: 'BORROWED' } }),
      prisma.loan.count({ where: { status: 'BORROWED', dueDate: { lt: new Date() } } })
    ]);
    res.json({ books, readers, loans, active, overdue });
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.code === 'P2025') return res.status(404).json({ message: 'Không tìm thấy dữ liệu.' });
  res.status(error.status || 500).json({ message: error.message || 'Lỗi máy chủ.' });
});

app.listen(port, () => console.log(`Library API running at http://localhost:${port}`));
