/* Wonder & More — Unified Hub Shell (Progressive Enhancement)
 * Single source of truth for cross-page navigation, Colabs dropdown launcher,
 * slim sticky sub-bar on format pages, live section/prompt Jump search,
 * active-phase pill tracking, Expand/Collapse All, Prev/Next phase links,
 * disabled empty-URL Colab links, schedule helpers, and Back-to-Top navigation.
 */
(function () {
  'use strict';

  const PAGES = [
    { file: 'index.html', label: 'Hub', href: './index.html' },
    { file: 'schedule.html', label: 'Schedule', href: './schedule.html' },
    { file: 'topics.html', label: 'Topics', href: './topics.html' },
    { file: 'discover.html', label: 'Discover', href: './discover.html' },
    { file: 'main-series.html', label: 'Main Series', href: './main-series.html' },
    { file: 'quick-facts.html', label: 'Quick Facts', href: './quick-facts.html' },
    { file: 'longform.html', label: 'Long-Form', href: './longform.html' },
    { file: 'shorts-funnel.html', label: 'Funnels', href: './shorts-funnel.html' },
    { file: 'muse-prompts.html', label: 'Muse', href: './muse-prompts.html' },
    { file: 'config.html', label: 'Config', href: './config.html' },
    { file: 'tools.html', label: 'Tools', href: './tools.html' },
  ];

  // Fallback Drive-only Colab URLs synced with base/versions.json (overridden live when ./versions.json loads).
  const FALLBACK_COLABS = {
    riko_tts: {
      label: 'Riko TTS Colab',
      group: 'create',
      url: 'https://colab.research.google.com/drive/19qXbjj_rUpAXO9DYX63fGow4QoFpNaTG',
      version: '',
    },
    asset_intake: {
      label: 'Asset ZIP Intake',
      group: 'create',
      url: 'https://colab.research.google.com/drive/1gd6CB9KSbGkmcfQG6BGpq9AcfIrUIrAF',
      version: '',
    },
    blender_animation: {
      label: 'Blender 2.5D Animation',
      group: 'create',
      url: 'https://colab.research.google.com/drive/1sNucyp62iVB45HZ6rPxGf-Y49-E1agMt',
      version: '',
    },
    mechanism_clips: {
      label: 'Mechanism Clips',
      group: 'create',
      url: 'https://colab.research.google.com/drive/1vNGpDSW_la1CWVz_cI3g4Qml0z9IA0oo',
      version: '',
    },
    quick_facts_and_main_9x16: {
      label: 'Main & QF Shorts',
      group: 'create',
      url: 'https://colab.research.google.com/drive/1it4NDvDkaMy8bDv7_6caz-G3opt4UIRv',
      version: '',
    },
    longform_16x9: {
      label: 'Long-Form 16:9',
      group: 'create',
      url: 'https://colab.research.google.com/drive/1c56zxrSuDHOMBJevyucSYWnZN8tvV2lS',
      version: '',
    },
    shorts_funnel: {
      label: 'Shorts Funnel',
      group: 'create',
      url: 'https://colab.research.google.com/drive/1POShRuZAJPEoBYgGgDj1Nyim_EfNNMcK',
      version: '',
    },
    youtube_publish: {
      label: 'YouTube Publish',
      group: 'ship',
      url: 'https://colab.research.google.com/drive/1eXP38Pi7KR_Ym3VT9vAh7nezEdBgieSx',
      version: '',
    },
    youtube_analytics: {
      label: 'YouTube Analytics',
      group: 'ship',
      url: 'https://colab.research.google.com/drive/1Zi8OiakTSwlySthth7ymCkfYHCZIvJI-',
      version: '',
    },
    github_pages_publish: {
      label: 'Deploy Hub',
      group: 'ship',
      url: 'https://colab.research.google.com/drive/1eNZpAVsk7s1p2fw0IrYS6NUahxHN8YpL',
      version: '',
    },
    full_backup_tool: {
      label: '1-Click Backup',
      group: 'ship',
      url: 'https://colab.research.google.com/drive/11Z2kg52eD7pgrVL5nIhXIWEOpBRTIRm6',
      version: '',
    },
    phone_control: {
      label: 'Phone Control',
      group: 'ship',
      url: 'https://colab.research.google.com/drive/144PerhhmkrDnlHkKAYDU_sk79wWrkUvv',
      version: '',
    },
    playground: {
      label: 'Playground',
      group: 'other',
      url: 'https://colab.research.google.com/drive/1hbCEv914Bi2qtC5BW1yY0jbDSDs9ONoe',
      version: '',
    },
  };

  const DOC_LINKS = [
    { label: 'Skills & SOP Folder', url: 'https://drive.google.com/drive/folders/1FwsyxJ1dqA_ooToS5VwxhIvfSb8FFGJk' },
    { label: 'GitHub Repo', url: 'https://github.com/wonder-and-more/wonder-and-more.github.io' },
  ];

  function currentPageFile() {
    const raw = (window.location.pathname || '').split('/').pop() || 'index.html';
    return PAGES.some((p) => p.file === raw) ? raw : 'index.html';
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (v === undefined || v === null) return;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, String(v));
      });
    }
    if (Array.isArray(children)) {
      children.forEach((c) => {
        if (c) node.appendChild(c);
      });
    }
    return node;
  }

  // Extract clean heading/summary text without gluing child badge counters (e.g., "Voice0/2").
  function cleanLabel(node) {
    if (!node) return '';
    const clone = node.cloneNode(true);
    clone
      .querySelectorAll('.chk-count, .grp-count, .badge, .pill, .phase-meta, .summary-right, .phase-badge, .ref-badge')
      .forEach((junk) => junk.remove());
    return (clone.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function truncateWord(text, maxLen) {
    const s = (text || '').replace(/\s+/g, ' ').trim();
    if (s.length <= maxLen) return s;
    const cut = s.slice(0, maxLen).replace(/\s+\S*$/, '').replace(/[\s,:;\-–—&+/]+$/, '').trim();
    return (cut || s.slice(0, maxLen).trim()) + '…';
  }

  function disableAnchorAsSoon(anchor, suffix) {
    if (!anchor) return;
    anchor.removeAttribute('href');
    anchor.setAttribute('aria-disabled', 'true');
    anchor.setAttribute('tabindex', '-1');
    anchor.classList.add('is-disabled');
    if (suffix && !anchor.textContent.includes(suffix)) {
      anchor.textContent = `${anchor.textContent.trim()} (${suffix})`;
    }
  }

  // Colab opens a plain link with the browser's first Google account, but the notebooks are private to one account.
  // So this browser remembers that account's place in Google's list. Only a number: this page is public.
  const COLAB_ACCOUNT_KEY = 'wmColabAccount';
  const COLAB_ACCOUNTS = [['0', 'First account'], ['1', 'Second account'], ['2', 'Third account'], ['3', 'Fourth account']];
  const wmColab = {
    account() {
      let saved = '';
      try { saved = localStorage.getItem(COLAB_ACCOUNT_KEY) || ''; } catch (e) { /* Private window: use the first account. */ }
      return COLAB_ACCOUNTS.some(([number]) => number === saved) ? saved : '0';
    },
    choose(number) {
      try { localStorage.setItem(COLAB_ACCOUNT_KEY, number); } catch (e) { /* It then works like the first account. */ }
    },
    link(href) {
      if (!/^https:\/\/colab\.research\.google\.com\//.test(href || '')) return href;
      const url = new URL(href);
      url.searchParams.delete('authuser');
      if (wmColab.account() !== '0') url.searchParams.set('authuser', wmColab.account());
      return url.toString();
    },
  };
  window.wmColab = wmColab;
  // Set just before the link is used, so it also covers links that a page builds later, a middle click and a long press.
  ['pointerdown', 'click'].forEach((type) => document.addEventListener(type, (e) => {
    const a = e.target && e.target.closest ? e.target.closest('a[href^="https://colab.research.google.com/"]') : null;
    if (a) a.href = wmColab.link(a.href);
  }, true));

  function colabAccountBox() {
    const select = el('select', { class: 'wm-account-select', id: 'wmColabAccount' });
    COLAB_ACCOUNTS.forEach(([number, label]) => {
      select.appendChild(el('option', { value: number, text: label, selected: number === wmColab.account() ? '' : null }));
    });
    select.addEventListener('change', () => wmColab.choose(select.value));
    return el('div', { class: 'wm-account' }, [
      el('label', { for: 'wmColabAccount', text: 'Open Colabs with' }),
      select,
      el('p', { text: 'If Colab says you have no access, pick another one. Saved in this browser only.' }),
    ]);
  }

  function buildColabMenuItems(menuEl, colabsData) {
    menuEl.innerHTML = '';
    menuEl.appendChild(colabAccountBox());
    const merged = {};
    Object.keys(FALLBACK_COLABS).forEach((k) => {
      const live = colabsData && colabsData[k];
      merged[k] = {
        label: FALLBACK_COLABS[k].label,
        group: FALLBACK_COLABS[k].group,
        url: live && typeof live.url === 'string' ? live.url : FALLBACK_COLABS[k].url,
        version: live && live.version ? String(live.version) : FALLBACK_COLABS[k].version,
      };
    });

    const groups = [
      { key: 'create', title: 'Create & Render Colabs' },
      { key: 'ship', title: 'Ship & Maintain' },
      { key: 'other', title: 'Sandbox' },
    ];

    groups.forEach((g) => {
      const items = Object.values(merged).filter((item) => item.group === g.key);
      if (!items.length) return;
      menuEl.appendChild(el('div', { class: 'wm-menu-group', text: g.title }));
      items.forEach((item) => {
        const hasUrl = !!item.url;
        const a = el('a', {
          class: hasUrl ? 'wm-menu-item' : 'wm-menu-item is-disabled',
          href: hasUrl ? item.url : null,
          target: hasUrl ? '_blank' : null,
          rel: hasUrl ? 'noopener' : null,
          role: 'menuitem',
          'aria-disabled': hasUrl ? null : 'true',
        });
        a.appendChild(el('span', { text: `${hasUrl ? '▶ ' : ''}${item.label}` }));
        a.appendChild(
          el('span', {
            class: 'wm-menu-ver',
            text: hasUrl ? (item.version ? `v${item.version}` : 'Open') : 'No URL yet',
          })
        );
        menuEl.appendChild(a);
      });
    });

    menuEl.appendChild(el('div', { class: 'wm-menu-divider', role: 'separator' }));
    menuEl.appendChild(el('div', { class: 'wm-menu-group', text: 'Docs & Repo' }));
    DOC_LINKS.forEach((doc) => {
      const a = el('a', {
        class: 'wm-menu-item',
        href: doc.url,
        target: '_blank',
        rel: 'noopener',
        role: 'menuitem',
      });
      a.appendChild(el('span', { text: doc.label }));
      a.appendChild(el('span', { class: 'wm-menu-ver', text: '↗' }));
      menuEl.appendChild(a);
    });
  }

  function buildTopBar(currentFile) {
    const bar = el('div', { class: 'wm-topbar', role: 'banner' });
    const inner = el('div', { class: 'wm-topbar-inner' });

    const brand = el('a', { class: 'wm-brand', href: './index.html', 'aria-label': 'Wonder and More Hub Home' }, [
      el('span', { class: 'wm-brand-dot', 'aria-hidden': 'true', text: 'W' }),
      el('span', { text: 'Wonder & More' }),
    ]);

    const nav = el('nav', { class: 'wm-nav-links', 'aria-label': 'Site pages' });
    PAGES.forEach((p) => {
      const isCurrent = p.file === currentFile;
      nav.appendChild(
        el('a', {
          class: isCurrent ? 'wm-nav-link active' : 'wm-nav-link',
          href: p.href,
          'aria-current': isCurrent ? 'page' : null,
          text: p.label,
        })
      );
    });

    const colabWrap = el('div', { class: 'wm-colab-wrap' });
    const colabBtn = el('button', {
      type: 'button',
      class: 'wm-colab-btn',
      id: 'wmColabMenuBtn',
      'aria-expanded': 'false',
      'aria-haspopup': 'menu',
      'aria-controls': 'wmColabMenu',
      text: 'Colabs ▾',
    });
    const colabMenu = el('div', {
      class: 'wm-colab-menu',
      id: 'wmColabMenu',
      role: 'menu',
      hidden: '',
    });
    buildColabMenuItems(colabMenu, null);
    colabWrap.appendChild(colabBtn);
    colabWrap.appendChild(colabMenu);

    const burger = el('button', {
      type: 'button',
      class: 'wm-burger-btn',
      id: 'wmBurgerBtn',
      'aria-label': 'Toggle page menu',
      'aria-expanded': 'false',
      'aria-controls': 'wmMobileDrawer',
      text: '☰',
    });

    const drawer = el('nav', {
      class: 'wm-mobile-drawer',
      id: 'wmMobileDrawer',
      'aria-label': 'Mobile site pages',
      hidden: '',
    });
    PAGES.forEach((p) => {
      const isCurrent = p.file === currentFile;
      drawer.appendChild(
        el('a', {
          class: isCurrent ? 'wm-nav-link active' : 'wm-nav-link',
          href: p.href,
          'aria-current': isCurrent ? 'page' : null,
          text: p.label,
        })
      );
    });

    const actions = el('div', { class: 'wm-topbar-actions' }, [colabWrap, burger]);
    inner.appendChild(brand);
    inner.appendChild(nav);
    inner.appendChild(actions);
    bar.appendChild(inner);

    const closeAll = () => {
      colabMenu.hidden = true;
      colabBtn.setAttribute('aria-expanded', 'false');
      drawer.hidden = true;
      burger.setAttribute('aria-expanded', 'false');
    };

    colabBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = colabMenu.hidden;
      closeAll();
      if (willOpen) {
        colabMenu.hidden = false;
        colabBtn.setAttribute('aria-expanded', 'true');
      }
    });

    burger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = drawer.hidden;
      closeAll();
      if (willOpen) {
        drawer.hidden = false;
        burger.setAttribute('aria-expanded', 'true');
      }
    });

    document.addEventListener('click', (e) => {
      if (!colabWrap.contains(e.target) && !drawer.contains(e.target) && e.target !== burger) {
        closeAll();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAll();
    });

    const skip = document.body.querySelector('.skip-link');
    if (skip && skip.nextSibling) {
      document.body.insertBefore(bar, skip.nextSibling);
      document.body.insertBefore(drawer, bar.nextSibling);
    } else {
      document.body.prepend(drawer);
      document.body.prepend(bar);
    }

    return colabMenu;
  }

  function buildJumpIndex() {
    const items = [];
    const seen = new Set();
    const push = (id, rawNode, fallbackText, kind) => {
      const title = truncateWord(rawNode ? cleanLabel(rawNode) : fallbackText, 88);
      if (!id || !title || seen.has(id)) return;
      seen.add(id);
      items.push({ id, title, kind });
    };

    document.querySelectorAll('section.phase-card[id], section.guide-card[id], section.card[id]').forEach((sec) => {
      const h = sec.querySelector('h2, h3');
      if (h) push(sec.id, h, sec.id, sec.classList.contains('phase-card') ? 'Phase' : 'Section');
    });

    document.querySelectorAll('details[id]').forEach((det) => {
      const s = det.querySelector('summary');
      if (s) push(det.id, s, det.id, 'Reference');
    });

    document.querySelectorAll('.prompt-card[id], .prompt-box').forEach((box, idx) => {
      let id = box.id;
      const host = box.closest('[id]');
      if (!id && host) id = host.id;
      const kicker = box.querySelector('.prompt-kicker, .prompt-title, .card-title');
      if (kicker && id) {
        const title = truncateWord(cleanLabel(kicker), 88);
        const key = `${id}::${title.slice(0, 32)}`;
        if (title && !seen.has(key)) {
          seen.add(key);
          items.push({ id, title, kind: 'Prompt' });
        }
      } else if (!id && kicker) {
        box.id = `wm-prompt-${idx + 1}`;
        push(box.id, kicker, box.id, 'Prompt');
      }
    });

    document.querySelectorAll('details:not([id]):not(.field-help) > summary').forEach((sum, idx) => {
      const det = sum.parentElement;
      if (!det.id) det.id = `wm-det-${idx + 1}`;
      const label = cleanLabel(sum);
      if (label && label.length <= 120) push(det.id, null, label, 'Accordion');
    });

    return items;
  }

  function enhanceFormatSubbar() {
    const header = document.querySelector('header');
    if (!header) return false;
    const progressWrap = header.querySelector('.progress-wrap');
    const navPills = header.querySelector('nav.nav-pills');
    if (!navPills) return false;

    const subbar = el('div', { class: 'wm-subbar', role: 'region', 'aria-label': 'Page progress and section jump' });
    const inner = el('div', { class: 'wm-subbar-inner' });

    const topRow = el('div', { class: 'wm-subbar-top' });
    if (progressWrap) topRow.appendChild(progressWrap);

    const tools = el('div', { class: 'wm-subbar-tools' });
    const jumpToggle = el('button', {
      type: 'button',
      class: 'wm-tool-btn',
      id: 'wmJumpToggle',
      'aria-expanded': 'false',
      title: 'Jump to any phase, prompt, or accordion (/)',
      text: '⌕ Jump',
    });
    const topInlineBtn = el('button', {
      type: 'button',
      class: 'wm-tool-btn',
      id: 'wmSubbarTopBtn',
      title: 'Scroll to top',
      'aria-label': 'Scroll to top',
      text: '↑ Top',
    });
    topInlineBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    tools.appendChild(jumpToggle);
    tools.appendChild(topInlineBtn);
    topRow.appendChild(tools);

    const jumpPanel = el('div', { class: 'wm-jump-panel', hidden: '' });
    const jumpRow = el('div', { class: 'wm-jump-row' });
    const jumpInput = el('input', {
      type: 'search',
      class: 'wm-jump-input',
      id: 'wmJumpInput',
      placeholder: 'Jump to phase or prompt...',
      'aria-label': 'Search sections and prompts',
    });
    const jumpClose = el('button', {
      type: 'button',
      class: 'wm-tool-btn',
      text: 'Close',
    });
    jumpRow.appendChild(jumpInput);
    jumpRow.appendChild(jumpClose);
    const jumpResults = el('div', { class: 'wm-jump-results' });
    jumpPanel.appendChild(jumpRow);
    jumpPanel.appendChild(jumpResults);

    inner.appendChild(topRow);
    inner.appendChild(navPills);
    inner.appendChild(jumpPanel);
    subbar.appendChild(inner);

    header.parentNode.insertBefore(subbar, header.nextSibling);

    let jumpIndex = null;
    const renderResults = (query) => {
      if (!jumpIndex) jumpIndex = buildJumpIndex();
      jumpResults.innerHTML = '';
      const q = (query || '').trim().toLowerCase();
      const hits = q
        ? jumpIndex.filter((it) => it.title.toLowerCase().includes(q) || it.id.toLowerCase().includes(q))
        : jumpIndex.slice(0, 12);
      if (!hits.length) {
        jumpResults.appendChild(el('div', { class: 'wm-jump-empty', text: 'No matching sections or prompts.' }));
        return;
      }
      hits.slice(0, 18).forEach((it) => {
        const a = el('a', { class: 'wm-jump-hit', href: `#${it.id}` });
        a.appendChild(el('span', { text: it.title }));
        a.appendChild(el('span', { class: 'wm-jump-kind', text: it.kind }));
        a.addEventListener('click', () => {
          const target = document.getElementById(it.id);
          if (target) {
            const det = target.tagName === 'DETAILS' ? target : target.closest('details');
            if (det) det.open = true;
            let parent = target.parentElement;
            while (parent) {
              if (parent.tagName === 'DETAILS') parent.open = true;
              parent = parent.parentElement;
            }
          }
          jumpPanel.hidden = true;
          jumpToggle.setAttribute('aria-expanded', 'false');
        });
        jumpResults.appendChild(a);
      });
    };

    const toggleJump = (forceOpen) => {
      const open = typeof forceOpen === 'boolean' ? forceOpen : jumpPanel.hidden;
      jumpPanel.hidden = !open;
      jumpToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        renderResults(jumpInput.value);
        setTimeout(() => jumpInput.focus(), 20);
      }
    };

    jumpToggle.addEventListener('click', () => toggleJump());
    jumpClose.addEventListener('click', () => toggleJump(false));
    jumpInput.addEventListener('input', () => renderResults(jumpInput.value));

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) {
        e.preventDefault();
        toggleJump(true);
      } else if (e.key === 'Escape' && !jumpPanel.hidden) {
        toggleJump(false);
      }
    });

    // Active-phase tracking (scrolls ONLY the horizontal pill container — never jumps the page vertically).
    const pills = Array.from(navPills.querySelectorAll('a.nav-pill[href^="#"]'));
    const pillById = {};
    pills.forEach((p) => {
      const id = (p.getAttribute('href') || '').slice(1);
      if (id) pillById[id] = p;
    });
    const observed = Object.keys(pillById)
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if ('IntersectionObserver' in window && observed.length) {
      let lastId = null;
      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((en) => en.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (!visible.length) return;
          const id = visible[0].target.id;
          if (id === lastId) return;
          lastId = id;
          pills.forEach((p) => p.classList.remove('wm-active-pill'));
          const active = pillById[id];
          if (active) {
            active.classList.add('wm-active-pill');
            if (navPills.scrollWidth > navPills.clientWidth) {
              const targetLeft = active.offsetLeft - (navPills.clientWidth / 2) + (active.offsetWidth / 2);
              navPills.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
            }
          }
        },
        { rootMargin: '-120px 0px -65% 0px', threshold: [0, 0.2] }
      );
      observed.forEach((node) => io.observe(node));
    }

    return true;
  }

  function addPhasePagers() {
    const phases = Array.from(document.querySelectorAll('section.phase-card[id]'));
    if (phases.length < 2) return;
    const navPills = document.querySelector('.nav-pills');
    const pillText = (id) => {
      if (!navPills) return '';
      const p = navPills.querySelector(`a.nav-pill[href="#${id}"]`);
      return p ? p.textContent.replace(/\s+/g, ' ').trim() : '';
    };
    const labelOf = (sec) => {
      const fromPill = pillText(sec.id);
      if (fromPill) return truncateWord(fromPill, 44);
      const h = sec.querySelector('h2, h3');
      return truncateWord(h ? cleanLabel(h) : sec.id, 44);
    };

    phases.forEach((sec, i) => {
      if (sec.querySelector('.wm-phase-pager')) return;
      const pager = el('div', { class: 'wm-phase-pager', 'aria-label': 'Phase navigation' });
      if (i > 0) {
        const prev = phases[i - 1];
        pager.appendChild(el('a', { class: 'wm-pager-link', href: `#${prev.id}`, text: `← ${labelOf(prev)}` }));
      } else {
        pager.appendChild(el('span'));
      }
      if (i < phases.length - 1) {
        const next = phases[i + 1];
        pager.appendChild(el('a', { class: 'wm-pager-link', href: `#${next.id}`, text: `${labelOf(next)} →` }));
      }
      sec.appendChild(pager);
    });
  }

  function addExpandCollapseToolbar() {
    const main = document.querySelector('main');
    if (!main) return;
    const detailsList = Array.from(main.querySelectorAll('details:not(.field-help)'));
    if (detailsList.length < 3) return;
    if (document.getElementById('wmAccToolbar')) return;

    const toolbar = el('div', { class: 'wm-acc-toolbar', id: 'wmAccToolbar' });
    const expandBtn = el('button', { type: 'button', class: 'wm-acc-btn', text: 'Expand all sections' });
    const collapseBtn = el('button', { type: 'button', class: 'wm-acc-btn', text: 'Collapse all' });
    expandBtn.addEventListener('click', () => {
      main.querySelectorAll('details:not(.field-help)').forEach((d) => { d.open = true; });
    });
    collapseBtn.addEventListener('click', () => {
      main.querySelectorAll('details:not(.field-help)').forEach((d) => { d.open = false; });
    });
    toolbar.appendChild(expandBtn);
    toolbar.appendChild(collapseBtn);

    const firstDet = detailsList[0];
    if (firstDet && firstDet.parentNode) {
      firstDet.parentNode.insertBefore(toolbar, firstDet);
    }
  }

  // Only add floating ↑ button on pages WITHOUT a sticky sub-bar (format pages have ↑ Top inline in sub-bar).
  function addBackToTopButton() {
    if (document.getElementById('wmTopBtn')) return;
    const btn = el('button', {
      type: 'button',
      class: 'wm-top-btn',
      id: 'wmTopBtn',
      'aria-label': 'Back to top',
      title: 'Back to top',
      text: '↑',
    });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(btn);

    const onScroll = () => {
      btn.classList.toggle('show', window.scrollY > 420);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function enhanceIndexPage(versionsData) {
    const pgEl = document.getElementById('lnk_colab_playground');
    const pgUrl = versionsData && versionsData.colabs && versionsData.colabs.playground
      ? versionsData.colabs.playground.url
      : '';
    if (pgEl && !pgUrl) {
      disableAnchorAsSoon(pgEl, 'No URL yet');
    }
  }

  function enhanceSchedulePage() {
    const nextHint = document.getElementById('wmNextUpload');
    if (nextHint) {
      const now = new Date();
      const istMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (5.5 * 3600000);
      const slots = [
        { dow: 1, name: 'Monday', time: '18:00 IST', fmt: 'Main Series Story Short', href: './main-series.html' },
        { dow: 3, name: 'Wednesday', time: '18:00 IST', fmt: 'Quick Facts Tight Short', href: './quick-facts.html' },
        { dow: 5, name: 'Friday', time: '18:00 IST (Wks 3–6: 20:30–21:30 IST)', fmt: 'Main Series Story Short', href: './main-series.html' },
      ];
      let best = null;
      for (let d = 0; d < 8; d++) {
        const probe = new Date(istMs + d * 86400000);
        const match = slots.find((s) => s.dow === probe.getDay());
        if (!match) continue;
        if (d === 0 && probe.getHours() >= 18) continue;
        best = { slot: match, daysAway: d };
        break;
      }
      if (best) {
        const when = best.daysAway === 0 ? 'Today' : best.daysAway === 1 ? 'Tomorrow' : best.slot.name;
        nextHint.innerHTML = '';
        nextHint.appendChild(document.createTextNode(`${when} · ${best.slot.time} — `));
        nextHint.appendChild(el('a', { href: best.slot.href, text: `${best.slot.fmt}\u00a0→` }));
      }
    }
  }

  // Any <a data-colab="versions.json key"> gets its live URL and version here.
  function bindColabLinks(colabs) {
    document.querySelectorAll('a[data-colab]').forEach((a) => {
      const entry = colabs[a.dataset.colab];
      if (!entry) return;
      if (entry.url) a.href = entry.url;
      if (entry.version) a.textContent = `${a.textContent.trim().replace(/ v[\d.]+$/, '')} v${entry.version}`;
    });
  }

  async function refreshVersions(colabMenu) {
    try {
      const res = await fetch('./versions.json', { cache: 'no-store' });
      if (!res.ok) return null;
      const v = await res.json();
      if (v && v.colabs) {
        buildColabMenuItems(colabMenu, v.colabs);
        bindColabLinks(v.colabs);
      }
      syncPageFooter(currentPageFile(), v);
      return v;
    } catch (e) {
      return null;
    }
  }

  const PAGE_FORMAT_MAP = {
    'quick-facts.html': 'qf',
    'main-series.html': 'main',
    'longform.html': 'lf',
  };

  const FOOTER_LABELS = {
    'quick-facts.html': 'Quick Facts & 9:16 Shorts Cheat Sheet',
    'main-series.html': 'Main Series 9:16 Shorts Cheat Sheet',
    'longform.html': 'Long-Form 16:9 Cheat Sheet',
    'shorts-funnel.html': 'Long-Form to Shorts Funnel Cheat Sheet',
  };

  function ensurePageFooter(file) {
    if (!FOOTER_LABELS[file]) return;
    if (document.getElementById('pageFooter') || document.getElementById('hubFooter') || document.querySelector('body > footer')) return;
    const footer = el('footer', { id: 'pageFooter' });
    footer.textContent = `Wonder & More • ${FOOTER_LABELS[file]}`;
    const main = document.querySelector('main');
    if (main && main.parentNode) main.parentNode.insertBefore(footer, main.nextSibling);
    else document.body.appendChild(footer);
  }

  function syncPageFooter(file, versionsData) {
    const footer = document.getElementById('pageFooter');
    const label = FOOTER_LABELS[file];
    if (!footer || !label) return;
    const ver = versionsData && versionsData.github_pages_hub && versionsData.github_pages_hub[file];
    footer.textContent = ver
      ? `Wonder & More • ${label} (v${ver})`
      : `Wonder & More • ${label}`;
  }

  function setFieldAndEmit(id, value) {
    if (value === undefined || value === null || value === '') return false;
    const node = document.getElementById(id);
    if (!node) return false;
    if (node.tagName === 'SELECT') {
      const hasMatch = Array.from(node.options).some((o) => o.value === String(value));
      if (!hasMatch) return false;
    }
    node.value = String(value);
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function formatBriefText(t) {
    const proof = (t.archival_proof || []).map((p) => `- ${p.label}: ${p.url}`).join('\n');
    const sources = (t.primary_sources || []).map((s) => `- [${s.level || '?'}] ${s.citation}: ${s.url}`).join('\n');
    return [
      `${t.episode_id} (${t.format}) — ${t.title}`,
      `Folder: ${t.folder || ''}`,
      `Slot: ${t.target_week || ''} ${t.slot_day || ''} | Status: ${t.status}`,
      `Pillar: ${t.pillar} | Lane: ${t.editorial_lane} | Engine: ${t.story_engine} | Cluster: ${t.topic_cluster}`,
      `India-rooted: ${t.india_rooted ? 'Yes' : 'No'} | Ending: ${t.ending_mode}`,
      `0-2s visual: ${t.hook_0_2s_visual || ''}`,
      `Hook seed: ${t.hook_line_seed || ''}`,
      `Thumb: ${t.thumb_concept || ''}`,
      `Pinned comment: ${t.pinned_comment_seed || ''}`,
      t.epistemic_note ? `Epistemic note: ${t.epistemic_note}` : '',
      t.costume_prop_hint ? `Wonder / Costume hint: ${t.costume_prop_hint}` : '',
      proof ? `Archival proof:\n${proof}` : '',
      sources ? `Primary sources:\n${sources}` : '',
    ].filter(Boolean).join('\n');
  }

  function renderBriefCard(container, t) {
    container.innerHTML = '';
    if (!t) {
      container.hidden = true;
      return;
    }
    const det = el('details', { class: 'wm-tq-brief', open: '' });
    det.appendChild(el('summary', null, [
      el('span', { text: `Locked Brief — ${t.episode_id} (${t.target_week || ''} ${t.slot_day || ''}) · ${t.status}` }),
      el('span', { 'aria-hidden': 'true', text: '▼' }),
    ]));
    const body = el('div', { class: 'wm-tq-brief-body' });
    const addLine = (label, val) => {
      if (!val) return;
      const div = el('div');
      div.appendChild(el('strong', { text: `${label}: ` }));
      div.appendChild(document.createTextNode(val));
      body.appendChild(div);
    };
    addLine('Lane / Engine / Cluster', `${t.editorial_lane} · ${t.story_engine} · ${t.topic_cluster}${t.india_rooted ? ' · India-rooted' : ''}`);
    addLine('0–2s Visual Proof', t.hook_0_2s_visual);
    addLine('Hook Seed', t.hook_line_seed);
    addLine('Thumb Concept', t.thumb_concept);
    addLine('Pinned Comment', t.pinned_comment_seed);
    addLine('Wonder / Costume Hint', t.costume_prop_hint);
    addLine('Epistemic Note', t.epistemic_note);

    if (t.archival_proof && t.archival_proof.length) {
      const pDiv = el('div');
      pDiv.appendChild(el('strong', { text: 'Archival Proof: ' }));
      t.archival_proof.forEach((p, idx) => {
        if (idx > 0) pDiv.appendChild(document.createTextNode(' · '));
        pDiv.appendChild(el('a', { href: p.url, target: '_blank', rel: 'noopener', text: p.label }));
      });
      body.appendChild(pDiv);
    }
    if (t.primary_sources && t.primary_sources.length) {
      const sDiv = el('div');
      sDiv.appendChild(el('strong', { text: 'Primary Sources: ' }));
      t.primary_sources.forEach((s, idx) => {
        if (idx > 0) sDiv.appendChild(document.createTextNode(' · '));
        sDiv.appendChild(el('a', { href: s.url, target: '_blank', rel: 'noopener', text: `[${s.level || '?'}] ${s.citation}` }));
      });
      body.appendChild(sDiv);
    }

    const actions = el('div', { class: 'wm-tq-brief-actions' });
    const copyBtn = el('button', { type: 'button', class: 'wm-tq-mini-btn', text: 'Copy Stage 0 Brief' });
    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(formatBriefText(t)).then(
        () => { copyBtn.textContent = '✓ Copied Brief'; setTimeout(() => { copyBtn.textContent = 'Copy Stage 0 Brief'; }, 1600); },
        () => { copyBtn.textContent = 'Copy blocked'; }
      );
    });
    actions.appendChild(copyBtn);
    body.appendChild(actions);

    det.appendChild(body);
    container.appendChild(det);
    container.hidden = false;
  }

  function applyTopicToPage(fmt, t, msgEl, briefWrap) {
    if (!t) return;
    if (fmt === 'qf') {
      setFieldAndEmit('global_qf_id', t.episode_id);
      setFieldAndEmit('global_topic', t.title);
      setFieldAndEmit('p2a_folder', t.folder);
    } else if (fmt === 'main') {
      setFieldAndEmit('global_ep_id', t.episode_id);
      setFieldAndEmit('global_topic', t.title);
      setFieldAndEmit('g2_folder', t.folder);
    } else if (fmt === 'lf') {
      setFieldAndEmit('global_lf_id', t.episode_id);
      setFieldAndEmit('global_topic', t.search_intent_title || t.title);
      setFieldAndEmit('p2a_folder', t.folder);
      setFieldAndEmit('global_pillar', t.pillar);
    }
    renderBriefCard(briefWrap, t);
    if (msgEl) {
      msgEl.className = 'wm-tq-msg ok';
      msgEl.textContent = `Loaded ${t.episode_id} (${t.status}) — synced fields & brief card updated. Optional: skip Phase 1/Step 0 discovery.`;
    }
  }

  async function enhanceTopicLoader(file) {
    const fmt = PAGE_FORMAT_MAP[file];
    if (!fmt) return;
    const anchor = document.querySelector('.session-card');
    if (!anchor || !anchor.parentNode || document.getElementById('wmTqLoader')) return;

    const wrap = el('section', { class: 'wm-tq-loader', id: 'wmTqLoader', 'aria-label': 'Pre-locked topic loader' });
    const head = el('div', { class: 'wm-tq-head' }, [
      el('span', { class: 'wm-tq-title', text: '📋 Load Pre-Locked Topic (topic_queue.json)' }),
      el('a', { class: 'wm-tq-board-link', href: './topics.html', text: 'Manage Queue →' }),
    ]);
    const sel = el('select', { class: 'wm-tq-select', id: 'wmTqSelect', 'aria-label': 'Select pre-locked topic' }, [
      el('option', { value: '', text: 'Loading pre-locked topics…' }),
    ]);
    const btn = el('button', { type: 'button', class: 'wm-tq-load-btn', id: 'wmTqLoadBtn', text: 'Load Topic', disabled: '' });
    const msg = el('div', { class: 'wm-tq-msg', id: 'wmTqMsg', text: 'Optional — manual entry below always works.' });
    const briefWrap = el('div', { id: 'wmTqBriefWrap', hidden: '' });

    wrap.appendChild(head);
    wrap.appendChild(el('div', { class: 'wm-tq-row' }, [sel, btn]));
    wrap.appendChild(msg);
    wrap.appendChild(briefWrap);
    anchor.parentNode.insertBefore(wrap, anchor);

    try {
      const res = await fetch('./topic_queue.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const hidden = new Set(['PUBLISHED', 'DROPPED']);
      const items = (data.topics || [])
        .filter((t) => t.format === fmt && !hidden.has(t.status))
        .sort((a, b) => (a.order || 999) - (b.order || 999));

      sel.innerHTML = '';
      if (!items.length) {
        sel.appendChild(el('option', { value: '', text: 'No queued topics for this format' }));
        msg.textContent = 'Add topics to base/topic_queue.json or type manually below.';
        return;
      }
      sel.appendChild(el('option', { value: '', text: `Pick a ${fmt.toUpperCase()} topic (${items.length} ready)…` }));
      items.forEach((t) => {
        const slot = `${t.target_week || ''} ${t.slot_day || ''}`.trim();
        sel.appendChild(el('option', {
          value: t.episode_id || t.queue_id,
          text: `${t.episode_id} [${t.status}${slot ? ` · ${slot}` : ''}] — ${t.title}`,
        }));
      });
      btn.disabled = false;

      const byId = new Map(items.map((t) => [t.episode_id || t.queue_id, t]));
      btn.addEventListener('click', () => {
        const picked = byId.get(sel.value);
        if (!picked) {
          msg.className = 'wm-tq-msg';
          msg.textContent = 'Select a topic from the dropdown first.';
          return;
        }
        applyTopicToPage(fmt, picked, msg, briefWrap);
      });

      const params = new URLSearchParams(window.location.search || '');
      const urlTopic = params.get('topic');
      if (urlTopic && byId.has(urlTopic)) {
        sel.value = urlTopic;
        // Wait one tick so page's own DOMContentLoaded handlers finish binding
        setTimeout(() => applyTopicToPage(fmt, byId.get(urlTopic), msg, briefWrap), 50);
      }
    } catch (e) {
      sel.innerHTML = '';
      sel.appendChild(el('option', { value: '', text: 'topic_queue.json unavailable' }));
      msg.textContent = 'Manual entry below still works normally.';
    }
  }

  function injectFieldHelp(control, entry) {
    if (!entry || !entry.short) return;
    const anchor = (control.matches('input[type="checkbox"], input[type="radio"]') && control.closest('label'))
      ? control.closest('label')
      : control;
    if (anchor.nextElementSibling && anchor.nextElementSibling.classList.contains('field-help')) return;
    const details = document.createElement('details');
    details.className = 'field-help';
    const summary = document.createElement('summary');
    summary.textContent = 'What is this?';
    details.appendChild(summary);
    const body = document.createElement('p');
    body.textContent = entry.short;
    details.appendChild(body);
    if (entry.default) {
      const def = document.createElement('p');
      def.textContent = 'Default: ' + entry.default;
      details.appendChild(def);
    }
    if (entry.prompts && entry.prompts.length) {
      const changes = document.createElement('p');
      const tag = (id) => document.querySelector(`#box_${id} .prompt-tag`);
      changes.textContent = 'Changes: ' + entry.prompts.map((id) => (tag(id) ? tag(id).textContent : id)).join(', ');
      details.appendChild(changes);
    }
    if (entry.config_key) {
      const link = document.createElement('a');
      link.href = './config.html#' + encodeURIComponent(entry.config_key);
      link.textContent = 'Config: ' + entry.config_key;
      details.appendChild(link);
    }
    anchor.insertAdjacentElement('afterend', details);
  }

  async function enhanceFieldHelp() {
    const controls = Array.from(document.querySelectorAll('[data-help]'));
    if (!controls.length) return;
    let fields = {};
    try {
      const res = await fetch('./field_help.json', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        fields = data.fields || data || {};
      }
    } catch (e) {
      fields = {};
    }
    controls.forEach((control) => {
      const key = control.getAttribute('data-help');
      injectFieldHelp(control, fields[key]);
    });
  }

  let loadedHubConfig = null;
  let localCmdRefresh = null;

  function hubCfg(path, fallback) {
    let cur = loadedHubConfig;
    String(path || '').split('.').forEach((part) => {
      if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, part)) cur = cur[part];
      else cur = undefined;
    });
    return (cur === undefined || cur === null || cur === '') ? fallback : cur;
  }

  function hubBaseDir() {
    return String(hubCfg('paths.base_dir', 'base')).replace(/\/+$/, '') || 'base';
  }

  function hubEpisodesDir() {
    return String(hubCfg('paths.episodes_dir', 'episodes')).replace(/\/+$/, '') || 'episodes';
  }

  function hubCategory(fmt) {
    const fallback = { qf: 'quick_facts', main: 'main_series', lf: 'long_form' }[fmt] || fmt;
    return String(hubCfg(`paths.episode_categories.${fmt}`, fallback));
  }

  function hubWhisperModel() {
    return String(hubCfg('whisper.model_size', 'small.en'));
  }

  function hubDefaultRole() {
    return String(hubCfg('blender_lab.default_role', 'engineer'));
  }

  async function loadHubConfig() {
    try {
      const res = await fetch('./config.json', { cache: 'no-store' });
      if (res.ok) loadedHubConfig = await res.json();
    } catch (e) {
      loadedHubConfig = null;
    }
    if (typeof localCmdRefresh === 'function') localCmdRefresh();
    return loadedHubConfig;
  }

  const LOCAL_CMD_META = {
    'quick-facts.html': {
      fmt: 'qf',
      folderPlaceholder: '<FOLDER>',
      idPlaceholder: '<QF_ID>',
      renderCmd: (epDir) => {
        const base = hubBaseDir();
        const asm = String(hubCfg('paths.shorts_assembler_dir', 'shorts_assembler'));
        return `python ${base}/${asm}/assemble_short.py --base_dir ${base}/${asm} --episode "${epDir}" --whisper_model ${hubWhisperModel()} --remove_wm --whisper --sync_shot_cuts --caption_supersample 2`;
      },
      renderTag: 'Shorts CLI',
    },
    'main-series.html': {
      fmt: 'main',
      folderPlaceholder: '<FOLDER>',
      idPlaceholder: '<EP_ID>',
      renderCmd: (epDir) => {
        const base = hubBaseDir();
        const asm = String(hubCfg('paths.shorts_assembler_dir', 'shorts_assembler'));
        return `python ${base}/${asm}/assemble_short.py --base_dir ${base}/${asm} --episode "${epDir}" --whisper_model ${hubWhisperModel()} --remove_wm --whisper --sync_shot_cuts --caption_supersample 2`;
      },
      renderTag: 'Shorts CLI',
    },
    'longform.html': {
      fmt: 'lf',
      folderPlaceholder: '<LF_FOLDER>',
      idPlaceholder: '<LF_ID>',
      renderCmd: (epDir) => {
        const base = hubBaseDir();
        const asm = String(hubCfg('paths.longform_assembler_dir', 'longform_assembler'));
        return `python ${base}/${asm}/assemble_longform.py --base_dir ${base}/${asm} --episode "${epDir}" --whisper_model ${hubWhisperModel()} --remove_wm --whisper --caption_supersample 1`;
      },
      renderTag: 'Long-Form CLI',
    },
    'shorts-funnel.html': {
      fmt: 'lf',
      folderPlaceholder: '<LF_FOLDER>',
      idPlaceholder: '<LF_ID>',
      isFunnel: true,
      renderCmd: (epDir) => {
        const base = hubBaseDir();
        const asm = String(hubCfg('paths.shorts_assembler_dir', 'shorts_assembler'));
        return `python ${base}/${asm}/assemble_short.py "${epDir}/episode.json" --whisper_model ${hubWhisperModel()} --remove_wm --whisper --sync_shot_cuts --caption_supersample 2`;
      },
      renderTag: 'Funnel CLI',
    },
  };

  function copyPlainText(text, btn, idleLabel) {
    const ok = () => {
      btn.textContent = '✓ Copied';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = idleLabel;
        btn.classList.remove('copied');
      }, 1500);
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        ok();
      } catch (e) {
        btn.textContent = 'Copy blocked';
      }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, fallback);
    } else {
      fallback();
    }
  }

  function readSyncedVal(key) {
    const inputs = Array.from(document.querySelectorAll(`[data-sync="${key}"]`));
    for (const inp of inputs) {
      const v = String(inp.value || '').trim();
      if (v) return v;
    }
    return '';
  }

  function resolveLocalTokens(meta) {
    const rawId = readSyncedVal('id') || meta.idPlaceholder;
    const rawFolder = readSyncedVal('folder');
    const episodesDir = hubEpisodesDir();
    const dirPrefix = `${episodesDir}/${hubCategory(meta.fmt)}/`;
    const funnelSub = String(hubCfg('paths.funnel_subdir', 'funnel_shorts'));
    let epDir;
    if (meta.isFunnel) {
      const lfFolder = rawFolder || meta.folderPlaceholder;
      const lfBase = lfFolder.startsWith(`${episodesDir}/`) ? lfFolder.replace(/\/+$/, '') : `${dirPrefix}${lfFolder}`;
      epDir = `${lfBase}/${funnelSub}/${rawId}_FN0X`;
    } else {
      const folder = rawFolder || meta.folderPlaceholder;
      epDir = folder.startsWith(`${episodesDir}/`) ? folder.replace(/\/+$/, '') : `${dirPrefix}${folder}`;
    }
    return {
      epDir,
      epId: meta.isFunnel ? `${rawId}_FN0X` : rawId,
    };
  }

  function enhanceLocalCommands(file) {
    const meta = LOCAL_CMD_META[file];
    if (!meta) return;

    const specs = [
      {
        btnId: 'rikoColabBtn',
        title: 'Run Riko TTS locally',
        rows: () => [{ tag: 'Jupyter', cmd: `jupyter lab ${hubBaseDir()}/colab_riko_tts.ipynb` }],
      },
      {
        btnId: 'assetIntakeColabBtn',
        title: 'Run Asset Intake, Blender & Mechanism Clips locally (dry-run; add --apply to intake)',
        rows: (t) => [
          {
            tag: 'Intake CLI',
            cmd: `python ${hubBaseDir()}/${hubCfg('paths.scripts_dir', 'scripts')}/asset_intake.py --episode-dir "${t.epDir}" --episode-id "${t.epId}" --images-zip "<FLOW_ZIP>" --default-role ${hubDefaultRole()}`,
          },
          {
            tag: 'Blender CLI',
            cmd: `python ${hubBaseDir()}/${hubCfg('paths.blender_lab_dir', 'blender_lab')}/blender_runner.py --batch --episode "${t.epDir}"`,
          },
          {
            tag: 'Mechanism CLI',
            cmd: `python ${hubBaseDir()}/mechanism_lab/mechanism_runner.py --episode "${t.epDir}"`,
          },
        ],
      },
      {
        btnId: 'colabBannerBtn',
        title: 'Run renderer locally (exact same script & flags)',
        rows: (t) => [{ tag: meta.renderTag, cmd: meta.renderCmd(t.epDir) }],
      },
      {
        btnId: 'publishColabBtn',
        title: 'Run YouTube Publish locally',
        rows: () => [{ tag: 'Jupyter', cmd: `jupyter lab ${hubBaseDir()}/colab_youtube_publish.ipynb` }],
      },
      {
        btnId: 'analyticsColabBtn',
        title: 'Fetch YouTube Analytics locally',
        rows: () => [
          { tag: 'Jupyter', cmd: `jupyter lab ${hubBaseDir()}/colab_youtube_analytics.ipynb` },
          { tag: 'CLI', cmd: `python ${hubBaseDir()}/${hubCfg('paths.scripts_dir', 'scripts')}/youtube_analytics.py --save` },
        ],
      },
    ];

    const updaters = [];
    specs.forEach((spec) => {
      const btn = document.getElementById(spec.btnId);
      const banner = btn ? btn.closest('.colab-banner') : null;
      if (!banner || banner.nextElementSibling?.classList.contains('wm-local-cmd-bar')) return;

      const bar = el('div', { class: 'wm-local-cmd-bar', 'data-local-for': spec.btnId });
      const head = el('div', { class: 'wm-local-cmd-head' }, [
        el('span', { text: `⌘ ${spec.title}` }),
        el('a', { href: './index.html#run-locally', text: 'Local setup guide →' }),
      ]);
      bar.appendChild(head);

      const codeNodes = [];
      const initTokens = resolveLocalTokens(meta);
      spec.rows(initTokens).forEach((r) => {
        const codeEl = el('code', { class: 'wm-local-cmd-code', text: r.cmd });
        const copyBtn = el('button', { type: 'button', class: 'wm-local-copy-btn', text: 'Copy' });
        copyBtn.addEventListener('click', () => copyPlainText(codeEl.textContent || '', copyBtn, 'Copy'));
        codeNodes.push(codeEl);
        bar.appendChild(
          el('div', { class: 'wm-local-cmd-row' }, [
            el('span', { class: 'wm-local-cmd-tag', text: r.tag }),
            codeEl,
            copyBtn,
          ])
        );
      });

      updaters.push(() => {
        const t = resolveLocalTokens(meta);
        const nextRows = spec.rows(t);
        nextRows.forEach((r, idx) => {
          if (codeNodes[idx]) codeNodes[idx].textContent = r.cmd;
        });
      });

      banner.insertAdjacentElement('afterend', bar);
    });

    if (updaters.length) {
      const syncAll = () => updaters.forEach((fn) => fn());
      localCmdRefresh = syncAll;
      document.querySelectorAll(`[data-sync="folder"], [data-sync="id"]`).forEach((inp) => {
        inp.addEventListener('input', syncAll);
        inp.addEventListener('change', syncAll);
      });
      document.addEventListener('wm-episode', syncAll);
    }
  }

  function init() {
    const file = currentPageFile();
    document.documentElement.classList.add('wm-shell-ready');

    const colabMenu = buildTopBar(file);
    const hasSubbar = enhanceFormatSubbar();
    if (!hasSubbar) {
      document.documentElement.classList.add('wm-no-subbar');
      addBackToTopButton();
    } else {
      addPhasePagers();
      addExpandCollapseToolbar();
    }

    if (file === 'index.html') {
      enhanceIndexPage(null);
      addExpandCollapseToolbar();
    }
    if (file === 'schedule.html') {
      enhanceSchedulePage();
    }
    if (PAGE_FORMAT_MAP[file]) {
      enhanceTopicLoader(file);
    }

    enhanceLocalCommands(file);
    ensurePageFooter(file);
    enhanceFieldHelp();
    loadHubConfig();

    refreshVersions(colabMenu).then((v) => {
      if (file === 'index.html') enhanceIndexPage(v);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// The art styles, the shared rules and the options behind every hub prompt.
// character_styles.json, prompt_blocks.json and episode_options.json own the wording and the usual settings.
// If one cannot load, prompts that need it stay blocked. Never fall back to another copy.
(function () {
  let data = null;
  let blocks = null;
  let options = null;
  let ready = false;
  let failed = false;
  let used = new Set();
  let missing = '';
  let current = '';
  const SAVED_FIELDS = ['references', 'lock_source'];

  const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const get = (id) => (data ? data.styles.find((s) => s.id === (id || data.active)) || null : null);

  function problem(id) {
    if (get(id)) return '';
    if (data) return 'The saved art style is no longer approved. Pick a style before copying.';
    return failed
      ? 'The art style wording did not load, so this prompt is blocked. Reload the page.'
      : 'Loading the art style...';
  }

  function text(id, key) {
    used.add(key);
    const style = get(id);
    if (!style) return '';
    return SAVED_FIELDS.includes(key) ? style[key] : style.prompts[key];
  }

  // One shared rule from prompt_blocks.json. {{name}} takes a value, {{style.name}} the art style and {{>name}} another rule.
  function rule(name, values) {
    if (!blocks || !blocks[name]) { missing = name; return ''; }
    return blocks[name].replace(/\{\{(>|style\.)?(\w+)\}\}/g, (_all, kind, key) => {
      if (kind === '>') return rule(key, values);
      if (kind) return text(current, key);
      if (!values || values[key] === undefined) { missing = `${name}: ${key}`; return ''; }
      return values[key];
    });
  }

  // Runs a page's prompt builder. Prompts for an assistant also say which style they use.
  // Prompts that go straight into Flow get no extra note.
  function build(id, makePrompt) {
    used = new Set();
    missing = '';
    current = id;
    let out = '';
    let error = blocks && options ? '' : (ready ? 'The shared rules did not load, so this prompt is blocked. Reload the page.' : 'Loading the shared rules...');
    if (!error) out = makePrompt();
    const keys = [...used];
    used = new Set();
    if (!error && missing) error = `A shared rule is missing (${missing}), so this prompt is blocked.`;
    if (!error && keys.length) error = problem(id);
    if (error) return { raw: '', html: `<span class="empty-val">${escapeHtml(error)}</span>`, blanks: [], error };
    if (keys.every((k) => ['lock', 'references', 'opening', 'wonder'].includes(k))) return show(out);
    const style = get(id);
    return show(`ART STYLE: ${style.id} (${style.name}). Compare it with character_style in the episode's meta.json first. If they differ or it is missing, stop and ask the creator. Attach the figure_2 sheets from ${style.references} only.\n\n${out}`);
  }

  // Each prompt is written once. fill() marks the values in it, and show() turns the marks into the coloured preview.
  const FILLED = '\uE000', EMPTY = '\uE001', END = '\uE002';
  function fill(value, fallback, required) {
    const typed = String(value || '').trim();
    return (typed || !required ? FILLED : EMPTY) + (typed || fallback) + END;
  }
  const plain = (words) => String(words).replace(/[\uE000-\uE002]/g, '');
  function show(words) {
    const html = escapeHtml(words).replaceAll(FILLED, '<span class="filled-val">').replaceAll(EMPTY, '<span class="empty-val">').replaceAll(END, '</span>');
    const blanks = [...new Set([...String(words).matchAll(/\uE001([^\uE002]*)\uE002/g)].map((m) => m[1].replace(/^\[|\]$/g, '')))];
    return { raw: plain(words), html, blanks, error: '' };
  }

  function showNote(id) {
    const style = get(id);
    let note = `<strong>${escapeHtml(problem(id))}</strong>`;
    if (style) {
      note = `Attach the Figure 2 sheets from <code>${escapeHtml(style.references)}</code>. Both styles use the same file names, so check the folder. When Wonder is in the picture, attach <code>${escapeHtml(style.prompts.wonder_refs)}</code> and no other picture of him.`;
    }
    document.querySelectorAll('[data-style-note]').forEach((el) => { el.innerHTML = note; });
  }

  async function read(file) {
    const res = await fetch(`./${file}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`${file} ${res.status}`);
    return res.json();
  }

  async function load() {
    const [styles, rules, choices] = await Promise.all(['character_styles.json', 'prompt_blocks.json', 'episode_options.json'].map((f) => read(f).catch(() => null)));
    blocks = rules && rules.blocks;
    options = choices;
    ready = true;
    if (!styles || !styles.styles.some((s) => s.id === styles.active)) { failed = true; return; }
    data = styles;
    // The usual style has an empty value, so a page follows it until someone picks another one.
    document.querySelectorAll('select[data-character-style]').forEach((select) => {
      select.replaceChildren(...data.styles.map((s) => {
        const active = s.id === data.active;
        return new Option(active ? `Usual: ${s.name}` : s.name, active ? '' : s.id);
      }));
    });
  }

  // The usual answer of one option or input, from episode_options.json only.
  function usual(name, format) {
    if (!options) return '';
    const entry = [...options.options, ...(options.inputs || [])].find((o) => o.name === name);
    return (entry && entry.usual && entry.usual[format]) || '';
  }

  window.wmStyles = {
    load, get, text, build, fill, plain, problem, showNote, rule, usual,
    options: () => options, saved: (id) => (data && id === data.active ? '' : id || ''),
  };
})();

// One memory for every hub page, stored by episode ID, so two episodes never mix. It stays in this browser.
(function () {
  const KEY = 'wm_episodes_v1';
  // The ID says which format it is. See NAMING_AND_SETUP_CANON.md.
  const IDS = [['funnel', /^(LF\d{2,}|S\d{2,}_COMP)_FN\d{2,}$/], ['qf', /^QF\d{2,}$/], ['main', /^S\d{2,}_EP\d{2,}$/], ['lf', /^(LF\d{2,}|S\d{2,}_COMP)$/]];
  const clean = (id) => String(id || '').trim().toUpperCase();
  const formatOf = (id) => (IDS.find(([, pattern]) => pattern.test(clean(id))) || [''])[0];
  const blank = () => ({ last: '', current: {}, kit: {}, old: [], episodes: {} });

  function read() {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { return blank(); }
  }
  // Reads the newest copy first, so a second open tab does not lose its changes.
  function change(edit) {
    const all = read();
    edit(all);
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) {}
    return all;
  }
  // An empty ID is the draft: what someone typed before giving the ID.
  function record(all, id) {
    const saved = all.episodes[clean(id)] || {};
    return { sync: {}, picks: {}, checks: {}, ...saved };
  }
  function put(id, part, name, value, format) {
    change((all) => {
      const rec = record(all, id);
      const box = part === 'sync' ? rec.sync : (rec[part][format] = rec[part][format] || {});
      if (value === '' || value === undefined || value === null) delete box[name]; else box[name] = value;
      all.episodes[clean(id)] = rec;
    });
  }
  // The page now shows this episode. What was typed before the ID fills the boxes that are still empty in it.
  function use(id, formats) {
    change((all) => {
      const now = clean(id);
      all.last = now;
      if (!now) { formats.forEach((f) => { delete all.current[f]; }); return; }
      all.current[formatOf(now)] = now;
      const draft = all.episodes[''];
      if (!draft) return;
      const rec = record(all, now);
      rec.sync = { ...draft.sync, ...rec.sync };
      for (const part of ['picks', 'checks']) for (const f of Object.keys(draft[part] || {})) rec[part][f] = { ...draft[part][f], ...(rec[part][f] || {}) };
      all.episodes[now] = rec;
      delete all.episodes[''];
    });
  }
  // The episode used last on any page, when this page can show it.
  function latest(formats) {
    const all = read();
    return formats.includes(formatOf(all.last)) ? all.last : (all.current[formats[0]] || '');
  }
  const forget = (id) => change((all) => { delete all.episodes[clean(id)]; });

  window.wmEpisode = { read, change, record: (id) => record(read(), id), put, use, latest, forget, formatOf, clean };
})();

// What the four format pages share: the boxes, the marks beside them, the checklist and the copy buttons.
// A page gives its own part as PAGE = { format, accepts, prompts, groups, folderTail, buildPrompt, afterRender }.
(function () {
  const state = { sync: {}, fields: {}, checks: {} };
  let active = '';
  let folderTyped = false;
  const page = () => PAGE; // The const at the top of the page's own script.
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const make = (tag, props) => Object.assign(document.createElement(tag), props);

  // Where this browser kept the values before December 2026: one box per page, one episode at a time.
  const OLD = {
    qf: { keys: ['wm_quickfacts_v6_6_state', 'wm_quickfacts_v6_5_state', 'wm_quickfacts_v6_4_state'], id: 'qf_id', names: {
      p2a_closer: 'ending', p2a_notes: 'notes', p3a_stickmen: 'supporting_characters', p4a_assets: 'assets_ready', p5_related: 'related_video', p5b_aspect: 'thumbnail_shape',
      p5b_hook: 'thumbnail_scene', p5b_thumb_words: 'thumbnail_words', p5b_wonder: 'thumbnail_wonder', stickman_sprites_on: 'sprite_clips', mechanism_clips_on: 'mechanism_clips',
      flow_single_prompt: 'flow_one_paste', character_style: 'character_style' } },
    main: { keys: ['wm_main_series_v1_1_state', 'wm_main_series_v1_0_state'], id: 'ep_id', names: {
      g1_brief: 'gate1_brief', g2_costume: 'wonder_costume', g3_guardrail: 'fact_guardrail', g4_outro_line: 'spoken_closer', g56_stickmen: 'supporting_characters', g10_playlist: 'playlist',
      stickman_sprites_on: 'sprite_clips', mechanism_clips_on: 'mechanism_clips', flow_single_prompt: 'flow_one_paste', character_style: 'character_style' } },
    lf: { keys: ['wm_longform_v1_10_state', 'wm_longform_v1_9_state'], id: 'lf_id', names: {
      pillar: 'pillar', dur_preset: 'length', custom_min: 'custom_minutes', custom_arc: 'custom_structure', p2a_notes: 'notes', p3a_scope: 'shot_scope', p4a_chapters: 'chapter_titles',
      p4a_bgm: 'music', p5a_stickmen: 'supporting_characters', p5a_headline: 'thumbnail_words', stickman_sprites_on: 'sprite_clips', mechanism_clips_on: 'mechanism_clips',
      flow_single_prompt: 'flow_one_paste', character_style: 'character_style' } },
    funnel: { keys: ['wm_shorts_funnel_v1_6_state', 'wm_shorts_funnel_v1_5_state'], id: 'lf_id', names: {
      p2a_angles: 'funnel_scripts', p3b_slot: 'funnel_slot', p3b_stickmen: 'supporting_characters', p3b_title: 'funnel_title', p3b_headline: 'thumbnail_words', p3b_scene: 'thumbnail_scene',
      stickman_sprites_on: 'sprite_clips', mechanism_clips_on: 'mechanism_clips', flow_single_prompt: 'flow_one_paste', character_style: 'character_style' } },
  };
  const entry = (name) => {
    const list = wmStyles.options();
    return list ? [...list.options, ...(list.inputs || [])].find((o) => o.name === name && o.formats.includes(page().format)) : null;
  };
  const answersOf = (name) => { const e = entry(name); return (e && e.answers && e.answers[page().format]) || []; };
  const usual = (name) => (name === 'character_style' ? '' : wmStyles.usual(name, page().format));

  // An old page saved whole sentences. This finds the answer they stood for.
  function oldAnswer(name, value) {
    if (typeof value === 'boolean') return value ? 'yes' : 'no';
    const text = String(value || '').trim();
    if (!text || text.includes('[') || text.startsWith('Story-adaptive episode attire')) return '';
    if (name === 'ending') return /^payoff/i.test(text) ? 'payoff' : 'loop';
    if (name === 'length') return text === 'custom' ? 'custom' : '6-9';
    const answers = answersOf(name);
    return answers.length ? answers.find((a) => text.toLowerCase().startsWith(a.toLowerCase())) || '' : text;
  }

  // Moves an old saved page once. A setting that differs from today's usual one waits for Keep or Use new default.
  function moveOldValues() {
    const from = OLD[page().format];
    const key = from.keys.find((k) => { try { return localStorage.getItem(k); } catch (e) { return null; } });
    if (!key) return;
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      const typed = { ...(saved.fields || {}), ...(saved.sync || {}) };
      const id = accepted(typed[from.id]) ? wmEpisode.clean(typed[from.id]) : '';
      wmEpisode.change((store) => {
        const rec = { sync: {}, picks: {}, checks: {}, ...(store.episodes[id] || {}) };
        const picks = rec.picks[page().format] = rec.picks[page().format] || {};
        for (const name of ['topic', 'script', 'dur']) if (typed[name] && !rec.sync[name]) rec.sync[name] = typed[name];
        if (saved.folderManual && typed.folder && !rec.sync.folder) rec.sync.folder = typed.folder;
        if (typed.lf_url && !rec.sync.url) rec.sync.url = typed.lf_url;
        for (const [old, name] of Object.entries(from.names)) {
          const value = name === 'character_style' ? wmStyles.saved(typed[old]) : oldAnswer(name, typed[old]);
          if (!value || picks[name] || value === usual(name) || (name === 'custom_minutes' && value === '7.5')) continue;
          if (usual(name) || name === 'character_style') store.old.push({ id, format: page().format, name, value }); else picks[name] = value;
        }
        rec.checks[page().format] = { ...(saved.checks || {}), ...(rec.checks[page().format] || {}) };
        store.episodes[id] = rec;
        if (id && !store.current[wmEpisode.formatOf(id)]) store.current[wmEpisode.formatOf(id)] = id;
      });
      from.keys.forEach((k) => localStorage.removeItem(k));
    } catch (e) { /* An unreadable old copy is left where it is. */ }
  }

  function askAboutOldValues() {
    const waiting = wmEpisode.read().old.filter((o) => o.format === page().format);
    const session = document.querySelector('.session-card');
    document.getElementById('wmOldValues')?.remove();
    if (!waiting.length || !session) return;
    const box = make('div', { id: 'wmOldValues', className: 'wm-old-values' });
    box.appendChild(make('strong', { textContent: 'These saved settings differ from your usual ones now:' }));
    waiting.forEach((o) => {
      const row = make('div', { className: 'wm-old-row' });
      const now = o.name === 'character_style' ? (wmStyles.get('') || {}).name : usual(o.name);
      const label = (entry(o.name) || {}).label || o.name;
      row.appendChild(make('span', { textContent: `${o.id || 'No ID yet'} · ${label}: ${(wmStyles.get(o.value) || {}).name || o.value}. Usual now: ${now}.` }));
      const answer = (keep) => {
        wmEpisode.change((store) => { store.old = store.old.filter((x) => !(x.id === o.id && x.format === o.format && x.name === o.name)); });
        if (keep) wmEpisode.put(o.id, 'picks', o.name, o.value, o.format);
        open(active);
      };
      row.appendChild(make('button', { type: 'button', className: 'mini-btn', textContent: 'Keep', onclick: () => answer(true) }));
      row.appendChild(make('button', { type: 'button', className: 'mini-btn', textContent: 'Use new default', onclick: () => answer(false) }));
      box.appendChild(row);
    });
    session.insertAdjacentElement('afterend', box);
  }

  // --- Values ---
  const accepted = (id) => page().accepts.includes(wmEpisode.formatOf(id));
  const pick = (name) => state.fields[name] || usual(name);
  const isOn = (name) => pick(name) === 'yes';
  // One Long-Form record holds two funnels, so these boxes are kept for each funnel.
  const savedAs = (name) => ((page().perFunnel || []).includes(name) ? `${pick('funnel_slot')}_${name}` : name);
  const fmtVal = (value, fallback, required = false) => wmStyles.fill(value, fallback, required);
  const styleText = (key) => wmStyles.text(state.fields.character_style, key);
  const rule = (name, values) => wmStyles.rule(name, values);
  // Use this, not PAGE.buildPrompt, for anything shown or copied. It adds the art style and blocks when that is missing.
  const promptFor = (id) => wmStyles.build(state.fields.character_style, () => page().buildPrompt(id));

  function folderName(idRaw, topicRaw) {
    const id = String(idRaw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) return '';
    const small = new Set(['the', 'a', 'an', 'of', 'in', 'on', 'at', 'to', 'for', 'and', 'with', 'from', 'by', 'that', 'this', 'how', 'why']);
    const words = String(topicRaw || '').replace(/['’]/g, '').replace(/[^a-zA-Z0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
    const strong = words.filter((w) => !small.has(w.toLowerCase()));
    const slug = (strong.length >= 2 ? strong : words).slice(0, 4).map((w) => (w.length <= 2 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join('_');
    return `${id}_${slug || page().folderTail}`;
  }
  const guessFolder = () => { if (!folderTyped) state.sync.folder = state.sync.topic || page().format !== 'funnel' ? folderName(state.sync.id, state.sync.topic) : ''; };

  // Shows the record of one episode. Nothing of the episode before it stays on the page.
  function open(id) {
    active = id;
    const rec = wmEpisode.record(id);
    state.sync = Object.assign(state.sync, { topic: '', script: '', dur: '', url: '' }, rec.sync, { id, folder: rec.sync.folder || '' });
    for (const name of Object.keys(state.sync)) if (name !== 'id' && name !== 'folder' && !(name in rec.sync)) state.sync[name] = '';
    for (const name of Object.keys(state.fields)) delete state.fields[name];
    Object.assign(state.fields, rec.picks[page().format] || {});
    for (const name of page().perFunnel || []) {
      const own = state.fields[savedAs(name)];
      if (own) state.fields[name] = own;
    }
    state.checks = { ...wmEpisode.read().kit, ...(rec.checks[page().format] || {}) };
    folderTyped = !!rec.sync.folder;
    guessFolder();
    showAll();
    askAboutOldValues();
  }

  function idTyped(el) {
    const raw = el.value;
    all('[data-sync="id"]').forEach((other) => { if (other !== el) other.value = raw; });
    const id = wmEpisode.clean(raw);
    if (id && !accepted(id)) {
      // Half typed or for another page. The prompts stop until the ID is valid, and nothing is saved under it.
      active = '';
      state.sync.id = '';
      renderAll();
      showIdStatus(id);
      return;
    }
    wmEpisode.use(id, page().accepts);
    open(id);
  }

  function showIdStatus(typed) {
    const first = document.querySelector('[data-sync="id"]');
    if (!first) return;
    let note = document.getElementById('wmIdStatus');
    if (!note) {
      note = make('p', { id: 'wmIdStatus', className: 'wm-id-status' });
      note.setAttribute('role', 'status');
      first.closest('.session-card')?.appendChild(note);
    }
    const format = wmEpisode.formatOf(typed);
    const homes = { qf: ['quick-facts.html', 'Quick Facts'], main: ['main-series.html', 'Main Series'], lf: ['longform.html', 'Long-Form'], funnel: ['shorts-funnel.html', 'Funnels'] };
    note.replaceChildren();
    note.classList.toggle('bad', !!typed && !accepted(typed));
    if (typed && !accepted(typed)) {
      note.append(format ? `${typed} belongs on the ${homes[format][1]} page. ` : 'Not a valid ID. ');
      if (format) note.append(make('a', { href: `./${homes[format][0]}`, textContent: 'Open it' }));
      else note.append(`Example: ${page().example}`);
    } else if (typed) {
      note.append(`Saved in this browser for ${typed}. Every hub page uses it. `);
      note.append(make('button', { type: 'button', className: 'mini-btn', textContent: 'Clear this episode', onclick: () => {
        if (!confirm(`Clear everything this browser saved for ${typed}? The files on Drive do not change.`)) return;
        wmEpisode.forget(typed);
        open(typed);
      } }));
    } else note.append('Type the episode ID first. Each episode then keeps its own values.');
  }

  // --- Boxes ---
  function mark(el) {
    const name = el.getAttribute('data-field');
    const known = entry(name);
    if (!known) return;
    const label = el.type === 'checkbox' ? el.closest('label') : (el.id && document.querySelector(`label[for="${el.id}"]`));
    if (!label) return;
    let tag = label.querySelector('.wm-mark');
    if (!tag) label.appendChild(tag = make('span', { className: 'wm-mark' }));
    const needed = (known.needed_for || known.needed) && !usual(name) && name !== 'character_style';
    const said = state.fields[name] ? 'Your pick' : (needed ? 'Not decided' : (usual(name) || name === 'character_style' ? 'Usual' : 'Optional'));
    tag.textContent = said;
    tag.dataset.mark = said;
  }

  // The first entry of an option list is the usual answer, taken from episode_options.json.
  function addUsual() {
    all('select[data-field]:not([data-character-style])').forEach((select) => {
      const answer = usual(select.getAttribute('data-field'));
      if (!answer || select.querySelector('option[value=""]')) return;
      const same = Array.from(select.options).find((o) => o.value === answer);
      select.insertBefore(new Option(`Usual: ${same ? same.textContent : answer}`, ''), select.firstChild);
    });
  }

  function showAll() {
    all('[data-sync]').forEach((el) => { const v = state.sync[el.getAttribute('data-sync')] || ''; if (el.value !== v) el.value = v; });
    all('[data-field]').forEach((el) => {
      const name = el.getAttribute('data-field');
      if (el.type === 'checkbox') {
        el.checked = isOn(name);
        el.closest('.check-item')?.classList.toggle('checked', el.checked);
      } else if (el.value !== (state.fields[name] || '')) el.value = state.fields[name] || '';
      mark(el);
    });
    all('[data-check]').forEach((box) => {
      box.checked = !!state.checks[box.getAttribute('data-check')];
      box.closest('.check-item').classList.toggle('checked', box.checked);
    });
    showIdStatus(active);
    updateProgress();
    renderAll();
    document.dispatchEvent(new Event('wm-episode'));
  }

  // '[PASTE LOCKED SCRIPT ABOVE]' in a prompt reads as 'locked script' under the button.
  const blankName = (blank) => blank.replace(/^(PASTE|DESCRIBE|SET) | ABOVE$/g, '').replace(/_/g, ' ').toLowerCase();

  function renderAll() {
    wmStyles.showNote(state.fields.character_style);
    if (page().afterRender) page().afterRender();
    page().prompts.forEach((id) => {
      const preview = document.getElementById(`preview_${id}`);
      if (!preview) return;
      const { html, blanks, error } = promptFor(id);
      preview.innerHTML = html;
      const button = preview.closest('.preview-wrap')?.querySelector('.btn-copy');
      if (!button) return;
      let note = button.parentElement.querySelector('.wm-open-choices');
      if (!note) button.insertAdjacentElement('afterend', note = make('p', { className: 'wm-open-choices' }));
      note.textContent = blanks.length ? `Copy stays off until you fill in: ${blanks.map(blankName).join('; ')}` : '';
      const off = !!(error || blanks.length);
      button.classList.toggle('wm-off', off);
      button.setAttribute('aria-disabled', String(off));
    });
  }

  function updateProgress() {
    const boxes = all('[data-check]:not([data-keep="1"])');
    const done = boxes.filter((c) => c.checked).length;
    const share = boxes.length ? Math.round((done / boxes.length) * 100) : 0;
    document.getElementById('progressFill').style.width = `${share}%`;
    document.getElementById('progressText').textContent = `${done}/${boxes.length} (${share}%)`;
    const total = document.getElementById('hubTotalBadge');
    if (total) { total.textContent = `${done}/${boxes.length} Done`; total.classList.toggle('done', boxes.length > 0 && done === boxes.length); }
    page().groups.forEach((group) => {
      const own = all(`[data-grp="${group}"]`);
      const ticked = own.filter((c) => c.checked).length;
      const badge = document.getElementById(`cnt_${group}`);
      if (badge) { badge.textContent = `${ticked}/${own.length}`; badge.classList.toggle('done', own.length > 0 && ticked === own.length); }
    });
  }

  function changed(event) {
    const el = event.target;
    if (!el.getAttribute) return;
    const sync = el.getAttribute('data-sync'), field = el.getAttribute('data-field'), check = el.getAttribute('data-check');
    if (sync === 'id') { idTyped(el); return; }
    if (sync) {
      state.sync[sync] = el.value;
      if (sync === 'folder') folderTyped = !!el.value.trim();
      wmEpisode.put(active, 'sync', sync, el.value.trim() ? el.value : '');
      all(`[data-sync="${sync}"]`).forEach((other) => { if (other !== el) other.value = el.value; });
      if (sync === 'topic') { guessFolder(); all('[data-sync="folder"]').forEach((box) => { box.value = state.sync.folder; }); }
      renderAll();
    } else if (field) {
      const value = el.type === 'checkbox' ? (el.checked ? 'yes' : 'no') : el.value;
      if (value) state.fields[field] = value; else delete state.fields[field];
      wmEpisode.put(active, 'picks', savedAs(field), value, page().format);
      if (field === 'funnel_slot') { open(active); return; }
      all(`[data-field="${field}"]`).forEach((other) => { if (other !== el && other.type !== 'checkbox') other.value = value; mark(other); });
      if (el.type === 'checkbox') el.closest('.check-item')?.classList.toggle('checked', el.checked);
      renderAll();
    } else if (check) {
      state.checks[check] = el.checked;
      if (el.dataset.keep === '1') wmEpisode.change((store) => { store.kit[check] = el.checked; });
      else wmEpisode.put(active, 'checks', check, el.checked, page().format);
      el.closest('.check-item').classList.toggle('checked', el.checked);
      updateProgress();
    }
  }

  // --- Buttons ---
  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  async function toClipboard(words) {
    try { await navigator.clipboard.writeText(words); } catch (err) {
      const box = make('textarea', { value: words });
      box.style.position = 'fixed';
      box.style.opacity = '0';
      document.body.appendChild(box);
      box.focus();
      box.select();
      document.execCommand('copy');
      box.remove();
    }
  }
  async function copyPrompt(id, button) {
    const { raw, blanks, error } = promptFor(id);
    if (error) { showToast(error); return; }
    if (blanks.length) { showToast(`Still open: ${blanks.join('; ')}`); return; }
    await toClipboard(raw);
    const before = button.innerHTML;
    button.classList.add('copied');
    button.innerHTML = '&#9989; Copied Full Prompt!';
    showToast('Full prompt copied!');
    setTimeout(() => { button.classList.remove('copied'); button.innerHTML = before; }, 1800);
  }
  // A short command for the assistant, such as Update Tracker. {ID} becomes the episode ID.
  async function copyCommand(button) {
    if (button.dataset.command.includes('{ID}') && !state.sync.id) { showToast('Type the episode ID first.'); return; }
    await toClipboard(button.dataset.command.split('{ID}').join(state.sync.id));
    showToast('Command copied!');
  }
  async function pasteInto(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    try {
      const words = await navigator.clipboard.readText();
      if (words) { el.value = words; el.dispatchEvent(new Event('input', { bubbles: true })); showToast('Pasted from clipboard!'); return; }
    } catch (e) { /* The phone asks for a normal paste instead. */ }
    el.focus();
    showToast('Tap inside the box and paste');
  }
  function clearField(elId) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.value = '';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    if (el.getAttribute('data-sync') === 'folder') { guessFolder(); showAll(); showToast('The folder follows the ID and title again.'); }
  }
  // The next free number for QF24 or LF05. A Main Series episode starts with an empty ID.
  function newEpisode() {
    const next = /^(QF|LF)(\d+)$/.exec(active);
    const id = next ? next[1] + String(Number(next[2]) + 1).padStart(2, '0') : '';
    wmEpisode.use(id, page().accepts);
    open(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(id ? `Ready for ${id}. The other episode is still saved.` : 'Type the new episode ID.');
  }
  function openChecklistHub() {
    const hub = document.getElementById('checklistHub');
    if (!hub) return;
    hub.open = !hub.open;
    if (hub.open) hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function start() {
    document.addEventListener('input', changed);
    open(wmEpisode.latest(page().accepts));
    await wmStyles.load();
    addUsual();
    moveOldValues();
    open(wmEpisode.latest(page().accepts));
  }

  if (typeof PAGE === 'undefined') return;
  Object.assign(window, { state, pick, isOn, fmtVal, styleText, rule, promptFor, folderName, copyPrompt, copyCommand, pasteInto, clearField, newEpisode, openChecklistHub, showToast });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
