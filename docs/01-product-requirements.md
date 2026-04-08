# NBA Construct Space — Product Requirements

## 1. What to build
Build a user-scoped Construct Space named NBA Construct Space that opens from the Construct sidebar and defaults to a live games dashboard. The space provides real-time NBA coverage using public APIs for scores, schedules, standings, box scores, play-by-play, team profiles, and player profiles. It also includes a built-in NBA agent that can answer factual questions, compare players and teams, explain live game flow from play-by-play, generate short game recaps, and navigate the user to relevant pages inside the space. The MVP includes homepage widgets for a score ticker and upcoming games, plus user favorites for teams and players so the dashboard, widgets, and agent responses can prioritize personalized content.

## 2. Tech stack
Use the fixed Construct Space stack:
- Vue 3 with `<script setup lang="ts">`
- TypeScript throughout
- Vite IIFE bundle generated via Construct space tooling
- `@construct-space/sdk` for host integration and agent/tool wiring
- `@construct-space/ui` for UI primitives
- Tailwind CSS with Construct theme variables
- Native Fetch API for external NBA data requests
- Vue Router for page-level navigation inside the space
- Pinia for app state and cache coordination
- localStorage for user-scoped persistence of favorites and lightweight UI preferences
- No backend service in MVP

Rendering and data approach:
- Poll live game endpoints every 15 seconds when at least one live game is visible on screen
- Poll today schedule endpoint every 60 seconds on the home dashboard
- Cache non-live resources for 10 minutes in memory: standings, team profiles, player profiles
- Cache completed game box scores and play-by-play for 5 minutes in memory
- Persist favorites immediately to localStorage under a single key: `nba-space:user-preferences:v1`
- Normalize all API responses into internal TypeScript models before use in UI or agent tools
- Use an adapter layer so upstream provider changes are isolated to provider-specific files

Provider strategy:
- Primary provider abstraction supports `balldontlie`-style endpoints first for development simplicity
- Add a second provider adapter boundary for future `nba.com/stats` support without changing page components
- All UI and agent tools consume only normalized models from the adapter layer

## 3. System boundaries and invariants
### Boundaries
- Construct host boundary: navigation, sidebar entry, widgets, agent registration, and theme integration via SDK
- External data boundary: public NBA APIs accessed client-side through provider adapters
- Local user storage boundary: favorites and UI preferences in localStorage only
- Internal app boundary: pages, widgets, stores, composables, and agent tools consume normalized data only

### Invariants
- The space is user-scoped and must not depend on project context
- The sidebar entry must always open to the live games dashboard
- Page components must never depend directly on raw provider response shapes
- Favorites must survive reloads and be applied consistently across dashboard, widgets, and agent responses
- If live polling fails, the space must degrade gracefully with the last successful data and visible stale-state messaging
- Agent answers must be tool-grounded for live scores, standings, schedules, and player/team stats; no fabricated live facts

### Risks and mitigations
- Public API instability: isolate with provider adapters and response mappers
- Rate limiting: centralize polling and dedupe requests by cache key
- Partial game data: show "Data temporarily unavailable" state per panel instead of failing entire page
- Play-by-play inconsistency: derive momentum summaries from normalized events with null-safe fallbacks
- Navigation from agent: restrict tool-driven navigation to known internal routes and validated IDs

## 4. File layout
Exact MVP file tree:

