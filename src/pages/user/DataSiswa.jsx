import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { User, ClipboardList, Edit3 } from 'lucide-react';

const agamaOpts = ['Islam','Kristen','Katolik','Hindu','Buddha','Konghucu'];
const jkOpts    = ['Laki-laki','Perempuan'];

const Field = ({ label, name, value, onChange, type = 'text' }) => (
  <div>
    <label className="block text-xs text-slate-500 font-medium mb-1">{label}</label>
    <input type={type} name={name} value={value} onChange={onChange}
      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
  </div>
);

const Select = ({ label, name, value, onChange, opts = [], valName }) => (
  <div>
    <label className="block text-xs text-slate-500 font-medium mb-1">{label}</label>
    <select name={name} value={value} onChange={onChange}
      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-white">
      <option value="">-- Pilih --</option>
      {(Array.isArray(opts) ? opts : []).map(o =>
        typeof o === 'string'
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.id} value={o.id}>{o[valName]}</option>
      )}
    </select>
  </div>
);

export default function DataSiswa() {
  const [siswaId, setSiswaId]         = useState(null);
  const [loading, setLoading]         = useState(false);
  const [jurusanList, setJurusanList] = useState([]);
  const [rayonList, setRayonList]     = useState([]);
  const [rombleList, setRombleList]   = useState([]);
  
  // state untuk menyimpan data mentah dari DB guna ditampilkan di Tabel
  const [displayData, setDisplayData] = useState(null);

  const [form, setForm] = useState({
    nisn:'', nama_lengkap:'', tempat_lahir:'', tanggal_lahir:'',
    jenis_kelamin:'', agama:'', alamat:'', no_telp:'',
    jurusan_id:'', rayon_id:'', romble_id:'',
  });

  const loadSiswa = () => {
    api.get('/siswa')
      .then(r => {
        //sesuaikan pembacaan objek siswa pertama dari format pagination baru
        const rows = r.data?.data?.data;
        const found = Array.isArray(rows) ? rows[0] : null;
        if (found) {
          setSiswaId(found.id);
          setDisplayData(found); // simpan ke state display tabel
          setForm({
            nisn:          found.nisn          || '',
            nama_lengkap:  found.nama_lengkap  || '',
            tempat_lahir:  found.tempat_lahir  || '',
            tanggal_lahir: found.tanggal_lahir || '',
            jenis_kelamin: found.jenis_kelamin || '',
            agama:         found.agama         || '',
            alamat:        found.alamat        || '',
            no_telp:       found.no_telp       || '',
            jurusan_id:    found.jurusan_id    || '',
            rayon_id:      found.rayon_id      || '',
            romble_id:     found.romble_id     || '',
          });
        }
      })
      .catch(console.error);
  };

  useEffect(() => {
    //tambahkan ?all=true dan ubah ekstraksi data menjadi 3 tingkat (.data.data.data)
    Promise.all([
      api.get('/jurusan').catch(() => ({ data: {} })),
      api.get('/rayon?all=true').catch(()   => ({ data: {} })),
      api.get('/romble?all=true').catch(()  => ({ data: {} })),
    ]).then(([j, r, rb]) => {
      const listJurusan = j.data?.data?.data || j.data?.data || [];
      setJurusanList(Array.isArray(listJurusan) ? listJurusan : []);
      const listRayon = r.data?.data?.data || r.data?.data || [];
      setRayonList(Array.isArray(listRayon) ? listRayon : []);
      const listRomble = rb.data?.data?.data || rb.data?.data || [];
      setRombleList(Array.isArray(listRomble) ? listRomble : []);
    });

    loadSiswa();
  }, []);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nama_lengkap)  return alert('Nama lengkap wajib diisi');
    if (!form.nisn)          return alert('NISN wajib diisi');
    if (!form.tempat_lahir)  return alert('Tempat lahir wajib diisi');
    if (!form.tanggal_lahir) return alert('Tanggal lahir wajib diisi');
    if (!form.jenis_kelamin) return alert('Jenis kelamin wajib dipilih');
    if (!form.jurusan_id)    return alert('Jurusan wajib dipilih');
    if (!form.rayon_id)      return alert('Rayon wajib dipilih');
    if (!form.romble_id)     return alert('Romble wajib dipilih');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        fd.append(k, ['jurusan_id','rayon_id','romble_id'].includes(k) ? Number(v) : v);
      });

      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };

      if (siswaId) {
        await api.put(`/siswa/${siswaId}`, fd, cfg);
        alert('Data berhasil diperbarui');
      } else {
        const res = await api.post('/siswa', fd, cfg);
        setSiswaId(res.data?.data?.id);
        alert('Data berhasil disimpan');
      }
      loadSiswa(); // refresh tabel setelah simpan/update
    } catch (e) {
      alert(e.response?.data?.message || 'Gagal menyimpan');
    } finally { setLoading(false); }
  };

  return (
    <PageWrapper>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Data Saya</h1>

      {/*hanya muncul jika data sudah di isi */}
      {displayData && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mb-6">
          <div className="p-5 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50">
            <ClipboardList size={18} className="text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-700">Ringkasan Data Terdaftar</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <tbody className="divide-y divide-slate-100 text-slate-600">
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-400 w-1/4">Nama Lengkap</td>
                  <td className="px-6 py-3 text-slate-800 font-medium">{displayData.nama_lengkap}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-400">NISN</td>
                  <td className="px-6 py-3 font-mono">{displayData.nisn}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-400">TTL</td>
                  <td className="px-6 py-3">{displayData.tempat_lahir}, {displayData.tanggal_lahir}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-400">Jenis Kelamin</td>
                  <td className="px-6 py-3">{displayData.jenis_kelamin}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-400">Agama / No. Telp</td>
                  <td className="px-6 py-3">{displayData.agama || '-'} / {displayData.no_telp || '-'}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-400">Alamat</td>
                  <td className="px-6 py-3 text-xs max-w-xs truncate">{displayData.alamat || '-'}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium text-slate-400">Akademik (J/R/R)</td>
                  <td className="px-6 py-3">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-medium mr-1">
                      {displayData.jurusan?.nama_jurusan || 'Jurusan Terpilih'}
                    </span>
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-medium mr-1">
                      {displayData.rayon?.nama_rayon || 'Rayon Terpilih'}
                    </span>
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-medium">
                      {displayData.romble?.kode_romble || 'Romble Terpilih'}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* create/update */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-50 pb-3">
            <Edit3 size={16} className="text-slate-400" />
            <h2 className="text-slate-700 font-semibold">{siswaId ? 'Formulir Ubah Data' : 'Formulir Isi Identitas'}</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nama Lengkap"  name="nama_lengkap"  value={form.nama_lengkap}  onChange={handle}/>
            <Field label="NISN"          name="nisn"           value={form.nisn}          onChange={handle}/>
            <Field label="Tempat Lahir"  name="tempat_lahir"  value={form.tempat_lahir}  onChange={handle}/>
            <Field label="Tanggal Lahir" name="tanggal_lahir" value={form.tanggal_lahir} onChange={handle} type="date"/>
            <Select label="Jenis Kelamin" name="jenis_kelamin" value={form.jenis_kelamin} onChange={handle} opts={jkOpts}/>
            <Select label="Agama"         name="agama"         value={form.agama}         onChange={handle} opts={agamaOpts}/>
            <Field label="No. Telepon"   name="no_telp"        value={form.no_telp}       onChange={handle}/>
            
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-500 font-medium mb-1">Alamat</label>
              <textarea name="alamat" value={form.alamat} onChange={handle} rows={3}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"/>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-slate-700 font-semibold mb-4">Data Akademik</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="Jurusan" name="jurusan_id" value={form.jurusan_id} onChange={handle} opts={jurusanList} valName="nama_jurusan"/>
            <Select label="Rayon"   name="rayon_id"   value={form.rayon_id}   onChange={handle} opts={rayonList}   valName="nama_rayon"/>
            <Select label="Romble"  name="romble_id"  value={form.romble_id}  onChange={handle} opts={rombleList}  valName="kode_romble"/>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50">
            {loading ? 'Menyimpan...' : siswaId ? 'Perbarui Data' : 'Simpan Data'}
          </button>
        </div>
      </form>
    </PageWrapper>
  );
}