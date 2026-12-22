import { X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  DAFTAR_RT,
  KATEGORI_OPTIONS,
  RT_LABELS,
  type JenisKelamin,
  type KategoriSasaran,
  type RTCode,
  type Sasaran,
} from '../types';

interface SasaranModalProps {
  isOpen: boolean;
  editingSasaran: Sasaran | null;
  defaultRT: RTCode;
  existingNIKs: string[];
  onClose: () => void;
  onSave: (sasaran: Sasaran, isEdit: boolean) => void;
  onNotify: (message: string, type?: 'success' | 'info' | 'error') => void;
}

export function SasaranModal({
  isOpen,
  editingSasaran,
  defaultRT,
  existingNIKs,
  onClose,
  onSave,
  onNotify,
}: SasaranModalProps) {
  const [nik, setNik] = useState('');
  const [kk, setKk] = useState('');
  const [nama, setNama] = useState('');
  const [tglLahir, setTglLahir] = useState('');
  const [jk, setJk] = useState<JenisKelamin>('L');
  const [kategori, setKategori] = useState<KategoriSasaran>('Bayi & Balita');
  const [rt, setRt] = useState<RTCode>(defaultRT);
  const [alamat, setAlamat] = useState('');
  const [hp, setHp] = useState('');
  const [kms, setKms] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    if (editingSasaran) {
      setNik(editingSasaran.nik);
      setKk(editingSasaran.kk);
      setNama(editingSasaran.nama);
      setTglLahir(editingSasaran.tglLahir);
      setJk(editingSasaran.jk);
      setKategori(editingSasaran.kategori);
      setRt(editingSasaran.rt);
      setAlamat(editingSasaran.alamat);
      setHp(editingSasaran.hp);
      setKms(editingSasaran.kms);
    } else {
      setNik('');
      setKk('');
      setNama('');
      setTglLahir('');
      setJk('L');
      setKategori('Bayi & Balita');
      setRt(defaultRT);
      setAlamat('');
      setHp('');
      setKms(true);
    }
  }, [isOpen, editingSasaran, defaultRT]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanNik = nik.trim();
    const cleanKk = kk.trim();

    if (!/^\d{16}$/.test(cleanNik)) {
      onNotify('NIK harus terdiri dari 16 digit angka.', 'error');
      return;
    }
    if (!/^\d{16}$/.test(cleanKk)) {
      onNotify('No. KK harus terdiri dari 16 digit angka.', 'error');
      return;
    }

    const isDuplicate = existingNIKs.some(
      (existing) => existing === cleanNik && existing !== editingSasaran?.nik,
    );
    if (isDuplicate) {
      onNotify('NIK sudah terdaftar dalam database!', 'error');
      return;
    }

    const record: Sasaran = {
      id: editingSasaran ? editingSasaran.id : `s${Date.now()}`,
      nik: cleanNik,
      kk: cleanKk,
      nama: nama.trim(),
      tglLahir,
      jk,
      kategori,
      rt,
      alamat: alamat.trim(),
      hp: hp.trim(),
      kms,
    };

    onSave(record, Boolean(editingSasaran));
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-sasaran-title"
    >
      <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <h3 id="modal-sasaran-title" className="font-bold text-lg text-slate-900">
            {editingSasaran ? 'Edit Data Sasaran' : 'Tambah Sasaran Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="inpNIK" className="block text-xs font-semibold text-slate-600 mb-1">
                NIK (16 Digit) *
              </label>
              <input
                id="inpNIK"
                type="text"
                maxLength={16}
                minLength={16}
                pattern="\d{16}"
                required
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
                placeholder="320428..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="inpKK" className="block text-xs font-semibold text-slate-600 mb-1">
                No. KK (16 Digit) *
              </label>
              <input
                id="inpKK"
                type="text"
                maxLength={16}
                minLength={16}
                pattern="\d{16}"
                required
                value={kk}
                onChange={(e) => setKk(e.target.value.replace(/\D/g, ''))}
                placeholder="320428..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="inpNama" className="block text-xs font-semibold text-slate-600 mb-1">
              Nama Lengkap *
            </label>
            <input
              id="inpNama"
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama lengkap sesuai KK/KTP"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="inpTglLahir"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Tanggal Lahir *
              </label>
              <input
                id="inpTglLahir"
                type="date"
                required
                value={tglLahir}
                onChange={(e) => setTglLahir(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="inpJK" className="block text-xs font-semibold text-slate-600 mb-1">
                Jenis Kelamin *
              </label>
              <select
                id="inpJK"
                value={jk}
                onChange={(e) => setJk(e.target.value as JenisKelamin)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="inpKategori"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Kategori *
              </label>
              <select
                id="inpKategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as KategoriSasaran)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              >
                {KATEGORI_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="inpRT" className="block text-xs font-semibold text-slate-600 mb-1">
                RT / RW 022 *
              </label>
              <select
                id="inpRT"
                value={rt}
                onChange={(e) => setRt(e.target.value as RTCode)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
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
                htmlFor="inpAlamat"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Blok / No. Rumah *
              </label>
              <input
                id="inpAlamat"
                type="text"
                required
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Contoh: Blok B No. 12"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="inpHP" className="block text-xs font-semibold text-slate-600 mb-1">
              No. HP / WhatsApp
            </label>
            <input
              id="inpHP"
              type="tel"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums focus:ring-2 focus:ring-emerald-600 focus:outline-none"
            />
          </div>

          {kategori === 'Bayi & Balita' && (
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={kms}
                onChange={(e) => setKms(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-700"
              />
              Memiliki Buku KMS / KIA
            </label>
          )}

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
            >
              {editingSasaran ? 'Simpan Perubahan' : 'Simpan Sasaran'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
