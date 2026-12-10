# Stageshow source

Source: https://github.com/benjitaylor/skills/tree/299140fafd08df55a9c234e610c3f64af3f45531/stageshow
License: MIT, retained in LICENSE. Upstream notice retained in NOTICE.md.

Only the 24-file dependency closure required by Stage, Window, Text, Row, Card and Field is retained. No package dependency was added. Existing React, React DOM and Lucide dependencies are reused.

Local compatibility changes:
- kit/clock.ts: two narrowly scoped lint comments for the upstream recorder's dynamic browser/Date types.
- kit/stage.tsx: equivalent if/else statements replace two expression statements to satisfy the host lint rules.

The authored illustration lives in ../registration-demo. No unrelated product logos, example customer data, or product artwork ships with the retained kit.
