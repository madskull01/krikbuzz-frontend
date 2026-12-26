# Krikbuzz Live frontend

JavaScript-only React/Vite frontend using Axios, React Router and plain CSS.

## Run locally

```sh
npm install
npm run dev
```

In development, Vite proxies `/api` to `http://localhost:8080`, avoiding a
browser cross-origin request. To use another API origin, set
`VITE_API_BASE_URL` to the API root including `/api`, for example
`http://localhost:8080/api`. Outside development, that URL is the default.
Cross-origin deployments must allow the frontend origin in Spring CORS config.

## API services

`src/services/api.js` is the shared Axios instance. It attaches the stored JWT
as a Bearer token and clears the local session on HTTP 401. HTTP 401 and 403
responses are shown as actionable errors. Endpoint calls live in
`authService.js`, `matchService.js`, `predictionService.js`, and `chatService.js`;
components use those services through the resource hook or their submit handlers.

The client uses these backend routes (all prefixed with `/api`):

- `POST /auth/signup` with `{ name, email, password }`
- `POST /auth/login` with `{ email, password }`
- `GET /matches`
- `GET /matches/{id}`
- `GET /matches/{id}/balls`
- `POST /matches/{id}/predictions` with `{ innings, over, bucket }`
- `GET /matches/{id}/leaderboard`
- `POST /matches/{id}/chat` with `{ text }`
- `POST /matches/{id}/ask` with `{ question }`

Signup and login responses are expected to contain `{ token, user }`. List
responses may be arrays or objects containing `matches`, `balls`, or `entries`.
Chat has no read endpoint in the provided contract; successfully submitted chat
messages are shown in the current page session.

The Spring Boot backend implements these routes. A running MySQL database,
backend process, and frontend process are required for live requests.

## Live WebSocket feed

The Match Centre opens one native browser WebSocket for the selected match at
`ws://localhost:8080/ws?matchId={id}&since={seq}` (the default match ID is
`demo`). The first connection uses `since=0`; the initial REST snapshot's
sequence is used as the score baseline so replayed balls populate commentary
without applying their score twice. Events use a numeric `seq` (or `sequence`)
and may include a `ball`, `score`/`scoreboard`, `innings`, `batsmen`, and
`bowler` update. The client buffers out-of-order events, ignores duplicates,
and reconnects from its last contiguous sequence to request gaps. The WebSocket
server should replay events in sequence order on reconnect.