```text
nba-construct-space/
├── package.json
├── bun.lockb
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── space.manifest.json
├── src/
│   ├── entry.ts
│   ├── App.vue
│   ├── styles.css
│   ├── router/
│   │   └── index.ts
│   ├── pages/
│   │   ├── HomePage.vue
│   │   ├── GamePage.vue
│   │   ├── TeamPage.vue
│   │   ├── PlayerPage.vue
│   │   ├── StandingsPage.vue
│   │   └── NotFoundPage.vue
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.vue
│   │   │   ├── TopBar.vue
│   │   │   └── PageSection.vue
│   │   ├── dashboard/
│   │   │   ├── LiveGamesGrid.vue
│   │   │   ├── GameCard.vue
│   │   │   ├── ScoreTicker.vue
│   │   │   ├── UpcomingGamesPanel.vue
│   │   │   └── FavoritesStrip.vue
│   │   ├── game/
│   │   │   ├── GameHeader.vue
│   │   │   ├── ScoreSummary.vue
│   │   │   ├── TeamStatTable.vue
│   │   │   ├── PlayerStatTable.vue
│   │   │   ├── PlayByPlayFeed.vue
│   │   │   ├── MomentumSummaryCard.vue
│   │   │   └── GameRecapCard.vue
│   │   ├── team/
│   │   │   ├── TeamHero.vue
│   │   │   ├── TeamRosterTable.vue
│   │   │   ├── TeamSeasonStatsCard.vue
│   │   │   └── TeamScheduleList.vue
│   │   ├── player/
│   │   │   ├── PlayerHero.vue
│   │   │   ├── PlayerSeasonStatsCard.vue
│   │   │   ├── RecentGamesTable.vue
│   │   │   └── ComparisonPicker.vue
│   │   ├── standings/
│   │   │   ├── ConferenceStandingsTable.vue
│   │   │   └── StandingsFilters.vue
│   │   ├── agent/
│   │   │   ├── AgentPanel.vue
│   │   │   ├── AgentSuggestedPrompts.vue
│   │   │   └── AgentToolResultCard.vue
│   │   └── shared/
│   │       ├── LoadingState.vue
│   │       ├── ErrorState.vue
│   │       ├── EmptyState.vue
│   │       ├── LastUpdatedBadge.vue
│   │       ├── FavoriteButton.vue
│   │       └── StatPill.vue
│   ├── widgets/
│   │   ├── ScoreTickerWidget.vue
│   │   └── UpcomingGamesWidget.vue
│   ├── composables/
│   │   ├── useLiveGames.ts
│   │   ├── useGameDetails.ts
│   │   ├── useTeamProfile.ts
│   │   ├── usePlayerProfile.ts
│   │   ├── useStandings.ts
│   │   ├── useUpcomingGames.ts
│   │   ├── useFavorites.ts
│   │   ├── usePolling.ts
│   │   ├── useAgentTools.ts
│   │   └── useNavigation.ts
│   ├── stores/
│   │   ├── favorites.ts
│   │   ├── liveGames.ts
│   │   ├── entities.ts
│   │   └── ui.ts
│   ├── lib/
│   │   ├── constants.ts
│   │   ├── formatters.ts
│   │   ├── time.ts
│   │   ├── cache.ts
│   │   ├── errors.ts
│   │   └── recaps.ts
│   ├── types/
│   │   ├── nba.ts
│   │   ├── api.ts
│   │   ├── favorites.ts
│   │   └── agent.ts
│   ├── services/
│   │   ├── nba/
│   │   │   ├── provider.ts
│   │   │   ├── index.ts
│   │   │   ├── models.ts
│   │   │   ├── mappers.ts
│   │   │   ├── balldontlie.ts
│   │   │   └── nbaStats.ts
│   │   ├── agent/
│   │   │   ├── prompt.ts
│   │   │   ├── tools.ts
│   │   │   └── summaries.ts
│   │   └── storage/
│   │       └── preferences.ts
│   └── tests/
│       ├── unit/
│       │   ├── mappers.test.ts
│       │   ├── recaps.test.ts
│       │   ├── favorites.test.ts
│       │   └── momentum-summary.test.ts
│       └── component/
│           ├── ScoreTicker.test.ts
│           ├── LiveGamesGrid.test.ts
│           └── AgentPanel.test.ts
└── docs/
    └── 01-product-requirements.md
```

## 5. Manifest requirements
`space.manifest.json` must define:
- Space name: `NBA Construct Space`
- Scope: `user`
- Sidebar/app entry enabled so the space appears without project context
- Primary page route: home dashboard
- Widget registrations:
  - `score-ticker`
  - `upcoming-games`
- Agent registration enabled with tool-backed capabilities for NBA queries and navigation

## 6. Data model
Use these normalized TypeScript models.

### Team
```ts
interface Team {
  id: string
  slug: string
  city: string
  name: string
  abbreviation: string
  conference: 'East' | 'West'
  division: string
  wins: number
  losses: number
  winPct: number
  logoUrl?: string
}
```

### Player
```ts
interface Player {
  id: string
  slug: string
  firstName: string
  lastName: string
  fullName: string
  jerseyNumber?: string
  position?: string
  teamId: string
  heightInches?: number
  weightPounds?: number
  headshotUrl?: string
  seasonAverages?: PlayerSeasonAverages
}
```

### PlayerSeasonAverages
```ts
interface PlayerSeasonAverages {
  points: number
  rebounds: number
  assists: number
  steals: number
  blocks: number
  turnovers: number
  fieldGoalPct: number
  threePointPct: number
  freeThrowPct: number
  minutes: number
  gamesPlayed: number
}
```

