# Principles for Building Good Websites

A personal checklist distilled from UX research, design systems practice, and shipping real products.

---

## 1. Layout & Structure

- Use a **grid** (12-column or CSS Grid) — avoid arbitrary positioning.
- Maintain **consistent margins** — same padding on cards, sections, and pages.
- Limit line length to **45–75 characters** for body text.
- Group related items; separate unrelated ones with whitespace, not just lines.
- Sticky nav + clear page title = users always know where they are.

## 2. Visual Hierarchy

- **One primary action** per section (filled button); secondary actions are ghost/outline.
- Headlines: `text-2xl` or larger. Body: `text-sm` / `text-base`. Don't mix randomly.
- Use **color sparingly** — primary for actions, muted for supporting text.
- Icons should reinforce text, not replace it (except universally understood ones).

## 3. Typography

- Pick **one sans-serif** for UI, optionally one serif for editorial content.
- Use a **type scale** (e.g. 12 / 14 / 16 / 20 / 24 / 32) — no random `17px`.
- `leading-relaxed` for paragraphs; tighter leading for headings.
- Never use more than **two font families** on one page.

## 4. Color & Theme

- Define tokens: `background`, `foreground`, `muted`, `primary`, `destructive`.
- Check contrast ratios — **4.5:1** minimum for body text (WCAG AA).
- Dark mode isn't inverted light mode — reduce saturation, soften whites.
- Use `bg-muted` for secondary surfaces, not slightly different hex values.

## 5. Components & Consistency

- Reuse the same **Button**, **Card**, **Input** everywhere — no one-off styles.
- Corners: pick one radius system (`rounded-xl`, `rounded-2xl`) and apply consistently.
- Shadows: `shadow-sm` for cards, `shadow-md` for elevated elements — don't stack both.
- Empty states, loading states, and error states deserve the same care as happy paths.

## 6. Responsive Design

- Design **mobile first** — stack columns, full-width inputs, thumb-friendly tap targets (44px min).
- Tables → horizontal scroll or card layout on small screens.
- Test at 320px, 768px, 1024px, and 1440px.
- Hide sidebars behind drawers on mobile; don't just shrink them.

## 7. Performance

- Target **LCP < 2.5s**, **INP < 200ms**, **CLS < 0.1**.
- Lazy-load images below the fold; use `width`/`height` to prevent layout shift.
- Ship less JavaScript — question every client-side dependency.
- Prefer system fonts or self-hosted fonts with `font-display: swap`.

## 8. Accessibility

- Semantic HTML: `<nav>`, `<main>`, `<button>` vs `<div onClick>`.
- Every interactive element is **keyboard reachable** with visible focus rings.
- Images have `alt` text; decorative images use `alt=""`.
- Form inputs have associated `<label>` elements.
- Don't rely on color alone to convey state (add icons or text).

## 9. Content & Copy

- Write like you talk — short sentences, active voice.
- Headlines state the benefit, not the feature ("Ship faster" not "CI/CD pipeline").
- Microcopy matters: button labels, error messages, empty states.
- Cut ruthlessly — every word should earn its place.

## 10. Before You Ship

- [ ] Does the page work without JavaScript? (at least core content)
- [ ] Does it look good on mobile?
- [ ] Can you tab through every action?
- [ ] Are loading and error states handled?
- [ ] Would you be proud to show this to a senior designer?

---

*Last updated: August 2025*
