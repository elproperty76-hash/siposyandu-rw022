import { LogOut, UserCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  DAFTAR_RT,
  JABATAN_OPTIONS,
  RT_LABELS,
  type JabatanKader,
  type Kader,
  type RTCode,
} from '../types';

interface KaderOnboardingModalProps {
  isOpen: boolean;
  defaultName: string;
  userEmail: string;
  saving: boolean;
  onSubmit: (kader: Kader) => Promise<void>;
  onSignOut: () => void;
}

export function KaderOnboardingModal({
  isOpen,
  defaultName,
  userEmail,
  saving,
  onSubmit,
  onSignOut,
}: KaderOnboardingModalProps) {
  const [nama, setNama] = useState(defaultName);
  const [rt, setRt] = useState<RTCode>('RT 01');
  const [jabatan, setJabatan] = useState<JabatanKader>('Anggota Kader');
  const [hp, setHp] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanNama = nama.trim();
    const cleanHp = hp.trim();
    if (!cleanNama) {
      setError('Nama lengkap kader wajib diisi.');
      return;
    }
    if (cleanHp && !/^[0-9+\-\s]{8,20}$/.test(cleanHp)) {
      setError('Format nomor HP / WhatsApp tidak valid.');
      return;
    }
    setError('');
    await onSubmit({
      id: `kd_${Date.now()}`,
      nama: cleanNama,
      rt,
      jabatan,
      hp: cleanHp,
    });
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kader-onboarding-title"
    >
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
        <div className="bg-emerald-950 text-white px-6 py-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h2 id="kader-onboarding-title" className="font-bold text-base leading-tight">
              Lengkapi Data Kader per RT
            </h2>
            <p className="text-[11px] text-emerald-200 mt-0.5">
              Status akun: Kader Posyandu · RW 022 Bumi Pesona Asri
            </p>
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Untuk menyimpan dan mengelola database balita, ibu hamil, jadwal kegiatan, serta
            imunisasi ke cloud, silakan isi identitas kader dan wilayah RT Anda terlebih dahulu.
          </p>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium rounded-lg px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="onbNama"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nama Lengkap Kader *
            </label>
            <input
              id="onbNama"
              type="text"
              required
              maxLength={100}
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Ibu Siti Aminah"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="onbRT"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Wilayah RT *
              </label>
              <select
                id="onbRT"
                value={rt}
                onChange={(e) => setRt(e.target.value as RTCode)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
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
                htmlFor="onbJabatan"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Jabatan / Tugas *
              </label>
              <select
                id="onbJabatan"
                value={jabatan}
                onChange={(e) => setJabatan(e.target.value as JabatanKader)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {JABATAN_OPTIONS.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="onbHP" className="block text-xs font-semibold text-slate-700 mb-1">
              No. HP / WhatsApp *
            </label>
            <input
              id="onbHP"
              type="tel"
              required
              maxLength={25}
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {saving ? 'Menyimpan data kader...' : 'Simpan Data Kader & Mulai'}
          </button>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="truncate">{userEmail}</span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-rose-700 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
