# Study Quest

A small study-guide hub for my college classes: **https://loganmacmanus.github.io/study-quest/**

The home page lists one card per class. Each card opens that class's study guide with notes, a glossary, flashcards, practice quizzes, a timed test, XP and levels, and a leaderboard.

## Guides

| Guide | Address |
|---|---|
| CS 379 Ethical Hacking & Pen Testing (Final Exam) | [/study-quest/cs379-final/](https://loganmacmanus.github.io/study-quest/cs379-final/) |
| CS 379 Ethical Hacking & Pen Testing (Test 2) | [/study-quest/cs379-quest/](https://loganmacmanus.github.io/study-quest/cs379-quest/) |
| CR 370 Origins (Final Exam) | [/study-quest/cr370-final/](https://loganmacmanus.github.io/study-quest/cr370-final/) |
| CR 370 Origins (Test 3) | [/study-quest/cr370-quest/](https://loganmacmanus.github.io/study-quest/cr370-quest/) |
| SC 141 Astronomy (Final Exam) | [/study-quest/sc141-final/](https://loganmacmanus.github.io/study-quest/sc141-final/) |
| SC 141 Astronomy (Test 3) | [/study-quest/sc141-quest/](https://loganmacmanus.github.io/study-quest/sc141-quest/) |
| MA 224 Discrete Math (Final Exam) | [/study-quest/ma224-final/](https://loganmacmanus.github.io/study-quest/ma224-final/) |
| MA 224 Discrete Math (Test 3) | [/study-quest/ma224-quest/](https://loganmacmanus.github.io/study-quest/ma224-quest/) |
| SC 141 Star Quiz | [/study-quest/stars-quest/](https://loganmacmanus.github.io/study-quest/stars-quest/) |
| CS 131 Computer Hardware Foundations (CompTIA A+ Core 1) | [/study-quest/cs131-quest/](https://loganmacmanus.github.io/study-quest/cs131-quest/) |

Each guide has its own look (cyan HUD, parchment, deep space, chalkboard, red circuit board), light and dark modes and colour themes. One sign-in unlocks every guide.

**CS 131 Computer Hardware Foundations** covers CompTIA A+ Core 1, modules 1 to 10 (IT specialist basics, motherboards, system devices, hardware troubleshooting, networking hardware, addressing, network services, virtualization and cloud, mobile devices, printers). It has the lesson-review and module-quiz questions as written, mostly scenarios, including "Select two" and "Select three" questions where only the exact set of answers counts, plus every study note as a note and a flashcard.

**SC 141 Star Quiz** is a different kind of page: a star-identification practice tool on the real night sky over Pensacola, FL (or Sydney for the southern sky), for any date and time. Look around a 360° sky or a flat all-sky map, explore the constellations, stars, clusters and galaxies on the quiz list, then practise (tap the object, or name the highlighted one) or use Teacher mode, which turns the sky to an object the way the real quiz does. It has its own callsign and leaderboard (best Teacher round, accuracy, level and XP). The star positions are computed in the browser; the quiz list and its notes are private like the other guides' questions.

## Features

- Notes, glossary, flashcards, practice quizzes and a timed test with a choice of time limits.
- XP, levels, badges, a daily streak and a sortable leaderboard per guide with separate callsigns, ranked by an overall score.
- **Knowledge studied** on the hub and in each guide, with a per-chapter breakdown.
- Unfinished quizzes and tests resume where you left off, with End early and Restart buttons.
- Review of missed questions and weak spots, saved questions, search, and a printable cheat sheet.
- Extra study pages where a class has them (for example Verses with a verse quiz, and Planets) and a Proofs tab for MA 224, with readable math symbols (sums, powers, subscripts and a key to what each symbol means).
- A suggestion box and a "Report a problem" button on questions.
- An updates page with a notification bell, quiet hub music, a mute switch, an animations setting, and back up and restore of your progress to a file.
- Works from small phones to desktops. Study progress is saved on your device and synced to your account, so it follows you between devices.

## How it works

- Static site on GitHub Pages: plain HTML, CSS and JavaScript, with no frameworks, no trackers and self-hosted fonts.
- Sign-in uses a one-time email code through Supabase. New people are approved by the owner, and access lasts 30 days.
- The study questions and notes are **not** in this repository. They live in a private storage bucket that only approved, signed-in people can download.
- The leaderboard rules (one row per person per guide, best scores and XP only go up, XP and study time are rate-limited) are enforced by the database, not by the browser.

The key in `config.js` is Supabase's public "anon" key. It is meant to be public, and the database rules decide what it can do.

## Copyright

© 2026 Logan MacManus. All rights reserved. See the Terms page for what you may do with the site.
