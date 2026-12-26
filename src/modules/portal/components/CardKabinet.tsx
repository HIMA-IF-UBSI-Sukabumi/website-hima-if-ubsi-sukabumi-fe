import Link from "next/link";
import { FiArrowUpRight, FiBriefcase, FiCalendar, FiLayers, FiUsers } from "react-icons/fi";
import type { KabinetSummary } from "@/modules/portal/services/api/kabinet.service";
import { cn, formatTimestamp, resolveImageUrl } from "@/lib/utils";

type CardKabinetProps = {
    kabinet: KabinetSummary;
};

function stripHtml(html?: string | null): string {
    if (!html) return "";
    return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

const CardKabinet = ({ kabinet }: CardKabinetProps) => {
    const href = kabinet.is_active
        ? "/about"
        : kabinet.slug
            ? `/cabinets/${kabinet.slug}`
            : "/cabinets";

    const logoUrl = resolveImageUrl(kabinet.logo);
    const plainDescription = stripHtml(kabinet.description);

    return (
        <Link
            href={href}
            className={cn(
                "group relative flex flex-col rounded-3xl border bg-white dark:bg-zinc-900 overflow-hidden transition-all duration-300",
                "hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10",
                kabinet.is_active
                    ? "border-primary/40 ring-1 ring-primary/15 shadow-md shadow-primary/5"
                    : "border-gray-200/80 dark:border-zinc-800 shadow-sm"
            )}
        >
            {/* Top visual area with logo */}
            <div
                className={cn(
                    "relative flex items-center justify-center px-6 py-8 border-b",
                    kabinet.is_active
                        ? "bg-linear-to-br from-primary/10 via-primary/5 to-transparent border-primary/15"
                        : "bg-linear-to-br from-gray-50 via-gray-50/60 to-transparent dark:from-zinc-800/60 dark:via-zinc-900 border-gray-100 dark:border-zinc-800"
                )}
            >
                <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span
                        className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide",
                            kabinet.is_active
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25"
                                : "bg-gray-200/80 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300"
                        )}
                    >
                        {kabinet.is_active && (
                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        )}
                        {kabinet.is_active ? "Kabinet Aktif" : "Arsip"}
                    </span>
                </div>

                <span className="absolute top-4 right-4 rounded-full bg-white/90 dark:bg-zinc-900/90 border border-gray-200/80 dark:border-zinc-700 px-3 py-1 text-xs font-bold text-primary dark:text-indigo-300">
                    {kabinet.year}
                </span>

                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white dark:bg-zinc-950/60 border border-gray-100 dark:border-zinc-800 p-3 flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105">
                    {logoUrl ? (
                        <img
                            src={logoUrl}
                            alt={`Logo Kabinet ${kabinet.name}`}
                            className="w-full h-full object-contain"
                        />
                    ) : (
                        <span className="font-archivo text-3xl text-primary/40 uppercase">
                            {kabinet.name.slice(0, 2)}
                        </span>
                    )}
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col justify-between p-6 gap-5">
                <div className="space-y-2.5">
                    <h2 className="font-archivo text-xl sm:text-2xl text-black dark:text-white group-hover:text-primary dark:group-hover:text-indigo-300 transition-colors leading-snug">
                        {kabinet.name}
                    </h2>

                    {(kabinet.start_date || kabinet.end_date) && (
                        <p className="inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-zinc-400">
                            <FiCalendar className="w-3.5 h-3.5 shrink-0 text-primary/70" />
                            <span>
                                {kabinet.start_date ? formatTimestamp(kabinet.start_date) : "—"}
                                {" – "}
                                {kabinet.end_date ? formatTimestamp(kabinet.end_date) : "—"}
                            </span>
                        </p>
                    )}

                    {plainDescription && (
                        <p className="text-sm text-gray-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                            {plainDescription}
                        </p>
                    )}
                </div>

                <div className="space-y-4">
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 rounded-2xl bg-gray-50 dark:bg-zinc-800/60 p-3 text-center">
                        <div>
                            <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-zinc-400 text-[11px]">
                                <FiLayers className="w-3 h-3" />
                                <span>Dept</span>
                            </div>
                            <p className="font-archivo text-base text-black dark:text-white mt-0.5">
                                {kabinet.departemens_count ?? 0}
                            </p>
                        </div>
                        <div className="border-x border-gray-200/80 dark:border-zinc-700">
                            <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-zinc-400 text-[11px]">
                                <FiUsers className="w-3 h-3" />
                                <span>Pengurus</span>
                            </div>
                            <p className="font-archivo text-base text-black dark:text-white mt-0.5">
                                {kabinet.pengurus_count ?? 0}
                            </p>
                        </div>
                        <div>
                            <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-zinc-400 text-[11px]">
                                <FiBriefcase className="w-3 h-3" />
                                <span>Proker</span>
                            </div>
                            <p className="font-archivo text-base text-black dark:text-white mt-0.5">
                                {kabinet.prokers_count ?? 0}
                            </p>
                        </div>
                    </div>

                    {/* Footer CTA */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-zinc-800 text-sm font-semibold text-primary dark:text-indigo-300">
                        <span>
                            {kabinet.is_active ? "Lihat Kabinet Aktif" : "Lihat Arsip Kabinet"}
                        </span>
                        <FiArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default CardKabinet;
