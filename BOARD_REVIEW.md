# Homepage identity preview

Local branch: `feat/khotwa-board-preview`.

Open http://127.0.0.1:3000/preview/ while the local server is running. This is a local review URL, not a shareable hosted link. Restart from this checkout with `npm run dev -- --hostname 127.0.0.1 --port 3000` if needed.

## Isolation

The redesign exists only at `/preview`. The original homepage `/`, registration page, API, schema, dependencies, production configuration and deployment workflow are unchanged. ClientLayout bypasses the original navigation/footer only for the preview route. Preview metadata requests no indexing; this is not access control.

No commit, push, pull request, merge or deployment was performed. Board approval is required before replacing the original homepage. The supplied palette and assets remain subject to final identity confirmation.

## Files

- `app/preview/page.tsx`: bilingual concept, navigation, benefits accordion, impact, stories, partner grid and registration links.
- `app/preview/preview.module.css`: scoped layout, typography, tokens, responsive styles and focus states.
- `app/preview/layout.tsx`: review title and noindex metadata.
- `components/ClientLayout.tsx`: preview-only navigation/footer bypass.
- `public/preview/brand/arabic.svg`, `english.svg`: byte-for-byte copies of supplied original logos.
- `public/preview/fonts/regular.woff2`, `medium.woff2`, `bold.woff2`: supplied Thmanyah Sans web fonts.
- `BOARD_REVIEW.md`: review notes and verification record.

## Verification

- `npm ci`: completed; no dependency or lockfile changes.
- `npx --no-install tsc --noEmit`: passed.
- `npm run lint`: passed, no warnings/errors. Next.js reports the lint command is deprecated, separately from lint findings.
- `npm run build`: compiles, but the existing registration API requires Supabase environment values during page-data collection.
- Full production build passed with process-local non-secret placeholders: `SUPABASE_URL=https://preview.invalid SUPABASE_SECRET_KEY=local-preview-placeholder npm run build`. No environment file was created and no database connection/submission was made. Existing Google Font downloads required network access.
- Browser checked Arabic RTL and English LTR. Document scroll width equals viewport width at 360, 768, 1024 and 1440px in each language. Visual inspection also included 390px mobile and 760px tablet.
- Language switch, expandable benefits, mobile menu, Escape close/focus return and home anchor checked.
- Preview registration link loads the original first registration step; original logo return loads the original homepage. No registration was submitted.
- `git diff --check`: passed. Explicit diff checks confirm no changes to original homepage, registration, API, root layout/global CSS, dependency manifests, Next config or deployment workflows.

## Limitations before replacement

- Existing photographs contain earlier branding and have limited resolution. Replace with approved clean originals when available.
- Existing partner images are low resolution; labels use numbered descriptions until names can be verified.
- Published metrics and testimonials are reused from existing content, not independently verified as current.
- New hero and supporting copy are draft editorial text for review.
- The supplied skill's companion scripts/data were unavailable; written skill guidance was applied without claiming database recommendations.
- Dependency installation reported 15 vulnerabilities in the existing dependency tree. Dependencies were not upgraded as part of this visual preview.
- Real backend integration and full registration submission were intentionally not exercised.
- GitHub connector reports read-only access. Publication of a review branch/PR needs writable access or a fork after authorization.

## Second visual direction

Following the user's reference and feedback, the preview uses a pure white (#FFFFFF) main surface, photographic hero, layered experience and photo labels, a three-part exploration composition, lighter benefit panel, staggered testimonial panels, and a navy closing banner. Pure white is an explicit user-requested addition; the existing brand accent colors and supplied logos/fonts remain unchanged. No new dependency or asset generation was needed.

Files revised in this pass: `app/preview/page.tsx`, `app/preview/preview.module.css`, and this review record. Original application files remain unchanged from the first preview integration.

Lint, TypeScript and whitespace checks pass. Browser checks confirmed white computed background and no page overflow at 360/768/1024/1440px in both languages. A stale hot-reload removeChild error was observed during development. The clean production build passed; the local production preview was rechecked with menu open/Escape close, accordion expansion and language switching, with no browser errors. All 14 partner images loaded successfully. The local server now runs the production preview with npm run start, so edits require a rebuild and restart (or switching back to npm run dev).

## Reference-matched composition

The third pass follows the supplied screenshot's sequence and geometry: centered floating navigation pill; full-width image hero with lower headline, opposite CTA and upper metric card; compact partner strip; image and overlapping metric panel beside heading and small insight cards; pale services panel with accordion and inset photo metric; four-card editorial grid; centered three-column case-study composition; split testimonial panel with working previous/next controls; photographic closing banner; oversized original-logo footer.

