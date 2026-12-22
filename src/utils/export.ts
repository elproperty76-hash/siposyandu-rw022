import ExcelJS from 'exceljs';
import {
  DAFTAR_BULAN,
  type Imunisasi,
  type Jadwal,
  type Kader,
  type Kunjungan,
  type RTCode,
  type RekapRow,
  type Sasaran,
} from '../types';
import { rtKey } from './storage';

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadBackupAllJSON(
  sasaranList: Sasaran[],
  kunjunganList: Kunjungan[],
  kaderList: Kader[],
  jadwalList: Jadwal[] = [],
  imunisasiList: Imunisasi[] = [],
): void {
  const payload = {
    aplikasi: 'SiPosyandu Anggrek Bulan RW 022 Bumi Pesona Asri',
    exportedAt: new Date().toISOString(),
    sasaranList,
    kunjunganList,
    kaderList,
    jadwalList,
    imunisasiList,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const tgl = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `Cadangan-SiPosyandu-RW022-${tgl}.json`);
}

export function downloadBackupRTJSON(
  rt: RTCode,
  sasaranList: Sasaran[],
  kunjunganList: Kunjungan[],
): { sasaranCount: number; kunjunganCount: number } {
  const sRT = sasaranList.filter((s) => s.rt === rt);
  const sIds = new Set(sRT.map((s) => s.id));
  const kRT = kunjunganList.filter((k) => sIds.has(k.sasaranId) || k.rt === rt);
  const payload = {
    aplikasi: `SiPosyandu Anggrek Bulan RW 022 - ${rt}`,
    rt,
    exportedAt: new Date().toISOString(),
    sasaranList: sRT,
    kunjunganList: kRT,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  const tgl = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `Cadangan-${rtKey(rt)}-RW022-${tgl}.json`);
  return { sasaranCount: sRT.length, kunjunganCount: kRT.length };
}

export interface BackupParseResult {
  rt?: RTCode;
  sasaranList: Sasaran[];
  kunjunganList: Kunjungan[];
  kaderList?: Kader[];
}

export function parseBackupJSON(rawText: string): BackupParseResult {
  const parsed = JSON.parse(rawText);
  if (!parsed || !Array.isArray(parsed.sasaranList) || !Array.isArray(parsed.kunjunganList)) {
    throw new Error('Format file cadangan tidak valid.');
  }
  return {
    rt: parsed.rt as RTCode | undefined,
    sasaranList: parsed.sasaranList as Sasaran[],
    kunjunganList: parsed.kunjunganList as Kunjungan[],
    kaderList: Array.isArray(parsed.kaderList) ? (parsed.kaderList as Kader[]) : undefined,
  };
}

export function exportLaporanCSV(rows: RekapRow[], tahun: string, bulan: string): void {
  const header = ['RT / RW 022', 'S', 'K', 'D', 'N', 'D/S (%)', 'Risiko Stunting', 'Vitamin A', 'PMT'];
  const csvLines = [header.join(',')];
  rows.forEach((r) => {
    csvLines.push([r.rt, r.S, r.K, r.D, r.N, r.ds, r.stunting, r.vitA, r.pmt].join(','));
  });
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `Laporan-F1-Posyandu-Anggrek-Bulan-RW022-${tahun}-${bulan}.csv`);
}

