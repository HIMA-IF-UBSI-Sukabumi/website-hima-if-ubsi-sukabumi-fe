import {
    getSiteSettings,
    mergeSiteSettings,
} from "@/core/services/settings.service";
import { resolveImageUrl } from "@/lib/utils";

const HeroLanding = async () => {
    const settings = mergeSiteSettings(await getSiteSettings());
    const { branding, landing } = settings;

    const bgUrl = resolveImageUrl(landing.hero_background_url) || "/assets/aurora.webp";
    const partnerLogoUrl =
        resolveImageUrl(branding.logo_partner_url) || "/assets/logo-bsi.webp";
    const siteLogoUrl =
        resolveImageUrl(branding.logo_url) || "/assets/logo-himaif.webp";

    return (
        <section
            className="relative min-h-screen flex flex-col items-center justify-center bg-cover bg-center overflow-hidden"
            style={{ backgroundImage: `url('${bgUrl}')` }}
        >
            <div className="relative z-20 mt-8 sm:mt-12 flex flex-row items-center justify-center gap-4 pointer-events-none">
                <img
                    src={partnerLogoUrl}
                    alt={`Logo ${branding.site_short_institution}`}
                    className="w-24 md:w-36 xl:w-41.25 object-contain"
                />
                <img
                    src={siteLogoUrl}
                    alt={`Logo ${branding.site_name}`}
                    className="w-24 md:w-36 xl:w-41.25 object-contain"
                />
            </div>

            <div className="relative z-20 text-center px-4 sm:px-6 md:px-8 lg:px-12">
                <h1 className="text-primary font-archivo font-extrabold leading-tight text-2xl sm:text-3xl md:text-5xl lg:text-6xl xl:text-7xl uppercase">
                    {landing.hero_title}
                </h1>

                <p className="mt-4 text-secondary font-archivo xs:text-md sm:text-lg md:text-2xl">
                    {landing.hero_subtitle}
                </p>
            </div>
        </section>
    );
};

export default HeroLanding;
