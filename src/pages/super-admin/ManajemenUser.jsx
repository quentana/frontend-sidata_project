import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import Pagination from '../../components/Pagination';
import api from '../../services/api';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';

const LIMIT = 10;

const ROLES = [
  { value: 'user',        label: 'Siswa (User)'       },
  { value: 'admin',       label: 'Admin (Pembimbing)' },
  { value: 'super_admin', label: 'Super Admin'        },
];

const roleBadge = (role) => ({
  super_admin: 'bg-purple-100 text-purple-700',
  admin:       'bg-blue-100 text-blue-700',
  user:        'bg-slate-100 text-slate-600',
}[role] || 'bg-slate-100 text-slate-600');

const roleLabel = (role) => ROLES.find(r => r.value === role)?.label || role;

const Modal = ({ open, title, onClose, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-slate-800 font-semibold">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
        </div>
        <div className="px-6 py-4">{children}</div>
      </div>
    </div>
  );
};

export default function ManajemenUser() {
  const [data, setData]           = useState([]);
  const [rayonList, setRayonList] = useState([]);
  const [modal, setModal]         = useState(false);
  const [loading, setLoading]     = useState(false);
  const [editId, setEditId]       = useState(null);
  const [search, setSearch]       = useState('');
  const [filterRole, setFilterRole]   = useState('semua');
  const [filterRayon, setFilterRayon] = useState('');
  const [page, setPage]           = useState(1);
  const [form, setForm]           = useState({ name:'', email:'', password:'', role:'user', rayon_id:'' });

  const fetchData = () => {
    api.get('/auth/users')
      .then(r => setData(Array.isArray(r.data?.data) ? r.data.data : []))
      .catch(console.error);
  };

  useEffect(() => {
    fetchData();
    api.get('/rayon?limit=100')
      .then(r => {
        const resArray = r.data?.data?.data || r.data?.data || [];
        setRayonList(Array.isArray(resArray) ? resArray : []);
      })
      .catch(console.error);
  }, []);


  const filtered = data.filter(item => {
    if (filterRole === 'pembimbing' && item.role !== 'admin' && item.role !== 'super_admin') return false;
    if (filterRole === 'murid'      && item.role !== 'user') return false;
    if (filterRayon && String(item.rayon_id) !== String(filterRayon)) return false;
    if (search && !item.name?.toLowerCase().includes(search.toLowerCase()) &&
    !item.email?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totalPages = Math.ceil(filtered.length / LIMIT);
  const paged      = filtered.slice((page-1)*LIMIT, page*LIMIT);

  const handleFilter = (key, val) => {
    if (key === 'role')  { setFilterRole(val);  setPage(1); }
    if (key === 'rayon') { setFilterRayon(val); setPage(1); }
    if (key === 'search'){ setSearch(val);      setPage(1); }
  };

  const openAdd  = () => { setForm({ name:'', email:'', password:'', role:'user', rayon_id:'' }); setEditId(null); setModal(true); };
  const openEdit = (item) => { setForm({ name: item.name, email: item.email, password:'', role: item.role, rayon_id: item.rayon_id||'' }); setEditId(item.id); setModal(true); };
  const handle   = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.name)  return alert('Nama wajib diisi');
    if (!form.email) return alert('Email wajib diisi');
    if (!editId && !form.password) return alert('Password wajib diisi untuk akun baru');
    
    //memastikan Rayon diisi jika role-nya admin atau user
    if ((form.role === 'admin' || form.role === 'user') && !form.rayon_id) {
      return alert('Pilih rayon terlebih dahulu');
    }

    setLoading(true);
    try {
      const body = { 
        name: form.name, 
        email: form.email, 
        role: form.role 
      };
      
      if (form.password) body.password = form.password;
      if (form.role === 'admin' || form.role === 'user') {
        body.rayon_id = form.rayon_id ? Number(form.rayon_id) : null;
      } else {
        body.rayon_id = null;
      }
      if (editId) {
        await api.put(`/auth/users/${editId}`, body);
        alert('Akun berhasil diperbarui');
      } else {
        await api.post('/auth/create-user', body);
        alert('Akun berhasil dibuat');
      }
      setModal(false); 
      fetchData(); 
    } catch (e) { 
      alert(e.response?.data?.message || 'Gagal menyimpan'); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus akun ini?')) return;
    try { await api.delete(`/auth/users/${id}`); alert('Akun dihapus'); fetchData(); }
    catch (e) { alert(e.response?.data?.message || 'Gagal menghapus'); }
  };

  return (
    <PageWrapper>
      {/* header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Manajemen User</h1>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus size={16}/> Buat Akun
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <div className="flex flex-wrap gap-3 items-end">
          {/* search */}
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
            <input value={search} onChange={e => handleFilter('search', e.target.value)}
              placeholder="Cari nama / email..."
              className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </div>

          {/* filter role */}
          <div className="flex gap-1">
            {[['semua','Semua'],['pembimbing','Pembimbing'],['murid','Murid']].map(([val,label]) => (
              <button key={val} onClick={() => handleFilter('role', val)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  filterRole === val ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}>
                {label}
              </button>
            ))}
          </div>

          {/* filter rayon */}
          <select value={filterRayon} onChange={e => handleFilter('rayon', e.target.value)}
            className="px-3 py-2.5 rounded-xl text-sm border border-slate-200 text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30">
            <option value="">Semua Rayon</option>
            {rayonList.map(r => <option key={r.id} value={r.id}>{r.nama_rayon}</option>)}
          </select>

          {/* reset filter */}
          {(search || filterRole !== 'semua' || filterRayon) && (
            <button onClick={() => { setSearch(''); setFilterRole('semua'); setFilterRayon(''); setPage(1); }}
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-sm">
              Reset
            </button>
          )}
        </div>

        {/* summary */}
        <div className="flex gap-2 mt-3 flex-wrap">
          {[
            ['Total', data.length, 'bg-slate-100 text-slate-600'],
            ['Pembimbing', data.filter(d=>d.role==='admin'||d.role==='super_admin').length, 'bg-blue-100 text-blue-700'],
            ['Murid', data.filter(d=>d.role==='user').length, 'bg-green-100 text-green-700'],
          ].map(([l,c,cls]) => (
            <span key={l} className={`px-3 py-1 rounded-full text-xs font-medium ${cls}`}>{l}: {c}</span>
          ))}
          {filtered.length !== data.length && (
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
              Hasil filter: {filtered.length}
            </span>
          )}
        </div>
      </div>

      {/* tabel */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              {['No','Nama','Email','Role','Rayon','Aksi'].map(h => (
                <th key={h} className="px-5 py-3 text-left text-slate-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {paged.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                {search || filterRole !== 'semua' || filterRayon ? 'Tidak ada data yang cocok' : 'Belum ada user'}
              </td></tr>
            )}
            {paged.map((item, i) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 text-slate-500">{(page-1)*LIMIT + i + 1}</td>
                <td className="px-5 py-3 text-slate-800 font-medium">{item.name}</td>
                <td className="px-5 py-3 text-slate-600 text-xs">{item.email}</td>
                <td className="px-5 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleBadge(item.role)}`}>
                    {roleLabel(item.role)}
                  </span>
                </td>
                <td className="px-5 py-3 text-slate-600 text-sm">
                  {item.rayon?.nama_rayon || (item.role === 'admin' || item.role === 'user'
                    ? <span className="text-red-400 text-xs">Belum diset</span>
                    : '-'
                  )}
                </td>
                <td className="px-5 py-3 flex gap-2">
                  <button onClick={() => openEdit(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"><Pencil size={15}/></button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50"><Trash2 size={15}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Pagination
          page={page}
          totalPages={totalPages}
          total={filtered.length}
          limit={LIMIT}
          onPageChange={setPage}
        />
      </div>

      {/* modal buat / edit akun */}
      <Modal open={modal} title={editId ? 'Edit Akun' : 'Buat Akun Baru'} onClose={() => setModal(false)}>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Nama Lengkap</label>
            <input name="name" value={form.name} onChange={handle} placeholder="Nama lengkap"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </div>
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Email</label>
            <input name="email" type="email" value={form.email} onChange={handle} placeholder="email@sidata.com"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </div>
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">
              Password {editId && <span className="text-slate-400 font-normal">(kosongkan jika tidak diubah)</span>}
            </label>
            <input name="password" type="password" value={form.password} onChange={handle} placeholder="Min. 6 karakter"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </div>
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Role</label>
            <select name="role" value={form.role} onChange={handle}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white">
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>

          {/* field rayon */}
          {(form.role === 'admin' || form.role === 'user') && (
            <div>
              <label className="text-xs text-slate-600 font-medium block mb-1">
                {form.role === 'admin' ? 'Rayon yang Dibimbing' : 'Rayon Asal Siswa'}
              </label>
              <select name="rayon_id" value={form.rayon_id} onChange={handle}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white">
                <option value="">-- Pilih Rayon --</option>
                {rayonList.map(r => <option key={r.id} value={r.id}>{r.nama_rayon}</option>)}
              </select>
            </div>
          )}

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2 rounded-xl text-sm border border-slate-200 text-slate-600 hover:bg-slate-50">Batal</button>
            <button onClick={handleSubmit} disabled={loading}
              className="px-4 py-2 rounded-xl text-sm bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}