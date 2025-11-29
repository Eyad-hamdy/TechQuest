# HealthGuard AI Plus - Design Guidelines

## Design Approach: Health Tech Application System

**Selected Approach**: Reference-based drawing from leading health technology platforms (Apple Health, Headspace, MyFitnessPal) combined with Material Design principles for data-rich enterprise applications.

**Rationale**: Health applications require a balance of trustworthiness, clarity, and approachability. Users need to quickly understand complex health data while feeling confident in the system's accuracy.

## Core Design Principles

1. **Clinical Clarity**: Information hierarchy must be immediately scannable
2. **Data Trust**: Visual design reinforces accuracy and reliability
3. **Calm Professionalism**: Avoid alarm-inducing design while maintaining seriousness
4. **Progressive Disclosure**: Show overview first, details on demand

---

## Typography System

### Font Families
- **Primary**: Inter (via Google Fonts CDN) - Body text, UI elements, data labels
- **Display**: Poppins (via Google Fonts CDN) - Headings, dashboard titles, alerts

### Type Scale
- **Dashboard Titles**: text-3xl font-semibold (Poppins)
- **Section Headers**: text-xl font-semibold (Poppins)
- **Card Titles**: text-lg font-medium (Inter)
- **Body Text**: text-base font-normal (Inter)
- **Data Labels**: text-sm font-medium (Inter)
- **Metrics/Numbers**: text-2xl font-bold (Inter) - for risk scores, health metrics
- **Captions**: text-xs font-normal (Inter)

---

## Layout System

### Spacing Primitives
Use Tailwind spacing units: **2, 4, 6, 8, 12, 16, 24**
- Component padding: p-4, p-6, p-8
- Section margins: mb-8, mb-12, mb-16
- Card spacing: space-y-4, gap-6
- Dashboard grid gaps: gap-4, gap-6

### Dashboard Layout Structure
```
┌─────────────────────────────────────────┐
│ Top Navigation (fixed)                  │
├────────┬────────────────────────────────┤
│ Side   │ Main Content Area              │
│ Nav    │ ┌──────────────────────────┐  │
│ (280px)│ │ Dashboard Cards Grid     │  │
│        │ │ (2-3 columns responsive) │  │
│        │ └──────────────────────────┘  │
└────────┴────────────────────────────────┘
```

### Grid Systems
- **Dashboard Cards**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- **Symptom List**: grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4
- **Risk Scores**: grid-cols-1 md:grid-cols-2 gap-6
- **Form Layouts**: Single column with max-w-2xl

---

## Component Library

### Navigation
**Top Navigation Bar**
- Fixed header: h-16 with drop shadow
- Logo left, user profile right
- Notification bell icon with badge indicator
- max-w-full with inner container max-w-7xl

**Sidebar Navigation**
- Fixed left sidebar: w-72
- Navigation items with icons (Heroicons)
- Active state: subtle left border indicator
- Sections: Dashboard, Symptoms, Predictions, History, Settings

### Dashboard Cards
**Health Metric Cards**
- Rounded corners: rounded-xl
- Padding: p-6
- Includes: Icon (top-left), Metric Title, Large Number, Trend indicator (↑↓), Subtitle
- Border treatment for visual separation

**Risk Score Cards**
- Risk level indicator (0-100 score)
- Visual severity indicator (low/medium/high)
- Contributing factors list
- "View Details" link

**Symptom Tracking Cards**
- Date selector
- Symptom tag pills with remove option
- Add symptom button (+ icon)
- Weekly trend mini-chart

### Data Visualization
**Chart Containers**
- Height: h-64 for line/bar charts, h-80 for radar charts
- Use Chart.js library (CDN)
- Chart types: Line (trends), Bar (comparisons), Radar (multi-disease risk), Donut (health score breakdown)
- Consistent spacing around charts: p-6

### Forms & Inputs
**Input Fields**
- Height: h-12
- Rounded: rounded-lg
- Label above input: text-sm font-medium mb-2
- Helper text below: text-xs
- Error states with red border and message

**Multi-Select for Symptoms**
- Searchable dropdown
- Selected items shown as pills below input
- "Add Another" button

**Date Range Picker**
- For symptom history viewing
- Preset options: "Last 7 days", "Last 30 days", "Custom"

### Buttons & Actions
**Primary Action**: Font-medium, px-6 py-3, rounded-lg, transitions
**Secondary Action**: Outlined variant
**Icon Buttons**: 40×40px for consistent tap targets
**Floating Action Button**: For "Add Symptom" - fixed bottom-right on mobile

### Alerts & Notifications
**Alert Cards**
- Warning/Info/Success states with appropriate icons
- Dismissible with X button
- Clear hierarchy: Alert title (bold) → Description → Action button

**Health Recommendations**
- Icon + Title + Description layout
- Expandable for detailed explanation
- Checkbox to mark as "Completed" or "Dismissed"

### Lists & Tables
**Symptom History Table**
- Sticky header row
- Date column (left), Symptoms column (center), Severity (right)
- Alternating row backgrounds for readability
- Mobile: Stack as cards

**Disease Risk List**
- Sortable by risk level
- Each row: Disease name, Risk score bar, Last updated, Details arrow

### Tags & Badges
**Symptom Tags**: Small pills with rounded-full, px-3 py-1
**Risk Level Badges**: Bordered, rounded badges with indicator dot
**Status Indicators**: Small circular badges for notification counts

### Modals & Overlays
**Symptom Detail Modal**
- Centered overlay with backdrop blur
- Max width: max-w-2xl
- Close button (top-right)
- Footer with action buttons

**AI Prediction Modal**
- Shows loading state during analysis
- Results display: Risk scores, Contributing factors, Recommendations
- "Save to History" and "Share with Doctor" actions

---

## Special Considerations

### Empty States
- Illustration or icon (Heroicons) centered
- Helpful message: "No symptoms tracked yet"
- Primary action button: "Track Your First Symptom"

### Loading States
- Skeleton screens for dashboard cards
- Spinner for AI predictions: centered with "Analyzing..." text
- Progress indicators for multi-step forms

### Responsive Behavior
- **Mobile (< 768px)**: Single column, sidebar collapses to hamburger menu, bottom navigation bar
- **Tablet (768-1024px)**: 2-column grid, sidebar remains visible
- **Desktop (> 1024px)**: 3-column grid, full sidebar, optimal spacing

### Icons
**Library**: Heroicons (CDN)
**Usage**: 
- Navigation: 24×24px
- Cards: 20×20px
- Buttons: 16×16px inline
- Empty states: 48×48px

---

## Images

**No large hero images** - This is a dashboard application, not a marketing site.

**Iconography**: Medical-themed icons throughout (heart, lungs, brain, etc.) using Heroicons
**Illustrations**: Simple, health-focused spot illustrations for empty states and onboarding (can use undraw.co placeholders with healthcare theme)

---

## Animations
Use sparingly and purposefully:
- Card hover: subtle lift (shadow increase) on dashboard cards
- Page transitions: Simple fade (200ms)
- Loading: Pulse animation on skeleton screens
- Success states: Brief checkmark animation (scale + fade)

**No**: Auto-playing animations, complex scroll effects, distracting motion

---

This design creates a professional, data-focused health application that prioritizes clarity, trust, and usability while maintaining visual appeal appropriate for a modern health tech platform.