import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { User, FileText, Clock, CheckCircle, XCircle, CalendarDays, GraduationCap, Download } from 'lucide-react';

export default function DashboardUser() {
  const { user } = useAuth();
  const [siswa, setSiswa]       = useState(null);
  const [status, setStatus]     = useState(null);
  const [tahunAktif, setTahunAktif]     = useState(null);
  const [semesterAktif, setSemesterAktif] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    api.get('/siswa').then(r => {
      const rows  = r.data?.data?.data;
      const found = Array.isArray(rows) ? rows[0] : null;
      setSiswa(found || null);
      if (found) {
        api.get(`/approved/siswa/${found.id}`)
          .then(rs => setStatus(rs.data?.data || null))
          .catch(() => {});
      }
    }).catch(console.error);

    api.get('/tahunajaran').then(r => {
      const list = Array.isArray(r.data?.data) ? r.data.data : [];
      setTahunAktif(list.find(t => t.is_active) || null);
    }).catch(() => {});

    api.get('/semester').then(r => {
      const list = Array.isArray(r.data?.data) ? r.data.data : [];
      setSemesterAktif(list.find(s => s.is_active) || null);
    }).catch(() => {});
  }, []);

  const isApproved = status?.status === 'approved';

  const exportPDF = async () => {
    if (!siswa) return;
    setExporting(true);
    try {
      const res = await api.get(`/siswa/${siswa.id}/export/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url; a.download = `data-saya-${siswa.nama_lengkap}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch { alert('Gagal export PDF'); }
    finally { setExporting(false); }
  };

  const si = (() => {
    const s = status?.status;
    if (s === 'approved') return { icon: <CheckCircle size={20}/>, color: 'text-green-600 bg-green-50',   label: 'Disetujui' };
    if (s === 'rejected') return { icon: <XCircle size={20}/>,     color: 'text-red-600 bg-red-50',       label: 'Ditolak' };
    if (s === 'pending')  return { icon: <Clock size={20}/>,       color: 'text-yellow-600 bg-yellow-50', label: 'Menunggu Verifikasi' };
    return { icon: <Clock size={20}/>, color: 'text-slate-500 bg-slate-50', label: 'Belum Mengajukan' };
  })();

  return (
    <PageWrapper>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Beranda</h1>
      <p className="text-slate-400 text-sm mb-4">Selamat datang, <span className="font-medium text-slate-600">{user?.name}</span></p>

      {/* info tahun & semester ajaran */}
      {(tahunAktif || semesterAktif) && (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl px-5 py-3 mb-4 flex flex-wrap gap-4 items-center">
          {tahunAktif && (
            <div className="flex items-center gap-2">
              <CalendarDays size={16} className="text-blue-500"/>
              <span className="text-sm text-slate-600">Tahun Ajaran: <strong className="text-blue-700">{tahunAktif.nama}</strong></span>
            </div>
          )}
          {semesterAktif && (
            <div className="flex items-center gap-2">
              <GraduationCap size={16} className="text-blue-500"/>
              <span className="text-sm text-slate-600">Semester: <strong className="text-blue-700">{semesterAktif.nama}</strong></span>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* status */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <p className="text-slate-500 text-xs font-medium mb-3">Status Pengajuan</p>
          <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl ${si.color} font-medium text-sm`}>
            {si.icon} {si.label}
          </div>
          {status?.catatan && <p className="mt-2 text-xs text-slate-500">Catatan: {status.catatan}</p>}
          {/* tombol export hanya jika sudah disetujui */}
          {isApproved && siswa && (
            <button onClick={exportPDF} disabled={exporting}
              className="mt-3 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-medium disabled:opacity-50 w-full justify-center">
              <Download size={13}/>
              {exporting ? 'Mengunduh...' : 'Download Data Lengkap (PDF)'}
            </button>
          )}
        </div>

        {/* data Siswa */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><User size={18}/></div>
            <p className="text-slate-600 text-sm font-medium">Data Siswa</p>
          </div>
          <p className="text-slate-800 font-semibold">{siswa?.nama_lengkap || 'Belum diisi'}</p>
          <p className="text-slate-400 text-xs mt-0.5">NISN: {siswa?.nisn || '-'}</p>
        </div>

        {/* dokumen */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="bg-purple-100 p-2 rounded-lg text-purple-600"><FileText size={18}/></div>
            <p className="text-slate-600 text-sm font-medium">Dokumen</p>
          </div>
          <p className="text-slate-400 text-sm">Upload akte, KK, KTP orang tua</p>
        </div>
      </div>

      {/* ringkasan */}
      {siswa && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-slate-700 font-semibold">Ringkasan Data Saya</h2>
            {isApproved && (
              <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium flex items-center gap-1">
                <CheckCircle size={11}/> Data Telah Diverifikasi
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            {[
              ['Nama Lengkap',  siswa.nama_lengkap],
              ['NISN',          siswa.nisn],
              ['Tempat Lahir',  siswa.tempat_lahir],
              ['Tgl Lahir',     siswa.tanggal_lahir],
              ['Jenis Kelamin', siswa.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'],
              ['Agama',         siswa.agama],
              ['Jurusan',       siswa.jurusan?.nama_jurusan],
              ['Rayon',         siswa.rayon?.nama_rayon],
              ['Romble',        siswa.romble?.nama_romble],
            ].map(([k,v]) => (
              <div key={k}>
                <p className="text-slate-400 text-xs">{k}</p>
                <p className="text-slate-700 font-medium">{v || '-'}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
 