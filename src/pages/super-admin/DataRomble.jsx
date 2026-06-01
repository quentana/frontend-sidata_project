import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import api from '../../services/api';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';

const LIMIT = 10;

export default function DataRomble() {
  const [data, setData]             = useState([]);
  const [search, setSearch]         = useState('');
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalData, setTotalData]   = useState(0);
  const [modal, setModal]           = useState(false);
  const [form, setForm]             = useState({ nama_romble: '', kode_romble: '' });
  const [editId, setEditId]         = useState(null);
  const [loading, setLoading]       = useState(false);

  //ambil data dengan  menyertakan query params
  const fetchData = () => {
    setLoading(true);
    api.get('/romble', {
      params: {
        page: page,
        limit: LIMIT,
        search: search
      }
    })
    .then(r => {
      //membaca wrapper response dari helper backend (response.formatter)
      const responseBody = r.data?.data; 
      if (responseBody) {
        setData(Array.isArray(responseBody.data) ? responseBody.data : []);
        setTotalData(responseBody.total || 0);
        setTotalPages(Math.ceil((responseBody.total || 0) / LIMIT));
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
    setPage(1); 
    fetchData();
  };

  const handleResetSearch = () => {
    setSearch('');
    setPage(1);
    setTimeout(() => fetchData(), 10);
  };

  const openAdd  = () => { setForm({ nama_romble:'', kode_romble:'' }); setEditId(null); setModal(true); };
  const openEdit = (item) => { setForm({ nama_romble: item.nama_romble, kode_romble: item.kode_romble||'' }); setEditId(item.id); setModal(true); };
  const handleSubmit = async () => {
    if (!form.nama_romble) return alert('Nama romble wajib diisi');
    setLoading(true);
    try {
      if (editId) { await api.put(`/romble/${editId}`, form); alert('Romble diperbarui'); }
      else        { await api.post('/romble', form);           alert('Romble ditambahkan'); }
      setModal(false); fetchData();
    } catch (e) { alert(e.response?.data?.message || 'Gagal menyimpan'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus data ini?')) return;
    try { await api.delete(`/romble/${id}`); alert('Dihapus'); fetchData(); }
    catch (e) { alert(e.response?.data?.message || 'Gagal menghapus'); }
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Romble</h1>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus size={16}/> Tambah Romble
        </button>
      </div>

      {/*form pencarian */}
      <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama / kode romble..."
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
              <th className="px-6 py-3 text-left text-slate-500 font-medium">Nama Romble</th>
              <th className="px-6 py-3 text-left text-slate-500 font-medium">Kode</th>
              <th className="px-6 py-3 text-left text-slate-500 font-medium w-28">Aksi</th>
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
                <td className="px-6 py-3 text-slate-500">{(page-1)*LIMIT + i + 1}</td>
                <td className="px-6 py-3 text-slate-800 font-medium">{item.nama_romble}</td>
                <td className="px-6 py-3 text-slate-600">{item.kode_romble || '-'}</td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"><Pencil size={15}/></button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50"><Trash2 size={15}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* state pagination */}
        <Pagination
          page={page}
          totalPages={totalPages}
          total={totalData}
          limit={LIMIT}
          onPageChange={setPage}
        />
      </div>

      <Modal open={modal} title={editId ? 'Edit Romble' : 'Tambah Romble'} onClose={() => setModal(false)}>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Nama Romble</label>
            <input value={form.nama_romble} onChange={e => setForm({...form, nama_romble: e.target.value})}
              placeholder="Contoh: PPLG X 1"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </div>
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Kode</label>
            <input value={form.kode_romble} onChange={e => setForm({...form, kode_romble: e.target.value})}
              placeholder="Contoh: PPLG-X1"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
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