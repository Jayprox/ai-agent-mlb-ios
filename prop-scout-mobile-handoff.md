# Prop Scout — React Native Mobile Handoff

> **Canonical source:** this Markdown file (`prop-scout-mobile-handoff.md`).  
> `prop-scout-mobile-handoff.docx` is generated from it for sharing (Word).  
> **Last updated:** May 2026  
> **Status:** MVP implemented in `mobile/` (Expo SDK 54). Web scoring shared via Metro `watchFolders` → `../src`.

Upload this file with `prop-scout-v7.jsx` and `PROP_SCOUT_API.md` when onboarding a new engineer.

---

## 1. Project overview

Prop Scout compresses pre-game MLB prop research into minutes. The web app (`prop-scout-v7.jsx`) is production-stable. The **`mobile/`** app is a native-feeling Expo port of the core experience.

### 1.1 What the app does

| Area | Description |
|------|-------------|
| **Slate** | Today’s schedule — game cards, odds, NRFI lean, LIVE scores, injuries |
| **Game** | Deep dive: Overview, Lineup, Arsenal, Intel, Props |
| **Board** | Algorithmic picks (HR, Hits, K, Outs, Games) with AI summaries |
| **Model** | Daily Card (`GET /api/daily-card`) + algorithmic K model picks |
| **Predict** | Edge plays (model vs book implied, ≥8pt edge) via AI board scoring |
| **Chat** | AI research assistant (`POST /api/chat`, allowlist + 30 msgs/day) |

### 1.2 Repository layout

```
ai-agent-mlb-ios/
├── prop-scout-v7.jsx          # Web app (reference)
├── src/                       # Shared scoring + board (imported by mobile Metro)
├── backend/                   # Node/Express API (:3001)
├── mobile/                    # Expo React Native app ← this handoff
├── prop-scout-mobile-handoff.md
├── prop-scout-mobile-handoff.docx
├── prop-scout-savant-fix-handoff.md   # Savant CSV fix (arsenal + splits routes)
├── prop-scout-handoff.md              # Web app session log
└── PROP_SCOUT_API.md
```

---

## 2. Mobile stack (implemented)

| Concern | Choice | Notes |
|---------|--------|-------|
| Framework | **Expo SDK 54** | `mobile/` |
| Navigation | **React Navigation v7** | Bottom tabs + Slate stack + auth stack |
| State | **Zustand** | `stores/authStore.ts` |
| Data | **TanStack Query v5** | Hooks per screen |
| Auth storage | **expo-secure-store** | JWT persistence |
| Styling | **StyleSheet** + `theme/tokens.ts` | Dark Discord-style UI |
| Shared scoring | **Metro `watchFolders`** | `@repo/board`, `@repo/constants`, `@repo/utils` |

**Deferred (not in MVP):** push notifications, `@gorhom/bottom-sheet` (Why modal uses RN `Modal`), Tamagui, Victory charts.

---

## 3. Backend connectivity

```bash
# mobile/.env (copy from .env.example — never commit)

# Production (device testing without local backend):
EXPO_PUBLIC_API_BASE=https://ai-agent-mlb-production.up.railway.app

# Local dev (physical device — use your machine's LAN IP, not localhost):
EXPO_PUBLIC_API_BASE=http://192.168.x.x:3001
```

CORS is open on the backend (intentional). The web handoff and Postgres cron layer are documented in `prop-scout-handoff.md` and `handoff-postgres-data-layer.md`.

### Auth flow (implemented)

1. Launch → read token from secure store → `GET /api/auth/me`
2. Login → `POST /api/auth/login` → store `{ token, userId, username }`
3. `401` on any request → auto-logout via `setUnauthorizedHandler` in `api/client.ts`

**Gating notes:**

- **Chat:** backend allowlist (`AI_PICKS_ALLOWLIST`); returns `403` if not listed
- **Predict / AI board:** web gates “scout” client-side; backend `/api/ai-board/score` is not scout-gated
- **Daily Card:** `GET /api/daily-card` is public (45-min cache, 10 gen/day cap)

---

## 4. Navigation (implemented)

| Tab | Screen(s) | Auth |
|-----|-----------|------|
| Slate | `SlateListScreen` → `GameScreen` (stack) | No |
| Board | `BoardScreen` | No |
| Model | `ModelScreen` | No (Daily Card); picks use board data |
| Predict | `PredictScreen` | Sign-in UI (scout messaging) |
| Chat | `ChatScreen` | Sign-in + allowlist |

Login: `LoginScreen` on root stack.

### 3.1 Baseball Savant (Arsenal + splits)

Mobile Arsenal and batter matchup chips depend on backend routes fixed in **`prop-scout-savant-fix-handoff.md`**:

- CSV-only (no broken JSON `arsenal-scores` endpoint)
- `player_id` query param on Statcast CSV export
- UTF-8 BOM stripped from CSV headers
- **Prior-season fallback** when current season has no rows (early season)

`usePitcherArsenal` uses `retry: 0` — the backend already tries current year then previous year; a second TanStack retry rarely helps. The Arsenal tab exposes a **Try again** button on failure instead.

---

## 5. Screen implementation status

### Phase 1 — Foundation ✅

- Expo + TypeScript, tabs + stack, Zustand, TanStack Query, secure token
- Theme tokens, shared primitives: `Card`, `LeanBadge`, `TierBadge`, `GameStatusBadge`, `RankScoreColumn`, `Divider`, `StatMini`
- `mobile/.env.example`, scripts: `start`, `start:tunnel`, `start:lan`, `start:clear`

