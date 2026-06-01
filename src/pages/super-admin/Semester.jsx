import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { Plus, Pencil, Trash2, CheckCircle, Info } from 'lucide-react';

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

export default function Semester() {
  const [data, setData]         = useState([]);
  const [taList, setTaList]     = useState([]);
  const [filterTA, setFilterTA] = useState('');
  const [modal, setModal]       = useState(false);
  const [loading, setLoading]   = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState({ tahun_ajaran_id:'', nama:'', is_active: false });

  const fetchData = () => {
    api.get('/semester').then(r => setData(Array.isArray(r.data?.data) ? r.data.data : [])).catch(console.error);
  };

  useEffect(() => {
    fetchData();
    api.get('/tahunajaran').then(r => {
      const list = Array.isArray(r.data?.data) ? r.data.data : [];
      setTaList(list);
      const aktif = list.find(t => t.is_active);
      if (aktif) setFilterTA(String(aktif.id));
    }).catch(console.error);
  }, []);

  const openAdd  = () => { setForm({ tahun_ajaran_id: filterTA||'', nama:'', is_active:false }); setEditId(null); setModal(true); };
  const openEdit = (item) => { setForm({ tahun_ajaran_id: item.tahun_ajaran_id||'', nama: item.nama||'', is_active: !!item.is_active }); setEditId(item.id); setModal(true); };

  const handleSubmit = async () => {
    if (!form.tahun_ajaran_id) return alert('Tahun ajaran wajib dipilih');
    if (!form.nama)            return alert('Nama semester wajib dipilih');
    setLoading(true);
    try {
      const body = { tahun_ajaran_id: Number(form.tahun_ajaran_id), nama: form.nama, is_active: form.is_active };
      if (editId) { await api.put(`/semester/${editId}`, body); alert('Semester diperbarui'); }
      else        { await api.post('/semester', body);          alert('Semester ditambahkan'); }
      setModal(false); fetchData();
    } catch (e) {
      alert(e.response?.data?.message || e.response?.data?.data || 'Gagal menyimpan');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus semester ini?')) return;
    try { await api.delete(`/semester/${id}`); alert('Dihapus'); fetchData(); }
    catch (e) { alert(e.response?.data?.message || 'Gagal menghapus'); }
  };

  const filtered = filterTA ? data.filter(d => String(d.tahun_ajaran_id) === filterTA) : data;
  const activeTa = taList.find(t => t.is_active);

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-slate-800">Semester</h1>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
          <Plus size={16}/> Tambah
        </button>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-4 flex gap-3">
        <Info size={16} className="text-blue-500 shrink-0 mt-0.5"/>
        <div className="text-xs text-slate-600 space-y-1">
          <p className="font-medium text-slate-700">Cara kerja:</p>
          <p>1. Buat <strong>Tahun Ajaran</strong> → centang Aktif</p>
          <p>2. Buat <strong>Semester</strong> (Ganjil/Genap) untuk tahun ajaran tersebut → centang Aktif</p>
          <p>3. Saat siswa simpan data, otomatis tercatat di tahun ajaran & semester <strong>yang aktif saat itu</strong></p>
          {activeTa && <p className="font-semibold text-blue-700 mt-1">Tahun Ajaran Aktif: {activeTa.nama}</p>}
        </div>
      </div>

      {/* filter per tahun ajaran */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <button onClick={()=>setFilterTA('')} className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${!filterTA?'bg-blue-600 text-white':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>Semua</button>
        {taList.map(ta => (
          <button key={ta.id} onClick={()=>setFilterTA(String(ta.id))}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${String(ta.id)===filterTA?'bg-blue-600 text-white':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
            {ta.nama}
            {ta.is_active && <span className="text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full">Aktif</span>}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>{['No','Semester','Tahun Ajaran','Status','Aksi'].map(h=><th key={h} className="px-5 py-3 text-left text-slate-500 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.length===0 && <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">
              {taList.length===0 ? 'Buat Tahun Ajaran dahulu, lalu tambah Semester' : 'Belum ada semester untuk tahun ajaran ini'}
            </td></tr>}
            {filtered.map((item,i) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 text-slate-500">{i+1}</td>
                <td className="px-5 py-3 text-slate-800 font-medium">{item.nama}</td>
                <td className="px-5 py-3 text-slate-600">{item.tahunajaran?.nama || taList.find(t=>t.id===item.tahun_ajaran_id)?.nama || '-'}</td>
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

      <Modal open={modal} title={editId ? 'Edit Semester' : 'Tambah Semester'} onClose={()=>setModal(false)}>
        <div className="space-y-3">
          <div><label className="text-xs text-slate-600 font-medium block mb-1">Tahun Ajaran</label>
            <select value={form.tahun_ajaran_id} onChange={e=>setForm({...form,tahun_ajaran_id:e.target.value})}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white">
              <option value="">-- Pilih Tahun Ajaran --</option>
              {taList.map(ta=><option key={ta.id} value={ta.id}>{ta.nama}{ta.is_active?' (Aktif)':''}</option>)}
            </select></div>
          <div><label className="text-xs text-slate-600 font-medium block mb-1">Nama Semester</label>
            <select value={form.nama} onChange={e=>setForm({...form,nama:e.target.value})}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white">
              <option value="">-- Pilih --</option>
              <option value="Ganjil">Ganjil (Juli–Desember)</option>
              <option value="Genap">Genap (Januari–Juni)</option>
            </select></div>
          <div className="flex items-start gap-2 bg-slate-50 rounded-xl p-3">
            <input type="checkbox" id="sem_active" checked={form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked})} className="w-4 h-4 accent-blue-600 mt-0.5"/>
            <div>
              <label htmlFor="sem_active" className="text-xs text-slate-700 font-medium cursor-pointer">Jadikan Aktif</label>
              <p className="text-xs text-slate-400 mt-0.5">Semester aktif digunakan saat siswa simpan data baru</p>
            </div>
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
