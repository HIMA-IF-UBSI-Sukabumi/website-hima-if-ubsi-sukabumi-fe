import Link from "next/link";
import SocialMediaIcons from "@/components/social-media-icons";
import type { SocialMediaLinks } from "@/core/types/social-media";
import { cn, resolveImageUrl } from "@/lib/utils";

type KabinetMemberCardProps = {
    name: string;
    role: string;
    imagePath: string | null;
    profileSlug?: string | null;
    socialMedia?: SocialMediaLinks | null;
    isHighlight?: boolean;
    badgeLabel?: string;
    accentColor?: string | null;
};

function getInitials(name: string): string {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? "")
        .join("");
}

const KabinetMemberCard = ({
    name,
    role,
    imagePath,
    profileSlug,
    socialMedia,
    isHighlight = false,
    badgeLabel,
    accentColor,
}: KabinetMemberCardProps) => {
    const imageUrl = resolveImageUrl(imagePath);
    const profileHref = profileSlug ? `/p/${profileSlug}` : null;

    return (
        <article
            className={cn(
                "group relative flex flex-col rounded-3xl overflow-hidden bg-white dark:bg-zinc-900 border transition-all duration-300",
                "hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10",
                isHighlight
                    ? "border-primary/40 ring-1 ring-primary/15 shadow-md"
                    : "border-gray-200/80 dark:border-zinc-800 shadow-sm"
            )}
        >
            {/* Portrait Image Area */}
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-gray-100 dark:bg-zinc-800">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={`Foto ${name}`}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary/15 via-secondary/10 to-gray-100 dark:from-indigo-950 dark:to-zinc-900">
                        <span className="font-archivo text-4xl text-primary/40 dark:text-indigo-300/40">
                            {getInitials(name)}
                        </span>
                    </div>
                )}

                <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-slate-950/90 via-slate-950/45 to-transparent pointer-events-none" />

                {badgeLabel && (
                    <span
                        className="absolute top-3.5 left-3.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm backdrop-blur-md"
                        style={{
                            backgroundColor: accentColor || "var(--color-primary)",
                        }}
                    >
                        {badgeLabel}
                    </span>
                )}

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200 line-clamp-1">
                        {role}
                    </p>
                    {profileHref ? (
                        <Link
                            href={profileHref}
                            className="mt-0.5 block font-bold text-lg sm:text-xl leading-snug text-white hover:underline after:absolute after:inset-0 after:z-0"
                        >
                            {name}
                        </Link>
                    ) : (
                        <h3 className="mt-0.5 font-bold text-lg sm:text-xl leading-snug text-white">
                            {name}
                        </h3>
                    )}

                    <div className="relative z-10 mt-2.5">
                        <SocialMediaIcons links={socialMedia} variant="dark-overlay" />
                    </div>
                </div>
            </div>
        </article>
    );
};

export default KabinetMemberCard;
