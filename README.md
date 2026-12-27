# SoccerAI Frontend

Dashboard for [soccer-model](https://github.com/fraudenwp/soccer-model), a
football match prediction API. The interface is in Turkish.

- Pick two teams and get win, draw and loss probabilities, expected goals and over/under 2.5
- Fetch the matches of the day or the week and predict all of them
- Ask a language model for a written analysis of a match
- Enter real results and compare them with the predictions

## Running locally

Start the API first, then create `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8010
```

```bash
pnpm install
pnpm dev
```

Open http://localhost:3005.

## Environment variables

| Variable | |
|---|---|
| `NEXT_PUBLIC_API_URL` | Address of the API. Default `http://localhost:8000`; the compose file of soccer-model uses port 8010 |
| `NEXT_PUBLIC_API_KEY` | Sent as `X-API-Key`. Needed only if the API has a key set |
| `API_KEY` | The same key for server-side requests, used when `NEXT_PUBLIC_API_KEY` is empty |
| `BASIC_AUTH_USER`, `BASIC_AUTH_PASSWORD` | Put the whole site behind a password. Off unless both are set |

`NEXT_PUBLIC_API_KEY` ends up in the browser, so every visitor can read it. On a
public address, turn on basic auth as well.

## Stack

Next.js 16 (App Router, Server Actions), React 19, TypeScript, Tailwind CSS 4.
