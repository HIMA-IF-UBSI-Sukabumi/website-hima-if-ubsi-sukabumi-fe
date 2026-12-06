import { simpleBodyRequest, simpleRequest } from '@/core/services/base.service';
import type { AxiosInstance } from 'axios';

export type AnnouncementType = 'general' | 'snbp';

export type AnnouncementResultType = 'passed' | 'failed' | 'info';

export interface AnnouncementItem {
    id: string;
    type: AnnouncementType;
    title: string;
    slug: string;
    shortlink: string | null;
    opens_at: string | null;
    closes_at: string | null;
    is_open: boolean;
    published_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface AnnouncementDetail extends AnnouncementItem {
    content: string | null;
    identifier_label: string | null;
    identifier_placeholder: string | null;
}

export interface AnnouncementListResponse {
    data: AnnouncementItem[];
    path: string;
    per_page: number;
    next_cursor: string | null;
    next_page_url: string | null;
    prev_cursor: string | null;
    prev_page_url: string | null;
}

export interface AnnouncementDetailResponse {
    announcement: AnnouncementDetail;
}

export interface AnnouncementShortlinkResponse {
    slug: string;
    shortlink: string;
    type: AnnouncementType;
    title: string;
    announcement_url: string;
}

export interface AnnouncementCheckRequest {
    identifier: string;
}

export interface AnnouncementEntry {
    identifier: string;
    name: string;
    result_type: AnnouncementResultType;
    result_badge: string | null;
    message: string | null;
    metadata: Record<string, string | number | boolean | null> | null;
}

export interface AnnouncementCheckFoundResponse {
    found: true;
    entry: AnnouncementEntry;
}

export interface AnnouncementCheckNotFoundResponse {
    found: false;
    title: string;
    message: string;
}

export type AnnouncementCheckResponse =
    | AnnouncementCheckFoundResponse
    | AnnouncementCheckNotFoundResponse;

export interface AnnouncementCheckErrorResponse {
    message?: string;
    opens_at?: string | null;
    is_open?: boolean;
}

export interface AnnouncementListParams {
    type?: AnnouncementType;
    search?: string;
    per_page?: number;
    cursor?: string;
}

export const announcementService = {
    findAll: (
        client: AxiosInstance,
        params?: AnnouncementListParams,
    ) =>
        simpleRequest<AnnouncementListResponse>('GET', 'announcements')(client, {
            type: params?.type,
            search: params?.search,
            per_page: params?.per_page,
            cursor: params?.cursor,
        }),

    findBySlug: (
        client: AxiosInstance,
        slug: string,
    ) => simpleRequest<AnnouncementDetailResponse>('GET', `announcements/${slug}`)(client),

    resolveShortlink: (
        client: AxiosInstance,
        shortlink: string,
    ) => simpleRequest<AnnouncementShortlinkResponse>('GET', `announcements/s/${shortlink}`)(client),

    checkResult: (
        client: AxiosInstance,
        slug: string,
        data: AnnouncementCheckRequest,
    ) =>
        simpleBodyRequest<AnnouncementCheckRequest, AnnouncementCheckResponse>(
            'POST',
            `announcements/${slug}/check`,
        )(client, data),
};
