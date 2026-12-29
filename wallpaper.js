(() => {
  'use strict';
  const { elements, categories, properties } = tableData;
  const colors = categories.map((group) => group.color);
  const groups = categories.map((group) => group.name);
  const fields = Object.keys(properties);
  const captions = Object.values(properties);
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const root = document.documentElement;
  const table = q('#table');
  const shade = q('#shade');
  const curtain = q('#curtain');
  const menu = q('#chooser');
  const prefKey = 'ag.periodic-table.mac.en.v1';
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(prefKey)) || {};
  } catch {}
  let field = fields.includes(stored.field) ? stored.field : fields[0];
  let pinned = -1,
    preview = -1,
    current = -1;
  let request,
    paused = false,
    previousFocus;
  const save = () => {
    stored = { field };
    try {
      localStorage.setItem(prefKey, JSON.stringify(stored));
    } catch {}
  };
  const create = (tag, cls, parent, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    parent.appendChild(node);
    return node;
  };
  const valueFor = (key, i) => {
    const val = elements[i][key];
    return !val || val === 'no data' ? '—' : val === 'ancient' ? 'Ancient' : val;
  };
  const ranges = qa('.range');
  ranges.forEach((node) => {
    node.dataset.label = node.textContent;
    node.textContent = '';
  });
  const cells = elements.map((el, i) => {
    const cell = create('button', 'cell', table);
    if (el.shells.length >= 6 || (el.shells.length === 5 && elements[i].name.length >= 10))
      cell.classList.add('deep');
    cell.id = 'el-' + el.symbol;
    cell.style.gridArea = el.row + ' / ' + el.column;
    cell.style.setProperty('--tone', colors[el.category]);
    if (el.column === 1 || el.column === 18)
      cell.style.setProperty('--dx', el.column === 1 ? '100%' : '-100%');
    if (el.row === 1 || el.row === 10)
      cell.style.setProperty('--dy', el.row === 1 ? '100%' : '-100%');
    cell.setAttribute('aria-expanded', 'false');
    const face = create('span', 'face', cell);
    const plane = create('span', 'plane', face);
    plane.setAttribute('aria-hidden', 'true');
    create('span', 'no', face, el.number);
    const label = create('span', 'label', face);
    create('span', 'sym', label, el.symbol);
    const name = create('span', 'nm', label);
    const val = create('span', 'val', face);
    const shells = create('span', 'shells', face);
    for (const n of el.shells) create('span', '', shells, n);
    cell.onclick = (ev) => {
      if (current < 0) expand(i);
      else if (current === i && ev.target === name) openDetails(i);
      else collapse(ev);
    };
    return { cell, face, plane, el, name, val };
  });
  const legend = colors.map((tone, i) => {
    const btn = create('button', '', q('#legend'));
    btn.style.color = tone;
    btn.onclick = () => {
      preview = -1;
      pinned = pinned === i ? -1 : i;
      filter();
    };
    return btn;
  });
  let activeCell = null,
    moves = 0,
    lastX,
    lastY;
  const probe = q('#pointer-test');
  function reportPointer() {
    probe.textContent = 'Moves: ' + moves + '   ·   Element: ' + (activeCell?.id.slice(3) || '—');
  }
  function pointAt(node) {
    const cell = node?.closest?.('.cell') || null;
    if (cell !== activeCell) {
      if (activeCell) {
        const last = activeCell;
        last.classList.remove('is-hot');
        if (!last.classList.contains('is-open')) {
          last.classList.add('is-cooling');
          clearTimeout(last.coolTimer);
          last.coolTimer = setTimeout(() => last.classList.remove('is-cooling'), 180);
        }
      }
      activeCell = cell;
      if (cell) {
        clearTimeout(cell.coolTimer);
        cell.classList.remove('is-cooling');
        cell.classList.add('is-hot');
      }
    }
    const category = node?.parentElement?.id === 'legend' ? legend.indexOf(node) : -1;
    if (preview !== category) {
      preview = category;
      filter();
    }
  }
  function track(event) {
    if (current >= 0 || paused || document.hidden) return;
    if (event.pointerType === 'touch') return;
    // Hosts can deliver a mousemove to the document instead of the visible control.
    const node = event.target;
    if (node instanceof Element && event.isTrusted && node !== document.body && node !== root) {
      if (node !== activeCell) pointAt(node);
    } else {
      pointAt(document.elementFromPoint(event.clientX, event.clientY));
    }
    if (
      !probe.hidden &&
      event.type.endsWith('move') &&
      (event.clientX !== lastX || event.clientY !== lastY)
    ) {
      lastX = event.clientX;
      lastY = event.clientY;
      moves++;
      reportPointer();
    }
  }
  const forgetPointer = () => pointAt(null);
  window.addEventListener('mousemove', track, { capture: true, passive: true });
  window.addEventListener('mouseover', track, { capture: true, passive: true });
  window.addEventListener('pointermove', track, { capture: true, passive: true });
  window.addEventListener('pointerover', track, { capture: true, passive: true });
  window.addEventListener('pointerout', (ev) => {
    if (!ev.relatedTarget) forgetPointer();
  });
  window.addEventListener('mouseout', (ev) => {
    if (!ev.relatedTarget) forgetPointer();
  });
  window.addEventListener('pointercancel', forgetPointer);
  window.addEventListener('blur', forgetPointer);
  document.addEventListener('mouseleave', forgetPointer);
  document.addEventListener('visibilitychange', forgetPointer);
  function filter() {
    const active = preview < 0 ? pinned : preview;
    cells.forEach(({ cell, el }) =>
      cell.classList.toggle('muted', active >= 0 && el.category !== active),
    );
    legend.forEach((node, i) => {
      node.classList.toggle('muted', active >= 0 && active !== i);
      node.setAttribute('aria-pressed', String(i === pinned));
    });
    ranges.forEach((node, i) => node.classList.toggle('muted', active >= 0 && active !== i + 2));
    q('.join').classList.toggle('muted', active >= 0 && active !== 2 && active !== 3);
  }
  function toggleMenu(show) {
    menu.hidden = !show;
    q('#metric').setAttribute('aria-expanded', String(show));
  }
  const choices = fields.map((key, i) => {
    const opt = create('button', '', menu);
    opt.onclick = () => {
      field = key;
      toggleMenu(false);
      save();
      render();
    };
    return opt;
  });
  q('#metric').onclick = () => toggleMenu(menu.hidden);
  document.addEventListener('click', (event) => {
    if (!event.target.closest('#toolbar')) toggleMenu(false);
    if (pinned >= 0 && !event.target.closest('button,#toolbar,#curtain,#shade')) {
      preview = -1;
      pinned = -1;
      filter();
    }
  });
  let frame;
  function fit() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const labelsToFit = cells.flatMap((c) => [c.name, c.val]);
      for (const node of [...labelsToFit, ...legend]) node.style.fontSize = '';
      const base = parseFloat(getComputedStyle(table).fontSize);
      const w = base * 0.9;
      const needed = [];
      for (const node of labelsToFit) {
        const width = node.offsetWidth;
        if (width > w)
          needed.push([
            node,
            (parseFloat(getComputedStyle(node).fontSize) * w) / (width * base),
            'em',
          ]);
      }
      const nav = q('#legend');
      if (nav.scrollWidth > nav.clientWidth) {
        const size =
          ((parseFloat(getComputedStyle(legend[0]).fontSize) * nav.clientWidth) / nav.scrollWidth) *
          0.974;
        for (const node of legend) needed.push([node, size]);
      }
      for (const [node, size, unit = 'px'] of needed) node.style.fontSize = size + unit;
    });
  }
  function render() {
    q('#metric span').textContent = captions[fields.indexOf(field)];
    choices.forEach((btn, i) => {
      btn.textContent = captions[i];
      btn.setAttribute('aria-pressed', String(field === fields[i]));
    });
    legend.forEach((btn, i) => (btn.textContent = groups[i]));
    cells.forEach(({ cell, el, name, val }, i) => {
      name.textContent = elements[i].name;
      val.textContent = valueFor(field, i);
      cell.setAttribute(
        'aria-label',
        el.number +
          ' ' +
          el.symbol +
          ' ' +
          name.textContent +
          ' · ' +
          captions[fields.indexOf(field)] +
          ' ' +
          val.textContent,
      );
    });
    filter();
    fit();
    if (current >= 0 && !curtain.hidden) openDetails(current);
  }
  // The grid never reflows. A single full-screen shade sits below the selected tile.
  function clearZoom() {
    if (current < 0) return;
    const { cell, plane } = cells[current];
    cell.classList.remove('is-open');
    cell.classList.add('returning');
    cell.setAttribute('aria-expanded', 'false');
    clearTimeout(cell.dropTimer);
    cell.dropTimer = setTimeout(() => {
      cell.classList.remove('returning');
      plane.replaceChildren();
    }, 310);
    current = -1;
  }
  function expand(i) {
    if (current === i) return;
    clearZoom();
    toggleMenu(false);
    current = i;
    const { cell, plane, el } = cells[i];
    cell.classList.remove('returning');
    clearTimeout(cell.dropTimer);
    const model = document.createElement('span');
    model.className = 'orbits';
    model.setAttribute('aria-hidden', 'true');
    // Same orientation as the reference: outermost electrons are drawn on the largest orbit.
    [...el.shells].reverse().forEach((count, k) => {
      const ring = create('span', 'ring', model);
      ring.style.width = ring.style.height = 88 - 12.1 * k + '%';
      ring.style.animationDuration = 40 - 6 * k + 's';
      dots(ring, count);
    });
    plane.replaceChildren(model);
    table.classList.add('zoomed');
    cell.classList.add('is-open');
    cell.setAttribute('aria-expanded', 'true');
    forgetPointer();
    playState();
  }
  function collapse(ev) {
    if (current < 0) return;
    const anchor = cells[current].cell;
    clearZoom();
    table.classList.remove('zoomed');
    if (ev && ev.detail > 0 && ev.pointerType !== 'touch') {
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      if (under?.closest('.cell')) pointAt(under);
    } else if (!ev) anchor.focus({ preventScroll: true });
  }
  shade.onclick = collapse;
  // Paint the dots just once at fixed positions. Only the ring turns.
  function dots(ring, count) {
    for (let n = 0; n < count; n++) {
      const a = (2 * Math.PI * n) / count;
      const dot = create('i', 'electron', ring);
      dot.style.left = (50 + 50 * Math.sin(a)).toFixed(5) + '%';
      dot.style.top = (50 - 50 * Math.cos(a)).toFixed(5) + '%';
    }
  }
  function animate(el) {
    const model = q('#model');
    model.replaceChildren();
    el.shells.forEach((count, k) => {
      const ring = create('div', 'ring', model);
      const diameter = el.shells.length === 1 ? 78 : 47 + (k * 33) / (el.shells.length - 1);
      ring.style.width = ring.style.height = diameter + '%';
      ring.style.animationDuration = 12 + 4 * k + 's';
      ring.style.animationDelay = -2.42 * k + 's';
      dots(ring, count);
    });
    playState();
  }
  function playState() {
    for (const ring of qa('.ring'))
      ring.style.animationPlayState = paused || document.hidden ? 'paused' : 'running';
  }
  document.addEventListener('visibilitychange', () => {
    playState();
    syncFrameTest();
  });
  function resetSummary() {
    if (request) request.abort();
    request = undefined;
    q('#extract').hidden = true;
    q('#wiki').setAttribute('aria-expanded', 'false');
    q('#wiki').textContent = 'Wikipedia summary  ↗';
  }
  function openDetails(i) {
    forgetPointer();
    if (curtain.hidden) previousFocus = cells[i].cell;
    resetSummary();
    const orbits = cells[i].face.querySelector('.orbits');
    if (orbits) orbits.hidden = true;
    const el = elements[i];
    q('#details').style.setProperty('--tone', colors[el.category]);
    q('#symbol').textContent = el.symbol;
    q('#number').textContent = el.number;
    q('#name').textContent = elements[i].name;
    q('#name').title = 'Read the Wikipedia summary';
    q('#shells').textContent = el.shells.join(' · ');
    q('#facts h2').textContent = groups[el.category];
    q('#close').setAttribute('aria-label', 'Close');
    const list = q('#facts dl');
    list.replaceChildren();
    fields.forEach((key, j) => {
      create('dt', '', list, captions[j]);
      create('dd', '', list, valueFor(key, i));
    });
    curtain.hidden = false;
    table.inert = true;
    animate(el);
    q('#close').focus({ preventScroll: true });
  }
  function closeDetails() {
    if (current < 0 || curtain.hidden) return;
    curtain.hidden = true;
    table.inert = false;
    const orbits = cells[current].face.querySelector('.orbits');
    if (orbits) orbits.hidden = false;
    q('#model').replaceChildren();
    resetSummary();
    if (previousFocus && previousFocus.focus) previousFocus.focus({ preventScroll: true });
  }
  q('#close').onclick = closeDetails;
  curtain.onclick = (ev) => {
    if (ev.target === curtain) closeDetails();
  };
  // Wikipedia is optional. Only a deliberate click on the name or summary asks for online text.
  async function showSummary() {
    if (!q('#extract').hidden) {
      resetSummary();
      return;
    }
    const el = elements[current];
    const prefix = 'https://en.wikipedia.org';
    const title = el.symbol === 'Hg' ? 'Mercury (element)' : elements[current].name;
    const url = new URL(prefix + '/w/api.php');
    url.search = new URLSearchParams({
      action: 'query',
      format: 'json',
      formatversion: '2',
      prop: 'extracts',
      exintro: '1',
      explaintext: '1',
      exchars: '550',
      redirects: '1',
      titles: title,
      origin: '*',
    });
    const p = q('#extract p');
    const link = q('#source');
    link.href = prefix + '/wiki/' + encodeURIComponent(title.replace(/ /g, '_'));
    link.textContent = 'Source · Wikipedia · ' + title + '  (CC BY-SA)';
    p.textContent = 'Loading the summary…';
    q('#extract').hidden = false;
    q('#wiki').setAttribute('aria-expanded', 'true');
    q('#wiki').textContent = 'Hide summary  ↑';
    const ctrl = new AbortController();
    request = ctrl;
    const timer = setTimeout(() => ctrl.abort(), 8500);
    try {
      const response = await fetch(url, {
        signal: ctrl.signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) throw Error();
      const text = (await response.json()).query.pages[0].extract.trim();
      if (!text) throw Error();
      if (request === ctrl) p.textContent = text;
    } catch {
      if (request === ctrl)
        p.textContent = 'Wikipedia is unavailable. The element data above is available offline.';
    } finally {
      clearTimeout(timer);
    }
  }
  q('#wiki').onclick = showSummary;
  q('#name').onclick = showSummary;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!curtain.hidden) closeDetails();
      else if (current >= 0) collapse();
      else if (!menu.hidden) toggleMenu(false);
      else {
        pinned = preview = -1;
        filter();
      }
    } else if (current >= 0 && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      e.preventDefault();
      const next = (current + (e.key === 'ArrowRight' ? 1 : 117)) % 118;
      const facts = !curtain.hidden;
      if (facts) closeDetails();
      expand(next);
      if (facts) openDetails(next);
      else cells[next].cell.focus({ preventScroll: true });
    } else if (current >= 0 && curtain.hidden && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      openDetails(current);
    } else if (current >= 0 && curtain.hidden && e.key === 'Tab') {
      collapse();
    }
  });
  // Desktop hosts can set defaults. In-page changes also work without a host.
  let hostField,
    hostFPS = 0;
  const frameTest = q('#frame-test');
  let meterFrame = 0,
    meterStart = null,
    samples = 0;
  function measure(t) {
    if (meterStart === null) meterStart = t;
    else samples++;
    if (t - meterStart >= 950) {
      const rate = Math.round((1000 * samples) / (t - meterStart));
      frameTest.textContent =
        'Page: ' + rate + ' fps' + (hostFPS > 0 ? '  ·  Host: ' + hostFPS : '');
      samples = 0;
      meterStart = t;
    }
    meterFrame = requestAnimationFrame(measure);
  }
  function syncFrameTest() {
    cancelAnimationFrame(meterFrame);
    meterStart = null;
    samples = 0;
    if (frameTest.hidden || document.hidden || paused) return;
    frameTest.textContent = 'Page: … fps';
    meterFrame = requestAnimationFrame(measure);
  }
  window.wallpaperPropertyListener = {
    applyGeneralProperties(props) {
      const fps = Number(props?.fps?.value ?? props?.fps);
      if (Number.isFinite(fps)) hostFPS = fps;
    },
    setPaused(value) {
      paused = Boolean(value);
      if (paused) forgetPointer();
      playState();
      syncFrameTest();
    },
    applyUserProperties(props) {
      if (
        typeof props?.frame_test?.value === 'boolean' &&
        frameTest.hidden === props.frame_test.value
      ) {
        frameTest.hidden = !props.frame_test.value;
        syncFrameTest();
      }
      if (
        typeof props?.pointer_test?.value === 'boolean' &&
        probe.hidden === props.pointer_test.value
      ) {
        probe.hidden = !props.pointer_test.value;
        moves = 0;
        lastX = lastY = undefined;
        reportPointer();
      }
      const previousField = field;
      const metric = props?.atomic_info?.value;
      if (metric && metric !== hostField) {
        hostField = metric;
        if (fields.includes(metric)) field = metric;
        else if (metric === 'last' && fields.includes(stored.field)) field = stored.field;
      }
      const bg = props?.background_color?.value;
      if (typeof bg === 'string') {
        const rgb = bg.trim().split(/\s+/).map(Number);
        if (rgb.length === 3 && rgb.every((n) => n >= 0 && n <= 1)) {
          root.style.setProperty(
            '--bg',
            'rgb(' + rgb.map((n) => Math.round(n * 255)).join(',') + ')',
          );
        }
      }
      const scale = Number(props?.table_size?.value);
      if (Number.isFinite(scale))
        root.style.setProperty('--size', Math.min(106, Math.max(65, scale)) / 100);
      if (previousField !== field) render();
      else if (Number.isFinite(scale)) fit();
    },
  };
  render();
  window.addEventListener('resize', () => {
    forgetPointer();
    fit();
  });
  document.fonts?.ready.then(fit);
})();
