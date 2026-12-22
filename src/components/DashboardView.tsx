import { AlertTriangle, Filter, Plus } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  DAFTAR_BULAN,
  DAFTAR_RT,
  DAFTAR_TAHUN,
  RT_LABELS,
  type Kunjungan,
  type RTCode,
  type Sasaran,
} from '../types';

interface DashboardViewProps {
  filterRT: RTCode | 'Semua';
  filterBulan: string;
  filterTahun: string;
  onChangeFilterRT: (rt: RTCode | 'Semua') => void;
  onChangeFilterBulan: (bulan: string) => void;
  onChangeFilterTahun: (tahun: string) => void;
  filteredSasaran: Sasaran[];
  filteredKunjungan: Kunjungan[];
  allSasaran: Sasaran[];
  onOpenAddSasaran: () => void;
  onQuickLayanan: (sasaranId: string) => void;
}

export function DashboardView({
  filterRT,
  filterBulan,
  filterTahun,
  onChangeFilterRT,
  onChangeFilterBulan,
  onChangeFilterTahun,
  filteredSasaran,
  filteredKunjungan,
  allSasaran,
  onOpenAddSasaran,
  onQuickLayanan,
}: DashboardViewProps) {
  const balita = filteredSasaran.filter((s) => s.kategori === 'Bayi & Balita');
  const balitaIds = new Set(balita.map((b) => b.id));
  const kunjunganBalita = filteredKunjungan.filter((k) => balitaIds.has(k.sasaranId));

  const S = balita.length;
  const K = balita.filter((b) => b.kms).length;
  const D = new Set(kunjunganBalita.map((k) => k.sasaranId)).size;
  const N = kunjunganBalita.filter((k) => k.naikBB).length;
  const dsPct = S > 0 ? Math.round((D / S) * 100) : 0;
  const ndPct = D > 0 ? Math.round((N / D) * 100) : 0;

  const alerts = kunjunganBalita.filter((k) => k.level === 'warning' || k.level === 'danger');

  const skdnData = [
    { name: 'S (Sasaran)', value: S, fill: '#475569' },
    { name: 'K (KMS)', value: K, fill: '#0284c7' },
    { name: 'D (Timbang)', value: D, fill: '#059669' },
    { name: 'N (Naik BB)', value: N, fill: '#0d9488' },
  ];

  const giziBaik = kunjunganBalita.filter((k) => k.level === 'normal').length;
  const giziWarning = kunjunganBalita.filter((k) => k.level === 'warning').length;
  const giziDanger = kunjunganBalita.filter((k) => k.level === 'danger').length;
  const totalGizi = giziBaik + giziWarning + giziDanger;

  const giziData = [
    { name: 'Gizi Baik', value: giziBaik, fill: '#10b981' },
    { name: 'Risiko / Kurang', value: giziWarning, fill: '#f59e0b' },
    { name: 'Gizi Buruk', value: giziDanger, fill: '#e11d48' },
  ];

  const namaBulan = DAFTAR_BULAN.find((b) => b.value === filterBulan)?.label || filterBulan;

  return (
    <div className="space-y-6">
      {/* Filter Wilayah Khusus RW 022 */}
      <section className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Filter className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Filter Wilayah RW 022 Bumi Pesona Asri &amp; Periode
          </h3>
          <span className="text-xs text-slate-500 font-medium">
            Desa Jelegong · {namaBulan} {filterTahun}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="filterRT"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Wilayah RT (RW 022)
            </label>
            <select
              id="filterRT"
              value={filterRT}
              onChange={(e) => onChangeFilterRT(e.target.value as RTCode | 'Semua')}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="Semua">Semua RT (01 - 09)</option>
              {DAFTAR_RT.map((rt) => (
                <option key={rt} value={rt}>
                  {RT_LABELS[rt]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="filterBulan"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Bulan
            </label>
            <select
              id="filterBulan"
              value={filterBulan}
              onChange={(e) => onChangeFilterBulan(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {DAFTAR_BULAN.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="filterTahun"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Tahun
            </label>
            <select
              id="filterTahun"
              value={filterTahun}
              onChange={(e) => onChangeFilterTahun(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {DAFTAR_TAHUN.map((th) => (
                <option key={th} value={th}>
                  {th}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* KPI Cards SKDN */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">S (Balita)</span>
            <span className="text-xs font-mono font-semibold text-slate-600">S</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">{S}</div>
          <div className="text-xs text-slate-500 mt-1">Seluruh sasaran</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">K (KMS)</span>
            <span className="text-xs font-mono font-semibold text-sky-700">K</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-700 tabular-nums">{K}</div>
          <div className="text-xs text-slate-500 mt-1">Punya buku KMS</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">D (Timbang)</span>
            <span className="text-xs font-mono font-semibold text-emerald-700">D</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums">
            {D}
          </div>
          <div className="text-xs text-slate-500 mt-1">Datang ditimbang</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">N (Naik BB)</span>
            <span className="text-xs font-mono font-semibold text-teal-700">N</span>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-teal-700 tabular-nums">{N}</div>
          <div className="text-xs text-slate-500 mt-1">Berat badan naik</div>
        </div>

        <div className="bg-emerald-800 rounded-xl p-4 text-white">
          <div className="text-xs font-semibold text-emerald-100 mb-2">Cakupan D/S</div>
          <div className="text-2xl sm:text-3xl font-extrabold tabular-nums">{dsPct}%</div>
          <div className="text-xs text-emerald-100 mt-1">Target ≥ 80%</div>
        </div>

        <div className="bg-teal-800 rounded-xl p-4 text-white">
          <div className="text-xs font-semibold text-teal-100 mb-2">Rasio N/D</div>
          <div className="text-2xl sm:text-3xl font-extrabold tabular-nums">{ndPct}%</div>
          <div className="text-xs text-teal-100 mt-1">Pertumbuhan baik</div>
        </div>
      </section>

      {/* Charts & Early Warning */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bar Chart SKDN */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col">
          <h3 className="font-bold text-slate-900 text-sm">Grafik Cakupan SKDN</h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Perbandingan Sasaran, KMS, Ditimbang, dan Naik BB
          </p>
          <div className="h-56 w-full mt-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skdnData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" name="Jumlah Balita" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {skdnData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Doughnut Chart Status Gizi */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col">
          <h3 className="font-bold text-slate-900 text-sm">Distribusi Status Gizi Balita</h3>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Hasil penimbangan bulan terpilih
          </p>
          <div className="h-56 w-full mt-auto">
            {totalGizi === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <p className="text-xs text-slate-500">
                  Belum ada penimbangan balita pada periode {namaBulan} {filterTahun}.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={giziData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="46%"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={2}
                  >
                    {giziData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: '1px solid #e2e8f0',
                      fontSize: 12,
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="square"
                    iconSize={10}
                    wrapperStyle={{ fontSize: 11 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Peringatan Dini Stunting / Gizi Kurang */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-bold text-rose-800 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
              Peringatan Dini Gizi
            </h3>
            <span className="text-xs font-mono font-bold text-rose-700 tabular-nums">
              {alerts.length} kasus
            </span>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-56 flex-1 pr-1 divide-y divide-slate-100">
            {alerts.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-xs text-slate-500">
                  Tidak ada balita berisiko stunting atau gizi kurang pada filter ini.
                </p>
                {allSasaran.length === 0 && (
                  <button
                    type="button"
                    onClick={onOpenAddSasaran}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    Tambah Sasaran Pertama
                  </button>
                )}
              </div>
            ) : (
              alerts.map((a) => {
                const s = allSasaran.find((x) => x.id === a.sasaranId);
                const isDanger = a.level === 'danger';
                return (
                  <div key={a.id} className="pt-3 first:pt-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onQuickLayanan(a.sasaranId)}
                        className={`text-left font-bold text-xs hover:underline ${
                          isDanger ? 'text-rose-900' : 'text-amber-900'
                        }`}
                      >
                        {s ? s.nama : '-'}
                      </button>
                      <span
                        className={`text-[11px] font-bold shrink-0 ${
                          isDanger ? 'text-rose-700' : 'text-amber-700'
                        }`}
                      >
                        {a.statusGizi}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 tabular-nums">
                      {s ? `${s.alamat}, ${s.rt} / RW 022` : '-'} · BB {a.bb} kg · TB {a.tb} cm
                    </div>
                    <div className="text-[11px] font-medium text-slate-700">
                      Status: {a.rujukan}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
