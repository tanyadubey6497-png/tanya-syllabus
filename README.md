# B.Sc. Fashion Design — Curriculum Explorer

An interactive, single-page site built from the official **B.Sc. (Fashion Design) CBCS course curriculum** at **Invertis University** (Session 2020–21). Instead of a static PDF, the six semesters are presented as six "collections" you can browse, with credit charts and a course-by-course breakdown of objectives, units and outcomes.

**[Open `index.html` in a browser to view it](./index.html)** — no build step, no server required.

## What's inside

- **Hero + programme stats** — vision, mission, and headline numbers (semesters, courses, credits, outcomes).
- **Programme outcomes** — the 9 PO cards from the curriculum.
- **Six collections (semesters)** — a tabbed explorer. Each tab shows:
  - Lecture / Tutorial / Practical hours and total credits
  - A category-credit donut chart (Core, Ability Enhancement, Skill Enhancement, Generic Elective, Discipline Specific Elective)
  - A course list — click any course to open a detail drawer with its objectives, unit-wise syllabus, and outcomes
- **Programme dashboard** — credits per semester, category weight across the whole programme, and lecture-vs-practical hours, plus a running credit total.

## Tech

Plain HTML/CSS/JS. Charts via [Chart.js](https://www.chartjs.org/) (loaded from a CDN). All curriculum data lives in [`js/data.js`](./js/data.js) as a single JSON-like object (`SYLLABUS`), generated from the source PDF — edit that file to correct or extend any course entry.

```
site/
├── index.html        # markup + section structure
├── css/style.css      # design system (tokens, layout, components)
├── js/data.js         # curriculum data (semesters, courses, outcomes)
├── js/app.js          # rendering + interactivity + charts
└── README.md
```

## Deploying to GitHub Pages

1. Push this folder to a new GitHub repository.
2. In the repo settings, open **Pages**, set the source branch to `main` (or wherever you pushed) and the folder to `/ (root)`.
3. Your site will be live at `https://<username>.github.io/<repo-name>/`.

## Editing the curriculum data

Open `js/data.js`. Each semester object looks like:

```js
{
  "num": 1, "roman": "I", "year": 1, "label": "Semester I",
  "courses": [
    { "code": "BFD101", "title": "History of Fashion-I", "category": "CC",
      "L": 4, "T": 0, "P": 0, "credit": 4,
      "objectives": "...", "units": ["Unit I: ...", "Unit II: ..."], "outcomes": "..." }
  ],
  "totals": { "L": 8, "T": 3, "P": 18, "credit": 20 }
}
```

Add, remove, or edit courses directly here — the page re-renders everything from this file, so no other changes are needed.

## Notes on the source data

Some elective groups in the original PDF share one credit line across multiple course titles (e.g. Photography/Photo Editing, or Surface Ornamentation/World Famous Paintings/Textiles under one GE/DSE slot). These are kept together as a single row, matching how the official evaluation scheme lists them.
