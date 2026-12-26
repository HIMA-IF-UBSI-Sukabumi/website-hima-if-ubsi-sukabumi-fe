import MaintenanceView from "@/core/components/maintenance/MaintenanceView";
import {
    getSiteSettings,
    isMaintenanceActiveForScope,
    mergeSiteSettings,
} from "@/core/services/settings.service";

export default async function FormsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const rawSettings = await getSiteSettings();
    const settings = mergeSiteSettings(rawSettings);

    if (isMaintenanceActiveForScope(settings.status.maintenance, "forms")) {
        return <MaintenanceView settings={settings} scope="forms" />;
    }

    return <div className="min-h-screen bg-smoky text-slate-900">{children}</div>;
}
