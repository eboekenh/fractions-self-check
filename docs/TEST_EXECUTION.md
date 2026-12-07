# Test execution report — 2026-12-07

## Automated regression

- [App revision d97e013](https://github.com/eboekenh/fractions-self-check/commit/d97e013), [CI run 47720699811](https://github.com/eboekenh/fractions-self-check/actions/runs/47720699811).
- **32 passed, 0 failed** (26.3 s, Chromium, Node 22). Runs against a local server, not the hosted URL. Sound output itself is not checked automatically.
- GitHub Pages deployment of the same revision succeeded; the live page loads with the expected title.

## Findings fixed during testing

| Finding | Found by | Fix | Regression test |
| --- | --- | --- | --- |
| Using a tip or checking one task reset the typed input and feedback of all other tasks in the round. | Screenshot review for the README | Only the changed task card is redrawn. | *a tip or check on one task keeps the input and feedback of the others* |
| Round labels and the example heading had too little colour contrast (3.5 to 3.8 : 1). | axe WCAG 2 AA scan | Darker round colours (at least 4.5 : 1). | *has no automatically detectable WCAG 2 A/AA violations* |
| The star rating used `aria-label` on an element without a role. | axe | `role="img"` with "x von 3 Sternen". | same |
| Solving all 16 tasks correctly did not unlock the last surprise ("Finale-Fanfare", 150 points) when tips or a second attempt were used, for example 140 points after 5 tips. Reported by a user who solved every task. | User report, reproduced with a test | The finale now unlocks when all 16 tasks are solved; point thresholds lowered to 30 / 60 / 90; tasks solved with help offer "Nochmal für 3 Sterne". | *solving all 16 tasks unlocks the finale even when tips and mistakes were used*; *a task solved with help can be repeated for three stars* |
| Using the common denominator without expanding the numerator (5/6 − 1/4 → 4/12) was not recognised as a typical mistake. | Mistake diagnosis test | Diagnosis also checks the least common denominator. | *task 7: 4/12 is explained* |

## Manual checks

The manual checklist in [TEST_PLAN.md](TEST_PLAN.md) (real phone, audio, private window, live page) has not been executed yet. This report does not claim that the live page has been verified on real devices.