Changed in this pass: `app/preview/page.tsx`, `app/preview/preview.module.css`, `public/preview/fonts/serif-display.woff2`, and this record. The additional font is supplied Thmanyah Serif Display, used for English editorial headings. Arabic remains Thmanyah Sans. Mini bars are decorative illustrations, not historical measurements. Existing metric values remain from the original site.

Validation: TypeScript, lint, full production build with process-local placeholders, and git diff whitespace checks pass. Both language layouts checked at 360/390/768/1024/1440px with no document overflow. Menu/Escape and testimonial switching verified in the browser, with no browser errors. Original homepage, registration, API, global styles, manifests and production settings remain unchanged. No commit, push or deployment performed.

The screenshot is the visual reference; this is not a pixel-identical reproduction because Khotwa's approved brand, Arabic content and existing workplace images are retained. Several image areas reuse the two available photos. Final board approval and clean original photography are still outstanding.

## Stageshow enhancement

Used the complete MIT-licensed Stageshow skill supplied at https://github.com/benjitaylor/skills/tree/main/stageshow, source commit 299140fafd08df55a9c234e610c3f64af3f45531. Added a static illustration of the existing registration flow, adapted from static-card. It uses the kit's Stage/Window/Text/Row/Card/Field components, Khotwa tokens and Thmanyah Sans, a separate compact layout and clearly labeled sample academic details. It has no live backend or submission behavior.

Also simplified the hero metric, removed fake avatar circles and decorative trend bars, improved opaque layered surfaces and number hierarchy, and enlarged testimonial buttons to 44px.

Changes: app/preview/page.tsx; app/preview/preview.module.css; components/preview/registration-demo/index.tsx, registration.css, REHEARSAL.md; the 24 required source files under components/preview/stageshow/kit; license, notice and provenance under components/preview/stageshow; this review record. No packages added. Preview first-load JavaScript increased from about 125KB to 147KB.

Validation: TypeScript, lint, full build with process-local dummy Supabase values, git diff checks and upstream CSS namespace check pass. Manual visual checks include Arabic desktop/mobile and field crop measurements at 360/390/768/1440px. Independent visual review found no material issues. Automated film gate was not run because browser interaction is restricted to CUA; no gate pass is claimed. The illustration is static and has no animation loop. Details are in the component's REHEARSAL.md.

The original homepage, registration logic, backend, dependencies and production settings remain unchanged. Nothing committed, pushed or deployed.

## Simplification after congestion feedback

The active homepage preview no longer imports or renders the Stageshow demonstration. The prior demo and licensed source remain as unused review artifacts; they are not included in the preview's active component tree.

Removed: floating hero metric, chart/photo satellite, small quote/stat pair, secondary case-study section, fourth skills tile, decorative orbit/oversized arrow, testimonial metric, closing metric, oversized footer wordmark. The active flow now consists of hero, compact partner strip, introduction, benefits, three exploration cards, one testimonial surface and closing invitation. Existing navigation, bilingual switching, all six benefits and both original testimonials remain accessible. Registration remains linked to the unchanged original route.

Files changed: app/preview/page.tsx, app/preview/preview.module.css and this record. No backend, production or dependency changes. No commit/push/deployment.

Simplified-version checks: TypeScript, lint, build and diff whitespace checks pass. Browser checked Arabic/English at 360/390/768/1440px without document overflow; menu/Escape, language switching and testimonial controls work, with no browser errors. The active page contains zero Stageshow stages. First-load JavaScript dropped from about 147KB to 124KB. Build used process-local placeholder values, with no environment-file changes or database requests.

## Pointer and state animations

Changed app/preview/page.tsx and app/preview/preview.module.css. Added pointer-only control lift, arrow movement, photo zoom, navigation underlines and subtle card lift. Added interruptible menu/accordion grid expansion, retained menu/plus icon transitions, language-copy fades, and native Web Animations API testimonial fade/height transitions. No library or dependency added. No automatic loop or scroll-reveal animation introduced.

Closed menu and benefit panels are inert and aria-hidden while their visual exit completes. Keyboard focus/Escape behavior is retained. Reduced-motion CSS suppresses animated transitions/hover displacement, and the JS checks the preference before starting motion and cancels active animations if the preference changes.

Checks: TypeScript/lint/build passed; no console errors. Browser confirmed actual hover scale (menu 1.06, photo about 1.035), testimonial opacity/translation during entry and opacity 1 after settling, menu and closed-panel heights returning to zero, rapid testimonial/menu changes, mobile 390px with no page overflow, and Arabic/English switching. The reduced-motion branches were inspected in code; OS/browser preference emulation was not exercised. Original homepage, registration, backend, dependencies and production configuration have no diff. Nothing committed, pushed or deployed.

## More prominent participant reviews

Changed only app/preview/preview.module.css and this record. Reviews now use a navy surface with pale text, orange quote/accent rule, larger quote typography, stronger name/role hierarchy and high-contrast 44px controls. Intro heading uses the approved orange accent. No new content, claims, dependencies or visual clutter added. Existing testimonial switching, motion and reduced-motion behavior are retained.

