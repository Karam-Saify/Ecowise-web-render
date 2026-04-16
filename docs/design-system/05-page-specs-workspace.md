# Ecowise Design System: Module 05 - Page Specifications: Shared Workspace

## 5.1 Dashboard Shell (Common Layout)

### Layout Structure
```text
┌─────────────────────────────────────────────────────────────────────┐
│  [Top Header - Fixed]                                               │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  [Logo]  [Search Bar]  [Notifications]  [Help]  [Profile ▼] │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌────────────┐  ┌───────────────────────────────────────────────┐  │
│  │  SIDEBAR   │  │  [Page Title]              [Action Buttons]   │  │
│  │  Dashboard │  │  [Main Content Area]                          │  │
│  │  Issues    │  │                                               │  │
│  │  Proposals │  │                                               │  │
│  │  Projects  │  │                                               │  │
│  │  Team      │  │                                               │  │
│  │  Settings  │  │                                               │  │
│  └────────────┘  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### Visual Specs
- Top header: 64px, white, fixed, search + actions
- Sidebar: 280px, light surface, role-aware navigation
- Navigation item: 40px, active with emerald accent

---

## 5.2 Role-Aware Dashboard (Home)

### Government Dashboard
- Hero greeting and `+ New Issue`
- Four summary metric cards
- Issues needing attention
- Recent proposals
- Quick actions

### Organization Dashboard
- Welcome state and `Browse Issues`
- Matching / active proposals / accepted projects / profile views
- Recommended issues
- Your proposals
- Organization wins strip

### Individual Dashboard
- Personal greeting
- Upvotes / viewed issues / interests / profile completion
- Trending issues in your areas
- Activity panel
- Recommended for you

---

## 5.3 Notifications Center
- Filter tabs for All, Action Required, Mentions, System
- Unread notifications highlighted with emerald accent
- Mark all read action

---

## 5.4 Activity Feed
- Timeline layout with event nodes
- Filters by entity type and date range
- Event cards with issue, proposal, and project changes

---

## 5.5 Global Search
- Full-width expanded search input
- Entity tabs for Issues, Proposals, Organizations, People, Projects
- Compact result cards and recent searches

---

## 5.6 Profile & Settings
- Left settings nav
- Public profile preview
- Tabs for Profile, Account, Security, Notifications, Team
- Save / Cancel actions
