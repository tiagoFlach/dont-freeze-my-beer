import type { MetadataRoute } from "next";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { getPageUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
    const lastModified = new Date();

    return SUPPORTED_LANGUAGES.map((lang) => ({
        url: getPageUrl(lang),
        lastModified,
        changeFrequency: "weekly",
        priority: 1,
    }));
}
