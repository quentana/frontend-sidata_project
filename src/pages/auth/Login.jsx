import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      const userData = res.data.data.user;
      login(userData, res.data.data.token);
      switch (userData.role) {
        case 'super_admin': navigate('/super-admin/dashboard'); break;
        case 'admin': navigate('/admin/dashboard'); break;
        default: navigate('/user/dashboard');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Email atau password salah');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans">
      {/* Sisi Kiri */}
      <div className="hidden lg:flex lg:w-[55%] bg-slate-900 flex-col justify-between p-12 relative overflow-hidden">
        <div className="relative z-10">
          <span className="text-white font-bold text-lg tracking-tight">SIDATA</span>
          <p className="text-slate-400 text-xs mt-0.5">SMK Wikrama Bogor</p>
        </div>
        <div className="relative z-10 max-w-sm">
          <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 rounded-full px-4 py-1.5 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            <span className="text-blue-300 text-xs font-medium">Sistem Aktif</span>
          </div>
          <h1 className="text-white text-4xl font-bold leading-tight mb-4">
            Kelola Data Siswa<br />
            <span className="text-blue-400">Lebih Mudah.</span>
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            Akses akun dikelola oleh administrator sekolah agar hierarki wewenang, keamanan dokumen, dan proses kelulusan terjamin akurasinya.
          </p>
        </div>
        <div className="relative z-10">
          <p className="text-slate-600 text-xs">© 2026 SIDATA. All rights reserved | Pedatin Wikrama.</p>
        </div>
      </div>

      {/* Sisi Kanan */}
      <div className="flex-1 flex items-center justify-center bg-slate-50 px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <p className="text-blue-600 text-xs font-semibold uppercase tracking-widest mb-2">Selamat Datang</p>
            <h2 className="text-slate-800 text-2xl font-bold">Masuk ke SIDATA</h2>
            <p className="text-slate-400 text-sm mt-1">Masukkan kredensial akun Anda untuk melanjutkan.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-slate-600 text-xs font-medium mb-1.5">Email</label>
              <input type="email" name="email" value={form.email} onChange={handle} required
                placeholder="email@sidata.com"
                className="w-full border border-slate-200 bg-white rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition" />
            </div>
            <div>
              <label className="block text-slate-600 text-xs font-medium mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password} onChange={handle} required
                  placeholder="••••••••"
                  className="w-full border border-slate-200 bg-white rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-300 accent-blue-600" />
                <span className="text-slate-500 text-xs">Ingat sesi login saya</span>
              </label>
              <a href="#" className="text-xs text-blue-600 hover:underline">Lupa password?</a>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold rounded-xl py-3 text-sm transition-all duration-150 mt-2 disabled:opacity-60">
              {loading ? 'Loading...' : 'Masuk'}
            </button>
          </form>
          <p className="text-center text-slate-400 text-xs mt-6">
          </p>
        </div>
      </div>
    </div>
  );
}
