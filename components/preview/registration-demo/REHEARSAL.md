# Rehearsal: Khotwa registration still

Gold: stageshow/examples/static-card, upstream commit 299140fafd08df55a9c234e610c3f64af3f45531. Rendered and captured at wide and 390px before adaptation. Kept the 400px focal window, off-edge crop, subordinate sidebar and foreground satellite. Replaced accounting content with the existing four-step registration flow and sample academic details. A separate 318px compact layout narrows the sidebar and main pane instead of shrinking the desktop design.

Plan: a still illustration inside the homepage purpose panel. Focal object: the academic-information form. Payoff: a readable selected step, 02 / 04. No cursor, autoplay, submission, live data, notifications or animated state changes. Non-interactive illustration is hidden from assistive navigation; the figure has a descriptive label and visible sample-data caption.

Captured: light look, Thmanyah Sans, Arabic RTL; wide and 390px browser screenshots. DOM geometry checked at 360/390/768/1440px: all three fields fit within the stage crop, no document overflow. Field text is 13 design pixels; the compact frame is 318px and remains readable at the narrow host. Gold and scene screenshots are in the parent Khotwa workspace, named stageshow-gold-* and stageshow-khotwa-*.

Gate: NOT RUN. This session requires computer/browser interactions through CUA, so the supplied standalone Playwright film/layout scripts were not used. No automated "rehearsal passed" result is claimed. The scene is static; loops, motion states and animation seams are not shipped. Manual browser inspection substitutes only for visual checks, not the missing automated gate.

CSS namespace check: upstream class-clash.mjs reports no overlapping namespaces for the authored scene stylesheet. Host typecheck/lint checks run separately. Reduced-motion users see the same static frame; no animation was added.

Assumptions: sample university, major and graduation year are illustrative. The layout represents the existing registration page, not a new dashboard. No registration backend is used.

Not checked: automated film gate, animated playback, physical-device touch, production registration submission.

Fresh-eye review: independent reviewer inspected all four gold/scene frames and enlarged wide crops. No material findings. The form fields and step count remain whole; the layered crop and restrained material are retained. Difference from gold: three meaningful academic fields replace a customer list. The reviewer could not verify automated film gates, states, exact font measurements or 4x icon fidelity.

Production build: passed with process-local non-secret Supabase placeholders. Preview first-load JavaScript is approximately 147KB (previously 125KB); no dependencies or lockfile changes.
