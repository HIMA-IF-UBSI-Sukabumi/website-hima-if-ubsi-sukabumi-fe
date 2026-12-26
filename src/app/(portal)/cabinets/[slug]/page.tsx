import type { Metadata } from "next";
import ModulePortalCabinetDetailPage from "@/modules/portal/pages/cabinet-detail.page";
import { resolveImageUrl } from "@/lib/utils";

interface KabinetMetaPayload {
    kabinet?: {
        name?: string;
        year?: number | string;
        description?: string | null;
        logo?: string | null;
        slug?: string | null;
    };
    current_slug?: string | null;
}

function stripHtml(html?: string | null): string {
    if (!html) return "";
    return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}): Promise<Metadata> {
    const { slug } = await params;
    const apiUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;

    let payload: KabinetMetaPayload | null = null;
    if (apiUrl) {
        try {
            const res = await fetch(
                `${apiUrl.replace(/\/$/, "")}/kabinets/${encodeURIComponent(slug)}`,
                { next: { revalidate: 3600 } }
            );
            if (res.ok) {
                payload = (await res.json()) as KabinetMetaPayload;
            }
        } catch {
            // Fall back to generic metadata
        }
    }

    const kabinet = payload?.kabinet;
    const canonicalSlug = payload?.current_slug || kabinet?.slug || slug;
    const title = kabinet?.name
        ? `Kabinet ${kabinet.name}${kabinet.year ? ` (${kabinet.year})` : ""}`
        : "Arsip Kabinet";

    const plainDesc = stripHtml(kabinet?.description);
    const description = plainDesc
        ? plainDesc.slice(0, 160)
        : `Arsip profil, visi misi, dan struktur kepengurusan ${title} HIMA-IF UBSI PSDKU Sukabumi.`;

    const logoUrl = resolveImageUrl(kabinet?.logo);

    return {
        title,
        description,
        keywords: [
            title,
            "arsip kabinet HIMA-IF",
            "pengurus HIMA-IF Sukabumi",
            "Himpunan Mahasiswa Informatika UBSI Sukabumi",
        ],
        alternates: {
            canonical: `/cabinets/${canonicalSlug}`,
        },
        openGraph: {
            title: `${title} | HIMA-IF UBSI PSDKU Sukabumi`,
            description,
            url: `/cabinets/${canonicalSlug}`,
            type: "website",
            locale: "id_ID",
            ...(logoUrl ? { images: [{ url: logoUrl, alt: title }] } : {}),
        },
        twitter: {
            card: "summary_large_image",
            title: `${title} | HIMA-IF UBSI PSDKU Sukabumi`,
            description,
            ...(logoUrl ? { images: [logoUrl] } : {}),
        },
    };
}

const Page = async ({ params }: { params: Promise<{ slug: string }> }) => {
    const { slug } = await params;

    return <ModulePortalCabinetDetailPage slug={slug} />;
};

export default Page;
