# Frontend Integration Guide: Kabinet History & Per-Kabinet Pengurus Photos

Dokumentasi integrasi frontend untuk fitur **Menu Kabinet (Aktif + Arsip/History)**, **Foto Pengurus per Periode Kabinet**, dan **Riwayat Kepengurusan pada Talent Profile**.

---

## Ringkasan Alur Halaman Frontend

1. **Menu `/kabinet` (Daftar Semua Kabinet):**
   - Panggil `GET /api/kabinets` (otomatis terurut: kabinet aktif di urutan pertama, lalu tahun terbaru ke terlama).
   - Untuk setiap item:
     - Jika `kabinet.is_active === true` -> arahkan link ke `/about` (halaman kabinet aktif).
     - Jika `kabinet.is_active === false` -> arahkan link ke `/kabinet/${kabinet.slug}` (halaman arsip/history kabinet).
2. **Halaman Arsip `/kabinet/{slug}`:**
   - Cukup **1 kali request** ke `GET /api/kabinets/{slug}` — respons sudah mencakup data **tentang kabinet** (`kabinet`), daftar **BPH** (`bph`), dan daftar **Departemen + Tim Pengurus + Program Kerja** (`departemens`).
3. **Konsep Foto (Per-Kabinet vs Foto Profil Pribadi):**
   - Field `image` (BPH), `img` (Departemen `team`), dan `organization_history[].photo` (Talent) otomatis memakai **foto konsep khusus periode kabinet tersebut** (`Pengurus::photoImage`), dan **otomatis fallback** ke foto profil pribadi user (`User::profilePicture`) jika foto periode belum diupload.
   - Field `profile.avatar` pada `/api/talents/{identifier}` tetap memakai **foto profil pribadi user** (`User::profilePicture`).
   - Semua path gambar relatif terhadap `{BACKEND_URL}/storage/{path}`.

---

## 1. List Semua Kabinet (Aktif + History)

`GET /api/kabinets`

- **Auth:** Public
- **Query Params (opsional):**
  - `is_active`: `true` / `false`
  - `year`: angka tahun, mis. `2026`
  - `cursor`: cursor pagination

**Success Response (`200 OK`):**
```json
{
  "data": [
    {
      "id": "uuid-kabinet-2026",
      "name": "Anvayadhistana",
      "year": 2026,
      "is_active": true,
      "start_date": "2026-01-01",
      "end_date": "2026-12-31",
      "visi": "<p>...</p>",
      "misi": "<p>...</p>",
      "description": "<p>...</p>",
      "slug": "anvayadhistana",
      "logo": "kabinets/logo-2026.webp",
      "departemens_count": 6,
      "pengurus_count": 42,
      "prokers_count": 18
    },
    {
      "id": "uuid-kabinet-2025",
      "name": "Kabinet Sebelumnya",
      "year": 2025,
      "is_active": false,
      "start_date": "2025-01-01",
      "end_date": "2025-12-31",
      "visi": "<p>...</p>",
      "misi": "<p>...</p>",
      "description": "<p>...</p>",
      "slug": "kabinet-sebelumnya",
      "logo": "kabinets/logo-2025.webp",
      "departemens_count": 6,
      "pengurus_count": 38,
      "prokers_count": 15
    }
  ],
  "per_page": 15,
  "next_cursor": null,
  "prev_cursor": null
}
```

---

## 2. Detail Arsip Kabinet (1-Request: Tentang + BPH + Departemen)

`GET /api/kabinets/{slug}`

- **Auth:** Public
- Mendukung slug aktif maupun slug history (jika nama kabinet pernah diubah).

**Success Response (`200 OK`):**
```json
{
  "kabinet": {
    "id": "uuid-kabinet-2025",
    "name": "Kabinet Sebelumnya",
    "year": 2025,
    "is_active": false,
    "start_date": "2025-01-01",
    "end_date": "2025-12-31",
    "visi": "<p>Visi kabinet 2025...</p>",
    "misi": "<p>Misi kabinet 2025...</p>",
    "description": "<p>Deskripsi kabinet 2025...</p>",
    "slug": "kabinet-sebelumnya",
    "logo": "kabinets/logo-2025.webp",
    "departemens_count": 6,
    "pengurus_count": 38,
    "prokers_count": 15
  },
  "current_slug": "kabinet-sebelumnya",
  "bph": [
    {
      "id": "uuid-pengurus",
      "title": "Ketua Umum",
      "name": "Budi Santoso",
      "image": "pengurus/photos/2025-budi.webp",
      "profile_slug": "15240101_budi_santoso",
      "social_media": {
        "instagram": "https://instagram.com/budi",
        "linkedin": null,
        "github": null
      }
    }
  ],
  "departemens": [
    {
      "title": "Ristek",
      "description": "Departemen Riset dan Teknologi",
      "logo": "departemens/ristek-2025.webp",
      "color": "#2563eb",
      "slug": "ristek-2025",
      "team": [
        {
          "name": "Siti Aminah",
          "img": "pengurus/photos/2025-siti.webp",
          "isLeader": true,
          "division": "Kepala Departemen Ristek",
          "profile_slug": "15240102_siti_aminah",
          "social_media": {
            "instagram": null,
            "linkedin": "https://linkedin.com/in/siti",
            "github": "https://github.com/siti"
          }
        }
      ],
      "programs": [
        {
          "name": "Workshop Laravel",
          "description": "Pelatihan backend untuk mahasiswa informatika."
        }
      ]
    }
  ]
}
```

