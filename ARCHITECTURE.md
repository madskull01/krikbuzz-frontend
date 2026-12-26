# Krikbuzz Live Architecture

## System context

```mermaid
flowchart LR
    Browser[React/Vite browser]
    Spring[Spring Boot REST + WebSocket]
    MySQL[(MySQL 8)]
    Gemini[Gemini API]

    Browser -->|Axios HTTP /api| Spring
    Browser -->|Native WebSocket /ws| Spring
    Spring -->|JPA/Flyway| MySQL
    Spring -->|HTTPS generateContent| Gemini
```

## Backend components

```mermaid
flowchart TB
    Controllers[REST controllers]
    Security[JWT filter + Spring Security]
    Services[Domain services]
    AI[GeminiApiClient]
    Repositories[Spring Data JPA repositories]
    WS[MatchWebSocketHandler]
    DB[(MySQL)]

    Controllers --> Security
    Controllers --> Services
    Services --> Repositories
    Services --> AI
    Services --> WS
    Repositories --> DB
```

The controller layer exposes:

- `AuthController`
- `HealthController`
- `MatchController`
- `PredictionController`
- `ChatController`
- `AskMatchController`
- `MatchSimulationController`
- `AdminMatchController`

The service layer owns match state, prediction scoring, chat moderation/rate
limiting, Ask Match classification, simulator behavior, and commentary
generation. Controllers remain thin and constructor-inject their services.

## Live update flow

```mermaid
sequenceDiagram
    participant Admin as Admin client
    participant API as REST controller
    participant Match as MatchService
    participant DB as MySQL
    participant WS as MatchWebSocketHandler
    participant AI as BallCommentaryService

    Admin->>API: POST /api/admin/matches/{matchId}/balls
    API->>Match: ingestBall(...)
    Match->>DB: Commit ball and score transaction
    Match->>WS: Publish match ball event
    Match-->>AI: Queue commentary generation
    AI->>AI: Gemini or factual fallback
    AI->>DB: Persist commentary
    AI->>WS: Publish commentary event
```

Sequence numbers are scoped per match. A client starts at `since=0`, receives
an initial REST snapshot, and reconnects with the last contiguous sequence:

```text
ws://localhost:8080/ws?matchId={matchId}&since={lastSequence}
```

The server replays persisted events newer than `since`, then sends live ball
and commentary events. The WebSocket transport is read-only; score writes use
authenticated HTTP endpoints.

## Data model

```mermaid
erDiagram
    APP_USER ||--o{ PREDICTION : submits
    APP_USER ||--o{ CHAT_MESSAGE : posts
    MATCH ||--o{ MATCH_INNING : contains
    MATCH ||--o{ BALL_EVENT : records
    MATCH ||--o{ PREDICTION : receives
    MATCH ||--o{ CHAT_MESSAGE : contains
    MATCH ||--o{ COMMENTARY : has

    APP_USER {
        char36 id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar role
    }
    MATCH {
        char36 id PK
        varchar match_name
        varchar venue
        varchar status
        varchar team1
        varchar team2
        bigint last_sequence_number
    }
    MATCH_INNING {
        char36 id PK
        char36 match_id FK
        int innings_number
        varchar team_code
        int runs
        int wickets
        varchar overs
        int target
    }
    BALL_EVENT {
        char36 id PK
        char36 match_id FK
        bigint sequence_number
        int innings_number
        int runs_scored
        boolean is_wicket
        varchar batter
        varchar bowler
    }
    PREDICTION {
        char36 id PK
        char36 match_id FK
        char36 user_id FK
        int innings_number
        int over_number
        varchar bucket
        int points
    }
    CHAT_MESSAGE {
        char36 id PK
        char36 match_id FK
        char36 user_id FK
        varchar message
        varchar moderation_status
    }
    COMMENTARY {
        char36 id PK
        char36 match_id FK
        bigint ball_sequence
        varchar text
    }
```

Flyway migrations evolve the schema in `src/main/resources/db/migration`.
Hibernate is set to `ddl-auto=validate`; application startup does not create or
modify application tables.

## Authentication and authorization

`POST /api/auth/signup` creates only `FAN` users. Passwords are BCrypt hashed
with strength 12. Login returns a signed JWT. The JWT filter loads the current
database role for each request, so role changes take effect without reissuing a
token.

Optional startup provisioning uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` (and
optional `ADMIN_NAME`). It creates an admin if the email is unused, promotes a
matching existing account, and never overwrites an existing password. Supplying
only one credential is a startup error; leaving both empty disables
provisioning.

Authorization is deny-by-default:

- Public: auth, health, match reads, leaderboard, and WebSocket
- `FAN`: predictions, chat, and Ask Match
- `ADMIN`: match simulation and `/api/admin/**`

## AI boundaries

`GeminiApiClient` calls Gemini `gemini-2.0-flash` over HTTPS. It is optional
and disabled when the key is blank or contains `development-not-configured`.

- `BallCommentaryService` uses structured ball facts and stores a factual
  fallback if generation fails.
- `ChatModerationService` first applies a local abusive-word pattern, then
  asks Gemini for `SAFE` or `BLOCK`. Provider failure is surfaced as HTTP 503.
- `MatchInsightService` asks Gemini to select only `SCORE`, `RUN_RATE`,
  `TOP_SCORER`, `TARGET`, or `UNKNOWN`, then builds answers from persisted data.
  Unsupported questions are declined.

## Trade-offs

| Decision | Benefit | Cost / limitation |
|---|---|---|
| Native WebSocket | Small protocol and replayable sequence feed | No reconnect library or managed fan-out |
| Match-scoped sequence numbers | Simple gap detection and ordered replay | State is JVM/MySQL-specific rather than shared |
| REST + WebSocket read/write split | Clear HTTP authorization and transport | Clients must coordinate REST snapshots and socket replay |
| Synchronous score transaction | Persisted score is committed before broadcast | I/O can block ingestion briefly |
| Queued commentary | Ball feed is not blocked by AI latency | `Commentary` may arrive after a later ball event |
| Gemini optional fallback | Core flows continue without an API key | Local classifier coverage is intentionally narrow |
| Flyway migrations | Repeatable schema evolution | Database must be upgraded through migrations |
| Stateless JWT | Horizontal HTTP scaling | Token must be rotated for immediate logout |
| In-memory chat limiter | Simple per-process protection | Limits reset or diverge across multiple backend instances |
| Redis configuration placeholder | Prepared for future integration | Redis is not used by runtime data flows today |

## Deployment considerations

The repository includes Dockerfiles for a non-root Java backend container and
a static Nginx frontend container. The backend binds to Railway's injected
`PORT`, uses `/actuator/health` for health checks, and runs Maven verification
as part of the image build. The frontend runs lint/build during its image
build, serves SPA routes through Nginx, and exposes `/healthz`.

The production profile requires:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRATION`

Gemini credentials are optional; without a key the app uses its local
commentary/question behavior. Redis settings default to local placeholders
because no runtime code currently connects to Redis. The production demo
simulator defaults to disabled.

Before deployment, replace all development secrets, configure
`CORS_ALLOWED_ORIGIN`, and keep the backend to one replica while chat limiting
is process-local. See [DEPLOYMENT.md](./DEPLOYMENT.md) for Railway setup.
