import type { Metadata } from 'next'
import { getAnnouncementUrl } from '@/lib/utils'
import ModuleAnnouncementListPage from '@/modules/announcements/pages/announcement-list.page'
import type { AnnouncementFilterType } from '@/modules/announcements/components/AnnouncementNavbar'

type Props = {
    searchParams: Promise<{ type?: string; search?: string }>
}

export async function generateMetadata(): Promise<Metadata> {
    const siteUrl = getAnnouncementUrl()
    return {
        title: 'HIMA-IF Announcement – Pusat Pengumuman Resmi HIMA-IF UBSI PSDKU Sukabumi',
        description:
            'Informasi pengumuman resmi dan pengecekan hasil seleksi Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi.',
        alternates: {
            canonical: siteUrl,
        },
        openGraph: {
            title: 'HIMA-IF Announcement – Pusat Pengumuman Resmi HIMA-IF UBSI PSDKU Sukabumi',
            description:
                'Informasi pengumuman resmi dan pengecekan hasil seleksi Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi.',
            url: siteUrl,
            type: 'website',
        },
    }
}

const AnnouncementsPage = async ({ searchParams }: Props) => {
    const { type, search } = await searchParams
    const initialType: AnnouncementFilterType =
        type === 'general' || type === 'snbp' ? type : 'all'

    return (
        <ModuleAnnouncementListPage
            initialType={initialType}
            initialSearch={search ?? ''}
        />
    )
}

export default AnnouncementsPage
