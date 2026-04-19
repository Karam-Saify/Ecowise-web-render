# Ecowise Web

React + TypeScript frontend for the Ecowise platform. Serves all three user role journeys — government, organization, and individual — plus the intelligence and project workspace pages.

---

## What This Service Does

The frontend is a single-page application that communicates exclusively with the Go API (`VITE_API_URL`). It never calls the Python intelligence service directly.

| Responsibility | Detail |
|---|---|
| **Authentication** | Login, three-path signup (individual / organization / government), JWT session in `sessionStorage` |
| **Role routing** | `ProtectedRoute` redirects unauthenticated users; pages and actions are gated by role |
| **Issue marketplace** | Browse, filter, and search government issues; view proposal lists |
| **Proposal management** | Organizations create/edit/delete proposals; individuals upvote and register interest |
| **Acceptance flow** | Government reviews, compares, and accepts proposals |
| **Project workspace** | View live project records created from accepted proposals |
| **Intelligence pages** | Readiness scoring, investor/grant/contributor matching (data via Go proxy to Python) |
| **Preview mode** | Demo walkthrough without a live backend; uses a fake session with all roles |

---

## Directory Structure

```
Ecowise-web/
├── render.yaml              Render static site deployment config
├── build.sh                 CI build script
│
└── frontend/
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── index.html
    │
    └── src/
        ├── main.tsx         React entry point
        ├── App.tsx          Root component + React Router route definitions
        ├── styles.css       Global design system CSS
        │
        ├── api/             Typed fetch wrappers — one file per domain
        │   ├── auth.ts          login + register (3 roles)
        │   ├── client.ts        apiFetch: merges auth headers, handles 401
        │   ├── issues.ts        issue + proposal CRUD, upvote, interest, acceptance
        │   ├── project.ts       project list + detail
        │   └── intelligence.ts  readiness, matching, catalog
        │
        ├── auth/
        │   ├── AuthContext.tsx    session state; listens for ecowise:auth-unauthorized
        │   └── ProtectedRoute.tsx redirect wrapper
        │
        ├── lib/
        │   ├── session.ts         sessionStorage read/write; preview mode
        │   ├── roles.ts           role constants and helpers
        │   ├── countryOptions.ts  country select data
        │   └── utils.ts           general helpers
        │
        ├── components/
        │   ├── ProtectedAppShell.tsx  authenticated layout: nav + sidebar + content
        │   ├── PublicAuthShell.tsx    unauthenticated layout: centered card
        │   ├── Navbar.tsx
        │   ├── Footer.tsx
        │   └── ui/                   reusable primitives
        │       ├── Avatar.tsx
        │       ├── Badge.tsx
        │       ├── Button.tsx
        │       ├── Card.tsx
        │       ├── Input.tsx
        │       ├── Progress.tsx
        │       ├── Table.tsx
        │       └── index.ts
        │
        ├── pages/                 One component per route
        │   │
        │   ├── Public
        │   │   ├── LandingPage.tsx
        │   │   ├── HowItWorksPage.tsx
        │   │   ├── RoleOverviewPage.tsx
        │   │   ├── AboutTrustPage.tsx
        │   │   └── ContactDemoPage.tsx
        │   │
        │   ├── Auth
        │   │   ├── LoginPage.tsx
        │   │   ├── SignupHubPage.tsx
        │   │   ├── IndividualSignupPage.tsx
        │   │   ├── OrganizationSignupPage.tsx
        │   │   ├── GovernmentSignupPage.tsx
        │   │   └── FirstTimeSetupPage.tsx
        │   │
        │   ├── Shared (all authenticated roles)
        │   │   ├── DashboardPage.tsx
        │   │   ├── IssuesPage.tsx                  issue marketplace
        │   │   ├── IssueDetailPage.tsx              proposals + upvotes
        │   │   ├── NotificationsPage.tsx
        │   │   ├── GlobalSearchPage.tsx
        │   │   ├── ProfileSettingsPage.tsx
        │   │   └── ActivityFeedPage.tsx
        │   │
        │   ├── Government
        │   │   ├── GovernmentIssueComposerPage.tsx  create/edit issues
        │   │   ├── GovernmentProposalDetailPage.tsx
        │   │   ├── GovernmentProposalComparePage.tsx
        │   │   ├── GovernmentProjectsPage.tsx       live project list
        │   │   └── ImpactReportingPage.tsx
        │   │
        │   ├── Organization
        │   │   ├── ProposalBuilderPage.tsx          create/edit proposals
        │   │   ├── OrganizationProposalsPage.tsx
        │   │   ├── OrgWinsPage.tsx                  accepted proposals
        │   │   ├── OrganizationProfilePage.tsx
        │   │   └── OrganizationDiscoveryPage.tsx
        │   │
        │   ├── Individual
        │   │   ├── IndividualUpvotesPage.tsx
        │   │   ├── IndividualContributingPage.tsx
        │   │   ├── IndividualProfilePage.tsx
        │   │   └── IndividualDiscoveryPage.tsx
        │   │
        │   ├── Projects
        │   │   ├── ProjectDetailPage.tsx            live project detail (fetches from Go API)
        │   │   └── ProjectMilestonesPage.tsx
        │   │
        │   └── Intelligence
        │       ├── ProjectReadinessPage.tsx         readiness score via Go proxy
        │       └── MatchingOverviewPage.tsx         investor/grant/contributor matches
        │
        ├── store/
        │   └── index.ts     Zustand global state
        │
        └── content/
            └── platformBlueprint.ts  static content for blueprint pages
```

---

## Local Setup

```bash
cd Ecowise-web/frontend

# Install dependencies
npm install

# Configure environment
cp .env.render.example .env
# Set VITE_API_URL=http://localhost:8080

# Start dev server
npm run dev
# → http://localhost:5173
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080` | Go API server base URL |

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npx tsc --noEmit` | TypeScript type check (no output files) |

---

## Session and Auth Model

Sessions are stored in **`sessionStorage`** (not `localStorage`). This means:
- Sessions survive page refresh within the same browser tab.
- Sessions are cleared when the tab is closed. Users must log in again in a new tab.
- This is intentional to reduce the risk of stale tokens persisting on shared devices.

On any 401 response from the API, `apiFetch` dispatches a custom `ecowise:auth-unauthorized` event. `AuthContext` listens for this and redirects the user to `/login?session=expired`.

### Preview mode

`/preview` enables a demo session without connecting to the backend:
- Fake user ID (`9001`) with all three roles assigned.
- Expiry set to year 2099 so the session never expires.
- Actual API calls from preview will return 401 — preview pages must use static/mock data.

---

## Role-Based Routing

Pages check the user's roles (from the JWT, stored in session) via `useAuth()`:

```tsx
const { user } = useAuth();
const isGovernment = user.roles.includes("GOVERNMENT");
```

`ProtectedRoute` in `App.tsx` blocks unauthenticated access to any route under `/dashboard`, `/issues`, `/projects`, `/intelligence`, `/government`, `/organization`, and `/individual`.

---

## Page Design System

Global styles are in `src/styles.css`. The design system covers:
- CSS custom properties for colour, spacing, and typography
- Utility classes: `.btn`, `.ui-badge`, `.ui-progress`, `.settings-panel`, `.dashboard__workflow-grid`
- Layout components: `ProtectedAppShell`, `PublicAuthShell`
- UI primitives: `Badge`, `Card`, `Input`, `Progress`, `Table`, `Avatar`

Full design system documentation: [`docs/design-system/`](../docs/design-system/)
