# Frontend Integration Guide: Announcements API (`general` & `snbp`)

Dokumentasi ini ditujukan untuk frontend pada subdomain **Announcement** (`announcement.himaifubsismi.or.id` / `ANNOUNCEMENT_BASE_URL`) berdasarkan [AnnouncementController.php](file:///Volumes/Macintosh%20HD%20-%20Data/Development/HIMAIF/website-hima-if-ubsi-sukabumi-be/app/Http/Controllers/Api/AnnouncementController.php).

---

## Konsep 2 Tipe Pengumuman

Setiap pengumuman memiliki field `type`:
1. **`general`** — Pengumuman biasa berbasis Rich Text (`content` HTML). Frontend cukup merender judul, tanggal, dan `content`.
2. **`snbp`** — Pengumuman cek hasil / seleksi ala SNBP:
   - Mendukung **countdown** sebelum `opens_at` (`is_open === false`).
   - Menampilkan **form input identifier** menggunakan `identifier_label` (mis. `"NIM"`, `"Nomor Peserta"`) dan `identifier_placeholder`.
   - Submit form memanggil `POST /api/announcements/{slug}/check` untuk melihat hasil peserta (`passed` / `failed` / `info`) atau pesan tidak ditemukan (`not_found_title` & `not_found_message`).

---

## 1. List Pengumuman

`GET /api/announcements`

- **Auth:** Public
- **Rate Limit:** 60 request/menit
- **Query Params:**
  - `type` (optional): `"general"` atau `"snbp"`
  - `search` / `q` (optional): Pencarian pada `title` dan `content`
  - `per_page` (optional, default `15`, maksimal `50`)
  - `cursor` (optional): Cursor pagination

**Success Response (`200 OK`):**
```json
{
  "data": [
    {
      "id": "uuid-announcement",
      "type": "snbp",
      "title": "Pengumuman Kelulusan Oprec HIMAIF 2026",
      "slug": "pengumuman-kelulusan-oprec-himaif-2026",
      "shortlink": "oprec-2026",
      "opens_at": "2026-12-10T12:00:00.000000Z",
      "closes_at": null,
      "is_open": false,
      "published_at": "2026-12-06T14:00:00.000000Z",
      "created_at": "2026-12-06T14:00:00.000000Z",
      "updated_at": "2026-12-06T14:00:00.000000Z"
    }
  ],
  "path": "https://console.himaifubsismi.or.id/api/announcements",
  "per_page": 15,
  "next_cursor": null,
  "next_page_url": null,
  "prev_cursor": null,
  "prev_page_url": null
}
```

---

## 2. Detail Pengumuman

`GET /api/announcements/{slug}`

- **Auth:** Public
- **Rate Limit:** 60 request/menit

**Success Response (`200 OK`):**
```json
{
  "announcement": {
    "id": "uuid-announcement",
    "type": "snbp",
    "title": "Pengumuman Kelulusan Oprec HIMAIF 2026",
    "slug": "pengumuman-kelulusan-oprec-himaif-2026",
    "shortlink": "oprec-2026",
    "opens_at": "2026-12-10T12:00:00.000000Z",
    "closes_at": null,
    "is_open": true,
    "published_at": "2026-12-06T14:00:00.000000Z",
    "created_at": "2026-12-06T14:00:00.000000Z",
    "updated_at": "2026-12-06T14:00:00.000000Z",
    "content": "<p>Silakan masukkan NIM Anda untuk melihat hasil seleksi.</p>",
    "identifier_label": "NIM",
    "identifier_placeholder": "Masukkan NIM Anda (mis. 15250100)"
  }
}
```
> **Catatan:** Untuk keamanan, daftar `entries` tidak pernah dikembalikan di endpoint `show`.

---

## 3. Resolve Shortlink

`GET /api/announcements/s/{shortlink}`

- **Auth:** Public
- **Rate Limit:** 60 request/menit

**Success Response (`200 OK`):**
```json
{
  "slug": "pengumuman-kelulusan-oprec-himaif-2026",
  "shortlink": "oprec-2026",
  "type": "snbp",
  "title": "Pengumuman Kelulusan Oprec HIMAIF 2026",
  "announcement_url": "https://announcement.himaifubsismi.or.id/pengumuman-kelulusan-oprec-himaif-2026"
}
```

---

## 4. Cek Hasil Pengumuman (`type: "snbp"`)

`POST /api/announcements/{slug}/check`

- **Auth:** Public
- **Rate Limit:** 15 request/menit per IP (anti-scraping)

**Request Body:**
```json
{
  "identifier": "15250100"
}
```

**Response Jika Ditemukan (`200 OK`):**
```json
{
  "found": true,
  "entry": {
    "identifier": "15250100",
    "name": "Hilal Ramadhan",
    "result_type": "passed",
    "result_badge": "LULUS WAWANCARA",
    "message": "Selamat bergabung di Departemen Kominfo!",
    "metadata": {
      "Departemen": "Kominfo",
      "Jadwal": "Sabtu, 10:00 WIB"
    }
  }
}
```

**Response Jika Tidak Ditemukan (`200 OK`):**
```json
{
  "found": false,
  "title": "Mohon Maaf, Anda Belum Lulus",
  "message": "NIM tersebut belum dinyatakan lolos pada tahap ini. Tetap semangat!"
}
```

**Error Responses:**
- `403 Forbidden` — Jika sekarang sebelum `opens_at` (countdown) atau sesudah `closes_at`:
  ```json
  {
    "message": "Pengumuman belum dibuka.",
    "opens_at": "2026-12-10T12:00:00.000000Z",
    "is_open": false
  }
  ```
- `422 Unprocessable Entity` — Jika pengumuman bertipe `general` atau `identifier` kosong.
- `429 Too Many Requests` — Rate limit (15x/menit) tercapai.

---

## Panduan Implementasi UI Frontend

1. **Routing Subdomain (`announcement.*`):**
   - `/` → List semua pengumuman (`GET /api/announcements`), bisa ada tab/filter `Semua`, `Pengumuman`, dan `Cek Hasil`.
   - `/{slug}` → Halaman detail (`GET /api/announcements/{slug}`):
     - Jika `type === "general"` → tampilkan artikel/HTML `content`.
     - Jika `type === "snbp"`:
       - Jika `!is_open && opens_at`: tampilkan **Countdown Timer** menuju `opens_at` (dan auto-refresh/buka form saat countdown mencapai 0).
       - Jika `is_open`: tampilkan form input dengan label `identifier_label` & `identifier_placeholder` untuk memanggil `POST /api/announcements/{slug}/check`.
   - `/s/{shortlink}` → Redirect ke `/{slug}` menggunakan `GET /api/announcements/s/{shortlink}`.
2. **Styling Kartu Hasil (`result_type`):**
   - `"passed"` → tema hijau/selebrasi (bisa tambah confetti ringan ala SNBP).
   - `"failed"` atau `found: false` → tema merah/netral empatik.
   - `"info"` → tema biru informatif (cocok untuk pengumuman jadwal/ruang/kelompok).
   - Render `entry.metadata` sebagai tabel/grid key-value jika tidak kosong.
