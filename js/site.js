(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;

  // ---------- Dusk, tab title, console hello ----------
  const hour = new Date().getHours();
  if (hour >= 18 && hour < 20) {
    root.dataset.dusk = "";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#fcf9f3");
  }
  const title = document.title;
  document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? "zzz — pranay" : title;
  });
  console.log(
    "%c┌┄┄┄┄┄┄┄┄┐\n┊   pv   ┊   Pranay Vishwakarma\n┊        ┊   Plain HTML, hand-written CSS, no framework.\n└┄┄┄┄┄┄┄┄┘   github.com/Pranay0083\n",
    "font-family: ui-monospace, monospace; line-height: 1.45; color: #6b6862"
  );

  // ---------- Pronunciation (browser text-to-speech) ----------
  const hear = document.querySelector("[data-say]");
  if (hear && "speechSynthesis" in window) {
    hear.addEventListener("click", () => {
      speechSynthesis.cancel();
      const line = new SpeechSynthesisUtterance(hear.dataset.say);
      line.lang = "en-IN";
      line.rate = 0.85;
      const done = () => hear.removeAttribute("data-playing");
      line.onend = done;
      line.onerror = done;
      hear.setAttribute("data-playing", "");
      speechSynthesis.speak(line);
    });
  } else if (hear) {
    hear.hidden = true;
  }

  // ---------- Monogram boop: squash, and shuffle the accent colours ----------
  const accents = ["green", "clay", "indigo", "ochre", "plum", "teal"];
  const charm = document.querySelector("[data-charm]");
  if (charm) {
    const base = accents.map((a) => getComputedStyle(root).getPropertyValue(`--color-accent-${a}`).trim());
    const squash = [
      { transform: "scale(1, 1)", easing: "ease-in" },
      { transform: "scale(1.10, 0.86)", offset: 0.18, easing: "ease-out" },
      { transform: "scale(0.95, 1.08)", offset: 0.45, easing: "ease-in-out" },
      { transform: "scale(1.03, 0.97)", offset: 0.72, easing: "ease-in-out" },
      { transform: "scale(1, 1)" },
    ];
    let busy = false;
    charm.addEventListener("click", () => {
      if (!reduced.matches) charm.animate(squash, { duration: 420, easing: "linear" });
      if (busy) return;
      busy = true;
      const shifts = reduced.matches ? [3, 0] : [1, 2, 3, 4, 5, 0];
      const waits = reduced.matches ? [620] : [110, 130, 155, 190, 235];
      const step = (i) => {
        accents.forEach((a, j) => root.style.setProperty(`--color-accent-${a}`, base[(j + shifts[i]) % accents.length]));
        if (i < waits.length) return void setTimeout(() => step(i + 1), waits[i]);
        accents.forEach((a) => root.style.removeProperty(`--color-accent-${a}`));
        busy = false;
      };
      step(0);
    });
  }

  // ---------- Ticker ----------
  const ticker = document.querySelector("[data-ticker]");
  const items = ticker ? [...ticker.querySelectorAll(".ticker__item")] : [];
  if (items.length > 1) {
    let timer = 0, visible = false, held = false;
    const roll = (item) => {
      const value = item.querySelector(".ticker__value");
      const options = value?.dataset.roll ? JSON.parse(value.dataset.roll) : [];
      if (options.length) value.textContent = options[Math.floor(Math.random() * options.length)];
    };
    const advance = () => {
      const at = items.findIndex((el) => el.hasAttribute("data-on"));
      const next = items[(at + 1) % items.length];
      roll(next);
      items[at]?.removeAttribute("data-on");
      next.setAttribute("data-on", "");
    };
    const sync = () => {
      const run = visible && !held && !document.hidden && !reduced.matches;
      if (run && !timer) timer = setInterval(advance, 3800);
      if (!run && timer) timer = (clearInterval(timer), 0);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(ticker);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    if (matchMedia("(hover: hover)").matches) {
      ticker.addEventListener("pointerenter", () => { held = true; sync(); });
      ticker.addEventListener("pointerleave", () => { held = false; sync(); });
    }
  }

  // ---------- Writing: filter posts by topic ----------
  const filters = document.querySelector("[data-filters]");
  if (filters) {
    const notes = [...document.querySelectorAll(".shelf .note")];
    const shelves = [...document.querySelectorAll(".shelf")];
    const pick = (topic) => {
      filters.querySelectorAll("[data-topic]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.topic === topic)));
      notes.forEach((n) => { n.hidden = topic !== "all" && n.dataset.topic !== topic; });
      shelves.forEach((s) => { s.hidden = !s.querySelector(".note:not([hidden])"); });
    };
    filters.addEventListener("click", (e) => {
      const topic = e.target.closest("[data-topic]")?.dataset.topic;
      if (topic) pick(topic);
    });
    filters.hidden = false;
  }

  // ---------- Contributions heatmap ----------
  const section = document.querySelector("[data-contrib]");
  if (section && window.CONTRIB) {
    const countEl = section.querySelector("[data-count]");
    const yearsEl = section.querySelector("[data-years]");
    const gridEl = section.querySelector("[data-grid]");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let data = window.CONTRIB;
    let year = Object.keys(data.levels).sort().pop();

    // Cells run column by column (one column per week, Sunday on top).
    // The year is cut into two bands so phones can stack Jan–Jun over Jul–Dec.
    const render = () => {
      const levels = data.levels[year] || "";
      const lead = new Date(Date.UTC(+year, 0, 1)).getUTCDay();
      const cells = [];
      for (let i = 0; i < lead; i++) cells.push(-1);
      for (const ch of levels) cells.push(+ch);
      while (cells.length % 7) cells.push(-1);
      const weeks = cells.length / 7;
      const split = 26;
      const monthCol = (m) => Math.floor((lead + Math.round((Date.UTC(+year, m, 1) - Date.UTC(+year, 0, 1)) / 864e5)) / 7);
      const rail = (from, to, cols) =>
        `<p class="rail" style="--cols:${cols};--span:${Math.max(split, weeks - split)}">` +
        months
          .map((name, m) => [name, monthCol(m)])
          .filter(([, col]) => col >= from && col < to)
          .map(([name, col]) => `<span style="grid-column:${col - from + 1}">${name}</span>`)
          .join("") +
        "</p>";
      const band = (from, to) =>
        `<div class="band" style="--cols:${to - from};--span:${Math.max(split, weeks - split)}">` +
        cells.slice(from * 7, to * 7).map((l) => `<i class="${l < 0 ? "off" : "l" + l}"></i>`).join("") +
        "</div>";
      gridEl.innerHTML = rail(0, split, split) + band(0, split) + rail(split, weeks, weeks - split) + band(split, weeks);

      const total = data.total[year] ?? 0;
      countEl.innerHTML = `<strong>${total.toLocaleString("en-IN")}</strong> contribution${total === 1 ? "" : "s"} in ${year}`;
      yearsEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.pick === year)));
    };

    const tabs = () => {
      yearsEl.innerHTML = Object.keys(data.levels)
        .sort()
        .reverse()
        .map((y) => `<button type="button" class="contrib__year" role="tab" data-pick="${y}" aria-selected="${y === year}">${y}</button>`)
        .join("");
    };
    yearsEl.addEventListener("click", (e) => {
      const pick = e.target.closest("[data-pick]")?.dataset.pick;
      if (pick && pick !== year) { year = pick; render(); }
    });
    tabs();
    render();

    // Refresh from GitHub (via a public proxy). The snapshot above stays if this fails.
    fetch(`https://github-contributions-api.jogruber.de/v4/${data.user}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((live) => {
        const first = Math.min(...Object.keys(data.levels).map(Number));
        const levels = {};
        for (const d of [...live.contributions].sort((a, b) => (a.date < b.date ? -1 : 1))) {
          const y = d.date.slice(0, 4);
          if (+y >= first) levels[y] = (levels[y] || "") + d.level;
        }
        const total = Object.fromEntries(Object.entries(live.total).filter(([y]) => levels[y]));
        data = { ...data, levels, total };
        if (!levels[year]) year = Object.keys(levels).sort().pop();
        tabs();
        render();
      })
      .catch(() => {});
  }
})();