---

## 3. Endpoint Standalone BPH & Departemen (Opsional / Halaman `/about`)

Jika ingin mengambil BPH atau Departemen secara terpisah:
- `GET /api/bph` — default kabinet aktif. Bisa difilter dengan `?kabinet_id=<uuid>` **atau** `?kabinet_slug=<slug>`.
- `GET /api/departemens` — default kabinet aktif. Bisa difilter dengan `?kabinet_id=<uuid>` **atau** `?kabinet_slug=<slug>`.
- `GET /api/departemens/{slug}` — detail satu departemen (otomatis terikat ke kabinet pemilik slug tersebut).

---

## 4. Talent Profile (`organization_history`)

`GET /api/talents/{identifier}`

- `profile.avatar` selalu memakai **foto profil pribadi** (`User::profilePicture`).
- `organization_history` menyimpan **seluruh periode kepengurusan** (termasuk saat sudah demisioner / pindah jabatan di kabinet baru), terurut dari kabinet terbaru ke terlama:

```json
{
  "profile": {
    "id": "uuid-user",
    "nim": "15240102",
    "name": "Siti Aminah",
    "avatar": "users/profiles/siti-personal.webp",
    "profile_slug": "15240102_siti_aminah"
  },
  "organization_history": [
    {
      "kabinet": "Anvayadhistana",
      "kabinet_slug": "anvayadhistana",
      "year": 2026,
      "is_active": true,
      "departemen": null,
      "jabatan": "Sekretaris Umum",
      "is_leader": true,
      "photo": "pengurus/photos/2026-siti.webp"
    },
    {
      "kabinet": "Kabinet Sebelumnya",
      "kabinet_slug": "kabinet-sebelumnya",
      "year": 2025,
      "is_active": false,
      "departemen": "Ristek",
      "jabatan": "Kepala Departemen Ristek",
      "is_leader": true,
      "photo": "pengurus/photos/2025-siti.webp"
    }
  ]
}
```

> **Tip UI:** Kamu bisa membuat setiap item di `organization_history` klikabel ke `item.is_active ? '/about' : '/kabinet/' + item.kabinet_slug`.

---

## 5. TypeScript Interfaces (Reference)

```ts
export interface SocialLinks {
  instagram: string | null;
  linkedin: string | null;
  github: string | null;
}

export interface KabinetSummary {
  id: string;
  name: string;
  year: number;
  is_active: boolean;
  start_date: string;
  end_date: string;
  visi: string | null;
  misi: string | null;
  description: string | null;
  slug: string | null;
  logo: string | null;
  departemens_count: number;
  pengurus_count: number;
  prokers_count: number;
}

export interface BphMember {
  id: string;
  title: string;
  name: string;
  image: string | null;
  profile_slug: string | null;
  social_media: SocialLinks;
}

export interface DepartemenTeamMember {
  name: string;
  img: string | null;
  isLeader: boolean;
  division: string;
  profile_slug: string | null;
  social_media: SocialLinks;
}

export interface DepartemenArchive {
  title: string;
  description: string | null;
  logo: string | null;
  color: string | null;
  slug: string | null;
  team: DepartemenTeamMember[];
  programs: { name: string; description: string | null }[];
}

export interface KabinetDetailResponse {
  kabinet: KabinetSummary;
  current_slug: string | null;
  bph: BphMember[];
  departemens: DepartemenArchive[];
}

export interface TalentOrganizationHistoryItem {
  kabinet: string | null;
  kabinet_slug: string | null;
  year: number | null;
  is_active: boolean;
  departemen: string | null;
  jabatan: string | null;
  is_leader: boolean;
  photo: string | null;
}
```
