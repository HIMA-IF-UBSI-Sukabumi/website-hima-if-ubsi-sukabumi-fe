'use client'

import Link from 'next/link'
import { FiArrowRight, FiCalendar, FiClock, FiFileText, FiAward } from 'react-icons/fi'
import type { AnnouncementItem } from '@/modules/announcements/services/api/announcement.service'
import { formatTimestamp, formatTimestampWithTime } from '@/lib/utils'

type AnnouncementCardProps = {
    announcement: AnnouncementItem
}

function getSnbpStatus(item: AnnouncementItem) {
    if (item.is_open) {
        return {
            label: 'Dibuka',
            className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        }
    }
    if (item.opens_at && new Date(item.opens_at).getTime() > Date.now()) {
        return {
            label: 'Segera Dibuka',
            className: 'bg-amber-50 text-amber-700 border-amber-200',
        }
    }
    return {
        label: 'Ditutup',
        className: 'bg-gray-100 text-gray-600 border-gray-200',
    }
}

const AnnouncementCard = ({ announcement }: AnnouncementCardProps) => {
    const isSnbp = announcement.type === 'snbp'
    const snbpStatus = isSnbp ? getSnbpStatus(announcement) : null
    const publishedDate = announcement.published_at ?? announcement.created_at

    return (
        <Link
            href={`/${announcement.slug}`}
            className="group flex flex-col justify-between bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 hover:border-primary/30 hover:shadow-md transition-all duration-200"
        >
            <div>
                {/* Badges */}
                <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span
                        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md ${
                            isSnbp
                                ? 'bg-primary/10 text-primary'
                                : 'bg-slate-100 text-slate-700'
                        }`}
                    >
                        {isSnbp ? (
                            <FiAward className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                            <FiFileText className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {isSnbp ? 'Cek Hasil' : 'Pengumuman'}
                    </span>

                    {snbpStatus && (
                        <span
                            className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-md border ${snbpStatus.className}`}
                        >
                            {snbpStatus.label}
                        </span>
                    )}
                </div>

                {/* Title */}
                <h2 className="text-base sm:text-lg font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                    {announcement.title}
                </h2>
            </div>

            {/* Meta & CTA */}
            <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between gap-3 text-xs text-gray-500">
                <div className="flex flex-col gap-1 min-w-0">
                    <span className="inline-flex items-center gap-1.5 truncate">
                        <FiCalendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        {formatTimestamp(publishedDate)}
                    </span>
                    {isSnbp && !announcement.is_open && announcement.opens_at && (
                        <span className="inline-flex items-center gap-1.5 text-amber-700 font-medium truncate">
                            <FiClock className="w-3.5 h-3.5 shrink-0" />
                            Dibuka {formatTimestampWithTime(announcement.opens_at)}
                        </span>
                    )}
                </div>

                <span className="inline-flex items-center gap-1 font-semibold text-primary shrink-0 group-hover:translate-x-0.5 transition-transform">
                    {isSnbp ? 'Buka' : 'Baca'}
                    <FiArrowRight className="w-3.5 h-3.5" />
                </span>
            </div>
        </Link>
    )
}

export default AnnouncementCard