### Game
```ts
interface Game {
  id: string
  status: 'scheduled' | 'live' | 'halftime' | 'final'
  startTimeIso: string
  clock?: string
  period?: number
  homeTeamId: string
  awayTeamId: string
  homeScore: number
  awayScore: number
  nationalTv?: string
  arena?: string
  season: number
}
```

### GameTeamStats
```ts
interface GameTeamStats {
  teamId: string
  points: number
  fieldGoalsMade: number
  fieldGoalsAttempted: number
  threePointsMade: number
  threePointsAttempted: number
  freeThrowsMade: number
  freeThrowsAttempted: number
  offensiveRebounds: number
  defensiveRebounds: number
  assists: number
  steals: number
  blocks: number
  turnovers: number
  fouls: number
}
```

### GamePlayerStats
```ts
interface GamePlayerStats {
  playerId: string
  teamId: string
  starter: boolean
  minutes: string
  points: number
  rebounds: number
  assists: number
  steals: number
  blocks: number
  turnovers: number
  fieldGoalsMade: number
  fieldGoalsAttempted: number
  threePointsMade: number
  threePointsAttempted: number
  plusMinus?: number
}
```

### PlayEvent
```ts
interface PlayEvent {
  id: string
  gameId: string
  sequence: number
  period: number
  clock: string
  teamId?: string
  playerId?: string
  eventType:
    | 'made_shot'
    | 'missed_shot'
    | 'free_throw'
    | 'rebound'
    | 'assist'
    | 'steal'
    | 'block'
    | 'turnover'
    | 'foul'
    | 'timeout'
    | 'substitution'
    | 'jump_ball'
    | 'end_period'
  description: string
  homeScore?: number
  awayScore?: number
  scoring: boolean
}
```

### StandingsEntry
```ts
interface StandingsEntry {
  teamId: string
  conference: 'East' | 'West'
  rank: number
  wins: number
  losses: number
  winPct: number
  gamesBack: number
  streak: string
  lastTen: string
}
```

### UserPreferences
```ts
interface UserPreferences {
  favoriteTeamIds: string[]
  favoritePlayerIds: string[]
  defaultHomeTab: 'live'
  preferredTimezone: string
  hideCompletedGames: boolean
  updatedAtIso: string
}
```

## 7. Routes and page behavior
### `/` HomePage
Default entry route and sidebar landing page.

Sections in order:
1. Top bar with current date, last-updated timestamp, and manual refresh button
2. Score ticker pinned near top; horizontal auto-scroll only when content exceeds width
3. Favorites strip showing followed teams and players
4. Live games grid
5. Upcoming games panel
6. Agent panel docked in right rail on desktop and below content on narrow widths

Home behavior:
- Fetch today’s games on load
- Split games into live, scheduled later today, completed today
- Show live games first, then upcoming games
- If no live games exist, show empty-state message: `No live NBA games right now`
- If favorites exist, sort favorite-related games to the top within live and upcoming lists
- Auto-refresh live data every 15 seconds while page is visible
- Pause polling when document is hidden and resume on focus
- Manual refresh button must bypass TTL cache for live endpoints

### `/games/:gameId` GamePage
Purpose: detailed live or completed game view.

Sections:
1. Game header with teams, score, status, clock, period, start time, and favorite team actions
2. Score summary with quarter-by-quarter scoring if available
3. Team stat table
4. Player stat tables for both teams
5. Momentum summary card
6. Play-by-play feed
7. Agent prompts specific to the game
8. Short recap card for final games

Game behavior:
- Poll live game details and play-by-play every 15 seconds if status is `live` or `halftime`
- For final games, fetch once then allow manual refresh
- Play-by-play feed defaults to latest 40 events, with `Load 40 more` pagination
- Order play events newest first
- Momentum summary derives from last 12 scoring or turnover-impact events
- Show a run summary such as `Lakers 10-2 run over 2:14` when derivable
- Game recap is 80 to 140 words, generated from normalized stats and key events, no LLM required for MVP

### `/teams/:teamId` TeamPage
Purpose: team profile and season context.

Sections:
1. Team hero with record, conference rank, and follow button
2. Team season stats card with core per-game values
3. Roster table
4. Upcoming schedule list limited to next 5 games
5. Recent results limited to last 5 games if provider supports it; otherwise omit in MVP

Behavior:
- Cache for 10 minutes
- Follow button updates favorites immediately
- Clicking a player goes to PlayerPage

