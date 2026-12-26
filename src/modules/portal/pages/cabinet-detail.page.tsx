"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import useAxios from "@/core/hooks/use-axios";
import {
    kabinetService,
    type KabinetDepartemenArchive,
} from "@/modules/portal/services/api/kabinet.service";
import KabinetInfoSidebar from "@/modules/portal/components/KabinetInfoSidebar";
import KabinetMemberCard from "@/modules/portal/components/KabinetMemberCard";
import { cn, resolveImageUrl } from "@/lib/utils";
import {
    FiAlertCircle,
    FiArrowLeft,
    FiBriefcase,
    FiRefreshCw,
    FiUsers,
} from "react-icons/fi";

type PageProps = {
    slug: string;
};

type DepartmentTab = "team" | "programs";

const DepartmentArchiveSection = ({
    department,
}: {
    department: KabinetDepartemenArchive;
}) => {
    const [tab, setTab] = useState<DepartmentTab>("team");
    const logoUrl = resolveImageUrl(department.logo);

    const sortedTeam = useMemo(() => {
        return [...(department.team ?? [])].sort(
            (a, b) => Number(b.isLeader) - Number(a.isLeader)
        );
    }, [department.team]);

    const programs = department.programs ?? [];

    return (
        <section className="rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-7 shadow-sm space-y-6">
            {/* Department Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100 dark:border-zinc-800">
                <div className="flex items-start gap-4">
                    <div
                        className="w-14 h-14 rounded-2xl shrink-0 border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-950 p-2 flex items-center justify-center"
                        style={{
                            borderColor: department.color
                                ? `${department.color}40`
                                : undefined,
                        }}
                    >
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={`Logo ${department.title}`}
                                className="w-full h-full object-contain"
                                loading="lazy"
                            />
                        ) : (
                            <span
                                className="font-archivo text-lg uppercase"
                                style={{ color: department.color || "var(--color-primary)" }}
                            >
                                {department.title.slice(0, 2)}
                            </span>
                        )}
                    </div>

                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className="inline-block w-2.5 h-2.5 rounded-full"
                                style={{
                                    backgroundColor:
                                        department.color || "var(--color-primary)",
                                }}
                            />
                            <h2 className="font-archivo text-xl sm:text-2xl text-black dark:text-white leading-tight">
                                {department.title}
                            </h2>
                        </div>
                        {department.description && (
                            <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed max-w-2xl">
                                {department.description}
                            </p>
                        )}
                    </div>
                </div>

                {/* Team vs Program Kerja Toggle */}
                {programs.length > 0 && (
                    <div className="inline-flex self-start sm:self-center shrink-0 rounded-full bg-gray-100 dark:bg-zinc-800 p-1">
                        <button
                            type="button"
                            onClick={() => setTab("team")}
                            className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                                tab === "team"
                                    ? "bg-white dark:bg-zinc-900 text-primary dark:text-indigo-300 shadow-xs"
                                    : "text-gray-600 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                            )}
                        >
                            <FiUsers className="w-3.5 h-3.5" />
                            <span>Pengurus ({sortedTeam.length})</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab("programs")}
                            className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                                tab === "programs"
                                    ? "bg-white dark:bg-zinc-900 text-primary dark:text-indigo-300 shadow-xs"
                                    : "text-gray-600 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                            )}
                        >
                            <FiBriefcase className="w-3.5 h-3.5" />
                            <span>Proker ({programs.length})</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Content */}
            {tab === "team" ? (
                sortedTeam.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        {sortedTeam.map((member, idx) => (
                            <KabinetMemberCard
                                key={`${member.profile_slug ?? member.name}-${idx}`}
                                name={member.name}
                                role={member.division}
                                imagePath={member.img}
                                profileSlug={member.profile_slug}
                                socialMedia={member.social_media}
                                isHighlight={member.isLeader}
                                badgeLabel={member.isLeader ? "Kepala" : undefined}
                                accentColor={department.color}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500 dark:text-zinc-400 py-4 text-center">
                        Belum ada data pengurus pada departemen ini.
                    </p>
                )
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {programs.map((program, idx) => (
                        <div
                            key={`${program.name}-${idx}`}
                            className="rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-800/40 p-5 space-y-2"
                        >
                            <div className="flex items-start gap-3">
                                <span
                                    className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                                    style={{
                                        backgroundColor:
                                            department.color || "var(--color-primary)",
                                    }}
                                >
                                    {idx + 1}
                                </span>
                                <div className="space-y-1">
                                    <h3 className="font-bold text-base text-gray-900 dark:text-white leading-snug">
                                        {program.name}
                                    </h3>
                                    {program.description && (
                                        <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed">
                                            {program.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

const DetailSkeleton = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-36 pb-20 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 space-y-5">
                <div className="h-5 w-44 rounded bg-gray-200 dark:bg-zinc-800" />
                <div className="rounded-3xl bg-gray-200/80 dark:bg-zinc-800 h-80" />
                <div className="rounded-3xl bg-gray-200/80 dark:bg-zinc-800 h-44" />
                <div className="rounded-3xl bg-gray-200/80 dark:bg-zinc-800 h-56" />
            </div>
            <div className="lg:col-span-8 space-y-6">
                <div className="flex gap-2">
                    {[...Array(4)].map((_, i) => (
                        <div
                            key={i}
                            className="h-9 w-24 rounded-full bg-gray-200 dark:bg-zinc-800"
                        />
                    ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="aspect-[4/5] rounded-3xl bg-gray-200 dark:bg-zinc-800"
                        />
                    ))}
                </div>
            </div>
        </div>
    </div>
);

const ModulePortalCabinetDetailPage = ({ slug }: PageProps) => {
    const router = useRouter();
    const axios = useAxios();
    const [activeSection, setActiveSection] = useState<string>("all");

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: ["portal-kabinet-detail", slug],
        queryFn: async () => await kabinetService.findBySlug(axios, slug),
        staleTime: 5 * 60 * 1000,
    });

    // Redirect active cabinet to /about, or normalize historical slug
    useEffect(() => {
        if (!data?.kabinet) return;
        if (data.kabinet.is_active) {
            router.replace("/about");
            return;
        }
        if (data.current_slug && data.current_slug !== slug) {
            router.replace(`/cabinets/${data.current_slug}`);
        }
    }, [data, router, slug]);

    if (isLoading || data?.kabinet?.is_active) {
        return <DetailSkeleton />;
    }

    if (isError || !data?.kabinet) {
        return (
            <div className="max-w-xl mx-auto px-4 pt-36 pb-24 text-center">
                <div className="rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 sm:p-10 shadow-sm space-y-4">
                    <FiAlertCircle className="w-12 h-12 text-red-500 mx-auto" />
                    <h1 className="font-archivo text-2xl text-black dark:text-white">
                        Kabinet Tidak Ditemukan
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-zinc-400">
                        Data arsip kabinet yang kamu cari tidak tersedia atau gagal dimuat.
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/cabinets"
                            className="inline-flex items-center gap-2 rounded-full border border-gray-300 dark:border-zinc-700 px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-zinc-200 hover:bg-gray-100 dark:hover:bg-zinc-800 transition"
                        >
                            <FiArrowLeft className="w-4 h-4" />
                            <span>Daftar Kabinet</span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary/90 transition cursor-pointer"
                        >
                            <FiRefreshCw className="w-4 h-4" />
                            <span>Coba Lagi</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const { kabinet, bph = [], departemens = [] } = data;

    const filterOptions = [
        { key: "all", label: "Semua Pengurus" },
        ...(bph.length > 0 ? [{ key: "bph", label: `BPH (${bph.length})` }] : []),
        ...departemens.map((dept, index) => ({
            key: dept.slug || `dept-${index}`,
            label: dept.title,
        })),
    ];

    const showBph =
        bph.length > 0 && (activeSection === "all" || activeSection === "bph");

    const visibleDepartemens =
        activeSection === "all"
            ? departemens
            : activeSection === "bph"
                ? []
                : departemens.filter(
                      (dept, index) =>
                          (dept.slug || `dept-${index}`) === activeSection
                  );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-36 pb-20 md:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Sidebar: Info Kabinet (Logo, Tentang, Visi, Misi) */}
                <KabinetInfoSidebar kabinet={kabinet} />

                {/* Right Main Content: Profil Pengurus (BPH & Departemen) */}
                <div className="lg:col-span-8 space-y-8">
                    {/* Quick Section Filter */}
                    <div className="rounded-2xl border border-gray-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 p-3 shadow-xs">
                        <div className="flex flex-wrap items-center gap-2">
                            {filterOptions.map((opt) => (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => setActiveSection(opt.key)}
                                    className={cn(
                                        "rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer",
                                        activeSection === opt.key
                                            ? "bg-primary text-white shadow-xs"
                                            : "bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 hover:bg-gray-200 dark:hover:bg-zinc-700"
                                    )}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* BPH Section */}
                    {showBph && (
                        <section className="rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-7 shadow-sm space-y-6">
                            <div className="flex items-center justify-between gap-4 pb-4 border-b border-gray-100 dark:border-zinc-800">
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-primary dark:text-indigo-300">
                                        Struktur Inti
                                    </p>
                                    <h2 className="font-archivo text-xl sm:text-2xl text-black dark:text-white mt-0.5">
                                        Badan Pengurus Harian
                                    </h2>
                                </div>
                                <span className="rounded-full bg-primary/10 dark:bg-indigo-500/15 px-3 py-1 text-xs font-bold text-primary dark:text-indigo-300">
                                    {bph.length} Pengurus
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                                {bph.map((member) => (
                                    <KabinetMemberCard
                                        key={member.id}
                                        name={member.name}
                                        role={member.title}
                                        imagePath={member.image}
                                        profileSlug={member.profile_slug}
                                        socialMedia={member.social_media}
                                        isHighlight
                                        badgeLabel="BPH"
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Departemens Section */}
                    {visibleDepartemens.length > 0 && (
                        <div className="space-y-6">
                            {visibleDepartemens.map((dept, index) => (
                                <DepartmentArchiveSection
                                    key={dept.slug || `${dept.title}-${index}`}
                                    department={dept}
                                />
                            ))}
                        </div>
                    )}

                    {/* Empty Members Fallback */}
                    {bph.length === 0 && departemens.length === 0 && (
                        <div className="rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-12 text-center space-y-2">
                            <FiUsers className="w-10 h-10 text-gray-400 mx-auto" />
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                Belum Ada Data Pengurus
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-zinc-400">
                                Daftar pengurus untuk kabinet ini belum tercatat di arsip.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ModulePortalCabinetDetailPage;
