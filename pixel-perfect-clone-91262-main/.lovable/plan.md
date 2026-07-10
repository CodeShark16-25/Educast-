
# EduCast AI Frontend — Full Build Plan

Production frontend for the existing EduCast AI backend, using the uploaded OpenAPI as the single source of truth. Built on the project's existing TanStack Start scaffold (TanStack Router + TanStack Query + Tailwind + shadcn/ui). Backend base URL is `VITE_API_BASE_URL`, defaulting to `http://localhost:5000`.

No mock APIs. No fake data outside of skeleton/empty states. Backend auth via JWT stored in `localStorage` and attached by an Axios interceptor.

## Design system

- Modern SaaS dashboard aesthetic (Linear/Vercel/Clerk-inspired). No gradient soup.
- Light: near-white bg, white cards, deep-blue primary, subtle borders, soft shadows. Dark mode via `.dark` class toggle.
- Semantic tokens updated in `src/styles.css`: `--primary` shifted to a professional blue (oklch ~0.55 0.18 255), plus `--success`, `--warning`, `--info` added.
- Typography: Inter via `@fontsource/inter`. Rounded-lg, generous spacing, subtle Framer Motion (fade/slide, ≤200ms).

## Architecture

```
src/
  routes/                    TanStack file routes (see below)
  components/
    ui/                      shadcn primitives (button, card, input, table, dialog, toast, ...)
    layout/                  AppShell, Sidebar, Topbar, Breadcrumbs, UserMenu
    seminar/                 YouTubePlayer, TopicList, DoubtPanel, RaiseDoubtForm, DoubtCard
    dashboard/               StatCard, SessionRow, QuickActions
    common/                  Skeletons, EmptyState, ErrorState, RoleBadge, StatusBadge
  services/
    api.ts                   Axios instance + interceptors (auth, 401 handling)
    auth.service.ts          login, logout, me
    seminars.service.ts      list/create/update/status/live/history/student
    topics.service.ts        CRUD + reorder
    doubts.service.ts        list/create/mark-answered
    upvote.service.ts        toggle, count, status
    attendance.service.ts    mark, list, student history
  hooks/                     useAuth, useCurrentUser, useSeminars, useSeminar,
                             useTopics, useDoubts, useUpvote, useAttendance,
                             useMarkAttendance, useCreateSeminar, ...
  context/                   AuthProvider (JWT + user), ThemeProvider (light/dark)
  types/                     Generated-style TS types mirroring OpenAPI schemas
                             (User, Seminar, Topic, Doubt, Attendance, enums)
  lib/                       cn, formatters (date, time, duration), youtube (parseId,
                             buildEmbedUrl with modestbranding & no controls leak)
```

TanStack Query for all reads/mutations. Loaders prime the cache via
`context.queryClient.ensureQueryData(...)`, components read with
`useSuspenseQuery`. Mutations invalidate related keys in `onSuccess`.

## Routing

Public:
- `/` Landing (hero, features, About, CTA → Login)
- `/login` Login page

Root layout injects `AuthProvider` + `ThemeProvider` and `Toaster`.

Protected under `_authenticated/` layout (route guard via `beforeLoad` reads auth context; unauthenticated → `/login?redirect=…`). Layout renders `AppShell` (Topbar + Sidebar + Breadcrumbs + `<Outlet />`), sidebar items filtered by role.

- `_authenticated/dashboard.tsx` — role-switching dashboard (Student / Instructor / Admin views)
- `_authenticated/seminars.index.tsx` — list (role-aware: student sees their assigned, instructor sees theirs, admin sees all)
- `_authenticated/seminars.new.tsx` — Create Session (Instructor/Admin), with dynamic Topic Builder (add/edit/delete/reorder via drag handle → `/topics/{seminarId}/reorder`)
- `_authenticated/seminars.$id.tsx` — Seminar page (3-column: player | topics | doubts). Marks attendance on mount.
- `_authenticated/seminars.$id.edit.tsx` — edit + topic CRUD
- `_authenticated/history.tsx` — Session History table (search, pagination, columns per spec)
- `_authenticated/admin.students.tsx`, `_authenticated/admin.courses.tsx`, `_authenticated/admin.sessions.tsx` — Admin views (guarded by `hasRole('ADMIN')`)
- `_authenticated/profile.tsx` — current user info + logout

