import { useMemo, useState, type FormEvent } from 'react';
import {
  DAFTAR_RT,
  JABATAN_OPTIONS,
  RT_LABELS,
  type JabatanKader,
  type Kader,
  type RTCode,
} from '../types';

interface KaderViewProps {
  kaderList: Kader[];
  onAddKader: (kader: Kader) => void;
  onDeleteKader: (id: string) => void;
  onStartPendataan: (kaderId: string) => void;
  onBackupRT: (rt: RTCode) => void;
}

export function KaderView({
  kaderList,
  onAddKader,
  onDeleteKader,
  onStartPendataan,
  onBackupRT,
}: KaderViewProps) {
  const [nama, setNama] = useState('');
  const [rt, setRt] = useState<RTCode>('RT 01');
  const [jabatan, setJabatan] = useState<JabatanKader>('Ketua Kader');
  const [hp, setHp] = useState('');
  const [filterRT, setFilterRT] = useState<RTCode | 'Semua'>('Semua');

  const filtered = useMemo(
    () => (filterRT === 'Semua' ? kaderList : kaderList.filter((k) => k.rt === filterRT)),
    [kaderList, filterRT],
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) return;
    onAddKader({
      id: `kd${Date.now()}`,
      nama: nama.trim(),
      rt,
      jabatan,
      hp: hp.trim(),
    });
    setNama('');
    setHp('');
  };

  return (
    <div className="space-y-5">
      {/* Form Input Kader */}
      <section className="bg-white rounded-xl p-5 border border-slate-200">
        <h3 className="font-bold text-slate-900 text-base">
          Input Data Kader per RT (RW 022 Bumi Pesona Asri)
        </h3>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Catat nama kader aktif, jabatan atau tugas, dan kontak untuk setiap wilayah RT 01 sampai
          RT 09.
        </p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label
              htmlFor="kaderNama"
              className="block text-xs font-semibold text-slate-600 mb-1"
            >
              Nama Kader *
            </label>
            <input
              id="kaderNama"
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama lengkap kader"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <div>
            <label htmlFor="kaderRT" className="block text-xs font-semibold text-slate-600 mb-1">
              Wilayah RT *
            </label>
            <select
              id="kaderRT"
              value={rt}
              onChange={(e) => setRt(e.target.value as RTCode)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {DAFTAR_RT.map((item) => (
                <option key={item} value={item}>
                  {RT_LABELS[item]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="kaderJabatan"
              className="block text-xs font-semibold text-slate-600 mb-1"
            >
              Jabatan / Tugas
            </label>
            <select
              id="kaderJabatan"
              value={jabatan}
              onChange={(e) => setJabatan(e.target.value as JabatanKader)}
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              {JABATAN_OPTIONS.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="kaderHP" className="block text-xs font-semibold text-slate-600 mb-1">
              No. HP / WhatsApp
            </label>
            <input
              id="kaderHP"
              type="tel"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              + Simpan Kader
            </button>
          </div>
        </form>
      </section>

      {/* Daftar Kader */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <h4 className="font-bold text-slate-900">Daftar Kader Posyandu</h4>
            <span className="text-xs text-slate-500 font-medium tabular-nums">
              · {filtered.length} Kader
            </span>
          </div>
          <select
            value={filterRT}
            onChange={(e) => setFilterRT(e.target.value as RTCode | 'Semua')}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <option value="Semua">Semua RT (01 - 09)</option>
            {DAFTAR_RT.map((item) => (
              <option key={item} value={item}>
                {item} / RW 022
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-bold">
              <tr>
                <th className="px-4 py-3">Nama Kader</th>
                <th className="px-4 py-3">Wilayah RT</th>
                <th className="px-4 py-3">Jabatan / Tugas</th>
                <th className="px-4 py-3">No. HP / WA</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-slate-500 text-xs">
                    Belum ada data kader untuk filter ini. Silakan tambah kader melalui formulir di
                    atas.
                  </td>
                </tr>
              ) : (
                filtered.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-900">{k.nama}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-emerald-800">
                      {k.rt} / RW 022
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{k.jabatan}</td>
                    <td className="px-4 py-3 text-xs font-mono text-slate-600 tabular-nums">
                      {k.hp || '-'}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => onStartPendataan(k.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-700 text-emerald-800 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        Mulai Pendataan
                      </button>
                      <button
                        type="button"
                        onClick={() => onBackupRT(k.rt)}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-700 text-sky-800 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        title={`Simpan cadangan khusus ${k.rt}`}
                      >
                        Simpan RT
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteKader(k.id)}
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
