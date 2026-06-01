import { useEffect, useState } from 'react';
import PageWrapper from '../../components/PageWrapper';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Users, CheckCircle, Clock, XCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#f59e0b','#10b981','#ef4444'];

export default function DashboardAdmin() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data?.data || r.data)).catch(console.error);
  }, []);

  const cards = [
    { label: 'Total Siswa',     value: stats?.totalSiswa    ?? '-', icon: <Users size={20}/>,       color: 'bg-blue-500'    },
    { label: 'Menunggu Verif',  value: stats?.pendingCount  ?? '-', icon: <Clock size={20}/>,       color: 'bg-yellow-500'  },
    { label: 'Sudah Disetujui', value: stats?.approvedCount ?? '-', icon: <CheckCircle size={20}/>, color: 'bg-emerald-500' },
    { label: 'Ditolak',         value: stats?.rejectedCount ?? '-', icon: <XCircle size={20}/>,     color: 'bg-red-500'     },
  ];

  const barData = stats?.siswaPerJurusan || [];
  const pieData = stats?.siswaPerStatus  || [];

  return (
    <PageWrapper>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-0.5">
          Selamat datang, <span className="font-medium text-slate-600">{user?.name}</span>
          {user?.rayon && <span className="ml-1 text-blue-600 font-medium">· Rayon {user.rayon.nama_rayon}</span>}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`${c.color} p-3 rounded-xl text-white shrink-0`}>{c.icon}</div>
            <div>
              <p className="text-slate-400 text-xs">{c.label}</p>
              <p className="text-slate-800 text-2xl font-bold">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-slate-700 font-semibold mb-4">Siswa per Jurusan</h2>
          {barData.length === 0
            ? <p className="text-slate-400 text-sm text-center py-16">Belum ada data</p>
            : <ResponsiveContainer width="100%" height={240}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
                  <XAxis dataKey="kode_jurusan" tick={{ fontSize:11 }}/>
                  <YAxis tick={{ fontSize:11 }} allowDecimals={false}/>
                  <Tooltip/>
                  <Bar dataKey="total" fill="#3b82f6" radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
          }
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-slate-700 font-semibold mb-4">Status Persetujuan</h2>
          {!pieData.some(d => d.total > 0)
            ? <p className="text-slate-400 text-sm text-center py-16">Belum ada data</p>
            : <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={pieData} dataKey="total" nameKey="status" cx="50%" cy="50%" outerRadius={80} label>
                    {pieData.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                  </Pie>
                  <Legend/><Tooltip/>
                </PieChart>
              </ResponsiveContainer>
          }
        </div>
      </div>
    </PageWrapper>
  );
}
