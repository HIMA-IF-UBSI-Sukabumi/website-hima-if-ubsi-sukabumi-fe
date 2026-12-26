import Link from "next/link";
import { FiArrowLeft, FiBriefcase, FiCalendar, FiLayers, FiUsers } from "react-icons/fi";
import type { KabinetSummary } from "@/modules/portal/services/api/kabinet.service";
import { formatTimestamp, resolveImageUrl } from "@/lib/utils";

type KabinetInfoSidebarProps = {
    kabinet: KabinetSummary;
};

const KabinetInfoSidebar = ({ kabinet }: KabinetInfoSidebarProps) => {
    const logoUrl = resolveImageUrl(kabinet.logo);

    return (
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-28 self-start">
            <Link
                href="/cabinets"
                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-zinc-300 hover:text-primary dark:hover:text-indigo-300 transition-colors"
            >
                <FiArrowLeft className="w-4 h-4" />
                <span>Kembali ke Daftar Kabinet</span>
            </Link>

            {/* Identity & Stats Card */}
            <section className="rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm space-y-5">
                <div className="flex flex-col items-center text-center">
                    <div className="w-32 h-32 rounded-3xl bg-gray-50 dark:bg-zinc-950/70 border border-gray-100 dark:border-zinc-800 p-4 flex items-center justify-center shadow-xs mb-4">
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={`Logo Kabinet ${kabinet.name}`}
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <span className="font-archivo text-4xl text-primary/40 uppercase">
                                {kabinet.name.slice(0, 2)}
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
                        <span className="inline-flex items-center rounded-full bg-primary/10 dark:bg-indigo-500/15 px-3 py-0.5 text-xs font-bold text-primary dark:text-indigo-300">
                            Periode {kabinet.year}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-gray-100 dark:bg-zinc-800 px-3 py-0.5 text-xs font-semibold text-gray-600 dark:text-zinc-300">
                            {kabinet.is_active ? "Aktif" : "Arsip Kabinet"}
                        </span>
                    </div>

                    <h1 className="font-archivo text-2xl sm:text-3xl text-black dark:text-white tracking-wide uppercase leading-tight">
                        {kabinet.name}
                    </h1>

                    {(kabinet.start_date || kabinet.end_date) && (
                        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-gray-500 dark:text-zinc-400">
                            <FiCalendar className="w-3.5 h-3.5 shrink-0 text-primary/70" />
                            <span>
                                {kabinet.start_date ? formatTimestamp(kabinet.start_date) : "—"}
                                {" – "}
                                {kabinet.end_date ? formatTimestamp(kabinet.end_date) : "—"}
                            </span>
                        </p>
                    )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-gray-50 dark:bg-zinc-800/60 p-3.5 text-center border border-gray-100 dark:border-zinc-800">
                    <div>
                        <div className="flex items-center justify-center gap-1 text-[11px] text-gray-500 dark:text-zinc-400">
                            <FiLayers className="w-3 h-3" />
                            <span>Dept</span>
                        </div>
                        <p className="font-archivo text-lg text-black dark:text-white mt-0.5">
                            {kabinet.departemens_count ?? 0}
                        </p>
                    </div>
                    <div className="border-x border-gray-200/80 dark:border-zinc-700">
                        <div className="flex items-center justify-center gap-1 text-[11px] text-gray-500 dark:text-zinc-400">
                            <FiUsers className="w-3 h-3" />
                            <span>Pengurus</span>
                        </div>
                        <p className="font-archivo text-lg text-black dark:text-white mt-0.5">
                            {kabinet.pengurus_count ?? 0}
                        </p>
                    </div>
                    <div>
                        <div className="flex items-center justify-center gap-1 text-[11px] text-gray-500 dark:text-zinc-400">
                            <FiBriefcase className="w-3 h-3" />
                            <span>Proker</span>
                        </div>
                        <p className="font-archivo text-lg text-black dark:text-white mt-0.5">
                            {kabinet.prokers_count ?? 0}
                        </p>
                    </div>
                </div>
            </section>

            {/* Tentang Kabinet */}
            {kabinet.description && (
                <section className="rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-primary dark:text-indigo-300">
                        Tentang Kabinet
                    </h2>
                    <div
                        className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-zinc-300 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: kabinet.description }}
                    />
                </section>
            )}

            {/* Visi & Misi */}
            {(kabinet.visi || kabinet.misi) && (
                <section className="rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm space-y-5">
                    {kabinet.visi && (
                        <div className="space-y-2">
                            <h2 className="font-black text-lg italic underline text-primary dark:text-indigo-300 tracking-wide">
                                VISI
                            </h2>
                            <div
                                className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-zinc-300 leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: kabinet.visi }}
                            />
                        </div>
                    )}

                    {kabinet.misi && (
                        <div
                            className={
                                kabinet.visi
                                    ? "pt-5 border-t border-gray-100 dark:border-zinc-800 space-y-2"
                                    : "space-y-2"
                            }
                        >
                            <h2 className="font-black text-lg italic underline text-primary dark:text-indigo-300 tracking-wide">
                                MISI
                            </h2>
                            <div
                                className="prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-zinc-300 leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: kabinet.misi }}
                            />
                        </div>
                    )}
                </section>
            )}
        </aside>
    );
};

export default KabinetInfoSidebar;