Review-styling checks: TypeScript, lint, production build with local placeholders and diff checks pass. Desktop visual inspection and both review texts on 390px mobile checked; Arabic/English retain full page width without horizontal overflow, switching works, no browser errors. Original homepage/registration/API/configuration remain untouched. No commit/push/deployment.

## Unified controls and menu proportions

Changed app/preview/page.tsx and app/preview/preview.module.css. Hero and closing registration CTAs now share 224x56px geometry, 36px arrow circles, identical padding/type and a common orange-hover treatment. Interactive controls/menu rows use approved orange feedback, and preview text selection uses #F24E24 with navy text.

Navigation is a solid-white panel with a 64px header, 44px menu control, balanced 54–56px link rows and a 420ms opening/closing transition. Icon rotation/scale is removed in favor of a quiet 260ms crossfade. The desktop links become inert and hidden while the expanded list is open, avoiding duplicate navigation. All changes remain in the isolated preview; original application and production settings are untouched.

Final checks: both CTAs measure exactly 224x56px in Arabic and English, with 36px icons and no internal overflow. Preview text selection computes to rgb(242,78,36). Menu hover computes to the same orange; header is opaque white; rows are 56px on desktop, 54px on mobile. Expanded menu hides duplicate desktop links; Escape closes it and restores inert state. No document overflow at 360/390/768/1440px in the English pass; Arabic mobile checked too. No browser errors. TypeScript, lint, production build with local dummy values and git diff checks pass. No commit, push or deployment.

## Larger moving partner logos

Changed app/preview/page.tsx and app/preview/preview.module.css. Original logo files are unchanged; display slots increased to 144x80px on desktop and 112x64px on mobile. A 100-second linear loop moves two identical groups by exactly one group width, with matching end gaps. The duplicate is aria-hidden and has empty alt text.

Hover or keyboard focus pauses the track; an explicit pause/resume control supports persistent stopping. Reduced-motion CSS removes animation and the duplicate group, hides the unnecessary pause control, and leaves a horizontally scrollable original list. No dependency, backend, configuration or production change.

## Banner alignment and softer benefit highlights

Changed only preview.module.css in this follow-up. Closing CTA aligns to the bottom of the desktop banner text group; mobile keeps its existing stacked position. Benefit-row hover returns to a light white surface with orange text instead of solid orange fill. Selected text now uses white ink on the approved orange background. The larger moving partner strip from the preceding request is retained.

Verified: closing CTA and heading bottom coordinates match on desktop; selection computes to white on rgb(242,78,36); benefit hover computes to rgba(255,255,255,0.7) with orange text. Logos compute to 144x80px desktop and 112x64px mobile. Two groups have matching 2688px desktop widths, with a 5376px track; the viewport is LTR even inside the Arabic page so the left-moving loop stays correctly anchored. Transform advances over time; pause/resume works. Mobile 390px has no page overflow. No browser errors. TypeScript, lint, production build and diff checks pass. Reduced-motion fallback is implemented but preference emulation/full 100-second seam playback were not exercised. Nothing committed, pushed or deployed.

## Two-audience homepage revision — 16 November 2026

- Replaced the low-resolution hero photograph with a typography-led white opening and a code-native geometric composition using the approved navy, orange, sky, and white. Approved logos remain unchanged.
- Navigation, hero actions, audience sections, and closing actions now distinguish students and companies. New `app/preview/audience-paths.tsx` contains separate expandable student-interest and company-collaboration forms; `app/preview/page.tsx` and `app/preview/preview.module.css` contain the homepage changes.
- Both forms are explicitly review-only: native required/email validation and a local completion message, no network request or persistence. Student form retains a link to existing `/register`. User selected a dedicated company enquiry database as the eventual destination; no schema, backend, authentication, environment, or production changes made.
- Verified both form completion paths with synthetic data and empty-company required-field validation; verified Arabic/English switching and 390px no-horizontal-overflow behavior. Desktop checked at 1280px and 1000px. Browser error log empty. TypeScript, lint, production build with process-local placeholders, and whitespace diff checks pass.
- Screenshot: `/Users/taher/Documents/ChatGPT/Khotwa/two-audience-homepage.jpg`. Company data model, production form wiring, spam protection and operational handling remain for approval and implementation before launch. Existing student registration logic is unchanged.
- Nothing committed, pushed, merged, or deployed. Work remains on `feat/khotwa-board-preview`.

## Requested Taste Skill + Awesome DESIGN.md pass — 16 November 2026

Applied Taste Skill 2.5.1 at source commit `f6b76575f949707b4e3c37cd86cb44b0b98643e8`, using the Runway reference in Awesome DESIGN.md for photo-led editorial composition. Awesome DESIGN.md is a reference collection, not a second installable skill. Applied guidance directly to the existing application; no global skill install, new packages, hook installation, branding replacement or static-export configuration.