### `/players/:playerId` PlayerPage
Purpose: player profile and season production.

Sections:
1. Player hero with team, position, jersey, and follow button
2. Season stats card
3. Recent games table limited to last 10 games if provider supports it
4. Comparison picker to compare against one other player
5. Agent prompts specific to player analysis

Behavior:
- Comparison picker opens searchable select for one other player
- Comparison summary highlights 5 stat categories max: PTS, REB, AST, STL, BLK or shooting percentages based on availability
- Cache for 10 minutes

### `/standings` StandingsPage
Purpose: league standings overview.

Sections:
1. Filters for conference: All, East, West
2. Conference standings tables
3. Last updated timestamp

Behavior:
- Default filter: All
- Rows show rank, team, record, win%, games back, streak, last 10
- Favorite teams pinned with accent indicator but rank order remains unchanged
- Refresh every 10 minutes or on manual refresh

### Not found route
- Show friendly error with button back to home

## 8. Homepage widgets
### Score Ticker Widget
- Widget ID: `score-ticker`
- Height target: 56px
- Displays up to 12 games at once in horizontal ticker format
- Order: live favorite games, other live games, upcoming favorite games, other upcoming games, recent finals
- Each ticker item includes away abbrev, away score, home abbrev, home score, status text
- Status text format:
  - Live: `Q3 05:21`
  - Halftime: `Halftime`
  - Scheduled: local start time such as `7:30 PM`
  - Final: `Final`
- Auto-refresh every 30 seconds
- Clicking an item navigates to the corresponding game page

### Upcoming Games Widget
- Widget ID: `upcoming-games`
- Height target: 240px
- Displays next 5 scheduled games, favoriting-based sort first then by start time
- Each row includes matchup, start time, and TV network if available
- Clicking a row opens the game page if game ID exists or the team page if only schedule shell exists
- Refresh every 5 minutes

## 9. Favorites workflow
Favorites are user-scoped and stored locally.

Supported actions:
- Follow/unfollow teams from TeamPage, GamePage, dashboard cards, and standings rows
- Follow/unfollow players from PlayerPage and search-driven pickers
- Dashboard sorts favorite-linked games first
- Widgets prioritize favorite-linked items
- Agent uses favorites to bias suggestions and tie-break ambiguous prompts like `How are we doing tonight?`

Rules:
- Max 10 favorite teams
- Max 25 favorite players
- Attempting to exceed limit shows inline message and prevents save
- On first launch with no favorites, show a lightweight prompt on home to pick favorites later; no forced onboarding modal

## 10. Agent design
### Agent UX
The agent appears as a panel on the home dashboard and as contextual prompt cards on game, team, and player pages.

Suggested prompts:
- `What games are live right now?`
- `Compare Jayson Tatum and Jimmy Butler this season`
- `Explain the last 3 minutes of Knicks vs Celtics`
- `Who has the best record in the West?`
- `Recap the Lakers game`
- `Show my favorite teams' upcoming games`

### Agent behavior rules
- Use tool-backed responses for facts whenever a tool exists
- Cite the relevant game, player, team, or standings context in plain language
- If data is stale beyond 2 minutes for live queries, say that data may be delayed
- If a user asks for unsupported opinionated predictions, respond with available evidence and avoid fabricated certainty
- For ambiguous team/player names, ask a disambiguation question in chat
- For `we/us/my team` language, use favorite teams first; if none exist, ask which team the user means

### Agent tools
Implement these MVP tools in `src/services/agent/tools.ts` and expose through `useAgentTools.ts`:
- `get_live_games()` → current live and halftime games
- `get_game_details(gameId)` → game header, score, team stats, top performers
- `get_play_by_play(gameId, limit)` → latest normalized events
- `get_team_profile(teamId)` → team identity, record, rank, core stats, next games
- `get_player_profile(playerId)` → player identity and season averages
- `compare_players(playerAId, playerBId)` → season stat comparison summary
- `compare_teams(teamAId, teamBId)` → standings and season comparison summary
- `get_standings(conference?)` → standings table data
- `get_upcoming_games(filterFavoriteOnly?)` → next scheduled games
- `navigate_to(route, params)` → safe internal route transitions only
- `get_user_favorites()` → favorite teams and players

### Agent prompt contract
System prompt must instruct the agent to:
- Stay within NBA context
- Prefer tool use over unsupported memory for current-season facts
- Explain play-by-play momentum using concrete events and score changes
- Keep recaps to 3 short paragraphs max
- Never claim a game is live/final unless tool data confirms it
- Offer navigation actions when helpful, e.g. `I can open the full game view`

