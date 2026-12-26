'use client'

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { FaInstagram } from "react-icons/fa6";
import { HiOutlineEnvelope } from "react-icons/hi2";
import { FiArrowLeft, FiCheck, FiShare2 } from "react-icons/fi";
import { useSharePage } from "@/modules/talents/hooks/use-share-page";
import { useSiteSettings } from "@/core/components/SiteSettingsProvider";
import { resolveSocialUrl } from "@/core/services/settings.service";

const emptySubscribe = () => () => {};
const getClientDate = () =>
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

const TalentNavbar = () => {
    const { contact, socials } = useSiteSettings();
    const instagramUrl = resolveSocialUrl("instagram", socials.instagram);
    const [scrolled, setScrolled] = useState(false);
    const { share, copied } = useSharePage();
    const dateStr = useSyncExternalStore(emptySubscribe, getClientDate, () => "");

    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 10);
        window.addEventListener("scroll", handler, { passive: true });
        return () => window.removeEventListener("scroll", handler);
    }, []);

    return (
        <header className="w-full sticky top-0 z-50">
            {/* Top Utility Bar */}
            <div className="bg-primary text-white text-xs py-1.5 px-4 hidden sm:flex items-center justify-between">
                <div className="flex items-center gap-2 overflow-hidden flex-1">
                    <span className="bg-white text-primary font-extrabold text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-wider shrink-0">
                        Portfolio
                    </span>
                    <p className="truncate font-medium text-white/90">
                        Portofolio Publik Mahasiswa &amp; Alumni HIMA-IF UBSI PSDKU Sukabumi
                    </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                    <Link
                        href="/"
                        className="hover:underline opacity-90 transition focus-visible:outline-2 focus-visible:outline-white rounded"
                    >
                        &larr; Kembali ke Portal Utama
                    </Link>
                    <span className="opacity-40" aria-hidden="true">|</span>
                    <span className="opacity-80">{dateStr}</span>
                </div>
            </div>

            {/* Main Header */}
            <div
                className={`bg-white border-b border-gray-200/80 transition-shadow duration-200 ${
                    scrolled ? "shadow-sm" : ""
                }`}
            >
                <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
                    <Link
                        href="/"
                        className="flex items-center gap-2 sm:gap-3 min-w-0 group focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
                    >
                        <img
                            src="/assets/logo-himaif.webp"
                            alt="Logo HIMA-IF"
                            width={44}
                            height={44}
                            className="w-9 h-9 sm:w-11 sm:h-11 object-contain shrink-0"
                        />
                        <div className="leading-tight min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="text-base sm:text-xl font-black text-primary tracking-tight group-hover:opacity-80 transition whitespace-nowrap">
                                    HIMA<span className="text-secondary">-IF</span>
                                </span>
                                <span className="text-[9px] sm:text-[10px] font-extrabold bg-primary text-white px-1.5 py-0.5 rounded tracking-wider uppercase shrink-0">
                                    Portfolio
                                </span>
                            </div>
                            <p className="text-[10px] text-gray-500 font-medium truncate">
                                UBSI PSDKU Sukabumi
                            </p>
                        </div>
                    </Link>

                    <nav aria-label="Navigasi profil" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        {instagramUrl && (
                            <a
                                href={instagramUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram HIMA-IF"
                                className="hidden md:flex w-10 h-10 items-center justify-center rounded-xl hover:bg-gray-100 transition text-gray-600 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                            >
                                <FaInstagram className="w-4 h-4" aria-hidden="true" />
                            </a>
                        )}
                        {contact.email && (
                            <a
                                href={`mailto:${contact.email}`}
                                aria-label="Email HIMA-IF"
                                className="hidden md:flex w-10 h-10 items-center justify-center rounded-xl hover:bg-gray-100 transition text-gray-600 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                            >
                                <HiOutlineEnvelope className="w-4 h-4" aria-hidden="true" />
                            </a>
                        )}

                        <button
                            type="button"
                            onClick={() => share()}
                            aria-label={copied ? "Tautan tersalin" : "Bagikan portofolio"}
                            className={`inline-flex items-center justify-center gap-1.5 h-10 w-10 sm:w-auto sm:px-3.5 rounded-xl text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-primary ${
                                copied
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-primary/10 text-primary hover:bg-primary/15"
                            }`}
                        >
                            {copied ? (
                                <>
                                    <FiCheck className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-emerald-600" aria-hidden="true" />
                                    <span className="hidden sm:inline text-emerald-700">Tersalin</span>
                                </>
                            ) : (
                                <>
                                    <FiShare2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                                    <span className="hidden sm:inline">Bagikan</span>
                                </>
                            )}
                        </button>

                        <Link
                            href="/"
                            className="sm:hidden inline-flex items-center gap-1 h-10 px-3 rounded-xl text-xs font-semibold bg-primary text-white hover:bg-primary/90 transition focus-visible:outline-2 focus-visible:outline-primary"
                        >
                            <FiArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Portal</span>
                        </Link>
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default TalentNavbar;
