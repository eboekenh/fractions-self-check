# Product scope and acceptance criteria

Die Brüche-Show is a non-commercial, German-language, local-first self-check page for fraction homework in grade 6/7. It accompanies a printed worksheet with the same 16 tasks. This document describes the public page, not a hosted learning platform.

## Problem

Learners practise fractions alone at home and only find out in the next lesson whether their method was right. A wrong rule (for example adding the denominators) is then practised several times before anyone notices. Answer keys show *that* an answer is wrong but not *why*, and general learning apps do not use the tasks, wording and method from the lesson.

## Users

| User | Context | What matters to them |
| --- | --- | --- |
| **Learner** (primary), 11 to 13 years | Works alone at home on a phone, tablet or laptop, often in the evening. German may be a second language. | Quick yes/no, help that is easy to read, not feeling stupid, a reason to keep going. |
| **Tutor / teacher** | Prepares worksheets and follow-up lessons. | Same method and wording as in class; learners arrive with fewer fixed mistakes; easy to change tasks. |
| **Parent** | Wants to help but may not know the current method. | Child can check on their own; no account, no ads, no data collection. |

Core journey: read the explanation → solve on paper → type the result → get feedback → use a tip if stuck → finish the round → see what was understood → come back to the next round.

## User stories

| ID | Story |
| --- | --- |
| US-01 | As a learner, I want to know right away if my result is right, so that I do not practise a wrong method. |
| US-02 | As a learner, I want to know *why* an answer is wrong, so that I can fix my method and not only this task. |
| US-03 | As a learner, I want small hints before the full solution, so that I can still solve the task myself. |
| US-04 | As a learner, I want mistakes to feel like part of learning, so that I keep trying. |
| US-05 | As a learner, I want to see my progress and earn something, so that I want to finish all rounds. |
| US-06 | As a learner, I want to type a fraction like I write it on paper, so that entering the answer is not harder than the maths. |
| US-07 | As a parent, I want no login and no data collection, so that my child can use it safely. |
| US-08 | As a tutor, I want the page to look and explain like the worksheet, so that learners recognise the method. |

## Acceptance criteria and traceability

These are requirements for the current page. Test names refer to [tests/app.spec.js](../tests/app.spec.js).

| ID | Story | Acceptance criterion (given / when / then) | Evidence |
| --- | --- | --- | --- |
| AC-01 | US-01 | Given any of the 16 tasks, when the correct reduced answer is entered, then the task is marked solved with praise and solution path; all 16 together give 160 points. | *every task accepts its correct answer…*; *a first-try answer earns three stars…* |
| AC-02 | US-01, US-06 | Given a correct but unreduced fraction, when checked, then the learner is asked to reduce it and this is not counted as a mistake. An improper fraction is accepted and the mixed number is shown. | *an unreduced answer asks for reducing…*; *an improper fraction is accepted…* |
| AC-03 | US-02 | Given a typical wrong answer (denominators added, numerator not expanded, whole number not written as n/1, no reciprocal, first fraction flipped), when checked, then the message names that specific mistake and the input stays in the boxes. | *feedback on typical mistakes* (6 tests) |
| AC-04 | US-03 | Given a task, when tips are opened, then two levels of tips appear; the solution path is offered only after two wrong attempts; a task with shown solution earns no points and can be practised again. | *two tips can be opened…*; *after two mistakes the solution can be shown…* |
| AC-05 | US-04, US-05 | Given a solved task, then stars reflect first try (3) or with help (2); solving after a mistake adds a persistence bonus; a finished round shows a summary of what was understood; badges and surprises unlock at fixed point thresholds, and the finale unlocks once all 16 tasks are solved, whether or not help was used; a task solved with help can be repeated for three stars. | *a solved task after a mistake…*; *a finished round shows a summary…*; *reaching 30 points…*; *solving all 16 tasks unlocks the finale…*; *a task solved with help can be repeated…* |
| AC-06 | US-06 | Given the fraction input, then numerator and denominator have their own box, `a/b` typed in the top box is understood, whole numbers need only the top box, and empty, incomplete or zero-denominator input gets a hint without counting as a mistake. | *a fraction typed into the top box…*; *a whole-number answer…*; *empty or incomplete input…* |
| AC-07 | US-07 | Given a visit, then no names or personal data are shown or asked for, no requests go anywhere except the web font, progress stays in local storage and the page works when storage is blocked. | *contains no personal names…*; *progress survives a reload*; *still works when browser storage is blocked* |
| AC-08 | US-08 | Given each round, then explanation, four steps and an example are visible above the tasks, using the worksheet's colours and wording. | *shows the explanation and example of each round* |
| AC-09 | all | Given phone (375 px) and tablet (768 px) widths, there is no horizontal scrolling; the answer flow works with the keyboard; automated WCAG 2 A/AA checks find no violations. | *no horizontal scrolling…*; *keyboard*; *axe* |
| AC-10 | US-01 | Given several tasks in progress, when a tip or check is used on one task, then input and feedback on the other tasks stay unchanged. | *a tip or check on one task keeps…* |

## Design principles

- **Feedback first.** Immediate, explanatory feedback is the main learning mechanism; game elements support it.
- **Mastery over competition.** No leaderboard, no timer. Badges describe understanding and persistence.
- **Help that does not shortcut learning.** Tiered tips; the solution only after real attempts.
- **Kind language.** Every wrong answer starts with encouragement ("Versuchen gehört dazu").
- **Privacy by design.** No accounts, no names, no analytics, no backend.

## Out of scope

Accounts, teacher dashboards, sending results to the tutor, a "help" message to the tutor, server-side storage, analytics, adaptive task generation, other topics than the four fraction operations, languages other than German. These are not promises.

## Prioritized backlog

| Horizon | Priority | Item | Done when |
| --- | --- | --- | --- |
| Now | P1 | Release with traceable tests | AC-01 to AC-10 covered by automated tests that pass in CI; live page checked. |
| Next | P2 | Observe real use with one or two learners | Notes on where learners get stuck, which tips are used, whether the input is clear on a phone. |
| Next | P2 | More diagnosed mistakes | Add the mistakes that appear most often in real use. |
| Next | P3 | Printable result card | Learner can show the tutor which tasks were solved, without any data transfer. |
| Later | P3 | Second task set | New tasks for practising again without memorised answers. |

Success signals for a future evaluation: the learner finishes all four rounds without help from an adult, needs fewer corrections in the next lesson, and can name the rule behind a mistake. The page collects no usage data, so no adoption or learning outcome is claimed.
