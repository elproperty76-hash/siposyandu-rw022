export type TabId =
  | 'dashboard'
  | 'panel-kader'
  | 'sasaran'
  | 'pelayanan'
  | 'laporan'
  | 'kader';

export type RTCode =
  | 'RT 01'
  | 'RT 02'
  | 'RT 03'
  | 'RT 04'
  | 'RT 05'
  | 'RT 06'
  | 'RT 07'
  | 'RT 08'
  | 'RT 09';

export type KategoriSasaran = 'Bayi & Balita' | 'Ibu Hamil' | 'Remaja' | 'Lansia';

export type JenisKelamin = 'L' | 'P';

export type StatusGiziLevel = 'normal' | 'warning' | 'danger';

export type RoleType = 'Kader Posyandu' | 'Bidan Desa' | 'Admin RW 022 / Puskesmas';

export type RujukanType =
  | 'Tidak Dirujuk'
  | 'Dirujuk ke Pustu Jelegong'
  | 'Dirujuk ke Puskesmas Rancaekek';

export type JabatanKader =
  | 'Ketua Kader'
  | 'Sekretaris'
  | 'Bendahara'
  | 'Meja 1 - Pendaftaran'
  | 'Meja 2 - Penimbangan'
  | 'Meja 3 - Pencatatan'
  | 'Meja 4 - Penyuluhan'
  | 'Meja 5 - Pelayanan'
  | 'Anggota Kader';

export type KategoriJadwal =
  | 'Penimbangan Balita'
  | 'Pemeriksaan Ibu Hamil'
  | 'Imunisasi'
  | 'Penyuluhan & PMT'
  | 'Lansia & Remaja'
  | 'Rapat Kader';

export type StatusJadwal = 'Terjadwal' | 'Berlangsung' | 'Selesai' | 'Dibatalkan';

export type StatusImunisasi = 'Sudah Diberikan' | 'Terjadwal';

export interface Sasaran {
  id: string;
  ownerId?: string;
  nik: string;
  kk: string;
  nama: string;
  tglLahir: string;
  jk: JenisKelamin;
  kategori: KategoriSasaran;
  rt: RTCode;
  alamat: string;
  hp: string;
  kms: boolean;
}

export interface Kunjungan {
  id: string;
  ownerId?: string;
  sasaranId: string;
  rt: RTCode;
  tanggal: string;
  bb: number;
  tb: number;
  lk: string;
  lila: string;
  td: string;
  naikBB: boolean;
  statusGizi: string;
  level: StatusGiziLevel;
  pmt: boolean;
  penyuluhan: string;
  vitA: boolean;
  obatCacing: boolean;
  ttd: boolean;
  imunisasi: string;
  rujukan: RujukanType;
  kaderNama: string;
}

export interface Kader {
  id: string;
  ownerId?: string;
  nama: string;
  rt: RTCode;
  jabatan: JabatanKader;
  hp: string;
}

export interface Jadwal {
  id: string;
  ownerId?: string;
  judul: string;
  kategori: KategoriJadwal;
  tanggal: string;
  waktuMulai: string;
  waktuSelesai: string;
  lokasi: string;
  rt: RTCode | 'Semua RT';
  penanggungJawab: string;
  catatan: string;
  status: StatusJadwal;
}

export interface Imunisasi {
  id: string;
  ownerId?: string;
  sasaranId: string;
  sasaranNama: string;
  rt: RTCode;
  jenisVaksin: string;
  dosis: string;
  tanggal: string;
  petugas: string;
  nomorBatch: string;
  tglBerikutnya: string;
  reaksiKipi: string;
  status: StatusImunisasi;
}

export interface RekapRow {
  rt: RTCode;
  S: number;
  K: number;
  D: number;
  N: number;
  ds: number;
  stunting: number;
  vitA: number;
  pmt: number;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

export const DAFTAR_RT: RTCode[] = [
  'RT 01',
  'RT 02',
  'RT 03',
  'RT 04',
  'RT 05',
  'RT 06',
  'RT 07',
  'RT 08',
  'RT 09',
];

export const RT_LABELS: Record<RTCode, string> = {
  'RT 01': 'RT 01 / RW 022',
  'RT 02': 'RT 02 / RW 022',
  'RT 03': 'RT 03 / RW 022',
  'RT 04': 'RT 04 / RW 022',
  'RT 05': 'RT 05 / RW 022',
  'RT 06': 'RT 06 / RW 022',
  'RT 07': 'RT 07 / RW 022',
  'RT 08': 'RT 08 / RW 022',
  'RT 09': 'RT 09 / RW 022 (Griya Langkah Waspada)',
};

export const DAFTAR_BULAN: { value: string; label: string }[] = [
  { value: '01', label: 'Januari' },
  { value: '02', label: 'Februari' },
  { value: '03', label: 'Maret' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mei' },
  { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' },
  { value: '08', label: 'Agustus' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

export const DAFTAR_TAHUN = ['2026', '2025'];

export const KATEGORI_OPTIONS: KategoriSasaran[] = [
  'Bayi & Balita',
  'Ibu Hamil',
  'Remaja',
  'Lansia',
];

export const JABATAN_OPTIONS: JabatanKader[] = [
  'Ketua Kader',
  'Sekretaris',
  'Bendahara',
  'Meja 1 - Pendaftaran',
  'Meja 2 - Penimbangan',
  'Meja 3 - Pencatatan',
  'Meja 4 - Penyuluhan',
  'Meja 5 - Pelayanan',
  'Anggota Kader',
];

export const RUJUKAN_OPTIONS: RujukanType[] = [
  'Tidak Dirujuk',
  'Dirujuk ke Pustu Jelegong',
  'Dirujuk ke Puskesmas Rancaekek',
];

export const KATEGORI_JADWAL_OPTIONS: KategoriJadwal[] = [
  'Penimbangan Balita',
  'Pemeriksaan Ibu Hamil',
  'Imunisasi',
  'Penyuluhan & PMT',
  'Lansia & Remaja',
  'Rapat Kader',
];

export const STATUS_JADWAL_OPTIONS: StatusJadwal[] = [
  'Terjadwal',
  'Berlangsung',
  'Selesai',
  'Dibatalkan',
];

export const VAKSIN_OPTIONS: string[] = [
  'HB-0 (Hepatitis B)',
  'BCG',
  'Polio Tetes (OPV)',
  'DPT-HB-Hib',
  'PCV (Pneumokokus)',
  'Rotavirus',
  'IPV (Polio Suntik)',
  'Campak / MR',
  'TT / Td (Ibu Hamil)',
  'JE (Japanese Encephalitis)',
  'Lainnya',
];

export const DOSIS_OPTIONS: string[] = [
  'Dosis 1',
  'Dosis 2',
  'Dosis 3',
  'Dosis 4',
  'Booster / Lanjutan',
  '0,5 ml',
  'Tetes Oral',
];

export const ADMIN_EMAIL = 'el.property76@gmail.com';
