# StudyFlow (YPT Clone)

## Current State
A study tracker app with:
- Top navbar navigation (Dashboard, Subjects, Logs, Analytics)
- Blue (#4f8ef7) primary color scheme
- Timer on dashboard with KPI cards
- Weekly line chart and subject donut chart
- Sessions sidebar, streak heatmap, achievements
- Subjects page, Logs page, Analytics page

## Requested Changes (Diff)

### Add
- D-Day countdown feature: users can set exam/goal dates and see countdown
- Subject cards on home screen each with individual start-timer button (like YPT's subject-wise timer)
- Bottom navigation bar (mobile-first, YPT-style)
- Flame orange color theme matching YPT's brand (#FF6B35 style)
- Large centered timer display on home (YPT-style focal point)
- Today's total study time in large text at top of home screen
- Study streak displayed prominently on home (flame icon + number)
- Rank-style display for leaderboard section on home

### Modify
- Color scheme: switch from blue to orange/flame (YPT primary color)
- Top navbar -> bottom tab bar (Home, Timer/Subjects, Stats, Profile)
- Dashboard layout: more mobile-app-like, YPT-inspired layout
- Timer: make it huge and centered (like YPT main timer screen)
- Background: darker, near-black (#0A0A0A style) matching YPT's dark theme
- Index.css: update OKLCH tokens to orange/flame palette
- Fonts: Satoshi for clean YPT-like feel

### Remove
- Top horizontal navbar
- Blue color references

## Implementation Plan
1. Update index.css with dark near-black background and orange/flame primary OKLCH tokens
2. Replace Navbar.tsx with a bottom tab bar (Home, Subjects, Logs, Stats)
3. Redesign Dashboard.tsx: large today's time header, large centered timer, subject list with individual start buttons, D-Day section, streak display
4. Add D-Day feature to SubjectsPage or a dedicated Goals section
5. Update AnalyticsPage with orange chart colors
6. Keep all backend integration hooks intact
