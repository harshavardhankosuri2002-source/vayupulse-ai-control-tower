# VayuPulse

Some parcels never reach their homes. VayuPulse shows a delivery desk what each customer wants, suggests one step, and lets a person decide.

**Live site:** https://dispatch-agent-control-tower.vercel.app/

Every parcel is a home on a painted street. The four choices are **send again**, **fix address**, **call customer** and **send back**.

## How it picks a step

Four questions, always in this order (`bestStep` in `src/parcels.js`):

1. Has anyone spoken to the customer? If not, call.
2. Did they say they don't want it? If so, send it back.
3. Is the address wrong or missing something? If so, fix it.
4. Do they still want it? If so, send it again.

## The helper

`api/chat.js` runs on the server and talks to Google's Gemini.

- It looks parcels up before it answers. Replies with a made-up price or parcel number are held back and written again.
- It can suggest a step. It cannot carry one out.
- It cannot suggest sending a parcel back unless the customer clearly refused.
- Long numbers and emails are removed before a message leaves for Google.
- The key stays on the server. Add `GEMINI_API_KEY` in Vercel, under Settings, Environment Variables, then deploy again. Without it, the rest of the site still works.
- Daily limits per visitor work if an Upstash Redis store is connected (`KV_REST_API_URL`, `KV_REST_API_TOKEN`).

## Real and sample

The parcels, people and prices are samples (`data/original.js`). No call, message or delivery is made. Saved work stays in the visitor's own browser. 23 of the 60 parcels came with a Hyderabad PIN code in another city, so the site treats their area as missing.

## Run it

```
npm install
npm run dev      # the site, without the helper
npm test         # checks the rules and the helper, no key needed
npm run build
```

`npm run data` rebuilds `src/data.js` from the original sample file.
