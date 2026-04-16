# Ecowise Design System: Module 03 - Page Specifications: Public Experience

## 3.1 Homepage (Hero + Value Prop + Social Proof)

### Section 1: Hero (Greenly-Style)

**Layout**
```text
┌─────────────────────────────────────────────────────────────────────┐
│  [Navigation - Fixed, transparent → solid on scroll]              │
│                                                                     │
│                                                                     │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │                                                              │  │
│   │   The Operating System for                                  │  │
│   │   Public Impact Coordination                                │  │
│   │                                                              │  │
│   │   Connect government challenges, organization solutions,      │  │
│   │   and individual contributors in one coherent ecosystem.    │  │
│   │                                                              │  │
│   │   [Get Started]  [Watch Demo]                                │  │
│   │                                                              │  │
│   └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │  [DASHBOARD MOCKUP - Floating, 3D perspective]               │  │
│   │  ┌────────────────────────────────────────────────────────┐  │  │
│   │  │  Ecowise Platform                                      │  │  │
│   │  │  ┌──────────┐  Issues Marketplace  [Search...]  [+New]│  │  │
│   │  │  │Sidebar   │  ┌────────────────────────────────────┐│  │  │
│   │  │  │          │  │ [Issue Card] [Issue Card] [Issue]  ││  │  │
│   │  │  │          │  │ [Issue Card] [Issue Card] [Issue]  ││  │  │
│   │  │  │          │  │ [Issue Card] [Issue Card] [Issue]  ││  │  │
│   │  │  └──────────┘  └────────────────────────────────────┘│  │  │
│   │  └────────────────────────────────────────────────────────┘  │  │
│   │                                                              │  │
│   └──────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  [Scroll indicator - animated chevron]                            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Visual Specs**
- Background: `#05120C` with subtle radial gradient from center (darker at edges)
- Hero text: 72px, weight 700, white, max-width 800px
- Subtext: 20px, weight 400, `#A8A29E`, max-width 600px
- Dashboard mockup:
  - Perspective: `perspective(1000px) rotateX(10deg) rotateY(-5deg)`
  - Shadow: `0 50px 100px rgba(0,0,0,0.5)`
  - Border: `1px solid rgba(255,255,255,0.1)`
  - Border-radius: `24px`
  - Animation: Float 6s ease-in-out infinite
- CTA Primary: Emerald pill with arrow
- CTA Secondary: Ghost button with play icon

**Animations**
- Hero text: Fade up, stagger 100ms per line
- Dashboard: Float animation + subtle parallax on mouse move
- Background: Very subtle animated gradient mesh (optional)

---

### Section 2: Workflow Visualization (How It Works)

**Layout**
```text
┌─────────────────────────────────────────────────────────────────────┐
│  Background: #0A1F15                                              │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  FROM CHALLENGE TO IMPACT                                      │  │
│  │  A clear chain of work for public-sector sustainability        │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐      │
│  │ 1        │───→│ 2        │───→│ 3        │───→│ 4        │      │
│  │ Publish  │    │ Submit   │    │ Review   │    │ Deliver  │      │
│  │ Challenge│    │ Solutions│    │ & Accept │    │ & Track  │      │
│  │          │    │          │    │          │    │          │      │
│  │ [Icon]   │    │ [Icon]   │    │ [Icon]   │    │ [Icon]   │      │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘      │
│                                                                     │
│  [Connecting line with animated progress dot]                       │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Visual Specs**
- Section padding: `128px 0`
- Step cards:
  - Background: `rgba(255,255,255,0.03)`
  - Border: `1px solid rgba(255,255,255,0.08)`
  - Border-radius: `16px`
  - Padding: `32px`
  - Width: `280px`
- Number badge: `48px circle`, emerald background, white text
- Connecting line: `2px`, `rgba(255,255,255,0.1)`, with animated emerald dot
- Icons: `48px`, line style, emerald color

**Interactions**
- Hover on card: Border brightens, slight lift
- Scroll trigger: Cards fade in sequentially with 200ms stagger

---

### Section 3: Role Value Propositions

**Layout**
```text
┌─────────────────────────────────────────────────────────────────────┐
│  Background: #05120C                                                │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  BUILT FOR EVERY STAKEHOLDER                                   │  │
│  │  Specialized tools for governments, organizations, and       │  │
│  │  individual contributors                                       │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────┬─────────────────┬─────────────────┐             │
│  │  🏛️             │  🏢             │  👤             │             │
│  │  GOVERNMENT     │  ORGANIZATIONS  │  INDIVIDUALS    │             │
│  │                 │                 │                 │             │
│  │  Publish public │  Discover       │  Find meaningful│             │
│  │  challenges,    │  relevant       │  work to        │             │
│  │  review         │  issues, submit │  support and    │             │
│  │  proposals,     │  structured     │  contribute to  │             │
│  │  track          │  solutions,     │  public impact  │             │
│  │  implementation │  build          │  projects       │             │
│  │                 │  credibility    │                 │             │
│  │                 │                 │                 │             │
│  │  [Learn more]   │  [Learn more]   │  [Learn more]   │             │
│  └─────────────────┴─────────────────┴─────────────────┘             │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Visual Specs**
- Cards: Equal width, `400px` each
- Background: `rgba(10, 31, 21, 0.6)` with glassmorphism
- Icon containers: `64px circle`, role-colored background at 10% opacity
- Role colors: Blue (Gov), Purple (Org), Orange (Individual)
- Typography: 24px title, 16px description