## 11. API adapter behavior
Provider interface in `src/services/nba/provider.ts`:
- `getTodayGames(dateIso: string): Promise<Game[]>`
- `getGameDetails(gameId: string): Promise<{ game: Game; teamStats: GameTeamStats[]; playerStats: GamePlayerStats[] }>`
- `getPlayByPlay(gameId: string, cursor?: string): Promise<{ events: PlayEvent[]; nextCursor?: string }>`
- `getTeam(teamId: string): Promise<Team>`
- `getTeamRoster(teamId: string): Promise<Player[]>`
- `getTeamSchedule(teamId: string): Promise<Game[]>`
- `getPlayer(playerId: string): Promise<Player>`
- `getPlayerRecentGames(playerId: string): Promise<GamePlayerStats[]>`
- `getStandings(): Promise<StandingsEntry[]>`
- `searchTeams(query: string): Promise<Team[]>`
- `searchPlayers(query: string): Promise<Player[]>`

Adapter rules:
- All timestamps normalized to ISO strings
- All IDs converted to string
- Missing stats fields default to `0` for numeric stat tables, not `undefined`
- Missing logos/headshots are optional and must not break layout
- Mapper tests required for all provider shape conversions

## 12. UI and interaction details
### Styling
- Use Construct theme variables:
  - `--app-background`
  - `--app-foreground`
  - `--app-accent`
  - `--app-muted`
  - `--app-border`
- Cards use 12px radius
- Primary spacing scale: 8px increments
- Desktop content max width: 1440px
- Default page padding: 16px on small screens, 24px on large screens

### Layout breakpoints
- Small: `< 768px`
- Medium: `768px - 1199px`
- Large: `>= 1200px`

Layout behavior:
- Home page on large screens: main content 2fr, agent panel 1fr
- On medium screens: agent panel below live games grid
- On small screens: ticker remains horizontal scroll, cards stack single-column
- Tables on small screens become horizontally scrollable, never squashed below readable width

### Search/navigation interaction
- Top bar includes quick search for teams and players
- Search opens results after 200ms debounce
- Limit results to top 5 teams and top 10 players
- Selecting a result navigates immediately to the page

## 13. Derived summaries and algorithms
### Momentum summary
Compute momentum from the latest 12 impact events where impact event is:
- scoring event
- turnover
- steal
- block
- offensive rebound leading to score within next 2 events

Algorithm:
- Assign scoring impact = points scored
- Assign turnover/steal/block = 1.5 momentum points
- Sum by team over rolling last 12 impact events
- If one team leads by at least 5 momentum points, show `Momentum: [Team]`
- Derive run text if one team outscored the other by 6 or more in a continuous segment within the last 8 scoring events

### Game recap generation
Deterministic recap builder in `src/lib/recaps.ts`:
- Sentence 1: final score and winner
- Sentence 2: top performer for winning team
- Sentence 3: top performer for losing team or key team stat edge
- Sentence 4: notable swing such as biggest run or decisive quarter if available
- Total length target: 80 to 140 words

### Comparison summary
For player or team comparisons:
- Highlight max 5 categories
- Prefer categories with the largest relative delta above 8%
- Output plain-language bullets, e.g. `Tatum scores 4.2 more points per game while Butler has the better steal rate`

## 14. Error handling and empty states
Required states per data panel:
- Loading: skeleton rows/cards
- Empty: explicit message for no data available
- Error: retry button and last successful timestamp if available

Specific messages:
- Live games empty: `No live NBA games right now`
- Play-by-play empty: `Play-by-play is not available for this game yet`
- Standings error: `Could not load standings. Try again.`
- Agent tool failure: `I couldn't fetch that NBA data right now.`

Failure behavior:
- One failing widget must not break the page shell
- Agent should surface tool errors as user-friendly messages, not raw exceptions
- Cache last successful standings and dashboard data for the current session to reduce blank screens

## 15. Performance targets
- Initial home route render with cached shell: under 1.5s on desktop
- Visible live data refresh update: under 500ms after response arrival
- Agent tool result render: under 1s for cached entities, under 3s for live fetches
- Home dashboard should not issue more than 6 network requests on initial load excluding search
- Deduplicate simultaneous requests for the same entity and parameters

