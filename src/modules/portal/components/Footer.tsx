"use client";

import Link from "next/link";
import { HiOutlineEnvelope } from "react-icons/hi2";
import {
    FaGithub,
    FaInstagram,
    FaLinkedinIn,
    FaTiktok,
    FaXTwitter,
    FaYoutube,
} from "react-icons/fa6";
import { menus } from "@/modules/portal/components/Navbar";
import { useSiteSettings } from "@/core/components/SiteSettingsProvider";
import {
    formatCopyrightText,
    resolveSocialUrl,
    type SiteSocials,
} from "@/core/services/settings.service";
import { resolveImageUrl } from "@/lib/utils";

const SOCIAL_ITEMS: Array<{
    key: keyof SiteSocials;
    label: string;
    Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}> = [
    { key: "instagram", label: "Instagram", Icon: FaInstagram },
    { key: "twitter", label: "X / Twitter", Icon: FaXTwitter },
    { key: "youtube", label: "YouTube", Icon: FaYoutube },
    { key: "tiktok", label: "TikTok", Icon: FaTiktok },
    { key: "linkedin", label: "LinkedIn", Icon: FaLinkedinIn },
    { key: "github", label: "GitHub", Icon: FaGithub },
];

const Footer = () => {
    const { branding, contact, socials, features } = useSiteSettings();
    const logoUrl = resolveImageUrl(branding.logo_url) || "/assets/logo-himaif.webp";

    const visibleMenus = menus.filter(
        (menu) => !menu.featureKey || features[menu.featureKey] !== false
    );

    const activeSocials = SOCIAL_ITEMS.map((item) => ({
        ...item,
        url: resolveSocialUrl(item.key, socials[item.key]),
    })).filter((item): item is typeof item & { url: string } => Boolean(item.url));

    return (
        <footer className="w-full bg-primary rounded-t-[56px] sm:rounded-t-[72px] md:rounded-t-[100px] lg:rounded-t-[120px]">
            <div className="max-w-7xl mx-auto px-4 py-12 sm:py-14 md:py-16 flex flex-col items-center text-white">
                <div className="flex items-center gap-3 sm:gap-4">
                    <img
                        src={logoUrl}
                        alt={branding.site_name}
                        className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 pointer-events-none object-contain"
                    />
                    <div className="flex flex-col leading-tight">
                        <h2 className="text-3xl sm:text-4xl md:text-6xl font-black tracking-wide bg-linear-to-b from-white to-black/10 bg-clip-text text-transparent">
                            {branding.site_name}
                        </h2>
                        <p className="text-sm sm:text-base md:text-xl tracking-wide opacity-90">
                            {branding.site_short_institution}
                        </p>
                    </div>
                </div>
                <nav className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 sm:gap-x-12 text-sm sm:text-base opacity-90">
                    {visibleMenus.map((menu) => (
                        <Link
                            key={menu.href}
                            href={menu.href}
                            className="hover:underline transition font-semibold"
                        >
                            {menu.label}
                        </Link>
                    ))}
                </nav>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {activeSocials.map(({ key, label, url, Icon }) => (
                        <a
                            key={key}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${label} ${branding.site_name}`}
                            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/15 transition"
                        >
                            <Icon className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden={true} />
                        </a>
                    ))}
                    {contact.email && (
                        <a
                            href={`mailto:${contact.email}`}
                            aria-label={`Email ${branding.site_name}`}
                            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/15 transition"
                        >
                            <HiOutlineEnvelope className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden={true} />
                        </a>
                    )}
                </div>
                <p className="mt-6 text-xs sm:text-sm text-white/75 text-center">
                    {formatCopyrightText(branding.copyright_text)}
                </p>
            </div>
        </footer>
    );
};

export default Footer;
