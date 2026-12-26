"use client";

import { createContext, useContext, useMemo } from "react";
import {
    DEFAULT_SITE_SETTINGS,
    mergeSiteSettings,
    type SiteSettings,
} from "@/core/services/settings.service";

const SiteSettingsContext = createContext<SiteSettings>(DEFAULT_SITE_SETTINGS);

export function SiteSettingsProvider({
    settings,
    children,
}: {
    settings: SiteSettings | null;
    children: React.ReactNode;
}) {
    const value = useMemo(() => mergeSiteSettings(settings), [settings]);

    return (
        <SiteSettingsContext.Provider value={value}>
            {children}
        </SiteSettingsContext.Provider>
    );
}

export function useSiteSettings(): SiteSettings {
    return useContext(SiteSettingsContext);
}
