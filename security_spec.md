# Security Specification — SiPosyandu Anggrek Bulan RW 022

## 1. Data Invariants
1. Every document in `sasaran`, `kunjungan`, `kader`, `jadwal`, and `imunisasi` requires an authenticated, email-verified Firebase user (`request.auth != null && request.auth.token.email_verified == true`).
2. Every document stores an immutable `ownerId` strictly matching `request.auth.uid` on creation.
3. Reads, list queries, updates, and deletes are strictly limited to the document owner (`resource.data.ownerId == request.auth.uid`) or a verified admin (`isAdmin()`).
4. `kunjungan` and `imunisasi` documents cannot be orphaned on creation: `sasaranId` must point to an existing `/sasaran/{sasaranId}` document owned by the same user (or created by an admin).
5. PII fields (`nik`, `kk`, `alamat`, `hp`) in `sasaran` and `kader` are never exposed via blanket `isSignedIn()` reads or list queries.
6. All string fields enforce explicit min/max length bounds; `nik`/`kk` must match `^\d{16}$`; dates must match `^\d{4}-\d{2}-\d{2}$`; document IDs must match `^[a-zA-Z0-9_\-]+$`.
7. Timestamps (`createdAt`, `updatedAt`) are strictly bound to `request.time`.
8. `jadwal` records reaching terminal statuses (`Selesai` or `Dibatalkan`) cannot be modified by non-admin users.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Write**: `POST /sasaran/s1` without `request.auth` token.
2. **Unverified Admin Email Spoof**: `GET /sasaran/s1` with `email: "el.property76@gmail.com"` and `email_verified: false`.
3. **Owner Spoofing on Create**: `POST /sasaran/s2` with `ownerId: "victim-uid"` by `attacker-uid`.
4. **Shadow / Ghost Field Injection**: `POST /kader/kd1` containing all required fields plus `isAdmin: true`.
5. **Cross-Tenant List Scraping**: `LIST /sasaran` querying documents where `ownerId != request.auth.uid`.
6. **ID Poisoning Attack**: `POST /sasaran/<1500-char-invalid-id>` violating `isValidId()`.
7. **NIK/KK Format Tampering**: `POST /sasaran/s3` with `nik: "12345"` (not 16 digits).
8. **Orphaned Kunjungan Record**: `POST /kunjungan/k1` with `sasaranId: "non-existent-id"`.
9. **Cross-Owner Kunjungan Reference**: `POST /kunjungan/k2` referencing a `sasaranId` owned by another user.
10. **Immutable Field Modification**: `UPDATE /sasaran/s1` attempting to alter `ownerId` or `createdAt`.
11. **Value Poisoning on Update**: `UPDATE /kunjungan/k1` setting `bb: -5` or `bb: "heavy"`.
12. **Terminal State Bypass**: `UPDATE /jadwal/j1` (currently `status: "Selesai"`) changing `status` back to `"Terjadwal"` as a non-admin user.
