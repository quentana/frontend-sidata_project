import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, BookOpen, MapPin, Grid3X3,
  Users, CheckSquare, Home, User, Users2, FileText, LogOut,
  CalendarDays, GraduationCap, UserCog,
} from 'lucide-react';

const superAdminMenu = [
  { to: '/super-admin/dashboard',    icon: <LayoutDashboard size={18}/>, label: 'Dashboard' },
  { to: '/super-admin/users',        icon: <UserCog size={18}/>,         label: 'Manajemen User' },
  { to: '/super-admin/jurusan',      icon: <BookOpen size={18}/>,        label: 'Jurusan' },
  { to: '/super-admin/rayon',        icon: <MapPin size={18}/>,          label: 'Rayon' },
  { to: '/super-admin/romble',       icon: <Grid3X3 size={18}/>,         label: 'Romble' },
  { to: '/super-admin/tahunajaran',  icon: <CalendarDays size={18}/>,    label: 'Tahun Ajaran' },
  { to: '/super-admin/semester',     icon: <GraduationCap size={18}/>,   label: 'Semester' },
  { to: '/super-admin/siswa',        icon: <Users size={18}/>,           label: 'Data Siswa' },
];

const adminMenu = [
  { to: '/admin/dashboard',   icon: <LayoutDashboard size={18}/>, label: 'Dashboard' },
  { to: '/admin/siswa',       icon: <Users size={18}/>,           label: 'Data Siswa' },
  { to: '/admin/persetujuan', icon: <CheckSquare size={18}/>,     label: 'Persetujuan' },
];

const userMenu = [
  { to: '/user/dashboard',  icon: <Home size={18}/>,     label: 'Beranda' },
  { to: '/user/data-siswa', icon: <User size={18}/>,     label: 'Data Saya' },
  { to: '/user/keluarga',   icon: <Users2 size={18}/>,   label: 'Data Keluarga' },
  { to: '/user/dokumen',    icon: <FileText size={18}/>, label: 'Dokumen' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const menu =
    user?.role === 'super_admin' ? superAdminMenu :
    user?.role === 'admin'       ? adminMenu :
    userMenu;

  const roleLabel =
    user?.role === 'super_admin' ? 'Super Admin' :
    user?.role === 'admin'       ? 'Admin' : 'Siswa';
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <aside className="w-64 min-h-screen bg-slate-900 flex flex-col shrink-0">
      <div className="px-6 py-5 border-b border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
            <span className="text-white font-black text-lg">S</span>
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">SIDATA</p>
            <p className="text-slate-400 text-xs mt-0.5">Sistem Informasi Siswa</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {menu.map((item) => (
          <NavLink key={item.to} to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-slate-700/60">
        <div className="px-3 py-2 mb-2">
          <p className="text-white text-sm font-medium truncate">{user?.name}</p>
          <p className="text-slate-400 text-xs truncate">{roleLabel} · {user?.email}</p>
        </div>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-red-600/20 hover:text-red-400 text-sm transition-colors">
          <LogOut size={18}/>
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}
