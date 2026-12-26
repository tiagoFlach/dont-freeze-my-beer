import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "vitest";
import { getChillContent } from "@/lib/faq";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { getLanguageAlternates, getPageUrl } from "@/lib/site";

const OUT = join(process.cwd(), "out");
const BASE_URL = getPageUrl("");
const BASE_PATH = new URL(BASE_URL).pathname;

assert.ok(existsSync(join(OUT, "index.html")), "Run `npm run build` before the SEO tests");

const read = (path: string) => readFileSync(join(OUT, path), "utf8");

const decode = (text: string) =>
    text
        .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&");

/** Attributes of every `name` tag, with lowercase attribute names. */
function tags(html: string, name: string) {
    return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"))].map(([, attributes]) =>
        Object.fromEntries(
            [...attributes.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [
                key.toLowerCase(),
                decode(value),
            ]),
        ),
    );
}

function parse(path: string) {
    const html = read(path);
    // Text inside scripts is not what a search engine reads as page content.
    const body = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");
    const metas = tags(body, "meta");
    const links = tags(body, "link");
    return {
        lang: tags(html, "html")[0]?.lang,
        title: decode(body.match(/<title>([^<]*)<\/title>/)?.[1] ?? ""),
        meta: (name: string) => metas.find((meta) => (meta.name ?? meta.property) === name)?.content,
        canonicals: links.filter((link) => link.rel === "canonical").map((link) => link.href),
        alternates: Object.fromEntries(
            links
                .filter((link) => link.rel === "alternate" && link.hreflang)
                .map((link) => [link.hreflang, link.href]),
        ),
        h1Count: tags(body, "h1").length,
        hrefs: tags(body, "a").map((link) => link.href),
        text: decode(body.replace(/<[^>]+>/g, "")),
    };
}

/** File in `out/` that GitHub Pages serves for a URL of the site. */
const fileOf = (url: string) => {
    const path = new URL(url).pathname.slice(BASE_PATH.length);
    return join(OUT, path.endsWith("/") || path === "" ? `${path}index.html` : path);
};

const PAGES = [
    { name: "root", file: "index.html", url: BASE_URL },
    ...SUPPORTED_LANGUAGES.map((lang) => ({
        name: lang as string,
        file: `${lang}/index.html`,
        url: getPageUrl(lang),
    })),
];

describe.each(PAGES)("$name page", ({ file, url }) => {
    const page = parse(file);

    test("can be indexed", () => {
        assert.doesNotMatch(page.meta("robots") ?? "", /noindex|nofollow|none/);
        assert.doesNotMatch(page.meta("googlebot") ?? "", /noindex|nofollow|none/);
    });

    test("has one canonical, pointing to itself", () => {
        assert.deepEqual(page.canonicals, [url]);
    });

    test("lists every language and the default with hreflang", () => {
        assert.deepEqual(page.alternates, getLanguageAlternates());
    });

    test("has a title, a description and a single h1", () => {
        assert.ok(page.title.length >= 10 && page.title.length <= 75, page.title);
        const description = page.meta("description") ?? "";
        assert.ok(description.length >= 50 && description.length <= 170, description);
        assert.equal(page.h1Count, 1);
    });

    test("links only to pages that exist", () => {
        const internal = page.hrefs
            .map((href) => new URL(href, url).href)
            .filter((href) => href.startsWith(new URL(url).origin));
        for (const href of internal) {
            assert.ok(href.startsWith(BASE_URL), `${href} is outside the site`);
            assert.ok(existsSync(fileOf(href)), `${href} does not exist`);
        }
    });
});

describe.each(SUPPORTED_LANGUAGES)("%s content", (lang) => {
    const page = parse(`${lang}/index.html`);

    test("declares its language", () => {
        assert.equal(page.lang, lang);
    });

    test("has the answers in the HTML, without running JavaScript", () => {
        for (const { question, answer } of getChillContent(lang).faq) {
            assert.ok(page.text.includes(question), question);
            assert.ok(page.text.includes(answer), answer);
        }
    });

    test("has the link preview data", () => {
        assert.equal(page.meta("og:title"), page.title);
        assert.equal(page.meta("og:url"), getPageUrl(lang));
        assert.ok(page.meta("og:description"));
    });
});

test("titles and descriptions are not repeated between languages", () => {
    const pages = SUPPORTED_LANGUAGES.map((lang) => parse(`${lang}/index.html`));
    assert.equal(new Set(pages.map((page) => page.title)).size, pages.length);
    assert.equal(new Set(pages.map((page) => page.meta("description"))).size, pages.length);
});

test("the sitemap lists exactly the language pages", () => {
    const urls = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
    assert.deepEqual(urls.sort(), SUPPORTED_LANGUAGES.map((lang) => getPageUrl(lang)).sort());
    for (const url of urls) assert.ok(existsSync(fileOf(url)), `${url} does not exist`);
});

test("robots.txt allows crawling and points to the sitemap", () => {
    const robots = read("robots.txt");
    assert.doesNotMatch(robots, /^Disallow:\s*\S/im);
    assert.ok(robots.includes(`Sitemap: ${getPageUrl("sitemap.xml")}`));
});

test("the 404 page stays out of search results", () => {
    assert.match(parse("404.html").meta("robots") ?? "", /noindex/);
});
