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
    onResult: (result: AnnouncementCheckResponse) => void
    onForbidden?: () => void
}

const SnbpCheckForm = ({
    slug,
    identifierLabel,
    identifierPlaceholder,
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
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="snbp-identifier"
                        className="block text-sm font-bold text-gray-800 mb-2"
                    >
                        {identifierLabel}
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
                            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/70 text-gray-900 text-sm sm:text-base placeholder:text-gray-400 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition disabled:opacity-60"
                        />
                        <button
                            type="submit"
                            disabled={mutation.isPending}
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary/90 active:scale-[0.99] transition disabled:opacity-60 cursor-pointer shrink-0"
                        >
                            <FiSearch className="w-4 h-4" />
                            {mutation.isPending ? 'Memeriksa...' : 'Lihat Hasil'}
                        </button>
                    </div>
                </div>

                {errorMessage && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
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
