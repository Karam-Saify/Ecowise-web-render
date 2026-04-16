# Ecowise Full-Stack Integration Review

Review date: 2026-04-16

## 1. Goal

This document reviews how the current Ecowise repository can move from a partly integrated product into a fully functional website across:

- database and persistence
- Go application backend
- Python matching and analytics layer
- React frontend
- end-to-end testing
- deployment and operations

The review is repo-specific. It is based on the current code layout, API clients, page usage, and local validation commands.

## 2. Executive Summary

Ecowise already has a real product core, but it is not yet one fully connected platform.

The strongest existing path is:

- `Ecowise/` as the main Go application backend
- `Ecowise-web/frontend/` as the main React frontend
- PostgreSQL as the operational system of record

The Python service in `backend/` is better understood today as the intelligence and matching engine, not the main user-facing backend.

The most important conclusion is this:

1. The Go backend should remain the only public application API for the website.
2. The Python backend should become an internal matching and analytics service.
3. The frontend should consume normalized intelligence results from Go, not call the Python service directly.

That architecture gives the cleanest path to a fully functional product because:

- auth, roles, permissions, and workflows stay in one backend
- intelligence can evolve   independently
- the frontend only needs one contract
- production security and observability stay simpler

## 3. Current Repo Reality

### 3.1 Main Product Stack

The repository currently contains three important application surfaces:

- `Ecowise/`
  - Go backend
  - owns JWT auth, role-protected routes, issue and solution workflows, database access, and orchestration scaffolding
- `Ecowise-web/frontend/`
  - React + Vite frontend
  - already points at the Go API shape
- `backend/`
  - FastAPI-style Python backend
  - exposes readiness, matching, analytics, and pipeline endpoints

### 3.2 Evidence Of Current Wiring

The current frontend API client in `Ecowise-web/frontend/src/api/client.ts` defaults to:

```ts
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";
```

That lines up with the Go backend default port in `Ecowise/config/default.go`, which uses port `8080`.

This is strong evidence that the frontend is intended to talk to the Go backend, not directly to the Python service.

### 3.3 What The Go Backend Already Exposes

The Go router in `Ecowise/api/routes/routes.go` already exposes real application endpoints for:

- login
- government signup
- organization signup
- individual signup
- issue listing and filtering
- issue detail
- issue creation, update, delete
- solution creation, update, delete
- solution acceptance and withdrawal
- upvotes
- contributor interest
- role-scoped views for government, organization, and individual users

This is a genuine operational core, not just a scaffold.

### 3.4 What The Python Backend Already Exposes

The Python service in `backend/app/main.py` exposes intelligence-oriented endpoints for:

- project readiness scoring
- project enrichment
- investor matching
- grant retrieval
- volunteer matching
- activity retrieval
- analytics overview
- pipeline and ML worker operations

This is already a meaningful intelligence service, but it is not yet integrated into the core website flow.

## 4. Current Product State By Layer

### 4.1 Database And Persistence

Status: partially strong

What is already good:

- local Postgres setup exists in `Ecowise/docker-compose.yml`
- schema bootstrap exists in `Ecowise/scripts/bootstrap-local-db.ps1`
- the Go app clearly expects Postgres as the operational store
- database query files and schemas exist for major domains such as:
  - users
  - profiles
  - government issues
  - issue solutions
  - projects
  - match results
  - ML inference jobs

What is still missing at product level:

- a confirmed end-to-end transition from accepted solution to active project
- a confirmed persistence flow from project changes to matching inputs and outputs
- a clear shared schema boundary between operational data and intelligence output data

Interpretation:

The data model is richer than the current live website experience. That is good. It means the backend foundations are ahead of some frontend integration work.

### 4.2 Go Application Backend

Status: strongest product layer today

Strengths:

- clear role-aware routing
- JWT middleware and public-path handling
- issue and proposal workflows already modeled
- CORS support already in place
- service and repository structure already exists

What it should own long-term:

- authentication
- authorization
- CRUD workflows
- project lifecycle
- notifications and activity
- auditability
- intelligence result delivery to the frontend

Main gaps:

- no visible integrated contract yet for invoking the Python matching service
- project and intelligence pages do not appear fully backed by live Go endpoints yet
- no single documented route/page matrix connecting frontend screens to backend handlers

### 4.3 Python Matching And Analytics Layer

Status: valuable but still separate from the main product loop

Strengths:

- readiness scoring exists
- retrieval and ranking endpoints exist
- orchestration concepts already exist
- analytics service exists
- local Python compile check passed

Main gaps:

- the service appears to operate as a parallel backend, not yet as an internal worker or service behind Go
- the current React app is not consuming its outputs in the live pages
- there is no visible end-to-end pipeline from accepted project data -> matching job -> stored result -> frontend page

Interpretation:

The Python layer is a strong candidate for Phase 3 intelligence, but it should not become a second public application backend for the web app.

### 4.4 React Frontend

Status: mixed - real operational integration in some areas, static or preview-only in others

Pages with real API usage already visible in the codebase include:

- `LoginPage.tsx`
- `IndividualSignupPage.tsx`
- `OrganizationSignupPage.tsx`
- `GovernmentSignupPage.tsx`
- `IssuesPage.tsx`
- `IssueDetailPage.tsx`
- `GovernmentIssueComposerPage.tsx`
- `ProposalBuilderPage.tsx`
- `OrganizationProposalsPage.tsx`
- `IndividualDiscoveryPage.tsx`
- `OrganizationDiscoveryPage.tsx`
- `GovernmentProposalComparePage.tsx`
- `GovernmentProposalDetailPage.tsx`
- `IndividualUpvotesPage.tsx`
- `IndividualContributingPage.tsx`

Pages that currently look like presentation-first or static intelligence screens include:

- `MatchingOverviewPage.tsx`
- `ProjectReadinessPage.tsx`
- several dashboard, analytics, and project-oriented pages

The frontend also has a preview mode in `src/lib/session.ts` that lets users enter the workspace even if the backend is not connected.

That is useful for demos, but it also creates a real product risk:

- preview mode can hide missing backend integration during development
- pages can feel "done" visually before they are operationally complete

## 5. What Looks Functional Today

Based on the API client usage and router definitions, the most realistic "live foundation" today is:

### 5.1 Authentication And Session Handling

- signup by role
- login
- JWT-based protected routes
- automatic logout on `401`

### 5.2 Issue Marketplace Workflow

- list issues
- filter issues
- view issue detail
- create issue
- update issue
- delete issue
- load government-owned issue views

### 5.3 Proposal And Participation Workflow

- create solution
- update solution
- delete solution
- government accept solution
- government withdraw acceptance
- individual upvote
- individual withdraw upvote
- individual contributor interest
- organization visibility into solution-related contributor data

That means Ecowise already has a meaningful operational workflow foundation.

## 6. What Is Not Yet Fully Functional

### 6.1 Project Layer

The project-related pages exist in the frontend, and project tables exist in the backend data model, but the website does not yet look fully integrated around:

- accepted solution -> project creation
- project detail as the next operational workspace
- milestones and evidence as live, persisted records
- readiness and matching triggered from real project state

### 6.2 Matching Layer

The intelligence UI is not yet connected end to end.

Today:

- Python service has matching endpoints
- matching pages in the frontend are static
- Go backend does not visibly expose a normalized project-intelligence API consumed by the frontend

What is missing:

- shared project identifier strategy between Go and Python
- stored result model for readiness and matches
- orchestration trigger path
- frontend data-fetching integration for readiness and matching pages

### 6.3 Analytics Layer

Analytics exists as an idea and partly as a Python service, but not yet as a mature website feature. The final state should include:

- stored aggregates
- stable API responses
- role-aware visibility rules
- real charts sourced from backend data

## 7. Validation Findings From The Current Repo

### 7.1 Command Results

The following checks were run during this review:

- `npm run build` in `Ecowise-web/frontend`
  - passed
  - warning: a large JS chunk is produced (`742.15 kB`)
- `npx tsc --noEmit` in `Ecowise-web/frontend`
  - failed with real type errors
- `python -m compileall backend/app`
  - passed
- `go build ./...` in `Ecowise/`
  - could not be run in this environment because the Go toolchain was not available

Important interpretation:

The frontend production build passing does not mean the frontend is fully healthy. Vite builds with transpilation, but it does not enforce full TypeScript correctness by default.

### 7.2 Type-Safety Issues That Still Need Attention

The current TypeScript check reports at least these issues:

- `Ecowise-web/frontend/src/lib/session.ts:85`
  - preview-mode session roles are returned as a readonly tuple but the function promises a mutable `string[]`
- `Ecowise-web/frontend/src/pages/GovernmentIssueComposerPage.tsx:97`
  - `updateGovernmentIssue` is called with two arguments even though the API helper accepts a single update body
- `Ecowise-web/frontend/src/pages/NotificationsPage.tsx:91`
  - `cta` is not present on every notification shape but is accessed directly
- `Ecowise-web/frontend/src/pages/PreviewWorkspacePages.tsx:497`
- `Ecowise-web/frontend/src/pages/PreviewWorkspacePages.tsx:507`
- `Ecowise-web/frontend/src/pages/PreviewWorkspacePages.tsx:583`
  - preview page values are not strongly typed as renderable React nodes

