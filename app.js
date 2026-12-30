(() => {
  const GITHUB_USER = 'ihavean-idea';
  const CACHE_KEY = 'rh.oss.prs.v1';
  const THEME_KEY = 'rh.theme.v1';
  const CACHE_TTL_MS = 15 * 60 * 1000;

  const FALLBACK_PRS = [
    { repo: 'sktime/sktime', number: 12653, title: '[BUG] Support callable column selectors in ColumnEnsembleTransformer', url: 'https://github.com/sktime/sktime/pull/12653', status: 'open', date: '2026-12-30' },
    { repo: 'rasbt/mlxtend', number: 1369, title: 'Avoid integer overflow in permutation R² residuals', url: 'https://github.com/rasbt/mlxtend/pull/1369', status: 'open', date: '2026-12-29' },
    { repo: 'rasbt/mlxtend', number: 1368, title: 'Compute binary F1 directly from confusion matrix counts', url: 'https://github.com/rasbt/mlxtend/pull/1368', status: 'open', date: '2026-12-29' },
    { repo: 'sktime/sktime', number: 12605, title: '[BUG] Preserve same-class estimators passed to a benchmark as a list', url: 'https://github.com/sktime/sktime/pull/12605', status: 'open', date: '2026-12-28' },
    { repo: 'sktime/sktime', number: 12541, title: '[ENH] Use standard-normal quantiles directly for SAX breakpoints', url: 'https://github.com/sktime/sktime/pull/12541', status: 'open', date: '2026-12-25' },
  ];

  // --- Toast ---
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // --- Theme toggle ---
  const themeBtn = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    themeIcon.textContent = t === 'dark' ? '☀' : '☾';
    try { localStorage.setItem(THEME_KEY, t); } catch {}
  }
  const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } })();
  applyTheme(savedTheme || 'dark');
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    showToast(`Switched to ${next} theme`);
  });

  // --- Copy Email ---
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  async function copyEmail() {
    const email = copyEmailBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      showToast(email);
    }
  }
  copyEmailBtn.addEventListener('click', copyEmail);

  // --- Scroll progress + active nav ---
  const scrollBar = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = navLinks.map(a => document.getElementById(a.dataset.nav)).filter(Boolean);
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    scrollBar.style.width = h > 0 ? `${Math.min(100, (window.scrollY / h) * 100)}%` : '0%';
    let current = '';
    for (const sec of sections) {
      if (window.scrollY >= sec.offsetTop - 160) current = sec.id;
    }
    for (const a of navLinks) a.classList.toggle('active', a.dataset.nav === current);
  }, { passive: true });

  // --- Scroll reveal + animate benchmark bars ---
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      for (const bar of entry.target.querySelectorAll('.bbar-track i')) {
        bar.style.width = bar.dataset.width || '0%';
      }
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.14 });
  reveals.forEach(el => observer.observe(el));

  // --- Interactive Mini Repair Terminal ---
  const DEMOS = {
    '84774': {
      verdict: ['Passed checks', 'open'],
      steps: [
        { lines: [{ cls: 'dim', text: '# CPython #84774 — urllib.parse.urljoin' }, { text: "urljoin('http://www.example.com/', 'this//double/path')" }, { cls: 'del', text: "actual:   'http://www.example.com/this/double/path'" }, { cls: 'add', text: "expected: 'http://www.example.com/this//double/path'" }] },
        { lines: [{ cls: 'dim', text: '# AST localization reached failing call site' }, { text: 'urllib/parse.py · urljoin()' }, { cls: 'dim', text: '  ↳ empty path segment dropped during normalization' }, { text: 'candidate scope: 1 expression site' }] },
        { lines: [{ cls: 'dim', text: '# Candidate diff (bounded AST expression)' }, { cls: 'del', text: '- segments = [s for s in path.split("/") if s]' }, { cls: 'add', text: '+ segments = path.split("/")  # preserve empty segments' }] },
        { lines: [{ cls: 'add', text: '✓ Baseline failed  ->  Candidate passed' }, { cls: 'add', text: '✓ Same test IDs & Python version' }, { cls: 'add', text: '✓ 0 regressions across control suite' }, { cls: 'dim', text: '# Ready for human review' }] },
      ],
    },
    '51860': {
      verdict: ['Withheld', 'closed'],
      steps: [
        { lines: [{ cls: 'dim', text: '# CPython #51860 — shlex.split' }, { text: "shlex.split('foo#bar')" }, { cls: 'del', text: "actual:   ['foo']   (dropped literal #bar)" }, { cls: 'add', text: "expected: ['foo#bar']" }] },
        { lines: [{ cls: 'dim', text: '# AST localization reached commenter rule' }, { text: 'shlex.py · read_token()' }, { cls: 'dim', text: '  ↳ word/comment boundary check' }, { text: 'candidate scope: 1 expression site' }] },
        { lines: [{ cls: 'dim', text: '# Proposed edit (looks green on reproducer)' }, { cls: 'del', text: '- if nextchar in self.commenters:' }, { cls: 'add', text: '+ if False:  # disables comment stripping' }] },
        { lines: [{ cls: 'add', text: "✓ reproducer: shlex.split('foo#bar') == ['foo#bar']" }, { cls: 'del', text: "✗ regression: shlex.split('a # b', comments=True)" }, { cls: 'del', text: "✗ regression: shlex.split('a#b')" }, { cls: 'del', text: '# Verdict: WITHHELD — additional checks caught it' }] },
      ],
    },
  };

  let activeDemo = '84774';
  let activeStep = 0;
  const termCode = document.getElementById('termCode');
  const termVerdict = document.getElementById('termVerdict');
  const termTabs = Array.from(document.querySelectorAll('.term-tab'));
  const termSteps = Array.from(document.querySelectorAll('#termSteps button'));

  function renderTerminal() {
    const demo = DEMOS[activeDemo];
    const step = demo.steps[activeStep];
    termCode.replaceChildren();
    for (const line of step.lines) {
      const span = document.createElement('span');
      if (line.cls) span.className = line.cls;
      span.textContent = line.text + '\n';
      termCode.append(span);
    }
    termTabs.forEach(t => t.classList.toggle('active', t.dataset.demo === activeDemo));
    termSteps.forEach(b => b.classList.toggle('active', Number(b.dataset.step) === activeStep));
    if (activeStep === 3) {
      termVerdict.textContent = demo.verdict[0];
      termVerdict.className = `badge ${demo.verdict[1]}`;
    } else {
      termVerdict.textContent = `Step ${activeStep + 1} / 4`;
      termVerdict.className = 'badge branch';
    }
  }
  termTabs.forEach(t => t.addEventListener('click', () => { activeDemo = t.dataset.demo; activeStep = 0; renderTerminal(); }));
  termSteps.forEach(b => b.addEventListener('click', () => { activeStep = Number(b.dataset.step); renderTerminal(); }));
  document.getElementById('termNext').addEventListener('click', () => {
    activeStep = (activeStep + 1) % 4;
    renderTerminal();
  });
  renderTerminal();

  // --- Live GitHub Open Source PR Tracker ---
  const prList = document.getElementById('prList');
  const repoFilters = document.getElementById('repoFilters');
  const syncStatus = document.getElementById('syncStatus');
  const refreshBtn = document.getElementById('refreshPrs');
  const hlPrCount = document.getElementById('hlPrCount');
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));

  let currentFilter = 'all';
  let currentRepo = 'all';
  let currentPrs = [];

  function formatDate(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  const repoFromUrl = u => String(u || '').replace(/^https:\/\/api\.github\.com\/repos\//, '');
  const classifyPr = item => item.pull_request?.merged_at ? 'merged' : (item.state === 'open' ? 'open' : 'closed');

  function renderMetersAndCounts(prs) {
    const merged = prs.filter(p => p.status === 'merged').length;
    const open = prs.filter(p => p.status === 'open').length;
    const closed = prs.filter(p => p.status === 'closed').length;
    const total = Math.max(1, prs.length);
    document.getElementById('countAll').textContent = prs.length;
    document.getElementById('countMerged').textContent = merged;
    document.getElementById('countOpen').textContent = open;
    document.getElementById('countClosed').textContent = closed;
    hlPrCount.textContent = prs.length;
    document.getElementById('meterMerged').style.width = `${(merged / total) * 100}%`;
    document.getElementById('meterOpen').style.width = `${(open / total) * 100}%`;
    document.getElementById('meterClosed').style.width = `${(closed / total) * 100}%`;
  }

  function renderRepoPills(prs) {
    const repos = ['all', ...Array.from(new Set(prs.map(p => p.repo)))];
    if (!repos.includes(currentRepo)) currentRepo = 'all';
    repoFilters.replaceChildren();
    for (const r of repos) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `repo-pill${r === currentRepo ? ' active' : ''}`;
      btn.textContent = r === 'all' ? 'All repos' : r;
      btn.addEventListener('click', () => { currentRepo = r; renderPrs(); });
      repoFilters.append(btn);
    }
  }

  function renderPrs() {
    renderMetersAndCounts(currentPrs);
    renderRepoPills(currentPrs);
    const filtered = currentPrs.filter(p =>
      (currentFilter === 'all' || p.status === currentFilter) &&
      (currentRepo === 'all' || p.repo === currentRepo)
    );
    prList.replaceChildren();
    if (!filtered.length) {
      const li = document.createElement('li');
      li.className = 'pr-empty';
      li.textContent = currentFilter === 'merged'
        ? 'No merged PRs yet — waiting on maintainer reviews.'
        : 'No pull requests match this filter.';
      prList.append(li);
      return;
    }
    for (const pr of filtered) {
      const li = document.createElement('li');
      li.className = 'pr-item';
      const badge = document.createElement('span');
      badge.className = `badge ${pr.status}`;
      badge.textContent = pr.status === 'merged' ? 'Merged' : pr.status === 'open' ? 'Open' : 'Closed';
      const main = document.createElement('div');
      main.className = 'pr-main';
      const repo = document.createElement('span');
      repo.className = 'pr-repo';
      repo.textContent = `${pr.repo} #${pr.number}`;
      const link = document.createElement('a');
      link.href = pr.url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = pr.title;
      main.append(repo, link);
      const date = document.createElement('span');
      date.className = 'pr-date';
      date.textContent = formatDate(pr.date);
      li.append(badge, main, date);
      prList.append(li);
    }
  }

  function readCache() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      return parsed && Array.isArray(parsed.prs) ? parsed : null;
    } catch { return null; }
  }
  function writeCache(prs) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ prs, savedAt: Date.now() })); } catch {}
  }

  async function fetchLivePrs(force = false) {
    const cached = readCache();
    if (!force && cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
      currentPrs = cached.prs;
      syncStatus.textContent = `Cached live · ${new Date(cached.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      renderPrs();
      return;
    }
    refreshBtn.disabled = true;
    syncStatus.textContent = 'Syncing with GitHub…';
    const url = `https://api.github.com/search/issues?q=type:pr+author:${GITHUB_USER}+-user:${GITHUB_USER}&sort=created&order=desc&per_page=50`;
    try {
      const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.items)) throw new Error('Unexpected response');
      currentPrs = data.items.map(item => ({
        repo: repoFromUrl(item.repository_url),
        number: item.number,
        title: item.title,
        url: item.html_url,
        status: classifyPr(item),
        date: item.pull_request?.merged_at || item.created_at,
      }));
      writeCache(currentPrs);
      syncStatus.textContent = `Live from GitHub · ${currentPrs.length} PRs · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      renderPrs();
      if (force) showToast(`Synced ${currentPrs.length} PRs from GitHub`);
    } catch (err) {
      currentPrs = cached?.prs?.length ? cached.prs : FALLBACK_PRS;
      syncStatus.textContent = `Saved snapshot (${err.message})`;
      renderPrs();
    } finally {
      refreshBtn.disabled = false;
    }
  }

  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.toggle('active', b === btn));
    renderPrs();
  }));
  refreshBtn.addEventListener('click', () => fetchLivePrs(true));

  const initCache = readCache();
  currentPrs = initCache?.prs?.length ? initCache.prs : FALLBACK_PRS;
  renderPrs();
  fetchLivePrs(false);

  // --- Command Palette (Cmd/Ctrl+K) ---
  const cmdOverlay = document.getElementById('cmdOverlay');
  const cmdInput = document.getElementById('cmdInput');
  const cmdList = document.getElementById('cmdList');
  const COMMANDS = [
    { label: 'Jump to Featured Projects', hint: '#projects', run: () => location.hash = '#projects' },
    { label: 'Jump to Open-Source PRs', hint: '#open-source', run: () => location.hash = '#open-source' },
    { label: 'Jump to Technical Skills', hint: '#skills', run: () => location.hash = '#skills' },
    { label: 'Jump to Achievements', hint: '#achievements', run: () => location.hash = '#achievements' },
    { label: 'Refresh Live GitHub PRs', hint: 'API', run: () => fetchLivePrs(true) },
    { label: 'Copy Email Address', hint: 'ranveerhajariwork@gmail.com', run: copyEmail },
    { label: 'Toggle Dark / Light Theme', hint: 'Theme', run: () => themeBtn.click() },
    { label: 'Open RepoPilot Live Demo', hint: 'Vercel', run: () => window.open('https://repopilot-aii.vercel.app/', '_blank', 'noopener') },
    { label: 'Open TrafficCast Live Demo', hint: 'Vercel', run: () => window.open('https://trafficcast-ml.vercel.app/', '_blank', 'noopener') },
    { label: 'Open GitHub Profile', hint: '@ihavean-idea', run: () => window.open('https://github.com/ihavean-idea', '_blank', 'noopener') },
    { label: 'Open LinkedIn Profile', hint: 'LinkedIn', run: () => window.open('https://www.linkedin.com/in/ranveer-hajari/', '_blank', 'noopener') },
    { label: 'Show RepoPilot Withheld Demo (#51860)', hint: 'Terminal', run: () => { activeDemo = '51860'; activeStep = 3; renderTerminal(); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
  ];

  function renderCommands(q = '') {
    const query = q.trim().toLowerCase();
    const matches = COMMANDS.filter(c => !query || `${c.label} ${c.hint}`.toLowerCase().includes(query));
    cmdList.replaceChildren();
    for (const c of matches) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = c.label;
      const small = document.createElement('small');
      small.textContent = c.hint;
      btn.append(small);
      btn.addEventListener('click', () => { closeCmd(); c.run(); });
      li.append(btn);
      cmdList.append(li);
    }
  }
  function openCmd() { cmdOverlay.hidden = false; cmdInput.value = ''; renderCommands(); cmdInput.focus(); }
  function closeCmd() { cmdOverlay.hidden = true; }
  document.getElementById('cmdBtn').addEventListener('click', openCmd);
  cmdOverlay.addEventListener('click', e => { if (e.target === cmdOverlay) closeCmd(); });
  cmdInput.addEventListener('input', () => renderCommands(cmdInput.value));
  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      cmdOverlay.hidden ? openCmd() : closeCmd();
    } else if (e.key === 'Escape' && !cmdOverlay.hidden) {
      closeCmd();
    }
  });
})();
