// Theme
(() => {
  const saved = localStorage.getItem("theme");
  const sys = window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", saved || sys);
})();

// Figma / html.to.design import mode — reveals everything statically and
// disables animated/noise effects so the importer captures a clean snapshot.
(() => {
  const params = new URLSearchParams(location.search);
  if (!params.has("export")) return;
  const css = `
    [data-reveal] { opacity: 1 !important; transform: none !important; transition: none !important; }
    .ticker-track { animation: none !important; }
    body { background-image: none !important; }
    .band::after, footer::after { display: none !important; }
    .nav { position: static !important; backdrop-filter: none !important; background: var(--paper) !important; }
  `;
  const s = document.createElement("style");
  s.textContent = css;
  document.head.appendChild(s);
  document.documentElement.classList.add("export-mode");
})();

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    const setIcon = () => {
      const t = document.documentElement.getAttribute("data-theme");
      toggle.textContent = t === "dark" ? "○" : "●";
      toggle.title = t === "dark" ? "Switch to light" : "Switch to dark";
    };
    setIcon();
    toggle.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme");
      const next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      setIcon();
    });
  }

  // Borough strip — purely cosmetic, sets accent
  document.querySelectorAll(".borough-strip button").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".borough-strip button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // Pricing toggle
  const monthly = document.querySelector('[data-period="monthly"]');
  const yearly = document.querySelector('[data-period="yearly"]');
  if (monthly && yearly) {
    const apply = period => {
      monthly.classList.toggle("active", period === "monthly");
      yearly.classList.toggle("active", period === "yearly");
      document.querySelectorAll(".plan").forEach(p => {
        const m = p.getAttribute("data-monthly");
        const y = p.getAttribute("data-yearly");
        if (!m) return;
        const el = p.querySelector(".amount");
        if (period === "yearly" && y) {
          el.innerHTML = `${y}<small> /mo billed yearly</small>`;
        } else if (m === "Custom") {
          el.innerHTML = `Custom<small> pricing</small>`;
        } else if (m === "$0") {
          el.innerHTML = `$0<small> /mo</small>`;
        } else {
          el.innerHTML = `${m}<small> /mo</small>`;
        }
      });
    };
    monthly.addEventListener("click", () => apply("monthly"));
    yearly.addEventListener("click", () => apply("yearly"));
  }

  // Reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in"); });
  }, { threshold: 0.1 });
  document.querySelectorAll("[data-reveal]").forEach(el => io.observe(el));

  // Backend search dataset selection
  document.querySelectorAll(".dataset-item").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".dataset-item").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const lbl = document.querySelector(".search-panel h2");
      if (lbl) lbl.textContent = btn.textContent;
    });
  });

  // Hero "Search" demo: route to backend-search
  const heroForm = document.getElementById("heroSearch");
  if (heroForm) {
    heroForm.addEventListener("submit", e => {
      e.preventDefault();
      const q = heroForm.querySelector("input").value.trim();
      const url = "backend-search.html" + (q ? `?q=${encodeURIComponent(q)}` : "");
      window.location.href = url;
    });
  }

  // Backend-search result simulation
  const searchForm = document.getElementById("dsSearch");
  if (searchForm) {
    const params = new URLSearchParams(location.search);
    const qInput = searchForm.querySelector("input");
    if (params.get("q")) qInput.value = params.get("q");
    searchForm.addEventListener("submit", e => {
      e.preventDefault();
      const results = document.querySelector(".results");
      const q = qInput.value.trim();
      if (!q) {
        results.textContent = "Enter a search term to query the dataset.";
        return;
      }
      results.innerHTML = `
        <div style="text-align:left;">
          <p style="color:var(--muted);font-size:13px;margin:0 0 12px">
            <strong style="color:var(--ink)">Demo mode</strong> — this redesign mockup does not query live NYC datasets.
            In production, results for "<strong>${q}</strong>" would render here in a sortable, exportable table.
          </p>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font-size:12px;color:var(--muted);font-family:var(--mono);">
            <div>BIN</div><div>Address</div><div>Filing Date</div><div>Status</div>
            <div style="color:var(--ink)">1009834</div><div style="color:var(--ink)">${q.slice(0,40)}</div><div style="color:var(--ink)">2025-08-12</div><div><span style="color:var(--good)">Approved</span></div>
            <div style="color:var(--ink)">1042118</div><div style="color:var(--ink)">${q.slice(0,40)}</div><div style="color:var(--ink)">2025-04-30</div><div><span style="color:var(--warn)">In Review</span></div>
            <div style="color:var(--ink)">1167993</div><div style="color:var(--ink)">${q.slice(0,40)}</div><div style="color:var(--ink)">2024-11-02</div><div><span style="color:var(--bad)">Withdrawn</span></div>
          </div>
        </div>`;
    });
  }
});
