'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect, useRef, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { HiBars3, HiXMark, HiMagnifyingGlass } from 'react-icons/hi2'
import { FaInstagram } from 'react-icons/fa6'
import { HiOutlineEnvelope } from 'react-icons/hi2'
import type { AnnouncementType } from '@/modules/announcements/services/api/announcement.service'
import { getNewsUrl } from '@/lib/utils'
import { useSiteSettings } from '@/core/components/SiteSettingsProvider'
import { resolveSocialUrl } from '@/core/services/settings.service'

export type AnnouncementFilterType = 'all' | AnnouncementType

type AnnouncementNavbarProps = {
    onSearch?: (query: string) => void
    onTypeChange?: (type: AnnouncementFilterType) => void
    activeType?: AnnouncementFilterType
    initialSearch?: string
}

const TICKER_MESSAGES = [
    'Pusat pengumuman resmi HIMA-IF UBSI PSDKU Sukabumi',
    'Cek hasil seleksi dan pengumuman terbaru secara langsung',
    'Pastikan menggunakan NIM atau nomor peserta yang terdaftar',
]

const FILTER_TABS: { label: string; value: AnnouncementFilterType }[] = [
    { label: 'Semua', value: 'all' },
    { label: 'Pengumuman', value: 'general' },
    { label: 'Cek Hasil', value: 'snbp' },
]

