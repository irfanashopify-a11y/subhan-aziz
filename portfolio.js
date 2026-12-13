(function () {
  const data = window.DEFAULT_PORTFOLIO_DATA;
  const page = document.body.getAttribute("data-page") || "home";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
  }

  // ==================== 1. LENIS SMOOTH SCROLL + GSAP ====================
  if (typeof window.Lenis !== "undefined") {
    const lenis = new window.Lenis({
      duration: 1.15,
      smoothWheel: true
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }

  if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.utils.toArray(".gs-reveal").forEach((el) => {
      window.gsap.from(el, {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 88%",
          once: true
        }
      });
    });
  }

  // Scroll Progress Bar
  const progressBar = document.getElementById("scroll-progress-bar");
  if (progressBar) {
    window.addEventListener(
      "scroll",
      () => {
        const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        progressBar.style.width = Math.min((window.scrollY / max) * 100, 100).toFixed(2) + "%";
      },
      { passive: true }
    );
  }

  // 3D Tilt
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "";
    });
  });

  // Copy Email
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigator.clipboard.writeText(data.profile.email).then(() => {
        showToast("Copied: " + data.profile.email);
      });
    });
  });

  // ==================== 2. HOMEPAGE RENDER ====================
  if (page === "home") {
    const p = data.profile;
    document.getElementById("eyebrow-text").textContent = p.eyebrow;
    document.getElementById("hero-headline").innerHTML = p.heroHeadline;
    document.getElementById("hero-subtext").textContent = p.heroSubtext;
    document.getElementById("hero-location").textContent = p.location;
    document.getElementById("hero-avail").textContent = p.availability;
    document.getElementById("card-avatar").src = p.avatar;
    document.getElementById("card-name").textContent = p.name;
    document.getElementById("card-title").textContent = p.title;
    document.getElementById("card-loc").textContent = p.location;

    document.getElementById("stats-grid").innerHTML = p.stats
      .map(
        (s) => `
        <div class="stat-card">
          <div class="stat-value">${escapeHtml(s.value)}</div>
          <div class="stat-label">${escapeHtml(s.label)}</div>
          <div class="stat-source">${escapeHtml(s.source)}</div>
        </div>`
      )
      .join("");

    document.getElementById("homepage-expertise-grid").innerHTML = data.expertiseFields
      .map(
        (f) => `
        <article class="expertise-card">
          <div>
            <span class="exp-num">${escapeHtml(f.index)}</span>
            <h3>${escapeHtml(f.name)}</h3>
            <div class="expertise-tagline">${escapeHtml(f.tagline)}</div>
            <p>${escapeHtml(f.summary)}</p>
            <div class="exp-pills">
              ${f.metrics.map((m) => `<span class="exp-pill">${escapeHtml(m)}</span>`).join("")}
            </div>
          </div>
          <div style="margin-top:8px;">
            <a href="${escapeHtml(f.link)}" class="btn btn-ghost btn-sm">${escapeHtml(f.cta)} →</a>
          </div>
        </article>`
      )
      .join("");

    document.getElementById("cases-grid").innerHTML = data.caseStudies
      .map(
        (c) => `
        <article class="case-card">
          <div>
            <span class="case-type">${escapeHtml(c.type)}</span>
            <h3>${escapeHtml(c.title)}</h3>
            <p>${escapeHtml(c.summary)}</p>
          </div>
          <div>
            <a class="btn btn-ghost btn-sm" href="${escapeHtml(c.url)}" target="_blank" rel="noopener noreferrer">
              ${escapeHtml(c.cta)} ↗
            </a>
          </div>
        </article>`
      )
      .join("");

    const proofGrid = document.getElementById("proof-grid");
    proofGrid.innerHTML = data.proofGallery
      .map(
        (pr, idx) => `
        <article class="proof-card" data-proof-idx="${idx}">
          <div class="proof-img-wrap">
            <img src="${escapeHtml(pr.image)}" alt="${escapeHtml(pr.title)}" loading="lazy" />
            <span class="proof-badge">${escapeHtml(pr.badge)}</span>
          </div>
          <div class="proof-body">
            <h4>${escapeHtml(pr.title)}</h4>
            <p>${escapeHtml(pr.caption)}</p>
          </div>
        </article>`
      )
      .join("");

    const lightbox = document.getElementById("lightbox");
    proofGrid.querySelectorAll(".proof-card").forEach((card) => {
      card.addEventListener("click", () => {
        const item = data.proofGallery[Number(card.getAttribute("data-proof-idx"))];
        if (!item) return;
        document.getElementById("lightbox-title").textContent = item.title;
        document.getElementById("lightbox-img").src = item.image;
        document.getElementById("lightbox-caption").textContent = item.caption;
        lightbox.classList.add("open");
      });
    });
    document.getElementById("lightbox-close").addEventListener("click", () => {
      lightbox.classList.remove("open");
    });
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.classList.remove("open");
    });
  }

  // ==================== 3. SHOPIFY PAGE (HOVER-EXPAND BANNERS) ====================
  if (page === "shopify") {
    const params = new URLSearchParams(window.location.search);
    let activeFilter = params.get("filter") || "All";

    function renderShopifyBanners() {
      const filters = ["All", "Design", "CRO"];
      const filterBar = document.getElementById("shopify-filters");
      filterBar.innerHTML = filters
        .map((f) => {
          const count =
            f === "All"
              ? data.brands.length
              : data.brands.filter((b) => b.discipline === f).length;
          return `<button class="filter-btn ${f === activeFilter ? "active" : ""}" data-filter="${f}">${f} (${count})</button>`;
        })
        .join("");

      filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeFilter = btn.getAttribute("data-filter");
          renderShopifyBanners();
        });
      });

      const list =
        activeFilter === "All"
          ? data.brands
          : data.brands.filter((b) => b.discipline === activeFilter);

      document.getElementById("store-banners-list").innerHTML = list
        .map(
          (b, idx) => `
          <article class="store-banner-item" tabindex="0">
            <div class="banner-head">
              <div class="banner-left">
                <span class="banner-index">${String(idx + 1).padStart(2, "0")}</span>
                <h2 class="banner-title">${escapeHtml(b.name)}</h2>
              </div>
              <div class="banner-right">
                <span class="banner-badge ${b.discipline === "CRO" ? "cro" : ""}">${escapeHtml(b.tag)}</span>
                <span style="font-size:12px;color:var(--text-dim);">Hover to expand ▾</span>
              </div>
            </div>

            <div class="banner-expand">
              <div class="banner-expand-inner">
                <div>
                  <div class="banner-role">${escapeHtml(b.role)} · ${escapeHtml(b.category)}</div>
                  <p class="banner-summary">${escapeHtml(b.summary)}</p>
                  <a href="${escapeHtml(b.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-blue btn-sm">
                    Visit Live Store ↗
                  </a>
                </div>
                <div class="banner-preview-box">
                  <span>${escapeHtml(b.discipline.toUpperCase())} STOREFRONT</span>
                  <strong>${escapeHtml(b.url.replace(/^https?:\/\//, ""))}</strong>
                </div>
              </div>
            </div>
          </article>`
        )
        .join("");
    }

    renderShopifyBanners();
  }

  // ==================== 4. EXPERTISE PAGE ====================
  if (page === "expertise") {
    const detailGrid = document.getElementById("expertise-detail-grid");
    if (detailGrid) {
      detailGrid.innerHTML = data.expertiseFields
        .map(
          (f) => `
          <article class="expertise-card" id="${escapeHtml(f.id.replace("exp-", ""))}">
            <div>
              <span class="exp-num">${escapeHtml(f.index)}</span>
              <h3>${escapeHtml(f.name)}</h3>
              <div class="expertise-tagline">${escapeHtml(f.tagline)}</div>
              <p>${escapeHtml(f.summary)}</p>
              <div class="exp-pills">
                ${f.metrics.map((m) => `<span class="exp-pill">${escapeHtml(m)}</span>`).join("")}
              </div>
            </div>
            <div style="margin-top:10px;">
              <a href="${escapeHtml(f.link)}" class="btn btn-blue btn-sm">${escapeHtml(f.cta)} →</a>
            </div>
          </article>`
        )
        .join("");
    }

    // Fixed-Position Pinned Stage + Smooth Scroll Keyboard Typing (In & Out)
    const stageSection = document.getElementById("about-subhan");
    const stageDisplay = document.getElementById("about-stage-display");
    const stageProgressEl = document.getElementById("about-stage-progress");
    const stageDotsEl = document.getElementById("about-stage-dots");

    if (stageSection && stageDisplay) {
      const points = [
        [
          { text: "Subhan Aziz", accent: true },
          { text: " — 8+ Years Scaling 7-Figure eCommerce Brands.", accent: false }
        ],
        [
          { text: "Shopify", accent: true },
          { text: " 2.0 & Liquid Architect Crafting High-Converting Storefronts.", accent: false }
        ],
        [
          { text: "CRO", accent: true },
          { text: " Specialist Turning Store Traffic Into Predictable Revenue.", accent: false }
        ],
        [
          { text: "TikTok Shop", accent: true },
          { text: " Pro Driving Viral Discovery & Daily Orders.", accent: false }
        ],
        [
          { text: "Technical & On-Page ", accent: false },
          { text: "SEO", accent: true },
          { text: " Built For #1 Organic Rankings.", accent: false }
        ],
        [
          { text: "eBay", accent: true },
          { text: " Multi-Channel Strategist Maximizing Global Marketplace GMV.", accent: false }
        ]
      ];

      // Flatten each point into character tokens
      const tokenized = points.map((segments) => {
        const chars = [];
        segments.forEach((seg) => {
          Array.from(seg.text).forEach((ch) => {
            chars.push({ ch, accent: seg.accent });
          });
        });
        return chars;
      });

      if (stageDotsEl) {
        stageDotsEl.innerHTML = points
          .map((_, i) => `<span class="about-stage-dot${i === 0 ? " active" : ""}"></span>`)
          .join("");
      }

      let activeIdx = -1;
      let charSpans = [];
      let cursorEl = null;

      function mountPoint(idx) {
        if (idx === activeIdx) return;
        activeIdx = idx;
        charSpans = [];
        const frag = document.createDocumentFragment();
        tokenized[idx].forEach((token) => {
          const span = document.createElement("span");
          span.className = token.accent ? "type-char accent" : "type-char";
          span.textContent = token.ch;
          span.style.display = "none";
          charSpans.push(span);
          frag.appendChild(span);
        });
        cursorEl = document.createElement("span");
        cursorEl.className = "typing-cursor";
        cursorEl.setAttribute("aria-hidden", "true");
        cursorEl.textContent = "|";
        frag.appendChild(cursorEl);

        stageDisplay.innerHTML = "";
        stageDisplay.appendChild(frag);

        if (stageProgressEl) {
          stageProgressEl.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(points.length).padStart(2, "0")}`;
        }
        if (stageDotsEl) {
          stageDotsEl.querySelectorAll(".about-stage-dot").forEach((dot, dIdx) => {
            dot.classList.toggle("active", dIdx === idx);
          });
        }
      }

      mountPoint(0);

      let targetIdx = 0;
      let targetChars = 0;
      let currentChars = 0;
      let lastRenderedChars = -1;

      function updateTargetFromScroll() {
        const rect = stageSection.getBoundingClientRect();
        const stickyTop = 75;
        const scrollable = Math.max(stageSection.offsetHeight - window.innerHeight + stickyTop, 1);

        // Before sticky locks: smoothly type in Point 01 as section enters viewport
        if (rect.top > stickyTop) {
          const enterRatio = Math.min(Math.max((window.innerHeight - rect.top) / (window.innerHeight - stickyTop), 0), 1);
          targetIdx = 0;
          targetChars = Math.round(enterRatio * tokenized[0].length);
          return;
        }

        const scrolled = Math.min(Math.max(stickyTop - rect.top, 0), scrollable);
        const totalProgress = Math.min(Math.max(scrolled / scrollable, 0), 0.9999);
        const slice = totalProgress * points.length;
        const idx = Math.min(Math.floor(slice), points.length - 1);
        const localP = slice - idx;
        const len = tokenized[idx].length;

        targetIdx = idx;

        // Point 01 starts already typed & holds first, then untypes at end of slice 0
        if (idx === 0) {
          if (localP <= 0.72) {
            targetChars = len;
          } else {
            targetChars = Math.round(((1 - localP) / 0.28) * len);
          }
          return;
        }

        // Last point types in smoothly and stays visible
        if (idx === points.length - 1) {
          if (localP < 0.35) {
            targetChars = Math.round((localP / 0.35) * len);
          } else {
            targetChars = len;
          }
          return;
        }

        // Middle points: smooth type in (0-28%), long hold (28-76%), smooth untype (76-100%)
        if (localP < 0.28) {
          targetChars = Math.round((localP / 0.28) * len);
        } else if (localP <= 0.76) {
          targetChars = len;
        } else {
          targetChars = Math.round(((1 - localP) / 0.24) * len);
        }
      }

      // Smooth time-smoothed typing loop (never jerky/fast even on quick scroll)
      function tickTyping() {
        updateTargetFromScroll();

        if (targetIdx !== activeIdx) {
          // Untype remaining chars smoothly before switching to next point
          if (currentChars > 0) {
            currentChars = Math.max(0, currentChars - 2.2);
          } else {
            mountPoint(targetIdx);
            lastRenderedChars = -1;
          }
        } else {
          const diff = targetChars - currentChars;
          if (Math.abs(diff) <= 0.6) {
            currentChars = targetChars;
          } else {
            // Smooth max step per frame so typing feels natural & unhurried
            const step = Math.sign(diff) * Math.min(Math.abs(diff) * 0.16, 1.35);
            currentChars += step;
          }
        }

        const count = Math.max(0, Math.min(charSpans.length, Math.round(currentChars)));
        if (count !== lastRenderedChars) {
          lastRenderedChars = count;
          for (let i = 0; i < charSpans.length; i++) {
            charSpans[i].style.display = i < count ? "inline" : "none";
          }
        }

        requestAnimationFrame(tickTyping);
      }

      requestAnimationFrame(tickTyping);
    }
  }
})();