---

### Section 4: Dashboard Preview (Deep Dive)

**Layout**
```text
┌─────────────────────────────────────────────────────────────────────┐
│  Background: #0A1F15                                                │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Toute votre stratégie climat, à portée de main               │  │
│  │  (Your entire impact strategy, at your fingertips)             │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                                                               │  │
│  │   [LARGE DASHBOARD MOCKUP - Multiple panels visible]          │  │
│  │                                                               │  │
│  │   ┌─────────────────────────────────────────────────────────┐ │  │
│  │   │  Ecowise Platform                                       │ │  │
│  │   │  ┌────────┐  Issues Marketplace    [Filters]  [Search]  │ │  │
│  │   │  │Sidebar │  ┌───────────────────────────────────────┐ │ │  │
│  │   │  │  ☑     │  │ ┌─────────┐ ┌─────────┐ ┌─────────┐   │ │ │  │
│  │   │  │  📊     │  │ │ METRIC  │ │ METRIC  │ │ METRIC  │   │ │ │  │
│  │   │  │  📄     │  │ │  Card   │ │  Card   │ │  Card   │   │ │ │  │
│  │   │  │  ▼      │  │ └─────────┘ └─────────┘ └─────────┘   │ │ │  │
│  │   │  │         │  │ ┌─────────────────────────────────────┐ │ │  │
│  │   │  │         │  │ │         Chart Visualization         │ │ │  │
│  │   │  │         │  │ └─────────────────────────────────────┘ │ │  │
│  │   │  └────────┘  └───────────────────────────────────────┘ │ │  │
│  │   └─────────────────────────────────────────────────────────┘ │  │
│  │                                                               │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  [Feature tabs below: Overview | Analytics | Collaboration | etc]   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Visual Specs**
- Dashboard mockup: Full width, max-width `1200px`
- Perspective: `rotateX(5deg)`
- Shadow: `0 60px 120px rgba(0,0,0,0.6)`
- Border: `1px solid rgba(255,255,255,0.15)`
- Border-radius: `24px`
- Internal padding: `24px`
- Background: Light theme (`#FFFFFF` base) to show actual UI

---

### Section 5: Social Proof (Stats + Logos)

