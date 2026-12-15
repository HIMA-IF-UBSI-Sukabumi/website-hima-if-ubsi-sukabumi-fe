'use client'

import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { FiArrowLeft } from 'react-icons/fi'
import { formatTimestamp } from '@/lib/utils'
import type {
    AnnouncementCheckResponse,
    AnnouncementResultType,
} from '@/modules/announcements/services/api/announcement.service'

type SnbpResultCardProps = {
    result: AnnouncementCheckResponse
    identifierLabel: string
    publishedAt?: string | null
    onReset: () => void
}

const QUOTES = [
    'Kesuksesan bukanlah akhir, melainkan awal dari perjalanan baru.',
    'Ini bukan garis akhir, ini checkpoint.',
    'Langkah kecil hari ini adalah awal dari mimpi besar esok hari.',
    'Selamat atas pencapaianmu hari ini.',
    'Level selesai. Saatnya naik ke stage berikutnya.',
]

const STATUS_BADGE_CLASSES: Record<AnnouncementResultType, string> = {
    passed: 'bg-green-500/20 text-green-300',
    failed: 'bg-red-500/20 text-red-300',
    info: 'bg-sky-500/20 text-sky-300',
}

function pickQuote(seed: string) {
    let sum = 0
    for (let i = 0; i < seed.length; i++) {
        sum += seed.charCodeAt(i)
    }
    return QUOTES[sum % QUOTES.length]
}

const SnbpResultCard = ({
    result,
    identifierLabel,
    publishedAt,
    onReset,
}: SnbpResultCardProps) => {
    const isPassed = result.found && result.entry.result_type === 'passed'

    useEffect(() => {
        if (!isPassed) return
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (prefersReducedMotion) return

        confetti({
            particleCount: 70,
            spread: 65,
            origin: { y: 0.6 },
        })
    }, [isPassed, result])

    if (!result.found) {
        return (
            <div className="space-y-5 animate-[fadeIn_0.3s_ease]">
                <div>
                    <p className="text-red-300 font-bold text-xs sm:text-sm uppercase tracking-wider">
                        Hasil Pengecekan
                    </p>
                    <h2 className="text-2xl sm:text-3xl text-white font-bold mt-1">
                        {result.title}
                    </h2>
                    {publishedAt && (
                        <p className="text-gray-300 text-xs sm:text-sm mt-2">
                            Diumumkan pada: {formatTimestamp(publishedAt)}
                        </p>
                    )}
                </div>

                <div className="bg-white rounded-lg w-full px-4 py-3 text-gray-900 text-sm leading-relaxed">
                    {result.message}
                </div>

                <div>
                    <button
                        type="button"
                        onClick={onReset}
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition cursor-pointer"
                    >
                        <FiArrowLeft className="w-4 h-4" />
                        Cek {identifierLabel} Lain
                    </button>
                </div>
            </div>
        )
    }

    const { entry } = result
    const badgeClass = STATUS_BADGE_CLASSES[entry.result_type] ?? STATUS_BADGE_CLASSES.info
    const metadataEntries = entry.metadata
        ? Object.entries(entry.metadata).filter(([, val]) => val !== null && val !== '')
        : []
    const quote = entry.result_type === 'passed' ? pickQuote(entry.identifier + entry.name) : null

    return (
        <div className="space-y-5 animate-[fadeIn_0.3s_ease]">
            {/* Main Identity & Status */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div>
                    <p className="text-sky-300 font-bold text-sm sm:text-base">
                        {identifierLabel} {entry.identifier}
                    </p>

                    <h2 className="text-2xl sm:text-4xl text-white font-bold mt-0.5">
                        {entry.name}
                    </h2>

                    <div className="flex flex-wrap items-center gap-3 mt-2.5">
                        {entry.result_badge && (
                            <span
                                className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold uppercase ${badgeClass}`}
                            >
                                {entry.result_badge}
                            </span>
                        )}
                    </div>

                    {publishedAt && (
                        <p className="text-gray-300 text-xs sm:text-sm mt-3">
                            Diumumkan pada: {formatTimestamp(publishedAt)}
                        </p>
                    )}
                </div>
            </div>

            {/* Metadata Grid */}
            {metadataEntries.length > 0 && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {metadataEntries.map(([key, value]) => (
                        <div
                            key={key}
                            className="bg-white/10 border border-white/10 rounded-xl px-4 py-3"
                        >
                            <dt className="text-xs text-gray-300 font-medium">{key}</dt>
                            <dd className="text-sm sm:text-base font-bold text-white mt-0.5">
                                {String(value)}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}

            {/* Quote (for passed) */}
            {quote && (
                <p className="text-gray-300 text-xs sm:text-sm italic max-w-xl border-l-2 border-sky-400 pl-3">
                    &ldquo;{quote}&rdquo;
                </p>
            )}

            {/* Information Box (white card like announcement-reveal.html) */}
            {entry.message && (
                <div className="bg-white rounded-lg w-full px-4 py-3 text-gray-900 text-sm leading-relaxed">
                    {entry.message}
                </div>
            )}

            {/* Reset button */}
            <div>
                <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition cursor-pointer"
                >
                    <FiArrowLeft className="w-4 h-4" />
                    Cek {identifierLabel} Lain
                </button>
            </div>
        </div>
    )
}

export default SnbpResultCard
