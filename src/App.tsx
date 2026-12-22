import {
  CalendarCheck,
  ClipboardCheck,
  CloudUpload,
  FileBarChart2,
  Heart,
  Home,
  LogOut,
  RotateCcw,
  Save,
  Upload,
  UserCheck,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { AuthGate } from './components/AuthGate';
import { DashboardView } from './components/DashboardView';
import { KaderDashboardView } from './components/KaderDashboardView';
import { KaderOnboardingModal } from './components/KaderOnboardingModal';
import { KaderView } from './components/KaderView';
import { LaporanView } from './components/LaporanView';
import { PelayananView } from './components/PelayananView';
import { ResetModal } from './components/ResetModal';
import { SasaranModal } from './components/SasaranModal';
import { SasaranView } from './components/SasaranView';
import { auth, googleProvider, testConnection } from './firebase';
import {
  batchImportToCloud,
  clearAllCloudDocs,
  createKaderCloud,
  createKunjunganCloud,
  deleteImunisasiCloud,
  deleteJadwalCloud,
  deleteKaderCloud,
  deleteKunjunganCloud,
  deleteSasaranCascadeCloud,
  saveImunisasiCloud,
  saveJadwalCloud,
  saveSasaranCloud,
  subscribeAllCollections,
  updateJadwalStatusCloud,
} from './services/firestoreService';
import {
  type Imunisasi,
  type Jadwal,
  type Kader,
  type Kunjungan,
  type RTCode,
  type RoleType,
  type Sasaran,
  type StatusJadwal,
  type TabId,
  type ToastItem,
} from './types';
import {
  downloadBackupAllJSON,
  downloadBackupRTJSON,
  parseBackupJSON,
} from './utils/export';
import {
  computeRekapRows,
  getFilteredRecords,
  loadStoredData,
  persistData,
} from './utils/storage';

const NAV_ITEMS: { id: TabId; label: string; mobileLabel: string }[] = [
  { id: 'dashboard', label: 'Dashboard & SKDN', mobileLabel: 'SKDN' },
  { id: 'panel-kader', label: 'Dashboard Kader', mobileLabel: 'Panel' },
  { id: 'sasaran', label: 'Data Sasaran Terpadu', mobileLabel: 'Sasaran' },
  { id: 'pelayanan', label: 'Pelayanan 5 Langkah', mobileLabel: 'Layanan' },
  { id: 'laporan', label: 'Laporan F1 / SIP', mobileLabel: 'Laporan' },
  { id: 'kader', label: 'Data Kader per RT', mobileLabel: 'Kader' },
];

function NavIcon({ id, className }: { id: TabId; className?: string }) {
  switch (id) {
    case 'dashboard':
      return <Home className={className} aria-hidden="true" />;
    case 'panel-kader':
      return <CalendarCheck className={className} aria-hidden="true" />;
    case 'sasaran':
      return <Users className={className} aria-hidden="true" />;
    case 'pelayanan':
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case 'laporan':
      return <FileBarChart2 className={className} aria-hidden="true" />;
    case 'kader':
      return <UserCheck className={className} aria-hidden="true" />;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [role, setRole] = useState<RoleType>('Kader Posyandu');
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  const [sasaranList, setSasaranList] = useState<Sasaran[]>([]);
  const [kunjunganList, setKunjunganList] = useState<Kunjungan[]>([]);
  const [kaderList, setKaderList] = useState<Kader[]>([]);
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [imunisasiList, setImunisasiList] = useState<Imunisasi[]>([]);
  const [syncReady, setSyncReady] = useState(false);
  const [kaderLoaded, setKaderLoaded] = useState(false);
  const [savingOnboarding, setSavingOnboarding] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState<string>('');
  const [localMigrationCount, setLocalMigrationCount] = useState<number>(0);

  const [activeKaderId, setActiveKaderId] = useState<string>('');
  const [filterRT, setFilterRT] = useState<RTCode | 'Semua'>('Semua');
  const [filterBulan, setFilterBulan] = useState<string>('12');
  const [filterTahun, setFilterTahun] = useState<string>('2026');

  const [isSasaranModalOpen, setIsSasaranModalOpen] = useState(false);
  const [editingSasaran, setEditingSasaran] = useState<Sasaran | null>(null);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [preselectedSasaranId, setPreselectedSasaranId] = useState('');

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [fatalSyncError, setFatalSyncError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasAutoSelectedKaderRef = useRef(false);

  if (fatalSyncError) {
    throw new Error(fatalSyncError);
  }

  const notify = useCallback(
    (message: string, type: 'success' | 'info' | 'error' = 'success') => {
      const id = `t${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3400);
    },
    [],
  );

  // Startup connectivity check + auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setSasaranList([]);
        setKunjunganList([]);
        setKaderList([]);
        setJadwalList([]);
        setImunisasiList([]);
        setSyncReady(false);
        setKaderLoaded(false);
        hasAutoSelectedKaderRef.current = false;
      }
    });
    return unsub;
  }, []);

  // Network online/offline listener
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Signed-in accounts operate strictly as Kader Posyandu (per-RT data), not Admin RW 022
  const isAdminUser = false;

  // Detect any legacy localStorage records for optional one-click migration
  useEffect(() => {
    if (!user) {
      setLocalMigrationCount(0);
      return;
    }
    const local = loadStoredData();
    const count =
      local.sasaranList.length + local.kunjunganList.length + local.kaderList.length;
    setLocalMigrationCount(count);
  }, [user]);

  // Subscribe to Firestore collections when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;
    const unsub = subscribeAllCollections(uid, isAdminUser, {
      onSasaran: (items) => {
        setSasaranList(items);
        setSyncReady(true);
      },
      onKunjungan: (items) => setKunjunganList(items),
      onKader: (items) => {
        setKaderList(items);
        setKaderLoaded(true);
      },
      onJadwal: (items) => setJadwalList(items),
      onImunisasi: (items) => setImunisasiList(items),
      onError: (err, path) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
          setFatalSyncError(`Akses ditolak pada koleksi "${path}": ${msg}`);
        } else {
          notify(`Gagal menyinkronkan data ${path}. Periksa koneksi internet.`, 'error');
        }
      },
    });
    return unsub;
  }, [authReady, user, isAdminUser, notify]);

  const ownKaderList = useMemo(
    () => (user ? kaderList.filter((k) => k.ownerId === user.uid) : []),
    [kaderList, user],
  );

  useEffect(() => {
    if (activeKaderId && !kaderList.some((k) => k.id === activeKaderId)) {
      setActiveKaderId('');
    }
  }, [activeKaderId, kaderList]);

  useEffect(() => {
    if (!kaderLoaded) return;
    if (ownKaderList.length === 0) {
      hasAutoSelectedKaderRef.current = false;
      return;
    }
    if (!hasAutoSelectedKaderRef.current && !activeKaderId) {
      const first = ownKaderList[0];
      hasAutoSelectedKaderRef.current = true;
      setActiveKaderId(first.id);
      setFilterRT(first.rt);
    }
  }, [kaderLoaded, ownKaderList, activeKaderId]);

  const activeKader = useMemo(
    () => (activeKaderId ? kaderList.find((k) => k.id === activeKaderId) || null : null),
    [activeKaderId, kaderList],
  );

  const { filteredSasaran, filteredKunjungan } = useMemo(
    () => getFilteredRecords(sasaranList, kunjunganList, filterRT, filterBulan, filterTahun),
    [sasaranList, kunjunganList, filterRT, filterBulan, filterTahun],
  );

  const rekapRows = useMemo(
    () => computeRekapRows(sasaranList, kunjunganList, filterRT, filterBulan, filterTahun),
    [sasaranList, kunjunganList, filterRT, filterBulan, filterTahun],
  );

  const markSavedNow = useCallback(() => {
    const jam = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setLastSavedLabel(`Sinkron ${jam}`);
  }, []);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
      notify('Berhasil masuk ke SiPosyandu Anggrek Bulan.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      setAuthError(
        msg.includes('popup-closed')
          ? 'Jendela login ditutup sebelum selesai. Silakan coba lagi.'
          : msg,
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setActiveKaderId('');
      setFilterRT('Semua');
      notify('Anda telah keluar dari akun.', 'info');
    } catch {
      notify('Gagal keluar dari akun.', 'error');
    }
  };

  const handleMigrateLocal = async () => {
    if (!user) return;
    const local = loadStoredData();
    try {
      await batchImportToCloud(user.uid, {
        sasaranList: local.sasaranList,
        kunjunganList: local.kunjunganList,
        kaderList: local.kaderList,
      });
      persistData([], [], []);
      setLocalMigrationCount(0);
      markSavedNow();
      notify('Data lokal berhasil dipindahkan ke database cloud!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengimpor data lokal.', 'error');
    }
  };

  const handleBackupAll = () => {
    downloadBackupAllJSON(sasaranList, kunjunganList, kaderList, jadwalList, imunisasiList);
    notify('File cadangan (.json) berhasil diunduh!');
  };

  const handleBackupRT = (rt: RTCode) => {
    const { sasaranCount, kunjunganCount } = downloadBackupRTJSON(rt, sasaranList, kunjunganList);
    notify(
      `Cadangan khusus ${rt} (${sasaranCount} sasaran, ${kunjunganCount} kunjungan) berhasil diunduh!`,
    );
  };

  const handleRestoreFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = String(e.target?.result || '');
        const parsed = parseBackupJSON(text);
        await batchImportToCloud(user.uid, {
          sasaranList: parsed.sasaranList,
          kunjunganList: parsed.kunjunganList,
          kaderList: parsed.kaderList ?? [],
        });
        markSavedNow();
        notify(
          `File cadangan berhasil diimpor ke cloud (${parsed.sasaranList.length} sasaran, ${parsed.kunjunganList.length} kunjungan).`,
        );
      } catch {
        notify('Format file cadangan tidak valid atau gagal diunggah ke cloud.', 'error');
      } finally {
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleSelectActiveKader = (id: string, goToSasaran = false) => {
    setActiveKaderId(id);
    const kd = id ? kaderList.find((k) => k.id === id) || null : null;
    setFilterRT(kd ? kd.rt : 'Semua');
    if (kd) {
      notify(`Mode Kader Aktif: ${kd.nama} — menampilkan warga ${kd.rt} / RW 022.`, 'info');
      if (goToSasaran) setActiveTab('sasaran');
    } else {
      notify('Kembali ke Mode Umum (Semua RT 01 - 09).', 'info');
    }
  };

  // ==================== CRUD Handlers (Cloud Firestore) ====================
  const handleSaveSasaran = async (record: Sasaran, isEdit: boolean) => {
    if (!user) return;
    try {
      await saveSasaranCloud(user.uid, record, isEdit);
      setIsSasaranModalOpen(false);
      setEditingSasaran(null);
      markSavedNow();
      notify(
        isEdit
          ? `Data "${record.nama}" berhasil diperbarui di cloud!`
          : `Sasaran "${record.nama}" berhasil disimpan ke cloud!`,
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan sasaran.', 'error');
    }
  };

  const handleDeleteSasaran = async (id: string) => {
    const target = sasaranList.find((x) => x.id === id);
    if (!target) return;
    const relK = kunjunganList.filter((k) => k.sasaranId === id).map((k) => k.id);
    const relI = imunisasiList.filter((im) => im.sasaranId === id).map((im) => im.id);
    try {
      await deleteSasaranCascadeCloud(id, relK, relI);
      markSavedNow();
      notify(`Sasaran "${target.nama}" berhasil dihapus dari cloud.`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus sasaran.', 'error');
    }
  };

  const handleAddKunjungan = async (kunjungan: Kunjungan) => {
    if (!user) return;
    try {
      await createKunjunganCloud(user.uid, kunjungan);
      markSavedNow();
      notify('Data pelayanan 5 langkah berhasil disimpan ke cloud!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan kunjungan.', 'error');
    }
  };

  const handleDeleteKunjungan = async (id: string) => {
    try {
      await deleteKunjunganCloud(id);
      markSavedNow();
      notify('Riwayat kunjungan berhasil dihapus.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus kunjungan.', 'error');
    }
  };

  const handleAddKader = async (kader: Kader) => {
    if (!user) return;
    try {
      await createKaderCloud(user.uid, kader);
      markSavedNow();
      notify(`Kader "${kader.nama}" (${kader.rt}) berhasil disimpan ke cloud!`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan kader.', 'error');
    }
  };

  const handleOnboardingSubmit = async (kader: Kader) => {
    if (!user) return;
    setSavingOnboarding(true);
    try {
      await createKaderCloud(user.uid, kader);
      hasAutoSelectedKaderRef.current = true;
      setActiveKaderId(kader.id);
      setFilterRT(kader.rt);
      markSavedNow();
      notify(`Data kader "${kader.nama}" (${kader.rt}) tersimpan. Silakan mulai pendataan.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan data kader.', 'error');
    } finally {
      setSavingOnboarding(false);
    }
  };

  const handleDeleteKader = async (id: string) => {
    const kd = kaderList.find((x) => x.id === id);
    if (!kd) return;
    try {
      await deleteKaderCloud(id);
      if (activeKaderId === id) {
        setActiveKaderId('');
        setFilterRT('Semua');
      }
      markSavedNow();
      notify(`Data kader "${kd.nama}" dihapus.`, 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus kader.', 'error');
    }
  };

  const handleSaveJadwal = async (record: Jadwal, isEdit: boolean) => {
    if (!user) return;
    try {
      await saveJadwalCloud(user.uid, record, isEdit);
      markSavedNow();
      notify(
        isEdit
          ? `Jadwal "${record.judul}" berhasil diperbarui!`
          : `Jadwal "${record.judul}" berhasil ditambahkan!`,
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan jadwal.', 'error');
    }
  };

  const handleUpdateJadwalStatus = async (id: string, status: StatusJadwal) => {
    try {
      await updateJadwalStatusCloud(id, status);
      markSavedNow();
      notify(`Status jadwal diperbarui menjadi "${status}".`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengubah status jadwal.', 'error');
    }
  };

  const handleDeleteJadwal = async (id: string) => {
    try {
      await deleteJadwalCloud(id);
      markSavedNow();
      notify('Jadwal kegiatan berhasil dihapus.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus jadwal.', 'error');
    }
  };

  const handleSaveImunisasi = async (record: Imunisasi, isEdit: boolean) => {
    if (!user) return;
    try {
      await saveImunisasiCloud(user.uid, record, isEdit);
      markSavedNow();
      notify(
        isEdit
          ? `Data imunisasi "${record.sasaranNama}" diperbarui!`
          : `Imunisasi ${record.jenisVaksin} untuk "${record.sasaranNama}" berhasil disimpan!`,
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan data imunisasi.', 'error');
    }
  };

  const handleDeleteImunisasi = async (id: string) => {
    try {
      await deleteImunisasiCloud(id);
      markSavedNow();
      notify('Data imunisasi berhasil dihapus.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus data imunisasi.', 'error');
    }
  };

  const handleExecuteReset = async () => {
    try {
      await clearAllCloudDocs({
        sasaranIds: sasaranList.map((s) => s.id),
        kunjunganIds: kunjunganList.map((k) => k.id),
        kaderIds: kaderList.map((kd) => kd.id),
        jadwalIds: jadwalList.map((j) => j.id),
        imunisasiIds: imunisasiList.map((im) => im.id),
      });
      setActiveKaderId('');
      setFilterRT('Semua');
      setIsResetModalOpen(false);
      markSavedNow();
      notify('Seluruh data Posyandu di cloud berhasil dikosongkan.', 'info');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal mengosongkan data.', 'error');
    }
  };

  const handleQuickLayanan = (id: string) => {
    setPreselectedSasaranId(id);
    setActiveTab('pelayanan');
  };

  const handleOpenAddSasaran = () => {
    setEditingSasaran(null);
    setIsSasaranModalOpen(true);
  };

  const handleEditSasaran = (s: Sasaran) => {
    setEditingSasaran(s);
    setIsSasaranModalOpen(true);
  };

  const handleOpenPrintReport = () => {
    setActiveTab('laporan');
    setTimeout(() => {
      window.print();
    }, 250);
  };

  // Show Google Sign-In gate when unauthenticated
  if (!authReady || !user) {
    return (
      <AuthGate
        loading={!authReady}
        signingIn={signingIn}
        errorMessage={authError}
        onSignIn={handleSignIn}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-800">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleRestoreFile}
        className="hidden"
      />

      {/* Toast Container */}
      <div
        className="fixed top-4 right-4 z-50 flex flex-col gap-2 no-print pointer-events-none max-w-sm"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`text-white px-4 py-3 rounded-lg shadow-lg text-xs font-semibold pointer-events-auto transition-all ${
              t.type === 'error'
                ? 'bg-rose-600'
                : t.type === 'info'
                  ? 'bg-slate-800'
                  : 'bg-emerald-700'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>

      {/* Desktop Sidebar */}
      <aside className="no-print hidden md:flex md:flex-col md:w-64 lg:w-72 bg-emerald-950 text-white min-h-screen sticky top-0 h-screen shrink-0 z-30">
        <div className="p-6 border-b border-emerald-900 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-sm leading-tight tracking-tight text-white">
              SiPosyandu Anggrek Bulan
            </h1>
            <p className="text-[11px] text-emerald-200 font-medium mt-0.5 truncate">
              RW 022 Bumi Pesona Asri, Jelegong
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Menu Utama">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-800 text-white font-semibold'
                    : 'text-emerald-100/90 hover:bg-emerald-900 hover:text-white font-medium'
                }`}
              >
                <NavIcon id={item.id} className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-emerald-900 space-y-3">
          <div className="text-xs px-1">
            <div className="text-emerald-100 font-semibold truncate">
              {activeKader?.nama || user.displayName || 'Kader Posyandu'}
            </div>
            <div className="text-[11px] text-emerald-300 truncate font-mono tabular-nums">
              {activeKader
                ? `Kader ${activeKader.rt}${activeKader.hp ? ` · ${activeKader.hp}` : ''}`
                : 'Kader Posyandu'}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleBackupAll}
              className="py-2 px-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-[11px] font-semibold text-white transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              title="Unduh cadangan data ke file .json"
            >
              <Save className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Backup JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-2 px-2.5 rounded-lg bg-sky-700 hover:bg-sky-600 text-[11px] font-semibold text-white transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
              title="Impor file .json ke database cloud"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Impor JSON
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsResetModalOpen(true)}
            className="w-full py-2 px-3 rounded-lg bg-emerald-900 hover:bg-rose-700 text-xs font-semibold text-emerald-100 hover:text-white transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Kosongkan Data Cloud
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full py-2 px-3 rounded-lg bg-emerald-900/60 hover:bg-emerald-800 text-xs font-medium text-emerald-200 hover:text-white transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* Top Header */}
        <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-20 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="md:hidden w-9 h-9 rounded-lg bg-emerald-700 flex items-center justify-center text-white shrink-0">
              <Heart className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
                SiPosyandu Anggrek Bulan - RW 022 Bumi Pesona Asri
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Desa Jelegong, Kec. Rancaekek, Kab. Bandung · Cloud Firestore
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            {lastSavedLabel && (
              <span className="hidden lg:inline text-[11px] text-slate-500 font-medium tabular-nums whitespace-nowrap">
                {lastSavedLabel}
              </span>
            )}

            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                isOnline ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {isOnline ? (
                <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {isOnline ? (syncReady ? 'Cloud Aktif' : 'Menyinkron...') : 'Offline'}
            </span>

            <select
              aria-label="Pilih Peran"
              value={role}
              onChange={(e) => {
                const next = e.target.value as RoleType;
                setRole(next);
                notify(`Beralih tampilan ke peran: ${next}`, 'info');
              }}
              className="bg-slate-50 text-xs font-semibold text-slate-700 rounded-lg px-2.5 py-1.5 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
            >
              <option value="Kader Posyandu">Kader Posyandu</option>
              <option value="Bidan Desa">Bidan Desa Jelegong</option>
              <option value="Admin RW 022 / Puskesmas">Admin RW 022 / Puskesmas</option>
            </select>

            <select
              aria-label="Pilih Kader Aktif"
              value={activeKaderId}
              onChange={(e) => handleSelectActiveKader(e.target.value, false)}
              className="bg-emerald-50 text-xs font-semibold text-emerald-900 rounded-lg px-2.5 py-1.5 border border-emerald-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer"
            >
              <option value="">Semua RT (Mode Umum)</option>
              {kaderList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama} ({k.rt})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSignOut}
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap"
              title="Keluar Akun"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </header>

        {/* Optional Local Data Migration Banner */}
        {localMigrationCount > 0 && (
          <div className="no-print mx-4 sm:mx-6 mt-4 bg-sky-50 border border-sky-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-sky-900">
              Ditemukan <strong className="tabular-nums">{localMigrationCount}</strong> data lama di
              browser ini. Ingin memindahkannya ke database cloud Firestore?
            </div>
            <button
              type="button"
              onClick={handleMigrateLocal}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <CloudUpload className="w-3.5 h-3.5" aria-hidden="true" />
              Impor Data Lokal ke Cloud
            </button>
          </div>
        )}

        {/* Main Dynamic Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {!syncReady && isOnline ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <div className="text-sm font-bold text-slate-800">
                Memuat data dari database cloud...
              </div>
              <p className="text-xs text-slate-500">
                Menyinkronkan data balita, ibu hamil, jadwal, imunisasi, dan penimbangan.
              </p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  filterRT={filterRT}
                  filterBulan={filterBulan}
                  filterTahun={filterTahun}
                  onChangeFilterRT={setFilterRT}
                  onChangeFilterBulan={setFilterBulan}
                  onChangeFilterTahun={setFilterTahun}
                  filteredSasaran={filteredSasaran}
                  filteredKunjungan={filteredKunjungan}
                  allSasaran={sasaranList}
                  onOpenAddSasaran={handleOpenAddSasaran}
                  onQuickLayanan={handleQuickLayanan}
                />
              )}

              {activeTab === 'panel-kader' && (
                <KaderDashboardView
                  sasaranList={sasaranList}
                  jadwalList={jadwalList}
                  imunisasiList={imunisasiList}
                  activeKader={activeKader}
                  isAdminUser={isAdminUser}
                  filterBulan={filterBulan}
                  filterTahun={filterTahun}
                  onChangeFilterBulan={setFilterBulan}
                  onChangeFilterTahun={setFilterTahun}
                  onSaveJadwal={handleSaveJadwal}
                  onUpdateJadwalStatus={handleUpdateJadwalStatus}
                  onDeleteJadwal={handleDeleteJadwal}
                  onSaveImunisasi={handleSaveImunisasi}
                  onDeleteImunisasi={handleDeleteImunisasi}
                  onOpenPrintReport={handleOpenPrintReport}
                  onOpenAddSasaran={handleOpenAddSasaran}
                  onNotify={notify}
                />
              )}

              {activeTab === 'sasaran' && (
                <SasaranView
                  sasaranList={sasaranList}
                  activeKader={activeKader}
                  onOpenAddModal={handleOpenAddSasaran}
                  onEditSasaran={handleEditSasaran}
                  onQuickLayanan={handleQuickLayanan}
                  onDeleteSasaran={handleDeleteSasaran}
                />
              )}

              {activeTab === 'pelayanan' && (
                <PelayananView
                  sasaranList={sasaranList}
                  kunjunganList={kunjunganList}
                  activeKader={activeKader}
                  preselectedSasaranId={preselectedSasaranId}
                  onClearPreselected={() => setPreselectedSasaranId('')}
                  onAddKunjungan={handleAddKunjungan}
                  onDeleteKunjungan={handleDeleteKunjungan}
                  onNotify={notify}
                />
              )}

              {activeTab === 'laporan' && (
                <LaporanView
                  rekapRows={rekapRows}
                  filteredSasaran={filteredSasaran}
                  filteredKunjungan={filteredKunjungan}
                  allSasaran={sasaranList}
                  jadwalList={jadwalList}
                  imunisasiList={imunisasiList}
                  bulan={filterBulan}
                  tahun={filterTahun}
                  onNotify={notify}
                />
              )}

              {activeTab === 'kader' && (
                <KaderView
                  kaderList={kaderList}
                  onAddKader={handleAddKader}
                  onDeleteKader={handleDeleteKader}
                  onStartPendataan={(id) => handleSelectActiveKader(id, true)}
                  onBackupRT={handleBackupRT}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="no-print md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-1 py-1.5 flex items-center justify-around z-40 overflow-x-auto"
        aria-label="Navigasi Mobile"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 py-1.5 px-2 rounded-lg text-[10px] transition-colors whitespace-nowrap ${
                active ? 'text-emerald-800 font-bold' : 'text-slate-500 font-medium'
              }`}
            >
              <NavIcon id={item.id} className="w-4 h-4" />
              {item.mobileLabel}
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <SasaranModal
        isOpen={isSasaranModalOpen}
        editingSasaran={editingSasaran}
        defaultRT={activeKader ? activeKader.rt : 'RT 01'}
        existingNIKs={sasaranList.map((s) => s.nik)}
        onClose={() => {
          setIsSasaranModalOpen(false);
          setEditingSasaran(null);
        }}
        onSave={handleSaveSasaran}
        onNotify={notify}
      />

      <ResetModal
        isOpen={isResetModalOpen}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={handleExecuteReset}
      />

      <KaderOnboardingModal
        isOpen={kaderLoaded && ownKaderList.length === 0}
        defaultName={user.displayName || ''}
        userEmail={user.email || ''}
        saving={savingOnboarding}
        onSubmit={handleOnboardingSubmit}
        onSignOut={handleSignOut}
      />
    </div>
  );
}
