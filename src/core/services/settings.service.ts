import { cache } from "react";

export type MaintenanceScope =
    | "all"
    | "portal"
    | "news"
    | "announcement"
    | "elections"
    | "ngl"
    | "talents"
    | "forms";

export interface SiteBranding {
    site_name: string;
    site_full_name: string;
    site_institution: string;
    site_short_institution: string;
    site_tagline: string;
    copyright_text: string;
    logo_url: string | null;
    logo_partner_url: string | null;
    favicon_url: string | null;
}

export interface SiteMissionItem {
    title: string;
    description: string;
}

export interface SiteLanding {
    hero_title: string;
    hero_subtitle: string;
    hero_background_url: string | null;
    about_label: string;
    about_title: string;
    about_description: string;
    vision_text: string;
    mission_items: SiteMissionItem[];
}

export interface SiteContact {
    email: string;
    email_secondary: string | null;
    phone: string | null;
    address: string | null;
}

export interface SiteSocials {
    instagram: string | null;
    twitter: string | null;
    youtube: string | null;
    tiktok: string | null;
    linkedin: string | null;
    github: string | null;
}

export interface SiteSeo {
    default_title: string;
    title_template: string;
    description: string;
    keywords: string[];
    og_image_url: string | null;
    allow_indexing: boolean;
}

export interface SiteMaintenanceSettings {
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
}

export interface SiteBannerSettings {
    enabled: boolean;
    text: string | null;
    url: string | null;
}

export interface SiteFeatures {
    news: boolean;
    announcements: boolean;
    elections: boolean;
    ngl: boolean;
    talents: boolean;
    forms: boolean;
}

export interface SiteSettings {
    branding: SiteBranding;
    landing: SiteLanding;
    contact: SiteContact;
    socials: SiteSocials;
    seo: SiteSeo;
    status: {
        maintenance: SiteMaintenanceSettings;
        banner: SiteBannerSettings;
    };
    features: SiteFeatures;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
    branding: {
        site_name: "HIMA-IF",
        site_full_name: "Himpunan Mahasiswa Informatika",
        site_institution: "Universitas Bina Sarana Informatika PSDKU Sukabumi",
        site_short_institution: "UBSI PSDKU Sukabumi",
        site_tagline: "Website Resmi Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi",
        copyright_text: "© {year} HIMA-IF UBSI PSDKU Sukabumi. Semua hak cipta dilindungi.",
        logo_url: null,
        logo_partner_url: null,
        favicon_url: null,
    },
    landing: {
        hero_title: "Himpunan Mahasiswa Informatika",
        hero_subtitle: "Universitas Bina Sarana Informatika PSDKU Sukabumi",
        hero_background_url: null,
        about_label: "Tentang",
        about_title: "HIMA-IF",
        about_description:
            "HIMAIF (Himpunan Mahasiswa Informatika) adalah organisasi mahasiswa yang menjadi wadah pengembangan akademik, non-akademik, dan kepemimpinan. HIMAIF juga berfungsi sebagai penghubung mahasiswa dengan kampus dan pihak luar untuk mendukung kolaborasi, pengembangan diri, dan kontribusi di bidang Informatika.",
        vision_text:
            "Bergerak Bersama mahasiswa Informatika demi mewujudkan Himpunan Mahasiswa Informatika Kampus Sukabumi Sebagai Organisasi yang lebih maju dalam bidang teknologi dan informatika.",
        mission_items: [
            {
                title: "Membangun Keharmonisan dan Kerjasama",
                description: "antar seluruh Mahasiswa Himpunan Mahasiswa Informatika.",
            },
            {
                title: "Menjadi",
                description: "wadah aspirasi bagi seluruh mahasiswa Himpunan Mahasiswa Informatika.",
            },
            {
                title: "Meningkatkan",
                description: "kemampuan dan pengetahuan mahasiswa jurusan Informatika.",
            },
        ],
    },
    contact: {
        email: "himaif.smi@bsi.ac.id",
        email_secondary: null,
        phone: null,
        address: null,
    },
    socials: {
        instagram: "https://www.instagram.com/himaif.ubsismi",
        twitter: "@himaifubsismi",
        youtube: null,
        tiktok: null,
        linkedin: null,
        github: null,
    },
    seo: {
        default_title: "HIMA-IF UBSI PSDKU Sukabumi",
        title_template: "%s | HIMA-IF UBSI PSDKU Sukabumi",
        description:
            "Website Resmi Himpunan Mahasiswa Informatika Universitas Bina Sarana Informatika PSDKU Sukabumi. Temukan informasi seputar kegiatan, departemen, berita, dan organisasi mahasiswa informatika.",
        keywords: [
            "HIMA-IF",
            "Himpunan Mahasiswa Informatika",
            "UBSI Sukabumi",
            "PSDKU Sukabumi",
            "Universitas Bina Sarana Informatika",
            "mahasiswa informatika",
            "organisasi mahasiswa",
            "Sukabumi",
        ],
        og_image_url: null,
        allow_indexing: true,
    },
    status: {
        maintenance: {
            enabled: false,
            is_active: false,
            is_scheduled: false,
            mode: "maintenance",
            scopes: ["portal"],
            badge: "PEMELIHARAAN SISTEM",
            edition_label: null,
            period_label: null,
            title: "Kami sedang melakukan",
            title_accent: "peningkatan layanan.",
            message:
                "Portal HIMA-IF untuk sementara tidak dapat diakses karena pemeliharaan sistem terjadwal.",
            highlight_value: null,
            highlight_text: null,
            footer_note: "Layanan dibuka kembali setelah pemeliharaan selesai.",
            starts_at: null,
            ends_at: null,
            show_minigame: false,
        },
        banner: {
            enabled: false,
            text: null,
            url: null,
        },
    },
    features: {
        news: true,
        announcements: true,
        elections: true,
        ngl: true,
        talents: true,
        forms: true,
    },
};

