import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import Modal from '../../components/Modal';
import api from '../../services/api';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export default function DataJurusan() {
  const [data, setData]       = useState([]);
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState({ nama_jurusan: '', kode_jurusan: '' });
  const [editId, setEditId]   = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = () => api.get('/jurusan').then(r => setData(r.data.data || r.data)).catch(console.error);
  useEffect(() => { fetchData(); }, []);

  const openAdd  = () => { setForm({ nama_jurusan:'', kode_jurusan:'' }); setEditId(null); setModal(true); };
  const openEdit = (item) => { setForm({ nama_jurusan: item.nama_jurusan, kode_jurusan: item.kode_jurusan }); setEditId(item.id); setModal(true); };

  const handleSubmit = async () => {
    if (!form.nama_jurusan) return alert('Jurusan wajib diisi');
    setLoading(true);
    try {
      if (editId) { await api.put(`/jurusan/${editId}`, form); alert('Jurusan diperbarui'); }
      else        { await api.post('/jurusan', form);           alert('Jurusan ditambahkan'); }
      setModal(false); fetchData();
    } catch (e) { alert(e.response?.data?.message || 'Gagal menyimpan'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus data ini?')) return;
    try { await api.delete(`/jurusan/${id}`); alert('Dihapus'); fetchData(); }
    catch (e) { alert(e.response?.data?.message || 'Gagal menghapus'); }
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Jurusan</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus size={16}/> Tambah Jurusan
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-3 text-left text-slate-500 font-medium">No</th>
              <th className="px-6 py-3 text-left text-slate-500 font-medium">Nama Jurusan</th>
              <th className="px-6 py-3 text-left text-slate-500 font-medium">Kode</th>
              <th className="px-6 py-3 text-left text-slate-500 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.length === 0 && <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-400">Belum ada data</td></tr>}
            {data.map((item, i) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 text-slate-500">{i+1}</td>
                <td className="px-6 py-3 text-slate-800 font-medium">{item.nama_jurusan}</td>
                <td className="px-6 py-3 text-slate-600">{item.kode_jurusan || '-'}</td>
                <td className="px-6 py-3 flex gap-2">
                  <button onClick={() => openEdit(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"><Pencil size={15}/></button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50"><Trash2 size={15}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} title={editId ? 'Edit Jurusan' : 'Tambah Jurusan'} onClose={() => setModal(false)}>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Nama Jurusan</label>
            <input value={form.nama_jurusan} onChange={e=>setForm({...form,nama_jurusan:e.target.value})}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
          </div>
          <div>
            <label className="text-xs text-slate-600 font-medium block mb-1">Kode</label>
            <input value={form.kode_jurusan} onChange={e=>setForm({...form,kode_jurusan:e.target.value})}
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
