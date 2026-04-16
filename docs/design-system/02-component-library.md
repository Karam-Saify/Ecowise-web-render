## 2.1 Button Components

### Primary Button (Greenly CTA Style)
```text
Visual Spec:
- Background: #22C55E (accent-primary)
- Text: #05120C (dark, for contrast)
- Padding: 12px 24px
- Border-radius: 9999px (full pill)
- Font: 14px, weight 600
- Icon: Arrow right, 16px, margin-left 8px
- Hover: Background #16A34A, scale(1.02)
- Active: scale(0.98)
- Shadow: 0 4px 14px rgba(34, 197, 94, 0.4)

Animation:
- Transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1)
- Icon slides right 4px on hover
- Subtle glow pulse on focus
```

### Secondary Button (Outline)
```text
Visual Spec:
- Background: transparent
- Border: 1px solid rgba(255, 255, 255, 0.2)
- Text: #FAFAF9
- Padding: 12px 24px
- Border-radius: 9999px
- Hover: Background rgba(255, 255, 255, 0.05), border-color rgba(255, 255, 255, 0.4)
```

### Ghost Button
```text
Visual Spec:
- Background: transparent
- Text: #A8A29E
- Hover: Text #FAFAF9, background rgba(255, 255, 255, 0.05)
- Used in: Navigation, subtle actions
```

### Dashboard Button (Light Context)
```text
Visual Spec:
- Background: #F5F5F4
- Text: #292524
- Border-radius: 8px
- Padding: 8px 16px
- Hover: Background #E7E5E4
```

### Icon Button
```text
Visual Spec:
- Size: 40px x 40px
- Border-radius: 8px
- Background: transparent
- Hover: Background rgba(255, 255, 255, 0.05)
- Icon: 20px, centered
```

---

## 2.2 Card Components

### Feature Card (Dark)
```text
Visual Spec:
- Background: rgba(10, 31, 21, 0.6)
- Backdrop-filter: blur(12px)
- Border: 1px solid rgba(255, 255, 255, 0.08)
- Border-radius: 16px
- Padding: 32px
- Hover: Border-color rgba(34, 197, 94, 0.3), translateY(-4px)
```

### Metric Card (Dashboard Style)
```text
Visual Spec:
- Background: #FFFFFF
- Border: 1px solid #E7E5E4
- Border-radius: 12px
- Padding: 24px
- Shadow: 0 1px 3px rgba(0,0,0,0.1)
```

### Issue Card (Ecowise Specific)
```text
Visual Spec:
- Background: rgba(15, 46, 30, 0.8)
- Border: 1px solid rgba(34, 197, 94, 0.15)
- Border-radius: 16px
- Padding: 24px
```

### Proposal Card
```text
Visual Spec:
- Background: rgba(10, 31, 21, 0.8)
- Border-left: 3px solid #22C55E
- Border-radius: 12px
- Padding: 24px
```

### Project Card (Accepted)
```text
Visual Spec:
- Background: #FFFFFF
- Border-radius: 16px
- Padding: 32px
- Shadow: 0 4px 6px rgba(0,0,0,0.05)
```

---

## 2.3 Input Components

### Text Input (Dark Context)
```text
Visual Spec:
- Background: rgba(255, 255, 255, 0.05)
- Border: 1px solid rgba(255, 255, 255, 0.1)
- Border-radius: 8px
- Padding: 12px 16px
- Text: #FAFAF9
- Placeholder: #78716C
- Focus: Border #22C55E, shadow 0 0 0 3px rgba(34,197,94,0.1)
```

### Text Input (Light Context - Dashboard)
```text
Visual Spec:
- Background: #FFFFFF
- Border: 1px solid #E7E5E4
- Border-radius: 8px
- Padding: 10px 14px
- Focus: Border #22C55E
```

### Select Dropdown
```text
Visual Spec:
- Same as input
- Chevron-down icon right, 20px
- Dropdown: Dark glassmorphism style
- Options: Hover background rgba(255,255,255,0.05)
```

### Search Input (Global)
```text
Visual Spec:
- Background: rgba(255, 255, 255, 0.08)
- Border-radius: 9999px
- Padding: 12px 16px 12px 44px
- Search icon left, 20px, muted
- Width: 320px (expandable on focus)
- Focus: Width 400px, background rgba(255,255,255,0.12)
```

### Textarea
```text
Visual Spec:
- Same as text input
- Min-height: 120px
- Resize: vertical only
```

---

## 2.4 Navigation Components

### Top Navigation (Public)
```text
Visual Spec:
- Background: transparent (scrolls to rgba(5,18,12,0.95) backdrop-blur)
- Height: 72px
- Padding: 0 48px
- Position: fixed, z-index 50
```

### Dashboard Sidebar (Greenly-Style)
```text
Visual Spec:
- Width: 280px
- Background: #FAFAFA
- Border-right: 1px solid #E7E5E4
- Padding: 24px 16px
```

### Breadcrumbs
```text
Visual Spec:
- Font: 14px
- Separator: / or chevron-right, muted
- Active: #FAFAF9
- Inactive: #78716C, hover #A8A29E
```

---

## 2.5 Badge & Tag Components

### Role Badges
```text
Government:  bg-blue-500/10  text-blue-400  border-blue-500/20
Organization: bg-purple-500/10 text-purple-400 border-purple-500/20
Individual:   bg-orange-500/10 text-orange-400 border-orange-500/20
```

