"use client";

import { useState } from "react";
import {
    FaGithub,
    FaInstagram,
    FaLinkedinIn,
    FaTiktok,
    FaXTwitter,
    FaYoutube,
} from "react-icons/fa6";
import { HiArrowPath, HiOutlineEnvelope } from "react-icons/hi2";
import {
    formatCopyrightText,
    resolveSocialUrl,
    type SiteSettings,
    type SiteSocials,
} from "@/core/services/settings.service";
import { resolveImageUrl } from "@/lib/utils";
import MaintenanceCountdown from "@/core/components/maintenance/MaintenanceCountdown";
import MaintenanceRunner from "@/core/components/maintenance/MaintenanceRunner";

type MaintenanceViewProps = {
    settings: SiteSettings;
    scope?: string;
};

const SOCIAL_ITEMS: Array<{
    key: keyof SiteSocials;
    label: string;
    Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}> = [
    { key: "instagram", label: "Instagram HIMA-IF", Icon: FaInstagram },
    { key: "twitter", label: "X / Twitter HIMA-IF", Icon: FaXTwitter },
    { key: "youtube", label: "YouTube HIMA-IF", Icon: FaYoutube },
    { key: "tiktok", label: "TikTok HIMA-IF", Icon: FaTiktok },
    { key: "linkedin", label: "LinkedIn HIMA-IF", Icon: FaLinkedinIn },
    { key: "github", label: "GitHub HIMA-IF", Icon: FaGithub },
];

export default function MaintenanceView({ settings }: MaintenanceViewProps) {
    const { branding, contact, socials, status } = settings;
    const maintenance = status.maintenance;

    const [showRunner, setShowRunner] = useState<boolean>(true);

    const logoSrc = resolveImageUrl(branding.logo_url) || "/assets/logo-himaif.webp";
    const metaLabels = [
        maintenance.badge,
        maintenance.edition_label,
        maintenance.period_label,
    ]
        .map((item) => item?.trim())
        .filter((item): item is string => Boolean(item));

    const paragraphs = (maintenance.message ?? "")
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

    const hasHighlight = Boolean(
        maintenance.highlight_value?.trim() || maintenance.highlight_text?.trim()
    );
    const hasSidePanel =
        hasHighlight || Boolean(maintenance.ends_at) || maintenance.show_minigame;

    const activeSocials = SOCIAL_ITEMS.map((item) => ({
        ...item,
        url: resolveSocialUrl(item.key, socials[item.key]),
    })).filter((item): item is typeof item & { url: string } => Boolean(item.url));

    return (
        <div className="min-h-dvh flex flex-col bg-smoky/40 text-black">
            <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
                <div className="flex items-center gap-3">
                    <img
                        src={logoSrc}
                        alt={`Logo ${branding.site_name}`}
                        width={48}
                        height={48}
                        className="w-11 h-11 sm:w-12 sm:h-12 object-contain shrink-0"
                    />
                    <div className="leading-tight">
                        <p className="font-archivo text-lg sm:text-xl text-black tracking-wide">
                            {branding.site_name}
                        </p>
                        <p className="text-xs sm:text-sm text-black/70">
                            {branding.site_short_institution}
                        </p>
                    </div>
                </div>
            </header>

            <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 flex items-center">
                <div
                    className={
                        hasSidePanel
                            ? "w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
                            : "w-full max-w-2xl"
                    }
                >
                    <section className={hasSidePanel ? "lg:col-span-6 space-y-6" : "space-y-6"}>
                        {metaLabels.length > 0 && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-wider text-primary">
                                {metaLabels.map((label, idx) => (
                                    <span key={`${label}-${idx}`} className="inline-flex items-center gap-3">
                                        {idx > 0 && (
                                            <span className="text-secondary/60" aria-hidden="true">
                                                /
                                            </span>
                                        )}
                                        <span>{label}</span>
                                    </span>
                                ))}
                            </div>
                        )}

                        <h1 className="font-archivo text-3xl sm:text-4xl lg:text-5xl text-black leading-[1.12] tracking-tight">
                            {maintenance.title || "Kami sedang melakukan"}
                            {maintenance.title_accent ? (
                                <>
                                    {" "}
                                    <span className="text-primary">{maintenance.title_accent}</span>
                                </>
                            ) : null}
                        </h1>

                        {paragraphs.length > 0 && (
                            <div className="space-y-4 max-w-[60ch]">
                                {paragraphs.map((text, idx) => (
                                    <p
                                        key={idx}
                                        className="text-base sm:text-lg text-black/80 leading-relaxed"
                                    >
                                        {text}
                                    </p>
                                ))}
                            </div>
                        )}

                        <div className="pt-2 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 active:scale-[0.98] transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                                <HiArrowPath className="w-4 h-4" aria-hidden="true" />
                                <span>Muat Ulang Halaman</span>
                            </button>

                            {contact.email && (
                                <a
                                    href={`mailto:${contact.email}`}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gray-300 bg-white px-6 py-2.5 text-sm font-semibold text-black hover:bg-gray-50 active:scale-[0.98] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                >
                                    <HiOutlineEnvelope className="w-4 h-4" aria-hidden="true" />
                                    <span>Hubungi HIMA-IF</span>
                                </a>
                            )}
                        </div>

                        {maintenance.footer_note && (
                            <p className="pt-2 border-t border-gray-200/90 text-sm text-black/65 max-w-[56ch]">
                                {maintenance.footer_note}
                            </p>
                        )}
                    </section>

                    {hasSidePanel && (
                        <aside className="lg:col-span-6 space-y-4">
                            {hasHighlight && (
                                <div className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-8">
                                    {maintenance.highlight_value && (
                                        <p className="font-archivo text-5xl sm:text-6xl text-primary leading-none tracking-tight">
                                            {maintenance.highlight_value}
                                        </p>
                                    )}
                                    {maintenance.highlight_text && (
                                        <p className="mt-3 text-sm sm:text-base text-black/80 leading-relaxed max-w-[46ch]">
                                            {maintenance.highlight_text}
                                        </p>
                                    )}
                                </div>
                            )}

                            {maintenance.ends_at && (
                                <MaintenanceCountdown endsAt={maintenance.ends_at} />
                            )}

                            {maintenance.show_minigame && (
                                <div className="space-y-3">
                                    {showRunner ? (
                                        <>
                                            <MaintenanceRunner />
                                            <button
                                                type="button"
                                                onClick={() => setShowRunner(false)}
                                                className="text-xs font-medium text-black/65 hover:text-black underline underline-offset-4 cursor-pointer"
                                            >
                                                Sembunyikan permainan
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setShowRunner(true)}
                                            className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-white px-5 py-2 text-sm font-semibold text-black hover:bg-gray-50 transition cursor-pointer"
                                        >
                                            Tampilkan Maintenance Runner
                                        </button>
                                    )}
                                </div>
                            )}
                        </aside>
                    )}
                </div>
            </main>

            <footer className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 pt-4 border-t border-gray-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-black/65 text-center sm:text-left">
                    {formatCopyrightText(branding.copyright_text)}
                </p>

                {activeSocials.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {activeSocials.map(({ key, label, url, Icon }) => (
                            <a
                                key={key}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                className="inline-flex items-center justify-center w-11 h-11 rounded-full text-black/75 hover:text-primary hover:bg-white border border-transparent hover:border-gray-200 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                                <Icon className="w-4 h-4" aria-hidden={true} />
                            </a>
                        ))}
                    </div>
                )}
            </footer>
        </div>
    );
}