These are not architecture blockers by themselves, but they matter because:

- they reduce trust in frontend contracts
- they slow integration work
- they hide bugs inside pages that appear visually complete

### 7.3 Product-Level Risks Visible In Code

#### Risk 1: Two-backend ambiguity

Right now the repo can be misread as having two competing application backends:

- Go for auth and workflow
- Python for intelligence

That ambiguity should be resolved intentionally in docs, architecture, and deployment.

#### Risk 2: Intelligence pages are ahead of intelligence integration

The frontend already has:

- matching overview UI
- readiness UI
- analytics-oriented surfaces

But those pages are not yet backed by the actual intelligence service. This is a classic "UI ahead of system integration" gap.

#### Risk 3: Preview mode can mask missing live behavior

Preview mode is useful for demos, but it can make product maturity harder to judge because:

- protected routes still open
- data can appear available when no backend workflow exists
- page completion can be confused with system completion

#### Risk 4: No visible contract between Go and Python

There is currently no single documented protocol defining:

- when Go triggers Python
- what input data is sent
- what outputs are returned
- where outputs are stored
- how the frontend reads those outputs later

That contract is the single most important missing piece for a mature intelligence layer.

## 8. Recommended Target Architecture

The recommended target architecture is:

```text
Browser
  |
  v
React frontend (Ecowise-web/frontend)
  |
  v
Go API (Ecowise)
  |
  +--> PostgreSQL
  |
  +--> ML job/outbox trigger
          |
          v
    Python matching service (backend)
          |
          v
    PostgreSQL intelligence tables
          |
          v
Go API exposes normalized intelligence endpoints
          |
          v
React renders readiness, matching, and analytics
```

### 8.1 Why This Architecture Is The Best Fit

- the frontend keeps one public backend contract
- auth and permissions stay centralized in Go
- matching logic stays flexible in Python
- intelligence outputs can be cached, audited, and versioned in Postgres
- asynchronous processing becomes easier to reason about

### 8.2 What Go Should Own

- public API surface
- role and permission enforcement
- operational entity CRUD
- orchestration requests
- normalized intelligence result responses
- notifications, audit, and activity

### 8.3 What Python Should Own

- feature generation
- retrieval
- scoring
- explanation generation
- analytics calculations
- background processing

### 8.4 What The Frontend Should Never Need To Know

The frontend should not need to know:

- which model produced a score
- whether matching was synchronous or asynchronous
- how vector retrieval is implemented
- which raw artifacts were used internally

It should only consume stable product-facing results such as:

- readiness score
- score breakdown
- investor matches
- grant matches
- contributor matches
- rationale and explanation
- last-updated timestamp
- job status if processing is still running

## 9. Delivery Plan To Reach A Fully Functional Website

### Phase 0: Baseline And Contract Cleanup

Objective:

Make the current stack reliable enough that integration work is not built on shaky foundations.

Tasks:

- document the canonical stack as:
  - React frontend
  - Go app backend
  - Python intelligence backend
  - Postgres
- fix frontend TypeScript errors
- add a repo-level local run guide for the main stack
- produce a route-to-page matrix
- define required environment variables for local and production use
- ensure sample data exists for all three roles

Exit criteria:

- `npx tsc --noEmit` passes
- frontend and backend startup steps are documented and repeatable
- every current page is labeled as either live, preview, or planned

### Phase 1: Finish The Operational Core

Objective:

Make the issue-to-proposal-to-acceptance workflow fully reliable.

Tasks:

- verify every auth flow end to end
- verify every issue endpoint against frontend usage
- verify proposal edit/delete permissions
- verify upvote and contributor-interest flows
- implement missing notifications/activity records for key actions
- remove or label any remaining placeholder data on operational pages

Exit criteria:

- government user can publish and manage issues
- organization user can submit and manage proposals
- individual user can upvote and express interest
- all role restrictions behave correctly

### Phase 2: Complete The Project Layer

Objective:

Turn accepted work into an operational project workspace instead of stopping at proposal acceptance.

Tasks:

- define the accepted-solution -> project creation rule
- create or confirm Go endpoints for:
  - project creation
  - project detail
  - milestones
  - evidence
  - status updates
- wire project pages to live data
- define how project updates should trigger matching refresh

Exit criteria:

- accepting a solution can create or activate a project
- project detail page reflects real project state
- milestone and evidence workflows persist correctly

### Phase 3: Integrate Matching And Readiness

Objective:

Connect intelligence to real project data and real frontend pages.

Tasks:

- define the Go <-> Python contract for intelligence jobs
- choose one trigger strategy:
  - on demand
  - on project change
  - scheduled refresh
  - hybrid
- store outputs in database tables such as:
  - readiness results
  - match results
  - factor contributions
  - explanation text
  - job metadata
- expose Go endpoints such as:
  - `GET /api/v1/projects/:id/readiness`
  - `GET /api/v1/projects/:id/matches/investors`
  - `GET /api/v1/projects/:id/matches/grants`
  - `GET /api/v1/projects/:id/matches/contributors`
- replace static content in:
  - `MatchingOverviewPage.tsx`
  - `ProjectReadinessPage.tsx`

Exit criteria:

- project intelligence pages render real data
- results persist and can be reloaded
- users can understand why a recommendation was made

### Phase 4: Connect Analytics And Platform Operations

Objective:

Make analytics, system health, and pipeline visibility product-grade.

Tasks:

- decide which analytics stay internal and which are user-facing
- expose normalized analytics endpoints through Go
- wire analytics pages to live backend data
- add admin or ops pages for:
  - pipeline health
  - ML job status
  - verification and moderation states

Exit criteria:

- analytics pages no longer rely on placeholder values
- pipeline and job states are visible and actionable

### Phase 5: Production Hardening

Objective:

Make the system safe to deploy and maintain.

Tasks:

- add CI checks for frontend typecheck and build
- add backend test and build checks
- add migration and seed discipline
- add structured logging and request tracing
- add error monitoring
- define deployment topology and secrets management
- lock down CORS and production origins

Exit criteria:

- one-command or one-pipeline deploy path exists
- health checks exist for all services
- failures are observable and recoverable

## 10. End-To-End Testing Strategy

To "try everything" in a meaningful way, testing should happen at four levels.

### 10.1 Backend Workflow Tests

Test:

- signup and login
- JWT validation
- role authorization
- issue CRUD
- solution CRUD
- acceptance workflows
- upvote and interest workflows

### 10.2 Intelligence Tests

Test:

- readiness score generation
- matching result generation
- explanation schema validity
- job orchestration correctness
- persistence of outputs

### 10.3 Frontend Integration Tests

Test:

- login and session persistence
- protected route behavior
- issue creation and edit flows
- proposal creation and edit flows
- upvote and contributor-interest flows
- readiness and matching page loading states

### 10.4 Full Role-Based Smoke Tests

Government journey:

1. Sign up.
2. Log in.
3. Create an issue.
4. Edit the issue.
5. Review proposals.
6. Accept a proposal.
7. Open the resulting project workspace.

Organization journey:

1. Sign up.
2. Log in.
3. Browse issues.
4. Submit a proposal.
5. Edit the proposal.
6. Observe acceptance.
7. Open project collaboration or delivery views.

Individual journey:

1. Sign up.
2. Log in.
3. Browse issues and solutions.
4. Upvote a proposal.
5. Express contributor interest.
6. View contribution history.
7. Later, see contributor matching results.

Intelligence journey:

1. Open a project.
2. Trigger or refresh readiness.
3. Load investor, grant, and contributor matches.
4. Inspect explanation data.
5. Confirm results survive refresh and re-login.

## 11. Definition Of "Fully Functional" For Ecowise

Ecowise should only be considered fully functional when all of the following are true:

- a user can sign up and log in by role
- operational workflows work end to end without preview mode
- accepted proposals become real projects
- project pages are backed by persistent data
- readiness and matching pages show real intelligence results
- analytics pages use real backend outputs
- all major journeys are testable locally and in CI
- the frontend depends on one public backend contract
- the Go and Python layers have a documented integration contract

## 12. Immediate Recommended Next Steps

If the team wants the highest-leverage sequence from here, the next ten tasks should be:

1. Fix current frontend TypeScript errors.
2. Write a route-to-page integration matrix.
3. Mark each frontend page as live, preview, or planned.
4. Verify the full issue/proposal workflow locally with seeded accounts.
5. Define the accepted-solution -> project transition.
6. Define the Go -> Python intelligence contract.
7. Add persistence for readiness and match outputs.
8. Expose intelligence through Go endpoints.
9. Replace static matching and readiness page content with real fetching logic.
10. Add CI checks for frontend typecheck, frontend build, backend build, and Python validation.

## 13. Bottom Line

Ecowise is closer to a real platform than to a mock product. The main missing step is not "build more pages." The main missing step is to connect the existing operational foundation, project lifecycle, and intelligence layer into one coherent product loop:

`issue -> proposal -> acceptance -> project -> matching -> explanation -> action`

Once that loop is real and persisted, the website stops being partly connected and becomes a fully functional platform.