### Status Badges
```text
Open:         bg-emerald-500/10 text-emerald-400 border-emerald-500/20
In Review:    bg-amber-500/10   text-amber-400   border-amber-500/20
Accepted:     bg-green-500/10   text-green-400   border-green-500/20
Completed:    bg-blue-500/10    text-blue-400    border-blue-500/20
Rejected:     bg-red-500/10     text-red-400     border-red-500/20
```

### Urgency Tags
```text
Low:       bg-gray-500/10    text-gray-400
Medium:    bg-yellow-500/10  text-yellow-400
High:      bg-orange-500/10  text-orange-400
Critical:  bg-red-500/10     text-red-400, pulse animation
```

### Category Tags
```text
Visual Spec:
- Background: rgba(255, 255, 255, 0.05)
- Border: 1px solid rgba(255, 255, 255, 0.1)
- Border-radius: 9999px
- Padding: 4px 12px
- Font: 12px, weight 500
- Hover: Background rgba(34, 197, 94, 0.1)
```

---

## 2.6 Data Visualization Components

### Progress Bar
```text
Visual Spec:
- Height: 8px
- Background: rgba(255, 255, 255, 0.1)
- Border-radius: 9999px
- Fill: linear-gradient(90deg, #16A34A, #22C55E)
- Animation: width 500ms ease-out
```

### Circular Progress (Donut Chart)
```text
Visual Spec:
- Size: 120px
- Stroke: 8px
- Background stroke: rgba(255, 255, 255, 0.1)
- Active stroke: #22C55E
- Center text: 24px bold
- Animation: stroke-dashoffset 1000ms ease-out
```

### Bar Chart (Dashboard Style)
```text
Visual Spec:
- Bars: Rounded top corners (4px)
- Colors: Gradient from #0F2E1E to #22C55E
- Height: 200px
- Spacing: 16px between bars
- Labels: 12px, below bars
- Values: 12px, inside top of bar (white)
```

### Metric Counter
```text
Visual Spec:
- Number: 48px, weight 700, tabular-nums
- Label: 12px, uppercase, letter-spacing 0.05em, muted
- Change indicator: +12% with arrow, emerald for positive
- Animation: Count up on viewport entry
```

### Activity Timeline
```text
Visual Spec:
- Line: 2px, rgba(255, 255, 255, 0.1)
- Dots: 12px, current #22C55E, past rgba(255,255,255,0.3)
- Content: Left-aligned, 24px gap
- Date: 12px, muted, right-aligned
```

---

## 2.7 Modal & Overlay Components

### Modal Container
```text
Visual Spec:
- Background: rgba(5, 18, 12, 0.95)
- Backdrop-filter: blur(8px)
- Border-radius: 24px
- Padding: 48px
- Max-width: 560px
- Shadow: 0 25px 50px rgba(0,0,0,0.5)
```

### Toast Notification
```text
Visual Spec:
- Background: #1C1917
- Border-left: 4px solid (color by type)
- Border-radius: 8px
- Padding: 16px 20px
- Position: fixed, bottom 24px, right 24px
- Shadow: 0 10px 15px rgba(0,0,0,0.3)
```

### Tooltip
```text
Visual Spec:
- Background: #1C1917
- Text: #FAFAF9, 12px
- Padding: 8px 12px
- Border-radius: 6px
- Arrow: 6px, same background
- Animation: fade 150ms
```

---

## 2.8 Table Components

### Data Table (Dashboard)
```text
Visual Spec:
- Background: transparent
- Header: Background #F5F5F4, text #78716C, 12px uppercase
- Row: Border-bottom 1px #E7E5E4, hover background #FAFAFA
- Cell padding: 16px
- Border-radius: 12px on container
```

### Comparison Table (Proposal Review)
```text
Visual Spec:
- Sticky header
- Alternating row backgrounds (subtle)
- Highlighted column (accepted proposal): Background rgba(34,197,94,0.05)
- Check/X icons for feature comparison
```

---

## 2.9 Avatar & Profile Components

### Avatar Sizes
```text
XS:  24px, text 10px
SM:  32px, text 12px
MD:  40px, text 14px
LG:  64px, text 18px
XL:  96px, text 24px
```

### Avatar Group
```text
Visual Spec:
- Overlap: -8px margin-left
- Border: 2px solid background color
- Max display: 5 avatars + "+N" counter
```

### Profile Card
```text
Visual Spec:
- Avatar: 80px
- Name: 20px, weight 600
- Role badge: Below name
- Stats row: 3-4 metrics
- Action buttons: Full width at bottom
```

---

## 2.10 Chart Components (Advanced)

### Ecosystem Graph Visualization
```text
Visual Spec:
- Nodes: Circles, size by entity importance
- Government nodes: Blue tint (#0EA5E9)
- Organization nodes: Purple tint (#8B5CF6)
- Individual nodes: Orange tint (#F97316)
- Edges: Curved lines, opacity by connection strength
- Interactions: Hover to highlight connections, click for details
- Background: Dark with subtle grid
```

### Readiness Score Gauge
```text
Visual Spec:
- Semi-circle gauge (180°)
- Color zones: Red (0-40), Yellow (40-70), Green (70-100)
- Needle: White with shadow
- Center score: Large number
- Label: Below gauge
```

### Activity Heatmap
```text
Visual Spec:
- GitHub-style contribution grid
- Colors: Scale from #0A1F15 to #22C55E
- Cell size: 12px, gap: 3px
- Tooltip on hover: Date + activity count
```