### Phase 2 — Board ✅

- `useBoardData`, `useCardSummaries`, `BoardScreen`, board card components, `WhyModal`, pull-to-refresh
- Metro imports: `computePitcherBoard`, `computeBatterBoard`, `computeGameBoard` from `@repo/board/index.js`

### Phase 3 — Slate + Game ✅

- `useSlateCore`, `SlateCard`, `SlateStack`, `GameScreen` header
- **Overview:** SP toggle, ERA/WHIP/K9, recent starts
- **Intel:** weather (defaults until batch), park factors, umpire, NRFI, multi-book odds
- **Lineup:** away/home toggle, batter rows, confirmed/roster badges
- **Props:** DK-focused prop lines (pitcher + batter groups)
- **Arsenal:** Savant pitch mix + batter splits matchup (`/api/arsenal`, `/api/splits`); empty state when SP TBD; Savant error + manual retry (see §3.1)

### Phase 4 — Model, Predict, Chat ✅

- **Model:** Daily Card sections parser + K **Model Picks** from `computePitcherBoard('k')`
- **Predict:** `buildAiBoardPayload` → `POST /api/ai-board/score` → `EdgeCard` list (≥8% edge)
- **Chat:** quick chips, history, confidence/signals, daily message counter

### Not started

- Push notifications (`expo-notifications`)
- Live weather batch on slate (Intel uses per-game defaults)
- Full web parity: parlay builder on Props, bullpen/boxscore tabs, prediction markets UI on Predict tab

---

## 6. Key files (`mobile/src/`)

| Path | Purpose |
|------|---------|
| `api/client.ts` | `apiRequest`, 401 handler |
| `hooks/useBoardData.ts` | Schedule + enrichment for board |
| `hooks/useSlateCore.ts` | Slate list data |
| `hooks/useGameDetail.ts` | Per-game lineups, props, pitchers |
| `hooks/usePitcherArsenal.ts` | `GET /api/arsenal/:id` |
| `hooks/useBatterSplits.ts` | `GET /api/splits/:id` |
| `hooks/useDailyCard.ts` | `GET /api/daily-card` |
| `hooks/usePredictPlays.ts` | AI board edge plays |
| `lib/boardHelpers.ts` | Game phase, hit grading helpers |
| `lib/dailyCardParser.ts` | Daily Card section parsing |
| `lib/arsenalMatchup.ts` | HANDLES / WEAK SPOT logic |
| `metro.config.js` | `watchFolders: [repoRoot/src]` |

---

## 7. Run locally

```bash
# Terminal 1 — API
cd backend && npm install && npm start

# Terminal 2 — Mobile
cd mobile && npm install
cp .env.example .env
# Edit EXPO_PUBLIC_API_BASE to your machine LAN IP for physical device
npm start
# Device on different network: npm run start:tunnel
```

**Expo Go:** SDK 54. Same Wi‑Fi as dev machine for LAN mode.

---

## 8. Design system

See original handoff §7. Implemented in `mobile/src/theme/tokens.ts`:

- Background `#0d0f1a`, surface `#161827`, accent green/amber/purple as on web
- Monospace for scores/stats (`Courier New` / `monospace`)

---

## 9. Porting notes (web → RN)

- `motion.div` → `Modal` for Why sheet (bottom sheet library optional later)
- `FlatList` recommended for long board lists (current: `ScrollView` + map — acceptable for ≤20 cards/market)
- Opacity: prefer `rgba()` on colors, not `opacity` on parent `View` wrapping `Text`

---

## 10. Known gotchas

| Issue | Mitigation |
|-------|------------|
| Device can’t reach `localhost:3001` | Use LAN IP or `npm run start:tunnel` |
| Savant 502 on arsenal/splits | Ensure deployed backend includes savant fix (`prop-scout-savant-fix-handoff.md`); tap **Try again** on Arsenal tab; early-season SPs may use prior-year data |
| No probable pitcher on Arsenal | Empty state shown until MLB posts SP — not a Savant error |
| Chat 403 | User must be on `AI_PICKS_ALLOWLIST` |
| Heavy first Board load | Many parallel `/api/*` calls; expected |
| `sim.js` flaky tests | Web CI only; not run in mobile |

---

## 11. Contacts & resources

| Resource | Location |
|----------|----------|
| API reference | `PROP_SCOUT_API.md` |
| Web app + session log | `prop-scout-v7.jsx`, `prop-scout-handoff.md` |
| Savant fix (arsenal/splits) | `prop-scout-savant-fix-handoff.md` |
| Production API | `https://ai-agent-mlb-production.up.railway.app` |
| Backend | `backend/server.js`, `backend/routes/` |
| Scoring | `src/scoring/`, `src/board/index.js` |
| Park factors | `src/constants.js` |

---

## 12. Changelog (mobile port)

| Date | Change |
|------|--------|
| May 2026 | Initial Expo scaffold, auth, tabs, theme |
| May 2026 | Board screen + shared Metro scoring |
| May 2026 | Slate, Game (Overview, Intel, Lineup, Props) |
| May 2026 | Model (Daily Card + K picks), Predict (edge plays), Chat |
| May 2026 | Game Arsenal tab (Savant + batter splits) |
| May 2026 | Arsenal UX: no-SP empty state, Savant error copy + Try again; `usePitcherArsenal` retry disabled |
| May 2026 | Handoff sync: production Railway URL, Savant fix cross-ref, related doc index |
