import { useEffect, useState, useCallback } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { FileSpreadsheet, FileText, Search, Eye, X, RefreshCw, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

export default function DetailDataSiswa() {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [keluarga, setKeluarga] = useState(null);
  const [dokumen, setDokumen] = useState([]);
  const [detailTab, setDetailTab] = useState('siswa');
  const [jurusanList, setJurusanList] = useState([]);
  const [rombleList, setRombleList] = useState([]);
  const [rayonInfo, setRayonInfo] = useState(null);
  const [filter, setFilter] = useState({ search: '', jurusan_id: '', romble_id: '', sort: 'nama_lengkap', order: 'ASC', page: 1, limit: 10 });

  const fetchData = (f = filter) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (f.search) params.append('search', f.search);
    if (f.jurusan_id) params.append('jurusan_id', f.jurusan_id);
    if (f.romble_id) params.append('romble_id', f.romble_id);
    params.append('sort', f.sort);
    params.append('order', f.order);
    api.get(`/siswa?${params}`)
      .then(r => setData(r.data?.data?.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData(); //jalankan fetch data utama tabel siswa
    // const interval = setInterval(fetchData, 30000); // refresh tiap 30 detik
    // fetch master data profile & jurusan (tetap menggunakan format lama jika jurusan tidak pakai pagination)
    api.get('/auth/profile').then(r => setRayonInfo(r.data?.data?.rayon || null)).catch(() => { });
    api.get('/jurusan').then(r => setJurusanList(Array.isArray(r.data?.data) ? r.data.data : [])).catch(() => { });
    api.get('/romble?all=true')
      .then(r => {
        const listRomble = r.data?.data?.data || [];
        setRombleList(listRomble);
      })
      .catch(console.error);
    // return () => clearInterval(interval);  // 3. Cleanup function interval
  }, []);

  const openDetail = async (item) => {
    setDetail(item); setDetailTab('siswa'); setKeluarga(null); setDokumen([]);
    api.get(`/keluarga/${item.id}`).then(r => setKeluarga(r.data?.data || null)).catch(() => setKeluarga(null));
    api.get(`/dokumen/${item.id}`).then(r => setDokumen(Array.isArray(r.data?.data) ? r.data.data : [])).catch(() => setDokumen([]));
  };

  const handleFilter = (key, val) => {
    const f = { ...filter, [key]: val, page: 1 };
    setFilter(f); fetchData(f);
  };

  const handlePage = (p) => {
    const f = { ...filter, page: p };
    setFilter(f); fetchData(f);
  };

  const resetFilter = () => {
    const f = { search: '', jurusan_id: '', romble_id: '', sort: 'nama_lengkap', order: 'ASC', page: 1, limit: 10 };
    setFilter(f); fetchData(f);
  };

  const exportBlob = async (url, filename, type) => {
    try {
      const res = await api.get(url, { responseType: 'blob' });
      const blob = window.URL.createObjectURL(new Blob([res.data], type ? { type } : {}));
      const a = document.createElement('a'); a.href = blob; a.download = filename; a.click();
      window.URL.revokeObjectURL(blob);
    } catch { alert('Gagal export'); }
  };
  const handleDelete = async (id, nama) => {
    //konfirmasi data sebelum di hapus
    const konfirmasi = window.confirm(`Apakah Anda yakin ingin menghapus data siswa "${nama}"?`);
    if (konfirmasi) {
      try{
        const res = await api.delete(`/siswa/${id}`);
        alert('Data siswa berhasil dihapus');
        //ambil data terbaru dari server agar tabel terupdate
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Gagal menghapus data siswa');
      }
    }
  };

  const badge = (s) => ({ pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700' }[s] || 'bg-yellow-100 text-yellow-700');
  const badgeLabel = (s) => ({ pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' }[s] || 'Menunggu');
  const hasFilter = filter.jurusan_id || filter.romble_id || filter.search;
  const JENIS_LABEL = { akte_kelahiran: 'Akte Kelahiran', kartu_keluarga: 'Kartu Keluarga', ktp_ayah: 'KTP Ayah', ktp_ibu: 'KTP Ibu' };

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Data Siswa</h1>
          {rayonInfo && <p className="text-sm text-slate-500 mt-0.5">Rayon: <span className="font-semibold text-blue-600">{rayonInfo.nama_rayon}</span></p>}
        </div>
        <div className="flex gap-2">
          <button onClick={() => fetchData()} className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50" title="Refresh"><RefreshCw size={15} /></button>
          <button onClick={() => exportBlob('/siswa/export/excel', 'data-siswa.xlsx')} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
            <FileSpreadsheet size={16} /> Excel
          </button>
          <button onClick={() => exportBlob('/siswa/export/pdf', 'data-siswa.pdf', 'application/pdf')} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl text-sm font-medium">
            <FileText size={16} /> PDF
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-4">
        <div className="flex flex-wrap gap-3 items-end">
          <form onSubmit={e => { e.preventDefault(); handleFilter('search', filter.search); }} className="flex gap-2 flex-1 ">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={filter.search} onChange={e => setFilter({ ...filter, search: e.target.value })}
                placeholder="Cari nama / NISN..."
                className="w-full border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
            </div>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 text-sm">Cari</button>
          </form>
          <div>
            <label className="text-xs text-slate-500 font-medium block mb-1">Jurusan</label>
            <select value={filter.jurusan_id} onChange={e => handleFilter('jurusan_id', e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none bg-white">
              <option value="">Semua Jurusan</option>
              {jurusanList.map(j => <option key={j.id} value={j.id}>{j.nama_jurusan}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 font-medium block mb-1">Romble</label>
            <select value={filter.romble_id} onChange={e => handleFilter('romble_id', e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none bg-white">
              <option value="">Semua Romble</option>
              {rombleList.map(r => <option key={r.id} value={r.id}>{r.kode_romble}</option>)}
            </select>
          </div>
          {hasFilter && <button onClick={resetFilter} className="flex items-center gap-1 px-3 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-sm mt-4"><X size={14} /> Reset</button>}
        </div>
      </div>

      {/* Tabel */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              {['No', 'Nama Lengkap', 'NISN', 'Jurusan', 'Romble', 'Status', 'Aksi'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-slate-500 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading && <tr><td colSpan={7} className="px-6 py-8 text-center text-slate-400">Memuat...</td></tr>}
            {!loading && data.length === 0 && <tr><td colSpan={7} className="px-6 py-8 text-center text-slate-400">Belum ada data</td></tr>}
            {!loading && data.map((item, i) => (
              <tr key={item.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-slate-500">{(pagination.page - 1) * pagination.limit + i + 1}</td>
                <td className="px-4 py-3 text-slate-800 font-medium">{item.nama_lengkap}</td>
                <td className="px-4 py-3 text-slate-600">{item.nisn || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{item.jurusan?.nama_jurusan || '-'}</td>
                <td className="px-4 py-3 text-slate-600">{item.romble?.kode_romble || '-'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge(item.approved?.status)}`}>
                    {badgeLabel(item.approved?.status)}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-1">
                  <button onClick={() => openDetail(item)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50" title="Detail"><Eye size={15} /></button>
                  <button onClick={() => exportBlob(`/siswa/${item.id}/export/excel`, `siswa-${item.id}.xlsx`)} className="p-2 rounded-lg text-green-600 hover:bg-green-50" title="Excel"><FileSpreadsheet size={15} /></button>
                  <button onClick={() => exportBlob(`/siswa/${item.id}/export/pdf`, `siswa-${item.id}.pdf`, 'application/pdf')} className="p-2 rounded-lg text-red-500 hover:bg-red-50" title="PDF"><FileText size={15} /></button>
                  {/* TOMBOL DELETE BARU */}
                  {/* <button
                    onClick={() => handleDelete(item.id, item.nama_lengkap)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors"
                    title="Hapus Siswa">
                    <Trash2 size={15} />
                  </button> */}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              Menampilkan {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} dari {pagination.total} data
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => handlePage(pagination.page - 1)} disabled={pagination.page <= 1}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
                <ChevronLeft size={15} />
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === pagination.totalPages || Math.abs(p - pagination.page) <= 1)
                .reduce((acc, p, idx, arr) => {
                  if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
                  acc.push(p); return acc;
                }, [])
                .map((p, i) => p === '...' ? (
                  <span key={`dots-${i}`} className="px-2 text-slate-400 text-xs">...</span>
                ) : (
                  <button key={p} onClick={() => handlePage(p)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium ${p === pagination.page ? 'bg-blue-600 text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                    {p}
                  </button>
                ))
              }
              <button onClick={() => handlePage(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Detail */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-slate-800 font-semibold">Detail: {detail.nama_lengkap}</h3>
              <button onClick={() => setDetail(null)} className="text-slate-400 hover:text-slate-600 text-xl">&times;</button>
            </div>
            <div className="flex gap-1 px-6 pt-3 border-b border-slate-100 items-end">
              {[['siswa', 'Data Siswa'], ['keluarga', 'Data Keluarga'], ['dokumen', 'Dokumen']].map(([k, l]) => (
                <button key={k} onClick={() => setDetailTab(k)}
                  className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${detailTab === k ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-700'}`}>
                  {l}
                </button>
              ))}
              <div className="ml-auto flex gap-2 pb-2">
                <button onClick={() => exportBlob(`/siswa/${detail.id}/export/excel`, `siswa-${detail.id}.xlsx`)} className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100">
                  <FileSpreadsheet size={13} /> Excel
                </button>
                <button onClick={() => exportBlob(`/siswa/${detail.id}/export/pdf`, `siswa-${detail.id}.pdf`, 'application/pdf')} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium hover:bg-red-100">
                  <FileText size={13} /> PDF
                </button>
              </div>
            </div>
            <div className="overflow-y-auto px-6 py-4 flex-1">
              {detailTab === 'siswa' && (
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[['Nama Lengkap', detail.nama_lengkap], ['NISN', detail.nisn],
                  ['Tempat Lahir', detail.tempat_lahir], ['Tgl Lahir', detail.tanggal_lahir],
                  ['Jenis Kelamin', detail.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'],
                  ['Agama', detail.agama], ['No. Telepon', detail.no_telp],
                  ['Jurusan', detail.jurusan?.nama_jurusan], ['Rayon', detail.rayon?.nama_rayon],
                  ['Romble', detail.romble?.kode_romble],
                  ['Tahun Ajaran', detail.TahunAjaran?.nama || '-'],
                  ['Semester', detail.Semester?.nama || '-'],
                  ['Status', badgeLabel(detail.approved?.status)],
                  ].map(([k, v]) => (
                    <div key={k}><p className="text-slate-400 text-xs">{k}</p><p className="text-slate-700 font-medium">{v || '-'}</p></div>
                  ))}
                  <div className="col-span-2"><p className="text-slate-400 text-xs">Alamat</p><p className="text-slate-700 font-medium">{detail.alamat || '-'}</p></div>
                </div>
              )}
              {detailTab === 'keluarga' && (
                keluarga ? (
                  <div className="space-y-4 text-sm">
                    <div>
                      <p className="font-semibold text-slate-700 mb-2">Data Keluarga</p>
                      <div className="grid grid-cols-2 gap-2">
                        {[['No. KK', keluarga.no_kk], ['Kepala Keluarga', keluarga.nama_kepala_keluarga], ['Alamat', keluarga.alamat_keluarga]].map(([k, v]) => (
                          <div key={k}><p className="text-slate-400 text-xs">{k}</p><p className="text-slate-700">{v || '-'}</p></div>
                        ))}
                      </div>
                    </div>
                    {keluarga.ayah && <div><p className="font-semibold text-slate-700 mb-2">Data Ayah</p><div className="grid grid-cols-2 gap-2">
                      {[['Nama', keluarga.ayah.nama_ayah], ['NIK', keluarga.ayah.nik_ayah], ['Pekerjaan', keluarga.ayah.pekerjaan], ['Penghasilan', keluarga.ayah.penghasilan], ['No.Telp', keluarga.ayah.no_telp]].map(([k, v]) => (
                        <div key={k}><p className="text-slate-400 text-xs">{k}</p><p className="text-slate-700">{v || '-'}</p></div>
                      ))}</div></div>}
                    {keluarga.ibu && <div><p className="font-semibold text-slate-700 mb-2">Data Ibu</p><div className="grid grid-cols-2 gap-2">
                      {[['Nama', keluarga.ibu.nama_ibu], ['NIK', keluarga.ibu.nik_ibu], ['Pekerjaan', keluarga.ibu.pekerjaan], ['Penghasilan', keluarga.ibu.penghasilan], ['No.Telp', keluarga.ibu.no_telp]].map(([k, v]) => (
                        <div key={k}><p className="text-slate-400 text-xs">{k}</p><p className="text-slate-700">{v || '-'}</p></div>
                      ))}</div></div>}
                    {keluarga.wali && <div><p className="font-semibold text-slate-700 mb-2">Data Wali</p><div className="grid grid-cols-2 gap-2">
                      {[['Nama', keluarga.wali.nama_wali], ['Hubungan', keluarga.wali.hubungan], ['Pekerjaan', keluarga.wali.pekerjaan], ['No.Telp', keluarga.wali.no_telp]].map(([k, v]) => (
                        <div key={k}><p className="text-slate-400 text-xs">{k}</p><p className="text-slate-700">{v || '-'}</p></div>
                      ))}</div></div>}
                  </div>
                ) : <p className="text-slate-400 text-sm">Data keluarga belum diisi</p>
              )}
              {detailTab === 'dokumen' && (
                dokumen.length === 0
                  ? <p className="text-slate-400 text-sm">Belum ada dokumen yang diupload</p>
                  : <div className="space-y-2">
                    {dokumen.map(d => (
                      <div key={d.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                        <div><p className="text-xs text-slate-400">{JENIS_LABEL[d.jenis_dokumen] || d.jenis_dokumen}</p><p className="text-sm text-slate-700 font-medium">{d.nama_file}</p></div>
                        <a href={`/uploads/${d.path_file}`} target="_blank" rel="noreferrer" className="text-blue-600 text-xs hover:underline">Lihat</a>
                      </div>
                    ))}
                  </div>
              )}
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
