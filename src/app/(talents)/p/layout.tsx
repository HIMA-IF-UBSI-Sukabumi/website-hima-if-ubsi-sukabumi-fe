import type { Metadata } from "next";
import TalentNavbar from "@/modules/talents/components/TalentNavbar";
import TalentFooter from "@/modules/talents/components/TalentFooter";
import MaintenanceView from "@/core/components/maintenance/MaintenanceView";
import {
    getSiteSettings,
    isMaintenanceActiveForScope,
    mergeSiteSettings,
} from "@/core/services/settings.service";

export const metadata: Metadata = {
    title: {
        default: "Portfolio | HIMA-IF UBSI PSDKU Sukabumi",
        template: "%s | HIMA-IF Portfolio",
    },
    description:
        "Portofolio publik mahasiswa dan alumni Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi.",
};

export default async function ProfileLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const rawSettings = await getSiteSettings();
    const settings = mergeSiteSettings(rawSettings);

    if (isMaintenanceActiveForScope(settings.status.maintenance, "talents")) {
        return <MaintenanceView settings={settings} scope="talents" />;
    }

    return (
        <div className="flex min-h-screen flex-col bg-gray-50/70 text-gray-900">
            <TalentNavbar />
            <main className="flex-1">{children}</main>
            <TalentFooter />
        </div>
    );
}
