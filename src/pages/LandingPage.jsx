import { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import heroBg from '../assets/hero.png';
import about from '../assets/about.png';

export default function LandingPage() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', onScroll);
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }} className="bg-white">
            {/* navbar */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                scrolled ? 'bg-white/95 backdrop-blur shadow-sm border-b border-slate-100' : 'bg-transparent'
            }`}>
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-primary-600/30">
                            <span className="text-white font-black text-lg">S</span>
                        </div>
                        <span className={`font-black text-lg tracking-tight transition-colors ${scrolled ? 'text-slate-800' : 'text-white'}`}>
                            SIDATA
                        </span>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link to="/login"
                             className="text-sm font-semibold px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/30">
                            Masuk
                        </Link>
                    </div>
                </div>
            </nav>

            {/* hero section */}
            <section className="relative min-h-screen flex items-center overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url(${heroBg})` }}>
                    <div className="absolute inset-0 bg-slate-900/70" />
                    <div className="relative max-w-6xl mx-auto px-6 pt-40 pb-20 gap-5">
                        <div className="max-w-3xl">
                            <h1 className="text-5xl md:text-7xl font-black text-white leading-none tracking-tight mb-6">
                                SIDATA
                                <span className="block text-3xl md:text-4xl font-bold text-blue-300 mt-2">
                                    Sistem Informasi Data Siswa
                                </span>
                            </h1>
                            <p className="text-white/60 text-lg leading-relaxed mb-10 max-w-xl">
                                Platform digital terintegrasi untuk pendataan siswa secara lengkap - dari identitas diri,
                                data Keluarga, hingga berkas dokumen, cepat, aman dan terorganisir.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <Link to="/login"
                                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-2xl shadow-blue-600/40 hover:shadow-blue-500/50 hover:-translate-y-0.5">
                                    Mulai Sekarang
                                    <span className="text-xl">→</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* about section*/}
            <section className="py-24 bg-slate-50">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <span className="text-blue-600 text-sm font-bold uppercase tracking-widest">Tentang Aplikasi</span>
                            <h2 className="text-4xl font-black text-slate-800 mt-3 mb-6 leading-tight">
                                Kenapa menggunakan <span className="text-blue-600">SIDATA?</span>
                            </h2>
                            <p className="text-slate-500 leading-relaxed mb-6">
                                SIDATA Hadir sebagai solusi modern untuk menggantikan pendataan siswa yang masih manual.
                                Dengan antarmuka yang intuitif dan sistem penyimpanan data yang kuat, proses pendataan menjadi
                                lebih efisien, akurat dan mudah dikelola.
                            </p>
                            <div className="flex flex-col gap-3">
                                {['Pendataan siswa digital & terpusat', 'Verifikasi Dokumen oleh admin', 'Akses role-based (admin & siswa)', 'Export data ke Excel dan PDF'].map(item => (
                                    <div key={item} className="flex items-center gap-3">
                                        <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                                            <span className="text-blue-600 text-sm">✓</span>
                                        </div>
                                        <span className="text-slate-600 text-sm">{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="mb-6 rounded-xl overflow-hidden border border-slate-100">
                            <img
                                src={about}
                                alt="About Preview"
                                className="w-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* fitur section */}
            <section className="py-24 bg-white">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <span className="text-blue-600 text-xs font-medium uppercase tracking-widest">
                            Fitur Lengkap
                        </span>
                        <h2 className="text-4xl font-black text-slate-800 mt-3 mb-4">
                            Semua yang Kamu Butuhkan
                        </h2>
                        <p className="text-slate-500 max-w-xl mx-auto text-sm leading-relaxed">
                            SIDATA dilengkapi fitur lengkap yang memenuhi seluruh kebutuhan pendataan siswa di sekolah.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* card 1 */}
                        <div className="group bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 rounded-2xl p-6 transition-all duration-200 cursor-default shadow-sm">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 group-hover:bg-blue-600 flex items-center justify-center mb-4 transition-colors duration-200">
                                <svg className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors duration-200" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <rect x="5" y="2" width="14" height="20" rx="2" />
                                    <line x1="9" y1="7" x2="15" y2="7" />
                                    <line x1="9" y1="11" x2="15" y2="11" />
                                    <line x1="9" y1="15" x2="12" y2="15" />
                                </svg>
                            </div>
                            <h3 className="font-semibold text-slate-800 group-hover:text-blue-700 text-base mb-2 transition-colors duration-200">
                                Manajemen Data Siswa
                            </h3>
                            <p className="text-slate-500 text-sm leading-relaxed">
                                Input dan kelola data diri siswa secara lengkap — identitas, akademik, foto, hingga status pendaftaran.
                            </p>
                        </div>

                        {/* card 2 */}
                        <div className="group bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 rounded-2xl p-6 transition-all duration-200 cursor-default shadow-sm">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 group-hover:bg-blue-600 flex items-center justify-center mb-4 transition-colors duration-200">
                                <svg className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors duration-200" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <circle cx="9" cy="7" r="3" />
                                    <circle cx="17" cy="9" r="2.5" />
                                    <path d="M2 21v-1a6 6 0 0 1 6-6h2" />
                                    <path d="M22 21v-1a4 4 0 0 0-4-4h-1" />
                                </svg>
                            </div>
                            <h3 className="font-semibold text-slate-800 group-hover:text-blue-700 text-base mb-2 transition-colors duration-200">
                                Data Keluarga
                            </h3>
                            <p className="text-slate-500 text-sm leading-relaxed">
                                Simpan data ayah, ibu, dan wali dalam satu transaksi database yang aman dan terintegrasi.
                            </p>
                        </div>

                        {/* card 3 */}
                        <div className="group bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 rounded-2xl p-6 transition-all duration-200 cursor-default shadow-sm">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 group-hover:bg-blue-600 flex items-center justify-center mb-4 transition-colors duration-200">
                                <svg className="w-5 h-5 text-blue-600 group-hover:text-white transition-colors duration-200" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="12" y1="13" x2="12" y2="17" />
                                    <line x1="10" y1="15" x2="14" y2="15" />
                                </svg>
                            </div>
                            <h3 className="font-semibold text-slate-800 group-hover:text-blue-700 text-base mb-2 transition-colors duration-200">
                                Upload Dokumen
                            </h3>
                            <p className="text-slate-500 text-sm leading-relaxed">
                                Upload berkas seperti Akte Kelahiran, KK, KTP Ayah, dan KTP Ibu secara digital dengan mudah.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

          
            {/* footer */}
            <footer className="bg-slate-900 text-slate-400 py-10">
                <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
                            <span className="text-white font-black text-sm">S</span>
                        </div>
                        <span className="text-white font-bold">SIDATA</span>
                    </div>
                    <p className="text-sm">© 2026 SIDATA — Sistem Informasi Data Siswa. All rights reserved.</p>
                    <div className="flex gap-4 text-sm">
                        <Link to="/login" className="hover:text-white transition-colors">Masuk</Link>
                        <Link to="/register" className="hover:text-white transition-colors">Daftar</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}