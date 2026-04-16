# Ecowise Full-Stack Test Cases

Review date: 2026-04-16

## 1. Purpose

This document lists practical test cases for validating the Ecowise platform from:

- frontend
- Go backend
- Python intelligence service
- database-backed workflows
- role-based user journeys

It is designed as a manual QA checklist first, with enough structure to later convert into automated integration and end-to-end tests.

## 2. Test Environment Assumptions

Before running the cases below, the following should be available:

- PostgreSQL is running for `Ecowise/`
- Go backend is running on `http://localhost:8080`
- Python intelligence backend is running on `http://localhost:8000`
- React frontend is running on `http://localhost:5173`
- test or seed accounts exist for:
  - government user
  - organization user
  - individual user

Recommended env values:

```env
VITE_API_URL=http://localhost:8080
INTELLIGENCE_API_URL=http://localhost:8000
```

## 3. Priority Legend

- `P0`: must pass before calling the product usable
- `P1`: important workflow coverage
- `P2`: secondary, resilience, or future-facing coverage

## 4. Core Smoke Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| SMK-01 | P0 | Frontend boot | frontend installed | Run `npm run dev` in `Ecowise-web/frontend` | Frontend loads without runtime crash |
| SMK-02 | P0 | Go backend boot | DB is up | Run Go backend | API starts on `:8080` and `/health` returns success |
| SMK-03 | P0 | Python backend boot | Python deps installed | Run Python backend | API starts on `:8000` and `/health` returns healthy response |
| SMK-04 | P0 | Cross-service config | both backends running | Open frontend and navigate to an API-backed page | Frontend can reach Go API without CORS failure |
| SMK-05 | P0 | Intelligence bridge | all services running | Open readiness or matching page with authenticated session | Frontend receives data through Go, not directly from Python |

## 5. Authentication And Session Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| AUTH-01 | P0 | Individual signup | none | Open individual signup page, submit valid form | Account is created successfully |
| AUTH-02 | P0 | Organization signup | none | Open organization signup page, submit valid form | Account is created successfully |
| AUTH-03 | P0 | Government signup | none | Open government signup page, submit valid form | Account is created successfully |
| AUTH-04 | P0 | Login | valid user exists | Log in with valid credentials | JWT session is stored and dashboard opens |
| AUTH-05 | P0 | Invalid login | valid user exists | Log in with wrong password | Error message is shown and login is denied |
| AUTH-06 | P0 | Protected route | logged out session | Open `/dashboard` directly | User is redirected to login |
| AUTH-07 | P1 | Expired session handling | valid session then expired token | Trigger API call with expired/invalid token | Session is cleared and user is redirected to login |
| AUTH-08 | P1 | Logout | logged in user | Trigger logout action | Session storage is cleared and protected pages close |
| AUTH-09 | P2 | Page refresh persistence | logged in user | Refresh browser on protected page | Session remains valid if token is not expired |
| AUTH-10 | P2 | Preview mode isolation | preview mode enabled | Open preview workspace pages | Preview works without live auth but clearly stays separate from live flows |

## 6. Authorization And Role Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| ROLE-01 | P0 | Government access | logged in as government | Open issue creation page | Access is allowed |
| ROLE-02 | P0 | Organization restriction | logged in as organization | Try to create government issue through UI or endpoint | Access is denied |
| ROLE-03 | P0 | Individual restriction | logged in as individual | Try to submit organization proposal action | Access is denied |
| ROLE-04 | P0 | Organization proposal access | logged in as organization | Open proposal builder on valid issue | Access is allowed |
| ROLE-05 | P0 | Individual upvote access | logged in as individual | Upvote an issue solution | Action succeeds |
| ROLE-06 | P0 | Government accept access | logged in as government issue owner | Accept proposal | Action succeeds |
| ROLE-07 | P1 | Non-owner government restriction | second government account exists | Try to manage another government user's issue | Action is denied or ownership controls are hidden |
| ROLE-08 | P1 | Organization ownership restriction | multiple organization accounts exist | Try to edit another organization's proposal | Action is denied or controls are hidden |

## 7. Issue Marketplace Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| ISSUE-01 | P0 | Issue listing | at least one issue exists | Open issues page | Issues list loads successfully |
| ISSUE-02 | P0 | Issue detail | at least one issue exists | Open a specific issue | Issue detail loads correctly |
| ISSUE-03 | P0 | Create issue | logged in as government | Submit valid issue form | Issue is created and visible in list/detail |
| ISSUE-04 | P0 | Edit issue | logged in as issue owner | Edit issue title/summary/description | Changes persist after refresh |
| ISSUE-05 | P0 | Delete issue | logged in as issue owner | Delete issue | Issue disappears from list and detail is unavailable |
| ISSUE-06 | P1 | My issues tab | logged in as government with owned issues | Open "My issues" | Only owned issues are shown |
| ISSUE-07 | P1 | Issue filter by country | multiple countries exist | Apply country filter | Returned list only contains matching issues |
| ISSUE-08 | P1 | Issue filter by city | issues with city data exist | Apply city filter | Returned list only contains matching issues |
| ISSUE-09 | P1 | Search issues | issue titles vary | Search by title keyword | Matching issues are shown |
| ISSUE-10 | P2 | Invalid issue detail | invalid issue ID | Open nonexistent issue | Not found or proper error state is shown |

