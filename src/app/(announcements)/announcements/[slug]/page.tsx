import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getAnnouncementUrl } from '@/lib/utils'
import ModuleAnnouncementDetailPage from '@/modules/announcements/pages/announcement-detail.page'
import type { AnnouncementDetail } from '@/modules/announcements/services/api/announcement.service'

type Props = {
    params: Promise<{ slug: string }>
}

function stripHtml(html: string, maxLength = 125): string {
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    return text.length > maxLength ? text.slice(0, maxLength - 3).trimEnd() + '...' : text
}

function trunc(text: string, max: number): string {
    return text.length > max ? text.slice(0, max - 3).trimEnd() + '...' : text
}

async function fetchAnnouncement(slug: string): Promise<AnnouncementDetail | null> {
    const apiUrl =
        process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'
    try {
        const res = await fetch(`${apiUrl}/announcements/${slug}`, {
            next: { revalidate: 60 },
        })
        if (!res.ok) return null
        const json = await res.json()
        return json?.announcement ?? null
    } catch {
        return null
    }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const siteUrl = getAnnouncementUrl()
    const announcement = await fetchAnnouncement(slug)

    if (!announcement) {
        return {
            title: 'Pengumuman Tidak Ditemukan',
            description: 'Pengumuman yang Anda cari tidak tersedia di HIMA-IF Announcement.',
            robots: { index: false, follow: false },
        }
    }

    const titleSuffix = ' | HIMA-IF Announcement'
    const pageTitle = trunc(announcement.title, 70 - titleSuffix.length)
    const socialTitle = trunc(announcement.title, 60)
    const description = announcement.content
        ? stripHtml(announcement.content, 125)
        : trunc(
              `Lihat detail pengumuman "${announcement.title}" di HIMA-IF Announcement UBSI PSDKU Sukabumi.`,
              125,
          )
    const canonicalUrl = `${siteUrl}/${slug}`

    return {
        title: pageTitle,
        description,
        alternates: { canonical: canonicalUrl },
        openGraph: {
            title: socialTitle,
            description,
            url: canonicalUrl,
            type: 'article',
            locale: 'id_ID',
            siteName: 'HIMA-IF Announcement',
            publishedTime: announcement.published_at ?? announcement.created_at,
            modifiedTime: announcement.updated_at,
        },
        twitter: {
            card: 'summary',
            title: socialTitle,
            description,
        },
    }
}

const AnnouncementDetailPage = async ({ params }: Props) => {
    const { slug } = await params
    const announcement = await fetchAnnouncement(slug)

    if (!announcement) notFound()

    return <ModuleAnnouncementDetailPage slug={slug} initialAnnouncement={announcement} />
}

export default AnnouncementDetailPage
