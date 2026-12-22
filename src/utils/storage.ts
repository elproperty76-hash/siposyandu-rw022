import {
  DAFTAR_RT,
  type Kader,
  type KategoriSasaran,
  type Kunjungan,
  type RTCode,
  type RekapRow,
  type Sasaran,
  type StatusGiziLevel,
} from '../types';

export const STORAGE_KEYS = {
  sasaran: 'siposyandu_rw022_sasaran_v2',
  kunjungan: 'siposyandu_rw022_kunjungan_v2',
  kader: 'siposyandu_rw022_kader_v1',
  sasaranRTPrefix: 'siposyandu_rw022_sasaran_',
  kunjunganRTPrefix: 'siposyandu_rw022_kunjungan_',
  lastSaved: 'siposyandu_rw022_last_saved',
};

export function rtKey(rt: string): string {
  return rt.replace(/\s+/g, '_');
}

export function formatUmur(tglLahir: string): string {
  if (!tglLahir) return '-';
  const lahir = new Date(tglLahir);
  if (Number.isNaN(lahir.getTime())) return '-';
  const now = new Date();
  let tahun = now.getFullYear() - lahir.getFullYear();
  let bulan = now.getMonth() - lahir.getMonth();
  if (bulan < 0 || (bulan === 0 && now.getDate() < lahir.getDate())) {
    tahun--;
    bulan += 12;
  }
  if (tahun < 1) return `${Math.max(0, bulan)} bln`;
  if (tahun < 5) return `${tahun} thn ${bulan} bln`;
  return `${tahun} thn`;
}

export function evaluasiStatusGizi(
  kategori: KategoriSasaran,
  bb: number,
  tb: number,
): { text: string; level: StatusGiziLevel } {
  if (!bb || !tb || bb <= 0 || tb <= 0) {
    return { text: '-', level: 'normal' };
  }
  if (kategori !== 'Bayi & Balita') {
    const tbM = tb / 100;
    const imt = bb / (tbM * tbM);
    if (imt < 18.5) return { text: 'Kurus / Risiko KEK', level: 'warning' };
    if (imt > 27) return { text: 'Berat Badan Lebih', level: 'warning' };
    return { text: 'Normal / Ideal', level: 'normal' };
  }
  const rasio = bb / tb;
  if (rasio < 0.105) return { text: 'Gizi Buruk / Sangat Kurang', level: 'danger' };
  if (rasio < 0.12) return { text: 'Risiko Stunting / Gizi Kurang', level: 'warning' };
  return { text: 'Gizi Baik / Normal', level: 'normal' };
}

export function loadStoredData(): {
  sasaranList: Sasaran[];
  kunjunganList: Kunjungan[];
  kaderList: Kader[];
  lastSaved: string;
} {
  try {
    const rawKader = localStorage.getItem(STORAGE_KEYS.kader);
    const kaderList: Kader[] = rawKader ? JSON.parse(rawKader) : [];
    const lastSaved = localStorage.getItem(STORAGE_KEYS.lastSaved) || '';

    let hasPerRT = false;
    let allS: Sasaran[] = [];
    let allK: Kunjungan[] = [];

    DAFTAR_RT.forEach((rt) => {
      const rs = localStorage.getItem(STORAGE_KEYS.sasaranRTPrefix + rtKey(rt));
      const rk = localStorage.getItem(STORAGE_KEYS.kunjunganRTPrefix + rtKey(rt));
      if (rs !== null || rk !== null) {
        hasPerRT = true;
        if (rs) allS = allS.concat(JSON.parse(rs));
        if (rk) allK = allK.concat(JSON.parse(rk));
      }
    });

    if (hasPerRT) {
      return { sasaranList: allS, kunjunganList: allK, kaderList, lastSaved };
    }

    const s = localStorage.getItem(STORAGE_KEYS.sasaran);
    const k = localStorage.getItem(STORAGE_KEYS.kunjungan);
    const sasaranList: Sasaran[] = s ? JSON.parse(s) : [];
    const kunjunganList: Kunjungan[] = k ? JSON.parse(k) : [];
    return { sasaranList, kunjunganList, kaderList, lastSaved };
  } catch {
    return { sasaranList: [], kunjunganList: [], kaderList: [], lastSaved: '' };
  }
}

export function persistData(
  sasaranList: Sasaran[],
  kunjunganList: Kunjungan[],
  kaderList: Kader[],
): string {
  DAFTAR_RT.forEach((rt) => {
    const sRT = sasaranList.filter((s) => s.rt === rt);
    const sIds = new Set(sRT.map((s) => s.id));
    const kRT = kunjunganList.filter((k) => sIds.has(k.sasaranId) || k.rt === rt);
    localStorage.setItem(STORAGE_KEYS.sasaranRTPrefix + rtKey(rt), JSON.stringify(sRT));
    localStorage.setItem(STORAGE_KEYS.kunjunganRTPrefix + rtKey(rt), JSON.stringify(kRT));
  });

  localStorage.setItem(STORAGE_KEYS.sasaran, JSON.stringify(sasaranList));
  localStorage.setItem(STORAGE_KEYS.kunjungan, JSON.stringify(kunjunganList));
  localStorage.setItem(STORAGE_KEYS.kader, JSON.stringify(kaderList));

  const now = new Date();
  const jam = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const savedStamp = `${now.toLocaleDateString('id-ID')} ${jam}`;
  localStorage.setItem(STORAGE_KEYS.lastSaved, savedStamp);
  return jam;
}

export function getFilteredRecords(
  sasaranList: Sasaran[],
  kunjunganList: Kunjungan[],
  filterRT: RTCode | 'Semua',
  bulan: string,
  tahun: string,
): { filteredSasaran: Sasaran[]; filteredKunjungan: Kunjungan[] } {
  const periode = `${tahun}-${bulan}`;
  const filteredSasaran =
    filterRT === 'Semua' ? sasaranList : sasaranList.filter((s) => s.rt === filterRT);
  const sIds = new Set(filteredSasaran.map((s) => s.id));
  const filteredKunjungan = kunjunganList.filter(
    (k) => sIds.has(k.sasaranId) && k.tanggal.startsWith(periode),
  );
  return { filteredSasaran, filteredKunjungan };
}

export function computeRekapRows(
  sasaranList: Sasaran[],
  kunjunganList: Kunjungan[],
  filterRT: RTCode | 'Semua',
  bulan: string,
  tahun: string,
): RekapRow[] {
  const periode = `${tahun}-${bulan}`;
  const listRT: RTCode[] = filterRT === 'Semua' ? DAFTAR_RT : [filterRT];

  return listRT.map((rt) => {
    const balita = sasaranList.filter((s) => s.rt === rt && s.kategori === 'Bayi & Balita');
    const bIds = new Set(balita.map((b) => b.id));
    const kunj = kunjunganList.filter(
      (k) => bIds.has(k.sasaranId) && k.tanggal.startsWith(periode),
    );
    const S = balita.length;
    const K = balita.filter((b) => b.kms).length;
    const D = new Set(kunj.map((k) => k.sasaranId)).size;
    const N = kunj.filter((k) => k.naikBB).length;
    const ds = S > 0 ? Math.round((D / S) * 100) : 0;
    const stunting = kunj.filter((k) => k.level === 'warning' || k.level === 'danger').length;
    const vitA = kunj.filter((k) => k.vitA).length;
    const pmt = kunj.filter((k) => k.pmt).length;
    return { rt, S, K, D, N, ds, stunting, vitA, pmt };
  });
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
