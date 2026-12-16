'use client'

import { useState, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import {
    FiArrowLeft,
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
import AnnouncementFooter from '@/modules/announcements/components/AnnouncementFooter'
import SnbpRevealShell, {
    type SnbpRevealTone,
} from '@/modules/announcements/components/SnbpRevealShell'
import CountdownTimer from '@/modules/announcements/components/CountdownTimer'
import SnbpCheckForm from '@/modules/announcements/components/SnbpCheckForm'
import SnbpResultCard from '@/modules/announcements/components/SnbpResultCard'

type ModuleAnnouncementDetailPageProps = {
    slug: string
    initialAnnouncement?: AnnouncementDetail
}

function getRevealHeader(
    announcement: AnnouncementDetail,
    isBeforeOpen: boolean,
    isClosed: boolean,
    checkResult: AnnouncementCheckResponse | null,
): { tone: SnbpRevealTone; headerTitle: string; subtitle?: string } {
    if (isBeforeOpen) {
        return {
            tone: 'countdown',
            headerTitle: announcement.title,
            subtitle: 'Hitung Mundur Pengumuman',
        }
    }

    if (isClosed) {
        return {
            tone: 'closed',
            headerTitle: announcement.title,
            subtitle: 'Periode Pengecekan Ditutup',
        }
    }

    if (!checkResult) {
        return {
            tone: 'form',
            headerTitle: announcement.title,
            subtitle: 'Cek Hasil Pengumuman',
        }
    }

    if (!checkResult.found) {
        return {
            tone: 'failed',
            headerTitle: checkResult.title || 'Mohon Maaf, Data Tidak Ditemukan',
            subtitle: announcement.title,
        }
    }

    if (checkResult.entry.result_type === 'passed') {
        return {
            tone: 'passed',
            headerTitle: 'Selamat! Anda dinyatakan lulus',
            subtitle: announcement.title,
        }
    }

    if (checkResult.entry.result_type === 'failed') {
        return {
            tone: 'failed',
            headerTitle: 'Mohon Maaf, Anda dinyatakan belum lulus',
            subtitle: announcement.title,
        }
    }

    return {
        tone: 'info',
        headerTitle: announcement.title,
        subtitle: 'Informasi Hasil Seleksi',
    }
}

const ModuleAnnouncementDetailPage = ({
    slug,
    initialAnnouncement,
}: ModuleAnnouncementDetailPageProps) => {
    const axios = useAxios()
    const [checkResult, setCheckResult] = useState<AnnouncementCheckResponse | null>(null)
    const [copied, setCopied] = useState(false)
    const [nowMs] = useState(() => Date.now())

    const { data, isLoading, isError, refetch, dataUpdatedAt } = useQuery({
        queryKey: ['announcement-detail', slug],
        queryFn: async () => await announcementService.findBySlug(axios, slug),
        initialData: initialAnnouncement ? { announcement: initialAnnouncement } : undefined,
        initialDataUpdatedAt: 0,
        staleTime: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: true,
    })

    const effectiveNowMs = dataUpdatedAt || nowMs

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
            <div className="flex min-h-screen flex-col bg-gray-50/50">
                <AnnouncementNavbar />
                <main className="flex-1">
                    <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse space-y-5">
                        <div className="h-4 w-32 bg-gray-200 rounded" />
                        <div className="h-8 w-3/4 bg-gray-200 rounded" />
                        <div className="h-4 w-48 bg-gray-200 rounded" />
                        <div className="h-56 bg-white rounded-2xl border border-gray-100" />
                    </div>
                </main>
                <AnnouncementFooter />
            </div>
        )
    }

    if (isError || !announcement) {
        return (
            <div className="flex min-h-screen flex-col bg-gray-50/50">
                <AnnouncementNavbar />
                <main className="flex-1">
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
                </main>
                <AnnouncementFooter />
            </div>
        )
    }

    const publishedDate = announcement.published_at ?? announcement.created_at

    // ── SNBP REVEAL UI ──
    if (announcement.type === 'snbp') {
        const opensAtMs = announcement.opens_at ? new Date(announcement.opens_at).getTime() : null
        const closesAtMs = announcement.closes_at ? new Date(announcement.closes_at).getTime() : null
        const isBeforeOpen = !announcement.is_open && opensAtMs !== null && opensAtMs > effectiveNowMs
        const isAfterClose = !announcement.is_open && closesAtMs !== null && closesAtMs <= effectiveNowMs
        const isClosed = !announcement.is_open && !isBeforeOpen

        const identifierLabel = announcement.identifier_label || 'NIM / Nomor Peserta'
        const identifierPlaceholder =
            announcement.identifier_placeholder || `Masukkan ${identifierLabel}`

        const { tone, headerTitle, subtitle } = getRevealHeader(
            announcement,
            isBeforeOpen,
            isClosed || isAfterClose,
            checkResult,
        )

        return (
            <SnbpRevealShell
                tone={tone}
                headerTitle={headerTitle}
                subtitle={subtitle}
                onShare={handleShare}
                copied={copied}
            >
                {isBeforeOpen && announcement.opens_at ? (
                    <CountdownTimer
                        opensAt={announcement.opens_at}
                        onCountdownEnd={handleCountdownEnd}
                    />
                ) : isClosed || isAfterClose ? (
                    <div className="text-center py-6 space-y-2">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-gray-200 text-xs font-semibold">
                            <FiClock className="w-3.5 h-3.5" />
                            Periode Pengecekan Ditutup
                        </div>
                        <h2 className="text-lg font-bold text-white">
                            Pengecekan Hasil Sudah Ditutup
                        </h2>
                        <p className="text-sm text-gray-300">
                            {announcement.closes_at
                                ? `Periode pengecekan berakhir pada ${formatTimestampWithTime(announcement.closes_at)} WIB.`
                                : 'Periode pengecekan hasil untuk pengumuman ini telah berakhir.'}
                        </p>
                    </div>
                ) : checkResult ? (
                    <SnbpResultCard
                        result={checkResult}
                        identifierLabel={identifierLabel}
                        publishedAt={publishedDate}
                        onReset={() => setCheckResult(null)}
                    />
                ) : (
                    <SnbpCheckForm
                        slug={slug}
                        identifierLabel={identifierLabel}
                        identifierPlaceholder={identifierPlaceholder}
                        introContent={announcement.content}
                        onResult={setCheckResult}
                        onForbidden={() => refetch()}
                    />
                )}
            </SnbpRevealShell>
        )
    }

    // ── GENERAL ANNOUNCEMENT UI ──
    return (
        <div className="flex min-h-screen flex-col bg-gray-50/50">
            <AnnouncementNavbar activeType="general" />

            <main className="flex-1">
                <article className="max-w-4xl mx-auto px-4 py-8 sm:py-10">
                    <div className="mb-6">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-primary transition"
                        >
                            <FiArrowLeft className="w-4 h-4" />
                            Semua Pengumuman
                        </Link>
                    </div>

                    <header className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 mb-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                                <FiFileText className="w-3.5 h-3.5" />
                                Pengumuman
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
                        </div>
                    </header>

                    {announcement.content && (
                        <section className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-8">
                            <div
                                className="prose prose-slate max-w-none prose-headings:font-bold prose-a:text-primary"
                                dangerouslySetInnerHTML={{ __html: announcement.content }}
                            />
                        </section>
                    )}
                </article>
            </main>

            <AnnouncementFooter />
        </div>
    )
}

export default ModuleAnnouncementDetailPage
