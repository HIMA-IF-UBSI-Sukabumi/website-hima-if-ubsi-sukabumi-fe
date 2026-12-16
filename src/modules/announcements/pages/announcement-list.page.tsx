'use client'

import { useState, useMemo, useCallback } from 'react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { FiInbox, FiRefreshCw } from 'react-icons/fi'
import useAxios from '@/core/hooks/use-axios'
import {
    announcementService,
    type AnnouncementType,
} from '@/modules/announcements/services/api/announcement.service'
import AnnouncementNavbar, {
    type AnnouncementFilterType,
} from '@/modules/announcements/components/AnnouncementNavbar'
import AnnouncementFooter from '@/modules/announcements/components/AnnouncementFooter'
import AnnouncementCard from '@/modules/announcements/components/AnnouncementCard'

type ModuleAnnouncementListPageProps = {
    initialType?: AnnouncementFilterType
    initialSearch?: string
}

const ModuleAnnouncementListPage = ({
    initialType = 'all',
    initialSearch = '',
}: ModuleAnnouncementListPageProps) => {
    const axios = useAxios()
    const [activeType, setActiveType] = useState<AnnouncementFilterType>(initialType)
    const [searchQuery, setSearchQuery] = useState(initialSearch)

    const apiType: AnnouncementType | undefined =
        activeType === 'all' ? undefined : activeType

    const {
        data,
        isLoading,
        isError,
        refetch,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ['announcements-list', apiType ?? 'all', searchQuery],
        queryFn: async ({ pageParam }) =>
            await announcementService.findAll(axios, {
                type: apiType,
                search: searchQuery || undefined,
                per_page: 15,
                cursor: pageParam ? String(pageParam) : undefined,
            }),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage) =>
            lastPage.next_cursor ? String(lastPage.next_cursor) : undefined,
        staleTime: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: true,
    })

    const announcements = useMemo(
        () => data?.pages.flatMap((page) => page.data) ?? [],
        [data],
    )

    const handleTypeChange = useCallback((type: AnnouncementFilterType) => {
        setActiveType(type)
    }, [])

    const handleSearch = useCallback((query: string) => {
        setSearchQuery(query)
    }, [])

    const sectionTitle =
        activeType === 'general'
            ? 'Pengumuman Umum'
            : activeType === 'snbp'
              ? 'Cek Hasil Seleksi'
              : 'Semua Pengumuman'

    return (
        <div className="flex min-h-screen flex-col bg-gray-50/50">
            <AnnouncementNavbar
                activeType={activeType}
                onTypeChange={handleTypeChange}
                onSearch={handleSearch}
                initialSearch={initialSearch}
            />

            <main className="flex-1">
                <div className="max-w-7xl mx-auto px-4 py-8 sm:py-10">
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                            {sectionTitle}
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Informasi resmi dan pengecekan hasil seleksi HIMA-IF UBSI PSDKU Sukabumi.
                        </p>
                    </div>
                    {searchQuery && (
                        <div className="text-xs text-gray-500 bg-white border border-gray-200 px-3 py-1.5 rounded-full self-start sm:self-auto">
                            Hasil pencarian: <span className="font-bold text-gray-800">&ldquo;{searchQuery}&rdquo;</span>
                        </div>
                    )}
                </div>

                {/* Loading Skeleton */}
                {isLoading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
                        {[...Array(6)].map((_, idx) => (
                            <div
                                key={idx}
                                className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4"
                            >
                                <div className="flex gap-2">
                                    <div className="h-6 w-24 bg-gray-200 rounded-md" />
                                    <div className="h-6 w-20 bg-gray-100 rounded-md" />
                                </div>
                                <div className="space-y-2">
                                    <div className="h-5 w-4/5 bg-gray-200 rounded" />
                                    <div className="h-5 w-3/5 bg-gray-200 rounded" />
                                </div>
                                <div className="pt-4 border-t border-gray-100 flex justify-between">
                                    <div className="h-4 w-28 bg-gray-100 rounded" />
                                    <div className="h-4 w-14 bg-gray-100 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error State */}
                {isError && (
                    <div className="bg-white rounded-2xl border border-red-100 p-10 text-center max-w-lg mx-auto my-8">
                        <h2 className="text-lg font-bold text-red-600 mb-2">
                            Gagal memuat pengumuman
                        </h2>
                        <p className="text-sm text-gray-500 mb-5">
                            Terjadi kesalahan saat mengambil data dari server. Silakan coba lagi.
                        </p>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-full hover:bg-primary/90 transition cursor-pointer"
                        >
                            <FiRefreshCw className="w-4 h-4" />
                            Muat Ulang
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && !isError && announcements.length === 0 && (
                    <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center">
                        <FiInbox className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <h2 className="text-base font-bold text-gray-800 mb-1">
                            Belum ada pengumuman
                        </h2>
                        <p className="text-sm text-gray-500">
                            {searchQuery
                                ? `Tidak ditemukan pengumuman dengan kata kunci "${searchQuery}".`
                                : 'Pengumuman terbaru akan tampil di sini.'}
                        </p>
                    </div>
                )}

                {/* List Grid */}
                {!isLoading && !isError && announcements.length > 0 && (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {announcements.map((item) => (
                                <AnnouncementCard key={item.id} announcement={item} />
                            ))}
                        </div>

                        {hasNextPage && (
                            <div className="mt-10 flex justify-center">
                                <button
                                    type="button"
                                    onClick={() => fetchNextPage()}
                                    disabled={isFetchingNextPage}
                                    className="px-6 py-2.5 rounded-full bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:border-primary hover:text-primary transition disabled:opacity-50 cursor-pointer"
                                >
                                    {isFetchingNextPage ? 'Memuat...' : 'Muat Lebih Banyak'}
                                </button>
                            </div>
                        )}
                    </>
                )}
                </div>
            </main>

            <AnnouncementFooter />
        </div>
    )
}

export default ModuleAnnouncementListPage
