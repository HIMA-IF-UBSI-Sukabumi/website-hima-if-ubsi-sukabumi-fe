import type { Metadata } from 'next'
import { getAnnouncementUrl } from '@/lib/utils'
import MaintenanceView from '@/core/components/maintenance/MaintenanceView'
import {
    getSiteSettings,
    isMaintenanceActiveForScope,
    mergeSiteSettings,
} from '@/core/services/settings.service'

export async function generateMetadata(): Promise<Metadata> {
    const siteUrl = getAnnouncementUrl()
    return {
        metadataBase: (() => {
            try {
                return new URL(siteUrl)
            } catch {
                return new URL('https://announcement.himaifubsismi.or.id')
            }
        })(),
        title: {
            default: 'HIMA-IF Announcement – Pusat Pengumuman Resmi HIMA-IF UBSI PSDKU Sukabumi',
            template: '%s | HIMA-IF Announcement',
        },
        description:
            'Pusat pengumuman resmi dan cek hasil seleksi Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi.',
        keywords: [
            'HIMA-IF',
            'UBSI',
            'Sukabumi',
            'pengumuman',
            'cek hasil seleksi',
            'Himpunan Mahasiswa Informatika',
            'UBSI PSDKU Sukabumi',
        ],
        robots: {
            index: true,
            follow: true,
        },
        icons: [
            {
                url: '/favicon.ico',
                sizes: '32x32',
                type: 'image/x-icon',
            },
        ],
        openGraph: {
            siteName: 'HIMA-IF Announcement',
            locale: 'id_ID',
            type: 'website',
            url: '/',
            images: [
                {
                    url: '/favicon.ico',
                    width: 1200,
                    height: 630,
                    alt: 'HIMA-IF Announcement – Pusat Pengumuman Resmi HIMA-IF UBSI PSDKU Sukabumi',
                },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            site: '@himaifubsi',
            title: 'HIMA-IF Announcement – Pusat Pengumuman Resmi',
            description:
                'Pusat pengumuman resmi dan cek hasil seleksi Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi.',
        },
    }
}

export default async function AnnouncementsLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    const rawSettings = await getSiteSettings()
    const settings = mergeSiteSettings(rawSettings)

    if (isMaintenanceActiveForScope(settings.status.maintenance, 'announcement')) {
        return <MaintenanceView settings={settings} scope="announcement" />
    }

    return <>{children}</>
}
