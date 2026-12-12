'use strict';

document.documentElement.classList.add('js-enabled');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Theme selection: respect the saved preference, with a safe fallback.
(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  const updateLabel = () => {
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    toggle.setAttribute('title', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };

  updateLabel();
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (_) { /* Theme still works for this page view. */ }
    updateLabel();
  });
})();

// Mobile navigation.
(() => {
  const menuButton = document.getElementById('menu-toggle');
  const nav = document.getElementById('primary-nav');
  if (!menuButton || !nav) return;

  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation menu');
    nav.classList.remove('is-open');
  };

  menuButton.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
    nav.classList.toggle('is-open', !isOpen);
  });

  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
})();

// Highlight the navigation item for the section currently in view.
(() => {
  const navLinks = [...document.querySelectorAll('.primary-nav a')];
  if (!('IntersectionObserver' in window) || navLinks.length === 0) return;
  const linkById = new Map(navLinks.map((link) => [link.getAttribute('href').slice(1), link]));
  const sections = [...linkById.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.remove('is-active'));
      linkById.get(entry.target.id)?.classList.add('is-active');
    });
  }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });
  sections.forEach((section) => observer.observe(section));
})();

// Subtle reveal animation. Content remains visible if IntersectionObserver is unavailable.
(() => {
  const items = [...document.querySelectorAll('[data-reveal]')];
  if (!('IntersectionObserver' in window) || prefersReducedMotion.matches) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  items.forEach((item, index) => item.style.setProperty('--reveal-delay', `${(index % 4) * 75}ms`));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px 8% 0px', threshold: 0.08 });
  items.forEach((item) => observer.observe(item));
})();

// The QA scenario runner is a client-side demonstration; it never calls a live API.
(() => {
  const form = document.getElementById('qa-form');
  if (!form) return;

  const endpoint = document.getElementById('scenario-endpoint');
  const state = document.getElementById('result-state');
  const checksList = document.getElementById('test-checks');
  const verdict = document.getElementById('console-verdict');
  const runButton = form.querySelector('button[type="submit"]');

  const scenarios = {
    contract: {
      endpoint: 'GET /api/example/{id}',
      checks: [
        'Response status matches the API contract',
        'Required response fields are present',
        'Field types and formats are valid',
        'Unknown resource returns the expected error',
        'Response data matches the requested resource'
      ],
      defectIndex: 2,
      defectMessage: 'A response field has the wrong data type.'
    },
    payment: {
      endpoint: 'POST /api/payment/validate',
      checks: [
        'Valid payment request is accepted',
        'Amount is returned with the expected precision',
        'Currency and account fields are consistent',
        'Invalid or missing values are rejected',
        'Stored payment amount matches the response'
      ],
      defectIndex: 1,
      defectMessage: 'The amount has a precision/rounding mismatch.'
    },
    profile: {
      endpoint: 'PATCH /api/profile/{id}',
      checks: [
        'Authenticated request is accepted',
        'Only permitted fields are updated',
        'Required fields retain valid values',
        'Invalid input returns a clear validation error',
        'Database reflects the requested profile update'
      ],
      defectIndex: 4,
      defectMessage: 'The API response is updated, but persisted data is stale.'
    },
    reconciliation: {
      endpoint: 'POST /api/reconciliation/validate',
      checks: [
        'Input file structure is accepted',
        'Duplicate transactions are identified',
        'Amounts and account references are validated',
        'Unmatched records are reported clearly',
        'Reconciliation output agrees with source records'
      ],
      defectIndex: 1,
      defectMessage: 'A duplicate transaction was not flagged.'
    }
  };

  let runSequence = 0;
  const renderChecks = (checks, className = 'pending') => {
    checksList.replaceChildren();
    checks.forEach((label) => {
      const item = document.createElement('li');
      item.className = className;
      item.textContent = label;
      checksList.appendChild(item);
    });
  };

  const reset = () => {
    const selected = scenarios[form.elements.scenario.value];
    endpoint.textContent = selected.endpoint;
    state.textContent = 'READY';
    state.className = 'result-state';
    renderChecks(selected.checks);
    verdict.textContent = 'Choose a scenario and run the checks.';
    verdict.className = 'console-verdict';
  };

  form.elements.scenario.addEventListener('change', reset);
  form.elements['inject-defect'].addEventListener('change', reset);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const selected = scenarios[form.elements.scenario.value];
    const injectDefect = form.elements['inject-defect'].checked;
    const sequence = ++runSequence;
    const items = selected.checks.map((label) => ({ label, passed: true }));
    if (injectDefect) items[selected.defectIndex].passed = false;

    endpoint.textContent = selected.endpoint;
    state.textContent = 'RUNNING';
    state.className = 'result-state is-running';
    verdict.textContent = 'Executing illustrative checks…';
    verdict.className = 'console-verdict';
    renderChecks(selected.checks);
    runButton.disabled = true;
    runButton.innerHTML = 'Running checks <span aria-hidden="true">…</span>';

    const listItems = [...checksList.children];
    for (let index = 0; index < listItems.length; index += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, prefersReducedMotion.matches ? 0 : 260));
      if (sequence !== runSequence) return;
      const item = listItems[index];
      const check = items[index];
      item.className = check.passed ? 'passed' : 'failed';
      item.textContent = check.label;
      if (!check.passed) {
        const detail = document.createElement('small');
        detail.textContent = selected.defectMessage;
        item.appendChild(detail);
      }
    }

    const passed = items.filter((item) => item.passed).length;
    const failed = items.length - passed;
    state.textContent = failed ? 'ISSUE FOUND' : 'ALL CHECKS PASSED';
    state.className = `result-state ${failed ? 'is-failed' : 'is-passed'}`;
    verdict.textContent = failed
      ? `${passed} passed · ${failed} failed — investigate the highlighted behaviour.`
      : `${passed} passed · 0 failed — the sample scenario meets its defined checks.`;
    verdict.classList.toggle('has-failure', failed > 0);
    runButton.disabled = false;
    runButton.innerHTML = 'Run again <span aria-hidden="true">↻</span>';
  });

  reset();
})();

