import { Calendar, Printer, Syringe } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  DAFTAR_BULAN,
  DAFTAR_RT,
  DAFTAR_TAHUN,
  DOSIS_OPTIONS,
  KATEGORI_JADWAL_OPTIONS,
  RT_LABELS,
  STATUS_JADWAL_OPTIONS,
  VAKSIN_OPTIONS,
  type Imunisasi,
  type Jadwal,
  type Kader,
  type KategoriJadwal,
  type RTCode,
  type Sasaran,
  type StatusImunisasi,
  type StatusJadwal,
} from '../types';
import { getTodayISO } from '../utils/storage';

interface KaderDashboardViewProps {
  sasaranList: Sasaran[];
  jadwalList: Jadwal[];
  imunisasiList: Imunisasi[];
  activeKader: Kader | null;
  isAdminUser: boolean;
  filterBulan: string;
  filterTahun: string;
  onChangeFilterBulan: (bulan: string) => void;
  onChangeFilterTahun: (tahun: string) => void;
  onSaveJadwal: (record: Jadwal, isEdit: boolean) => Promise<void>;
  onUpdateJadwalStatus: (id: string, status: StatusJadwal) => Promise<void>;
  onDeleteJadwal: (id: string) => Promise<void>;
  onSaveImunisasi: (record: Imunisasi, isEdit: boolean) => Promise<void>;
  onDeleteImunisasi: (id: string) => Promise<void>;
  onOpenPrintReport: () => void;
  onOpenAddSasaran: () => void;
  onNotify: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const STATUS_JADWAL_STYLE: Record<StatusJadwal, string> = {
  Terjadwal: 'text-sky-800 bg-sky-50',
  Berlangsung: 'text-amber-800 bg-amber-50',
  Selesai: 'text-emerald-800 bg-emerald-50',
  Dibatalkan: 'text-rose-800 bg-rose-50',
};

export function KaderDashboardView({
  sasaranList,
  jadwalList,
  imunisasiList,
  activeKader,
  isAdminUser,
  filterBulan,
  filterTahun,
  onChangeFilterBulan,
  onChangeFilterTahun,
  onSaveJadwal,
  onUpdateJadwalStatus,
  onDeleteJadwal,
  onSaveImunisasi,
  onDeleteImunisasi,
  onOpenPrintReport,
  onOpenAddSasaran,
  onNotify,
}: KaderDashboardViewProps) {
  const [subTab, setSubTab] = useState<'jadwal' | 'imunisasi'>('jadwal');
  const [busy, setBusy] = useState(false);

  // Jadwal Form State
  const [editingJadwalId, setEditingJadwalId] = useState<string | null>(null);
  const [jJudul, setJJudul] = useState('');
  const [jKategori, setJKategori] = useState<KategoriJadwal>('Penimbangan Balita');
  const [jTanggal, setJTanggal] = useState(getTodayISO());
  const [jMulai, setJMulai] = useState('08:00');
  const [jSelesai, setJSelesai] = useState('11:00');
  const [jLokasi, setJLokasi] = useState('Balai RW 022 Bumi Pesona Asri');
  const [jRT, setJRT] = useState<RTCode | 'Semua RT'>('Semua RT');
  const [jPJ, setJPJ] = useState('');
  const [jCatatan, setJCatatan] = useState('');
  const [jStatus, setJStatus] = useState<StatusJadwal>('Terjadwal');
  const [filterStatusJadwal, setFilterStatusJadwal] = useState<StatusJadwal | 'Semua'>('Semua');

  // Imunisasi Form State
  const [editingImunId, setEditingImunId] = useState<string | null>(null);
  const [iSasaranId, setISasaranId] = useState('');
  const [iVaksin, setIVaksin] = useState(VAKSIN_OPTIONS[0]);
  const [iCustomVaksin, setICustomVaksin] = useState('');
  const [iDosis, setIDosis] = useState(DOSIS_OPTIONS[0]);
  const [iTanggal, setITanggal] = useState(getTodayISO());
  const [iPetugas, setIPetugas] = useState('');
  const [iBatch, setIBatch] = useState('');
  const [iTglBerikutnya, setITglBerikutnya] = useState('');
  const [iKipi, setIKipi] = useState('');
  const [iStatus, setIStatus] = useState<StatusImunisasi>('Sudah Diberikan');
  const [filterVaksin, setFilterVaksin] = useState('Semua');

  const eligibleSasaran = useMemo(() => {
    const base = activeKader ? sasaranList.filter((s) => s.rt === activeKader.rt) : sasaranList;
    // Prioritaskan Bayi & Balita dan Ibu Hamil, tapi tetap izinkan semua jika dibutuhkan
    return [...base].sort((a, b) => {
      const rank = (k: Sasaran['kategori']) =>
        k === 'Bayi & Balita' ? 0 : k === 'Ibu Hamil' ? 1 : 2;
      return rank(a.kategori) - rank(b.kategori) || a.nama.localeCompare(b.nama, 'id');
    });
  }, [sasaranList, activeKader]);

  useEffect(() => {
    if (activeKader && !editingJadwalId) {
      setJPJ((prev) => prev || activeKader.nama);
      setJRT(activeKader.rt);
    }
    if (activeKader && !editingImunId) {
      setIPetugas((prev) => prev || activeKader.nama);
    }
  }, [activeKader, editingJadwalId, editingImunId]);

  useEffect(() => {
    if (!iSasaranId || !eligibleSasaran.some((s) => s.id === iSasaranId)) {
      setISasaranId(eligibleSasaran[0]?.id || '');
    }
  }, [eligibleSasaran, iSasaranId]);

  const periode = `${filterTahun}-${filterBulan}`;
  const namaBulan = DAFTAR_BULAN.find((b) => b.value === filterBulan)?.label || filterBulan;

  const balitaCount = useMemo(
    () =>
      sasaranList.filter(
        (s) => s.kategori === 'Bayi & Balita' && (!activeKader || s.rt === activeKader.rt),
      ).length,
    [sasaranList, activeKader],
  );
  const bumilCount = useMemo(
    () =>
      sasaranList.filter(
        (s) => s.kategori === 'Ibu Hamil' && (!activeKader || s.rt === activeKader.rt),
      ).length,
    [sasaranList, activeKader],
  );

  const jadwalBulanIni = useMemo(
    () =>
      jadwalList.filter((j) => {
        const matchPeriod = j.tanggal.startsWith(periode);
        const matchStatus = filterStatusJadwal === 'Semua' || j.status === filterStatusJadwal;
        return matchPeriod && matchStatus;
      }),
    [jadwalList, periode, filterStatusJadwal],
  );

  const imunisasiBulanIni = useMemo(
    () =>
      imunisasiList.filter((im) => {
        const matchPeriod = im.tanggal.startsWith(periode);
        const matchRT = !activeKader || im.rt === activeKader.rt;
        const matchVaksin = filterVaksin === 'Semua' || im.jenisVaksin === filterVaksin;
        return matchPeriod && matchRT && matchVaksin;
      }),
    [imunisasiList, periode, activeKader, filterVaksin],
  );

  const resetJadwalForm = () => {
    setEditingJadwalId(null);
    setJJudul('');
    setJKategori('Penimbangan Balita');
    setJTanggal(getTodayISO());
    setJMulai('08:00');
    setJSelesai('11:00');
    setJLokasi('Balai RW 022 Bumi Pesona Asri');
    setJRT(activeKader ? activeKader.rt : 'Semua RT');
    setJPJ(activeKader ? activeKader.nama : '');
    setJCatatan('');
    setJStatus('Terjadwal');
  };

  const resetImunForm = () => {
    setEditingImunId(null);
    setIVaksin(VAKSIN_OPTIONS[0]);
    setICustomVaksin('');
    setIDosis(DOSIS_OPTIONS[0]);
    setITanggal(getTodayISO());
    setIPetugas(activeKader ? activeKader.nama : '');
    setIBatch('');
    setITglBerikutnya('');
    setIKipi('');
    setIStatus('Sudah Diberikan');
  };

  const handleSubmitJadwal = async (e: FormEvent) => {
    e.preventDefault();
    if (!jJudul.trim() || !jLokasi.trim() || !jPJ.trim()) {
      onNotify('Lengkapi judul, lokasi, dan penanggung jawab kegiatan.', 'error');
      return;
    }
    setBusy(true);
    try {
      const record: Jadwal = {
        id: editingJadwalId || `jdw_${Date.now()}`,
        judul: jJudul.trim(),
        kategori: jKategori,
        tanggal: jTanggal,
        waktuMulai: jMulai,
        waktuSelesai: jSelesai,
        lokasi: jLokasi.trim(),
        rt: jRT,
        penanggungJawab: jPJ.trim(),
        catatan: jCatatan.trim(),
        status: jStatus,
      };
      await onSaveJadwal(record, Boolean(editingJadwalId));
      resetJadwalForm();
    } finally {
      setBusy(false);
    }
  };

  const handleEditJadwal = (item: Jadwal) => {
    setEditingJadwalId(item.id);
    setJJudul(item.judul);
    setJKategori(item.kategori);
    setJTanggal(item.tanggal);
    setJMulai(item.waktuMulai);
    setJSelesai(item.waktuSelesai);
    setJLokasi(item.lokasi);
    setJRT(item.rt);
    setJPJ(item.penanggungJawab);
    setJCatatan(item.catatan);
    setJStatus(item.status);
  };

  const handleSubmitImunisasi = async (e: FormEvent) => {
    e.preventDefault();
    const target = sasaranList.find((s) => s.id === iSasaranId);
    if (!target) {
      onNotify('Pilih warga/sasaran terlebih dahulu sebelum menyimpan imunisasi.', 'error');
      return;
    }
    const finalVaksin = iVaksin === 'Lainnya' ? iCustomVaksin.trim() : iVaksin;
    if (!finalVaksin) {
      onNotify('Isi nama jenis vaksin.', 'error');
      return;
    }
    if (!iPetugas.trim()) {
      onNotify('Isi nama petugas atau bidan pemberi imunisasi.', 'error');
      return;
    }
    setBusy(true);
    try {
      const record: Imunisasi = {
        id: editingImunId || `imn_${Date.now()}`,
        sasaranId: target.id,
        sasaranNama: target.nama,
        rt: target.rt,
        jenisVaksin: finalVaksin,
        dosis: iDosis,
        tanggal: iTanggal,
        petugas: iPetugas.trim(),
        nomorBatch: iBatch.trim(),
        tglBerikutnya: iTglBerikutnya,
        reaksiKipi: iKipi.trim(),
        status: iStatus,
      };
      await onSaveImunisasi(record, Boolean(editingImunId));
      resetImunForm();
    } finally {
      setBusy(false);
    }
  };

  const handleEditImunisasi = (item: Imunisasi) => {
    setEditingImunId(item.id);
    setISasaranId(item.sasaranId);
    if (VAKSIN_OPTIONS.includes(item.jenisVaksin)) {
      setIVaksin(item.jenisVaksin);
      setICustomVaksin('');
    } else {
      setIVaksin('Lainnya');
      setICustomVaksin(item.jenisVaksin);
    }
    setIDosis(item.dosis);
    setITanggal(item.tanggal);
    setIPetugas(item.petugas);
    setIBatch(item.nomorBatch);
    setITglBerikutnya(item.tglBerikutnya);
    setIKipi(item.reaksiKipi);
    setIStatus(item.status);
  };

  return (
    <div className="space-y-6">
      {/* Header Operasional & Cetak Cepat */}
      <section className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            Dashboard Khusus Kader Posyandu
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola jadwal kegiatan bulanan, pencatatan imunisasi, dan cetak rekapitulasi Posyandu
            Anggrek Bulan RW 022.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter Bulan Dashboard Kader"
            value={filterBulan}
            onChange={(e) => onChangeFilterBulan(e.target.value)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {DAFTAR_BULAN.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter Tahun Dashboard Kader"
            value={filterTahun}
            onChange={(e) => onChangeFilterTahun(e.target.value)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {DAFTAR_TAHUN.map((th) => (
              <option key={th} value={th}>
                {th}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onOpenPrintReport}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Cetak Rekapitulasi
          </button>
        </div>
      </section>

      {/* Ringkasan Angka Operasional */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Balita Terdaftar</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums mt-1">
            {balitaCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {activeKader ? activeKader.rt : 'Semua RT 01 - 09'}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Ibu Hamil Terdaftar</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-pink-700 tabular-nums mt-1">
            {bumilCount}
          </div>
          <div className="text-xs text-slate-500 mt-1">Pemantauan KIA &amp; TTD</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Jadwal ({namaBulan})</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-700 tabular-nums mt-1">
            {jadwalList.filter((j) => j.tanggal.startsWith(periode)).length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Kegiatan bulanan</div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="text-xs font-semibold text-slate-500">Imunisasi ({namaBulan})</div>
          <div className="text-2xl sm:text-3xl font-extrabold text-teal-700 tabular-nums mt-1">
            {imunisasiList.filter((im) => im.tanggal.startsWith(periode)).length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Tercatat di database</div>
        </div>
      </section>

      {/* Segmented Sub-Tab Switcher */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setSubTab('jadwal')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors flex items-center gap-2 whitespace-nowrap ${
            subTab === 'jadwal'
              ? 'bg-white text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4" aria-hidden="true" />
          Jadwal Kegiatan Bulanan
        </button>
        <button
          type="button"
          onClick={() => setSubTab('imunisasi')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors flex items-center gap-2 whitespace-nowrap ${
            subTab === 'imunisasi'
              ? 'bg-white text-emerald-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Syringe className="w-4 h-4" aria-hidden="true" />
          Input Data Imunisasi
        </button>
      </div>

      {/* ==================== SUB-TAB: JADWAL KEGIATAN BULANAN ==================== */}
      {subTab === 'jadwal' && (
        <div className="space-y-5">
          <section className="bg-white rounded-xl p-5 border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h4 className="font-bold text-slate-900 text-sm">
                {editingJadwalId ? 'Edit Jadwal Kegiatan' : 'Tambah Jadwal Kegiatan Bulanan'}
              </h4>
              {editingJadwalId && (
                <button
                  type="button"
                  onClick={resetJadwalForm}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Batal Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitJadwal} className="space-y-3.5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label
                    htmlFor="jJudul"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Nama / Judul Kegiatan *
                  </label>
                  <input
                    id="jJudul"
                    type="text"
                    required
                    maxLength={120}
                    value={jJudul}
                    onChange={(e) => setJJudul(e.target.value)}
                    placeholder="Contoh: Posyandu Rutin Bulan Desember & Pemberian Vit. A"
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="jKategori"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Kategori Kegiatan *
                  </label>
                  <select
                    id="jKategori"
                    value={jKategori}
                    onChange={(e) => setJKategori(e.target.value as KategoriJadwal)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {KATEGORI_JADWAL_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label
                    htmlFor="jTanggal"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Tanggal *
                  </label>
                  <input
                    id="jTanggal"
                    type="date"
                    required
                    value={jTanggal}
                    onChange={(e) => setJTanggal(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="jMulai"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Jam Mulai *
                  </label>
                  <input
                    id="jMulai"
                    type="time"
                    required
                    value={jMulai}
                    onChange={(e) => setJMulai(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="jSelesai"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Jam Selesai *
                  </label>
                  <input
                    id="jSelesai"
                    type="time"
                    required
                    value={jSelesai}
                    onChange={(e) => setJSelesai(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label htmlFor="jRT" className="block text-xs font-semibold text-slate-600 mb-1">
                    Cakupan RT *
                  </label>
                  <select
                    id="jRT"
                    value={jRT}
                    onChange={(e) => setJRT(e.target.value as RTCode | 'Semua RT')}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="Semua RT">Semua RT (01 - 09)</option>
                    {DAFTAR_RT.map((item) => (
                      <option key={item} value={item}>
                        {RT_LABELS[item]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="jLokasi"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Lokasi Kegiatan *
                  </label>
                  <input
                    id="jLokasi"
                    type="text"
                    required
                    maxLength={150}
                    value={jLokasi}
                    onChange={(e) => setJLokasi(e.target.value)}
                    placeholder="Balai RW 022 / Rumah Kader"
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label htmlFor="jPJ" className="block text-xs font-semibold text-slate-600 mb-1">
                    Penanggung Jawab *
                  </label>
                  <input
                    id="jPJ"
                    type="text"
                    required
                    maxLength={100}
                    value={jPJ}
                    onChange={(e) => setJPJ(e.target.value)}
                    placeholder="Nama kader / Bidan desa"
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="jStatus"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="jStatus"
                    value={jStatus}
                    onChange={(e) => setJStatus(e.target.value as StatusJadwal)}
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {STATUS_JADWAL_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1">
                  <label
                    htmlFor="jCatatan"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Catatan / Persiapan Kader
                  </label>
                  <input
                    id="jCatatan"
                    type="text"
                    maxLength={300}
                    value={jCatatan}
                    onChange={(e) => setJCatatan(e.target.value)}
                    placeholder="Contoh: Bawa timbangan digital, buku KIA, PMT bubur kacang hijau"
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {editingJadwalId ? 'Simpan Perubahan' : '+ Simpan Jadwal'}
                </button>
              </div>
            </form>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm">
                <h4 className="font-bold text-slate-900">
                  Daftar Jadwal · {namaBulan} {filterTahun}
                </h4>
                <span className="text-xs text-slate-500 font-medium tabular-nums">
                  ({jadwalBulanIni.length})
                </span>
              </div>
              <select
                value={filterStatusJadwal}
                onChange={(e) => setFilterStatusJadwal(e.target.value as StatusJadwal | 'Semua')}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="Semua">Semua Status</option>
                {STATUS_JADWAL_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold">
                  <tr>
                    <th className="px-4 py-3">Tanggal &amp; Jam</th>
                    <th className="px-4 py-3">Kegiatan &amp; Lokasi</th>
                    <th className="px-4 py-3">Wilayah / PJ</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jadwalBulanIni.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-xs text-slate-500">
                        Belum ada jadwal kegiatan untuk bulan {namaBulan} {filterTahun}. Tambahkan
                        melalui formulir di atas.
                      </td>
                    </tr>
                  ) : (
                    jadwalBulanIni.map((item) => {
                      const isLocked =
                        !isAdminUser && (item.status === 'Selesai' || item.status === 'Dibatalkan');
                      return (
                        <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 text-xs font-mono text-slate-700 tabular-nums whitespace-nowrap">
                            <div className="font-semibold text-slate-900">{item.tanggal}</div>
                            <div className="text-slate-500">
                              {item.waktuMulai} – {item.waktuSelesai} WIB
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-900 text-xs">{item.judul}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {item.kategori} · {item.lokasi}
                            </div>
                            {item.catatan && (
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                {item.catatan}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <div className="font-semibold text-emerald-800">{item.rt}</div>
                            <div className="text-slate-500">{item.penanggungJawab}</div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-[11px] font-bold px-2 py-1 rounded-md whitespace-nowrap ${STATUS_JADWAL_STYLE[item.status]}`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                            {!isLocked && item.status === 'Terjadwal' && (
                              <button
                                type="button"
                                onClick={() => onUpdateJadwalStatus(item.id, 'Berlangsung')}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-600 text-amber-800 hover:text-white text-xs font-semibold transition-colors"
                              >
                                Mulai
                              </button>
                            )}
                            {!isLocked && item.status !== 'Selesai' && (
                              <button
                                type="button"
                                onClick={() => onUpdateJadwalStatus(item.id, 'Selesai')}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-700 text-emerald-800 hover:text-white text-xs font-semibold transition-colors"
                              >
                                Selesai
                              </button>
                            )}
                            {!isLocked && (
                              <button
                                type="button"
                                onClick={() => handleEditJadwal(item)}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-700 text-slate-700 hover:text-white text-xs font-semibold transition-colors"
                              >
                                Edit
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onDeleteJadwal(item.id)}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-semibold transition-colors"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ==================== SUB-TAB: INPUT DATA IMUNISASI ==================== */}
      {subTab === 'imunisasi' && (
        <div className="space-y-5">
          <section className="bg-white rounded-xl p-5 border border-slate-200">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">
                  {editingImunId ? 'Edit Data Imunisasi' : 'Input Data Imunisasi'}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Catat pemberian vaksin balita atau TT/Td ibu hamil beserta nomor batch dan
                  jadwal lanjutan.
                </p>
              </div>
              {editingImunId && (
                <button
                  type="button"
                  onClick={resetImunForm}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Batal Edit
                </button>
              )}
            </div>

            {eligibleSasaran.length === 0 ? (
              <div className="bg-slate-50 rounded-lg p-6 text-center space-y-3">
                <p className="text-xs text-slate-600">
                  Belum ada data sasaran (balita / ibu hamil) terdaftar. Tambahkan sasaran terlebih
                  dahulu untuk mencatat imunisasi.
                </p>
                <button
                  type="button"
                  onClick={onOpenAddSasaran}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
                >
                  + Tambah Sasaran Baru
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitImunisasi} className="space-y-3.5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label
                      htmlFor="iSasaran"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Pilih Sasaran (Balita / Ibu Hamil) *
                    </label>
                    <select
                      id="iSasaran"
                      required
                      disabled={Boolean(editingImunId)}
                      value={iSasaranId}
                      onChange={(e) => setISasaranId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 disabled:opacity-60"
                    >
                      {eligibleSasaran.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nama} ({s.kategori} · {s.rt} {s.alamat})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="iTanggal"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Tanggal Imunisasi *
                    </label>
                    <input
                      id="iTanggal"
                      type="date"
                      required
                      value={iTanggal}
                      onChange={(e) => setITanggal(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor="iVaksin"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Jenis Vaksin *
                    </label>
                    <select
                      id="iVaksin"
                      value={iVaksin}
                      onChange={(e) => setIVaksin(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {VAKSIN_OPTIONS.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  {iVaksin === 'Lainnya' && (
                    <div>
                      <label
                        htmlFor="iCustomVaksin"
                        className="block text-xs font-semibold text-slate-600 mb-1"
                      >
                        Nama Vaksin Lainnya *
                      </label>
                      <input
                        id="iCustomVaksin"
                        type="text"
                        required
                        maxLength={80}
                        value={iCustomVaksin}
                        onChange={(e) => setICustomVaksin(e.target.value)}
                        placeholder="Sebutkan jenis vaksin"
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor="iDosis"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Dosis *
                    </label>
                    <select
                      id="iDosis"
                      value={iDosis}
                      onChange={(e) => setIDosis(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      {DOSIS_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="iStatus"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Status Pemberian *
                    </label>
                    <select
                      id="iStatus"
                      value={iStatus}
                      onChange={(e) => setIStatus(e.target.value as StatusImunisasi)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    >
                      <option value="Sudah Diberikan">Sudah Diberikan</option>
                      <option value="Terjadwal">Terjadwal</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor="iPetugas"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Petugas / Bidan *
                    </label>
                    <input
                      id="iPetugas"
                      type="text"
                      required
                      maxLength={100}
                      value={iPetugas}
                      onChange={(e) => setIPetugas(e.target.value)}
                      placeholder="Nama bidan atau kader"
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="iBatch"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Nomor Batch Vaksin
                    </label>
                    <input
                      id="iBatch"
                      type="text"
                      maxLength={50}
                      value={iBatch}
                      onChange={(e) => setIBatch(e.target.value)}
                      placeholder="Contoh: BF-2026-08"
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="iNext"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Jadwal Berikutnya
                    </label>
                    <input
                      id="iNext"
                      type="date"
                      value={iTglBerikutnya}
                      onChange={(e) => setITglBerikutnya(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="iKipi"
                      className="block text-xs font-semibold text-slate-600 mb-1"
                    >
                      Catatan / Reaksi KIPI
                    </label>
                    <input
                      id="iKipi"
                      type="text"
                      maxLength={200}
                      value={iKipi}
                      onChange={(e) => setIKipi(e.target.value)}
                      placeholder="Tidak ada / demam ringan"
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    {editingImunId ? 'Simpan Perubahan' : '+ Simpan Data Imunisasi'}
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm">
                <h4 className="font-bold text-slate-900">
                  Riwayat Imunisasi · {namaBulan} {filterTahun}
                </h4>
                <span className="text-xs text-slate-500 font-medium tabular-nums">
                  ({imunisasiBulanIni.length})
                </span>
              </div>
              <select
                value={filterVaksin}
                onChange={(e) => setFilterVaksin(e.target.value)}
                className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                <option value="Semua">Semua Jenis Vaksin</option>
                {VAKSIN_OPTIONS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold">
                  <tr>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Nama Sasaran</th>
                    <th className="px-4 py-3">Vaksin &amp; Dosis</th>
                    <th className="px-4 py-3">Petugas / Batch</th>
                    <th className="px-4 py-3">Status &amp; Lanjutan</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {imunisasiBulanIni.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-10 text-xs text-slate-500">
                        Belum ada data imunisasi tercatat pada periode {namaBulan} {filterTahun}.
                      </td>
                    </tr>
                  ) : (
                    imunisasiBulanIni.map((im) => (
                      <tr key={im.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-xs font-mono text-slate-700 tabular-nums whitespace-nowrap">
                          {im.tanggal}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900 text-xs">{im.sasaranNama}</div>
                          <div className="text-[11px] text-slate-500">{im.rt} / RW 022</div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="font-bold text-emerald-800">{im.jenisVaksin}</div>
                          <div className="text-slate-600">{im.dosis}</div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div className="text-slate-800 font-medium">{im.petugas}</div>
                          <div className="text-slate-500 font-mono">
                            {im.nomorBatch ? `Batch: ${im.nomorBatch}` : '-'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <div
                            className={`font-bold ${
                              im.status === 'Sudah Diberikan'
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {im.status}
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums">
                            {im.tglBerikutnya ? `Berikutnya: ${im.tglBerikutnya}` : ''}
                            {im.reaksiKipi ? ` · KIPI: ${im.reaksiKipi}` : ''}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditImunisasi(im)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-700 text-slate-700 hover:text-white text-xs font-semibold transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteImunisasi(im.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-semibold transition-colors"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
