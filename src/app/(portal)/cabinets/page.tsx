import type { Metadata } from "next";
import ModulePortalCabinetsPage from "@/modules/portal/pages/cabinets.page";

export const metadata: Metadata = {
    title: "Kabinet",
    description:
        "Daftar seluruh periode kabinet kepengurusan Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi — kabinet aktif dan arsip kepengurusan sebelumnya.",
    keywords: [
        "kabinet HIMA-IF",
        "arsip kabinet HIMA-IF",
        "sejarah kepengurusan HIMA-IF Sukabumi",
        "pengurus HIMA-IF UBSI Sukabumi",
        "Himpunan Mahasiswa Informatika UBSI Sukabumi",
    ],
    alternates: {
        canonical: "/cabinets",
    },
    openGraph: {
        title: "Kabinet | HIMA-IF UBSI PSDKU Sukabumi",
        description:
            "Daftar seluruh periode kabinet kepengurusan Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi.",
        url: "/cabinets",
        type: "website",
        locale: "id_ID",
    },
    twitter: {
        card: "summary_large_image",
        title: "Kabinet | HIMA-IF UBSI PSDKU Sukabumi",
        description:
            "Daftar seluruh periode kabinet kepengurusan Himpunan Mahasiswa Informatika UBSI PSDKU Sukabumi.",
    },
};

const Page = () => {
    return <ModulePortalCabinetsPage />;
};

export default Page;