const AnnouncementNavbar = ({
    onSearch,
    onTypeChange,
    activeType = 'all',
    initialSearch = '',
}: AnnouncementNavbarProps) => {
    const router = useRouter()
    const { contact, socials } = useSiteSettings()
    const instagramUrl = resolveSocialUrl('instagram', socials.instagram)
    const [mobileOpen, setMobileOpen] = useState(false)
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState(initialSearch)
    const [tickerIndex, setTickerIndex] = useState(0)
    const [scrolled, setScrolled] = useState(false)
    const searchRef = useRef<HTMLInputElement>(null)

    const dateStr = useSyncExternalStore(
        () => () => {},
        () =>
            new Date().toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }),
        () => '',
    )

    useEffect(() => {
        const interval = setInterval(() => {
            setTickerIndex((prev) => (prev + 1) % TICKER_MESSAGES.length)
        }, 4000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 10)
        window.addEventListener('scroll', handler, { passive: true })
        return () => window.removeEventListener('scroll', handler)
    }, [])

    useEffect(() => {
        if (searchOpen) {
            setTimeout(() => searchRef.current?.focus(), 100)
        }
    }, [searchOpen])

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (onSearch) {
            onSearch(searchQuery.trim())
        } else {
            const q = searchQuery.trim()
            router.push(q ? `/?search=${encodeURIComponent(q)}` : '/')
        }
        setSearchOpen(false)
    }

    const handleSelectType = (type: AnnouncementFilterType) => {
        if (onTypeChange) {
            onTypeChange(type)
        } else {
            router.push(type === 'all' ? '/' : `/?type=${type}`)
        }
        setMobileOpen(false)
    }

    const mainSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const newsUrl = getNewsUrl()

    return (
        <header className="w-full sticky top-0 z-50">
            {/* Top Info Ticker */}
            <div className="bg-primary text-white text-xs py-1.5 px-4 hidden sm:flex items-center justify-between">
                <div className="flex items-center gap-2 overflow-hidden flex-1">
                    <span className="bg-white text-primary font-extrabold text-[10px] px-2 py-0.5 rounded-sm uppercase tracking-wider shrink-0">
                        Info Resmi
                    </span>
                    <div className="overflow-hidden flex-1">
                        <p
                            key={tickerIndex}
                            className="truncate animate-[fadeIn_0.5s_ease] font-medium"
                        >
                            {TICKER_MESSAGES[tickerIndex]}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                    <a href={mainSiteUrl} className="hover:underline opacity-80 transition">
                        ← Kembali ke Portal
                    </a>
                    <span className="opacity-40">|</span>
                    <span className="opacity-70">{dateStr}</span>
                </div>
            </div>

            {/* Main Header */}
            <div className={`bg-white border-b border-gray-100 transition-shadow duration-200 ${scrolled ? 'shadow-md' : ''}`}>
                <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
                    {/* Brand Logo */}
                    <Link href="/" className="flex items-center gap-3 shrink-0 group">
                        <Image
                            src="/assets/logo-himaif.webp"
                            alt="HIMA-IF"
                            width={48}
                            height={48}
                            className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
                        />
                        <div className="leading-tight">
                            <div className="flex items-baseline gap-1.5">
                                <span className="text-lg sm:text-xl font-black text-primary tracking-tight group-hover:opacity-80 transition">
                                    HIMA<span className="text-secondary">-IF</span>
                                </span>
                                <span className="text-xs font-extrabold bg-primary text-white px-1.5 py-0.5 rounded tracking-wider uppercase">
                                    Announcement
                                </span>
                            </div>
                            <p className="text-[10px] text-gray-400 font-medium">UBSI PSDKU Sukabumi</p>
                        </div>
                    </Link>

                    {/* Desktop Search Bar */}
                    <form
                        onSubmit={handleSearch}
                        className="hidden md:flex flex-1 max-w-md mx-auto"
                    >
                        <div className="flex items-center w-full bg-smoky rounded-full px-4 py-2 gap-2 focus-within:ring-2 focus-within:ring-primary/30 transition">
                            <HiMagnifyingGlass className="w-4 h-4 text-gray-400 shrink-0" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari pengumuman atau seleksi..."
                                aria-label="Cari pengumuman"
                                className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder:text-gray-400"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('')
                                        onSearch?.('')
                                    }}
                                    aria-label="Hapus pencarian"
                                    className="text-gray-400 hover:text-gray-600 transition"
                                >
                                    <HiXMark className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </form>

                    {/* Right Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                        {instagramUrl && (
                            <a
                                href={instagramUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram HIMA-IF"
                                className="hidden sm:flex w-8 h-8 items-center justify-center rounded-full hover:bg-smoky transition text-gray-500 hover:text-primary"
                            >
                                <FaInstagram className="w-4 h-4" />
                            </a>
                        )}
                        {contact.email && (
                            <a
                                href={`mailto:${contact.email}`}
                                aria-label="Email HIMA-IF"
                                className="hidden sm:flex w-8 h-8 items-center justify-center rounded-full hover:bg-smoky transition text-gray-500 hover:text-primary"
                            >
                                <HiOutlineEnvelope className="w-4 h-4" />
                            </a>
                        )}

                        {/* Mobile search toggle */}
                        <button
                            type="button"
                            onClick={() => setSearchOpen(!searchOpen)}
                            aria-label="Buka pencarian"
                            className="md:hidden w-9 h-9 flex items-center justify-center rounded-full hover:bg-smoky transition"
                        >
                            <HiMagnifyingGlass className="w-5 h-5 text-gray-600" />
                        </button>

                        {/* Mobile hamburger */}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            aria-label="Buka menu"
                            className="md:hidden w-9 h-9 flex items-center justify-center rounded-full hover:bg-smoky transition"
                        >
                            {mobileOpen
                                ? <HiXMark className="w-5 h-5 text-gray-600" />
                                : <HiBars3 className="w-5 h-5 text-gray-600" />
                            }
                        </button>
                    </div>
                </div>

                {/* Mobile Search Dropdown */}
                {searchOpen && (
                    <div className="md:hidden px-4 pb-3">
                        <form onSubmit={handleSearch}>
                            <div className="flex items-center w-full bg-smoky rounded-full px-4 py-2.5 gap-2 focus-within:ring-2 focus-within:ring-primary/30 transition">
                                <HiMagnifyingGlass className="w-4 h-4 text-gray-400 shrink-0" />
                                <input
                                    ref={searchRef}
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari pengumuman atau seleksi..."
                                    aria-label="Cari pengumuman"
                                    className="flex-1 bg-transparent text-sm outline-none text-gray-700 placeholder:text-gray-400"
                                />
                            </div>
                        </form>
                    </div>
                )}
            </div>

            {/* Type Filter Navigation Bar */}
            <nav className="bg-white border-b border-gray-100 shadow-sm" aria-label="Filter pengumuman">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-0.5">
                        {FILTER_TABS.map((tab) => {
                            const isActive = activeType === tab.value
                            return (
                                <button
                                    key={tab.value}
                                    type="button"
                                    onClick={() => handleSelectType(tab.value)}
                                    className={`px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition border-b-2 cursor-pointer ${
                                        isActive
                                            ? 'text-primary border-primary'
                                            : 'text-gray-500 border-transparent hover:text-primary hover:border-primary/40'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            )
                        })}
                    </div>
                </div>
            </nav>

            {/* Mobile Menu Drawer */}
            {mobileOpen && (
                <div className="md:hidden bg-white border-b border-gray-100 shadow-lg overflow-x-hidden">
                    <div className="w-full px-4 py-4 flex flex-col gap-1">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">
                            Menu
                        </p>
                        <Link
                            href="/"
                            onClick={() => setMobileOpen(false)}
                            className="w-full px-4 py-3 rounded-xl text-sm font-semibold hover:bg-smoky transition text-gray-700"
                        >
                            Beranda Pengumuman
                        </Link>
                        <a
                            href={mainSiteUrl}
                            className="w-full px-4 py-3 rounded-xl text-sm font-semibold hover:bg-smoky transition text-gray-700"
                        >
                            Portal HIMA-IF
                        </a>
                        <a
                            href={newsUrl}
                            className="w-full px-4 py-3 rounded-xl text-sm font-semibold hover:bg-smoky transition text-gray-700"
                        >
                            HIMA-IF News
                        </a>
                    </div>
                </div>
            )}
        </header>
    )
}

export default AnnouncementNavbar