// Animated illustrative QA automation runner in the hero terminal.
(() => {
  const terminal = document.getElementById('hero-terminal');
  const cmdEl = document.getElementById('terminal-cmd-text');
  const subtitleEl = document.getElementById('terminal-subtitle');
  const checksWrap = document.getElementById('terminal-checks');
  const statusEl = document.getElementById('terminal-status');
  const progressBar = document.getElementById('terminal-progress-bar');
  const footerLabel = document.getElementById('terminal-footer-label');
  const pipelineEl = document.getElementById('terminal-pipeline');
  const replayBtn = document.getElementById('terminal-replay');
  const tagsWrap = document.getElementById('terminal-tags');
  if (!terminal || !cmdEl || !checksWrap || !progressBar) return;

  const fullCommand = cmdEl.textContent.trim();
  const rows = [...checksWrap.querySelectorAll('.terminal-check')];
  const stages = pipelineEl ? [...pipelineEl.querySelectorAll('span[data-stage]')] : [];
  const tags = tagsWrap ? [...tagsWrap.querySelectorAll('span[data-tag]')] : [];
  let runId = 0;
  let isVisible = true;
  let isPaused = false;
  let resumeResolver = null;

  const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const waitUntilActive = () => {
    if (isVisible && !isPaused && !document.hidden) return Promise.resolve();
    return new Promise((resolve) => { resumeResolver = resolve; });
  };

  const tryResume = () => {
    if (resumeResolver && isVisible && !isPaused && !document.hidden) {
      const resolve = resumeResolver;
      resumeResolver = null;
      resolve();
    }
  };

  const setActiveTag = (tagName) => {
    tags.forEach((tag) => tag.classList.toggle('is-active', Boolean(tagName) && tag.dataset.tag === tagName));
  };

  const setPipelineStage = (activeStage, completeAll = false) => {
    stages.forEach((stage) => {
      const idx = Number(stage.dataset.stage);
      stage.classList.toggle('is-active', !completeAll && idx === activeStage);
      stage.classList.toggle('is-complete', completeAll || (activeStage !== null && idx < activeStage));
    });
  };

  const setStaticComplete = () => {
    cmdEl.textContent = fullCommand;
    subtitleEl?.classList.remove('is-dim');
    statusEl?.classList.remove('is-running');
    if (footerLabel) footerLabel.textContent = 'APPROACH';
    progressBar.style.transform = 'scaleX(1)';
    rows.forEach((row) => {
      row.className = 'terminal-check is-done';
      const icon = row.querySelector('.check-icon');
      const state = row.querySelector('.check-state');
      if (icon) icon.textContent = '✓';
      if (state) state.textContent = 'ok';
    });
    setPipelineStage(null, true);
    setActiveTag(null);
  };

  if (prefersReducedMotion.matches) {
    setStaticComplete();
    return;
  }

  const runCycle = async (id) => {
    // Reset to queued state.
    statusEl?.classList.add('is-running');
    if (footerLabel) footerLabel.textContent = 'RUNNING';
    subtitleEl?.classList.add('is-dim');
    progressBar.style.transform = 'scaleX(0)';
    cmdEl.textContent = '';
    setActiveTag(null);
    setPipelineStage(-1, false);
    rows.forEach((row) => {
      row.className = 'terminal-check is-pending';
      const icon = row.querySelector('.check-icon');
      const state = row.querySelector('.check-state');
      if (icon) icon.textContent = '·';
      if (state) state.textContent = '';
    });

    // Type the CLI command.
    for (let c = 1; c <= fullCommand.length; c += 1) {
      await sleep(34);
      if (id !== runId) return;
      cmdEl.textContent = fullCommand.slice(0, c);
    }

    subtitleEl?.classList.remove('is-dim');
    await sleep(220);
    if (id !== runId) return;

    // Execute each coverage check sequentially.
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      const icon = row.querySelector('.check-icon');
      const state = row.querySelector('.check-state');
      const stage = Number(row.dataset.stage || 0);

      row.className = 'terminal-check is-running';
      if (icon) icon.textContent = '';
      if (state) state.textContent = 'run…';
      setActiveTag(row.dataset.tag || null);
      setPipelineStage(stage, false);
      progressBar.style.transform = `scaleX(${(i + 0.35) / rows.length})`;

      await sleep(540);
      if (id !== runId) return;

      row.className = 'terminal-check is-done just-passed';
      if (icon) icon.textContent = '✓';
      if (state) state.textContent = 'ok';
      progressBar.style.transform = `scaleX(${(i + 1) / rows.length})`;

      await sleep(140);
      if (id !== runId) return;
    }

    // Hold completed summary cleanly before looping.
    statusEl?.classList.remove('is-running');
    if (footerLabel) footerLabel.textContent = 'APPROACH';
    setPipelineStage(null, true);
    setActiveTag(null);

    await sleep(4400);
    if (id !== runId) return;
    await waitUntilActive();
    if (id !== runId) return;
    runCycle(id);
  };

  const startFresh = () => {
    runId += 1;
    runCycle(runId);
  };

  replayBtn?.addEventListener('click', () => {
    isPaused = false;
    startFresh();
  });

  terminal.addEventListener('mouseenter', () => { isPaused = true; });
  terminal.addEventListener('mouseleave', () => { isPaused = false; tryResume(); });
  document.addEventListener('visibilitychange', tryResume);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        tryResume();
      });
    }, { threshold: 0.2 });
    observer.observe(terminal);
  }

  // Kick off shortly after initial paint so hero reveal feels smooth.
  window.setTimeout(startFresh, 320);
})();

// Keep the footer year current without requiring a yearly edit.
(() => {
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
