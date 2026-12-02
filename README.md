# POC-000: Proof of Proof

> **Status:** Active Experiment · **Build Step:** None · **Dependencies:** Zero · **Scope Creep Tolerance:** Low

A self-referential, zero-dependency static web application that serves as a **Proof of Concept proving what a Proof of Concept actually is**—and why it is not a prototype, not an MVP, and definitely not a production roadmap in disguise.

- **Repository:** <https://github.com/msmith630/proof-of-proof>
- **Live Site (GitHub Pages):** <https://msmith630.github.io/proof-of-proof/>

---

## Meta-Hypothesis

> **Hypothesis (`POC-000`):** If we ship a lean, interactive, single-purpose static web artifact that teaches the discipline of a Proof of Concept—complete with explicit pass/fail criteria, scope boundaries, and a live verdict—and the site itself passes those exact criteria, then the artifact successfully proves the concept of a Proof of Concept.
>
> **Kill Criterion:** If explaining a Proof of Concept requires a Kubernetes cluster, a 400 MB `node_modules` folder, or a six-month steering committee, the experiment has failed.

---

## What's Inside (Interactive Sections)

1. **Self-Verifying Meta-Ledger**
   Audits `POC-000` in real time against canonical PoC criteria—single testable hypothesis, time-boxed scope, observable evidence, and zero premature productionizing—recording checks as you inspect the page.
2. **PoC vs Prototype vs MVP Taxonomy & Diagnostic**
   Untangles the three most frequently conflated engineering artifacts (*Feasibility* vs. *Usability* vs. *Market Viability*), paired with a quick interactive diagnostic to determine which one your team actually needs to build next.
3. **5-Step Hypothesis Lifecycle**
   Walks through the complete lifecycle of a disciplined experiment: framing a falsifiable hypothesis, defining success and kill thresholds, building the thinnest viable test, capturing objective evidence, and making a clean Go / Pivot / Kill call.
4. **Interactive PoC Charter & Scope-Creep Simulator**
   Lets you assemble a crisp one-page PoC charter—and then stress-test it against realistic stakeholder "just one tiny thing" requests to watch how unchecked scope transforms a 48-hour feasibility spike into an accidental multi-quarter platform rewrite.
5. **Historical PoC Archive**
   A curated field log of notable historical Proofs of Concept—from foundational computing demos to decisive technical spikes—highlighting the exact question each one set out to answer and the minimum artifact required to prove it.
6. **Meta-Verdict Stamp**
   Synthesizes your ledger checks and interactions into an official, inspectable stamp (`VALIDATED`, `INCONCLUSIVE`, or `SCOPE COMPROMISED`) rendered directly onto `POC-000`.

---

## Zero-Build Local Preview

True to PoC form, this project is plain HTML, CSS, and vanilla JavaScript. There is no build pipeline, no bundler, and nothing to install.

### Option 1: Open Directly
Open `index.html` directly in any modern browser.

### Option 2: Run a Local HTTP Server
From the repository root, start Python's built-in static file server:

```bash
python3 -m http.server 8000
```

Then navigate to `http://localhost:8000` in your browser.

---

## Project Structure

```text
proof-of-proof/
├── index.html                    # Semantic document structure and interactive sections
├── styles.css                    # Visual system, editorial layout, and responsive styling
├── app.js                        # Interactive diagnostics, simulator, ledger, and verdict logic
├── README.md                     # You are here (meta-documentation)
└── .github/
    └── workflows/
        └── pages.yml             # Automated GitHub Pages deployment workflow
```

---

## Deployment (GitHub Pages)

Deployment is automated with GitHub Actions in [`.github/workflows/pages.yml`](.github/workflows/pages.yml) using GitHub's official Pages actions:

- **Triggers:** Every push to `main`, plus manual runs via `workflow_dispatch`.
- **Pipeline:** Checks out the repository, configures GitHub Pages, uploads the static root (`.`) as a Pages artifact, and deploys it to the `github-pages` environment.
- **One-time repository setup:** Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions**.

Once enabled, every merge to `main` publishes the latest revision of `POC-000` directly to GitHub Pages—no build artifacts committed to Git, no manual uploads required.