export function mergeSiteSettings(partial?: SiteSettings | null): SiteSettings {
    if (!partial) return DEFAULT_SITE_SETTINGS;

    return {
        branding: { ...DEFAULT_SITE_SETTINGS.branding, ...partial.branding },
        landing: {
            ...DEFAULT_SITE_SETTINGS.landing,
            ...partial.landing,
            mission_items:
                partial.landing?.mission_items?.length > 0
                    ? partial.landing.mission_items
                    : DEFAULT_SITE_SETTINGS.landing.mission_items,
        },
        contact: { ...DEFAULT_SITE_SETTINGS.contact, ...partial.contact },
        socials: { ...DEFAULT_SITE_SETTINGS.socials, ...partial.socials },
        seo: {
            ...DEFAULT_SITE_SETTINGS.seo,
            ...partial.seo,
            keywords:
                partial.seo?.keywords?.length > 0
                    ? partial.seo.keywords
                    : DEFAULT_SITE_SETTINGS.seo.keywords,
        },
        status: {
            maintenance: {
                ...DEFAULT_SITE_SETTINGS.status.maintenance,
                ...partial.status?.maintenance,
                scopes: Array.isArray(partial.status?.maintenance?.scopes)
                    ? partial.status.maintenance.scopes
                    : DEFAULT_SITE_SETTINGS.status.maintenance.scopes,
            },
            banner: {
                ...DEFAULT_SITE_SETTINGS.status.banner,
                ...partial.status?.banner,
            },
        },
        features: { ...DEFAULT_SITE_SETTINGS.features, ...partial.features },
    };
}

export const getSiteSettings = cache(async (): Promise<SiteSettings | null> => {
    const apiUrl =
        process.env.API_URL ??
        process.env.NEXT_PUBLIC_API_URL ??
        "http://localhost:8080/api";

    try {
        const res = await fetch(`${apiUrl.replace(/\/$/, "")}/settings`, {
            next: { revalidate: 60 },
        });
        if (!res.ok) return null;
        const json = await res.json();
        return (json?.data as SiteSettings) ?? null;
    } catch {
        return null;
    }
});

export function isMaintenanceActiveForScope(
    maintenance: SiteMaintenanceSettings | undefined,
    scope: MaintenanceScope | string
): boolean {
    if (!maintenance?.is_active) return false;
    const scopes = Array.isArray(maintenance.scopes) ? maintenance.scopes : [];
    return scopes.includes("all") || scopes.includes(scope);
}

export function formatCopyrightText(text?: string | null): string {
    const template = text?.trim() || DEFAULT_SITE_SETTINGS.branding.copyright_text;
    return template.replace(/\{year\}/g, String(new Date().getFullYear()));
}

export function resolveSocialUrl(
    platform: keyof SiteSocials,
    value?: string | null
): string | null {
    const trimmed = value?.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
        return trimmed;
    }

    if (platform === "twitter") {
        const handle = trimmed.replace(/^@/, "");
        return handle ? `https://x.com/${handle}` : null;
    }

    return `https://${trimmed}`;
}

export function getTwitterHandle(value?: string | null): string | undefined {
    const trimmed = value?.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith("@")) return trimmed;
    try {
        const url = new URL(trimmed);
        const slug = url.pathname.replace(/^\/+|\/+$/g, "");
        return slug ? `@${slug}` : undefined;
    } catch {
        return `@${trimmed}`;
    }
}
