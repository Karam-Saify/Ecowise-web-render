# Ecowise Design System: Module 01 - Design Foundation & Visual Language

## 1.1 Design Philosophy (Greenly-Inspired)

### Core Aesthetic Principles
Ecowise adopts the **"Calm Authority"** design language from Greenly:

- **Dark Forest Foundation**: Deep green backgrounds (`#0A1F15`, `#05120C`) creating premium, trustworthy atmosphere
- **Glassmorphism Dashboards**: Semi-transparent UI mockups floating in 3D space
- **Sustainable Sophistication**: Nature-inspired palette without being literal or cliché
- **Enterprise Credibility**: Clean, data-rich interfaces that signal professionalism
- **Breathing Room**: Generous whitespace (`80-120px` section padding) with intentional density

### Visual Hierarchy Model
```text
Primary: Dark Green Backgrounds (70% of viewport)
Secondary: Light/White Content Areas (20%)
Accent: Emerald Green Interactions (10%)
```

---

## 1.2 Color System

### Primary Palette

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--bg-primary` | `#05120C` | 5, 18, 12 | Deepest background, footer |
| `--bg-secondary` | `#0A1F15` | 10, 31, 21 | Main sections, cards on dark |
| `--bg-tertiary` | `#0F2E1E` | 15, 46, 30 | Elevated surfaces, hover states |
| `--surface-dark` | `#143826` | 20, 56, 38 | Input backgrounds, dropdowns |

### Accent Palette (Emerald Spectrum)

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--accent-primary` | `#22C55E` | 34, 197, 94 | Primary buttons, active states |
| `--accent-secondary` | `#16A34A` | 22, 163, 74 | Hover states, secondary actions |
| `--accent-tertiary` | `#15803D` | 21, 128, 61 | Pressed states, borders |
| `--accent-light` | `#4ADE80` | 74, 222, 128 | Highlights, success indicators |
| `--accent-pale` | `#86EFAC` | 134, 239, 172 | Subtle backgrounds, tags |

### Neutral Palette (Warm Grays)

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| `--text-primary` | `#FAFAF9` | 250, 250, 249 | Headlines on dark backgrounds |
| `--text-secondary` | `#E7E5E4` | 231, 229, 228 | Body text on dark |
| `--text-muted` | `#A8A29E` | 168, 162, 158 | Captions, metadata |
| `--text-subtle` | `#78716C` | 120, 113, 108 | Disabled, placeholders |
| `--white` | `#FFFFFF` | 255, 255, 255 | Light section backgrounds |
| `--gray-50` | `#FAFAFA` | 250, 250, 250 | Card backgrounds |
| `--gray-100` | `#F5F5F4` | 245, 245, 244 | Section alternates |
| `--gray-200` | `#E7E5E4` | 231, 229, 228 | Borders, dividers |
| `--gray-800` | `#292524` | 41, 37, 36 | Text on light backgrounds |
| `--gray-900` | `#1C1917` | 28, 25, 23 | Headlines on light |

### Semantic Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--success` | `#22C55E` | Acceptance, completion, positive metrics |
| `--warning` | `#F59E0B` | Pending, attention needed |
| `--error` | `#EF4444` | Rejection, critical issues |
| `--info` | `#3B82F6` | Links, informational highlights |
| `--government` | `#0EA5E9` | Government-specific badges |
| `--organization` | `#8B5CF6` | Organization badges |
| `--individual` | `#F97316` | Individual contributor badges |

---

## 1.3 Typography System

