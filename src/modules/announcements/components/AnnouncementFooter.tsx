'use client'

import Link from 'next/link'
import Image from 'next/image'
import { FaInstagram } from 'react-icons/fa6'
import { HiOutlineEnvelope } from 'react-icons/hi2'
import { getNewsUrl } from '@/lib/utils'
import { useSiteSettings } from '@/core/components/SiteSettingsProvider'
import { resolveSocialUrl } from '@/core/services/settings.service'

const AnnouncementFooter = () => {
    const { contact, socials } = useSiteSettings()
    const instagramUrl = resolveSocialUrl('instagram', socials.instagram)
    const mainSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const newsUrl = getNewsUrl()

    return (
        <footer className="bg-primary text-white mt-auto">
            <div className="max-w-7xl mx-auto px-4 pt-14 pb-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {/* Brand */}
                    <div className="md:col-span-1">
                        <div className="flex items-center gap-3 mb-4">
                            <Image
                                src="/assets/logo-himaif.webp"
                                alt="HIMA-IF"
                                width={56}
                                height={56}
                                className="w-14 h-14 object-contain"
                            />
                            <div className="leading-tight">
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-2xl font-black tracking-tight">
                                        HIMA<span className="opacity-70">-IF</span>
                                    </span>
                                    <span className="text-xs font-extrabold bg-white text-primary px-1.5 py-0.5 rounded tracking-wider uppercase">
                                        Announcement
                                    </span>
                                </div>
                                <p className="text-xs text-white/60 mt-0.5">UBSI PSDKU Sukabumi</p>
                            </div>
                        </div>
                        <p className="text-sm text-white/70 leading-relaxed max-w-xs">
                            Pusat pengumuman resmi dan cek hasil seleksi Himpunan Mahasiswa Informatika
                            Universitas Bina Sarana Informatika PSDKU Sukabumi.
                        </p>
                        <div className="flex items-center gap-3 mt-5">
                            {instagramUrl && (
                                <a
                                    href={instagramUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Instagram HIMA-IF"
                                    className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
                                >
                                    <FaInstagram className="w-4 h-4" />
                                </a>
                            )}
                            {contact.email && (
                                <a
                                    href={`mailto:${contact.email}`}
                                    aria-label="Email HIMA-IF"
                                    className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
                                >
                                    <HiOutlineEnvelope className="w-4 h-4" />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Jenis Pengumuman */}
                    <div>
                        <h3 className="text-xs font-extrabold uppercase tracking-widest text-white/50 mb-4">
                            Jenis Pengumuman
                        </h3>
                        <ul className="space-y-2.5">
                            <li>
                                <Link
                                    href="/"
                                    className="text-sm text-white/75 hover:text-white transition font-medium flex items-center gap-2 group"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition shrink-0" />
                                    Semua Pengumuman
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/?type=general"
                                    className="text-sm text-white/75 hover:text-white transition font-medium flex items-center gap-2 group"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition shrink-0" />
                                    Pengumuman Umum
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/?type=snbp"
                                    className="text-sm text-white/75 hover:text-white transition font-medium flex items-center gap-2 group"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition shrink-0" />
                                    Cek Hasil Seleksi
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Tautan */}
                    <div>
                        <h3 className="text-xs font-extrabold uppercase tracking-widest text-white/50 mb-4">
                            Tautan
                        </h3>
                        <ul className="space-y-2.5">
                            <li>
                                <a
                                    href={mainSiteUrl}
                                    className="text-sm text-white/75 hover:text-white transition font-medium flex items-center gap-2 group"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition shrink-0" />
                                    Portal HIMA-IF
                                </a>
                            </li>
                            <li>
                                <a
                                    href={newsUrl}
                                    className="text-sm text-white/75 hover:text-white transition font-medium flex items-center gap-2 group"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition shrink-0" />
                                    HIMA-IF News
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`${mainSiteUrl}/about`}
                                    className="text-sm text-white/75 hover:text-white transition font-medium flex items-center gap-2 group"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition shrink-0" />
                                    Tentang Kami
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`${mainSiteUrl}/activity`}
                                    className="text-sm text-white/75 hover:text-white transition font-medium flex items-center gap-2 group"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition shrink-0" />
                                    Kegiatan
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`${mainSiteUrl}/project`}
                                    className="text-sm text-white/75 hover:text-white transition font-medium flex items-center gap-2 group"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 group-hover:bg-white transition shrink-0" />
                                    Proyek
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom bar */}
            <div className="border-t border-white/10">
                <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white text-center">
                    <p>
                        © {new Date().getFullYear()} HIMA-IF UBSI PSDKU Sukabumi. Semua hak cipta dilindungi.
                    </p>
                </div>
            </div>
        </footer>
    )
}

export default AnnouncementFooter
