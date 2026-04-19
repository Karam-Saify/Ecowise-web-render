# Ecowise Web UI Implementation Roadmap

This roadmap translates the current product vision into a practical build sequence for the
actual Ecowise web app. It is grounded in the routes that already exist today:

- Public: Landing, Login, Signup Hub
- Signup: Individual, Organization, Government
- Authenticated: Dashboard, Issues, Issue Detail, Org Wins, Individual Upvotes, Individual Contributing

Current route map reference:
- [frontend/src/App.tsx](C:/Users/lenovo/Desktop/EcoAI/Ecowise-web/frontend/src/App.tsx#L1)

This roadmap is split into two phases:

- Phase 1: premium, coherent, trustworthy implementation of the real product we already have
- Phase 2: ecosystem intelligence expansion once data, entities, and workflows are mature enough

## North Star

The product should feel:

- premium
- calm
- strategic
- AI-native but trustworthy
- elegant without feeling decorative

The implementation should prioritize:

1. Consistency before novelty
2. Real workflows before speculative pages
3. Explainability before “AI theater”
4. Fast shell first, heavier intelligence later

## Phase 1 Goal

Deliver a premium, production-ready version of the existing Ecowise workflows:

- onboarding
- authentication
- role-aware dashboard shell
- government issue publishing
- organization proposal flow
- individual upvote and contributor-interest flow

Phase 1 should end with a product that feels complete, polished, and demo-ready even before
advanced graph intelligence is introduced.

## Phase 1 Workstreams

### 1. Design System Foundation

Goal: define the shared visual language before redesigning pages.

Deliverables:

- Design tokens for color, spacing, typography, radii, borders, shadows, and motion
- Shared semantic colors:
  - positive / validated
  - AI / focus
  - warning / incomplete
  - danger / destructive
  - muted / metadata
- Shared primitives:
  - button variants
  - input styles
  - select / textarea styles
  - tag / pill styles
  - cards
  - status badges
  - empty states
  - skeleton loaders
  - modal / drawer surfaces
  - toast styles
- Shared layout primitives:
  - authenticated shell
  - page header
  - section header
  - action row
  - content grid

Acceptance criteria:

- all current pages can be styled using a single token set
- no page introduces one-off visual logic without a strong reason
- buttons, fields, cards, and badges feel like one system

Suggested implementation order:

1. CSS variables / token layer
2. card and button primitives
3. form primitives
4. app shell primitives
5. state primitives: loading, empty, error, toast, modal

### 2. Authenticated App Shell

Goal: replace the current dashboard shell with a role-aware premium shell that can scale.

Current grounding:
- [frontend/src/pages/DashboardPage.tsx](C:/Users/lenovo/Desktop/EcoAI/Ecowise-web/frontend/src/pages/DashboardPage.tsx#L17)

Problems today:

- dashboard is still centered on the placeholder examples module
- sidebar contains “soon” placeholders that feel product-incomplete
- protected pages do not yet share a true unified shell

Deliverables:

- persistent sidebar for authenticated pages
- top bar with:
  - current page title
  - optional subtitle
  - role badge / role context
  - account actions
  - future-safe search slot
- role-aware nav visibility:
  - Government sees issue ownership workflows
  - Organization sees proposal/wins workflows
  - Individual sees upvotes/contributing workflows
- route-level layout consistency across all protected pages

Acceptance criteria:

- moving between protected pages feels like one product
- navigation does not expose dead ends as primary actions
- the shell can support future pages without redesigning the structure

### 3. Public Brand Experience

Goal: make the public product feel premium and aligned with the long-term brand.

Pages:

- [frontend/src/pages/LandingPage.tsx](C:/Users/lenovo/Desktop/EcoAI/Ecowise-web/frontend/src/pages/LandingPage.tsx#L1)
- [frontend/src/pages/LoginPage.tsx](C:/Users/lenovo/Desktop/EcoAI/Ecowise-web/frontend/src/pages/LoginPage.tsx#L1)
- [frontend/src/pages/SignupHubPage.tsx](C:/Users/lenovo/Desktop/EcoAI/Ecowise-web/frontend/src/pages/SignupHubPage.tsx#L1)

Deliverables:

- premium landing page redesign
- refined login experience
- cleaner role-selection signup hub
- consistent voice and typography across public pages

Landing page tasks:

- simplify the hero around one clear product promise
- replace generic “feature grid” feel with more editorial rhythm
- keep a product preview, but make it feel real and less illustrative
- tighten copy hierarchy and remove unnecessary density
- end with one primary CTA and one secondary CTA

Login page tasks:

- keep it calm, minimal, and trust-building
- improve information hierarchy and feedback states
- ensure invalid, loading, expired-session, and success states feel polished

Signup hub tasks:

- make the role-selection cards feel more premium and less “starter template”
- clearly separate live paths from future paths
- reduce visual noise while improving confidence

Acceptance criteria:

- public pages visually match the premium product direction
- auth screens feel serious and trustworthy
- CTA hierarchy is clear on all public pages

### 4. Signup Flows

Goal: make onboarding feel credible, clear, and premium.

Pages:

- `IndividualSignupPage.tsx`
- `OrganizationSignupPage.tsx`
- `GovernmentSignupPage.tsx`

Deliverables:

- a unified signup form language
- cleaner validation and helper text
- better section grouping
- better field density and breathing room
- clear success handoff into login

Implementation tasks:

- group fields into meaningful sections rather than one long form
- improve progressive disclosure for optional fields
- standardize validation messaging
- clarify role-specific trust signals:
  - individual: personal profile and availability
  - organization: mission, legitimacy, implementation capacity
  - government: entity identity, department, jurisdiction

Acceptance criteria:

- all three signup flows feel like variations of one system
- forms are easier to scan and less intimidating
- validation states are elegant and consistent

### 5. Dashboard Reframe

Goal: make the dashboard useful and honest in Phase 1.

Current grounding:
- [frontend/src/pages/DashboardPage.tsx](C:/Users/lenovo/Desktop/EcoAI/Ecowise-web/frontend/src/pages/DashboardPage.tsx#L131)

Honest product rule:

The dashboard should not pretend the full ecosystem intelligence layer exists yet.

Deliverables:

- replace the examples-centric dashboard with a role-aware home screen
- show only meaningful modules and next actions
- use summary cards that reflect real available workflows

Recommended dashboard structure:

- welcome / role-aware header
- “what you can do now” action band
- workflow summary cards
- recent activity / saved state placeholder areas
- module navigation tiles for live product areas

Role-aware examples:

- Government:
  - posted issues
  - open proposal count
  - issues needing review
- Organization:
  - submitted proposals
  - accepted solutions
  - proposals with contributor interest
- Individual:
  - upvoted solutions
  - contribution interests
  - issues worth exploring

Acceptance criteria:

- the dashboard feels intentional even without full analytics
- no fake advanced metrics are shown
- the page helps each role know what to do next

### 6. Issues List Page

Goal: make `/issues` feel like a premium discovery and ownership workflow.

Current grounding:
- [frontend/src/pages/IssuesPage.tsx](C:/Users/lenovo/Desktop/EcoAI/Ecowise-web/frontend/src/pages/IssuesPage.tsx#L251)

What already works:

- discover vs my issues split
- search and filter foundation
- create issue modal
- ownership awareness

What needs improvement:

- stronger page hierarchy
- cleaner filter UX
- better scanability of issue cards
- better empty and filtered states
- more premium modal presentation

Deliverables:

- premium page header
- cleaner search/filter band
- improved issue card layout
- role-aware discover/my tab experience
- improved create-issue modal

Implementation tasks:

- redesign issue cards with stronger metadata grouping
- visually separate urgency, geography, ownership, and CTA
- upgrade filters into a more structured control row
- make active-filter state more elegant and more visible
- make loading skeletons match the premium system
- improve delete confirmation and feedback

Acceptance criteria:

- users can scan issue urgency, location, and ownership quickly
- the page feels clean even with many cards
- create/filter/search actions are obvious and calm

### 7. Issue Detail Page

Goal: make `/issues/:issueId` the strongest page in Phase 1.

Current grounding:
- [frontend/src/pages/IssueDetailPage.tsx](C:/Users/lenovo/Desktop/EcoAI/Ecowise-web/frontend/src/pages/IssueDetailPage.tsx#L812)

Why this page matters:

- it is the product’s highest-value workflow page today
- it contains the most meaningful multi-role collaboration
- it is where trust and explainability matter most

Deliverables:

- premium issue hero
- stronger proposals section
- better accepted / not accepted state handling
- cleaner organization proposal modal
- cleaner contributor interest and interest-summary drawers
- better individual action zone for upvote + contribute

Implementation tasks:

- strengthen issue header hierarchy
- separate summary, description, geography, and expected outcomes more clearly
- redesign solution cards so proposal quality is easier to assess
- improve proposal metadata presentation:
  - budget
  - timeline
  - approach
  - acceptance state
- improve government acceptance UI so it feels consequential, not just button-based
- improve explainability surfaces for:
  - why a solution matters
  - why it has traction
  - contributor interest counts

Acceptance criteria:

- governments can review proposals confidently
- organizations feel their proposal is represented seriously
- individuals understand how to support a proposal
- the page feels like a real collaboration surface, not a CRUD screen

### 8. Role-Specific Support Pages

Goal: make the supporting pages feel intentional, not secondary leftovers.

Pages:

- `OrgWinsPage.tsx`
- `IndividualUpvotesPage.tsx`
- `IndividualContributingPage.tsx`

Deliverables:

- shared role-page template
- stronger summaries and state handling
- better item cards / history presentation

Implementation tasks:

- redesign each page with a consistent header + summary + feed layout
- show clearer empty states with next actions
- improve relation back to issue detail
- make cards feel like saved workflow artifacts, not repeated issue cards

Acceptance criteria:

- each page has a clear purpose
- each page feels connected to the rest of the product
- each page helps the user continue a workflow

### 9. States, Feedback, and Trust Layer

Goal: raise the product quality bar across the whole app.

Deliverables:

- shared skeleton patterns
- shared empty states
- shared destructive confirmation patterns
- shared error treatment
- shared toast and success feedback behavior

Implementation tasks:

- audit every page for loading state
- audit every page for empty state
- audit every page for failed request handling
- replace noisy or inconsistent feedback with one system
- ensure all modals and overlays feel premium and accessible

Acceptance criteria:

- no page leaves the user confused during loading
- no important action ends without visible feedback
- empty states feel helpful, not broken

### 10. Responsive and Performance Pass

Goal: preserve premium feel without harming usability.

Constraints:

- this is a Vite React app, not a Next.js app
- most performance wins will come from architecture, bundle discipline, and render control

Deliverables:

- mobile-safe layouts for all Phase 1 pages
- route-level code splitting where helpful
- reduced visual thrash on modals, tabs, and list updates
- measured animation usage

Implementation tasks:

- verify sidebar collapse / replacement behavior on smaller screens
- ensure forms and cards stack cleanly on mobile
- keep transitions subtle and cheap
- avoid importing heavy future-only libraries during Phase 1
- keep the dashboard and issue flows lightweight

Acceptance criteria:

- Phase 1 pages are usable on mobile and tablet
- no page feels sluggish because of styling alone
- transitions enhance continuity without slowing interaction

## Phase 1 Suggested Execution Sequence

### Sprint 1: System Foundation

1. Create tokens and shared primitives
2. Build protected app shell
3. Build shared empty/loading/error/toast/modal styles

### Sprint 2: Public Experience

1. Redesign landing
2. Redesign login
3. Redesign signup hub
4. Refine all signup flows

### Sprint 3: Authenticated Core

1. Replace dashboard structure
2. Redesign issues page
3. Redesign issue detail page

### Sprint 4: Supporting Workflows

1. Redesign org wins
2. Redesign individual upvotes
3. Redesign individual contributing
4. Do cross-page polish pass

### Sprint 5: Hardening

1. responsive pass
2. accessibility pass
3. performance cleanup
4. QA against real backend states

## Phase 1 Definition of Done

Phase 1 is complete when:

- the product feels visually unified across all current routes
- the dashboard no longer feels like an examples placeholder
- issues and proposals feel like the core premium workflow
- auth and signup feel trustworthy and polished
- loading, empty, error, success, and destructive states are all deliberate
- the app is responsive and calm on desktop and mobile

## Phase 2 Goal

Expand Ecowise from a polished workflow product into a broader ecosystem intelligence platform.

Phase 2 starts only after Phase 1 feels complete.

## Phase 2 Workstreams

### 1. Projects and Entity Profiles

Goal: introduce the project layer and richer stakeholder identity surfaces.

Deliverables:

- project creation and detail flows
- organization intelligence page
- government profile view
- individual contributor profile view
- related entities panels

Dependencies:

- project tables and supporting lookups must be stable in backend

### 2. Matching Experience

Goal: introduce real recommendation workflows with explainability.

Deliverables:

- matches page
- ranked match cards or table
- factor breakdowns
- confidence states
- save / shortlist actions

Dependencies:

- reliable `match_result` pipeline
- explainable matching payloads from backend

### 3. Overview and Insight Layer

Goal: add higher-level ecosystem visibility once the underlying data is meaningful.

Deliverables:

- role-aware overview page
- top KPI band
- trend summaries
- weak-connection or opportunity indicators
- insight cards driven by real backend data

Dependencies:

- stable aggregate endpoints
- trustworthy counts and trends

### 4. Ecosystem Graph Page

Goal: build the flagship ecosystem page only when data quality is strong enough.

Deliverables:

- graph canvas
- filtering
- node search
- relation highlighting
- detail drawer
- cluster modes
- graph legend

Important rule:

This should not be built in Phase 1. A weak graph will damage trust faster than it adds value.

### 5. Collaboration Layer

Goal: support deeper execution workflows.

Deliverables:

- collaboration requests
- messaging / conversation UI
- conversation list and detail views
- evidence / proof submission flows

Dependencies:

- `collaboration_request`
- `conversation`
- `conversation_participant`
- `message`
- `impact_evidence`

### 6. Reporting and Admin Intelligence

Goal: support internal operations and executive communication.

Deliverables:

- reports page
- saved views
- executive snapshot exports
- cleaner admin surfaces for audit and data quality

## Phase 2 Definition of Done

Phase 2 is complete when:

- the product supports projects, matching, and insights with real data
- overview and matches are explainable and trustworthy
- the graph is meaningful, performant, and useful
- collaboration and reporting deepen the product rather than distract from it

## Immediate Next Actions

If we want the best implementation path, the next concrete tasks should be:

1. Create the design token layer in `frontend/src/styles.css`
2. Refactor the protected shell from the current dashboard page into shared layout primitives
3. Redesign `LandingPage`, `LoginPage`, and `SignupHubPage`
4. Replace the examples-first dashboard with a role-aware home screen
5. Redesign `IssuesPage`
6. Redesign `IssueDetailPage`
7. Finish Phase 1 support pages and state polish

## Guardrails

To keep implementation strong, avoid:

- building speculative pages before live workflows are solid
- exposing too many “coming soon” modules as primary navigation
- using “AI” visual language without explainable behavior
- overusing glow, blur, gradients, or decorative motion
- making the dashboard look more advanced than the actual data supports

## Practical Product Truth

Right now, the core Ecowise web product is:

- onboarding
- identity
- issue discovery
- proposal evaluation
- lightweight civic / ecosystem coordination

That is enough to build something excellent in Phase 1.

The premium experience should come from:

- discipline
- consistency
- trust
- elegant interaction
- clear prioritization

Not from pretending the whole intelligence platform is already there.
