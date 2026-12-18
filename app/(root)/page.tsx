import { SUPPORTED_LANGUAGES } from "@/lib/i18n";

const basePath = process.env.PAGES_BASE_PATH || "";
const fallback = `${basePath}/pt/`;

// Picks the visitor's language before React loads, so phones are not made to
// download and run the whole app only to be redirected.
const script = `(function(){var s=${JSON.stringify(SUPPORTED_LANGUAGES)},l=(navigator.languages||[navigator.language||""]);for(var i=0;i<l.length;i++){var c=String(l[i]).toLowerCase().split("-")[0];if(s.indexOf(c)>-1){location.replace(${JSON.stringify(basePath)}+"/"+c+"/");return}}location.replace(${JSON.stringify(fallback)})})();`;

export default function Page() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <noscript>
        <meta httpEquiv="refresh" content={`0; url=${fallback}`} />
      </noscript>
      <p style={{ fontFamily: "system-ui, sans-serif", padding: "1rem" }}>
        <a href={fallback}>Don&apos;t Freeze My Beer</a>
      </p>
    </>
  );
}