## 16. Security and compliance constraints
- No secrets embedded in client code unless using a public/demo token acceptable for local development
- Prefer public endpoints that work without private credentials for MVP
- If a provider requires secret keys, design the adapter boundary so those endpoints can be swapped later without UI rewrites
- Sanitize all agent tool outputs before rendering rich text; render as plain text/cards only in MVP
- Restrict navigation tool to internal named routes only

## 17. User stories and acceptance criteria
### Story 1: View live games from the sidebar
As a user, I want the space to open to live NBA coverage so I can immediately see what is happening now.

Acceptance criteria:
- Opening the space from the sidebar loads HomePage at `/`
- HomePage shows live games before upcoming games
- If at least one live game exists, the first visible content card is a live game card
- Live games refresh automatically every 15 seconds while the page is visible

### Story 2: Follow favorite teams and players
As a user, I want to follow teams and players so the space feels personalized.

Acceptance criteria:
- I can favorite or unfavorite a team on TeamPage and GamePage
- I can favorite or unfavorite a player on PlayerPage
- Favorites persist after reload
- Favorite-linked games appear before non-favorite games in dashboard and widgets

### Story 3: Inspect a game in detail
As a user, I want a dedicated game page so I can see score, stats, and play-by-play in one place.

Acceptance criteria:
- Clicking a game card or ticker item opens `/games/:gameId`
- GamePage shows header, score summary, team stats, player stats, and play-by-play feed
- For live games, page data refreshes every 15 seconds
- Play-by-play feed loads at least the latest 40 events in newest-first order

### Story 4: Check standings
As a user, I want to view standings so I can understand team position in the league.

Acceptance criteria:
- `/standings` renders East and West data from normalized standings entries
- Filters allow All, East, and West without page reload
- Each row shows rank, team, record, win%, games back, streak, and last 10

### Story 5: Research a team or player
As a user, I want profile pages so I can inspect roster and season stats.

Acceptance criteria:
- `/teams/:teamId` shows team identity, record, season stats, roster, and upcoming schedule
- `/players/:playerId` shows player identity, season averages, and recent games if available
- Search in the top bar can navigate to both team and player pages

### Story 6: Ask the NBA agent factual questions
As a user, I want a built-in NBA assistant so I can get fast answers without manually browsing every page.

Acceptance criteria:
- Agent can answer live games, standings, team stats, player stats, and schedules using tools
- Agent can compare two players or two teams using normalized comparison output
- Agent can explain recent game flow using play-by-play events
- Agent can navigate to a relevant game, team, player, or standings page when asked

### Story 7: Get a recap of a finished game
As a user, I want a quick recap so I can understand the outcome without reading every event.

Acceptance criteria:
- Final games show a recap card on GamePage
- Recap length is between 80 and 140 words
- Recap mentions winner, final score, and at least one top performer

### Story 8: Use widgets from the home surface
As a user, I want glanceable widgets so I can monitor the NBA without opening the full space every time.

Acceptance criteria:
- Score ticker widget displays mixed live, upcoming, and final games with status text
- Upcoming games widget lists next 5 scheduled games
- Clicking a widget item opens the relevant internal route

## 18. Testing strategy
### Unit tests
- Provider mappers convert raw API payloads into normalized models
- Favorites storage enforces limits and persistence format
- Momentum summary handles sparse and incomplete play-by-play safely
- Recap generator creates deterministic summaries within word-count range

### Component tests
- ScoreTicker renders correct ordering and status labels
- LiveGamesGrid prioritizes favorite-linked live games
- AgentPanel renders tool results and error states correctly

### Manual verification
- Load the space in Construct and confirm sidebar entry appears without project context
- Confirm widgets install and render with mock/live data
- Mark favorites, reload, and verify persistence
- Open a live game and verify polling updates score or clock changes
- Ask the agent to compare two players and verify the answer uses current normalized data

## 19. Commands
Use bun for package management.

Setup and development:
```bash
bun install
construct dev
```

Validation and quality:
```bash
construct check
construct build
```

If using direct space tools:
```bash
space_validate .
space_check .
space_build .
space_install .
space_runner
```

## 20. Implementation notes for the coder
- Start by creating the provider interface and normalized models before building pages
- Build the home dashboard first because it exercises games, favorites, widgets, and agent panel integration
- Keep all provider-specific parsing in `src/services/nba/*.ts`
- Do not couple the agent to raw API responses; all tool output must come from normalized services
- Use deterministic summaries for momentum and recaps in MVP rather than LLM-generated prose
- Keep the architecture minimal: no backend, no auth, no speculative sync service
- If a chosen public API lacks a field, degrade the corresponding UI panel gracefully rather than expanding scope
