import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';

const API = '';

async function api(path, options = {}) {
  const token = localStorage.getItem('library_token');
  const headers = options.body instanceof FormData
    ? { Authorization: token ? `Bearer ${token}` : '' }
    : { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' };
  const response = await fetch(`${API}${path}`, { ...options, headers: { ...headers, ...options.headers } });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Có lỗi xảy ra.');
  return data;
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('admin@libraryhub.vn');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      localStorage.setItem('library_token', data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[45%_55%]">
      <section className="hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-violet-900 to-violet-500 p-12 text-white lg:flex">
        <div className="flex items-center gap-3 text-xl font-bold"><span className="grid h-9 w-9 place-items-center rounded-lg bg-white/20 font-display">Đ</span>Tiệm sách của Đương</div>
        <div className="max-w-lg"><p className="text-xs font-bold uppercase tracking-[3px] text-violet-200">Không gian tri thức</p><h1 className="mt-5 font-display text-5xl leading-tight">Quản lý thư viện <em className="not-italic text-violet-200">đơn giản hơn.</em></h1><p className="mt-6 max-w-md text-violet-100">Theo dõi sách, độc giả và hoạt động mượn trả trong một nơi duy nhất.</p></div>
        <div className="h-14" />
      </section>
      <section className="flex items-center justify-center bg-white px-6 py-12">
        <form onSubmit={submit} className="w-full max-w-md">
          <div className="mb-10"><div className="mb-12 flex items-center gap-3 text-xl font-bold text-violet-950 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white font-display">Đ</span>Tiệm sách của Đương</div><h2 className="font-display text-3xl font-bold">Chào mừng trở lại</h2><p className="mt-2 text-slate-500">Đăng nhập để tiếp tục quản lý thư viện.</p></div>
          {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <label className="mb-4 block text-sm font-semibold">Email<input className="field mt-2" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label className="mb-6 block text-sm font-semibold">Mật khẩu<input className="field mt-2" type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
          <button className="primary w-full" disabled={loading}>{loading ? 'Đang đăng nhập...' : 'Đăng nhập →'}</button>
          <p className="mt-5 text-center text-xs text-slate-400">Tài khoản demo: admin@libraryhub.vn / 123456</p>
        </form>
      </section>
    </main>
  );
}

function Shell({ user, onLogout }) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = [
    ['/', '▦', 'Tổng quan'],
    ['/books', '▤', 'Kho sách'],
    ['/readers', '♙', 'Độc giả'],
    ['/loans', '↔', 'Mượn & trả']
  ];

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      {mobileOpen && <button aria-label="Đóng menu" className="fixed inset-0 z-40 bg-slate-900/30 md:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`${mobileOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-100 bg-white p-5 transition md:static md:translate-x-0`}>
        <div className="flex items-center gap-2 px-2 text-lg font-bold text-violet-950"><span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white font-display">Đ</span>Tiệm sách của Đương</div>
        <p className="mb-3 mt-10 px-3 text-[10px] font-bold tracking-widest text-slate-400">TỔNG QUAN</p>
        <nav className="space-y-1">{links.map(([path, icon, label]) => <button key={path} onClick={() => { navigate(path); setMobileOpen(false); }} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-slate-500 ${location.pathname === path ? 'nav-active' : 'hover:bg-slate-50'}`}><span className="w-5 text-center">{icon}</span>{label}</button>)}</nav>
        <div className="absolute bottom-5 left-5 right-5 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-violet-100 text-xs font-bold text-brand">{user.name?.slice(0, 2).toUpperCase()}</div><div><strong className="block text-sm">{user.name}</strong><small className="text-xs text-slate-400">{user.role === 'ADMIN' ? 'Quản trị viên' : 'Người dùng'}</small></div><button onClick={onLogout} className="ml-auto text-slate-400" title="Đăng xuất">↪</button></div>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b border-slate-100 bg-white px-5 md:px-8"><button className="md:hidden" onClick={() => setMobileOpen(true)}>☰</button><p className="text-sm text-slate-400">Trang chủ <span className="mx-2">/</span><strong className="text-ink">Hệ thống</strong></p><div className="h-8 w-8 rounded-full bg-brand" /></header>
        <div className="mx-auto max-w-[1400px] p-5 md:p-8"><Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/books" element={<Books />} />
          <Route path="/readers" element={user.role === 'ADMIN' ? <Readers /> : <Navigate to="/" />} />
          <Route path="/loans" element={user.role === 'ADMIN' ? <Loans /> : <Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes></div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, action }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[11px] font-bold tracking-widest text-brand">{eyebrow}</p><h1 className="mt-2 font-display text-3xl font-bold">{title}</h1></div>{action}</div>;
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/api/dashboard').then(setStats).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);
  if (loading) return <p className="p-8 text-slate-500">Đang tải dữ liệu...</p>;
  if (error) return <div role="alert" className="rounded-lg bg-red-50 p-5 text-red-700">{error}</div>;
  const cards = [['▤', 'Tổng số sách', stats?.books], ['♙', 'Độc giả', stats?.readers], ['↗', 'Đang mượn', stats?.active], ['◷', 'Quá hạn', stats?.overdue]];
  return <>
    <PageHeading eyebrow="BẢNG ĐIỀU KHIỂN" title="Chào buổi sáng, Minh Đương" />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([icon, label, value]) => <div className="card p-5" key={label}><div className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-brand">{icon}</div><p className="mt-5 text-sm text-slate-500">{label}</p><strong className="mt-1 block font-display text-3xl">{value ?? 0}</strong></div>)}</div>
    <section className="card mt-6 p-6"><h2 className="font-display text-xl font-bold">Hoạt động thư viện</h2><p className="mt-2 text-sm text-slate-500">Dữ liệu thống kê được lấy trực tiếp từ cơ sở dữ liệu và API.</p></section>
  </>;
}

function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-900/40 p-4" role="dialog" aria-modal="true"><div className="card w-full max-w-lg p-6"><div className="mb-5 flex items-center justify-between"><h2 className="font-display text-xl font-bold">{title}</h2><button onClick={onClose} aria-label="Đóng">×</button></div>{children}</div></div>;
}

function Books() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', author: '', isbn: '', category: 'Văn học', quantity: 1 });
  const [image, setImage] = useState(null);

  async function load(query = '') {
    setLoading(true); setError('');
    try { setItems((await api(`/api/books?search=${encodeURIComponent(query)}&limit=50`)).items); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function add(event) {
    event.preventEvent?.();
    event.preventDefault();
    setError('');
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      if (image) body.append('image', image);
      await api('/api/books', { method: 'POST', body });
      setOpen(false); setForm({ title: '', author: '', isbn: '', category: 'Văn học', quantity: 1 }); setImage(null); load(search);
    } catch (err) { setError(err.message); }
  }

  async function removeBook(id) {
    if (!confirm('Xóa sách này khỏi kho?')) return;
    try { await api(`/api/books/${id}`, { method: 'DELETE' }); load(search); } catch (err) { setError(err.message); }
  }

  return <>
    <PageHeading eyebrow="QUẢN LÝ KHO" title="Kho sách" action={<button className="primary" onClick={() => setOpen(true)}>＋ Thêm sách</button>} />
    <div className="mb-5 flex gap-3"><input className="field max-w-md" placeholder="Tìm theo tên sách hoặc tác giả..." value={search} onChange={e => { setSearch(e.target.value); load(e.target.value); }} /></div>
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {loading ? <p className="text-slate-500">Đang tải...</p> : <div className="card overflow-x-auto"><table className="table min-w-[700px]"><thead><tr><th>Tên sách</th><th>ISBN</th><th>Thể loại</th><th>Số lượng</th><th></th></tr></thead><tbody>{items.length ? items.map(book => <tr key={book.id}><td><strong>{book.title}</strong><p className="text-xs text-slate-400">{book.author}</p></td><td>{book.isbn}</td><td>{book.category}</td><td>{book.quantity}</td><td><button className="text-red-600" onClick={() => removeBook(book.id)}>Xóa</button></td></tr>) : <tr><td colSpan="5" className="text-center text-slate-400">Không có dữ liệu.</td></tr>}</tbody></table></div>}
    <Modal open={open} title="Thêm sách mới" onClose={() => setOpen(false)}><form onSubmit={add} className="grid gap-4">{[['title', 'Tên sách'], ['author', 'Tác giả'], ['isbn', 'ISBN']].map(([key, label]) => <label key={key} className="text-sm font-semibold">{label}<input className="field mt-2" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required /></label>)}<div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold">Thể loại<select className="field mt-2" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>Văn học</option><option>Khoa học</option><option>Kinh tế</option><option>Công nghệ</option></select></label><label className="text-sm font-semibold">Số lượng<input className="field mt-2" type="number" min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required /></label></div><label className="text-sm font-semibold">Ảnh bìa<input className="mt-2 block" type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setImage(e.target.files[0] || null)} /></label><button className="primary">Lưu sách</button></form></Modal>
  </>;
}

function Readers() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  async function load() { try { setItems(await api('/api/readers')); } catch (err) { setError(err.message); } }
  useEffect(() => { load(); }, []);
  async function add(event) {
    event.preventDefault();
    try { await api('/api/readers', { method: 'POST', body: JSON.stringify(form) }); setOpen(false); setForm({ name: '', email: '', phone: '' }); load(); } catch (err) { setError(err.message); }
  }
  async function removeReader(id) {
    if (!confirm('Xóa độc giả này?')) return;
    try { await api(`/api/readers/${id}`, { method: 'DELETE' }); load(); } catch (err) { setError(err.message); }
  }
  return <>
    <PageHeading eyebrow="QUẢN LÝ NGƯỜI DÙNG" title="Độc giả" action={<button className="primary" onClick={() => setOpen(true)}>＋ Thêm độc giả</button>} />
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <div className="card overflow-x-auto"><table className="table min-w-[700px]"><thead><tr><th>Độc giả</th><th>Email</th><th>Điện thoại</th><th>Trạng thái</th><th></th></tr></thead><tbody>{items.length ? items.map(reader => <tr key={reader.id}><td><strong>{reader.name}</strong></td><td>{reader.email}</td><td>{reader.phone}</td><td><span className="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700">Đang hoạt động</span></td><td><button className="text-red-600" onClick={() => removeReader(reader.id)}>Xóa</button></td></tr>) : <tr><td colSpan="5" className="text-center text-slate-400">Chưa có độc giả.</td></tr>}</tbody></table></div>
    <Modal open={open} title="Thêm độc giả" onClose={() => setOpen(false)}><form onSubmit={add} className="grid gap-4">{[['name', 'Họ và tên'], ['email', 'Email'], ['phone', 'Số điện thoại']].map(([key, label]) => <label key={key} className="text-sm font-semibold">{label}<input className="field mt-2" type={key === 'email' ? 'email' : 'text'} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required /></label>)}<button className="primary">Lưu độc giả</button></form></Modal>
  </>;
}

function Loans() {
  const [loans, setLoans] = useState([]);
  const [readers, setReaders] = useState([]);
  const [books, setBooks] = useState([]);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ readerId: '', bookId: '', dueDate: '' });
  async function load() {
    try { setLoans(await api('/api/loans')); } catch (err) { setError(err.message); }
  }
  useEffect(() => {
    load();
    api('/api/readers').then(setReaders).catch(err => setError(err.message));
    api('/api/books?limit=50').then(data => setBooks(data.items)).catch(err => setError(err.message));
  }, []);
  async function create(event) {
    event.preventDefault();
    try { await api('/api/loans', { method: 'POST', body: JSON.stringify(form) }); setOpen(false); setForm({ readerId: '', bookId: '', dueDate: '' }); load(); } catch (err) { setError(err.message); }
  }
  async function returnLoan(id) {
    try { await api(`/api/loans/${id}/return`, { method: 'PATCH' }); load(); } catch (err) { setError(err.message); }
  }
  return <>
    <PageHeading eyebrow="GIAO DỊCH" title="Mượn & trả sách" action={<button className="primary" onClick={() => setOpen(true)}>＋ Tạo phiếu mượn</button>} />
    {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    <div className="card overflow-x-auto"><table className="table min-w-[800px]"><thead><tr><th>Mã phiếu</th><th>Độc giả</th><th>Sách</th><th>Hạn trả</th><th>Trạng thái</th><th></th></tr></thead><tbody>{loans.length ? loans.map(loan => <tr key={loan.id}><td>{loan.code}</td><td>{loan.reader.name}</td><td>{loan.book.title}</td><td>{new Date(loan.dueDate).toLocaleDateString('vi-VN')}</td><td><span className={`rounded-full px-2 py-1 text-xs ${loan.status === 'RETURNED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{loan.status === 'RETURNED' ? 'Đã trả' : 'Đang mượn'}</span></td><td>{loan.status !== 'RETURNED' && <button className="text-brand" onClick={() => returnLoan(loan.id)}>Trả sách</button>}</td></tr>) : <tr><td colSpan="6" className="text-center text-slate-400">Chưa có phiếu mượn.</td></tr>}</tbody></table></div>
    <Modal open={open} title="Tạo phiếu mượn" onClose={() => setOpen(false)}><form onSubmit={create} className="grid gap-4"><label className="text-sm font-semibold">Độc giả<select className="field mt-2" value={form.readerId} onChange={e => setForm({ ...form, readerId: e.target.value })} required><option value="">Chọn độc giả</option>{readers.map(reader => <option key={reader.id} value={reader.id}>{reader.name}</option>)}</select></label><label className="text-sm font-semibold">Sách<select className="field mt-2" value={form.bookId} onChange={e => setForm({ ...form, bookId: e.target.value })} required><option value="">Chọn sách</option>{books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}</select></label><label className="text-sm font-semibold">Hạn trả<input className="field mt-2" type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} required /></label><button className="primary">Tạo phiếu</button></form></Modal>
  </>;
}

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('library_user')); } catch { return null; }
  });

  useEffect(() => {
    if (!localStorage.getItem('library_token')) { setUser(null); return; }
    api('/api/auth/me').then(setUser).catch(() => {
      localStorage.removeItem('library_token');
      localStorage.removeItem('library_user');
      setUser(null);
    });
  }, []);

  function login(nextUser) {
    localStorage.setItem('library_user', JSON.stringify(nextUser));
    setUser(nextUser);
  }
  function logout() {
    localStorage.removeItem('library_token');
    localStorage.removeItem('library_user');
    setUser(null);
  }
  if (!user) return <Login onLogin={login} />;
  return <Shell user={user} onLogout={logout} />;
}
