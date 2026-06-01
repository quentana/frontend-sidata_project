import { useEffect, useState, useCallback } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { CheckCircle, XCircle, Eye, RefreshCw } from 'lucide-react';

export default function Persatujuan() {
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail]   = useState(null);
  const [search, setSearch]   = useState('');

  const fetchData = useCallback(() => {
    setLoading(true);
    api.get('/approved')
      .then(r => setData(Array.isArray(r.data?.data) ? r.data.data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (id, status) => {
    const statusLabel = status === 'approved' ? 'Setujui' : 'Tolak';
    //memunculkan pop-up input teks di browser pembimbing
    const catatan = prompt(
      `Masukkan catatan pembimbing untuk aksi [${statusLabel}] ini (opsional):`, 
      status === 'rejected' ? 'Berkas belum lengkap / salah' : 'Biodata disetujui'
    );

    //jika pembimbing menekan tombol 'Cancel' pada prompt, batalkan proses update
    if (catatan === null) return; 

    try {
      //mengirimkan status dan catatan sekaligus ke backend approveController
      await api.put(`/approved/${id}`, { status, catatan });
      alert(`Status berhasil diubah ke: ${status === 'approved' ? 'Disetujui' : 'Ditolak'}`);
      
      //jika modal detail sedang terbuka, perbarui data detailnya agar catatannya langsung berubah
      if (detail && detail.id === id) {
        setDetail(prev => ({ ...prev, status, catatan }));
      }
      fetchData();
    } catch (e) { 
      alert(e.response?.data?.message || 'Gagal mengubah status'); 
    }
  };

  const badge = (s) => ({ pending:'bg-yellow-100 text-yellow-700', approved:'bg-green-100 text-green-700', rejected:'bg-red-100 text-red-700' }[s] || 'bg-yellow-100 text-yellow-700');
  const badgeLabel = (s) => ({ pending:'Menunggu', approved:'Disetujui', rejected:'Ditolak' }[s] || 'Menunggu');
  const filtered = data.filter(item =>
    !search || (item.siswa?.nama_lengkap||'').toLowerCase().includes(search.toLowerCase()) || (item.siswa?.nisn||'').includes(search)
  );

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-slate-800">Persetujuan Siswa</h1>
        <button onClick={fetchData} className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50" title="Refresh"><RefreshCw size={15}/></button>
      </div>

      <div className="flex gap-2 mb-4">
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="Cari nama / NISN..."
          className="flex-1 max-w-xs border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
        {search && <button onClick={()=>setSearch('')} className="px-3 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-sm">Reset</button>}
      </div>

      {/* Summary badges */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {[
          ['Semua', data.length, 'bg-slate-100 text-slate-600'],
          ['Menunggu', data.filter(d=>d.status==='pending').length,  'bg-yellow-100 text-yellow-700'],
          ['Disetujui', data.filter(d=>d.status==='approved').length, 'bg-green-100 text-green-700'],
          ['Ditolak',   data.filter(d=>d.status==='rejected').length, 'bg-red-100 text-red-700'],
        ].map(([l,c,cls])=>(
          <span key={l} className={`px-3 py-1 rounded-full text-xs font-medium ${cls}`}>{l}: {c}</span>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              {['No','Nama Siswa','NISN','Jurusan','Rayon','Romble','Status','Aksi'].map(h=>(
                <th key={h} className="px-4 py-3 text-left text-slate-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading && <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-400">Memuat...</td></tr>}
            {!loading && filtered.length===0 && <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-400">Belum ada data</td></tr>}
            {!loading && filtered.map((item,i)=>(
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{i+1}</td>
                <td className="px-4 py-3 text-slate-800 font-medium">{item.siswa?.nama_lengkap||'-'}</td>
                <td className="px-4 py-3 text-slate-600">{item.siswa?.nisn||'-'}</td>
                <td className="px-4 py-3 text-slate-600">{item.siswa?.jurusan?.nama_jurusan||'-'}</td>
                <td className="px-4 py-3 text-slate-600">{item.siswa?.rayon?.nama_rayon||'-'}</td>
                <td className="px-4 py-3 text-slate-600">{item.siswa?.romble?.nama_romble||'-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge(item.status)}`}>{badgeLabel(item.status)}</span>
                </td>
                <td className="px-4 py-3 flex gap-1">
                  <button onClick={()=>setDetail(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50" title="Detail"><Eye size={14}/></button>
                  {item.status!=='approved' && (
                    <button onClick={()=>updateStatus(item.id,'approved')}
                      className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-xs font-medium">
                      <CheckCircle size={12}/> Setujui
                    </button>
                  )}
                  {item.status!=='rejected' && (
                    <button onClick={()=>updateStatus(item.id,'rejected')}
                      className="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs font-medium">
                      <XCircle size={12}/> Tolak
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Detail */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-slate-800 font-semibold">Detail Persetujuan</h3>
              <button onClick={()=>setDetail(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
            </div>
            <div className="px-6 py-4 grid grid-cols-2 gap-3 text-sm">
              {[
                ['Nama', detail.siswa?.nama_lengkap],
                ['NISN', detail.siswa?.nisn],
                ['Jurusan', detail.siswa?.jurusan?.nama_jurusan],
                ['Rayon', detail.siswa?.rayon?.nama_rayon],
                ['Romble', detail.siswa?.romble?.nama_romble],
                ['Status', badgeLabel(detail.status)],
                ['Catatan Pembimbing', detail.catatan], // Kolom catatan akan ter-update otomatis di sini
              ].map(([k,v])=>(
                <div key={k} className={k === 'Catatan Pembimbing' ? "col-span-2 bg-slate-50 p-2 rounded-xl border border-slate-100" : ""}>
                  <p className="text-slate-400 text-xs">{k}</p>
                  <p className="text-slate-700 font-medium whitespace-pre-wrap">{v||'-'}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}