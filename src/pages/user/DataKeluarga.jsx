import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { Users, Edit3 } from 'lucide-react';

const tabs = ['Keluarga', 'Ayah', 'Ibu', 'Wali'];

const F = ({ label, name, state, setState, type = 'text' }) => (
  <div>
    <label className="block text-xs text-slate-500 font-medium mb-1">{label}</label>
    <input type={type} value={state[name] || ''} onChange={e => setState({ ...state, [name]: e.target.value })}
      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
  </div>
);

export default function DataKeluarga() {
  const [tab, setTab] = useState('Keluarga');
  const [siswaId, setSiswaId] = useState(null);
  const [keluargaId, setKeluargaId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');

  // state Khusus untuk Tabel Ringkasan (Biar tidak berubah saat form diketik)
  const [displayData, setDisplayData] = useState(null);

  // form input
  const [keluarga, setKeluarga] = useState({ no_kk: '', nama_kepala_keluarga: '', alamat_keluarga: '' });
  const [ayah, setAyah] = useState({ nama_ayah: '', nik_ayah: '', tempat_lahir: '', tanggal_lahir: '', pendidikan: '', pekerjaan: '', penghasilan: '', no_telp: '' });
  const [ibu, setIbu] = useState({ nama_ibu: '', nik_ibu: '', tempat_lahir: '', tanggal_lahir: '', pendidikan: '', pekerjaan: '', penghasilan: '', no_telp: '' });
  const [wali, setWali] = useState({ nama_wali: '', nik_wali: '', hubungan: '', pekerjaan: '', no_telp: '' });

  const loadKeluarga = (sid) => {
    api.get(`/keluarga/${sid}`)
      .then(rk => {
        const d = rk.data?.data;
        if (!d) return setDisplayData(null);

        setKeluargaId(d.id);
        setDisplayData(d); //isi data master untuk tabel atas

      //mengisi data ke from input
        setKeluarga({ no_kk: d.no_kk || '', nama_kepala_keluarga: d.nama_kepala_keluarga || '', alamat_keluarga: d.alamat_keluarga || '' });
        if (d.ayah) setAyah({ nama_ayah: d.ayah.nama_ayah || '', nik_ayah: d.ayah.nik_ayah || '', tempat_lahir: d.ayah.tempat_lahir || '', tanggal_lahir: d.ayah.tanggal_lahir || '', pendidikan: d.ayah.pendidikan || '', pekerjaan: d.ayah.pekerjaan || '', penghasilan: d.ayah.penghasilan || '', no_telp: d.ayah.no_telp || '' });
        if (d.ibu) setIbu({ nama_ibu: d.ibu.nama_ibu || '', nik_ibu: d.ibu.nik_ibu || '', tempat_lahir: d.ibu.tempat_lahir || '', tanggal_lahir: d.ibu.tanggal_lahir || '', pendidikan: d.ibu.pendidikan || '', pekerjaan: d.ibu.pekerjaan || '', penghasilan: d.ibu.penghasilan || '', no_telp: d.ibu.no_telp || '' });
        if (d.wali) setWali({ nama_wali: d.wali.nama_wali || '', nik_wali: d.wali.nik_wali || '', hubungan: d.wali.hubungan || '', pekerjaan: d.wali.pekerjaan || '', no_telp: d.wali.no_telp || '' });
      })
      .catch(() => setDisplayData(null));
  };

  useEffect(() => {
    api.get('/siswa')
      .then(r => {
        const rows = r.data?.data?.data;
        const found = Array.isArray(rows) ? rows[0] : null;

        if (!found) {
          setInfoMsg('Lengkapi Data Saya terlebih dahulu sebelum mengisi data keluarga.');
          return;
        }
        setSiswaId(found.id);
        loadKeluarga(found.id);
      })
      .catch(console.error);
  }, []);

 const handleSave = async () => {
    if (!siswaId) return alert('Lengkapi Data Saya terlebih dahulu');
    setLoading(true);
    try {
      // susun payload menjadi JSON Object bersih murni
      const payload = {
        siswa_id: Number(siswaId),
        keluarga: keluarga,
        ayah: ayah,
        ibu: ibu,
        wali: wali
      };

      if (keluargaId) {
        // mengirimkan JSON murni (Axios otomatis mengatur header application/json)
        await api.put(`/keluarga/${keluargaId}`, payload);
        alert('Data keluarga berhasil diperbarui');
      } else {
        await api.post('/keluarga', payload);
        alert('Data keluarga berhasil disimpan');
      }

      loadKeluarga(siswaId); 
    } catch (e) {
      console.error(e);
      alert(e.response?.data?.message || 'Gagal menyimpan');
    } finally { setLoading(false); }
  };

  if (infoMsg) {
    return (
      <PageWrapper>
        <h1 className="text-2xl font-bold text-slate-800 mb-4">Data Keluarga</h1>
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 text-yellow-700 text-sm">{infoMsg}</div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Data Keluarga</h1>

      {/* table resum data keluarga */}
      {displayData && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-8">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
            <Users size={18} className="text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-700">Ringkasan Data Keluarga Terdaftar</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-100">
            {/* kk */}
            <div className="bg-white p-5 text-sm">
              <h3 className="font-semibold text-blue-600 mb-3 flex items-center gap-1.5 text-xs uppercase tracking-wider">● Informasi KK</h3>
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-50 text-slate-600">
                  <tr><td className="py-2 text-slate-400 w-1/3">No. KK</td><td className="py-2 font-mono text-slate-800">{displayData.no_kk || '-'}</td></tr>
                  <tr><td className="py-2 text-slate-400">Kepala Keluarga</td><td className="py-2 text-slate-800">{displayData.nama_kepala_keluarga || '-'}</td></tr>
                  <tr><td className="py-2 text-slate-400">Alamat Keluarga</td><td className="py-2 text-xs text-slate-700">{displayData.alamat_keluarga || '-'}</td></tr>
                </tbody>
              </table>
            </div>

            {/* data ayah */}
            <div className="bg-white p-5 text-sm">
              <h3 className="font-semibold text-blue-600 mb-3 flex items-center gap-1.5 text-xs uppercase tracking-wider">● Biodata Ayah</h3>
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-50 text-slate-600">
                  <tr><td className="py-2 text-slate-400 w-1/3">Nama / NIK</td><td className="py-2 text-slate-800 font-medium">{displayData.ayah?.nama_ayah || '-'} <span className="text-xs text-slate-400 block font-mono">{displayData.ayah?.nik_ayah}</span></td></tr>
                  <tr><td className="py-2 text-slate-400">TTL</td><td className="py-2 text-xs">{displayData.ayah?.tempat_lahir || displayData.ayah?.tanggal_lahir ? `${displayData.ayah.tempat_lahir || ''}, ${displayData.ayah.tanggal_lahir || ''}` : '-'}</td></tr>
                  <tr><td className="py-2 text-slate-400">Pekerjaan / Gaji</td><td className="py-2 text-xs">{displayData.ayah?.pekerjaan || '-'} ({displayData.ayah?.penghasilan || '-'})</td></tr>
                </tbody>
              </table>
            </div>

            {/* data ibu */}
            <div className="bg-white p-5 text-sm">
              <h3 className="font-semibold text-blue-600 mb-3 flex items-center gap-1.5 text-xs uppercase tracking-wider">● Biodata Ibu</h3>
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-50 text-slate-600">
                  <tr><td className="py-2 text-slate-400 w-1/3">Nama / NIK</td><td className="py-2 text-slate-800 font-medium">{displayData.ibu?.nama_ibu || '-'} <span className="text-xs text-slate-400 block font-mono">{displayData.ibu?.nik_ibu}</span></td></tr>
                  <tr><td className="py-2 text-slate-400">TTL</td><td className="py-2 text-xs">{displayData.ibu?.tempat_lahir || displayData.ibu?.tanggal_lahir ? `${displayData.ibu.tempat_lahir || ''}, ${displayData.ibu.tanggal_lahir || ''}` : '-'}</td></tr>
                  <tr><td className="py-2 text-slate-400">Pekerjaan / Gaji</td><td className="py-2 text-xs">{displayData.ibu?.pekerjaan || '-'} ({displayData.ibu?.penghasilan || '-'})</td></tr>
                </tbody>
              </table>
            </div>

            {/* data wali */}
            <div className="bg-white p-5 text-sm">
              <h3 className="font-semibold text-blue-600 mb-3 flex items-center gap-1.5 text-xs uppercase tracking-wider">● Wali (Jika Ada)</h3>
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-50 text-slate-600">
                  <tr><td className="py-2 text-slate-400 w-1/3">Nama Wali</td><td className="py-2 text-slate-800 font-medium">{displayData.wali?.nama_wali || '-'}</td></tr>
                  <tr><td className="py-2 text-slate-400">Hubungan / NIK</td><td className="py-2 text-xs">{displayData.wali?.hubungan || '-'} <span className="text-[11px] text-slate-400 font-mono block">{displayData.wali?.nik_wali}</span></td></tr>
                  <tr><td className="py-2 text-slate-400">Kerja / No Telp</td><td className="py-2 text-xs">{displayData.wali?.pekerjaan || '-'} / {displayData.wali?.no_telp || '-'}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* form manajemen input */}
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
        <Edit3 size={16} className="text-slate-400" />
        <h2 className="text-sm font-semibold text-slate-700">{keluargaId ? 'Formulir Ubah Data Keluarga' : 'Formulir Isi Data Keluarga'}</h2>
      </div>

      <div className="flex gap-1 mb-4 bg-slate-100 p-1 rounded-xl w-fit">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        {tab === 'Keluarga' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <F label="No. KK" name="no_kk" state={keluarga} setState={setKeluarga} />
            <F label="Nama Kepala Keluarga" name="nama_kepala_keluarga" state={keluarga} setState={setKeluarga} />
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-500 font-medium mb-1">Alamat Keluarga</label>
              <textarea value={keluarga.alamat_keluarga} onChange={e => setKeluarga({ ...keluarga, alamat_keluarga: e.target.value })} rows={3}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none" />
            </div>
          </div>
        )}
        {tab === 'Ayah' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <F label="Nama Ayah" name="nama_ayah" state={ayah} setState={setAyah} />
            <F label="NIK Ayah" name="nik_ayah" state={ayah} setState={setAyah} />
            <F label="Tempat Lahir" name="tempat_lahir" state={ayah} setState={setAyah} />
            <F label="Tanggal Lahir" name="tanggal_lahir" type="date" state={ayah} setState={setAyah} />
            <F label="Pendidikan" name="pendidikan" state={ayah} setState={setAyah} />
            <F label="Pekerjaan" name="pekerjaan" state={ayah} setState={setAyah} />
            <F label="Penghasilan" name="penghasilan" state={ayah} setState={setAyah} />
            <F label="No. Telepon" name="no_telp" state={ayah} setState={setAyah} />
          </div>
        )}
        {tab === 'Ibu' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <F label="Nama Ibu" name="nama_ibu" state={ibu} setState={setIbu} />
            <F label="NIK Ibu" name="nik_ibu" state={ibu} setState={setIbu} />
            <F label="Tempat Lahir" name="tempat_lahir" state={ibu} setState={setIbu} />
            <F label="Tanggal Lahir" name="tanggal_lahir" type="date" state={ibu} setState={setIbu} />
            <F label="Pendidikan" name="pendidikan" state={ibu} setState={setIbu} />
            <F label="Pekerjaan" name="pekerjaan" state={ibu} setState={setIbu} />
            <F label="Penghasilan" name="penghasilan" state={ibu} setState={setIbu} />
            <F label="No. Telepon" name="no_telp" state={ibu} setState={setIbu} />
          </div>
        )}
        {tab === 'Wali' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <F label="Nama Wali" name="nama_wali" state={wali} setState={setWali} />
            <F label="NIK Wali" name="nik_wali" state={wali} setState={setWali} />
            <F label="Hubungan" name="hubungan" state={wali} setState={setWali} />
            <F label="Pekerjaan" name="pekerjaan" state={wali} setState={setWali} />
            <F label="No. Telepon" name="no_telp" state={wali} setState={setWali} />
          </div>
        )}
      </div>

      <div className="flex justify-end mt-4">
        <button onClick={handleSave} disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50">

          {/* button aksi */}
          {loading
            ? 'Menyimpan...'
            : keluargaId
              ? 'Perbarui Data Keluarga'
              : 'Simpan Semua Data'
          }

        </button>
      </div>
    </PageWrapper>
  );
}