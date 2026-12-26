# Frontend API Contract: Site Settings (`GET /api/settings`)

Dokumentasi kontrak API untuk mengambil pengaturan global website HIMA-IF dari backend console (`console_himaif`). Dirancang untuk dikonsumsi oleh seluruh subdomain di `website-hima-if-ubsi-sukabumi-fe` (Next.js).

---

## Endpoint

```http
GET /api/settings
```

- **Autentikasi:** Tidak diperlukan (publik).
- **Rate Limit:** `120` request / menit per IP.
- **Cache Header:** `Cache-Control: public, max-age=60` (backend meng-cache nilai DB dan mengevaluasi status jadwal maintenance secara real-time saat request masuk).

---

## Response Example (`200 OK`)

```json
{
  "data": {
    "branding": {
      "site_name": "HIMA-IF",
      "site_full_name": "Himpunan Mahasiswa Informatika",
      "site_institution": "Universitas Bina Sarana Informatika PSDKU Sukabumi",
      "site_short_institution": "UBSI PSDKU Sukabumi",
      "site_tagline": "Website Resmi Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi",
      "copyright_text": "© {year} HIMA-IF UBSI PSDKU Sukabumi. Semua hak cipta dilindungi.",
      "logo_url": null,
      "logo_partner_url": null,
      "favicon_url": null
    },
    "landing": {
      "hero_title": "Himpunan Mahasiswa Informatika",
      "hero_subtitle": "Universitas Bina Sarana Informatika PSDKU Sukabumi",
      "hero_background_url": null,
      "about_label": "Tentang",
      "about_title": "HIMA-IF",
      "about_description": "HIMAIF (Himpunan Mahasiswa Informatika) adalah organisasi mahasiswa...",
      "vision_text": "Bergerak Bersama mahasiswa Informatika...",
      "mission_items": [
        {
          "title": "Membangun Keharmonisan dan Kerjasama",
          "description": "antar seluruh Mahasiswa Himpunan Mahasiswa Informatika."
        },
        {
          "title": "Menjadi",
          "description": "wadah aspirasi bagi seluruh mahasiswa Himpunan Mahasiswa Informatika."
        },
        {
          "title": "Meningkatkan",
          "description": "kemampuan dan pengetahuan mahasiswa jurusan Informatika."
        }
      ]
    },
    "contact": {
      "email": "himaif.smi@bsi.ac.id",
      "email_secondary": null,
      "phone": null,
      "address": null
    },
    "socials": {
      "instagram": "https://www.instagram.com/himaif.ubsismi",
      "twitter": "@himaifubsismi",
      "youtube": null,
      "tiktok": null,
      "linkedin": null,
      "github": null
    },
    "seo": {
      "default_title": "HIMA-IF UBSI PSDKU Sukabumi",
      "title_template": "%s | HIMA-IF UBSI PSDKU Sukabumi",
      "description": "Website Resmi Himpunan Mahasiswa Informatika Universitas Bina Sarana Informatika PSDKU Sukabumi...",
      "keywords": [
        "HIMA-IF",
        "Himpunan Mahasiswa Informatika",
        "UBSI Sukabumi",
        "PSDKU Sukabumi",
        "Universitas Bina Sarana Informatika",
        "mahasiswa informatika",
        "organisasi mahasiswa",
        "Sukabumi"
      ],
      "og_image_url": null,
      "allow_indexing": true
    },
    "status": {
      "maintenance": {
        "enabled": false,
        "is_active": false,
        "is_scheduled": false,
        "mode": "maintenance",
        "scopes": ["portal"],
        "badge": "PEMELIHARAAN SISTEM",
        "edition_label": null,
        "period_label": null,
        "title": "Kami sedang melakukan",
        "title_accent": "peningkatan layanan.",
        "message": "Portal HIMA-IF untuk sementara tidak dapat diakses karena pemeliharaan sistem terjadwal.",
        "highlight_value": null,
        "highlight_text": null,
        "footer_note": "Layanan dibuka kembali setelah pemeliharaan selesai.",
        "starts_at": null,
        "ends_at": null,
        "show_minigame": false
      },
      "banner": {
        "enabled": false,
        "text": null,
        "url": null
      }
    },
    "features": {
      "news": true,
      "announcements": true,
      "elections": true,
      "ngl": true,
      "talents": true,
      "forms": true
    }
  }
}
```

---

## Panduan Field Penting

### 1. `branding`
- Semua field gambar (`logo_url`, `logo_partner_url`, `favicon_url`, `hero_background_url`, `seo.og_image_url`) bisa bernilai `null`. **Wajib sediakan fallback ke aset lokal `/assets/...`** saat bernilai `null`.
- `copyright_text` dapat memuat token `{year}` — replace di frontend dengan `String(new Date().getFullYear())`.

### 2. `contact` & `socials`
- Gunakan `contact.email` sebagai **single source of truth** di seluruh navbar & footer subdomain (portal, news, announcement, elections, ngl, talents).
- `socials.twitter` menyimpan handle (contoh: `@himaifubsismi`).
- Render ikon sosial media lain (`youtube`, `tiktok`, `linkedin`, `github`) hanya jika nilainya tidak `null`.

