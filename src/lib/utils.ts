import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const getStorageUrl = () => {
    return process.env.NEXT_PUBLIC_STORAGE_URL;
}

export const resolveImageUrl = (imagePath?: string | null): string => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        return imagePath;
    }
    const storageUrl = getStorageUrl() || '';
    return `${storageUrl.replace(/\/$/, '')}/${imagePath.replace(/^\//, '')}`;
};

export function formatTimestamp(timestamp: string) {
    try {
        const isoStr = timestamp.includes(' ') ? timestamp.replace(' ', 'T') : timestamp;
        const date = new Date(isoStr);
        if (isNaN(date.getTime())) return timestamp;
        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
        });
    } catch {
        return timestamp;
    }
}

export function formatTimestampWithTime(timestamp: string) {
    try {
        const isoStr = timestamp.includes(' ') ? timestamp.replace(' ', 'T') : timestamp;
        const date = new Date(isoStr);
        if (isNaN(date.getTime())) return timestamp;
        const datePart = date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
        });
        const timePart = date.toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Asia/Jakarta',
        });
        return `${datePart}, ${timePart.replace(/\./g, ':')}`;
    } catch {
        return timestamp;
    }
}

export const formatDate = (dateStr: string) => {
    try {
        const isoStr = dateStr.includes(' ') ? dateStr.replace(' ', 'T') : dateStr;
        const date = new Date(isoStr);
        if (isNaN(date.getTime())) return dateStr;
        return date.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'Asia/Jakarta',
        });
    } catch {
        return dateStr;
    }
};

export function getSubdomainUrl(subdomain: string) {
    try {
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
        if (!siteUrl) {
            // Fallback aman jika env tidak di-set
            return `https://${subdomain}.himaifubsismi.or.id`
        }
        const site = new URL(siteUrl)

        if (site.hostname === 'localhost') {
            return `${site.protocol}//${subdomain}.localhost${site.port ? `:${site.port}` : ''}`
        }

        return `${site.protocol}//${subdomain}.${site.hostname}${site.port ? `:${site.port}` : ''}`
    } catch {
        return `https://${subdomain}.himaifubsismi.or.id`
    }
}

export const getNewsUrl = (path?: string) => {
    return getSubdomainUrl('news') + (path && !path.startsWith('/') ? '/' + path : path || '')
}

export const getSuaramuUrl = (path?: string) => {
    return getSubdomainUrl('suaramu') + (path && !path.startsWith('/') ? '/' + path : path || '')
}

export const getNglUrl = (path?: string) => {
    return getSubdomainUrl('ngl') + (path && !path.startsWith('/') ? '/' + path : path || '')
}

export const getAnnouncementUrl = (path?: string) => {
    return getSubdomainUrl('announcement') + (path && !path.startsWith('/') ? '/' + path : path || '')
}

export const getBackendBaseUrl = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'
    return apiUrl.replace(/\/api\/?$/, '').replace(/\/$/, '')
}

export const getConsoleUrl = () => {
    return (process.env.NEXT_PUBLIC_CONSOLE_URL || getBackendBaseUrl()).replace(/\/$/, '')
}

export const getSsoLoginUrl = (audience: 'elections' | 'ngl') => {
    return `${getBackendBaseUrl()}/sso/${audience}`
}

export const getSsoLogoutUrl = (audience: 'elections' | 'ngl', redirectUrl?: string) => {
    const base = `${getBackendBaseUrl()}/sso/logout?audience=${audience}`
    if (!redirectUrl) return base
    return `${base}&redirect=${encodeURIComponent(redirectUrl)}`
}