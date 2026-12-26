import assert from "node:assert/strict";
import { afterEach, test } from "vitest";
import { getLanguageAlternates, getPageUrl } from "./site";

afterEach(() => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
});

test("page URLs keep the GitHub Pages base path", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://tiagoflach.github.io/dont-freeze-my-beer";
    assert.equal(getPageUrl("pt"), "https://tiagoflach.github.io/dont-freeze-my-beer/pt/");
    assert.equal(getPageUrl("/sitemap.xml"), "https://tiagoflach.github.io/dont-freeze-my-beer/sitemap.xml");
});

test("page URLs default to the published site", () => {
    assert.equal(getPageUrl("en"), "https://tiagoflach.github.io/dont-freeze-my-beer/en/");
});

test("the root address is the default language alternate", () => {
    assert.deepEqual(getLanguageAlternates(), {
        pt: "https://tiagoflach.github.io/dont-freeze-my-beer/pt/",
        en: "https://tiagoflach.github.io/dont-freeze-my-beer/en/",
        es: "https://tiagoflach.github.io/dont-freeze-my-beer/es/",
        "x-default": "https://tiagoflach.github.io/dont-freeze-my-beer/",
    });
});
