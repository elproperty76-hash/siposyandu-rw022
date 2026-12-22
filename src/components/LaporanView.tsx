import { Download, Printer } from 'lucide-react';
import {
  DAFTAR_BULAN,
  type Imunisasi,
  type Jadwal,
  type Kunjungan,
  type RekapRow,
  type Sasaran,
} from '../types';
import { exportLaporanCSV, exportLaporanXLSX } from '../utils/export';

interface LaporanViewProps {
  rekapRows: RekapRow[];
  filteredSasaran: Sasaran[];
  filteredKunjungan: Kunjungan[];
  allSasaran: Sasaran[];
  jadwalList: Jadwal[];
  imunisasiList: Imunisasi[];
  bulan: string;
  tahun: string;
  onNotify: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export function LaporanView({
  rekapRows,
  filteredSasaran,
  filteredKunjungan,
  allSasaran,
  jadwalList,
  imunisasiList,
  bulan,
  tahun,
  onNotify,
}: LaporanViewProps) {
  const namaBulan = DAFTAR_BULAN.find((b) => b.value === bulan)?.label || bulan;
  const periode = `${tahun}-${bulan}`;

  const jadwalBulan = jadwalList.filter((j) => j.tanggal.startsWith(periode));
  const imunisasiBulan = imunisasiList.filter((im) => im.tanggal.startsWith(periode));
  const balitaTotal = filteredSasaran.filter((s) => s.kategori === 'Bayi & Balita').length;
  const bumilTotal = filteredSasaran.filter((s) => s.kategori === 'Ibu Hamil').length;
  const lansiaTotal = filteredSasaran.filter((s) => s.kategori === 'Lansia').length;
  const remajaTotal = filteredSasaran.filter((s) => s.kategori === 'Remaja').length;

  const totals = rekapRows.reduce(
    (acc, r) => ({
      S: acc.S + r.S,
      K: acc.K + r.K,
      D: acc.D + r.D,
      N: acc.N + r.N,
      stunting: acc.stunting + r.stunting,
      vitA: acc.vitA + r.vitA,
      pmt: acc.pmt + r.pmt,
    }),
    { S: 0, K: 0, D: 0, N: 0, stunting: 0, vitA: 0, pmt: 0 },
  );
  const totalDs = totals.S > 0 ? Math.round((totals.D / totals.S) * 100) : 0;

  const handleExportXLSX = async () => {
    try {
      await exportLaporanXLSX({
        rekapRows,
        filteredSasaran,
        filteredKunjungan,
        allSasaran,
        jadwalBulan,
        imunisasiBulan,
        bulan,
        tahun,
      });
      onNotify('Laporan Excel (.xlsx) 5 sheet berhasil diunduh!');
    } catch {
      onNotify('Gagal mengekspor Excel (.xlsx), mengunduh format CSV...', 'info');
      exportLaporanCSV(rekapRows, tahun, bulan);
    }
  };

  const handleExportCSV = () => {
    exportLaporanCSV(rekapRows, tahun, bulan);
    onNotify('Laporan CSV berhasil diunduh!');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <section className="no-print bg-white rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-900">Rekapitulasi Bulanan F1-Posyandu / SIP</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Posyandu Anggrek Bulan RW 022 Bumi Pesona Asri · Periode {namaBulan} {tahun} · Mencakup
            SKDN, Balita, Ibu Hamil, Imunisasi, dan Jadwal Kegiatan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportXLSX}
            className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Export Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap"
          >
            CSV
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Cetak / PDF
          </button>
        </div>
      </section>

      {/* Print Header */}
      <div className="print-only text-center mb-6 border-b-2 border-slate-900 pb-4">
        <h2 className="text-xl font-bold uppercase tracking-tight">
          Laporan Rekapitulasi Bulanan Posyandu (F1 / SIP)
        </h2>
        <p className="text-sm font-bold mt-1">Posyandu Anggrek Bulan RW 022 Bumi Pesona Asri</p>
        <p className="text-xs font-semibold">
          Desa Jelegong, Kecamatan Rancaekek, Kabupaten Bandung, Jawa Barat
        </p>
        <p className="text-xs text-slate-600 mt-1">
          Periode: {namaBulan} ({bulan}) / {tahun}
        </p>
      </div>

      {/* Ringkasan Sasaran */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200 print-card">
          <div className="text-xs font-semibold text-slate-500">Bayi &amp; Balita</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {balitaTotal}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 print-card">
          <div className="text-xs font-semibold text-slate-500">Ibu Hamil</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {bumilTotal}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 print-card">
          <div className="text-xs font-semibold text-slate-500">Remaja &amp; Lansia</div>
          <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
            {remajaTotal + lansiaTotal}
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200 print-card">
          <div className="text-xs font-semibold text-slate-500">Imunisasi ({namaBulan})</div>
          <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-1">
            {imunisasiBulan.length}
          </div>
        </div>
      </section>

      {/* Tabel Rekap SKDN per RT */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden print-card">
        <div className="px-4 py-3 border-b border-slate-100">
          <h4 className="font-bold text-sm text-slate-900">1. Rekapitulasi SKDN per RT</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-emerald-900 text-white text-xs font-bold">
              <tr>
                <th className="px-4 py-3">Wilayah RT / RW 022</th>
                <th className="px-3 py-3 text-right">S</th>
                <th className="px-3 py-3 text-right">K</th>
                <th className="px-3 py-3 text-right">D</th>
                <th className="px-3 py-3 text-right">N</th>
                <th className="px-3 py-3 text-right">D/S (%)</th>
                <th className="px-3 py-3 text-right">Risiko Stunting</th>
                <th className="px-3 py-3 text-right">Vit. A</th>
                <th className="px-3 py-3 text-right">PMT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rekapRows.map((r) => (
                <tr key={r.rt} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5">
                    <div className="font-bold text-slate-900">{r.rt} / RW 022</div>
                    <div className="text-xs text-slate-500">Bumi Pesona Asri, Jelegong</div>
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{r.S}</td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{r.K}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-emerald-700 tabular-nums">
                    {r.D}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-teal-700 tabular-nums">
                    {r.N}
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold tabular-nums">{r.ds}%</td>
                  <td
                    className={`px-3 py-2.5 text-right font-bold tabular-nums ${
                      r.stunting > 0 ? 'text-rose-700' : 'text-slate-500'
                    }`}
                  >
                    {r.stunting}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.vitA}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums">{r.pmt}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-emerald-50 border-t-2 border-emerald-200 text-emerald-950 font-bold">
                <td className="px-4 py-2.5">TOTAL</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{totals.S}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{totals.K}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{totals.D}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{totals.N}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{totalDs}%</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{totals.stunting}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{totals.vitA}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{totals.pmt}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Tabel Rekap Imunisasi */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden print-card">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h4 className="font-bold text-sm text-slate-900">
            2. Rekap Imunisasi Bulan {namaBulan} {tahun}
          </h4>
          <span className="text-xs text-slate-500 tabular-nums">{imunisasiBulan.length} catatan</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <tr>
                <th className="px-4 py-2.5">Tanggal</th>
                <th className="px-4 py-2.5">Nama Sasaran</th>
                <th className="px-4 py-2.5">RT</th>
                <th className="px-4 py-2.5">Vaksin &amp; Dosis</th>
                <th className="px-4 py-2.5">Petugas</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {imunisasiBulan.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                    Tidak ada catatan imunisasi pada periode ini.
                  </td>
                </tr>
              ) : (
                imunisasiBulan.map((im) => (
                  <tr key={im.id}>
                    <td className="px-4 py-2.5 font-mono tabular-nums">{im.tanggal}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">{im.sasaranNama}</td>
                    <td className="px-4 py-2.5">{im.rt}</td>
                    <td className="px-4 py-2.5">
                      {im.jenisVaksin} ({im.dosis})
                    </td>
                    <td className="px-4 py-2.5">{im.petugas}</td>
                    <td className="px-4 py-2.5 font-semibold">{im.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tabel Rekap Jadwal Kegiatan */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden print-card">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h4 className="font-bold text-sm text-slate-900">
            3. Jadwal Kegiatan Bulan {namaBulan} {tahun}
          </h4>
          <span className="text-xs text-slate-500 tabular-nums">{jadwalBulan.length} kegiatan</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <tr>
                <th className="px-4 py-2.5">Tanggal / Jam</th>
                <th className="px-4 py-2.5">Judul Kegiatan</th>
                <th className="px-4 py-2.5">Lokasi</th>
                <th className="px-4 py-2.5">Penanggung Jawab</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jadwalBulan.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                    Belum ada jadwal kegiatan tercatat pada periode ini.
                  </td>
                </tr>
              ) : (
                jadwalBulan.map((j) => (
                  <tr key={j.id}>
                    <td className="px-4 py-2.5 font-mono tabular-nums whitespace-nowrap">
                      {j.tanggal} · {j.waktuMulai}–{j.waktuSelesai}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">{j.judul}</td>
                    <td className="px-4 py-2.5">{j.lokasi}</td>
                    <td className="px-4 py-2.5">{j.penanggungJawab}</td>
                    <td className="px-4 py-2.5 font-semibold">{j.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Kolom Tanda Tangan (Print Only) */}
      <div className="print-only pt-8 grid grid-cols-3 gap-6 text-center text-xs">
        <div>
          <p className="text-slate-600">Mengetahui,</p>
          <p className="font-bold mt-0.5">Ketua RW 022</p>
          <div className="h-16" />
          <p className="font-semibold border-t border-slate-400 pt-1 mx-4">( ........................ )</p>
        </div>
        <div>
          <p className="text-slate-600">Mengetahui,</p>
          <p className="font-bold mt-0.5">Bidan Desa Jelegong</p>
          <div className="h-16" />
          <p className="font-semibold border-t border-slate-400 pt-1 mx-4">( ........................ )</p>
        </div>
        <div>
          <p className="text-slate-600">Jelegong, {namaBulan} {tahun}</p>
          <p className="font-bold mt-0.5">Ketua Kader Posyandu</p>
          <div className="h-16" />
          <p className="font-semibold border-t border-slate-400 pt-1 mx-4">( ........................ )</p>
        </div>
      </div>
    </div>
  );
}