Every route defines `head()` (title/description/og), `errorComponent`, and `notFoundComponent`. Root already has 404/error.

## API layer

- `src/services/api.ts`: Axios instance, `baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000'`, request interceptor injects `Authorization: Bearer <token>` from `localStorage`, response interceptor: on 401 → clear token + redirect to `/login`; on 403/404/500 → surface toast + rethrow for React Query error boundaries.
- One service module per OpenAPI tag. Each function is a thin typed wrapper over an endpoint; types imported from `src/types/api.ts`.
- React Query hooks in `src/hooks/` compose services with `queryOptions`, keys like `['seminars', 'live']`, `['seminar', id]`, `['topics', seminarId]`, `['doubts', seminarId, sort]`, `['upvote', doubtId]`, `['attendance', seminarId]`.

## Feature specifics

- **Auth**: `AuthProvider` bootstraps by calling `/api/auth/me` if a token exists; exposes `user`, `isAuthenticated`, `hasRole`, `login`, `logout`. Login form: React Hook Form + Zod, inline errors, loading button, remember-me (keeps token in `localStorage` vs `sessionStorage`).
- **Seminar page**:
  - Left: `YouTubePlayer` — parses YouTube URL server-side of the DOM (we call `buildEmbedUrl` but never render the raw URL in text; controls exposed are those the YouTube IFrame API natively surfaces: play/pause/fullscreen/speed/quality).
  - Center: ordered topic list with numbered progress styling.
  - Right: Raise Doubt form (topic dropdown from `/api/topics/{seminarId}`, textarea with char counter, submit → toast) + doubts list (sort: Most Upvoted / Pending first, upvote toggle via `/api/upvote`, instructor sees "Mark answered").
  - On mount, `useMarkAttendance` fires POST `/api/attendance` once per session id (dedup via query cache flag).
- **Instructor dashboard**: stat cards (Total Sessions, Total Students, Today's Session, live/upcoming count), Quick Actions (Create/Start), Recent Sessions table with status controls (`PATCH /api/seminars/{id}/status`).
- **Student dashboard**: Today's session card (deep-link to seminar), Upcoming list, Attendance summary from `/api/attendance/student`.
- **Admin dashboard**: aggregate counts from `/api/seminars` + `/api/attendance` + user endpoints available in the spec.
- **History table**: shadcn Table + client search + pagination; columns Date / Title / Participants (`_count.attendance`) / Topics count / Doubts (`_count.doubts`) / Status.

## UX polish

- Skeletons per page (list, table, dashboard).
- Buttons show spinner during pending mutations.
- Toasts (sonner) for success/error/info/warning.
- Framer Motion: page-level fade+slide, hover scale on cards, list item enter animations.
- Fully responsive: sidebar collapses to a Sheet on mobile; seminar page stacks player → topics → doubts.
- Dark mode toggle in Topbar, persisted (read in `useEffect` to avoid hydration mismatch).

## Env & secrets

- Add `VITE_API_BASE_URL` (default `http://localhost:5000`) via project env.
- No Lovable Cloud / Supabase. No `LOVABLE_API_KEY` usage.

## Head metadata

Replace `__root.tsx` defaults ("Lovable App" / "Lovable Generated Project") with app-specific title "EduCast AI — Live Seminar Platform" and matching description, og:title, og:description, og:type, twitter:card. Each leaf route gets its own head().

## Out of scope (call out, not built)

- Payments/checkout (not in OpenAPI).
- Push notifications (placeholder icon only in Topbar as spec asked).
- Real-time doubts (backend has no WS in the spec; we poll via Query `refetchInterval` on the seminar page).

## Deliverables

All routes above scaffolded and wired to real endpoints, typed against OpenAPI schemas, with error/loading/empty states, role-aware navigation, and the SaaS visual style described. `TODO:` comments only where the OpenAPI leaves a gap (e.g. no admin "list students" endpoint — the Admin students page reads from what the spec exposes and marks anything else as TODO).
