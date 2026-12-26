"use client";

import { useEffect, useState } from "react";

type MaintenanceCountdownProps = {
    endsAt: string;
};

type TimeLeft = {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    done: boolean;
};

function computeTimeLeft(targetMs: number): TimeLeft {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
    }
    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { days, hours, minutes, seconds, done: false };
}

function pad(value: number): string {
    return String(value).padStart(2, "0");
}

export default function MaintenanceCountdown({ endsAt }: MaintenanceCountdownProps) {
    const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

    useEffect(() => {
        const iso = endsAt.includes(" ") ? endsAt.replace(" ", "T") : endsAt;
        const targetMs = new Date(iso).getTime();
        if (Number.isNaN(targetMs)) return;

        const update = () => {
            setTimeLeft(computeTimeLeft(targetMs));
        };

        const raf = window.requestAnimationFrame(update);
        const timer = window.setInterval(update, 1000);

        return () => {
            window.cancelAnimationFrame(raf);
            window.clearInterval(timer);
        };
    }, [endsAt]);

    if (!timeLeft) return null;

    if (timeLeft.done) {
        return (
            <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-black/75">
                    Estimasi selesai
                </p>
                <p className="mt-1 text-sm font-medium text-black">
                    Waktu pemeliharaan sudah berakhir. Muat ulang halaman untuk mengecek status terbaru.
                </p>
            </div>
        );
    }

    const segments = [
        { label: "Hari", value: pad(timeLeft.days) },
        { label: "Jam", value: pad(timeLeft.hours) },
        { label: "Menit", value: pad(timeLeft.minutes) },
        { label: "Detik", value: pad(timeLeft.seconds) },
    ];

    return (
        <div
            className="rounded-2xl border border-gray-200 bg-white p-5"
            aria-label="Hitung mundur estimasi pemeliharaan selesai"
        >
            <p className="text-xs font-semibold uppercase tracking-wider text-black/75">
                Estimasi dibuka kembali dalam
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2">
                {segments.map((segment) => (
                    <div
                        key={segment.label}
                        className="rounded-xl bg-smoky/60 border border-gray-200/80 px-2 py-2.5 text-center"
                    >
                        <span className="block font-archivo text-xl sm:text-2xl text-primary tabular-nums leading-none">
                            {segment.value}
                        </span>
                        <span className="mt-1 block text-[11px] font-medium text-black/70">
                            {segment.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
