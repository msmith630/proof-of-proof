/* ==========================================================================
   POC-000: Proof of Proof — Interactive Engine
   Pure Vanilla JavaScript · Zero dependencies
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'poc000_session_v1';
  const TARGET_SECONDS = 90;

  /* ------------------------------------------------------------------------
     Curated Content Datasets
     ------------------------------------------------------------------------ */

  const TAXONOMY_NOTES = {
    all: {
      tag: 'DECISION RULE',
      html: 'Sequence matters: prove <strong>feasibility</strong> before polishing <strong>usability</strong>, and validate usability before hardening a market-facing <strong>MVP</strong>.'
    },
    poc: {
      tag: 'POC FATAL MISTAKE',
      html: '<strong>Shipping PoC code to production.</strong> A great Proof of Concept cuts every non-essential corner to buy speed; promoting it verbatim turns disposable scaffolding into years of structural debt.'
    },
    prototype: {
      tag: 'PROTOTYPE FATAL MISTAKE',
      html: '<strong>Mistaking stakeholder applause for technical feasibility.</strong> A realistic clickable prototype can prove users want a workflow while hiding an impossible latency, data, or API constraint underneath.'
    },
    mvp: {
      tag: 'MVP FATAL MISTAKE',
      html: '<strong>Building an MVP to answer a technical unknown.</strong> Spending 8 weeks on auth, billing, and onboarding before testing the core risk turns a 5-day experiment into a sunk-cost trap.'
    }
  };

  const DIAGNOSTIC_RESULTS = {
    poc: {
      title: 'Build a Proof of Concept',
      body: 'Your highest leverage move is a narrow, disposable feasibility test. Strip away UI polish, auth, and deployment pipelines until only the single uncertain mechanism remains.',
      timebox: '2–7 days (hard stop)',
      signal: 'Binary pass/fail measurement against a pre-written kill threshold',
      action: 'Write a 1-page charter in Section 03 and stub out every non-critical dependency.'
    },
    prototype: {
      title: 'Build an Interactive Prototype',
      body: 'The underlying mechanics are plausible enough—your primary risk is whether real people grasp the workflow and value. Simulate the backend and optimize for realistic user interaction.',
      timebox: '1–2 weeks',
      signal: 'Task completion rate, comprehension friction, and structured participant feedback',
      action: 'Sketch 3–5 critical screens with realistic fixture data and run 5 moderated walkthroughs.'
    },
    mvp: {
      title: 'Build a Scoped MVP',
      body: 'Both technical feasibility and user workflow are sufficiently understood. Your remaining unknown is market pull: put a reliable, minimal version into live customer hands and measure real behavior.',
      timebox: '4–8 weeks',
      signal: 'Organic retention, repeat usage, or willingness to pay from external users',
      action: 'Cut scope to one end-to-end job-to-be-done with production reliability and clear analytics.'
    }
  };

  const LIFECYCLE_STEPS = [
    {
      num: '01',
      phase: 'STEP 01 · SCOPING THE UNKNOWN',
      title: 'Isolate the Riskiest Assumption',
      maxim: '“Test the load-bearing beam first, never the paint.”',
      summary: 'Every ambitious idea hides one assumption that, if false, renders the entire project worthless. Name that single unknown and refuse to build anything adjacent to it.',
      goodTag: 'FALSIFIABLE & NARROW',
      goodExample: '“Can our CRDT merge 10,000 offline edits from 4 simulated mobile clients in under 250ms inside IndexedDB without exceeding 120MB heap memory?”',
      goodTraits: [
        'Names a single concrete technical or operational bottleneck.',
        'Uses a bare harness or synthetic fixture instead of a full app UI.',
        'Produces an unambiguous pass/fail measurement.'
      ],
      badTag: 'DILUTED & UNFALSIFIABLE',
      badExample: '“Let’s build a mini version of the offline app with login, dark mode, settings, and syncing so leadership can get a feel for the experience.”',
      badTraits: [
        'Burns 70% of the sprint on already-solved boilerplate (auth, styling).',
        'Hides the hardest constraint behind tidy happy-path demo records.',
        'Invites debate on button colors instead of feasibility.'
      ]
    },
    {
      num: '02',
      phase: 'STEP 02 · PRE-COMMITTING TO TRUTH',
      title: 'Define Explicit Kill Criteria',
      maxim: '“Without a fail threshold written beforehand, every experiment looks like a success.”',
      summary: 'Humans rationalize sunk effort. Write down the exact quantitative threshold that triggers a pivot or archive before writing the first line of code.',
      goodTag: 'QUANTITATIVE THRESHOLD',
      goodExample: '“Kill criterion: If local WebGPU classification exceeds 600ms per ticket on an 8GB laptop or drops below 82% precision on our 200-ticket benchmark, archive the local-inference path.”',
      goodTraits: [
        'Specifies a concrete metric, benchmark dataset, and hardware baseline.',
        'Agreed upon by engineering and product before coding starts.',
        'Makes walking away feel like disciplined rigor, not failure.'
      ],
      badTag: 'MOVING GOALPOSTS',
      badExample: '“We’ll run it on a few sample tickets, see how accurate it feels, and tweak prompts until it seems promising enough to pitch.”',
      badTraits: [
        'Cherry-picks flattering inputs while ignoring failure distributions.',
        'Extends the experiment endlessly with “just one more tweak.”',
        'Leaves stakeholders with vibes rather than evidence.'
      ]
    },
    {
      num: '03',
      phase: 'STEP 03 · FORCING CLARITY',
      title: 'Timebox Aggressively',
      maxim: '“Constraints sharpen experiments; open calendars breed mini-products.”',
      summary: 'A Proof of Concept should fit inside 2 to 10 working days. A short, non-negotiable deadline forces you to mock everything that is not the core hypothesis.',
      goodTag: 'HARD 5-DAY STOP',
      goodExample: '“Timebox: 5 working days ending Friday 15:00. Demo consists of a 10-minute benchmark readout and a written 1-page verdict memo—no extensions without a new hypothesis.”',
      goodTraits: [
        'Calendar review is booked on Day 1 so the deadline is real.',
        'Forces ruthless omission of migrations, CI, and edge-case hardening.',
        'Caps downside cost to a known, tiny fraction of quarterly capacity.'
      ],
      badTag: 'UNBOUNDED RESEARCH',
      badExample: '“Take a couple of sprints to explore the space, clean up the architecture while you’re in there, and check back in when it’s ready to show.”',
      badTraits: [
        'Quietly expands from 1 week to 6 weeks with zero interim verdicts.',
        'Accumulates ad-hoc code that feels “too big to throw away.”',
        'Delays bad news until dependencies have already formed.'
      ]
    },
    {
      num: '04',
      phase: 'STEP 04 · SURGICAL EXECUTION',
      title: 'Build the Thinnest Possible Slice',
      maxim: '“A great PoC succeeds by what it deliberately refuses to build.”',
      summary: 'Invest 90% of your energy in the risky vertical slice and 10% in disposable glue. Hardcode credentials, fake upstream services, and skip error handling outside the failure mode under test.',
      goodTag: 'THIN VERTICAL SPINE',
      goodExample: '“Single Node CLI script reading a local CSV export, invoking the candidate parser on 1,000 real invoices, and printing accuracy + p95 latency to stdout.”',
      goodTraits: [
        'Uses real, messy data where it matters and mocks everything else.',
        'Explicitly labeled disposable (`poc/` repo or scratch branch).',
        'Optimizes for learning velocity per engineering hour.'
      ],
      badTag: 'PREMATURE PLATFORM',
      badExample: '“Provisioned Terraform modules, multi-tenant Postgres schema, OAuth login, and a React dashboard before testing whether the invoice parser handles multi-page PDFs.”',
      badTraits: [
        'Mistakes infrastructure ceremony for risk reduction.',
        'Creates maintenance burden for an unvalidated concept.',
        'Discovers the parser fails on Day 14 instead of Hour 4.'
      ]
    },
    {
      num: '05',
      phase: 'STEP 05 · CLOSING THE LOOP',
      title: 'Decide: Commit, Pivot, or Archive',
      maxim: '“An unclosed PoC is zombie software waiting to haunt production.”',
      summary: 'When the timebox expires, record an unambiguous outcome against the original hypothesis. Archive the throwaway code cleanly—never let a hacky PoC silently graduate into production.',
      goodTag: 'RECORDED VERDICT & CLEAN ARCHIVE',
      goodExample: '“VERDICT: PROVEN (142ms p95 merge). Archived throwaway spike in `/docs/pocs/poc-014.md` with findings; opened clean greenfield engineering RFC for production design.”',
      goodTraits: [
        'Preserves institutional learning even when the verdict is ARCHIVE.',
        'Prevents throwaway shortcuts from leaking into customer codebases.',
        'Converts uncertainty into an actionable roadmap decision.'
      ],
      badTag: 'SILENT GRADUATION',
      badExample: '“The demo worked on my laptop! Let’s just point it at production credentials, add a quick login wall, and ship it to beta customers on Monday.”',
      badTraits: [
        'Turns hardcoded shortcuts into permanent security and reliability debt.',
        'Skips proper architecture review because “it already works.”',
        'Teaches engineers to fear running fast experiments in the future.'
      ]
    }
  ];

  const CHARTER_PRESETS = {
    'offline-sync': {
      title: 'Offline Sync Engine — CRDT Merge Budget',
      hypothesis: 'IndexedDB-backed CRDT state can reconcile 10,000 offline field-inspection edits across 4 concurrent clients in under 250ms without blocking the main UI thread.',
      kill: 'Abort if p95 merge latency exceeds 400ms or heap memory exceeds 150MB on mid-tier mobile Chrome.',
      risk: 'Performance & Latency',
      timebox: 5,
      allowMocks: true,
      skipPolish: true,
      edgeCases: 15
    },
    'local-llm': {
      title: 'Local LLM Triage — Browser WebGPU Classifier',
      hypothesis: 'A 3B quantized model running locally via WebGPU can classify support tickets into 6 routing queues with >=85% F1 accuracy and under 500ms median latency on standard 16GB laptops.',
      kill: 'Archive local inference if accuracy falls below 80% on our 250-ticket golden set or cold-start model load exceeds 12 seconds.',
      risk: 'Data & Model Accuracy',
      timebox: 6,
      allowMocks: true,
      skipPolish: true,
      edgeCases: 20
    },
    'wasm-pdf': {
      title: 'WASM PDF Redactor — Zero-Upload PII Scrubbing',
      hypothesis: 'A client-side WebAssembly PDF library can permanently strip matched text glyphs and metadata from 40-page legal contracts in under 3 seconds without transmitting bytes to a server.',
      kill: 'Pivot to server-side redaction if scrubbed text remains recoverable via `pdftotext` or processing exceeds 8 seconds on 40-page documents.',
      risk: 'Technical Feasibility',
      timebox: 4,
      allowMocks: true,
      skipPolish: true,
      edgeCases: 15
    },
    custom: {
      title: 'Untitled Proof of Concept',
      hypothesis: 'State the single riskiest technical, operational, or demand assumption you need to verify before committing engineering capacity.',
      kill: 'Define the exact measurable failure threshold that triggers an immediate pivot or archive.',
      risk: 'Technical Feasibility',
      timebox: 5,
      allowMocks: true,
      skipPolish: true,
      edgeCases: 15
    }
  };

  const ARCHIVE_SPECIMENS = [
    {
      serial: 'ARC-1901',
      year: '1901',
      category: 'Technical',
      title: 'Wright Flyer Wind Tunnel',
      assumption: 'Were Otto Lilienthal’s widely published aerodynamic lift tables accurate enough to design a powered wing?',
      cost: '~2 months · <$15 in wood, fan & hacksaw-blade balances',
      artifact: 'A 6-foot wooden wind tunnel testing 200+ miniature tin airfoil shapes indoors rather than crashing full-scale gliders.',
      outcome: 'Falsified existing lift tables, yielded accurate drag/lift curves, and directly enabled powered flight at Kitty Hawk in 1903.'
    },
    {
      serial: 'ARC-1964',
      year: '1964',
      category: 'Technical',
      title: 'Apollo Lunar Landing Research Vehicle (LLRV)',
      assumption: 'Could a human pilot safely hover and land a thruster-controlled craft in 1/6th Earth gravity without aerodynamic lift?',
      cost: '14 months · stripped tubular aluminum "Flying Bedstead" frame',
      artifact: 'A vertically gimbaled turbojet canceling 5/6ths of Earth gravity paired with hydrogen-peroxide attitude rockets.',
      outcome: 'Validated manual lunar-descent piloting; Neil Armstrong credited the simulator directly for Apollo 11’s manual landing.'
    },
    {
      serial: 'ARC-1968',
      year: '1968',
      category: 'Workflow',
      title: 'The Mother of All Demos (NLS)',
      assumption: 'Could real-time networked personal computing augment human collaboration far beyond batch punch-card processing?',
      cost: '90-minute live microwave-linked demonstration in San Francisco',
      artifact: 'Douglas Engelbart’s oN-Line System showcasing the mouse, hypertext links, versioned outlining, shared editing, and live video.',
      outcome: 'Proved interactive graphical collaboration decades ahead of commercial hardware, seeding Xerox PARC, Mac, and the Web.'
    },
    {
      serial: 'ARC-1994',
      year: '1994',
      category: 'Workflow',
      title: 'PalmPilot Carved Wooden Block',
      assumption: 'Would busy professionals actually carry a pocket organizer all day and use a stylus for quick lookups and note capture?',
      cost: '1 afternoon · block of balsa wood, chopstick stylus & paper printouts',
      artifact: 'Jeff Hawkins carried a shirt-pocket wooden mockup for weeks, tapping paper screen layouts in real meetings before writing OS code.',
      outcome: 'Exposed size, weight, and instant-on ergonomics constraints early, shaping the defining handheld computer of the 1990s.'
    },
    {
      serial: 'ARC-1999',
      year: '1999',
      category: 'Demand',
      title: 'Zappos Local Shoe Store Photos',
      assumption: 'Would consumers buy shoes online sight-unseen without trying them on in a physical store?',
      cost: 'Minimal · basic static storefront, zero warehouse inventory',
      artifact: 'Nick Swinmurn photographed shoes at local mall shops; whenever an online order arrived, he bought the pair at retail and mailed it.',
      outcome: 'Proved genuine online demand for footwear before raising capital for fulfillment warehouses or supplier integrations.'
    },
    {
      serial: 'ARC-2007',
      year: '2007',
      category: 'Demand',
      title: 'Dropbox 3-Minute Screencast',
      assumption: 'Did effortless cross-platform folder sync solve a sharp enough pain point to drive organic signups before the backend was rock-solid?',
      cost: '1 weekend · 3-minute narrated video tailored to early adopters',
      artifact: 'A tightly scripted screencast demonstrating seamless file syncing with insider nods posted directly to Hacker News.',
      outcome: 'Expanded the beta waitlist from 5,000 to 75,000 overnight, validating demand before years of hard distributed-sync engineering.'
    }
  ];

  /* ------------------------------------------------------------------------
     Session State Management
     ------------------------------------------------------------------------ */

  const defaultState = () => ({
    startedAt: Date.now(),
    elapsedAtVerdict: null,
    milestones: {
      diagnostic: null,
      lifecycle: null,
      charter: null,
      verdict: null
    },
    verdict: null, // 'proven' | 'inconclusive' | 'iterate'
    verdictNote: ''
  });

  let state = loadState();
  let currentStepIndex = 0;
  const inspectedSteps = new Set([0]);
  let activeArchiveFilter = 'all';
  let timerInterval = null;

  function loadState() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        milestones: {
          ...defaultState().milestones,
          ...(parsed.milestones || {})
        }
      };
    } catch (_err) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function getElapsedSeconds() {
    if (typeof state.elapsedAtVerdict === 'number') {
      return state.elapsedAtVerdict;
    }
    return Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
  }

  function formatDuration(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  function countCompletedMilestones() {
    return Object.values(state.milestones).filter(Boolean).length;
  }

  function completeMilestone(key) {
    if (state.milestones[key]) return;
    state.milestones[key] = formatDuration(getElapsedSeconds());
    saveState();
    renderDossier();
  }

  /* ------------------------------------------------------------------------
     DOM Helpers
     ------------------------------------------------------------------------ */

  function $(id) {
    return document.getElementById(id);
  }

  function animateStamp(el) {
    el.classList.remove('is-animated');
    // Force reflow to replay crisp stamp slam animation
    void el.offsetWidth;
    el.classList.add('is-animated');
  }

  /* ------------------------------------------------------------------------
     1. Live Meta-Ledger & Session Timer
     ------------------------------------------------------------------------ */

  function renderTimer() {
    const elapsed = getElapsedSeconds();
    const formatted = formatDuration(elapsed);
    const pct = Math.min(100, Math.round((elapsed / TARGET_SECONDS) * 100));

    $('header-clock').textContent = formatted;
    $('session-timer').textContent = formatted;

    const bar = $('timebox-bar');
    bar.style.width = pct + '%';
    bar.classList.toggle('is-proven', state.verdict === 'proven');
    bar.classList.toggle('is-overtime', elapsed > TARGET_SECONDS && state.verdict !== 'proven');
  }

  function renderDossier(triggerAnimation) {
    const completedCount = countCompletedMilestones();
    const milestoneKeys = ['diagnostic', 'lifecycle', 'charter', 'verdict'];

    milestoneKeys.forEach((key) => {
      const item = $('milestone-' + key);
      const timeEl = $('milestone-' + key + '-time');
      const timestamp = state.milestones[key];
      const done = Boolean(timestamp);
      item.dataset.complete = done ? 'true' : 'false';
      timeEl.textContent = done ? '@' + timestamp : 'PENDING';
    });

    $('milestone-counter').textContent = completedCount + ' / 4 LOGGED';

    // Determine high-level status
    let statusKey = 'hypothesis';
    let statusText = 'HYPOTHESIS';
    if (state.verdict === 'proven') {
      statusKey = 'proven';
      statusText = 'PROVEN';
    } else if (state.verdict === 'inconclusive') {
      statusKey = 'inconclusive';
      statusText = 'INCONCLUSIVE';
    } else if (state.verdict === 'iterate') {
      statusKey = 'iterate';
      statusText = 'NEEDS ITERATION';
    } else if (completedCount > 0) {
      statusKey = 'testing';
      statusText = 'TESTING';
    }

    const headerStatus = $('header-status');
    headerStatus.dataset.state = statusKey;
    headerStatus.textContent = statusText;

    const dossierBadge = $('dossier-status-badge');
    dossierBadge.dataset.state = statusKey;
    dossierBadge.textContent = statusText;

    // Update 3-stage state rail
    const nodeHyp = $('state-node-hypothesis');
    const nodeTest = $('state-node-testing');
    const nodeVerdict = $('state-node-verdict');
    const nodeVerdictLabel = $('state-node-verdict-label');

    [nodeHyp, nodeTest, nodeVerdict].forEach((n) => {
      n.classList.remove('is-active', 'is-done', 'is-warn', 'is-iterate');
    });

    if (statusKey === 'hypothesis') {
      nodeHyp.classList.add('is-active');
      nodeVerdictLabel.textContent = 'Proven';
    } else if (statusKey === 'testing') {
      nodeHyp.classList.add('is-done');
      nodeTest.classList.add('is-warn');
      nodeVerdictLabel.textContent = 'Proven';
    } else {
      nodeHyp.classList.add('is-done');
      nodeTest.classList.add('is-done');
      if (statusKey === 'proven') {
        nodeVerdict.classList.add('is-done');
        nodeVerdictLabel.textContent = 'Proven';
      } else if (statusKey === 'inconclusive') {
        nodeVerdict.classList.add('is-warn');
        nodeVerdictLabel.textContent = 'Inconclusive';
      } else {
        nodeVerdict.classList.add('is-iterate');
        nodeVerdictLabel.textContent = 'Iterate';
      }
    }

    // Update guidance note
    const guidance = $('dossier-guidance');
    if (state.verdict === 'proven') {
      guidance.textContent = 'Hypothesis H₀ verified and sealed (' + completedCount + '/4 milestones in ' + formatDuration(getElapsedSeconds()) + ').';
    } else if (state.verdict === 'inconclusive') {
      guidance.textContent = 'Session logged as Inconclusive. Re-inspect any section or update your verdict in Section 05.';
    } else if (state.verdict === 'iterate') {
      guidance.textContent = 'Session logged as Needs Iteration — falsification recorded honestly in the ledger.';
    } else if (completedCount === 3) {
      guidance.textContent = '3 of 4 milestones verified. Scroll to Section 05 to stamp your final verdict on POC-000.';
    } else if (completedCount > 0) {
      guidance.textContent = 'Active verification underway (' + completedCount + '/4 milestones). Complete the remaining checks and log your verdict below.';
    } else {
      guidance.textContent = 'Interact with any module below to transition POC-000 from hypothesis into active verification.';
    }

    // Update Hero Dossier Ink Stamp
    const heroStamp = $('dossier-stamp');
    if (state.verdict) {
      heroStamp.hidden = false;
      heroStamp.dataset.verdict = state.verdict;
      const labelMap = {
        proven: { top: 'POC-000 · VERIFIED', main: 'PROVEN' },
        inconclusive: { top: 'POC-000 · LOGGED', main: 'INCONCLUSIVE' },
        iterate: { top: 'POC-000 · REVISE', main: 'ITERATE' }
      };
      $('dossier-stamp-top').textContent = labelMap[state.verdict].top;
      $('dossier-stamp-main').textContent = labelMap[state.verdict].main;
      $('dossier-stamp-meta').textContent = formatDuration(getElapsedSeconds()) + ' · ' + completedCount + '/4 CHECKS';
      if (triggerAnimation) {
        animateStamp(heroStamp);
      }
    } else {
      heroStamp.hidden = true;
    }

    renderVerdictFooter(triggerAnimation);
    renderTimer();
  }

  /* ------------------------------------------------------------------------
     2. Taxonomy Matrix Tabs & 3-Question Artifact Diagnostic
     ------------------------------------------------------------------------ */

  function initTaxonomy() {
    const tablist = $('taxonomy-tablist');
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const matrixWrap = $('taxonomy-matrix-wrap');
    const noteTag = $('taxonomy-note-tag');
    const noteText = $('taxonomy-note-text');

    function selectTaxonomyTab(artifactKey) {
      tabs.forEach((tab) => {
        const active = tab.dataset.artifact === artifactKey;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      matrixWrap.dataset.focus = artifactKey;
      const note = TAXONOMY_NOTES[artifactKey] || TAXONOMY_NOTES.all;
      noteTag.textContent = note.tag;
      noteText.innerHTML = note.html;
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => selectTaxonomyTab(tab.dataset.artifact));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const nextIdx = e.key === 'ArrowRight'
            ? (idx + 1) % tabs.length
            : (idx - 1 + tabs.length) % tabs.length;
          tabs[nextIdx].focus();
          selectTaxonomyTab(tabs[nextIdx].dataset.artifact);
        }
      });
    });
  }

  function initDiagnostic() {
    const form = $('diagnostic-form');
    const progressEl = $('diagnostic-progress');
    const outputBox = $('diagnostic-result');
    const verdictTitle = $('diagnostic-verdict-title');
    const verdictBody = $('diagnostic-verdict-body');
    const specsBox = $('diagnostic-specs');
    const timeboxEl = $('diagnostic-timebox');
    const signalEl = $('diagnostic-signal');
    const actionEl = $('diagnostic-first-action');
    const tensionBox = $('diagnostic-tension');
    const tensionText = $('diagnostic-tension-text');
    const resetBtn = $('reset-diagnostic-btn');

    function getAnswers() {
      const unknown = form.querySelector('input[name="unknown"]:checked');
      const audience = form.querySelector('input[name="audience"]:checked');
      const throwaway = form.querySelector('input[name="throwaway"]:checked');
      return {
        unknown: unknown ? unknown.value : null,
        audience: audience ? audience.value : null,
        throwaway: throwaway ? throwaway.value : null
      };
    }

    function updateProgress() {
      const ans = getAnswers();
      const answeredCount = [ans.unknown, ans.audience, ans.throwaway].filter(Boolean).length;
      progressEl.textContent = answeredCount + ' / 3 ANSWERED';
      return answeredCount;
    }

    function evaluateDiagnostic(showMissingPrompt) {
      const ans = getAnswers();
      const missing = [];
      if (!ans.unknown) missing.push('Q1');
      if (!ans.audience) missing.push('Q2');
      if (!ans.throwaway) missing.push('Q3');

      if (missing.length > 0) {
        if (showMissingPrompt) {
          delete outputBox.dataset.recommendation;
          verdictTitle.textContent = 'Complete ' + missing.join(', ') + ' to Evaluate';
          verdictBody.textContent = 'Select an option for each of the three questions so the diagnostic can weigh uncertainty, audience, and throwaway tolerance.';
          specsBox.hidden = true;
          tensionBox.hidden = true;
        }
        return;
      }

      // Weighted scoring: primary unknown anchors the artifact class
      const scores = { poc: 0, prototype: 0, mvp: 0 };
      scores[ans.unknown] += 2.0;
      scores[ans.audience] += 1.2;
      scores[ans.throwaway] += 1.3;

      let winner = 'poc';
      let highest = -1;
      Object.keys(scores).forEach((k) => {
        if (scores[k] > highest) {
          highest = scores[k];
          winner = k;
        }
      });

      const rec = DIAGNOSTIC_RESULTS[winner];
      outputBox.dataset.recommendation = winner;
      verdictTitle.textContent = rec.title;
      verdictBody.textContent = rec.body;
      timeboxEl.textContent = rec.timebox;
      signalEl.textContent = rec.signal;
      actionEl.textContent = rec.action;
      specsBox.hidden = false;

      // Detect meaningful scope tensions across mismatched answers
      let tension = null;
      if (ans.unknown === 'poc' && ans.throwaway === 'mvp') {
        tension = 'You have an unproven technical mechanism paired with low throwaway tolerance. Building production-grade code before proving feasibility creates premature architecture debt—isolate the risky slice in a throwaway PoC first.';
      } else if (ans.unknown === 'poc' && ans.audience === 'mvp') {
        tension = 'Exposing an unvalidated mechanism directly to external production customers introduces unnecessary trust risk. Validate feasibility internally first, then stage an MVP rollout.';
      } else if (ans.unknown === 'mvp' && ans.audience === 'poc') {
        tension = 'Internal engineers cannot validate customer demand. Pair your build with an external smoke test, waitlist, or real buyer commitment.';
      } else if (ans.unknown === 'prototype' && ans.audience === 'poc') {
        tension = 'Usability risks cannot be resolved inside engineering alone. Put a clickable flow in front of five representative users before committing backend work.';
      } else if (ans.unknown === 'mvp' && ans.throwaway === 'poc') {
        tension = 'If you are willing to throw away 80–100% of the build to test demand, consider a Concierge or Wizard-of-Oz PoC (like Zappos or Dropbox) instead of coding a full MVP.';
      }

      if (tension) {
        tensionText.textContent = tension;
        tensionBox.hidden = false;
      } else {
        tensionBox.hidden = true;
      }

      completeMilestone('diagnostic');
    }

    form.addEventListener('change', () => {
      const count = updateProgress();
      if (count === 3) {
        evaluateDiagnostic(false);
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      updateProgress();
      evaluateDiagnostic(true);
    });

    resetBtn.addEventListener('click', () => {
      form.reset();
      updateProgress();
      delete outputBox.dataset.recommendation;
      verdictTitle.textContent = 'Awaiting Input';
      verdictBody.textContent = 'Answer all three questions on the left to compute whether your next step should be a disposable Proof of Concept, an interactive Prototype, or a scoped MVP.';
      specsBox.hidden = true;
      tensionBox.hidden = true;
    });
  }

  /* ------------------------------------------------------------------------
     3. Anatomy of a Good PoC (5-Step Hypothesis Lifecycle)
     ------------------------------------------------------------------------ */

  function initLifecycle() {
    const tablist = $('lifecycle-tablist');
    const stepBtns = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panel = $('lifecycle-panel');
    const prevBtn = $('step-prev');
    const nextBtn = $('step-next');

    function renderStep(index, isUserAction) {
      currentStepIndex = (index + LIFECYCLE_STEPS.length) % LIFECYCLE_STEPS.length;
      const step = LIFECYCLE_STEPS[currentStepIndex];

      stepBtns.forEach((btn, idx) => {
        const active = idx === currentStepIndex;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      panel.setAttribute('aria-labelledby', stepBtns[currentStepIndex].id);
      $('step-phase-kicker').textContent = step.phase;
      $('step-title').textContent = step.title;
      $('step-maxim').textContent = step.maxim;
      $('step-summary').textContent = step.summary;
      $('step-good-tag').textContent = step.goodTag;
      $('step-good-example').textContent = step.goodExample;
      $('step-bad-tag').textContent = step.badTag;
      $('step-bad-example').textContent = step.badExample;

      const goodList = $('step-good-traits');
      goodList.innerHTML = '';
      step.goodTraits.forEach((trait) => {
        const li = document.createElement('li');
        li.textContent = trait;
        goodList.appendChild(li);
      });

      const badList = $('step-bad-traits');
      badList.innerHTML = '';
      step.badTraits.forEach((trait) => {
        const li = document.createElement('li');
        li.textContent = trait;
        badList.appendChild(li);
      });

      inspectedSteps.add(currentStepIndex);
      $('lifecycle-inspected-count').textContent = inspectedSteps.size + ' / ' + LIFECYCLE_STEPS.length + ' STEPS INSPECTED';

      if (isUserAction) {
        completeMilestone('lifecycle');
      }
    }

    stepBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => renderStep(idx, true));
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const target = e.key === 'ArrowRight'
            ? (idx + 1) % stepBtns.length
            : (idx - 1 + stepBtns.length) % stepBtns.length;
          stepBtns[target].focus();
          renderStep(target, true);
        }
      });
    });

    prevBtn.addEventListener('click', () => renderStep(currentStepIndex - 1, true));
    nextBtn.addEventListener('click', () => renderStep(currentStepIndex + 1, true));

    // Initial render without completing milestone prematurely
    renderStep(0, false);
  }

  /* ------------------------------------------------------------------------
     4. Interactive PoC Charter & Scope-Creep Simulator
     ------------------------------------------------------------------------ */

  function initCharterLab() {
    const presetBtns = Array.from(document.querySelectorAll('.preset-btn'));
    const titleInput = $('charter-title');
    const hypothesisInput = $('charter-hypothesis');
    const killInput = $('charter-kill');
    const riskSelect = $('charter-risk');
    const timeboxSlider = $('charter-timebox');
    const timeboxValue = $('timebox-value');
    const mocksToggle = $('toggle-mocks');
    const polishToggle = $('toggle-skip-polish');
    const edgeSlider = $('slider-edge-cases');
    const edgeValue = $('edge-case-value');

    const healthMeter = $('health-meter');
    const healthLabel = $('health-status-label');
    const healthScoreEl = $('health-score');
    const healthBarFill = $('health-bar-fill');
    const estVerdictEl = $('est-verdict-time');
    const snrEl = $('signal-noise-ratio');
    const warningsList = $('health-warnings');
    const markdownCode = $('charter-markdown');
    const copyBtn = $('copy-charter-btn');
    const downloadBtn = $('download-charter-btn');

    function describeTimebox(days) {
      if (days <= 5) return days + ' days';
      if (days === 7) return '7 days (1 wk)';
      if (days === 14) return '14 days (2 wks)';
      if (days === 21) return '21 days (3 wks)';
      if (days === 28) return '28 days (4 wks)';
      return days + ' days';
    }

    function describeEdgeCases(pct) {
      if (pct <= 20) return pct + '% · Happy-path spine';
      if (pct <= 45) return pct + '% · Selective hazards';
      if (pct <= 70) return pct + '% · Defensive engineering';
      return pct + '% · Production hardening';
    }

    function updateCharter(isUserInteraction) {
      const title = titleInput.value.trim() || 'Untitled Proof of Concept';
      const hypothesis = hypothesisInput.value.trim() || 'Define a concrete, falsifiable hypothesis.';
      const kill = killInput.value.trim() || 'Define an explicit quantitative kill criterion.';
      const risk = riskSelect.value;
      const timebox = Number(timeboxSlider.value);
      const allowMocks = mocksToggle.checked;
      const skipPolish = polishToggle.checked;
      const edgeCases = Number(edgeSlider.value);

      timeboxValue.textContent = describeTimebox(timebox);
      edgeValue.textContent = describeEdgeCases(edgeCases);

      // Compute PoC Health / Scope Discipline Score (5..100)
      let score = 100;
      const warnings = [];

      if (timebox > 21) {
        score -= 32;
        warnings.push('A ' + timebox + '-day window behaves like a product release cycle. Slice the risky unknown into a 5–7 day spike first.');
      } else if (timebox > 14) {
        score -= 22;
        warnings.push('Timebox exceeds 2 weeks (' + timebox + ' days). Long horizons invite unplanned architecture and sunk-cost bias.');
      } else if (timebox > 10) {
        score -= 13;
        warnings.push('Timebox of ' + timebox + ' days is stretching toward prototype territory—verify you are still testing only one unknown.');
      } else if (timebox > 7) {
        score -= 6;
      }

      if (!allowMocks) {
        score -= 22;
        warnings.push('Disabling mocks forces live integration plumbing before your core hypothesis is validated.');
      }

      if (!skipPolish) {
        score -= 26;
        warnings.push('Including auth, billing, or production polish converts a disposable PoC into an unplanned MVP.');
      }

      if (edgeCases > 25) {
        const edgePenalty = Math.round((edgeCases - 25) * 0.44);
        score -= edgePenalty;
        if (edgeCases >= 65) {
          warnings.push(edgeCases + '% edge-case coverage is production hardening—defer defensive handlers until after the hypothesis passes.');
        } else {
          warnings.push(edgeCases + '% edge-case coverage adds extra engineering drag; keep only failure modes tied directly to your kill criterion.');
        }
      }

      if (killInput.value.trim().length < 18) {
        score -= 8;
        warnings.push('Kill criterion is too brief—add a concrete quantitative threshold so the verdict cannot drift.');
      }

      score = Math.max(5, Math.min(100, score));

      // Estimate real time-to-verdict under scope drag
      let dragMultiplier = 1.0;
      if (!allowMocks) dragMultiplier += 0.35;
      if (!skipPolish) dragMultiplier += 0.6;
      if (edgeCases > 25) dragMultiplier += ((edgeCases - 25) / 75) * 0.45;

      const lowDays = Math.max(1, Math.round(timebox * 0.85 * dragMultiplier));
      const highDays = Math.max(lowDays + 1, Math.round(timebox * 1.15 * dragMultiplier));
      const estTimeStr = lowDays + '–' + highDays + ' days' + (dragMultiplier > 1.25 ? ' (scope drag)' : '');

      // Classify health state
      let healthKey = 'disciplined';
      let healthTitle = 'Disciplined PoC';
      let snrLabel = 'High (' + Math.min(96, Math.max(76, score)) + '%)';

      if (score < 45) {
        healthKey = 'creep';
        healthTitle = 'Scope Creep — MVP Trap';
        snrLabel = 'Diluted (' + Math.max(18, score) + '%)';
      } else if (score < 72) {
        healthKey = 'drift';
        healthTitle = 'Prototype Drift';
        snrLabel = 'Moderate (' + score + '%)';
      }

      healthMeter.dataset.health = healthKey;
      healthLabel.textContent = healthTitle;
      healthScoreEl.textContent = String(score);
      healthBarFill.style.width = score + '%';
      estVerdictEl.textContent = estTimeStr;
      snrEl.textContent = snrLabel;

      warningsList.innerHTML = '';
      if (warnings.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Tight timebox, mock-first isolation, and low edge-case drag keep engineering focused on the core assumption.';
        warningsList.appendChild(li);
      } else {
        warnings.forEach((msg) => {
          const li = document.createElement('li');
          li.textContent = msg;
          warningsList.appendChild(li);
        });
      }

      // Build explicit Non-Goals dynamically
      const nonGoals = [];
      if (allowMocks) {
        nonGoals.push('No live upstream integrations where hardcoded fixtures or stubs suffice.');
      } else {
        nonGoals.push('WARNING: Live integrations enabled — isolate credentials in a throwaway sandbox.');
      }
      if (skipPolish) {
        nonGoals.push('No production auth, RBAC, billing, CI/CD pipelines, or visual polish.');
      } else {
        nonGoals.push('WARNING: Production scaffolding enabled — review whether this should be an MVP RFC instead.');
      }
      if (edgeCases <= 30) {
        nonGoals.push('No defensive edge-case handling beyond the primary failure path (' + edgeCases + '% coverage cap).');
      } else {
        nonGoals.push('Edge-case budget set to ' + edgeCases + '% — verify non-critical error paths are excluded.');
      }
      nonGoals.push('Zero direct promotion of PoC code into production repositories.');

      const md = [
        '# PoC Charter: ' + title,
        '',
        '- **Primary Risk Dimension:** ' + risk,
        '- **Allocated Timebox:** ' + describeTimebox(timebox) + ' (Hard Stop)',
        '- **Estimated Time-to-Verdict:** ' + estTimeStr,
        '- **Scope Discipline Score:** ' + score + '/100 (' + healthTitle + ')',
        '- **Disposable Artifact:** Yes (80–100% throwaway by design)',
        '',
        '## 1. Core Hypothesis',
        hypothesis,
        '',
        '## 2. Kill Criteria (Falsification Threshold)',
        kill,
        '',
        '## 3. Explicit Non-Goals',
        ...nonGoals.map((item) => '- ' + item),
        '',
        '## 4. Exit Decision Protocol',
        '- **COMMIT:** Hypothesis passes threshold -> archive spike, open clean production design RFC.',
        '- **PIVOT:** Partial signal -> formulate a narrower H1 hypothesis in a new timebox.',
        '- **ARCHIVE:** Kill criterion triggered -> record findings and close without sunk-cost extensions.'
      ].join('\n');

      markdownCode.textContent = md;

      if (isUserInteraction) {
        completeMilestone('charter');
      }
    }

    function applyPreset(presetKey, isUserAction) {
      const p = CHARTER_PRESETS[presetKey];
      if (!p) return;

      presetBtns.forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.preset === presetKey);
      });

      titleInput.value = p.title;
      hypothesisInput.value = p.hypothesis;
      killInput.value = p.kill;
      riskSelect.value = p.risk;
      timeboxSlider.value = String(p.timebox);
      mocksToggle.checked = p.allowMocks;
      polishToggle.checked = p.skipPolish;
      edgeSlider.value = String(p.edgeCases);

      updateCharter(isUserAction);
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset, true));
    });

    [titleInput, hypothesisInput, killInput].forEach((el) => {
      el.addEventListener('input', () => updateCharter(true));
    });

    [riskSelect, timeboxSlider, mocksToggle, polishToggle, edgeSlider].forEach((el) => {
      el.addEventListener('input', () => updateCharter(true));
      el.addEventListener('change', () => updateCharter(true));
    });

    copyBtn.addEventListener('click', () => {
      const text = markdownCode.textContent;
      const confirmCopy = () => {
        copyBtn.textContent = 'Copied ✓';
        completeMilestone('charter');
        setTimeout(() => {
          copyBtn.textContent = 'Copy Markdown';
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(confirmCopy).catch(() => {
          fallbackCopy(text);
          confirmCopy();
        });
      } else {
        fallbackCopy(text);
        confirmCopy();
      }
    });

    downloadBtn.addEventListener('click', () => {
      const text = markdownCode.textContent;
      const slug = (titleInput.value.trim() || 'poc-charter')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);
      const blob = new Blob([text + '\n'], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'poc-charter-' + (slug || 'spec') + '.md';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      completeMilestone('charter');
    });

    // Initial render with default preset
    applyPreset('offline-sync', false);
  }

  function fallbackCopy(text) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
    } catch (_err) {
      // Ignore fallback failures
    }
    document.body.removeChild(temp);
  }

  /* ------------------------------------------------------------------------
     5. Curated Historical PoC Archive
     ------------------------------------------------------------------------ */

  function initArchive() {
    const filterBar = $('archive-filters');
    const filterBtns = Array.from(filterBar.querySelectorAll('.filter-btn'));
    const grid = $('archive-grid');
    const countEl = $('archive-count');

    function renderArchive(category) {
      activeArchiveFilter = category;
      filterBtns.forEach((btn) => {
        const active = btn.dataset.filter === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      const items = category === 'all'
        ? ARCHIVE_SPECIMENS
        : ARCHIVE_SPECIMENS.filter((item) => item.category === category);

      countEl.textContent = 'SHOWING ' + items.length + ' OF ' + ARCHIVE_SPECIMENS.length + ' SPECIMENS';

      grid.innerHTML = '';
      items.forEach((item) => {
        const article = document.createElement('article');
        article.className = 'archive-card';

        article.innerHTML = [
          '<div class="archive-card-top">',
          '  <span class="archive-serial">' + escapeHtml(item.serial) + ' · ' + escapeHtml(item.year) + '</span>',
          '  <span class="archive-cat" data-cat="' + escapeHtml(item.category) + '">' + escapeHtml(item.category) + '</span>',
          '</div>',
          '<h3 class="archive-title">' + escapeHtml(item.title) + '</h3>',
          '<dl class="archive-dl">',
          '  <div class="archive-dl-row">',
          '    <dt>Assumption</dt>',
          '    <dd>' + escapeHtml(item.assumption) + '</dd>',
          '  </div>',
          '  <div class="archive-dl-row">',
          '    <dt>Cost / Timebox</dt>',
          '    <dd>' + escapeHtml(item.cost) + '</dd>',
          '  </div>',
          '  <div class="archive-dl-row">',
          '    <dt>Artifact</dt>',
          '    <dd>' + escapeHtml(item.artifact) + '</dd>',
          '  </div>',
          '  <div class="archive-dl-row is-outcome">',
          '    <dt>Outcome</dt>',
          '    <dd>' + escapeHtml(item.outcome) + '</dd>',
          '  </div>',
          '</dl>'
        ].join('');

        grid.appendChild(article);
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => renderArchive(btn.dataset.filter));
    });

    renderArchive(activeArchiveFilter);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     6. Meta-Verdict Footer & Session Seal
     ------------------------------------------------------------------------ */

  function renderVerdictFooter(triggerAnimation) {
    const verdictBtns = [
      $('verdict-proven'),
      $('verdict-inconclusive'),
      $('verdict-iterate')
    ];
    const placeholder = $('seal-placeholder');
    const stamp = $('footer-stamp');
    const decisionState = $('seal-decision-state');
    const milestonesSummary = $('seal-milestones-summary');
    const noteEcho = $('seal-note-echo');
    const stampBox = $('verdict-stamp-box');

    const completedCount = countCompletedMilestones();
    milestonesSummary.textContent = completedCount + ' of 4';
    noteEcho.textContent = state.verdictNote ? '“' + state.verdictNote + '”' : '—';

    verdictBtns.forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.verdict === state.verdict);
    });

    if (!state.verdict) {
      stampBox.dataset.state = 'open';
      placeholder.hidden = false;
      stamp.hidden = true;
      decisionState.textContent = completedCount > 0 ? 'Testing / Awaiting Verdict' : 'Open / Awaiting Verdict';
      return;
    }

    const meta = {
      proven: {
        kicker: 'POC-000 · HYPOTHESIS VALIDATED',
        word: 'PROVEN',
        stateText: 'Proven — Commit Pattern'
      },
      inconclusive: {
        kicker: 'POC-000 · SIGNAL MIXED',
        word: 'INCONCLUSIVE',
        stateText: 'Inconclusive — Sharpen Test'
      },
      iterate: {
        kicker: 'POC-000 · FALSIFIED',
        word: 'NEEDS ITERATION',
        stateText: 'Needs Iteration — Revise Artifact'
      }
    }[state.verdict];

    stampBox.dataset.state = state.verdict;
    placeholder.hidden = true;
    stamp.hidden = false;
    stamp.dataset.verdict = state.verdict;
    $('footer-stamp-kicker').textContent = meta.kicker;
    $('footer-stamp-word').textContent = meta.word;
    $('footer-stamp-sub').textContent =
      'STAMPED AT ' + formatDuration(getElapsedSeconds()) + ' · ' + completedCount + '/4 MILESTONES';
    decisionState.textContent = meta.stateText;

    if (triggerAnimation) {
      animateStamp(stamp);
    }
  }

  function initVerdictFooter() {
    const noteInput = $('verdict-note');
    const verdictBtns = [
      $('verdict-proven'),
      $('verdict-inconclusive'),
      $('verdict-iterate')
    ];
    const resetSessionBtn = $('reset-session-btn');

    if (state.verdictNote) {
      noteInput.value = state.verdictNote;
    }

    noteInput.addEventListener('input', () => {
      state.verdictNote = noteInput.value.trim();
      saveState();
      $('seal-note-echo').textContent = state.verdictNote ? '“' + state.verdictNote + '”' : '—';
    });

    verdictBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.verdict;
        state.verdict = chosen;
        state.verdictNote = noteInput.value.trim();
        state.elapsedAtVerdict = Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000));
        if (!state.milestones.verdict) {
          state.milestones.verdict = formatDuration(state.elapsedAtVerdict);
        }
        saveState();
        renderDossier(true);
      });
    });

    resetSessionBtn.addEventListener('click', () => {
      state = defaultState();
      saveState();
      noteInput.value = '';
      // Also clear diagnostic selections for a clean slate
      const diagReset = $('reset-diagnostic-btn');
      if (diagReset) diagReset.click();
      renderDossier(false);
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */

  function init() {
    initTaxonomy();
    initDiagnostic();
    initLifecycle();
    initCharterLab();
    initArchive();
    initVerdictFooter();

    renderDossier(false);
    renderTimer();

    timerInterval = window.setInterval(renderTimer, 1000);
    window.addEventListener('beforeunload', () => {
      if (timerInterval) window.clearInterval(timerInterval);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
