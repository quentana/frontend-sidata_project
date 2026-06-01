import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { Plus, Pencil, Trash2, CheckCircle } from 'lucide-react';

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

export default function TahunAjaran() {
  const [data, setData]       = useState([]);
  const [modal, setModal]     = useState(false);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState({ nama:'', tanggal_mulai:'', tanggal_selesai:'', is_active: false });

  const fetchData = () => {
    api.get('/tahunajaran')
      .then(r => setData(Array.isArray(r.data?.data) ? r.data.data : []))
      .catch(console.error);
  };
  useEffect(() => { fetchData(); }, []);

  const openAdd  = () => { setForm({ nama:'', tanggal_mulai:'', tanggal_selesai:'', is_active:false }); setEditId(null); setModal(true); };
  const openEdit = (item) => { setForm({ nama: item.nama||'', tanggal_mulai: item.tanggal_mulai||'', tanggal_selesai: item.tanggal_selesai||'', is_active: !!item.is_active }); setEditId(item.id); setModal(true); };

  const handleSubmit = async () => {
    if (!form.nama)            return alert('Nama tahun ajaran wajib diisi');
    if (!form.tanggal_mulai)   return alert('Tanggal mulai wajib diisi');
    if (!form.tanggal_selesai) return alert('Tanggal selesai wajib diisi');
    setLoading(true);
    try {
      const body = { nama: form.nama, tanggal_mulai: form.tanggal_mulai, tanggal_selesai: form.tanggal_selesai, is_active: form.is_active };
      if (editId) { await api.put(`/tahunajaran/${editId}`, body); alert('Tahun ajaran diperbarui'); }
      else        { await api.post('/tahunajaran', body);          alert('Tahun ajaran ditambahkan'); }
      setModal(false); fetchData();
    } catch (e) {
      alert(e.response?.data?.message || e.response?.data?.data || 'Gagal menyimpan');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus tahun ajaran ini?')) return;
    try { await api.delete(`/tahunajaran/${id}`); alert('Dihapus'); fetchData(); }
    catch (e) { alert(e.response?.data?.message || 'Gagal menghapus'); }
  };

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Tahun Ajaran</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus size={16}/> Tambah
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>{['No','Nama','Mulai','Selesai','Status','Aksi'].map(h=><th key={h} className="px-5 py-3 text-left text-slate-500 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.length===0 && <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Belum ada data</td></tr>}
            {data.map((item,i) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 text-slate-500">{i+1}</td>
                <td className="px-5 py-3 text-slate-800 font-medium">{item.nama}</td>
                <td className="px-5 py-3 text-slate-600">{item.tanggal_mulai||'-'}</td>
                <td className="px-5 py-3 text-slate-600">{item.tanggal_selesai||'-'}</td>
                <td className="px-5 py-3">
                  {item.is_active
                    ? <span className="flex items-center gap-1 text-green-600 text-xs font-medium"><CheckCircle size={13}/> Aktif</span>
                    : <span className="text-slate-400 text-xs">Tidak Aktif</span>}
                </td>
                <td className="px-5 py-3 flex gap-2">
                  <button onClick={()=>openEdit(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"><Pencil size={15}/></button>
                  <button onClick={()=>handleDelete(item.id)} className="p-2 rounded-lg text-red-500 hover:bg-red-50"><Trash2 size={15}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} title={editId ? 'Edit Tahun Ajaran' : 'Tambah Tahun Ajaran'} onClose={() => setModal(false)}>
        <div className="space-y-3">
          <div><label className="text-xs text-slate-600 font-medium block mb-1">Nama Tahun Ajaran</label>
            <input value={form.nama} onChange={e=>setForm({...form,nama:e.target.value})} placeholder="Contoh: 2025/2026"
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/></div>
          <div><label className="text-xs text-slate-600 font-medium block mb-1">Tanggal Mulai</label>
            <input type="date" value={form.tanggal_mulai} onChange={e=>setForm({...form,tanggal_mulai:e.target.value})}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/></div>
          <div><label className="text-xs text-slate-600 font-medium block mb-1">Tanggal Selesai</label>
            <input type="date" value={form.tanggal_selesai} onChange={e=>setForm({...form,tanggal_selesai:e.target.value})}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/></div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="ta_active" checked={form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked})} className="w-4 h-4 accent-blue-600"/>
            <label htmlFor="ta_active" className="text-xs text-slate-600 font-medium">Jadikan Aktif</label>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button onClick={()=>setModal(false)} className="px-4 py-2 rounded-xl text-sm border border-slate-200 text-slate-600 hover:bg-slate-50">Batal</button>
            <button onClick={handleSubmit} disabled={loading} className="px-4 py-2 rounded-xl text-sm bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">{loading?'Menyimpan...':'Simpan'}</button>
          </div>
        </div>
      </Modal>
    </PageWrapper>
  );
}
