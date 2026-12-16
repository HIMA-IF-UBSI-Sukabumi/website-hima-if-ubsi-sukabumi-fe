'use client'

import Link from 'next/link'
import Image from 'next/image'
import { FiArrowLeft, FiShare2 } from 'react-icons/fi'

export type SnbpRevealTone = 'countdown' | 'form' | 'passed' | 'failed' | 'info' | 'closed'

const TONE_HEADER_CLASSES: Record<SnbpRevealTone, string> = {
    countdown: 'bg-gradient-to-r from-amber-700 via-amber-600 to-amber-500 shadow-amber-500/20',
    form: 'bg-gradient-to-r from-primary via-indigo-800 to-indigo-600 shadow-indigo-500/20',
    passed: 'bg-gradient-to-r from-sky-800 via-sky-700 to-sky-500 shadow-sky-500/20',
    failed: 'bg-gradient-to-r from-red-800 via-red-700 to-red-500 shadow-red-500/20',
    info: 'bg-gradient-to-r from-sky-800 via-sky-700 to-sky-500 shadow-sky-500/20',
    closed: 'bg-gradient-to-r from-slate-800 via-slate-700 to-slate-600 shadow-slate-500/20',
}

type SnbpRevealShellProps = {
    tone: SnbpRevealTone
    headerTitle: string
    subtitle?: string
    onShare?: () => void
    copied?: boolean
    children: React.ReactNode
}

const SnbpRevealShell = ({
    tone,
    headerTitle,
    subtitle,
    onShare,
    copied = false,
    children,
}: SnbpRevealShellProps) => {
    const headerGradient = TONE_HEADER_CLASSES[tone]

    return (
        <div className="min-h-dvh relative text-white">
            {/* Fixed Blurred Background */}
            <div
                className="fixed inset-0 -z-20 bg-cover bg-center grayscale blur-[3px] scale-105"
                style={{ backgroundImage: "url('/assets/aurora.webp')" }}
                aria-hidden="true"
            />
            <div className="fixed inset-0 -z-10 bg-black/55" aria-hidden="true" />

            {/* Centered Reveal Container */}
            <div className="min-h-dvh flex items-start lg:items-center justify-center p-4 pt-8 lg:pt-4">
                <div className="relative z-10 max-w-5xl w-full">
                    {/* Top Navigation */}
                    <div className="flex items-center justify-between gap-3 mb-3 px-1">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-300 hover:text-white transition"
                        >
                            <FiArrowLeft className="w-4 h-4" />
                            Kembali ke Daftar Pengumuman
                        </Link>

                        {onShare && (
                            <button
                                type="button"
                                onClick={onShare}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-300 hover:text-white px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
                            >
                                <FiShare2 className="w-3.5 h-3.5" />
                                {copied ? 'Link Disalin!' : 'Bagikan'}
                            </button>
                        )}
                    </div>

                    {/* Header Banner */}
                    <div
                        className={`flex flex-col sm:flex-row items-center sm:justify-between gap-3 px-5 sm:px-8 py-4 rounded-t-xl shadow-lg ${headerGradient}`}
                    >
                        <div className="text-center sm:text-left">
                            {subtitle && (
                                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-white/75 mb-0.5">
                                    {subtitle}
                                </p>
                            )}
                            <h1 className="text-lg sm:text-2xl lg:text-3xl text-white font-bold uppercase tracking-tight">
                                {headerTitle}
                            </h1>
                        </div>

                        <Image
                            src="/assets/logo-himaif.webp"
                            alt="Logo HIMA-IF"
                            width={80}
                            height={80}
                            className="w-16 sm:w-20 h-auto object-contain shrink-0"
                        />
                    </div>

                    {/* Dark Glass Body */}
                    <div className="bg-black/45 backdrop-blur-md px-5 sm:px-8 py-6 flex flex-col gap-5 rounded-b-xl shadow-xl border border-white/10 border-t-0">
                        {children}
                    </div>

                    {/* Compact Footer */}
                    <div className="mt-4 text-center text-gray-400 text-xs px-4">
                        © {new Date().getFullYear()} HIMA-IF UBSI PSDKU Sukabumi • All rights reserved
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SnbpRevealShell
