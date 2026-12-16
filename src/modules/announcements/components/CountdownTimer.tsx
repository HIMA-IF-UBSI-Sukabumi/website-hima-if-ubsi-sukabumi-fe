'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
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
        endedRef.current = false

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
        <div className="text-center text-gray-300 py-2">
            <h2 className="text-base sm:text-lg mb-5 text-gray-200 font-medium">
                Pengumuman Akan Dibuka Dalam
            </h2>

            <div className="flex justify-center gap-3 sm:gap-5 mb-6 flex-wrap">
                {blocks.map((block) => (
                    <div
                        key={block.label}
                        className="bg-black/60 backdrop-blur-md px-5 sm:px-7 py-4 sm:py-6 rounded-xl text-2xl sm:text-4xl font-extrabold text-white shadow-lg min-w-[74px] sm:min-w-[100px] border border-white/10"
                    >
                        <span className="tabular-nums">{mounted ? block.value : '--'}</span>
                        <div className="text-xs sm:text-sm text-gray-400 mt-1 font-medium">
                            {block.label}
                        </div>
                    </div>
                ))}
            </div>

            <p className="text-sm sm:text-base text-gray-300">
                Dibuka pada:{' '}
                <span className="font-semibold text-white">
                    {formatTimestampWithTime(opensAt)} WIB
                </span>
            </p>
            <p className="text-xs text-gray-400 mt-2">
                Halaman ini akan otomatis membuka form pengecekan saat waktu tiba.
            </p>
        </div>
    )
}

export default CountdownTimer