## 8. Proposal And Solution Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| SOL-01 | P0 | Proposal creation | logged in as organization, issue exists | Submit valid proposal | Proposal is created and visible on issue detail |
| SOL-02 | P0 | Proposal editing | organization owns proposal | Edit proposal fields | Updated values persist after refresh |
| SOL-03 | P0 | Proposal deletion | organization owns proposal | Delete proposal | Proposal is removed from issue detail and proposal list |
| SOL-04 | P0 | Organization proposal list | organization has proposals | Open organization proposals page | Only current organization's proposals appear |
| SOL-05 | P0 | Government proposal review | issue has proposals | Open issue detail as government | Proposals display with review actions |
| SOL-06 | P1 | Compare proposals | issue has 2+ proposals | Open compare page | Selected proposals load and compare correctly |
| SOL-07 | P1 | Proposal detail page | proposal exists | Open proposal detail route | Proposal data loads correctly |
| SOL-08 | P2 | Validation failure | organization submits invalid proposal | Leave required fields empty and submit | Validation error is shown and write is blocked |

## 9. Upvote And Contributor Interest Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| ENG-01 | P0 | Upvote proposal | logged in as individual | Upvote solution | Upvote succeeds and count increases |
| ENG-02 | P0 | Withdraw upvote | solution already upvoted | Withdraw upvote | Count decreases and state updates |
| ENG-03 | P0 | Create contributor interest | logged in as individual | Submit interest note | Interest is saved successfully |
| ENG-04 | P0 | Edit contributor interest | existing interest exists | Update interest note | Latest note persists |
| ENG-05 | P0 | Withdraw contributor interest | existing interest exists | Withdraw interest | Interest is removed from user and solution views |
| ENG-06 | P1 | Individual upvotes page | user has upvotes | Open upvotes page | Upvoted proposals load correctly |
| ENG-07 | P1 | Individual contributing page | user has interests | Open contributing page | Interested proposals load correctly |
| ENG-08 | P1 | Organization interest summary | solution has interest records | Open organization interest summary | Summary count and latest note load correctly |

## 10. Acceptance And Project Transition Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| ACC-01 | P0 | Accept solution | logged in as government issue owner, issue has proposal | Accept one proposal | Proposal becomes accepted and others are unaccepted |
| ACC-02 | P0 | Withdraw acceptance | issue has accepted proposal | Withdraw acceptance | No proposal remains accepted |
| ACC-03 | P1 | Accepted state visibility | accepted solution exists | View issue as government, organization, individual | Accepted state is visible consistently |
| ACC-04 | P1 | Organization wins page | accepted proposal belongs to org | Open wins page | Accepted proposal is visible |
| ACC-05 | P0 | Accepted solution to project transition | project transition logic implemented | Accept a proposal | A project record is created or linked automatically |
| ACC-06 | P0 | Project detail availability | accepted solution produced project | Open project detail | Project loads with correct linked context |
| ACC-07 | P1 | Project identity consistency | project linked to accepted proposal | Compare issue, proposal, project references | Links resolve to the same business record chain |

## 11. Project Workspace Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| PROJ-01 | P0 | Project detail load | project exists | Open project detail page | Project loads with real persisted data |
| PROJ-02 | P1 | Project list page | one or more projects exist | Open government projects page | Projects list shows live records |
| PROJ-03 | P1 | Original issue link | project linked to issue | Click "View original issue" | Correct issue opens |
| PROJ-04 | P1 | Winning proposal link | project linked to accepted solution | Click "View winning proposal" | Correct solution detail opens |
| PROJ-05 | P1 | Milestone page load | milestone data exists | Open milestones route | Milestones load correctly |
| PROJ-06 | P2 | Evidence records | evidence exists | Open project evidence section | Uploaded evidence records display correctly |

## 12. Intelligence And Matching Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| INT-01 | P0 | Intelligence project catalog | Go and Python backends running | Open readiness page | Project selector is populated |
| INT-02 | P0 | Readiness load through Go | project exists in intelligence catalog | Select project on readiness page | Readiness report loads via Go endpoint |
| INT-03 | P0 | Matching load through Go | project exists in intelligence catalog | Open matching page for project | Investor, grant, and contributor matches load |
| INT-04 | P0 | No direct frontend-to-Python dependency | all services running | Inspect network calls from frontend | Frontend calls Go API only |
| INT-05 | P1 | Readiness refresh | readiness page loaded | Click recalculate | Data reloads without page crash |
| INT-06 | P1 | Matching page project switch | multiple catalog projects exist | Switch selected project | Matching results update correctly |
| INT-07 | P1 | Empty intelligence results | use project with no matches | Open readiness or matching | Graceful empty state is shown |
| INT-08 | P1 | Python service unavailable | stop Python service, keep Go up | Open readiness page | User sees intelligible error from Go proxy |
| INT-09 | P1 | Invalid project id | send invalid project id | Open readiness/matching for bad ID | Error state is shown clearly |
| INT-10 | P2 | Preview intelligence fallback | preview mode enabled | Open readiness and matching pages | Preview-safe fallback appears instead of hard failure |

