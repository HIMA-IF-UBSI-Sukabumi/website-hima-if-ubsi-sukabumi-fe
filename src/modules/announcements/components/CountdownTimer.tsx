'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { FiClock } from 'react-icons/fi'
import { formatTimestampWithTime } from '@/lib/utils'

type CountdownTimerProps = {
    opensAt: string
    onCountdownEnd?: () => void
}

type TimeLeft = {
    days: number
    hours: number
    minutes: number
    seconds: number
}

function calculateTimeLeft(targetMs: number): TimeLeft | null {
    const diff = targetMs - Date.now()
    if (diff <= 0) return null

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
    const minutes = Math.floor((diff / (1000 * 60)) % 60)
    const seconds = Math.floor((diff / 1000) % 60)

    return { days, hours, minutes, seconds }
}

function padZero(value: number) {
    return String(value).padStart(2, '0')
}

const CountdownTimer = ({ opensAt, onCountdownEnd }: CountdownTimerProps) => {
    const targetMs = new Date(opensAt).getTime()
    const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)
    const mounted = useSyncExternalStore(
        () => () => {},
        () => true,
        () => false,
    )
    const endedRef = useRef(false)

    useEffect(() => {
        const tick = () => {
            const next = calculateTimeLeft(targetMs)
            setTimeLeft(next)
            if (!next && !endedRef.current) {
                endedRef.current = true
                onCountdownEnd?.()
            }
        }

        const initialTimeout = setTimeout(tick, 0)
        const interval = setInterval(tick, 1000)

        return () => {
            clearTimeout(initialTimeout)
            clearInterval(interval)
        }
    }, [targetMs, onCountdownEnd])

    const blocks = [
        { label: 'Hari', value: timeLeft ? padZero(timeLeft.days) : '--' },
        { label: 'Jam', value: timeLeft ? padZero(timeLeft.hours) : '--' },
        { label: 'Menit', value: timeLeft ? padZero(timeLeft.minutes) : '--' },
        { label: 'Detik', value: timeLeft ? padZero(timeLeft.seconds) : '--' },
    ]

    return (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold mb-4">
                <FiClock className="w-3.5 h-3.5" />
                Pengumuman Belum Dibuka
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                Hitung Mundur Pembukaan Hasil
            </h2>
            <p className="text-sm text-gray-500 mb-6">
                Hasil dapat dicek mulai{' '}
                <span className="font-semibold text-gray-800">
                    {formatTimestampWithTime(opensAt)} WIB
                </span>
            </p>

            <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto">
                {blocks.map((block) => (
                    <div
                        key={block.label}
                        className="bg-smoky rounded-xl py-3 sm:py-4 px-2 border border-gray-200/70"
                    >
                        <div className="text-2xl sm:text-3xl font-black text-primary tabular-nums">
                            {mounted ? block.value : '--'}
                        </div>
                        <div className="text-[11px] sm:text-xs font-semibold text-gray-500 mt-1 uppercase tracking-wider">
                            {block.label}
                        </div>
                    </div>
                ))}
            </div>

            <p className="text-xs text-gray-400 mt-6">
                Halaman ini akan otomatis membuka form pengecekan saat waktu tiba.
            </p>
        </div>
    )
}

export default CountdownTimer