export async function exportLaporanXLSX(params: {
  rekapRows: RekapRow[];
  filteredSasaran: Sasaran[];
  filteredKunjungan: Kunjungan[];
  allSasaran: Sasaran[];
  jadwalBulan: Jadwal[];
  imunisasiBulan: Imunisasi[];
  bulan: string;
  tahun: string;
}): Promise<void> {
  const {
    rekapRows,
    filteredSasaran,
    filteredKunjungan,
    allSasaran,
    jadwalBulan,
    imunisasiBulan,
    bulan,
    tahun,
  } = params;
  const namaBulan = DAFTAR_BULAN.find((b) => b.value === bulan)?.label || bulan;

  const wb = new ExcelJS.Workbook();
  wb.creator = 'SiPosyandu Anggrek Bulan RW 022';

  const headerFill: ExcelJS.Fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF065F46' },
  };
  const headerFont: Partial<ExcelJS.Font> = { color: { argb: 'FFFFFFFF' }, bold: true, size: 11 };
  const borderThin: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  };

  // Sheet 1: Rekap F1 & SKDN
  const ws1 = wb.addWorksheet('Rekap F1 & SKDN');
  ws1.mergeCells('A1:I1');
  ws1.getCell('A1').value =
    `LAPORAN F1-POSYANDU ANGGREK BULAN RW 022 - ${namaBulan.toUpperCase()} ${tahun}`;
  ws1.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF065F46' } };
  ws1.getCell('A1').alignment = { horizontal: 'center' };
  ws1.addRow([]);

  const h1 = ws1.addRow([
    'Wilayah RT / RW 022',
    'S',
    'K',
    'D',
    'N',
    'D/S (%)',
    'Risiko Stunting',
    'Vitamin A',
    'PMT',
  ]);
  h1.eachCell((c) => {
    c.fill = headerFill;
    c.font = headerFont;
    c.alignment = { horizontal: 'center' };
    c.border = borderThin;
  });

  let tS = 0;
  let tK = 0;
  let tD = 0;
  let tN = 0;
  let tSt = 0;
  let tVit = 0;
  let tPmt = 0;

  rekapRows.forEach((r) => {
    tS += r.S;
    tK += r.K;
    tD += r.D;
    tN += r.N;
    tSt += r.stunting;
    tVit += r.vitA;
    tPmt += r.pmt;
    const row = ws1.addRow([
      `${r.rt} / RW 022`,
      r.S,
      r.K,
      r.D,
      r.N,
      `${r.ds}%`,
      r.stunting,
      r.vitA,
      r.pmt,
    ]);
    row.eachCell((c, idx) => {
      c.border = borderThin;
      c.alignment = { horizontal: idx === 1 ? 'left' : 'center' };
    });
  });

  const tDs = tS > 0 ? Math.round((tD / tS) * 100) : 0;
  const totRow = ws1.addRow(['TOTAL', tS, tK, tD, tN, `${tDs}%`, tSt, tVit, tPmt]);
  totRow.eachCell((c, idx) => {
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
    c.font = { bold: true, color: { argb: 'FF064E3B' } };
    c.border = borderThin;
    c.alignment = { horizontal: idx === 1 ? 'left' : 'center' };
  });

  ws1.columns = [
    { width: 24 },
    { width: 8 },
    { width: 8 },
    { width: 8 },
    { width: 8 },
    { width: 12 },
    { width: 16 },
    { width: 12 },
    { width: 10 },
  ];

  // Sheet 2: Data Sasaran
  const ws2 = wb.addWorksheet('Data Sasaran');
  const h2 = ws2.addRow([
    'NIK',
    'No. KK',
    'Nama Lengkap',
    'Kategori',
    'JK',
    'Tgl Lahir',
    'RT',
    'Alamat',
    'No. HP',
  ]);
  h2.eachCell((c) => {
    c.fill = headerFill;
    c.font = headerFont;
    c.border = borderThin;
  });
  filteredSasaran.forEach((s) => {
    const row = ws2.addRow([
      s.nik,
      s.kk,
      s.nama,
      s.kategori,
      s.jk,
      s.tglLahir,
      s.rt,
      s.alamat,
      s.hp || '-',
    ]);
    row.eachCell((c) => {
      c.border = borderThin;
    });
  });
  ws2.columns = [
    { width: 20 },
    { width: 20 },
    { width: 24 },
    { width: 16 },
    { width: 6 },
    { width: 14 },
    { width: 10 },
    { width: 22 },
    { width: 16 },
  ];

  // Sheet 3: Pelayanan 5 Langkah
  const ws3 = wb.addWorksheet('Pelayanan 5 Langkah');
  const h3 = ws3.addRow([
    'Tanggal',
    'Nama Sasaran',
    'RT',
    'BB (kg)',
    'TB (cm)',
    'Naik BB',
    'Status Gizi',
    'Rujukan',
    'Kader',
  ]);
  h3.eachCell((c) => {
    c.fill = headerFill;
    c.font = headerFont;
    c.border = borderThin;
  });
  filteredKunjungan.forEach((k) => {
    const s = allSasaran.find((x) => x.id === k.sasaranId);
    const row = ws3.addRow([
      k.tanggal,
      s ? s.nama : '-',
      s ? s.rt : k.rt,
      k.bb,
      k.tb,
      k.naikBB ? 'Ya' : 'Tidak',
      k.statusGizi,
      k.rujukan,
      k.kaderNama || '-',
    ]);
    row.eachCell((c) => {
      c.border = borderThin;
    });
  });
  ws3.columns = [
    { width: 14 },
    { width: 24 },
    { width: 10 },
    { width: 10 },
    { width: 10 },
    { width: 10 },
    { width: 24 },
    { width: 24 },
    { width: 18 },
  ];

  // Sheet 4: Data Imunisasi
  const ws4 = wb.addWorksheet('Data Imunisasi');
  const h4 = ws4.addRow([
    'Tanggal',
    'Nama Sasaran',
    'RT',
    'Jenis Vaksin',
    'Dosis',
    'No. Batch',
    'Petugas',
    'Status',
    'Berikutnya',
    'KIPI',
  ]);
  h4.eachCell((c) => {
    c.fill = headerFill;
    c.font = headerFont;
    c.border = borderThin;
  });
  imunisasiBulan.forEach((im) => {
    const row = ws4.addRow([
      im.tanggal,
      im.sasaranNama,
      im.rt,
      im.jenisVaksin,
      im.dosis,
      im.nomorBatch || '-',
      im.petugas,
      im.status,
      im.tglBerikutnya || '-',
      im.reaksiKipi || '-',
    ]);
    row.eachCell((c) => {
      c.border = borderThin;
    });
  });
  ws4.columns = [
    { width: 14 },
    { width: 24 },
    { width: 10 },
    { width: 22 },
    { width: 14 },
    { width: 16 },
    { width: 20 },
    { width: 16 },
    { width: 14 },
    { width: 22 },
  ];

  // Sheet 5: Jadwal Kegiatan
  const ws5 = wb.addWorksheet('Jadwal Kegiatan');
  const h5 = ws5.addRow([
    'Tanggal',
    'Jam',
    'Judul Kegiatan',
    'Kategori',
    'RT',
    'Lokasi',
    'Penanggung Jawab',
    'Status',
    'Catatan',
  ]);
  h5.eachCell((c) => {
    c.fill = headerFill;
    c.font = headerFont;
    c.border = borderThin;
  });
  jadwalBulan.forEach((j) => {
    const row = ws5.addRow([
      j.tanggal,
      `${j.waktuMulai}-${j.waktuSelesai}`,
      j.judul,
      j.kategori,
      j.rt,
      j.lokasi,
      j.penanggungJawab,
      j.status,
      j.catatan || '-',
    ]);
    row.eachCell((c) => {
      c.border = borderThin;
    });
  });
  ws5.columns = [
    { width: 14 },
    { width: 14 },
    { width: 30 },
    { width: 22 },
    { width: 12 },
    { width: 24 },
    { width: 20 },
    { width: 14 },
    { width: 28 },
  ];

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, `Laporan-SiPosyandu-Anggrek-Bulan-RW022-${tahun}-${bulan}.xlsx`);
}
