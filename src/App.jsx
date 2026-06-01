import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import LandingPage from './pages/LandingPage';
import Login       from './pages/auth/Login';

// Admin
import DashboardAdmin  from './pages/admin/DashboardAdmin';
import DetailDataSiswa from './pages/admin/DetailDataSiswa';
import Persatujuan     from './pages/admin/Persatujuan';

// Super Admin
import DashboardSuper       from './pages/super-admin/DashboardSuper';
import DataJurusan          from './pages/super-admin/DataJurusan';
import DataRayon            from './pages/super-admin/DataRayon';
import DataRomble           from './pages/super-admin/DataRomble';
import TahunAjaran          from './pages/super-admin/TahunAjaran';
import Semester             from './pages/super-admin/Semester';
import ManajemenUser        from './pages/super-admin/ManajemenUser';
import DetailDataSiswaSuper from './pages/super-admin/DetailDataSiswa';


// User
import DashboardUser from './pages/user/DashboardUser';
import DataSiswa     from './pages/user/DataSiswa';
import DataKeluarga  from './pages/user/DataKeluarga';
import Dokumen       from './pages/user/Dokumen';

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <LandingPage />;
  if (user.role === 'super_admin') return <Navigate to="/super-admin/dashboard" replace />;
  if (user.role === 'admin')       return <Navigate to="/admin/dashboard"       replace />;
  return <Navigate to="/user/dashboard" replace />;
}

function RequireAuth({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"      element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />

          {/* Admin */}
          <Route path="/admin/dashboard"   element={<RequireAuth roles={['admin','super_admin']}><DashboardAdmin /></RequireAuth>} />
          <Route path="/admin/siswa"       element={<RequireAuth roles={['admin','super_admin']}><DetailDataSiswa /></RequireAuth>} />
          <Route path="/admin/persetujuan" element={<RequireAuth roles={['admin','super_admin']}><Persatujuan /></RequireAuth>} />

          {/* Super Admin */}
          <Route path="/super-admin/dashboard"   element={<RequireAuth roles={['super_admin']}><DashboardSuper /></RequireAuth>} />
          <Route path="/super-admin/users"       element={<RequireAuth roles={['super_admin']}><ManajemenUser /></RequireAuth>} />
          <Route path="/super-admin/jurusan"     element={<RequireAuth roles={['super_admin']}><DataJurusan /></RequireAuth>} />
          <Route path="/super-admin/rayon"       element={<RequireAuth roles={['super_admin']}><DataRayon /></RequireAuth>} />
          <Route path="/super-admin/romble"      element={<RequireAuth roles={['super_admin']}><DataRomble /></RequireAuth>} />
          <Route path="/super-admin/tahunajaran" element={<RequireAuth roles={['super_admin']}><TahunAjaran /></RequireAuth>} />
          <Route path="/super-admin/semester"    element={<RequireAuth roles={['super_admin']}><Semester /></RequireAuth>} />
          <Route path="/super-admin/siswa"       element={<RequireAuth roles={['super_admin']}><DetailDataSiswaSuper /></RequireAuth>} />
          
          {/* User */}
          <Route path="/user/dashboard"  element={<RequireAuth roles={['user']}><DashboardUser /></RequireAuth>} />
          <Route path="/user/data-siswa" element={<RequireAuth roles={['user']}><DataSiswa /></RequireAuth>} />
          <Route path="/user/keluarga"   element={<RequireAuth roles={['user']}><DataKeluarga /></RequireAuth>} />
          <Route path="/user/dokumen"    element={<RequireAuth roles={['user']}><Dokumen /></RequireAuth>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
