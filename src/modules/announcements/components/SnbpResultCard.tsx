'use client'

import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { FiCheckCircle, FiInfo, FiXCircle } from 'react-icons/fi'
import type {
    AnnouncementCheckResponse,
    AnnouncementResultType,
} from '@/modules/announcements/services/api/announcement.service'

type SnbpResultCardProps = {
    result: AnnouncementCheckResponse
    identifierLabel: string
}

const RESULT_THEMES: Record<
    AnnouncementResultType,
    {
        wrapper: string
        headerBg: string
        badge: string
        iconColor: string
    }
> = {
    passed: {
        wrapper: 'border-emerald-200 bg-white',
        headerBg: 'bg-emerald-600 text-white',
        badge: 'bg-white/20 text-white',
        iconColor: 'text-white',
    },
    failed: {
        wrapper: 'border-red-200 bg-white',
        headerBg: 'bg-red-600 text-white',
        badge: 'bg-white/20 text-white',
        iconColor: 'text-white',
    },
    info: {
        wrapper: 'border-blue-200 bg-white',
        headerBg: 'bg-primary text-white',
        badge: 'bg-white/20 text-white',
        iconColor: 'text-white',
    },
}

const SnbpResultCard = ({ result, identifierLabel }: SnbpResultCardProps) => {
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
            <div className="rounded-2xl border border-red-200 bg-white overflow-hidden animate-[fadeIn_0.3s_ease]">
                <div className="bg-red-600 text-white px-6 py-4 flex items-center gap-3">
                    <FiXCircle className="w-6 h-6 shrink-0" />
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                            Hasil Pengecekan
                        </p>
                        <h3 className="text-base sm:text-lg font-bold">{result.title}</h3>
                    </div>
                </div>
                <div className="p-6">
                    <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                        {result.message}
                    </p>
                </div>
            </div>
        )
    }

    const { entry } = result
    const theme = RESULT_THEMES[entry.result_type] ?? RESULT_THEMES.info
    const metadataEntries = entry.metadata
        ? Object.entries(entry.metadata).filter(([, val]) => val !== null && val !== '')
        : []

    const StatusIcon =
        entry.result_type === 'passed'
            ? FiCheckCircle
            : entry.result_type === 'failed'
              ? FiXCircle
              : FiInfo

    return (
        <div className={`rounded-2xl border overflow-hidden animate-[fadeIn_0.3s_ease] ${theme.wrapper}`}>
            {/* Result Banner */}
            <div className={`px-6 py-5 flex flex-wrap items-center justify-between gap-3 ${theme.headerBg}`}>
                <div className="flex items-center gap-3">
                    <StatusIcon className={`w-7 h-7 shrink-0 ${theme.iconColor}`} />
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                            Hasil Seleksi
                        </p>
                        <h3 className="text-lg sm:text-xl font-extrabold leading-tight">
                            {entry.name}
                        </h3>
                    </div>
                </div>

                {entry.result_badge && (
                    <span className={`text-xs font-extrabold px-3 py-1.5 rounded-lg uppercase tracking-wider ${theme.badge}`}>
                        {entry.result_badge}
                    </span>
                )}
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-4 border-b border-gray-100 text-sm">
                    <div>
                        <span className="text-gray-400 text-xs block">{identifierLabel}</span>
                        <span className="font-bold text-gray-900 tabular-nums">{entry.identifier}</span>
                    </div>
                    <div>
                        <span className="text-gray-400 text-xs block">Nama Peserta</span>
                        <span className="font-bold text-gray-900">{entry.name}</span>
                    </div>
                </div>

                {entry.message && (
                    <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                        {entry.message}
                    </p>
                )}

                {metadataEntries.length > 0 && (
                    <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                            Informasi Tambahan
                        </p>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {metadataEntries.map(([key, value]) => (
                                <div key={key} className="bg-white rounded-lg px-3.5 py-2.5 border border-gray-100">
                                    <dt className="text-xs text-gray-400 font-medium">{key}</dt>
                                    <dd className="text-sm font-bold text-gray-900 mt-0.5">
                                        {String(value)}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                )}
            </div>
        </div>
    )
}

export default SnbpResultCard
