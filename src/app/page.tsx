"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  FileText, Save, RefreshCw, Layers, Calendar, 
  User, PenTool, Hash, ChevronRight, Mail, LayoutGrid,
  CheckCircle2, XCircle, Database, ArrowRight, Loader2, Sparkles
} from "lucide-react";

// === KONSTANTA ===
const KODE_SV = "UNS27.21";
const KODE_EM = "V21";
const ROMAN_MONTHS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
// GANTI DENGAN URL APPS SCRIPT KAMU
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycby389jOT6RI4YwZogbYuRvhbPH4HBb9ficGx5V8MKaxOdKgzMAAa9VLostE7NXfsia5/exec";

const BIDANG_OPTIONS = [
  { value: "SB", label: "Sekretaris Bendahara (SB)" },
  { value: "K", label: "Ketua Umum (K)" },
  { value: "WK", label: "Wakil Ketua Umum (WK)" },
  { value: "PO", label: "Pengembangan Organisasi (POK)" },
  { value: "JN", label: "Jaringan (JN)" },
  { value: "LB", label: "Litbang (LB)" },
  { value: "MW", label: "Kemahasiswaan (MW)" },
];

export default function UltimateGenerator() {
  const [riwayatSurat, setRiwayatSurat] = useState<any[]>([]);
  const [isLoadingFetch, setIsLoadingFetch] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // UI States
  const [activeTab, setActiveTab] = useState<"preview" | "database">("preview");
  const [toast, setToast] = useState<{show: boolean, msg: string, type: 'success'|'error'}>({show: false, msg: "", type: "success"});

  // Form States (Diatur untuk administrasi)
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().split('T')[0]);
  const [perihal, setPerihal] = useState("");
  const [pj, setPj] = useState("Sekretaris Bendahara"); 
  const [bidang, setBidang] = useState("SB");
  const [sifat, setSifat] = useState("01");
  const [tujuanBulk, setTujuanBulk] = useState("");

  const showToast = (msg: string, type: 'success' | 'error') => {
    setToast({ show: true, msg, type });
    setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3500);
  };

  const fetchRiwayat = async (silent = false) => {
    if (!silent) setIsLoadingFetch(true);
    try {
      const response = await fetch(SCRIPT_URL);
      const data = await response.json();
      if (Array.isArray(data)) setRiwayatSurat(data);
    } catch (e) { 
      showToast("Yah, gagal mengambil data dari server.", "error"); 
    }
    finally { setIsLoadingFetch(false); }
  };

  useEffect(() => { fetchRiwayat(); }, []);

  const startNoUrut = useMemo(() => {
    if (riwayatSurat.length === 0) return 1;
    return Math.max(...riwayatSurat.map(s => parseInt(s.no) || 0)) + 1;
  }, [riwayatSurat]);

  const generatedLetters = useMemo(() => {
    if (!tanggal) return [];
    const dateObj = new Date(tanggal);
    const monthRoman = ROMAN_MONTHS[dateObj.getMonth()];
    const year = dateObj.getFullYear();
    const formattedTanggal = `${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}/${year}`;

    return tujuanBulk.split('\n')
      .filter(line => line.trim() !== '')
      .map((tujuan, index) => {
        const currentUrut = startNoUrut + index;
        const paddedUrut = String(currentUrut).padStart(3, '0');
        return {
          no: currentUrut,
          noSurat: `${paddedUrut}/${KODE_SV}/${KODE_EM}.${bidang}${sifat}.${monthRoman}/${year}`,
          tanggal: formattedTanggal,
          tujuan: tujuan.trim(),
          perihal: perihal.trim(),
          pj: pj.trim()
        };
      });
  }, [tujuanBulk, perihal, bidang, sifat, tanggal, startNoUrut, pj]);

  const handleSimpan = async () => {
    if (!perihal || generatedLetters.length === 0) {
      return showToast("Lengkapi Perihal dan Tujuan surat dulu ya!", "error");
    }
    setIsSaving(true);
    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(generatedLetters),
      });
      showToast(`Yeay! ${generatedLetters.length} nomor surat berhasil dibuat!`, "success");
      setTujuanBulk(""); 
      setPerihal("");
      
      // Beri efek loading di tab database
      setActiveTab("database");
      setIsLoadingFetch(true); 
      
      // Ambil data terbaru setelah jeda singkat
      setTimeout(() => fetchRiwayat(false), 1500);
    } catch (e) { 
      showToast("Oops, terjadi kesalahan jaringan.", "error"); 
    }
    finally { setIsSaving(false); }
  };

  return (
    <main className="min-h-screen bg-[#F4F4F5] text-zinc-900 font-sans selection:bg-blue-200 selection:text-blue-900 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      
      {/* CUSTOM TOAST NOTIFICATION */}
      <div className={`fixed top-8 left-1/2 -translate-x-1/2 z-50 transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${toast.show ? 'translate-y-0 opacity-100 scale-100' : '-translate-y-12 opacity-0 scale-90 pointer-events-none'}`}>
        <div className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-[0_12px_40px_rgb(0,0,0,0.12)] border backdrop-blur-2xl ${toast.type === 'success' ? 'bg-white/95 border-emerald-100/50 text-emerald-700' : 'bg-white/95 border-red-100/50 text-red-600'}`}>
          {toast.type === 'success' ? (
            <div className="bg-emerald-100 p-1 rounded-full"><CheckCircle2 size={18} className="text-emerald-600" /></div>
          ) : (
            <div className="bg-red-100 p-1 rounded-full"><XCircle size={18} className="text-red-600" /></div>
          )}
          <span className="text-sm font-bold tracking-tight pr-2">{toast.msg}</span>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="w-full max-w-[1300px] h-[85vh] min-h-[700px] bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgb(0,0,0,0.05)] border border-zinc-200/60 overflow-hidden flex flex-col lg:flex-row relative">
        
        {/* === LEFT SIDEBAR: FORM INPUT === */}
        <div className="w-full lg:w-[400px] xl:w-[440px] bg-[#FAFAFA] border-r border-zinc-200/80 flex flex-col h-full flex-shrink-0 relative z-10">
          
          <div className="px-8 pt-8 pb-6 border-b border-zinc-200/60 bg-white/40 backdrop-blur-xl sticky top-0 z-20">
            <div className="flex items-center gap-3 mb-1.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <LayoutGrid size={18} className="text-white" />
              </div>
              <h1 className="text-xl font-extrabold tracking-tight text-zinc-900">GenerateNomorSuratEM26</h1>
            </div>
            <p className="text-[13px] text-zinc-500 font-medium tracking-tight">Sistem Penomoran Surat Otomatis Emailkomp (BETA TEST)</p>
          </div>

          <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar">
            
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[12px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5"><PenTool size={14}/> Perihal Surat</label>
                <input value={perihal} onChange={e => setPerihal(e.target.value)} placeholder="Cth: Undangan Sidang Raker" className="w-full bg-white border border-zinc-200/80 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:ring-4 ring-blue-500/10 focus:border-blue-500 transition-all placeholder:text-zinc-300 shadow-sm" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5"><Calendar size={14}/> Tanggal</label>
                  <input type="date" value={tanggal} onChange={e => setTanggal(e.target.value)} className="w-full bg-white border border-zinc-200/80 rounded-xl px-3 py-3 text-sm font-medium outline-none focus:ring-4 ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5"><User size={14}/> PJ</label>
                  <input value={pj} onChange={e => setPj(e.target.value)} className="w-full bg-white border border-zinc-200/80 rounded-xl px-3 py-3 text-sm font-medium outline-none focus:ring-4 ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold uppercase tracking-wider text-zinc-500">Bidang</label>
                  <select value={bidang} onChange={e => setBidang(e.target.value)} className="w-full bg-white border border-zinc-200/80 rounded-xl px-3 py-3 text-sm font-medium outline-none focus:ring-4 ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm cursor-pointer truncate">
                    {BIDANG_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-bold uppercase tracking-wider text-zinc-500">Sifat</label>
                  <select value={sifat} onChange={e => setSifat(e.target.value)} className="w-full bg-white border border-zinc-200/80 rounded-xl px-3 py-3 text-sm font-medium outline-none focus:ring-4 ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm cursor-pointer">
                    <option value="01">Internal (01)</option>
                    <option value="02">Eksternal (02)</option>
                  </select>
                </div>
              </div>
            </div>

            <hr className="border-zinc-200/60" />

            <div className="space-y-2 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-1">
                <label className="text-[12px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5"><Mail size={14}/> Tujuan Surat</label>
                <span className="text-[9px] uppercase tracking-widest font-extrabold text-blue-600 bg-blue-100/50 px-2 py-1 rounded">Bulk Input</span>
              </div>
              <textarea 
                rows={5}
                value={tujuanBulk}
                onChange={e => setTujuanBulk(e.target.value)}
                placeholder="Paste daftar tujuan di sini...&#10;Tekan Enter untuk baris baru.&#10;&#10;Cth:&#10;Rektor UNS&#10;Dekan SV"
                className="w-full flex-1 min-h-[120px] bg-white border border-zinc-200/80 rounded-xl p-4 text-sm font-medium outline-none focus:ring-4 ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm resize-none leading-relaxed placeholder:text-zinc-300"
              />
            </div>
          </div>

          <div className="p-6 bg-white border-t border-zinc-200/60 sticky bottom-0 z-20">
             <button 
                disabled={isSaving || generatedLetters.length === 0}
                onClick={handleSimpan}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-zinc-200 disabled:to-zinc-200 disabled:text-zinc-400 disabled:shadow-none text-white text-[15px] font-bold py-3.5 px-4 rounded-xl shadow-[0_8px_20px_rgb(59,130,246,0.25)] transition-all active:scale-[0.98] flex items-center justify-center gap-2.5 group overflow-hidden relative"
              >
                {/* Efek kilap saat hover */}
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shimmer_1.5s_infinite]" />
                
                {isSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Sedang meracik nomor surat...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={18} className="group-disabled:opacity-50" />
                    <span>Generate & Simpan Data</span>
                  </>
                )}
              </button>
          </div>
        </div>

        {/* === RIGHT MAIN CONTENT === */}
        <div className="flex-1 flex flex-col h-full bg-white overflow-hidden relative">
          
          <div className="h-[80px] px-8 border-b border-zinc-200/60 flex items-center justify-between bg-white sticky top-0 z-20">
            <div className="flex bg-zinc-100/80 p-1 rounded-xl">
              <button 
                onClick={() => setActiveTab("preview")}
                className={`flex items-center gap-2.5 px-6 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${activeTab === 'preview' ? 'bg-white text-zinc-900 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-zinc-200/50' : 'text-zinc-500 hover:text-zinc-700'}`}
              >
                <Layers size={16} className={activeTab === 'preview' ? 'text-blue-600' : ''} /> Live Preview
                {generatedLetters.length > 0 && <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full ml-1">{generatedLetters.length}</span>}
              </button>
              <button 
                onClick={() => setActiveTab("database")}
                className={`flex items-center gap-2.5 px-6 py-2.5 rounded-lg text-sm font-bold transition-all duration-300 ${activeTab === 'database' ? 'bg-white text-zinc-900 shadow-[0_2px_10px_rgb(0,0,0,0.04)] border border-zinc-200/50' : 'text-zinc-500 hover:text-zinc-700'}`}
              >
                <Database size={16} className={activeTab === 'database' ? 'text-blue-600' : ''} /> Riwayat Database
              </button>
            </div>

            <button 
              onClick={() => fetchRiwayat(false)}
              disabled={isLoadingFetch}
              className="group flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200/80 text-zinc-600 text-sm font-bold hover:bg-zinc-50 transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={16} className={`${isLoadingFetch ? "animate-spin text-blue-600" : "group-hover:text-blue-600 transition-colors"}`} />
              <span className="hidden sm:inline">{isLoadingFetch ? "Menyinkronkan..." : "Refresh"}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar bg-zinc-50/30 p-6 md:p-8">
            
            {/* TAB 1: PREVIEW */}
            {activeTab === "preview" && (
              <div className="h-full flex flex-col max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                {generatedLetters.length === 0 ? (
                  <div className="m-auto flex flex-col items-center justify-center text-zinc-400 space-y-5 py-20">
                    <div className="w-20 h-20 rounded-[2rem] border-2 border-dashed border-zinc-200 flex items-center justify-center bg-white shadow-sm">
                      <Hash size={32} className="text-zinc-300" strokeWidth={1.5} />
                    </div>
                    <div className="text-center space-y-1.5">
                      <h3 className="text-base font-bold text-zinc-700">Area Preview Kosong</h3>
                      <p className="text-sm font-medium text-zinc-500 max-w-[250px]">Ketik tujuan surat di kolom samping kiri untuk melihat simulasi nomor otomatis.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 pb-10">
                    {generatedLetters.map((s, i) => (
                      <div key={i} className="bg-white border border-zinc-200/80 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_2px_10px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(59,130,246,0.08)] hover:border-blue-200 transition-all duration-300 group">
                        <div className="flex gap-4 items-start">
                          <div className="mt-0.5 w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-[13px] font-black shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            {s.no}
                          </div>
                          <div className="space-y-1.5">
                            <div className="font-mono text-sm font-bold tracking-tight text-zinc-800 bg-zinc-100/80 px-2.5 py-1 rounded-md inline-block border border-zinc-200/50">
                              {s.noSurat}
                            </div>
                            <p className="text-[14px] font-semibold text-zinc-600 flex items-center gap-2">
                              <ArrowRight size={14} className="text-zinc-400" /> {s.tujuan}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: DATABASE */}
            {activeTab === "database" && (
              <div className="h-full bg-white border border-zinc-200/80 rounded-[2rem] shadow-[0_4px_20px_rgb(0,0,0,0.03)] overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
                
                {/* OVERLAY LOADING CANTIK */}
                {isLoadingFetch && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center animate-in fade-in duration-300">
                    <div className="bg-white p-6 rounded-3xl shadow-[0_20px_60px_-15px_rgb(0,0,0,0.1)] border border-zinc-100 flex flex-col items-center gap-4">
                      <div className="relative flex items-center justify-center w-14 h-14 bg-blue-50 rounded-2xl">
                        <Loader2 size={28} className="text-blue-600 animate-spin absolute" />
                        <Database size={14} className="text-blue-600/50" />
                      </div>
                      <div className="text-center">
                        <h3 className="text-sm font-extrabold text-zinc-800">Mengambil Data</h3>
                        <p className="text-[12px] font-medium text-zinc-500">Membaca riwayat dari Spreadsheet...</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar-table">
                  <table className="w-full text-left whitespace-nowrap">
                    <thead className="bg-zinc-50/80 backdrop-blur-md sticky top-0 z-10 border-b border-zinc-200">
                      <tr>
                        <th className="px-6 py-5 text-[11px] font-extrabold text-zinc-500 uppercase tracking-widest w-16 text-center">No</th>
                        <th className="px-6 py-5 text-[11px] font-extrabold text-zinc-500 uppercase tracking-widest">Nomor Surat Auto</th>
                        <th className="px-6 py-5 text-[11px] font-extrabold text-zinc-500 uppercase tracking-widest">Tgl Terbit</th>
                        <th className="px-6 py-5 text-[11px] font-extrabold text-zinc-500 uppercase tracking-widest">Tujuan Surat</th>
                        <th className="px-6 py-5 text-[11px] font-extrabold text-zinc-500 uppercase tracking-widest">Perihal</th>
                        <th className="px-6 py-5 text-[11px] font-extrabold text-zinc-500 uppercase tracking-widest">Pembuat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {!isLoadingFetch && riwayatSurat.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-20 text-center">
                            <Database size={32} className="mx-auto text-zinc-200 mb-3" />
                            <p className="text-zinc-400 text-sm font-bold">Belum ada riwayat surat yang dicetak.</p>
                          </td>
                        </tr>
                      ) : (
                        [...riwayatSurat].reverse().map((s, i) => (
                          <tr key={i} className="hover:bg-blue-50/30 transition-colors group">
                            <td className="px-6 py-4 text-zinc-400 font-bold text-center text-sm">{s.no}</td>
                            <td className="px-6 py-4">
                              <span className="font-mono text-[13px] font-bold text-zinc-700 bg-white border border-zinc-200 px-2 py-1 rounded shadow-sm group-hover:border-blue-300 group-hover:text-blue-700 transition-colors">{s.noSurat}</span>
                            </td>
                            <td className="px-6 py-4 text-[13px] font-semibold text-zinc-500">{s.tanggal}</td>
                            <td className="px-6 py-4 text-[14px] font-bold text-zinc-800 max-w-[200px] truncate" title={s.tujuan}>{s.tujuan}</td>
                            <td className="px-6 py-4 text-[13px] font-medium text-zinc-600 max-w-[200px] truncate" title={s.perihal}>{s.perihal}</td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2.5 py-1 rounded bg-zinc-100 text-zinc-600 text-[10px] font-extrabold tracking-wider uppercase">
                                {s.pj}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="bg-zinc-50/80 backdrop-blur-md border-t border-zinc-200 px-6 py-4 text-[12px] font-bold text-zinc-500 flex justify-between items-center z-10">
                  <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Terhubung ke Server</span>
                  <span>Total {riwayatSurat.length} Dokumen Tersimpan</span>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Global CSS for Custom Scrollbar & Animations */}
      <style jsx global>{`
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e4e4e7; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #d4d4d8; }

        .custom-scrollbar-table::-webkit-scrollbar { width: 8px; height: 8px; }
        .custom-scrollbar-table::-webkit-scrollbar-track { background: #fafafa; }
        .custom-scrollbar-table::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; border: 2px solid #fafafa; }
        .custom-scrollbar-table::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </main>
  );
}