### Font Stack
```css
--font-display: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

### Type Scale (Greenly-Style Hierarchy)

| Level | Size | Weight | Line Height | Letter Spacing | Usage |
|-------|------|--------|-------------|----------------|-------|
| **Hero** | 72px / 4.5rem | 700 | 1.0 | -0.02em | Homepage hero headlines |
| **H1** | 56px / 3.5rem | 700 | 1.1 | -0.02em | Page titles |
| **H2** | 42px / 2.625rem | 600 | 1.2 | -0.01em | Section headers |
| **H3** | 32px / 2rem | 600 | 1.3 | -0.01em | Card titles, feature headers |
| **H4** | 24px / 1.5rem | 600 | 1.4 | 0 | Subsection titles |
| **H5** | 20px / 1.25rem | 600 | 1.5 | 0 | Widget titles |
| **H6** | 18px / 1.125rem | 600 | 1.5 | 0 | Small headers |
| **Body Large** | 18px / 1.125rem | 400 | 1.7 | 0 | Intro paragraphs |
| **Body** | 16px / 1rem | 400 | 1.6 | 0 | Standard text |
| **Body Small** | 14px / 0.875rem | 400 | 1.5 | 0 | Descriptions |
| **Caption** | 12px / 0.75rem | 500 | 1.4 | 0.01em | Labels, metadata |
| **Overline** | 12px / 0.75rem | 600 | 1.4 | 0.05em | Section labels (uppercase) |

### Typography Patterns

**Hero Headlines (Greenly Style)**
```text
- White text (#FAFAF9) on dark green
- Tight letter-spacing (-0.02em)
- Maximum 8-10 words per line
- Often paired with gradient text overlays
- Split headlines: "Ecowise" (white) + "Platform" (emerald gradient)
```

**Dashboard Typography**
```text
- Metric numbers: 48px, weight 700, tabular nums
- Metric labels: 14px, weight 500, uppercase, letter-spacing 0.05em
- Chart titles: 16px, weight 600
- Data labels: 12px, weight 400
```

---

## 1.4 Spacing System

### Base Unit: 4px

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Tight internal padding |
| `--space-2` | 8px | Icon gaps, tight margins |
| `--space-3` | 12px | Button padding-y |
| `--space-4` | 16px | Card padding, standard gaps |
| `--space-5` | 20px | Form field gaps |
| `--space-6` | 24px | Section internal spacing |
| `--space-8` | 32px | Card groups, grid gaps |
| `--space-10` | 40px | Feature block spacing |
| `--space-12` | 48px | Large component gaps |
| `--space-16` | 64px | Section content padding |
| `--space-20` | 80px | Major section breaks |
| `--space-24` | 96px | Hero section padding |
| `--space-32` | 128px | Major section separation |

### Section Spacing (Greenly Pattern)
```text
Standard Section: py-24 (96px) to py-32 (128px)
Hero Section: pt-32 (128px) pb-24 (96px)
Tight Sections: py-16 (64px)
Footer: pt-24 (96px) pb-12 (48px)
```

---

## 1.5 Border & Radius System

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | 6px | Buttons, small elements |
| `--radius-md` | 8px | Cards, inputs |
| `--radius-lg` | 12px | Large cards, modals |
| `--radius-xl` | 16px | Feature cards, dashboard containers |
| `--radius-2xl` | 24px | Hero cards, major containers |
| `--radius-full` | 9999px | Pills, avatars, badges |

### Border Patterns
```css
/* Subtle dark borders */
border: 1px solid rgba(255, 255, 255, 0.08);

/* Card elevation borders */
border: 1px solid rgba(34, 197, 94, 0.15);
box-shadow: 0 0 0 1px rgba(34, 197, 94, 0.1);

/* Glassmorphism borders */
border: 1px solid rgba(255, 255, 255, 0.1);
backdrop-filter: blur(20px);
```

---

## 1.6 Shadow & Elevation System

### Dark Mode Shadows (Primary)

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.3)` | Subtle elevation |
| `--shadow-md` | `0 4px 6px -1px rgba(0,0,0,0.4)` | Cards |
| `--shadow-lg` | `0 10px 15px -3px rgba(0,0,0,0.5)` | Dropdowns |
| `--shadow-xl` | `0 20px 25px -5px rgba(0,0,0,0.6)` | Modals |
| `--shadow-glow` | `0 0 40px rgba(34,197,94,0.15)` | Accent glows |
| `--shadow-dashboard` | `0 25px 50px -12px rgba(0,0,0,0.7)` | Dashboard mockups |

### Glassmorphism Effects
```css
.glass-panel {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
}

.glass-card {
  background: rgba(10, 31, 21, 0.6);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(34, 197, 94, 0.1);
}
```

---

## 1.7 Animation & Motion System

### Timing Functions
```css
--ease-smooth: cubic-bezier(0.4, 0, 0.2, 1);
--ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
--ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275);
```

### Duration Scale
| Token | Value | Usage |
|-------|-------|-------|
| `--duration-fast` | 150ms | Micro-interactions |
| `--duration-normal` | 300ms | Standard transitions |
| `--duration-slow` | 500ms | Page transitions |
| `--duration-slower` | 700ms | Hero animations |

### Key Animations (Greenly Style)

**Float Animation (Dashboard Mockups)**
```css
@keyframes float {
  0%, 100% { transform: translateY(0px) rotateX(0deg); }
  50% { transform: translateY(-20px) rotateX(2deg); }
}
animation: float 6s ease-in-out infinite;
```

**Gradient Shimmer**
```css
@keyframes shimmer {
  0% { background-position: -200% center; }
  100% { background-position: 200% center; }
}
background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
background-size: 200% 100%;
animation: shimmer 3s infinite;
```

**Fade Up Entrance**
```css
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**Pulse Glow (CTA Elements)**
```css
@keyframes pulse-glow {
  0%, 100% { box-shadow: 0 0 20px rgba(34, 197, 94, 0.3); }
  50% { box-shadow: 0 0 40px rgba(34, 197, 94, 0.6); }
}
```

---

## 1.8 Iconography System

### Icon Style
- **Library**: Lucide React / Phosphor Icons
- **Stroke width**: 1.5px (consistent, slightly thicker for visibility)
- **Size scale**: 16px, 20px, 24px, 32px, 48px
- **Color**: Inherit from text color

### Icon Patterns
```text
Navigation: 20px
Feature icons: 24px (in 48px container)
Dashboard icons: 16px
CTA icons: 20px (with arrow-right pattern)
Status icons: 16px (colored circles)
```

### Custom Ecowise Icons (to be created)
- Government building icon
- Organization/NGO icon
- Individual contributor icon
- Issue/challenge icon
- Proposal/document icon
- Project/milestone icon
- Upvote/heart icon
- Matching/connect icon
- Ecosystem/network icon

---

## 1.9 Grid System

### Container Widths
```css
--container-sm: 640px;
--container-md: 768px;
--container-lg: 1024px;
--container-xl: 1280px;
--container-2xl: 1440px;
```

### Dashboard Grid (12-Column)
```css
display: grid;
grid-template-columns: 280px 1fr; /* Sidebar + Content */
gap: 32px;
```

### Card Grid Patterns
```css
/* 3-column feature grid */
grid-template-columns: repeat(3, 1fr);
gap: 32px;

/* 4-column stats grid */
grid-template-columns: repeat(4, 1fr);
gap: 24px;

/* Responsive */
grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
```

---

## 1.10 Breakpoint System

| Breakpoint | Width | Target |
|------------|-------|--------|
| `sm` | 640px | Large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Small laptops |
| `xl` | 1280px | Desktops |
| `2xl` | 1536px | Large monitors |

### Responsive Patterns
```css
/* Hero text */
font-size: clamp(2.5rem, 5vw, 4.5rem);

/* Section padding */
padding: clamp(4rem, 8vw, 8rem) 0;

/* Grid columns */
grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
```
