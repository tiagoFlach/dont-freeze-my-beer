import { SUPPORTED_LANGUAGES } from "./i18n";

const DEFAULT_SITE_URL = "https://tiagoflach.github.io/dont-freeze-my-beer";

function normalizeUrl(value?: string) {
    if (!value) return undefined;
    if (value.startsWith("http://") || value.startsWith("https://")) {
        return value;
    }
    return `https://${value}`;
}

/** Base URL of the site, including the GitHub Pages base path when there is one. */
export function getSiteUrl() {
    const envUrl =
        process.env.NEXT_PUBLIC_SITE_URL ||
        process.env.SITE_URL ||
        process.env.VERCEL_URL;

    return new URL(normalizeUrl(envUrl) ?? DEFAULT_SITE_URL);
}

/**
 * Absolute URL of a page of the site. Unlike `new URL("/pt", base)`, it keeps
 * the base path, e.g. https://tiagoflach.github.io/dont-freeze-my-beer/pt/.
 * Pages end with a slash, as the static export writes them (trailingSlash).
 */
export function getPageUrl(path: string) {
    const base = getSiteUrl().toString().replace(/\/+$/, "");
    const page = path.replace(/^\/+/, "");
    if (!page) return `${base}/`;
    const isFile = /\.[a-z0-9]+$/i.test(page);
    return `${base}/${page}${isFile || page.endsWith("/") ? "" : "/"}`;
}

/**
 * hreflang links shared by every page. The root address, which redirects to
 * the visitor's language, is the default for the other languages.
 */
export function getLanguageAlternates(): Record<string, string> {
    return {
        ...Object.fromEntries(SUPPORTED_LANGUAGES.map((lang) => [lang, getPageUrl(lang)])),
        "x-default": getPageUrl(""),
    };
}
