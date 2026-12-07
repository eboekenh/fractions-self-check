<div align="center">

# 🎤 Fractions Self-Check · Die Brüche-Show

**A friendly self-check page for fraction homework (grade 6/7, German curriculum).**
Learners solve on paper, type their result and get instant, kind feedback that points to the method, not just "wrong".

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-none-26715f)
[![Tests](https://github.com/eboekenh/fractions-self-check/actions/workflows/tests.yml/badge.svg)](https://github.com/eboekenh/fractions-self-check/actions/workflows/tests.yml)
![UI language](https://img.shields.io/badge/UI-Deutsch-0f527c)
![License: PolyForm Noncommercial](https://img.shields.io/badge/license-PolyForm%20Noncommercial-a96e27)

**▶ Live:** [eboekenh.github.io/fractions-self-check](https://eboekenh.github.io/fractions-self-check/)

![Die Brüche-Show overview](docs/screenshots/overview.png)

</div>

## Why I built it

I tutor maths for children in Berlin. Fractions are the topic where many of them lose confidence: four operations with four different rules, and one small slip (adding the denominators, flipping the wrong fraction) makes every following step wrong.

The usual homework loop does not help here. A learner works alone at home, does not know whether an answer is right, and finds out a week later in the next lesson. By then the wrong method has been practised several times. Parents often cannot help because they learned it differently or forgot it.

## The problem with existing options

| Option | What is missing for this learner |
| --- | --- |
| Printed worksheet | No feedback until the next lesson. |
| Answer key at the back | Shows *that* it is wrong, not *why*. Easy to copy. |
| Large learning apps | Generic exercises, not the tasks and method from our lesson. Accounts, ads or tracking. Often a competitive leaderboard. |
| Asking the tutor | Not available at 7 pm on a Tuesday. |

## What the learner needs

- **Know right away** whether the result is right, without waiting for the next lesson.
- **Understand the mistake**, in child-friendly German, close to the method we used in class.
- **Get help in small steps**: a nudge first, then a concrete first step, the full solution only after real attempts.
- **Feel safe to fail**: mistakes are part of learning, not a penalty.
- **See progress** and have a reason to come back, without comparing with others.
- **Privacy**: no login, no name, no data leaving the device.

These needs are written as user stories and acceptance criteria in [docs/PRODUCT.md](docs/PRODUCT.md).

## Features

| Area | What it does |
| --- | --- |
| **4 rounds, 16 tasks** | Gleichnamige Brüche 🍕, Ungleichnamige Brüche 🧩, Multiplizieren 🚀, Dividieren 🔄, each with the same explanation, steps and example as the printed worksheet. |
| **Fraction input** | One box above and one below a fraction bar. Typing `6/9` in the top box also works. Whole numbers need only the top box. |
| **Instant feedback** | Correct answers get confetti, a specific compliment and the full solution path. Unreduced answers get "Jetzt noch kürzen" and do not count as a mistake. |
| **Mistake diagnosis** | Recognises typical errors: adding denominators, not expanding the numerator, forgetting that 4 = 4/1, dividing without the reciprocal, flipping the first fraction. |
| **Step-by-step help** | Two tips per task. The solution path unlocks after two attempts; the task can then be practised again. |
| **Rewards** | Stars per task, 8 badges for understanding (not speed), three surprises unlocked with "Spotlight" points (30, 60, 90) and a finale for solving all 16 tasks, including two short melodies. A task solved with help can be repeated for three stars. A persistence badge rewards solving a task after a mistake. |
| **Round summary** | "Das kannst du schon richtig gut / Fast geschafft / Das üben wir noch", with what was understood. |

| Feedback on a mistake | Round summary and badges |
| --- | --- |
| ![Feedback](docs/screenshots/feedback.png) | ![Rewards](docs/screenshots/rewards.png) |

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Mobile view" width="280">
  <br><sub>Works on phones and tablets</sub>
</p>

## Design decisions

- **Feedback over game mechanics.** Immediate, explanatory feedback is the part with the strongest evidence for learning. Points and badges are the frame, not the goal.
- **Mastery, not competition.** No leaderboard and no timer. Badges name what was understood ("Kehrwert-Held") and reward persistence ("Dranbleiber").
- **Help that does not give the answer away.** Tips come in two levels and the solution path only after two real attempts, so the help button is not a shortcut.
- **Same look as the paper.** The page uses the colours, boxes and wording of the printed homework, so learners recognise the method from the lesson.
- **No personal data.** No names, no accounts, no analytics. Progress lives in the browser's `localStorage` only.

## Your data

- Progress is stored only in this browser (`localStorage`). Nothing is sent to a server, to this repository or to me.
- Other browsers or devices start fresh. Clearing site data resets the progress.
- If storage is blocked (for example in a private window), the page still works; progress is just not kept.
- The only external requests are the web font from Google Fonts.

## Make it your own

Everything lives in `index.html`.

| What | Where in `index.html` |
| --- | --- |
| Explanations, steps, examples | the `ROUNDS` array |
| Tasks, answers, tips, solution paths, praise | the `T` array |
| Badges and surprises | `BADGES` and `UNL` |
| Colours | CSS variables in `:root` and the `RC` array |
| Storage key | `K` (change it if you run several versions side by side) |

Fork the repository or download `index.html`, edit the tasks, open the file in a browser to check, then publish it with GitHub Pages.

## Tech

- One self-contained `index.html`: HTML, CSS and vanilla JavaScript. No framework, no build step.
- End-to-end and accessibility tests with [Playwright](https://playwright.dev) and [axe-core](https://github.com/dequelabs/axe-core), run on every push with GitHub Actions. Node.js is only needed for the tests.

## Tests

The tests open the page in a real browser and use it like a learner: they solve all 16 tasks, enter typical wrong answers, open tips and solution paths, check rewards, reload the page, block storage, test the keyboard and check the layout on phone and tablet widths.

```bash
npm ci
npx playwright install chromium
npm test
```

See the [test plan](docs/TEST_PLAN.md) and the [latest test execution](docs/TEST_EXECUTION.md).

## Deploy

**GitHub Pages:** Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.

## Project structure

```
.
├── index.html            # the complete app
├── tests/
│   └── app.spec.js       # end-to-end and accessibility tests (Playwright)
├── playwright.config.js
├── package.json          # test tooling only
├── .github/workflows/
│   └── tests.yml         # runs the tests on every push
├── docs/
│   ├── PRODUCT.md        # problem, users, stories, acceptance criteria, backlog
│   ├── TEST_PLAN.md
│   ├── TEST_EXECUTION.md
│   └── screenshots/
├── LICENSE
└── README.md
```

## Author

**Ecem Bökenheide**, engineer working at the intersection of engineering domain knowledge and applied AI, and maths tutor.
[LinkedIn](https://www.linkedin.com/in/ecemboekenheide/) · [GitHub](https://github.com/eboekenh)

## License

Free for personal and classroom use. Commercial use requires permission.
[PolyForm Noncommercial License 1.0.0](LICENSE)
