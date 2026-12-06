'use client'

import { useState, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import {
    FiArrowLeft,
    FiAward,
    FiCalendar,
    FiClock,
    FiFileText,
    FiShare2,
} from 'react-icons/fi'
import useAxios from '@/core/hooks/use-axios'
import {
    announcementService,
    type AnnouncementCheckResponse,
    type AnnouncementDetail,
} from '@/modules/announcements/services/api/announcement.service'
import { formatTimestamp, formatTimestampWithTime } from '@/lib/utils'
import AnnouncementNavbar from '@/modules/announcements/components/AnnouncementNavbar'
import CountdownTimer from '@/modules/announcements/components/CountdownTimer'
import SnbpCheckForm from '@/modules/announcements/components/SnbpCheckForm'
import SnbpResultCard from '@/modules/announcements/components/SnbpResultCard'

type ModuleAnnouncementDetailPageProps = {
    slug: string
    initialAnnouncement?: AnnouncementDetail
}

const ModuleAnnouncementDetailPage = ({
    slug,
    initialAnnouncement,
}: ModuleAnnouncementDetailPageProps) => {
    const axios = useAxios()
    const [checkResult, setCheckResult] = useState<AnnouncementCheckResponse | null>(null)
    const [copied, setCopied] = useState(false)
    const [nowMs] = useState(() => Date.now())

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ['announcement-detail', slug],
        queryFn: async () => await announcementService.findBySlug(axios, slug),
        initialData: initialAnnouncement ? { announcement: initialAnnouncement } : undefined,
        staleTime: 60 * 1000,
    })

    const announcement = data?.announcement

    const handleCountdownEnd = useCallback(() => {
        refetch()
    }, [refetch])

    const handleShare = () => {
        if (navigator.share) {
            navigator
                .share({
                    title: announcement?.title ?? '',
                    url: window.location.href,
                })
                .catch(() => {})
        } else {
            navigator.clipboard.writeText(window.location.href).then(() => {
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
            })
        }
    }

    if (isLoading) {
        return (
            <>
                <AnnouncementNavbar />
                <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse space-y-5">
                    <div className="h-4 w-32 bg-gray-200 rounded" />
                    <div className="h-8 w-3/4 bg-gray-200 rounded" />
                    <div className="h-4 w-48 bg-gray-200 rounded" />
                    <div className="h-56 bg-white rounded-2xl border border-gray-100" />
                </div>
            </>
        )
    }

    if (isError || !announcement) {
        return (
            <>
                <AnnouncementNavbar />
                <div className="max-w-3xl mx-auto px-4 py-20 text-center">
                    <h1 className="text-xl font-bold text-red-600 mb-2">
                        Gagal memuat pengumuman
                    </h1>
                    <p className="text-sm text-gray-500 mb-6">
                        Silakan coba lagi beberapa saat atau kembali ke daftar pengumuman.
                    </p>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-full text-sm font-semibold hover:bg-primary/90 transition"
                    >
                        <FiArrowLeft className="w-4 h-4" />
                        Kembali ke Beranda
                    </Link>
                </div>
            </>
        )
    }

    const isSnbp = announcement.type === 'snbp'
    const publishedDate = announcement.published_at ?? announcement.created_at
    const opensAtMs = announcement.opens_at ? new Date(announcement.opens_at).getTime() : null
    const closesAtMs = announcement.closes_at ? new Date(announcement.closes_at).getTime() : null
    const isBeforeOpen = !announcement.is_open && opensAtMs !== null && opensAtMs > nowMs
    const isAfterClose = !announcement.is_open && closesAtMs !== null && closesAtMs <= nowMs

    const identifierLabel = announcement.identifier_label || 'NIM / Nomor Peserta'
    const identifierPlaceholder =
        announcement.identifier_placeholder || `Masukkan ${identifierLabel}`

    return (
        <>
            <AnnouncementNavbar activeType={announcement.type} />

            <article className="max-w-4xl mx-auto px-4 py-8 sm:py-10">
                {/* Back link */}
                <div className="mb-6">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-primary transition"
                    >
                        <FiArrowLeft className="w-4 h-4" />
                        Semua Pengumuman
                    </Link>
                </div>

                {/* Header Card */}
                <header className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 mb-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <span
                            className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md ${
                                isSnbp
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-slate-100 text-slate-700'
                            }`}
                        >
                            {isSnbp ? (
                                <FiAward className="w-3.5 h-3.5" />
                            ) : (
                                <FiFileText className="w-3.5 h-3.5" />
                            )}
                            {isSnbp ? 'Cek Hasil Seleksi' : 'Pengumuman'}
                        </span>

                        <button
                            type="button"
                            onClick={handleShare}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-primary px-3 py-1.5 rounded-full bg-gray-50 hover:bg-primary/5 transition cursor-pointer"
                        >
                            <FiShare2 className="w-3.5 h-3.5" />
                            {copied ? 'Link Disalin!' : 'Bagikan'}
                        </button>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-black text-gray-900 leading-tight">
                        {announcement.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-4 mt-4 text-xs sm:text-sm text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                            <FiCalendar className="w-4 h-4 text-gray-400" />
                            Diterbitkan {formatTimestamp(publishedDate)}
                        </span>
                        {isSnbp && announcement.closes_at && (
                            <span className="inline-flex items-center gap-1.5">
                                <FiClock className="w-4 h-4 text-gray-400" />
                                Ditutup {formatTimestampWithTime(announcement.closes_at)} WIB
                            </span>
                        )}
                    </div>
                </header>

                {/* Rich Text Content (General or SNBP intro) */}
                {announcement.content && (
                    <section className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 mb-6">
                        <div
                            className="prose prose-slate max-w-none prose-headings:font-bold prose-a:text-primary"
                            dangerouslySetInnerHTML={{ __html: announcement.content }}
                        />
                    </section>
                )}

                {/* SNBP Section */}
                {isSnbp && (
                    <section className="space-y-6">
                        {isBeforeOpen && announcement.opens_at ? (
                            <CountdownTimer
                                opensAt={announcement.opens_at}
                                onCountdownEnd={handleCountdownEnd}
                            />
                        ) : !announcement.is_open || isAfterClose ? (
                            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 text-center">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-bold mb-3">
                                    <FiClock className="w-3.5 h-3.5" />
                                    Periode Pengecekan Ditutup
                                </div>
                                <h2 className="text-lg font-bold text-gray-900 mb-1">
                                    Pengecekan Hasil Sudah Ditutup
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Periode pengecekan hasil untuk pengumuman ini telah berakhir.
                                </p>
                            </div>
                        ) : (
                            <>
                                <SnbpCheckForm
                                    slug={slug}
                                    identifierLabel={identifierLabel}
                                    identifierPlaceholder={identifierPlaceholder}
                                    onResult={setCheckResult}
                                    onForbidden={() => refetch()}
                                />

                                {checkResult && (
                                    <SnbpResultCard
                                        result={checkResult}
                                        identifierLabel={identifierLabel}
                                    />
                                )}
                            </>
                        )}
                    </section>
                )}
            </article>
        </>
    )
}

export default ModuleAnnouncementDetailPage
