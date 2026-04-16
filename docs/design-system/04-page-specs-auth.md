# Ecowise Design System: Module 04 - Page Specifications: Auth & Onboarding

## 4.1 Login Page

### Layout
```text
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│  ┌──────────────────────────┐  ┌────────────────────────────────┐  │
│  │                          │  │                                │  │
│  │  [Ecowise Logo]          │  │  Welcome back                  │  │
│  │                          │  │  Sign in to your account       │  │
│  │  [Illustration/Pattern   │  │                                │  │
│  │   - Abstract network     │  │  [Email input]                 │  │
│  │    or ecosystem          │  │  [Password input]              │  │
│  │    visualization]        │  │  [ ] Remember me    Forgot?    │  │
│  │                          │  │                                │  │
│  │  "Connecting public      │  │  [Sign In Button]              │  │
│  │   sector needs with      │  │                                │  │
│  │   credible solutions"    │  │  ─────── or continue with ───  │  │
│  │                          │  │                                │  │
│  │                          │  │  [Google] [Microsoft] [LinkedIn]│  │
│  │                          │  │                                │  │
│  │                          │  │  Don't have an account?        │  │
│  │                          │  │  [Sign up]                     │  │
│  │                          │  │                                │  │
│  └──────────────────────────┘  └────────────────────────────────┘  │
│                                                                     │
│  Background: Gradient from #05120C to #0A1F15                      │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Visual Specs

**Left Panel (Branding)**
- Background: `#0A1F15` with subtle pattern
- Pattern: Connected nodes (SVG), opacity 5%, emerald tint
- Logo: White, 32px height
- Quote: 24px, weight 300, italic, `#A8A29E`

**Right Panel (Form)**
- Background: `#05120C`
- Width: `480px`
- Padding: `64px`
- Border-left: `1px solid rgba(255,255,255,0.05)`

**Form Elements**
- Title: "Welcome back", 32px, weight 700, white
- Subtitle: 16px, `#78716C`
- Inputs: Full width, dark context style
- Button: Full width, primary emerald
- Divider: Horizontal line with "or" text centered
- Social buttons: Outline style, icon + text

**States**
- Loading: Button shows spinner, disabled
- Error: Input border red, error message below
- Success: Redirect with fade transition

---

## 4.2 Signup Hub Page

### Layout
```text
┌─────────────────────────────────────────────────────────────────────┐
│  [Navigation - Minimal, just logo]                                 │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Choose your role                                             │  │
│  │  Select the path that best describes you                      │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────┬─────────────────┬─────────────────┐            │
│  │  🏛️             │  🏢             │  👤             │            │
│  │                 │                 │                 │            │
│  │  Government     │  Organization   │  Individual     │            │
│  │                 │                 │                 │            │
│  │  Public sector  │  NGOs, startups,│  Specialists,   │            │
│  │  institutions   │  companies,     │  volunteers,    │            │
│  │  and ministries │  universities   │  experts        │            │
│  │                 │                 │                 │            │
│  │  [Select]       │  [Select]       │  [Select]       │            │
│  └─────────────────┴─────────────────┴─────────────────┘            │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  🚀 Coming Soon                                               │  │
│  │  Investor  │  Grant Funder  │  Specialist Network             │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  Already have an account? [Log in]                                 │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### Visual Specs

**Role Cards**
- Background: `rgba(10, 31, 21, 0.6)`
- Border: `1px solid rgba(255,255,255,0.08)`
- Border-radius: `24px`
- Padding: `48px 32px`
- Width: `360px`
- Hover: Border emerald, scale(1.02), shadow
- Selected: Border emerald, background `rgba(34,197,94,0.05)`

**Icons**
- Container: `80px circle`
- Background: Role color at 10% opacity
- Icon: `40px`, role color

**Coming Soon Section**
- Background: `rgba(255,255,255,0.02)`
- Border-radius: `16px`
- Opacity: 60%
- Icons: Grayed out

---

## 4.3 Government Signup Flow

### Step 1: Basic Information
Fields:
- Government Level
- Entity or Department Name
- Jurisdiction Country
- Jurisdiction Region or State
- Official Website URL
- Official Contact Email

### Step 2: Verification
Fields:
- Official Document Upload
- Verification Contact Name
- Verification Contact Phone
- Preferred Verification Method

### Step 3: Account Setup
Fields:
- Admin Email
- Create Password
- Confirm Password
- Terms Acceptance
- Newsletter Opt-in

---

## 4.4 Organization Signup Flow

### Step 1: Organization Profile
Fields:
- Organization Name
- Organization Type
- Registration Number or Tax ID
- Mission Statement
- Website URL
- Primary Focus Areas

### Step 2: Implementation Capacity
Fields:
- Team Size
- Years of Operation
- Geographic Footprint
- Past Project Categories
- Key Capabilities

### Step 3: Contact & Verification
Fields:
- Primary Contact Name
- Contact Email
- Contact Phone
- Organization Logo
- Verification Document

---

## 4.5 Individual Signup Flow

### Step 1: Basic Profile
Fields:
- Full Name
- Email Address
- Location
- Professional Headline
- Short Bio

### Step 2: Skills & Interests
Fields:
- Skills
- Cause Areas
- Availability
- Preferred Contribution Types

### Step 3: Links & Portfolio
Fields:
- LinkedIn Profile
- Personal Website
- Portfolio or Resume
- Areas of Expertise

---

## 4.6 Verification & Identity Review Page

### Layout
- Dashboard shell with verification status
- Step progress indicator
- Status cards for email, documents, and review
- Next actions panel

**Status States**
- Success: left border emerald, icon check
- Pending: left border amber, icon clock
- Locked: left border gray, icon lock

---

## 4.7 First-Time Setup (Onboarding Wizard)

### Government Onboarding
1. Welcome
2. Team Setup
3. Issue Preferences
4. First Issue
5. Complete

### Organization Onboarding
1. Welcome
2. Profile Enhancement
3. Issue Discovery
4. Proposal Template
5. Complete

### Individual Onboarding
1. Welcome
2. Interest Tuning
3. Discovery
4. First Engagement
5. Complete

### Visual Specs
- Max-width: `720px`
- Background: `rgba(10, 31, 21, 0.8)`
- Border: `1px solid rgba(255,255,255,0.08)`
- Border-radius: `24px`
- Padding: `48px`
