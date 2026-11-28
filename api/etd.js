// Vercel serverless function that proxies BART's real-time departures API,
// so the API key stays on the server instead of in the browser.
// Set BART_API_KEY in the Vercel project's environment variables.

// Every station code in stations.js is four lowercase letters or digits.
const STATION_ABBR = /^[a-z0-9]{4}$/;
const UNAVAILABLE = "BART didn't answer. Try again in a minute.";

module.exports = async (req, res) => {
  const orig = String((req.query && req.query.orig) || "").toLowerCase();
  if (!STATION_ABBR.test(orig)) {
    res.status(400).json({ error: "Unknown station." });
    return;
  }

  const key = process.env.BART_API_KEY;
  if (!key) {
    res.status(503).json({ error: "Train times aren't set up yet." });
    return;
  }

  const url = new URL("https://api.bart.gov/api/etd.aspx");
  url.search = new URLSearchParams({ cmd: "etd", orig, json: "y", key }).toString();

  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) {
      res.status(502).json({ error: UNAVAILABLE });
      return;
    }
    const data = await upstream.json();
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=30");
    res.status(200).json(data);
  } catch (err) {
    res.status(502).json({ error: UNAVAILABLE });
  }
};
