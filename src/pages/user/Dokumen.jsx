import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { Upload, Trash2, FileCheck, FileX } from 'lucide-react';

const JENIS = [
  { key: 'akte_kelahiran', label: 'Akte Kelahiran' },
  { key: 'kartu_keluarga', label: 'Kartu Keluarga' },
  { key: 'ktp_ayah', label: 'KTP Ayah' },
  { key: 'ktp_ibu', label: 'KTP Ibu' },
];

export default function Dokumen() {
  const [siswaId, setSiswaId] = useState(null);
  const [dokumen, setDokumen] = useState([]);
  const [files, setFiles] = useState({});     //menampung file urutan
  const [loading, setLoading] = useState(false);   //loading upload massal
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    api.get('/siswa')
      .then(r => {
        const rows = r.data?.data?.data;
        const found = Array.isArray(rows) ? rows[0] : null;
        if (!found) {
          setInfoMsg('Lengkapi Data Saya terlebih dahulu sebelum upload dokumen.');
          return;
        }
        setSiswaId(found.id);
        loadDokumen(found.id);
      })
      .catch(console.error);
  }, []);

  const loadDokumen = (sid) => {
    api.get(`/dokumen/${sid}`)
      .then(r => {
        const rows = r.data?.data;
        setDokumen(Array.isArray(rows) ? rows : []);
      })
      .catch(() => setDokumen([]));
  };

  const getDok = (jenis) => dokumen.find(d => d.jenis_dokumen === jenis);

  //upload Semua File yang Ada di urutan  Sekaligus
  const handleUploadSemua = async () => {
    //ambil semua jenis dokumen yang ada file-nya di input
    const antrean = Object.keys(files).filter(key => files[key]);

    if (antrean.length === 0) {
      return alert('Pilih minimal satu file terlebih dahulu untuk diunggah.');
    }

    setLoading(true);
    try {
      //mengirim file satu per satu menggunakan Promise.all secara paralel
      await Promise.all(
        antrean.map(async (jenis) => {
          const fd = new FormData();
          fd.append('file', files[jenis]);
          fd.append('siswa_id', siswaId);
          fd.append('jenis_dokumen', jenis);
          return api.post('/dokumen', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        })
      );

      alert('Semua dokumen berhasil diunggah');
      setFiles({}); // Bersihkan antrean input file
      loadDokumen(siswaId); // Refresh tabel
    } catch (e) {
      alert(e.response?.data?.message || 'Terjadi kesalahan saat mengunggah beberapa dokumen');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus dokumen ini?')) return;
    try {
      await api.delete(`/dokumen/${id}`);
      alert('Dokumen berhasil dihapus');
      loadDokumen(siswaId);
    } catch { alert('Gagal menghapus'); }
  };

  const isImage = (filename) => {
    if (!filename) return false;
    const ext = filename.split('.').pop().toLowerCase();
    return ['jpg', 'jpeg', 'png'].includes(ext);
  };

  if (infoMsg) {
    return (
      <PageWrapper>
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Dokumen</h1>
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 text-yellow-700 text-sm">{infoMsg}</div>
      </PageWrapper>
    );
  }

  //hitung jumlah file yang saat ini sedang dipilih dan siap diunggah
  const jumlahAntrean = Object.values(files).filter(Boolean).length;

  return (
    <PageWrapper>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Kelola Dokumen</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-700">Daftar Dokumen Persyaratan</h2>
          <p className="text-xs text-slate-400 mt-1">Pilih semua file yang diperlukan terlebih dahulu, kemudian klik tombol unggah di bawah tabel.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-semibold text-xs uppercase tracking-wider border-b border-slate-100">
                <th className="px-6 py-4">Nama Dokumen</th>
                <th className="px-6 py-4">Preview / File</th>
                <th className="px-6 py-4">Pilih / Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              {JENIS.map(({ key, label }) => {
                const existing = getDok(key);
                const fileUrl = existing ? `http://localhost:3000/uploads/${existing.path_file}` : null;

                return (
                  <tr key={key} className="hover:bg-slate-50/50 transition-colors">
                    {/* nama dokumen */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {existing ? (
                          <FileCheck size={20} className="text-green-500 shrink-0" />
                        ) : (
                          <FileX size={20} className="text-slate-300 shrink-0" />
                        )}
                        <div>
                          <p className="font-medium text-slate-700">{label}</p>
                          {existing && (
                            <span className="inline-block mt-0.5 text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                              Terupload
                            </span>
                          )}
                        </div>
                      </div>
                    </td>


                    {/* preview*/}
                    <td className="px-6 py-4">
                      {existing ? (
                        <div className="flex flex-col gap-2"> {/* diubah jadi flex-col supaya rapi ke bawah */}
                          {isImage(existing.nama_file) ? (
                            <div className="w-32 h-32 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
                              <img
                                src={fileUrl}
                                alt={label}
                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
                                onClick={() => window.open(fileUrl, '_blank')}
                              />
                            </div>
                          ) : (
                            //untuk file non-gambar (seperti PDF), ukurannya juga ikut dibesarkan sedikit agar seimbang
                            <div className="w-16 h-16 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-blue-600">
                              <span className="text-xs font-bold uppercase">{existing.nama_file.split('.').pop()}</span>
                            </div>
                          )}

                          {/* nama File digeser ke bawah foto agar space-nya luas */}
                          <a
                            href={fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 text-xs hover:underline truncate" title={existing.nama_file}>
                            {existing.nama_file}
                          </a>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Belum ada file</span>
                      )}
                    </td>

                    {/* input tombol picter atau delete*/}
                    <td className="px-6 py-4">
                      {existing ? (
                        <button
                          onClick={() => handleDelete(existing.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-red-500 hover:bg-red-50 rounded-xl text-xs font-medium transition-colors">
                          <Trash2 size={14} />
                          Hapus Dokumen
                        </button>
                      ) : (
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={e => setFiles(f => ({ ...f, [key]: e.target.files[0] }))}
                          className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border file:border-slate-200 file:bg-white file:text-slate-700 file:text-xs file:font-medium hover:file:bg-slate-50 cursor-pointer"/>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* tombol upload akan  tidak abu jika  sudah memilih file gambar */}
        {dokumen.length < JENIS.length && (
          <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
            <button
              onClick={handleUploadSemua}
              disabled={loading || jumlahAntrean === 0}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-sm">
              <Upload size={16} />
              {loading ? 'Mengunggah...' : `Unggah ${jumlahAntrean} Dokumen Pilihan`}
            </button>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}