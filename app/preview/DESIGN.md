# Khotwa preview design system

Service / educational initiative: university job shadowing, serving students and collaborating companies.

## Sources and precedence

- [Taste Skill 2.5.1](https://github.com/leonxlnx/taste-skill/blob/f6b76575f949707b4e3c37cd86cb44b0b98643e8/skills/taste-skill/SKILL.md): clear category-first copy, factual claims, consistent geometry, restrained hero entrance, hover/press feedback, visible labels, inline errors, responsive review.
- [Awesome DESIGN.md — Runway reference](https://github.com/voltagent/awesome-design-md/blob/main/design-md/runwayml/DESIGN.md): photo-led editorial composition, flat surfaces, deliberate whitespace, hierarchy through scale, limited visual chrome. Read on 16 November 2026. This is a reference collection, not an executable skill.
- Khotwa's user-approved identity and session instructions govern all adaptations. References supply principles, never replacement branding.

## Voice and facts

Direct educational Arabic, with plain English equivalents. Name job shadowing immediately, explain what a student observes and what a company contributes. Existing site supplies the one-week duration, original photos, partner logos and testimonials. No invented impact figures, portraits, partners or promises.

## Visual rules

- Thmanyah exclusively: existing local sans files for UI and Arabic; approved Thmanyah editorial face for English display text.
- White page; navy #0C263B ink and dark surfaces; orange #F24E24 interaction accent; sky #ABCFE0 and pale #EEF0F4 secondary surfaces. Keep logos unchanged.
- 24 / 32 / 40 / 64 / 104px spacing rhythm; one 20px panel radius. Pill action controls and 44px circular utility controls preserve the user's earlier direction.
- Hero: original supplied photograph, category-first live text, one factual week reference, two audience actions. Dark overlay supports readability; no replacement stock image.
- Audience section: two photo-led panels, student light and company navy, with shorter copy and registration links. No forms on the homepage.
- About explains the actual experience; benefits remain an accordion; stories retain original source text and manual switching. Remove the redundant three-card journey section.
- Footer and closing repeat both paths. White remains the primary page background.

## Motion and access

One hero entrance under a second, visible resting state, no scroll-jacking or repeated section reveals. Controls respond to hover, focus and press. Reduced-motion preference disables decorative movement. Retain the specifically requested slow partner motion and directional arrows, with no pause control or hover pause.

Explicit labels, 48px fields, inline required/email error text, aria-invalid / aria-describedby, first invalid field focus, independent form statuses, 44px utility controls, semantic navigation and direction-aware arrows.

## Scope and deliberate adaptations

This is an existing Next.js application. Reuse its framework, local fonts, assets, components and interactions; do not install the reference kit's global CSS, scripts, fonts or dependencies. Keep /preview isolated. No root-layout or production configuration changes; do not follow the skill's static-export instruction. Preserve the user's restored hero, moving logos, manual reviews and benefit accordion rather than replace them to satisfy reference-specific rules. The board-review banner and non-submitting form notices remain deliberately visible. Do not invent working submission behavior: student registration uses the existing /register page unchanged; the company review form lives separately at /preview/forms/company. Company enquiries are intended for a dedicated database after board review, with no schema or API implemented here.

Host browser tooling governs visual QA. Taste Skill's standalone Chrome runner and finish gate are not used because this session requires browser interaction through CUA. Static copy lint and existing application checks supplement CUA checks; no claim of a Taste gate pass.

## Review plan

Hero: understand the initiative and choose student/company. Audience section: understand each role and navigate to its form page. Partners: existing evidence. About: the week's experience. Benefits: existing goals. Reviews: original participant accounts. Close and footer: both audience paths and existing contact.

Test Arabic RTL and English LTR, desktop/tablet/mobile widths including 320px, menu and anchors, both form error/completion paths, existing student registration link, build/type/lint checks. No commits, push or deployment before board approval.
