import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import api from '../../services/api';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';

const LIMIT = 10;

export default function DataRayon() {
  const [data, setData]       = useState([]);
  const [search, setSearch]   = useState('');
  const [page, setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalData, setTotalData]   = useState(0);
  const [modal, setModal]     = useState(false);
  
  const [form, setForm]       = useState({ nama_rayon: '', nama_pembimbing: '' });
  const [editId, setEditId]   = useState(null);
  const [loading, setLoading] = useState(false);

  //ambil data langsung menyesuaikan response format baru dari backend
  const fetchData = () => {
    setLoading(true);
    api.get(`/rayon`, {
      params: { page: page, limit: LIMIT, search: search }
    })
    .then(r => {
      const responseBody = r.data?.data; 
      if (responseBody) {
        setData(Array.isArray(responseBody.data) ? responseBody.data : []);
        const totalItems = responseBody.total || 0;
        setTotalData(totalItems);
        setTotalPages(Math.ceil(totalItems / LIMIT) || 1);
      }
    })
    .catch(console.error)
    .finally(() => setLoading(false));
  };

  useEffect(() => { 
    fetchData(); 
  }, [page]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (page === 1) {
      fetchData();
    } else {
      setPage(1);
    }
  };

  const handleResetSearch = () => {
    setSearch('');
    if (page === 1) {
      setTimeout(() => {
        api.get(`/rayon`, { params: { page: 1, limit: LIMIT, search: '' } })
          .then(r => {
            const responseBody = r.data?.data;
            if (responseBody) {
              setData(Array.isArray(responseBody.data) ? responseBody.data : []);
              setTotalData(responseBody.total || 0);
              setTotalPages(Math.ceil((responseBody.total || 0) / LIMIT) || 1);
            }
          }).catch(console.error);
      }, 10);
    } else {
      setPage(1);
    }
  };

  const openAdd  = () => { 
    setForm({ nama_rayon: '', nama_pembimbing: '' }); 
    setEditId(null); 
    setModal(true); 
  };
  
  const openEdit = (item) => { 
    const currentPembimbingName = item.pembimbing && item.pembimbing.length > 0 ? item.pembimbing[0].name : '';
    setForm({ 
      nama_rayon: item.nama_rayon, 
      nama_pembimbing: currentPembimbingName 
    }); 
    setEditId(item.id); 
    setModal(true); 
  };

  const handleSubmit = async () => {
    if (!form.nama_rayon) return alert('Nama rayon wajib diisi');
    setLoading(true);
    try {
      if (editId) { 
        await api.put(`/rayon/${editId}`, form); 
        alert('Rayon berhasil diperbarui'); 
      } else { 
        await api.post('/rayon', form); 
        alert('Rayon berhasil ditambahkan'); 
      }
      setModal(false); 
      fetchData();
    } catch (e) { 
      alert(e.response?.data?.message || 'Gagal menyimpan'); 
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus data ini?')) return;
    try { 
      await api.delete(`/rayon/${id}`); 
      alert('Dihapus'); 
      fetchData(); 
    } catch (e) { 
      alert(e.response?.data?.message || 'Gagal menghapus'); 
    }
  };

  //login live jadi saat tambahdata rayon & pembimbing  email nya(Meniru regex backend secara real-time)
  const previewEmail = form.nama_pembimbing
    ? form.nama_pembimbing.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '') + '@sidata.com'
    : '';

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Rayon</h1>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus size={16}/> Tambah Rayon
        </button>
      </div>

      {/* form pencarian  */}
      <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama rayon (Tekan Enter)..."
            className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
        <button type="submit" className="px-4 py-2.5 bg-blue-500 text-white text-sm font-medium rounded-xl hover:bg-slate-700">
          Cari
        </button>
        {search && (
          <button type="button" onClick={handleResetSearch}
            className="px-3 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-sm">
            Reset
          </button>
        )}
      </form>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-3 text-left text-slate-500 font-medium w-16">No</th>
              <th className="px-6 py-3 text-left text-slate-500 font-medium">Nama Rayon</th>
              <th className="px-6 py-3 text-left text-slate-500 font-medium">Pembimbing & Email</th>
              <th className="px-6 py-3 text-center text-slate-500 font-medium w-28">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                  {loading ? 'Memuat data...' : search ? 'Tidak ada data yang cocok' : 'Belum ada data'}
                </td>
              </tr>
            )}
            {data.map((item, i) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-500">{(page - 1) * LIMIT + i + 1}</td>
                <td className="px-6 py-4 text-slate-800 font-medium">{item.nama_rayon}</td>
                <td className="px-6 py-4 text-slate-600">
                  {item.pembimbing?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {item.pembimbing.map(p => (
                        <div key={p.id} className="flex flex-col gap-0.5">
                          <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-semibold w-fit">
                            {p.name}
                          </span>
                          {/*menampilkan data email di table data */}
                          <span className="text-slate-400 text-xs pl-0.5">{p.email}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-400 text-xs italic">Belum ada pembimbing</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <button onClick={() => openEdit(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"><Pencil size={15}/></button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50"><Trash2 size={15}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <Pagination page={page} totalPages={totalPages} total={totalData} limit={LIMIT} onPageChange={setPage} />
      </div>

      {/* modal input form */}
      <Modal open={modal} title={editId ? 'Edit Rayon' : 'Tambah Rayon'} onClose={() => setModal(false)}>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Nama Rayon</label>
            <input value={form.nama_rayon} onChange={e => setForm({...form, nama_rayon: e.target.value})}
              placeholder="Contoh: Cisarua 1"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </div>

          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Nama Pembimbing</label>
            <input value={form.nama_pembimbing} onChange={e => setForm({...form, nama_pembimbing: e.target.value})}
              placeholder="Masukkan nama pembimbing baru..."
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </div>

          {/* input akun email */}
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Akun Email (Otomatis)</label>
            <input 
              value={previewEmail} 
              readOnly 
              disabled
              placeholder="Akan terisi otomatis berdasarkan nama pembimbing..."
              className="w-full border border-slate-100 bg-slate-50 text-slate-500 rounded-xl px-3 py-2.5 text-sm cursor-not-allowed outline-none font-medium"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2 rounded-xl text-sm border border-slate-200 text-slate-600 hover:bg-slate-50">Batal</button>
            <button onClick={handleSubmit} disabled={loading} className="px-4 py-2 rounded-xl text-sm bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}