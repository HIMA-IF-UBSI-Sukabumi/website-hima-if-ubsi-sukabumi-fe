"use client";

import { useMemo, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import useAxios from "@/core/hooks/use-axios";
import {
    kabinetService,
    type KabinetSummary,
} from "@/modules/portal/services/api/kabinet.service";
import CardKabinet from "@/modules/portal/components/CardKabinet";
import { cn } from "@/lib/utils";
import { FiAlertCircle, FiArchive, FiRefreshCw } from "react-icons/fi";

type FilterStatus = "all" | "active" | "archive";

const KabinetCardSkeleton = () => (
    <div className="rounded-3xl border border-gray-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm animate-pulse flex flex-col">
        <div className="h-48 bg-gray-100 dark:bg-zinc-800/70 flex items-center justify-center">
            <div className="w-28 h-28 rounded-2xl bg-gray-200 dark:bg-zinc-700" />
        </div>
        <div className="p-6 space-y-4">
            <div className="space-y-2">
                <div className="h-6 w-3/4 bg-gray-200 dark:bg-zinc-800 rounded-md" />
                <div className="h-3.5 w-1/2 bg-gray-200 dark:bg-zinc-800 rounded-md" />
                <div className="h-4 w-full bg-gray-200 dark:bg-zinc-800 rounded-md" />
            </div>
            <div className="h-16 rounded-2xl bg-gray-100 dark:bg-zinc-800/60" />
            <div className="h-4 w-1/3 bg-gray-200 dark:bg-zinc-800 rounded-md" />
        </div>
    </div>
);

const ModulePortalCabinetsPage = () => {
    const axios = useAxios();
    const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");

    const {
        data,
        isLoading,
        isError,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["portal-kabinets"],
        queryFn: async ({ pageParam }) =>
            await kabinetService.findAll(axios, {
                cursor: pageParam ? String(pageParam) : undefined,
            }),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage) =>
            lastPage?.next_cursor ? String(lastPage.next_cursor) : undefined,
        staleTime: 5 * 60 * 1000,
    });

    const allKabinets: KabinetSummary[] = useMemo(
        () => data?.pages.flatMap((page) => page.data ?? []) ?? [],
        [data]
    );

    const filteredKabinets = useMemo(() => {
        if (statusFilter === "active") {
            return allKabinets.filter((k) => k.is_active);
        }
        if (statusFilter === "archive") {
            return allKabinets.filter((k) => !k.is_active);
        }
        return allKabinets;
    }, [allKabinets, statusFilter]);

    const filterTabs: { key: FilterStatus; label: string }[] = [
        { key: "all", label: "Semua Kabinet" },
        { key: "active", label: "Kabinet Aktif" },
        { key: "archive", label: "Arsip Kepengurusan" },
    ];

    return (
        <section className="relative overflow-hidden mt-32 md:mt-36 pb-20 md:pb-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="relative text-center max-w-3xl mx-auto mb-10 md:mb-14">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 dark:bg-indigo-500/15 text-primary dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-4 border border-primary/20">
                    <FiArchive className="w-3.5 h-3.5" />
                    <span>Jejak Kepengurusan</span>
                </span>

                <h1 className="text-3xl sm:text-4xl md:text-5xl font-archivo font-extrabold text-black dark:text-white leading-tight">
                    Kabinet HIMA-IF
                </h1>

                <p className="mt-4 text-base sm:text-lg text-secondary dark:text-zinc-400 leading-relaxed">
                    Jelajahi seluruh periode kepengurusan Himpunan Mahasiswa Informatika
                    UBSI PSDKU Sukabumi, mulai dari kabinet aktif hingga arsip kepengurusan sebelumnya.
                </p>

                {/* Filter Tabs */}
                {!isLoading && !isError && allKabinets.length > 0 && (
                    <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-gray-100/90 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800 p-1.5">
                        {filterTabs.map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setStatusFilter(tab.key)}
                                className={cn(
                                    "rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer",
                                    statusFilter === tab.key
                                        ? "bg-primary text-white shadow-sm"
                                        : "text-gray-600 dark:text-zinc-300 hover:text-black dark:hover:text-white"
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Error State */}
            {isError && (
                <div className="max-w-md mx-auto text-center py-12 px-6 bg-red-50 dark:bg-red-950/30 rounded-3xl border border-red-100 dark:border-red-900/50">
                    <FiAlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                        Gagal Memuat Daftar Kabinet
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-zinc-400 mb-5">
                        Terjadi kesalahan saat mengambil data kabinet. Silakan coba kembali.
                    </p>
                    <button
                        type="button"
                        onClick={() => refetch()}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-white text-sm font-bold hover:bg-primary/90 transition shadow-sm cursor-pointer"
                    >
                        <FiRefreshCw className="w-4 h-4" />
                        Coba Lagi
                    </button>
                </div>
            )}

            {/* Loading Skeletons */}
            {isLoading && !isError && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                    {[...Array(6)].map((_, i) => (
                        <KabinetCardSkeleton key={i} />
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!isLoading && !isError && filteredKabinets.length === 0 && (
                <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white/80 dark:bg-zinc-900 border border-gray-200/80 dark:border-zinc-800 rounded-3xl shadow-sm max-w-xl mx-auto">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary dark:text-indigo-300 mb-4">
                        <FiArchive className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold font-archivo text-gray-900 dark:text-white">
                        Belum Ada Data Kabinet
                    </h3>
                    <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400 max-w-sm">
                        {statusFilter !== "all"
                            ? "Tidak ada kabinet yang cocok dengan filter yang dipilih."
                            : "Data periode kabinet belum tersedia saat ini."}
                    </p>
                    {statusFilter !== "all" && (
                        <button
                            type="button"
                            onClick={() => setStatusFilter("all")}
                            className="mt-6 px-5 py-2 bg-primary/10 text-primary dark:text-indigo-300 font-bold text-xs rounded-full hover:bg-primary/20 transition cursor-pointer"
                        >
                            Tampilkan Semua Kabinet
                        </button>
                    )}
                </div>
            )}

            {/* Kabinets Grid */}
            {!isLoading && !isError && filteredKabinets.length > 0 && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {filteredKabinets.map((kabinet) => (
                            <CardKabinet key={kabinet.id} kabinet={kabinet} />
                        ))}
                    </div>

                    {hasNextPage && (
                        <div className="mt-14 flex flex-col items-center justify-center gap-3">
                            <button
                                type="button"
                                onClick={() => fetchNextPage()}
                                disabled={isFetchingNextPage}
                                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-primary text-white font-bold text-sm shadow-md shadow-primary/20 hover:bg-primary/90 active:scale-95 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {isFetchingNextPage ? (
                                    <>
                                        <FiRefreshCw className="w-4 h-4 animate-spin" />
                                        <span>Memuat Kabinet...</span>
                                    </>
                                ) : (
                                    <span>Muat Lebih Banyak Kabinet</span>
                                )}
                            </button>
                            <span className="text-xs text-gray-400">
                                Menampilkan {allKabinets.length} kabinet
                            </span>
                        </div>
                    )}
                </>
            )}
        </section>
    );
};

export default ModulePortalCabinetsPage;
