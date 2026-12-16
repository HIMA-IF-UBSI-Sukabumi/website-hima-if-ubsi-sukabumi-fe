import { notFound, redirect } from 'next/navigation'
import type { AnnouncementShortlinkResponse } from '@/modules/announcements/services/api/announcement.service'

type Props = {
    params: Promise<{ shortlink: string }>
}

const AnnouncementShortlinkPage = async ({ params }: Props) => {
    const { shortlink } = await params
    const apiUrl =
        process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'

    let targetUrl: string | null = null

    try {
        const res = await fetch(`${apiUrl}/announcements/s/${shortlink}`, {
            cache: 'no-store',
        })

        if (res.ok) {
            const data: AnnouncementShortlinkResponse = await res.json()
            targetUrl = data?.slug ? `/${data.slug}` : data?.announcement_url || null
        }
    } catch {
        // network / parse error
    }

    if (!targetUrl) {
        notFound()
    }

    redirect(targetUrl)
}

export default AnnouncementShortlinkPage
