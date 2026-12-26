// Checks the published site the way a crawler reaches it: every page in the
// sitemap must answer 200, be indexable and name itself as canonical.
// Usage: node scripts/check-live.mjs https://tiagoflach.github.io/dont-freeze-my-beer/

const ATTEMPTS = 5;
const WAIT_MS = 10_000;

const base = process.argv[2]?.replace(/\/*$/, "/");
if (!base) {
  console.error("Usage: node scripts/check-live.mjs <site URL>");
  process.exit(2);
}

async function get(url) {
  const response = await fetch(url, { redirect: "manual" });
  if (response.status !== 200) {
    throw new Error(`${url} answered ${response.status}`);
  }
  return { headers: response.headers, body: await response.text() };
}

async function check() {
  const sitemap = await get(`${base}sitemap.xml`);
  const listed = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => url,
  );
  if (listed.length === 0) throw new Error("The sitemap lists no pages");

  for (const url of [base, ...listed]) {
    const { headers, body } = await get(url);
    const robots = [
      headers.get("x-robots-tag") ?? "",
      ...(body.match(/<meta name="(?:robots|googlebot)"[^>]*>/g) ?? []),
    ].join(" ");
    if (/noindex/i.test(robots)) throw new Error(`${url} is set to noindex`);
    if (!body.includes(`<link rel="canonical" href="${url}"`)) {
      throw new Error(`${url} does not name itself as canonical`);
    }
    console.log(`ok ${url}`);
  }
}

// GitHub Pages can take a moment to serve a new deployment.
for (let attempt = 1; ; attempt++) {
  try {
    await check();
    break;
  } catch (error) {
    console.error(`Attempt ${attempt}: ${error.message}`);
    if (attempt === ATTEMPTS) process.exit(1);
    await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
  }
}
