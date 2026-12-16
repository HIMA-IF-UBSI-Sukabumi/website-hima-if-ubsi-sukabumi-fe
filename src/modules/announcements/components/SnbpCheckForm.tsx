'use client'

import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { FiSearch, FiAlertCircle } from 'react-icons/fi'
import useAxios from '@/core/hooks/use-axios'
import {
    announcementService,
    type AnnouncementCheckErrorResponse,
    type AnnouncementCheckResponse,
} from '@/modules/announcements/services/api/announcement.service'

type SnbpCheckFormProps = {
    slug: string
    identifierLabel: string
    identifierPlaceholder: string
    introContent?: string | null
    onResult: (result: AnnouncementCheckResponse) => void
    onForbidden?: () => void
}

const SnbpCheckForm = ({
    slug,
    identifierLabel,
    identifierPlaceholder,
    introContent,
    onResult,
    onForbidden,
}: SnbpCheckFormProps) => {
    const axios = useAxios()
    const [identifier, setIdentifier] = useState('')
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const mutation = useMutation({
        mutationFn: async (value: string) =>
            await announcementService.checkResult(axios, slug, { identifier: value }),
        onSuccess: (data) => {
            setErrorMessage(null)
            onResult(data)
        },
        onError: (error) => {
            if (isAxiosError<AnnouncementCheckErrorResponse>(error)) {
                const status = error.response?.status
                const apiMessage = error.response?.data?.message

                if (status === 403) {
                    setErrorMessage(apiMessage || 'Pengumuman belum dibuka atau sudah ditutup.')
                    onForbidden?.()
                    return
                }
                if (status === 429) {
                    setErrorMessage('Terlalu banyak percobaan. Silakan tunggu 1 menit sebelum mencoba lagi.')
                    return
                }
                if (status === 422) {
                    setErrorMessage(apiMessage || `${identifierLabel} tidak boleh kosong.`)
                    return
                }
                setErrorMessage(apiMessage || 'Terjadi kesalahan saat memeriksa hasil. Silakan coba lagi.')
                return
            }
            setErrorMessage('Gagal terhubung ke server. Periksa koneksi internet Anda.')
        },
    })

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const trimmed = identifier.trim()
        if (!trimmed) {
            setErrorMessage(`${identifierLabel} wajib diisi.`)
            return
        }
        setErrorMessage(null)
        mutation.mutate(trimmed)
    }

    return (
        <div className="space-y-5">
            {introContent && (
                <div
                    className="prose prose-sm prose-invert max-w-none text-gray-200 pb-4 border-b border-white/10"
                    dangerouslySetInnerHTML={{ __html: introContent }}
                />
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="snbp-identifier"
                        className="block text-sm font-semibold text-gray-200 mb-2"
                    >
                        Masukkan {identifierLabel} Anda untuk melihat hasil
                    </label>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <input
                            id="snbp-identifier"
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            placeholder={identifierPlaceholder}
                            disabled={mutation.isPending}
                            autoComplete="off"
                            className="flex-1 px-4 py-3 rounded-xl border border-white/20 bg-white/10 text-white text-sm sm:text-base placeholder:text-gray-400 focus:bg-white/15 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25 transition disabled:opacity-60"
                        />
                        <button
                            type="submit"
                            disabled={mutation.isPending}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold active:scale-[0.99] transition disabled:opacity-60 cursor-pointer shrink-0 shadow-lg shadow-sky-900/30"
                        >
                            <FiSearch className="w-4 h-4" />
                            {mutation.isPending ? 'Memeriksa...' : 'Lihat Hasil'}
                        </button>
                    </div>
                </div>

                {errorMessage && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/20 border border-red-400/30 text-red-200 text-sm"
                    >
                        <FiAlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{errorMessage}</span>
                    </div>
                )}
            </form>
        </div>
    )
}

export default SnbpCheckForm
