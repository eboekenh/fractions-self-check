# Test plan

Scope: public static page, German UI, fresh browser profiles, no personal data.

## Automated checks

Run from the repository root:

```bash
npm ci
npx playwright install chromium
npm test
```

The [Playwright suite](../tests/app.spec.js) runs through [GitHub Actions](https://github.com/eboekenh/fractions-self-check/actions/workflows/tests.yml) on pushes to `main` and on pull requests (Node 22, Chromium). Each test starts with an empty profile.

| Area | What is tested |
| --- | --- |
| Start | Page loads in German without errors; every round shows explanation, steps and example; no personal names; no requests except the web font. |
| Answer checking | All 16 answers accepted (160 points, all surprises); first try = 3 stars; unreduced answer asks to reduce without penalty; `a/b` typed in one box; whole-number answer; improper fraction with mixed-number hint; empty, incomplete and zero-denominator input. |
| Mistake diagnosis | Six typical wrong answers get their specific explanation and the input stays in the boxes. |
| Help | Two tip levels; tip lowers reward to 2 stars; persistence bonus; solution path only after two mistakes, then "Nochmal üben". |
| Several tasks | A tip or check on one task does not reset input or feedback on the others. |
| Rewards and progress | Finale unlocks after all 16 tasks even with tips and mistakes; a task solved with help can be repeated for 3 stars; round summary and badge; first surprise at 30 points with toast; progress survives reload; reset needs a second tap. |
| Robustness and accessibility | Works with blocked storage; no horizontal scrolling at 375 and 768 px in all rounds; keyboard-only answer flow; axe WCAG 2 A/AA scan. The axe scan does not certify full accessibility. |

Acceptance criteria and their tests are mapped in [PRODUCT.md](PRODUCT.md).

## Manual release checklist (template)

Run on the live GitHub Pages URL. Record device, browser, date, commit and result. Do not mark PASS until executed.

| ID | Scenario | Expected | Status |
| --- | --- | --- | --- |
| M01 | Open on a real phone, solve one task per round | Number keyboard opens, boxes are easy to tap, confetti and praise appear | — |
| M02 | Enter a typical mistake in round 2 and 4 | Specific, child-friendly explanation | — |
| M03 | Reach 70 points and press "Abspielen" | Melody plays (after a tap, as browsers require) | — |
| M04 | Close and reopen the browser | Progress is still there | — |
| M05 | Open in a private window | Page works; progress is not kept | — |
| M06 | Compare the served HTML with `index.html` on `main` | Identical | — |
| M07 | Watch one learner use it (with consent of the parents) | Note where they hesitate; no personal data recorded | — |

## Release gate

Any failing automated test blocks a release. New tests and documentation are not proof that the live page works; record manual results in [TEST_EXECUTION.md](TEST_EXECUTION.md).
