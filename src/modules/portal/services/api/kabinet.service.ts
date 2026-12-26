import { PaginatedResponse, simpleRequest } from "@/core/services/base.service";
import type { SocialMediaLinks } from "@/core/types/social-media";
import type { AxiosInstance } from "axios";

export interface KabinetListParams {
  is_active?: boolean;
  year?: number;
  cursor?: string;
  per_page?: number;
}

export interface KabinetItem {
  id: string;
  name: string;
  year: number | string;
  is_active: boolean;
  start_date: string;
  end_date: string;
  logo: string | null;
  visi: string | null;
  misi: string | null;
  description: string | null;
  slug?: string | null;
  departemens_count?: number;
  pengurus_count?: number;
  prokers_count?: number;
  created_at?: string;
  updated_at?: string;
}

export type KabinetSummary = KabinetItem;

export interface KabinetBphMember {
  id: string;
  title: string;
  name: string;
  image: string | null;
  profile_slug: string | null;
  social_media: SocialMediaLinks | null;
}

export interface KabinetDepartemenTeamMember {
  name: string;
  img: string | null;
  isLeader: boolean;
  division: string;
  profile_slug: string | null;
  social_media: SocialMediaLinks | null;
}

export interface KabinetDepartemenProgram {
  name: string;
  description: string | null;
}

export interface KabinetDepartemenArchive {
  title: string;
  description: string | null;
  logo: string | null;
  color: string | null;
  slug: string | null;
  team: KabinetDepartemenTeamMember[];
  programs: KabinetDepartemenProgram[];
}

export interface KabinetDetailResponse {
  kabinet: KabinetSummary;
  current_slug: string | null;
  bph: KabinetBphMember[];
  departemens: KabinetDepartemenArchive[];
}

export const kabinetService = {
  findAll: (
    client: AxiosInstance,
    paramsOrIsActive?: boolean | KabinetListParams
  ) => {
    const queryParams: Record<string, unknown> =
      typeof paramsOrIsActive === "boolean"
        ? { is_active: paramsOrIsActive }
        : { ...(paramsOrIsActive ?? {}) };

    return simpleRequest<PaginatedResponse<KabinetItem>>("GET", "/kabinets")(
      client,
      queryParams
    );
  },

  findBySlug: (client: AxiosInstance, slug: string) =>
    simpleRequest<KabinetDetailResponse>(
      "GET",
      `/kabinets/${encodeURIComponent(slug)}`
    )(client),
};
