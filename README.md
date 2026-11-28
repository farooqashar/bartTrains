# BART Train Departure Schedules
This BART Trains jQuery Site is hosted on Vercel at https://bart-trains.vercel.app/

## Setup

Train times come from BART's API through the serverless function in `api/etd.js`, which keeps the API key off the page. Before deploying, set `BART_API_KEY` in the Vercel project's environment variables. Without it, the page shows "Train times aren't set up yet."

To run it locally, use `vercel dev` with `BART_API_KEY` set, so `/api/etd` works; opening `index.html` straight from disk can't reach the function.