**Layout**
```text
┌─────────────────────────────────────────────────────────────────────┐
│  Background: #05120C                                                │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Plus d'impact, moins de coûts.                               │  │
│  │  (More impact, less cost)                                      │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │
│  │   -20%       │  │   -36%       │  │   -31%       │             │
│  │              │  │              │  │              │             │
│  │  Reduction   │  │  Faster      │  │  Better      │             │
│  │  in time to  │  │  proposal    │  │  project     │             │
│  │  solution    │  │  submission  │  │  matching    │             │
│  └──────────────┘  └──────────────┘  └──────────────┘             │
│                                                                     │
│  ─────────────────────────────────────────────────────────────────  │
│                                                                     │
│  Trusted by leading public institutions and impact organizations    │
│                                                                     │
│  [Logo] [Logo] [Logo] [Logo] [Logo] [Logo] [Logo] [Logo]            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Visual Specs**
- Stat cards: `200px` width, centered
- Numbers: `56px`, weight 700, emerald color
- Labels: `16px`, muted, max-width `160px`
- Logo row: Grayscale logos, `120px` width each, `48px` gap
- Logo opacity: 60%, hover 100%

---

### Section 6: G2-Style Leader Badge

**Layout**
```text
┌─────────────────────────────────────────────────────────────────────┐
│  Background: #0A1F15                                                │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  [G2 Badge Icon]  Ecowise, élu leader des solutions de        │  │
│  │  coordination d'impact public sur G2 !                        │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │                                                               │  │
│  │           [G2 GRID QUADRANT VISUALIZATION]                    │  │
│  │                                                               │  │
│  │                    Market Presence                            │  │
│  │                          ↑                                    │  │
│  │    Niche ───────────────┼──────────────── Leaders             │  │
│  │                         │                                     │  │
│  │    ─────────────────────┼──────────────────→ Satisfaction     │  │
│  │                         │                                     │  │
│  │   Contenders ───────────┼──────────────── High Performers     │  │
│  │                         │                                     │  │
│  │                    [Ecowise Logo Here]                        │  │
│  │                         │                                     │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

### Section 7: Partners/Integrations

**Layout**
```text
┌─────────────────────────────────────────────────────────────────────┐
│  Background: #05120C                                                │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  Nous construisons un avenir durable avec nos 200+            │  │
│  │  partenaires                                                  │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  [Video carousel of partner testimonials]                          │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  [Partner Logo Grid - 4 columns]                             │  │
│  │                                                               │  │
│  │  [Logo] [Logo] [Logo] [Logo]                                  │  │
│  │  [Logo] [Logo] [Logo] [Logo]                                  │  │
│  │  [Logo] [Logo] [Logo] [Logo]                                  │  │
│  │                                                               │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  [Devenir partenaire] CTA Button                                   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

### Section 8: Footer

**Layout**
```text
┌─────────────────────────────────────────────────────────────────────┐
│  Background: #05120C                                                │
│  Border-top: 1px solid rgba(255,255,255,0.08)                      │
│                                                                     │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │  [Logo]                                         [Language]   │  │
│  │  Ecowise                                                      │  │
│  │  The operating system for public impact                       │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐          │
│  │ Product  │ Solutions│ Resources│ Company  │ Legal    │          │
│  │ ──────── │ ──────── │ ──────── │ ──────── │ ──────── │          │
│  │ Features │ Government│ Blog    │ About    │ Privacy  │          │
│  │ Pricing  │ Organizations│ Docs │ Careers  │ Terms    │          │
│  │ Security │ Individuals│ API   │ Contact  │ Cookies  │          │
│  │          │          │ Help    │ Press    │          │          │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘          │
│                                                                     │
│  ─────────────────────────────────────────────────────────────────  │
│                                                                     │
│  © 2024 Ecowise    [LinkedIn] [Twitter] [GitHub]                   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 3.2 How It Works Page

**Layout Structure**
1. Hero: "From Challenge to Impact"
2. Step-by-step timeline (vertical)
3. Role-specific workflows (tabs)
4. Interactive workflow diagram
5. FAQ accordion
6. CTA: Get Started

**Visual Treatment**
- Timeline: Central line with alternating left/right content cards
- Step numbers: Large (96px), outlined, emerald
- Connecting line: Animated draw-on-scroll

---

## 3.3 Role Overview Page

**Layout Structure**
1. Hero: "Choose Your Path"
2. Role comparison matrix (table)
3. Detailed role cards (expandable)
4. Testimonials per role
5. CTA: Sign up as [Role]

**Comparison Matrix Columns**
- Feature
- Government
- Organization
- Individual
- Investor (Future)

---

## 3.4 About & Trust Page

**Layout Structure**
1. Hero: Mission statement
2. Trust principles (4 cards)
3. Team/Leadership
4. Governance structure
5. Transparency metrics
6. Contact form

**Trust Principles Cards**
- Transparency
- Accountability
- Security
- Inclusion

---

## 3.5 Contact & Demo Request Page

**Layout Structure**
1. Two-column layout
   - Left: Contact info + Office locations
   - Right: Form
2. Form tabs: Demo | Support | Partnership
3. Form fields vary by tab
4. Success state animation

**Form Visual Spec**
- Background: `rgba(10, 31, 21, 0.6)`
- Border-radius: `24px`
- Padding: `48px`
- Input style: Dark context (see Component Library)