Files changed in this pass:
- `app/preview/page.tsx`: category-first hero copy and week fact; consistent audience action labels; language annotation; simpler about/review headings; removed redundant journey cards and photo caption. Existing assets, benefit accordion, moving partner strip and manual testimonial controls remain.
- `app/preview/audience-paths.tsx`: clearer student/company content; consistent form layout; explicit field IDs; inline required/email errors linked with aria-describedby; first-invalid-field focus; independent completion statuses; no submissions or persistence.
- `app/preview/preview.module.css`: unified spacing/radius, more legible body/metadata text, photo contrast, wider navigation, responsive action sizing, sub-second hero entrance, hover/press/focus refinements. Reduced-motion handling preserved.
- `app/preview/DESIGN.md`: Khotwa-specific design system, source links, facts/voice, plan, deliberate adaptations and scope boundaries.
- `BOARD_REVIEW.md`: this record.

Validation: TypeScript and production build (including lint/types) pass. `git diff --check` passes. Arabic and English tested at 1440, 1024, 768, 390 and 320px without horizontal overflow. At 320px both hero actions end within the checked 700px viewport after the spacing correction. Images load. Student empty/invalid-email errors, first-invalid focus, corrected completion, company completion and independent statuses verified with synthetic data; company mobile-menu anchor closes the menu and changes to #companies. Browser error log empty. Native layout and screenshots inspected. Reduced-motion preference was not emulated; fallback code reviewed.

Taste static copy lint ran against the browser-rendered English page: **0 FAIL, 1 WARN**, the original participant testimonial's exclamation marks. Original testimonial wording is deliberately preserved. No invented facts, names, contacts or stock photographs. Existing image quality remains a source-asset limitation.

**Taste standalone gate/layout/performance runners: NOT RUN.** This host requires browser control through CUA, while those scripts launch their own Chrome. CUA responsive/form/navigation checks and the app's automated checks were used instead; no claim of GATE: PASS or formal performance audit. No skill checker waivers created. Branding, the user-requested hero photo, logo motion without pause, manual reviews, accordion, review banner and non-submitting form notices take precedence over conflicting generic reference rules. See the preview DESIGN.md for the adaptation rationale.

Hero screenshot: `/Users/taher/Documents/ChatGPT/Khotwa/taste-refined-hero.jpg`. Forms remain review-only; dedicated company enquiry database wiring is pending board review. Root homepage, existing registration/API, dependencies, secrets and production configuration remain unchanged. Nothing committed, pushed, merged or deployed.

## Separate registration destinations + photo-led audience panels — 16 November 2026

User requested external form websites, then instructed us to use the previous forms for now. No external form URLs were supplied. Student CTAs therefore navigate to existing `/register`; company CTAs navigate to a separate review form page at `/preview/forms/company`. No forms remain inside the homepage (browser-confirmed document.forms.length = 0). Do not describe these temporary destinations as external domains. Existing student registration/API remain unchanged; company form is still non-submitting and explicitly marked review-only. Dedicated company database connection remains pending.

Changed files in this pass: `app/preview/audience-paths.tsx` (photo-led panels, shorter copy, direct registration links), `app/preview/page.tsx` (hero/header/menu/closing registration destinations), `app/preview/company-form.tsx` (moved previous company review form), `app/preview/forms/company/page.tsx` (dedicated route), `app/preview/preview.module.css` (panels and standalone form styling), `components/ClientLayout.tsx` (suppress original site chrome for nested preview routes only), `app/preview/DESIGN.md`, and this review record.

Verified: TypeScript, lint, production build and whitespace check pass. Desktop panels inspected at 1000px; 390px Arabic/English homepage and company form have no horizontal overflow. Company page required-field errors (seven), first-invalid-field focus, valid completion with synthetic data, language toggle and back link work. Student CTA opens the original four-step registration page; no real registration submitted. Original routes/backend/config/dependencies unchanged. Screenshot: `/Users/taher/Documents/ChatGPT/Khotwa/audience-photo-paths.jpg`.

Nothing committed, pushed, merged or deployed. Forms can be replaced with external URLs when provided.


## newwebsite branch preparation — 10 December 2026

User authorized committing and pushing the reviewed work to KhotwaInitiative/khotwawebsitevercel on a new branch named newwebsite. This branch is based on that repository’s main commit 2060b5c39231dc224a4cdc0a448a3018d14057c7, preserving its newer registration, API, dependencies and configuration. Only the isolated preview, its assets/review components/docs, and preview-specific layout bypass are added. Preview image references use this repository’s existing /image/1.jpg and /image/2.jpg. Original local design branch is unchanged. Homepage remains at /preview; production / is not replaced. No merge or deployment is part of this operation.
