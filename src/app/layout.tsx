import type { Metadata } from "next";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { Providers } from "@/components/providers";
import { SiteSettingsProvider } from "@/core/components/SiteSettingsProvider";
import AnnouncementBanner from "@/core/components/AnnouncementBanner";
import {
    getSiteSettings,
    getTwitterHandle,
    mergeSiteSettings,
} from "@/core/services/settings.service";
import { resolveImageUrl } from "@/lib/utils";

function resolveSiteUrl(): URL {
    try {
        const rawUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://himaifubsismi.or.id";
        const formattedUrl =
            rawUrl.startsWith("http://") || rawUrl.startsWith("https://")
                ? rawUrl
                : `http://${rawUrl}`;
        return new URL(formattedUrl);
    } catch {
        return new URL("https://himaifubsismi.or.id");
    }
}

export async function generateMetadata(): Promise<Metadata> {
    const rawSettings = await getSiteSettings();
    const settings = mergeSiteSettings(rawSettings);
    const { branding, seo, socials } = settings;
    const siteUrl = resolveSiteUrl();
    const ogImage = resolveImageUrl(seo.og_image_url);
    const favicon = resolveImageUrl(branding.favicon_url);
    const twitterHandle = getTwitterHandle(socials.twitter);

    return {
        metadataBase: siteUrl,
        title: {
            default: seo.default_title,
            template: seo.title_template,
        },
        description: seo.description,
        keywords: seo.keywords,
        authors: [{ name: `${branding.site_name} ${branding.site_short_institution}`, url: siteUrl.toString() }],
        creator: `${branding.site_name} ${branding.site_short_institution}`,
        publisher: `${branding.site_name} ${branding.site_short_institution}`,
        robots: seo.allow_indexing
            ? {
                  index: true,
                  follow: true,
                  googleBot: {
                      index: true,
                      follow: true,
                      "max-video-preview": -1,
                      "max-image-preview": "large",
                      "max-snippet": -1,
                  },
              }
            : {
                  index: false,
                  follow: false,
                  googleBot: {
                      index: false,
                      follow: false,
                  },
              },
        icons: favicon ? [{ url: favicon }] : undefined,
        openGraph: {
            type: "website",
            locale: "id_ID",
            url: siteUrl.toString(),
            siteName: seo.default_title,
            title: seo.default_title,
            description: seo.description,
            ...(ogImage
                ? {
                      images: [
                          {
                              url: ogImage,
                              alt: seo.default_title,
                          },
                      ],
                  }
                : {}),
        },
        twitter: {
            card: "summary_large_image",
            title: seo.default_title,
            description: seo.description,
            ...(twitterHandle ? { site: twitterHandle, creator: twitterHandle } : {}),
            ...(ogImage ? { images: [ogImage] } : {}),
        },
        alternates: {
            canonical: siteUrl.toString(),
        },
    };
}

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const settings = await getSiteSettings();

    return (
        <html lang="id" suppressHydrationWarning>
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: `(function(){try{var t=localStorage.getItem('himaif-theme');var s=t==='system'||!t;var dark=t==='dark'||(s&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(dark)document.documentElement.classList.add('dark');}catch(e){}})();`,
                    }}
                />
            </head>
            <body className="font-poppins antialiased">
                <Providers>
                    <SiteSettingsProvider settings={settings}>
                        <div className="w-full min-h-screen">
                            <NextTopLoader color="#2C2F91" showSpinner={false} />
                            <AnnouncementBanner />
                            {children}
                        </div>
                    </SiteSettingsProvider>
                </Providers>
            </body>
        </html>
    );
}
