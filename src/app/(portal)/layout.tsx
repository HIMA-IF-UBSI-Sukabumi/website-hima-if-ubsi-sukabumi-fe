import Navbar from "@/modules/portal/components/Navbar";
import Footer from "@/modules/portal/components/Footer";
import MaintenanceView from "@/core/components/maintenance/MaintenanceView";
import {
    getSiteSettings,
    isMaintenanceActiveForScope,
    mergeSiteSettings,
} from "@/core/services/settings.service";

export default async function Layout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const rawSettings = await getSiteSettings();
    const settings = mergeSiteSettings(rawSettings);

    if (isMaintenanceActiveForScope(settings.status.maintenance, "portal")) {
        return <MaintenanceView settings={settings} scope="portal" />;
    }

    return (
        <div className="flex min-h-screen flex-col">
            <Navbar />

            <main className="flex-1">{children}</main>

            <Footer />
        </div>
    );
}
