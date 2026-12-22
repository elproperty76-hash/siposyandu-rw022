import { Check } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  RUJUKAN_OPTIONS,
  type Kader,
  type Kunjungan,
  type RujukanType,
  type Sasaran,
} from '../types';
import { evaluasiStatusGizi, formatUmur, getTodayISO } from '../utils/storage';

interface PelayananViewProps {
  sasaranList: Sasaran[];
  kunjunganList: Kunjungan[];
  activeKader: Kader | null;
  preselectedSasaranId: string;
  onClearPreselected: () => void;
  onAddKunjungan: (kunjungan: Kunjungan) => void;
  onDeleteKunjungan: (id: string) => void;
  onNotify: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export function PelayananView({
  sasaranList,
  kunjunganList,
  activeKader,
  preselectedSasaranId,
  onClearPreselected,
  onAddKunjungan,
  onDeleteKunjungan,
  onNotify,
}: PelayananViewProps) {
  const availableSasaran = useMemo(
    () => (activeKader ? sasaranList.filter((s) => s.rt === activeKader.rt) : sasaranList),
    [sasaranList, activeKader],
  );

  const [sasaranId, setSasaranId] = useState<string>('');
  const [tanggal, setTanggal] = useState<string>(getTodayISO());
  const [bb, setBb] = useState<string>('');
  const [tb, setTb] = useState<string>('');
  const [lk, setLk] = useState<string>('');
  const [lila, setLila] = useState<string>('');
  const [td, setTd] = useState<string>('');
  const [naikBB, setNaikBB] = useState<boolean>(true);
  const [pmt, setPmt] = useState<boolean>(true);
  const [penyuluhan, setPenyuluhan] = useState<string>('');
  const [vitA, setVitA] = useState<boolean>(false);
  const [obatCacing, setObatCacing] = useState<boolean>(false);
  const [ttd, setTtd] = useState<boolean>(false);
  const [imunisasi, setImunisasi] = useState<string>('');
  const [rujukan, setRujukan] = useState<RujukanType>('Tidak Dirujuk');

  useEffect(() => {
    if (preselectedSasaranId && availableSasaran.some((s) => s.id === preselectedSasaranId)) {
      setSasaranId(preselectedSasaranId);
      onClearPreselected();
      return;
    }
    if (!sasaranId || !availableSasaran.some((s) => s.id === sasaranId)) {
      setSasaranId(availableSasaran[0]?.id || '');
    }
  }, [availableSasaran, preselectedSasaranId, sasaranId, onClearPreselected]);

  const selectedSasaran = useMemo(
    () => sasaranList.find((x) => x.id === sasaranId) || null,
    [sasaranList, sasaranId],
  );

  const bbNum = parseFloat(bb);
  const tbNum = parseFloat(tb);
  const hasMeasurements = Boolean(selectedSasaran && bbNum > 0 && tbNum > 0);
  const preview = hasMeasurements && selectedSasaran
    ? evaluasiStatusGizi(selectedSasaran.kategori, bbNum, tbNum)
    : null;

  const riwayat = useMemo(() => {
    if (!activeKader) return kunjunganList;
    const sIds = new Set(sasaranList.filter((s) => s.rt === activeKader.rt).map((s) => s.id));
    return kunjunganList.filter((k) => sIds.has(k.sasaranId));
  }, [kunjunganList, sasaranList, activeKader]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSasaran) {
      onNotify('Pilih warga terlebih dahulu sebelum menyimpan pelayanan.', 'error');
      return;
    }
    if (!bbNum || bbNum <= 0 || !tbNum || tbNum <= 0) {
      onNotify('Masukkan nilai Berat Badan dan Tinggi Badan yang valid.', 'error');
      return;
    }
    const evalGizi = evaluasiStatusGizi(selectedSasaran.kategori, bbNum, tbNum);
    const newK: Kunjungan = {
      id: `k${Date.now()}`,
      sasaranId: selectedSasaran.id,
      rt: selectedSasaran.rt,
      tanggal,
      bb: bbNum,
      tb: tbNum,
      lk: lk.trim() || '-',
      lila: lila.trim() || '-',
      td: td.trim() || '-',
      naikBB,
      statusGizi: evalGizi.text,
      level: evalGizi.level,
      pmt,
      penyuluhan: penyuluhan.trim() || '-',
      vitA,
      obatCacing,
      ttd,
      imunisasi: imunisasi.trim() || '-',
      rujukan,
      kaderNama: activeKader ? activeKader.nama : 'Kader Posyandu',
    };
    onAddKunjungan(newK);
    setBb('');
    setTb('');
    setLk('');
    setLila('');
    setTd('');
    setNaikBB(true);
    setPmt(true);
    setPenyuluhan('');
    setVitA(false);
    setObatCacing(false);
    setTtd(false);
    setImunisasi('');
    setRujukan('Tidak Dirujuk');
    setTanggal(getTodayISO());
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Alur 5 Langkah Pelayanan Posyandu
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Catat penimbangan, evaluasi gizi otomatis, penyuluhan, dan imunisasi atau rujukan.
            </p>
          </div>
          <span className="text-xs font-medium text-emerald-800">Tersimpan otomatis</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Langkah 1 */}
          <div className="space-y-3 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900">
              <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs flex items-center justify-center tabular-nums shrink-0">
                1
              </span>
              Pendaftaran &amp; Pilih Sasaran
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label
                  htmlFor="pelSasaranId"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  Pilih Warga / Sasaran *
                </label>
                <select
                  id="pelSasaranId"
                  required
                  value={sasaranId}
                  onChange={(e) => setSasaranId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {availableSasaran.length === 0 ? (
                    <option value="">
                      Belum ada warga terdaftar di {activeKader ? activeKader.rt : 'RW 022'}
                    </option>
                  ) : (
                    availableSasaran.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama} ({s.kategori} - {s.rt} {s.alamat})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label
                  htmlFor="pelTanggal"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  Tanggal Pelayanan *
                </label>
                <input
                  id="pelTanggal"
                  type="date"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
            {selectedSasaran && (
              <div className="text-xs text-slate-600 bg-slate-50 px-3.5 py-2.5 rounded-lg">
                <strong className="text-slate-900">{selectedSasaran.nama}</strong> · NIK{' '}
                <span className="font-mono tabular-nums">{selectedSasaran.nik}</span> ·{' '}
                {selectedSasaran.kategori} · Umur {formatUmur(selectedSasaran.tglLahir)} ·{' '}
                {selectedSasaran.alamat}, {selectedSasaran.rt} / RW 022 Bumi Pesona Asri
              </div>
            )}
          </div>

          {/* Langkah 2 */}
          <div className="space-y-3 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900">
              <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs flex items-center justify-center tabular-nums shrink-0">
                2
              </span>
              Penimbangan &amp; Pengukuran
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div>
                <label htmlFor="pelBB" className="block text-xs font-semibold text-slate-600 mb-1">
                  Berat Badan (kg) *
                </label>
                <input
                  id="pelBB"
                  type="number"
                  step="0.1"
                  min="1"
                  max="200"
                  required
                  value={bb}
                  onChange={(e) => setBb(e.target.value)}
                  placeholder="Contoh: 11.4"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div>
                <label htmlFor="pelTB" className="block text-xs font-semibold text-slate-600 mb-1">
                  Tinggi/Panjang (cm) *
                </label>
                <input
                  id="pelTB"
                  type="number"
                  step="0.1"
                  min="30"
                  max="220"
                  required
                  value={tb}
                  onChange={(e) => setTb(e.target.value)}
                  placeholder="Contoh: 84.5"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div>
                <label htmlFor="pelLK" className="block text-xs font-semibold text-slate-600 mb-1">
                  Lingkar Kepala (cm)
                </label>
                <input
                  id="pelLK"
                  type="number"
                  step="0.1"
                  value={lk}
                  onChange={(e) => setLk(e.target.value)}
                  placeholder="46.0"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div>
                <label
                  htmlFor="pelLiLA"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  LiLA (cm)
                </label>
                <input
                  id="pelLiLA"
                  type="number"
                  step="0.1"
                  value={lila}
                  onChange={(e) => setLila(e.target.value)}
                  placeholder="14.5"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label htmlFor="pelTD" className="block text-xs font-semibold text-slate-600 mb-1">
                  Tekanan Darah
                </label>
                <input
                  id="pelTD"
                  type="text"
                  value={td}
                  onChange={(e) => setTd(e.target.value)}
                  placeholder="120/80 mmHg"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={naikBB}
                onChange={(e) => setNaikBB(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-700"
              />
              Berat badan NAIK dibanding bulan lalu (N)
            </label>
          </div>

          {/* Langkah 3 */}
          <div className="space-y-3 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900">
              <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs flex items-center justify-center tabular-nums shrink-0">
                3
              </span>
              Evaluasi Status Gizi Otomatis
            </div>
            <div className="bg-slate-50 rounded-lg px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">
                  Hasil Analisis Sederhana (BB/TB &amp; Umur):
                </div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {preview
                    ? preview.text
                    : 'Masukkan Berat & Tinggi Badan untuk melihat evaluasi.'}
                </div>
              </div>
              {preview && (
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                    preview.level === 'normal'
                      ? 'bg-emerald-100 text-emerald-800'
                      : preview.level === 'warning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {preview.level === 'normal'
                    ? 'NORMAL'
                    : preview.level === 'warning'
                      ? 'WASPADA'
                      : 'RISIKO TINGGI'}
                </span>
              )}
            </div>
          </div>

          {/* Langkah 4 & 5 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs flex items-center justify-center tabular-nums shrink-0">
                  4
                </span>
                Penyuluhan &amp; PMT
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pmt}
                  onChange={(e) => setPmt(e.target.checked)}
                  className="w-4 h-4 rounded accent-emerald-700"
                />
                Diberikan PMT (Pemberian Makanan Tambahan)
              </label>
              <div>
                <label
                  htmlFor="pelPenyuluhan"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  Materi Penyuluhan / Konseling
                </label>
                <input
                  id="pelPenyuluhan"
                  type="text"
                  value={penyuluhan}
                  onChange={(e) => setPenyuluhan(e.target.value)}
                  placeholder="Misal: MP-ASI gizi seimbang, ASI eksklusif"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-emerald-900">
                <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs flex items-center justify-center tabular-nums shrink-0">
                  5
                </span>
                Pelayanan Kesehatan &amp; Rujukan
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vitA}
                    onChange={(e) => setVitA(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-700"
                  />
                  Vitamin A
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={obatCacing}
                    onChange={(e) => setObatCacing(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-700"
                  />
                  Obat Cacing
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ttd}
                    onChange={(e) => setTtd(e.target.checked)}
                    className="w-4 h-4 rounded accent-emerald-700"
                  />
                  Tablet Tambah Darah (TTD)
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={imunisasi}
                  onChange={(e) => setImunisasi(e.target.value)}
                  placeholder="Imunisasi (misal: DPT-HB 3, Campak)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <select
                  value={rujukan}
                  onChange={(e) => setRujukan(e.target.value as RujukanType)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {RUJUKAN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              Simpan Kunjungan &amp; Perbarui Dashboard
            </button>
          </div>
        </form>
      </section>

      {/* Riwayat Kunjungan */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
          <h4 className="font-bold text-sm text-slate-900">Riwayat Kunjungan &amp; Penimbangan</h4>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {riwayat.length} Data
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Nama Sasaran</th>
                <th className="px-4 py-3">BB / TB</th>
                <th className="px-4 py-3">Status Gizi</th>
                <th className="px-4 py-3">Layanan</th>
                <th className="px-4 py-3">Rujukan</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {riwayat.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-xs text-slate-500">
                    Belum ada riwayat kunjungan tercatat. Isi formulir 5 langkah di atas untuk mulai
                    mencatat pelayanan.
                  </td>
                </tr>
              ) : (
                riwayat.map((k) => {
                  const s = sasaranList.find((x) => x.id === k.sasaranId);
                  const layanan: string[] = [];
                  if (k.pmt) layanan.push('PMT');
                  if (k.vitA) layanan.push('Vit.A');
                  if (k.obatCacing) layanan.push('Obat Cacing');
                  if (k.ttd) layanan.push('TTD');
                  if (k.imunisasi && k.imunisasi !== '-') layanan.push(k.imunisasi);

                  return (
                    <tr key={k.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {k.tanggal}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 text-xs">
                          {s ? s.nama : '-'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {s ? `${s.rt} · ${s.alamat}` : k.rt}
                          {k.kaderNama ? ` · Kader: ${k.kaderNama}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                        {k.bb} kg / {k.tb} cm
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-bold ${
                            k.level === 'normal'
                              ? 'text-emerald-800'
                              : k.level === 'warning'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                          }`}
                        >
                          {k.statusGizi}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {layanan.join(', ') || '-'}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700">{k.rujukan}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onDeleteKunjungan(k.id)}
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
  );
}
