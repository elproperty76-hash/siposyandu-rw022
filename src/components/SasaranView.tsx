import { Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  KATEGORI_OPTIONS,
  type Kader,
  type KategoriSasaran,
  type Sasaran,
} from '../types';
import { formatUmur } from '../utils/storage';

interface SasaranViewProps {
  sasaranList: Sasaran[];
  activeKader: Kader | null;
  onOpenAddModal: () => void;
  onEditSasaran: (sasaran: Sasaran) => void;
  onQuickLayanan: (sasaranId: string) => void;
  onDeleteSasaran: (sasaranId: string) => void;
}

const KATEGORI_COLOR: Record<KategoriSasaran, string> = {
  'Bayi & Balita': 'text-emerald-800',
  'Ibu Hamil': 'text-pink-800',
  Remaja: 'text-sky-800',
  Lansia: 'text-amber-800',
};

export function SasaranView({
  sasaranList,
  activeKader,
  onOpenAddModal,
  onEditSasaran,
  onQuickLayanan,
  onDeleteSasaran,
}: SasaranViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState<KategoriSasaran | 'Semua'>('Semua');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sasaranList.filter((s) => {
      const matchRT = !activeKader || s.rt === activeKader.rt;
      const matchQ =
        !q ||
        s.nama.toLowerCase().includes(q) ||
        s.nik.includes(q) ||
        s.rt.toLowerCase().includes(q) ||
        s.alamat.toLowerCase().includes(q);
      const matchKat = kategoriFilter === 'Semua' || s.kategori === kategoriFilter;
      return matchRT && matchQ && matchKat;
    });
  }, [sasaranList, activeKader, searchQuery, kategoriFilter]);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <section className="bg-white rounded-xl p-4 sm:p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berdasarkan NIK, Nama, Blok, atau RT..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-slate-50 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <select
            value={kategoriFilter}
            onChange={(e) => setKategoriFilter(e.target.value as KategoriSasaran | 'Semua')}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="Semua">Semua Kategori</option>
            {KATEGORI_OPTIONS.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onOpenAddModal}
          className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Tambah Sasaran Baru
        </button>
      </section>

      {/* Active filter hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
        <span>
          Menampilkan <strong className="text-slate-800 tabular-nums">{filtered.length}</strong>{' '}
          sasaran
          {activeKader ? ` · Khusus wilayah ${activeKader.rt} (${activeKader.nama})` : ' · Semua RT 01 - 09'}
        </span>
      </div>

      {/* Data Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold">
              <tr>
                <th className="px-4 py-3">NIK / Nama Lengkap</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">JK / Umur</th>
                <th className="px-4 py-3">Alamat Bumi Pesona Asri</th>
                <th className="px-4 py-3">No. HP</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 px-4">
                    <p className="text-sm text-slate-500 mb-3">
                      Data sasaran tidak ditemukan
                      {activeKader ? ` untuk wilayah ${activeKader.rt}` : ''}.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenAddModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Tambah Sasaran Baru
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{s.nama}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        NIK: {s.nik}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold ${KATEGORI_COLOR[s.kategori]}`}>
                        {s.kategori}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      <div className="font-semibold">
                        {s.jk === 'L' ? 'Laki-laki' : 'Perempuan'}
                      </div>
                      <div className="text-slate-500 tabular-nums">{formatUmur(s.tglLahir)}</div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="font-semibold text-slate-800">{s.alamat}</div>
                      <div className="text-slate-500">{s.rt} / RW 022, Bumi Pesona Asri</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 font-mono tabular-nums">
                      {s.hp || '-'}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => onQuickLayanan(s.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-700 text-emerald-800 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Layani
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditSasaran(s)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-700 text-slate-700 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSasaran(s.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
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
  );
}
