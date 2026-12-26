import assert from "node:assert/strict";
import { test } from "vitest";
import { getChillContent, getChillTimes } from "./faq";
import { SUPPORTED_LANGUAGES } from "./i18n";

test("the table matches the calculator's reference can", () => {
    const can = getChillTimes()[0];
    assert.equal(can.id, "can");
    assert.equal(can.freezer, 30);
});

test("every chill time is finite and the alert comes after the ideal temperature", () => {
    for (const row of getChillTimes()) {
        assert.ok(Number.isFinite(row.fridge));
        assert.ok(row.freezeAlert > row.freezer);
        assert.ok(row.fridge > row.freezer);
    }
});

test("every language has the same questions", () => {
    const count = getChillContent("pt").faq.length;
    for (const language of SUPPORTED_LANGUAGES) {
        assert.equal(getChillContent(language).faq.length, count);
    }
});
