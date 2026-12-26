"use client";

import { useState } from "react";
import Link from "next/link";
import { HiArrowUpRight, HiXMark } from "react-icons/hi2";
import { useSiteSettings } from "@/core/components/SiteSettingsProvider";

const STORAGE_KEY_PREFIX = "himaif-banner-dismissed:";

export default function AnnouncementBanner() {
    const { status } = useSiteSettings();
    const banner = status.banner;
    const bannerText = banner.text?.trim() ?? "";
    const bannerUrl = banner.url?.trim() ?? "";
    const dismissKey = `${STORAGE_KEY_PREFIX}${bannerText}`;

    const [dismissed, setDismissed] = useState<boolean>(() => {
        if (typeof window === "undefined" || !bannerText) return false;
        try {
            return window.sessionStorage.getItem(dismissKey) === "1";
        } catch {
            return false;
        }
    });

    if (!banner.enabled || !bannerText || dismissed) {
        return null;
    }

    const handleDismiss = () => {
        setDismissed(true);
        try {
            window.sessionStorage.setItem(dismissKey, "1");
        } catch {
            // Ignore storage restrictions
        }
    };

    const isExternal =
        bannerUrl.startsWith("http://") || bannerUrl.startsWith("https://");

    return (
        <div
            role="region"
            aria-label="Pengumuman penting"
            className="relative z-40 w-full bg-primary text-white border-b border-white/15"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-11 py-2 flex items-center justify-center gap-3 text-center">
                {bannerUrl ? (
                    isExternal ? (
                        <a
                            href={bannerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
                        >
                            <span>{bannerText}</span>
                            <HiArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                    ) : (
                        <Link
                            href={bannerUrl}
                            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white rounded"
                        >
                            <span>{bannerText}</span>
                            <HiArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </Link>
                    )
                ) : (
                    <p className="text-xs sm:text-sm font-medium text-white">{bannerText}</p>
                )}

                <button
                    type="button"
                    onClick={handleDismiss}
                    aria-label="Tutup pengumuman"
                    className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full text-white/85 hover:text-white hover:bg-white/15 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                    <HiXMark className="w-4 h-4" aria-hidden="true" />
                </button>
            </div>
        </div>
    );
}
