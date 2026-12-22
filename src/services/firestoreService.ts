import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  type Imunisasi,
  type Jadwal,
  type Kader,
  type Kunjungan,
  type Sasaran,
} from '../types';
import { OperationType, db, handleFirestoreError } from '../firebase';

const MAX_LIST_LIMIT = 500;

export function isAdminEmail(email?: string | null, verified?: boolean): boolean {
  return Boolean(verified && email && email.toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

function buildScopedQuery(
  collectionName: string,
  uid: string,
  isAdminUser: boolean,
) {
  const colRef = collection(db, collectionName);
  if (isAdminUser) {
    return query(colRef, limit(MAX_LIST_LIMIT));
  }
  return query(colRef, where('ownerId', '==', uid), limit(MAX_LIST_LIMIT));
}

function safeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '');
  return cleaned.length > 0 && cleaned.length <= 128
    ? cleaned
    : `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function clamp(str: string, maxLen: number): string {
  return String(str ?? '').trim().slice(0, maxLen);
}

// ==================== Subscriptions ====================
export function subscribeAllCollections(
  uid: string,
  isAdminUser: boolean,
  handlers: {
    onSasaran: (items: Sasaran[]) => void;
    onKunjungan: (items: Kunjungan[]) => void;
    onKader: (items: Kader[]) => void;
    onJadwal: (items: Jadwal[]) => void;
    onImunisasi: (items: Imunisasi[]) => void;
    onError: (err: unknown, path: string) => void;
  },
): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      buildScopedQuery('sasaran', uid, isAdminUser),
      (snap) => {
        const rows = snap.docs.map((d) => ({ ...(d.data() as Sasaran), id: d.id }));
        rows.sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
        handlers.onSasaran(rows);
      },
      (err) => handlers.onError(err, 'sasaran'),
    ),
  );

  unsubs.push(
    onSnapshot(
      buildScopedQuery('kunjungan', uid, isAdminUser),
      (snap) => {
        const rows = snap.docs.map((d) => ({ ...(d.data() as Kunjungan), id: d.id }));
        rows.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
        handlers.onKunjungan(rows);
      },
      (err) => handlers.onError(err, 'kunjungan'),
    ),
  );

  unsubs.push(
    onSnapshot(
      buildScopedQuery('kader', uid, isAdminUser),
      (snap) => {
        const rows = snap.docs.map((d) => ({ ...(d.data() as Kader), id: d.id }));
        rows.sort((a, b) => a.rt.localeCompare(b.rt) || a.nama.localeCompare(b.nama, 'id'));
        handlers.onKader(rows);
      },
      (err) => handlers.onError(err, 'kader'),
    ),
  );

  unsubs.push(
    onSnapshot(
      buildScopedQuery('jadwal', uid, isAdminUser),
      (snap) => {
        const rows = snap.docs.map((d) => ({ ...(d.data() as Jadwal), id: d.id }));
        rows.sort((a, b) => b.tanggal.localeCompare(a.tanggal) || a.waktuMulai.localeCompare(b.waktuMulai));
        handlers.onJadwal(rows);
      },
      (err) => handlers.onError(err, 'jadwal'),
    ),
  );

  unsubs.push(
    onSnapshot(
      buildScopedQuery('imunisasi', uid, isAdminUser),
      (snap) => {
        const rows = snap.docs.map((d) => ({ ...(d.data() as Imunisasi), id: d.id }));
        rows.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
        handlers.onImunisasi(rows);
      },
      (err) => handlers.onError(err, 'imunisasi'),
    ),
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

// ==================== Sasaran CRUD ====================
export async function saveSasaranCloud(uid: string, record: Sasaran, isEdit: boolean): Promise<void> {
  const id = safeId(record.id);
  const path = `sasaran/${id}`;
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'sasaran', id), {
        nik: clamp(record.nik, 16),
        kk: clamp(record.kk, 16),
        nama: clamp(record.nama, 120),
        tglLahir: clamp(record.tglLahir, 10),
        jk: record.jk,
        kategori: record.kategori,
        rt: record.rt,
        alamat: clamp(record.alamat, 200),
        hp: clamp(record.hp, 25),
        kms: Boolean(record.kms),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'sasaran', id), {
        ownerId: uid,
        nik: clamp(record.nik, 16),
        kk: clamp(record.kk, 16),
        nama: clamp(record.nama, 120),
        tglLahir: clamp(record.tglLahir, 10),
        jk: record.jk,
        kategori: record.kategori,
        rt: record.rt,
        alamat: clamp(record.alamat, 200),
        hp: clamp(record.hp, 25),
        kms: Boolean(record.kms),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteSasaranCascadeCloud(
  sasaranId: string,
  relatedKunjunganIds: string[],
  relatedImunisasiIds: string[],
): Promise<void> {
  const id = safeId(sasaranId);
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'sasaran', id));
    relatedKunjunganIds.forEach((kid) => batch.delete(doc(db, 'kunjungan', safeId(kid))));
    relatedImunisasiIds.forEach((iid) => batch.delete(doc(db, 'imunisasi', safeId(iid))));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `sasaran/${id}`);
  }
}

// ==================== Kunjungan CRUD ====================
export async function createKunjunganCloud(uid: string, record: Kunjungan): Promise<void> {
  const id = safeId(record.id);
  const path = `kunjungan/${id}`;
  try {
    await setDoc(doc(db, 'kunjungan', id), {
      ownerId: uid,
      sasaranId: safeId(record.sasaranId),
      rt: record.rt,
      tanggal: clamp(record.tanggal, 10),
      bb: Number(record.bb),
      tb: Number(record.tb),
      lk: clamp(record.lk || '-', 20) || '-',
      lila: clamp(record.lila || '-', 20) || '-',
      td: clamp(record.td || '-', 30) || '-',
      naikBB: Boolean(record.naikBB),
      statusGizi: clamp(record.statusGizi, 60),
      level: record.level,
      pmt: Boolean(record.pmt),
      penyuluhan: clamp(record.penyuluhan, 250),
      vitA: Boolean(record.vitA),
      obatCacing: Boolean(record.obatCacing),
      ttd: Boolean(record.ttd),
      imunisasi: clamp(record.imunisasi, 120),
      rujukan: record.rujukan,
      kaderNama: clamp(record.kaderNama || 'Kader Posyandu', 100) || 'Kader Posyandu',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteKunjunganCloud(id: string): Promise<void> {
  const docId = safeId(id);
  try {
    await deleteDoc(doc(db, 'kunjungan', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `kunjungan/${docId}`);
  }
}

// ==================== Kader CRUD ====================
export async function createKaderCloud(uid: string, record: Kader): Promise<void> {
  const id = safeId(record.id);
  const path = `kader/${id}`;
  try {
    await setDoc(doc(db, 'kader', id), {
      ownerId: uid,
      nama: clamp(record.nama, 100),
      rt: record.rt,
      jabatan: record.jabatan,
      hp: clamp(record.hp, 25),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteKaderCloud(id: string): Promise<void> {
  const docId = safeId(id);
  try {
    await deleteDoc(doc(db, 'kader', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `kader/${docId}`);
  }
}

// ==================== Jadwal Kegiatan Bulanan CRUD ====================
export async function saveJadwalCloud(uid: string, record: Jadwal, isEdit: boolean): Promise<void> {
  const id = safeId(record.id);
  const path = `jadwal/${id}`;
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'jadwal', id), {
        judul: clamp(record.judul, 120),
        kategori: record.kategori,
        tanggal: clamp(record.tanggal, 10),
        waktuMulai: clamp(record.waktuMulai, 5),
        waktuSelesai: clamp(record.waktuSelesai, 5),
        lokasi: clamp(record.lokasi, 150),
        rt: record.rt,
        penanggungJawab: clamp(record.penanggungJawab, 100),
        catatan: clamp(record.catatan, 300),
        status: record.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'jadwal', id), {
        ownerId: uid,
        judul: clamp(record.judul, 120),
        kategori: record.kategori,
        tanggal: clamp(record.tanggal, 10),
        waktuMulai: clamp(record.waktuMulai, 5),
        waktuSelesai: clamp(record.waktuSelesai, 5),
        lokasi: clamp(record.lokasi, 150),
        rt: record.rt,
        penanggungJawab: clamp(record.penanggungJawab, 100),
        catatan: clamp(record.catatan, 300),
        status: record.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function updateJadwalStatusCloud(id: string, status: Jadwal['status']): Promise<void> {
  const docId = safeId(id);
  try {
    await updateDoc(doc(db, 'jadwal', docId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `jadwal/${docId}`);
  }
}

export async function deleteJadwalCloud(id: string): Promise<void> {
  const docId = safeId(id);
  try {
    await deleteDoc(doc(db, 'jadwal', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `jadwal/${docId}`);
  }
}

// ==================== Imunisasi CRUD ====================
export async function saveImunisasiCloud(
  uid: string,
  record: Imunisasi,
  isEdit: boolean,
): Promise<void> {
  const id = safeId(record.id);
  const path = `imunisasi/${id}`;
  try {
    if (isEdit) {
      await updateDoc(doc(db, 'imunisasi', id), {
        sasaranNama: clamp(record.sasaranNama, 120),
        rt: record.rt,
        jenisVaksin: clamp(record.jenisVaksin, 80),
        dosis: clamp(record.dosis, 40),
        tanggal: clamp(record.tanggal, 10),
        petugas: clamp(record.petugas, 100),
        nomorBatch: clamp(record.nomorBatch, 50),
        tglBerikutnya: clamp(record.tglBerikutnya, 10),
        reaksiKipi: clamp(record.reaksiKipi, 200),
        status: record.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'imunisasi', id), {
        ownerId: uid,
        sasaranId: safeId(record.sasaranId),
        sasaranNama: clamp(record.sasaranNama, 120),
        rt: record.rt,
        jenisVaksin: clamp(record.jenisVaksin, 80),
        dosis: clamp(record.dosis, 40),
        tanggal: clamp(record.tanggal, 10),
        petugas: clamp(record.petugas, 100),
        nomorBatch: clamp(record.nomorBatch, 50),
        tglBerikutnya: clamp(record.tglBerikutnya, 10),
        reaksiKipi: clamp(record.reaksiKipi, 200),
        status: record.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteImunisasiCloud(id: string): Promise<void> {
  const docId = safeId(id);
  try {
    await deleteDoc(doc(db, 'imunisasi', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `imunisasi/${docId}`);
  }
}

// ==================== Batch Import / Reset ====================
export async function batchImportToCloud(
  uid: string,
  payload: {
    sasaranList: Sasaran[];
    kunjunganList: Kunjungan[];
    kaderList: Kader[];
  },
): Promise<void> {
  // Commit sasaran first so kunjungan parent existence checks pass cleanly
  const sasaranBatch = writeBatch(db);
  payload.sasaranList.slice(0, 200).forEach((s) => {
    const id = safeId(s.id);
    sasaranBatch.set(doc(db, 'sasaran', id), {
      ownerId: uid,
      nik: clamp(s.nik, 16),
      kk: clamp(s.kk, 16),
      nama: clamp(s.nama, 120),
      tglLahir: clamp(s.tglLahir, 10),
      jk: s.jk,
      kategori: s.kategori,
      rt: s.rt,
      alamat: clamp(s.alamat, 200),
      hp: clamp(s.hp, 25),
      kms: Boolean(s.kms),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    if (payload.sasaranList.length > 0) {
      await sasaranBatch.commit();
    }

    const otherBatch = writeBatch(db);
    payload.kunjunganList.slice(0, 200).forEach((k) => {
      const id = safeId(k.id);
      otherBatch.set(doc(db, 'kunjungan', id), {
        ownerId: uid,
        sasaranId: safeId(k.sasaranId),
        rt: k.rt,
        tanggal: clamp(k.tanggal, 10),
        bb: Number(k.bb),
        tb: Number(k.tb),
        lk: clamp(k.lk || '-', 20) || '-',
        lila: clamp(k.lila || '-', 20) || '-',
        td: clamp(k.td || '-', 30) || '-',
        naikBB: Boolean(k.naikBB),
        statusGizi: clamp(k.statusGizi, 60),
        level: k.level,
        pmt: Boolean(k.pmt),
        penyuluhan: clamp(k.penyuluhan, 250),
        vitA: Boolean(k.vitA),
        obatCacing: Boolean(k.obatCacing),
        ttd: Boolean(k.ttd),
        imunisasi: clamp(k.imunisasi, 120),
        rujukan: k.rujukan,
        kaderNama: clamp(k.kaderNama || 'Kader Posyandu', 100) || 'Kader Posyandu',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    payload.kaderList.slice(0, 50).forEach((kd) => {
      const id = safeId(kd.id);
      otherBatch.set(doc(db, 'kader', id), {
        ownerId: uid,
        nama: clamp(kd.nama, 100),
        rt: kd.rt,
        jabatan: kd.jabatan,
        hp: clamp(kd.hp, 25),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    if (payload.kunjunganList.length > 0 || payload.kaderList.length > 0) {
      await otherBatch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-import');
  }
}

export async function clearAllCloudDocs(lists: {
  sasaranIds: string[];
  kunjunganIds: string[];
  kaderIds: string[];
  jadwalIds: string[];
  imunisasiIds: string[];
}): Promise<void> {
  const refs: { col: string; id: string }[] = [
    ...lists.kunjunganIds.map((id) => ({ col: 'kunjungan', id })),
    ...lists.imunisasiIds.map((id) => ({ col: 'imunisasi', id })),
    ...lists.jadwalIds.map((id) => ({ col: 'jadwal', id })),
    ...lists.kaderIds.map((id) => ({ col: 'kader', id })),
    ...lists.sasaranIds.map((id) => ({ col: 'sasaran', id })),
  ];

  try {
    for (let i = 0; i < refs.length; i += 400) {
      const batch = writeBatch(db);
      refs.slice(i, i + 400).forEach(({ col, id }) => {
        batch.delete(doc(db, col, safeId(id)));
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'reset-all');
  }
}