## 13. Analytics Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| ANA-01 | P1 | Analytics endpoint health | Python analytics service enabled | Call analytics endpoint through intended backend path | Valid analytics payload returns |
| ANA-02 | P1 | Analytics page live data | analytics page wired | Open analytics page | Real values are shown instead of placeholders |
| ANA-03 | P2 | Role-aware analytics access | restricted analytics scenarios exist | Try analytics page with different roles | Access and visibility rules behave correctly |

## 14. Error Handling And Resilience Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| ERR-01 | P0 | Backend validation errors | live backend | Submit invalid issue payload | Friendly validation error shown |
| ERR-02 | P0 | Unauthorized API request | no token | Open protected API-backed page | Redirect or error handling occurs cleanly |
| ERR-03 | P1 | Network interruption | simulate offline or stop backend | Trigger data load on API-backed page | User sees loading failure state without crash |
| ERR-04 | P1 | Delete already deleted record | parallel test or stale tab | Attempt delete on missing item | Graceful error shown |
| ERR-05 | P1 | Refresh after mutation | create/update/delete action completed | Refresh browser | UI matches persisted server state |
| ERR-06 | P2 | Browser back/forward navigation | after multiple mutations | Navigate browser history | Page state recovers without blank screens |

## 15. Database And Persistence Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| DB-01 | P0 | Issue persistence | create issue through UI | Refresh and reload later | Issue remains saved in DB |
| DB-02 | P0 | Proposal persistence | create proposal through UI | Refresh and reload later | Proposal remains saved in DB |
| DB-03 | P0 | Acceptance persistence | accept proposal | Reload issue detail | Accepted state persists |
| DB-04 | P1 | Project persistence | project created from accepted proposal | Reload project page | Project persists |
| DB-05 | P1 | Intelligence output persistence | persistence implemented | Run matching/readiness and refresh later | Results persist or deterministic refetch occurs |
| DB-06 | P2 | Orchestration event creation | outbox enabled | Create or update project | Outbox or ML job records are created as expected |

## 16. Security And Compliance Tests

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| SEC-01 | P0 | JWT required for protected actions | none | Call protected endpoint without token | `401` or access denial is returned |
| SEC-02 | P0 | Role enforcement on backend | mixed role accounts exist | Call role-protected endpoint with wrong role | `403` or equivalent denial is returned |
| SEC-03 | P1 | CORS policy | frontend and backend running | Trigger request from allowed origin | Request succeeds |
| SEC-04 | P1 | CORS disallowed origin | simulate disallowed origin | Trigger request | Browser blocks or backend denies as expected |
| SEC-05 | P2 | Sensitive data exposure | active sessions and APIs | Inspect API payloads in browser | No sensitive internal-only fields leak unintentionally |

## 17. Performance And UX Checks

| ID | Priority | Area | Preconditions | Steps | Expected Result |
|---|---|---|---|---|---|
| UX-01 | P1 | Loading states | API-backed page | Open page on slow connection | Loading skeleton or message appears |
| UX-02 | P1 | Empty states | use account with no data | Open proposals/upvotes/contributing pages | Empty state is clear and actionable |
| UX-03 | P1 | Error states | force backend error | Open affected page | Error state is human-readable |
| UX-04 | P2 | Bundle health | production build | Run `npm run build` | Build succeeds and warning levels are reviewed |
| UX-05 | P2 | Responsive layout | desktop and mobile widths | Open auth, issues, detail, readiness, matching pages | Layout remains usable across viewport sizes |

## 18. Recommended Minimal Regression Suite

If time is limited, run these first after every meaningful change:

1. `SMK-01` to `SMK-05`
2. `AUTH-01` to `AUTH-07`
3. `ISSUE-01` to `ISSUE-05`
4. `SOL-01` to `SOL-05`
5. `ENG-01` to `ENG-05`
6. `ACC-01` to `ACC-03`
7. `INT-01` to `INT-05`
8. `DB-01` to `DB-03`
9. `SEC-01` to `SEC-04`

## 19. Suggested Automation Order

To turn this into automated coverage later, the best order is:

1. API tests for auth, issue, proposal, upvote, interest, and acceptance routes
2. Frontend integration tests for login and issue/proposal flows
3. Intelligence integration tests for readiness and matching pages
4. End-to-end smoke journeys by role
5. CI enforcement for typecheck, frontend build, Python compile, and Go build/tests

## 20. Exit Criteria For Calling The Platform Testable

The platform is ready for a stronger QA pass when:

- all `P0` tests pass
- key `P1` workflow tests pass for each role
- readiness and matching pages load real data through Go
- preview mode no longer hides failures in live-mode workflows
- project transition from accepted proposal is verified end to end