### 3. `landing`
- `vision_text` dan `mission_items` di sini adalah **visi/misi organisasi jangka panjang** (untuk section `AboutLanding`).
- Visi/misi **kabinet aktif** tetap diambil dari `GET /api/kabinets`.

### 4. `seo`
- `allow_indexing === false` → set metadata `robots: { index: false, follow: false }` di `layout.tsx`.
- Gunakan `seo.default_title`, `seo.title_template`, `seo.description`, `seo.keywords`, dan `seo.og_image_url` (jika ada) di `generateMetadata()`.

### 5. `status.maintenance`
Backend sudah menghitung status aktif berdasarkan **toggle manual (`enabled`)** maupun **jadwal otomatis (`starts_at` / `ends_at`)**.

**Gunakan `is_active` (bukan `enabled`) untuk memutuskan apakah halaman maintenance harus ditampilkan:**
- `is_active === true` jika `enabled === true` **atau** `starts_at <= now < ends_at` (atau `ends_at === null` dan `now >= starts_at`).
- `is_scheduled === true` jika `starts_at` ada di masa depan (belum aktif).

**Pengecekan `scopes` per-subdomain:**
Daftar scope yang didukung:
- `all` (global — semua subdomain)
- `portal`
- `news`
- `announcement`
- `elections`
- `ngl`
- `talents`
- `forms`

```ts
export function isMaintenanceActiveForScope(
  maintenance: SiteSettings["status"]["maintenance"] | undefined,
  scope: string
): boolean {
  if (!maintenance?.is_active) return false;
  return maintenance.scopes.includes("all") || maintenance.scopes.includes(scope);
}
```

**Mapping slot teks kustom (contoh skenario Liburan / Update Fitur):**
| Field | Contoh Penggunaan (Liburan) | Contoh Penggunaan (Fitur Baru) |
| :--- | :--- | :--- |
| `mode` | `"holiday"` | `"upgrade"` |
| `badge` | `"LAYANAN SEDANG BERISTIRAHAT"` | `"PEMBARUAN SISTEM"` |
| `edition_label` | `"EDISI LIBURAN"` | `"RILIS FITUR"` |
| `period_label` | `"DESEMBER 2026"` | `"VERSI 2.0"` |
| `title` | `"Selamat liburan,"` | `"Kami sedang menyiapkan"` |
| `title_accent` | `"sampai jumpa!"` | `"tampilan baru."` |
| `message` | Dua paragraf dipisah `\n\n` | Penjelasan fitur baru & estimasi |
| `highlight_value` | `"2027"` | `"v2.0"` |
| `highlight_text` | `"Selamat Tahun Baru. Semoga tahun ini membawa banyak cerita baik."` | `"Lebih cepat, rapi, dan nyaman dipakai."` |
| `footer_note` | `"Layanan dibuka kembali setelah pemeliharaan selesai."` | `"Terima kasih sudah menunggu."` |
| `starts_at` / `ends_at` | ISO-8601 string (opsional, untuk countdown / estimasi) | ISO-8601 string (opsional) |
| `show_minigame` | `true` / `false` (tampilkan mini-game di layar maintenance) | `true` / `false` |

### 6. `status.banner` & `features`
- `status.banner`: render top bar tipis di atas navbar jika `enabled === true && text`.
- `features`: gunakan untuk menyembunyikan link/menu subdomain di navbar/footer jika admin menonaktifkan fitur tersebut.

---

## Contoh Integrasi Next.js (App Router)

```ts
// src/core/services/settings.service.ts
export interface SiteSettings {
  branding: {
    site_name: string;
    site_full_name: string;
    site_institution: string;
    site_short_institution: string;
    site_tagline: string;
    copyright_text: string;
    logo_url: string | null;
    logo_partner_url: string | null;
    favicon_url: string | null;
  };
  landing: {
    hero_title: string;
    hero_subtitle: string;
    hero_background_url: string | null;
    about_label: string;
    about_title: string;
    about_description: string;
    vision_text: string;
    mission_items: Array<{ title: string; description: string }>;
  };
  contact: {
    email: string;
    email_secondary: string | null;
    phone: string | null;
    address: string | null;
  };
  socials: {
    instagram: string | null;
    twitter: string | null;
    youtube: string | null;
    tiktok: string | null;
    linkedin: string | null;
    github: string | null;
  };
  seo: {
    default_title: string;
    title_template: string;
    description: string;
    keywords: string[];
    og_image_url: string | null;
    allow_indexing: boolean;
  };
  status: {
    maintenance: {
      enabled: boolean;
      is_active: boolean;
      is_scheduled: boolean;
      mode: "maintenance" | "holiday" | "upgrade" | "custom" | string;
      scopes: string[];
      badge: string | null;
      edition_label: string | null;
      period_label: string | null;
      title: string | null;
      title_accent: string | null;
      message: string | null;
      highlight_value: string | null;
      highlight_text: string | null;
      footer_note: string | null;
      starts_at: string | null;
      ends_at: string | null;
      show_minigame: boolean;
    };
    banner: {
      enabled: boolean;
      text: string | null;
      url: string | null;
    };
  };
  features: {
    news: boolean;
    announcements: boolean;
    elections: boolean;
    ngl: boolean;
    talents: boolean;
    forms: boolean;
  };
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";

  try {
    const res = await fetch(`${apiUrl}/settings`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data ?? null;
  } catch {
    return null;
  }
}
```
