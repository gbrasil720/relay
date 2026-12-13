// Entry for the static landing (lp/index.html): analytics only.
// The page's own scripts stay plain files in public/lp. Reads the key
// directly instead of @relay/env so the page doesn't ship zod.
import { HimetricaClient } from "@himetrica/tracker-js";

const apiKey = import.meta.env.VITE_HIMETRICA_API_KEY as string | undefined;
const himetrica = apiKey
  ? new HimetricaClient({
      apiKey,
      autoTrackPageViews: true,
      autoTrackErrors: true,
      trackVitals: true,
    })
  : null;

document.addEventListener("relay:joined", (event) => {
  const { source } = (event as CustomEvent<{ source: string }>).detail;
  himetrica?.track("waitlist_joined", { source });
});
