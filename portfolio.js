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

    // Smooth Keyboard Typing Paragraph for About Subhan (no excessive scrolling)
    const stageSection = document.getElementById("about-subhan");
    const stageDisplay = document.getElementById("about-stage-display");

    if (stageSection && stageDisplay) {
      const segments = [
        { text: "I'm ", accent: false },
        { text: "Subhan Aziz", accent: true },
        { text: " — a ", accent: false },
        { text: "Shopify 2.0 & Liquid Architect", accent: true },
        { text: " with 8+ years of experience scaling 7-figure eCommerce brands. I specialize in ", accent: false },
        { text: "Conversion Rate Optimization (CRO)", accent: true },
        { text: ", ", accent: false },
        { text: "Technical & On-Page SEO", accent: true },
        { text: ", ", accent: false },
        { text: "TikTok Shop", accent: true },
        { text: " growth, and ", accent: false },
        { text: "eBay", accent: true },
        { text: " multi-channel strategy — turning store traffic into predictable revenue.", accent: false }
      ];

      const charSpans = [];
      const frag = document.createDocumentFragment();
      segments.forEach((seg) => {
        const container = seg.accent ? document.createElement("span") : frag;
        if (seg.accent) {
          container.className = "accent-phrase";
        }
        Array.from(seg.text).forEach((ch) => {
          const span = document.createElement("span");
          span.className = seg.accent ? "type-char accent" : "type-char";
          span.textContent = ch;
          span.style.display = "none";
          charSpans.push(span);
          container.appendChild(span);
        });
        if (seg.accent) {
          frag.appendChild(container);
        }
      });

      const cursorEl = document.createElement("span");
      cursorEl.className = "typing-cursor";
      cursorEl.setAttribute("aria-hidden", "true");
      cursorEl.textContent = "|";
      frag.appendChild(cursorEl);

      stageDisplay.innerHTML = "";
      stageDisplay.appendChild(frag);

      const aboutFrame = stageSection.querySelector(".about-frame");
      let started = false;
      function startTyping() {
        if (started) return;
        started = true;
        let idx = 0;
        const charsPerFrame = 12;

        function step() {
          const end = Math.min(idx + charsPerFrame, charSpans.length);
          while (idx < end) {
            charSpans[idx].style.display = "inline";
            idx++;
          }
          if (idx < charSpans.length) {
            requestAnimationFrame(step);
          } else if (aboutFrame) {
            aboutFrame.classList.add("is-typed");
          }
        }
        requestAnimationFrame(step);
      }

      function checkVisibility() {
        const rect = stageSection.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
          startTyping();
        }
      }

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                startTyping();
                observer.disconnect();
              }
            });
          },
          { threshold: 0.05 }
        );
        observer.observe(stageSection);
      }

      window.addEventListener("scroll", checkVisibility, { passive: true });
      checkVisibility();

      // 3D Mouse-Tilt + Cursor Sheen on .about-frame
      if (aboutFrame) {
        aboutFrame.addEventListener("mousemove", (e) => {
          const rect = aboutFrame.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width;
          const py = (e.clientY - rect.top) / rect.height;
          const rotY = (px - 0.5) * 7;
          const rotX = -(py - 0.5) * 5;
          aboutFrame.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
          aboutFrame.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
          aboutFrame.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        });
        aboutFrame.addEventListener("mouseleave", () => {
          aboutFrame.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg)";
        });
      }

      // Star-Type White Particles Animation on Full Black 2nd Section
      const pCanvas = document.getElementById("about-particles-canvas");
      if (pCanvas) {
        const ctx = pCanvas.getContext("2d");
        let w = 0;
        let h = 0;
        const mouse = { x: -9999, y: -9999 };
        const stars = [];
        const STAR_COUNT = 120;

        function resizeParticles() {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          w = stageSection.clientWidth;
          h = stageSection.clientHeight;
          pCanvas.width = w * dpr;
          pCanvas.height = h * dpr;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resizeParticles();
        window.addEventListener("resize", resizeParticles);

        for (let i = 0; i < STAR_COUNT; i++) {
          const isSparkleStar = i % 3 === 0;
          stars.push({
            x: Math.random() * (w || 1400),
            y: Math.random() * (h || 700),
            size: isSparkleStar ? 2.6 + Math.random() * 3.4 : 0.7 + Math.random() * 1.4,
            isSparkle: isSparkleStar,
            vx: (Math.random() - 0.5) * 0.25,
            vy: -0.1 - Math.random() * 0.28,
            alpha: 0.35 + Math.random() * 0.65,
            phase: Math.random() * Math.PI * 2,
            speed: 0.0018 + Math.random() * 0.0028
          });
        }

        stageSection.addEventListener("mousemove", (e) => {
          const rect = stageSection.getBoundingClientRect();
          mouse.x = e.clientX - rect.left;
          mouse.y = e.clientY - rect.top;
        });

        stageSection.addEventListener("mouseleave", () => {
          mouse.x = -9999;
          mouse.y = -9999;
        });

        function drawFourPointStar(cx, cy, outerR, alpha) {
          const innerR = outerR * 0.26;
          const tintRgb = window.__THEME_RGB__ || "255, 255, 255";
          ctx.save();
          ctx.beginPath();
          for (let j = 0; j < 8; j++) {
            const r = j % 2 === 0 ? outerR : innerR;
            const angle = (j * Math.PI) / 4;
            const px = cx + Math.cos(angle) * r;
            const py = cy + Math.sin(angle) * r;
            if (j === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(${tintRgb}, ${alpha.toFixed(3)})`;
          ctx.shadowColor = `rgba(${tintRgb}, 0.95)`;
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.restore();
        }

        function drawParticles(t) {
          ctx.clearRect(0, 0, w, h);
          for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            s.x += s.vx;
            s.y += s.vy;

            const dx = s.x - mouse.x;
            const dy = s.y - mouse.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120 && dist > 0.1) {
              const push = ((120 - dist) / 120) * 1.5;
              s.x += (dx / dist) * push;
              s.y += (dy / dist) * push;
            }

            if (s.y < -12) {
              s.y = h + 12;
              s.x = Math.random() * w;
            }
            if (s.x < -12) s.x = w + 12;
            if (s.x > w + 12) s.x = -12;

            const twinkle = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
            const a = s.alpha * twinkle;

            if (s.isSparkle) {
              drawFourPointStar(s.x, s.y, s.size * (0.8 + 0.3 * twinkle), a);
            } else {
              ctx.beginPath();
              ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
              ctx.shadowColor = "rgba(255, 255, 255, 0.7)";
              ctx.shadowBlur = 5;
              ctx.fill();
            }
          }
          requestAnimationFrame(drawParticles);
        }

        requestAnimationFrame(drawParticles);
      }
    }

    // ==================== BENTO METRICS COUNT-UP & MOUSE GLOW ====================
    const bentoCards = document.querySelectorAll(".bento-card");
    bentoCards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });

    const metricVals = document.querySelectorAll(".metric-val[data-count]");
    if (metricVals.length && "IntersectionObserver" in window) {
      const countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseFloat(el.dataset.count);
            const decimals = parseInt(el.dataset.decimals || "0", 10);
            const prefix = el.dataset.prefix || "";
            const suffix = el.dataset.suffix || "";
            const start = performance.now();
            const duration = 1200;

            function tick(now) {
              const p = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - p, 3);
              const val = (target * eased).toFixed(decimals);
              el.textContent =
                prefix +
                Number(val).toLocaleString(undefined, {
                  minimumFractionDigits: decimals,
                  maximumFractionDigits: decimals
                }) +
                suffix;
              if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
            countObserver.unobserve(el);
          });
        },
        { threshold: 0.3 }
      );
      metricVals.forEach((el) => countObserver.observe(el));
    }

    // ==================== 5. CURVED 3D ARC BLACK CARDS + VIDEO POPUP ====================
    const arcStage = document.getElementById("arc-stage");
    const vidModal = document.getElementById("skill-video-modal");
    const vidPlayer = document.getElementById("skill-video-player");
    const vidTitle = document.getElementById("vid-modal-title");
    const vidCloseBtn = document.getElementById("vid-close-btn");
    const vidBackdrop = document.getElementById("vid-backdrop");
    const vidPlayBtn = document.getElementById("vid-play-btn");
    const vidMuteBtn = document.getElementById("vid-mute-btn");
    const vidVolSlider = document.getElementById("vid-volume-slider");

    function openSkillVideo(title, videoSrc) {
      if (!vidModal || !vidPlayer) return;
      if (vidTitle) vidTitle.textContent = `${title} — Case Study`;
      const targetSrc = videoSrc || "assets/Shopify-Skill.mp4";
      if (vidPlayer.getAttribute("src") !== targetSrc) {
        vidPlayer.setAttribute("src", targetSrc);
        vidPlayer.load();
      }
      vidModal.classList.add("open");
      vidModal.setAttribute("aria-hidden", "false");
      vidPlayer.currentTime = 0;
      vidPlayer.volume = vidVolSlider ? Number(vidVolSlider.value) : 0.85;
      vidPlayer.muted = false;
      vidPlayer.play().catch(() => {});
      if (vidPlayBtn) vidPlayBtn.textContent = "⏸";
      if (vidMuteBtn) vidMuteBtn.textContent = vidPlayer.volume === 0 ? "🔇" : "🔊";
    }

    function closeSkillVideo() {
      if (!vidModal || !vidPlayer) return;
      vidPlayer.pause();
      vidModal.classList.remove("open");
      vidModal.setAttribute("aria-hidden", "true");
    }

    if (vidCloseBtn) vidCloseBtn.addEventListener("click", closeSkillVideo);
    if (vidBackdrop) vidBackdrop.addEventListener("click", closeSkillVideo);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && vidModal && vidModal.classList.contains("open")) {
        closeSkillVideo();
      }
    });

    if (vidPlayBtn && vidPlayer) {
      vidPlayBtn.addEventListener("click", () => {
        if (vidPlayer.paused) {
          vidPlayer.play().catch(() => {});
          vidPlayBtn.textContent = "⏸";
        } else {
          vidPlayer.pause();
          vidPlayBtn.textContent = "▶";
        }
      });
    }

    if (vidMuteBtn && vidPlayer) {
      vidMuteBtn.addEventListener("click", () => {
        vidPlayer.muted = !vidPlayer.muted;
        vidMuteBtn.textContent = vidPlayer.muted || vidPlayer.volume === 0 ? "🔇" : "🔊";
      });
    }

    if (vidVolSlider && vidPlayer) {
      vidVolSlider.addEventListener("input", () => {
        const val = Number(vidVolSlider.value);
        vidPlayer.volume = val;
        vidPlayer.muted = val === 0;
        if (vidMuteBtn) vidMuteBtn.textContent = val === 0 ? "🔇" : "🔊";
      });
    }

    if (arcStage) {
      const baseItems = [
        { title: "Shopify 2.0", num: "01", pattern: "grid-block", video: "assets/Shopify-Skill.mp4" },
        { title: "CRO & Funnels", num: "02", pattern: "diamond-x", video: "assets/Shopify-Skill.mp4" },
        { title: "Technical SEO", num: "03", pattern: "bars", video: "assets/Shopify-Skill.mp4" },
        { title: "TikTok Shop", num: "04", pattern: "quad-arrows", video: "assets/TikTok-Shop-Skill.mp4" },
        { title: "eBay Scaling", num: "05", pattern: "halo", video: "assets/Shopify-Skill.mp4" }
      ];
      // Duplicate 2x (10 cards) so continuous scroll wraps far off-screen with zero popping
      const arcItems = [...baseItems, ...baseItems];

      function buildPatternSvg(pattern) {
        const dots = [];
        const cols = 7;
        const rows = 7;
        const gap = 14;
        const off = 18;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = off + c * gap;
            const y = off + r * gap;
            let op = 0.22;
            if (pattern === "grid-block") {
              if (r >= 4 && c <= 2) op = 0.95;
              else if (r <= 2 && c >= 4) op = 0.72;
            } else if (pattern === "diamond-x") {
              if (r === c || r + c === 6) op = 0.95;
            } else if (pattern === "bars") {
              if (c % 2 === 0 && r >= (c === 2 ? 1 : 2)) op = 0.92;
            } else if (pattern === "quad-arrows") {
              if ((r === 3 || c === 3) && !(r === 3 && c === 3)) op = 0.95;
              else if (Math.abs(r - 3) === 1 && Math.abs(c - 3) === 1) op = 0.85;
            } else if (pattern === "halo") {
              const d = Math.hypot(c - 3, r - 3);
              if (d >= 2.1 && d <= 3.2) op = 0.95;
            }
            dots.push(`<circle cx="${x}" cy="${y}" r="4.2" fill="#ffffff" fill-opacity="${op}"/>`);
          }
        }
        return `<svg viewBox="0 0 120 120" aria-hidden="true">${dots.join("")}</svg>`;
      }

      let targetOffset = 2;
      let currentOffset = 2;
      let isDragging = false;
      let dragMoved = false;
      let dragStartX = 0;
      let dragStartOffset = 0;

      const cardEls = arcItems.map((item) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "arc-card";
        card.innerHTML = `
          <div class="arc-card-head">
            <span>${escapeHtml(item.title)}</span>
            <span class="arc-card-num">${escapeHtml(item.num)}</span>
          </div>
          <div class="arc-card-graphic">${buildPatternSvg(item.pattern)}</div>
          <div class="arc-play-btn"><span class="play-tri">▶</span> Play Video · Click to Watch</div>
        `;
        card.addEventListener("click", () => {
          if (dragMoved) return;
          openSkillVideo(item.title, item.video);
        });
        arcStage.appendChild(card);
        return card;
      });

      arcStage.addEventListener("mousedown", (e) => {
        isDragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartOffset = targetOffset;
      });
      window.addEventListener("mousemove", (e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 5) dragMoved = true;
        targetOffset = dragStartOffset - dx / 170;
      });
      window.addEventListener("mouseup", () => {
        isDragging = false;
      });

      arcStage.addEventListener(
        "wheel",
        (e) => {
          const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
          if (delta !== 0) {
            e.preventDefault();
            targetOffset += delta * 0.0032;
          }
        },
        { passive: false }
      );

      arcStage.addEventListener(
        "touchstart",
        (e) => {
          isDragging = true;
          dragMoved = false;
          dragStartX = e.touches[0].clientX;
          dragStartOffset = targetOffset;
        },
        { passive: true }
      );
      arcStage.addEventListener(
        "touchmove",
        (e) => {
          const dx = e.touches[0].clientX - dragStartX;
          if (Math.abs(dx) > 5) dragMoved = true;
          targetOffset = dragStartOffset - dx / 150;
        },
        { passive: true }
      );
      arcStage.addEventListener("touchend", () => {
        isDragging = false;
      });

      function renderArc() {
        if (!isDragging) {
          targetOffset += 0.0038;
        }

        currentOffset += (targetOffset - currentOffset) * 0.08;
        const total = arcItems.length;
        const radius = window.innerWidth < 640 ? 640 : 960;
        const stepDeg = window.innerWidth < 640 ? 19 : 16.5;

        cardEls.forEach((el, i) => {
          let diff = ((i - currentOffset) % total + total) % total;
          if (diff > total / 2) diff -= total;

          const angleDeg = diff * stepDeg;
          const rad = (angleDeg * Math.PI) / 180;
          const x = Math.sin(rad) * radius;
          const y = (1 - Math.cos(rad)) * radius;
          const z = 75 - Math.abs(diff) * 55;
          const rotY = -diff * 11;
          const scale = Math.max(0.84, 1 - Math.abs(diff) * 0.045);
          const zIndex = Math.round(30 - Math.abs(diff) * 4);
          // Smooth fade only far off-screen so cards never pop/disappear inside view
          const absD = Math.abs(diff);
          const opacity = absD > 4.2 ? 0 : absD > 3.4 ? 1 - (absD - 3.4) / 0.8 : 1;

          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${angleDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          el.style.zIndex = String(zIndex);
          el.style.opacity = opacity.toFixed(3);
          el.style.pointerEvents = opacity > 0.1 ? "auto" : "none";
        });

        requestAnimationFrame(renderArc);
      }

      requestAnimationFrame(renderArc);

      // Interactive WebGL Water Ripple + Glowing Orb + Film Grain BG (Kocoro-style)
      const arcWaterCanvas = document.getElementById("arc-water-canvas");
      const arcSection = document.getElementById("arc-showcase");
      if (arcWaterCanvas && arcSection && typeof window.THREE !== "undefined") {
        const THREE = window.THREE;
        let wRenderer;
        try {
          wRenderer = new THREE.WebGLRenderer({
            canvas: arcWaterCanvas,
            antialias: false,
            alpha: false,
            powerPreference: "high-performance"
          });
        } catch (e) {
          wRenderer = null;
        }

        if (wRenderer) {
          const simSize = 256;
          const texType = wRenderer.capabilities.isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType;
          const rtOpts = {
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            format: THREE.RGBAFormat,
            type: texType,
            depthBuffer: false,
            stencilBuffer: false
          };

          let rtA = new THREE.WebGLRenderTarget(simSize, simSize, rtOpts);
          let rtB = new THREE.WebGLRenderTarget(simSize, simSize, rtOpts);

          const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
          const quadGeo = new THREE.PlaneGeometry(2, 2);

          const simUniforms = {
            uPrev: { value: null },
            uTexel: { value: new THREE.Vector2(1 / simSize, 1 / simSize) },
            uMouse: { value: new THREE.Vector2(0.5, 0.5) },
            uPrevMouse: { value: new THREE.Vector2(0.5, 0.5) },
            uStrength: { value: 0.0 },
            uAspect: { value: 1.0 }
          };

          const simMat = new THREE.ShaderMaterial({
            uniforms: simUniforms,
            vertexShader: `
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              uniform sampler2D uPrev;
              uniform vec2 uTexel;
              uniform vec2 uMouse;
              uniform vec2 uPrevMouse;
              uniform float uStrength;
              uniform float uAspect;
              varying vec2 vUv;

              void main() {
                vec4 state = texture2D(uPrev, vUv);
                float h = state.r;
                float prevH = state.g;

                float left = texture2D(uPrev, vUv - vec2(uTexel.x, 0.0)).r;
                float right = texture2D(uPrev, vUv + vec2(uTexel.x, 0.0)).r;
                float up = texture2D(uPrev, vUv + vec2(0.0, uTexel.y)).r;
                float down = texture2D(uPrev, vUv - vec2(0.0, uTexel.y)).r;

                float nextH = ((left + right + up + down) * 0.5 - prevH) * 0.984;

                if (uStrength > 0.001) {
                  vec2 p = vUv;
                  vec2 m = uMouse;
                  p.x *= uAspect;
                  m.x *= uAspect;
                  float d = length(p - m);
                  float drop = exp(-d * d * 420.0) * uStrength;
                  nextH += drop;
                }

                nextH = clamp(nextH, -1.5, 1.5);
                gl_FragColor = vec4(nextH, h, 0.0, 1.0);
              }
            `
          });

          const dispUniforms = {
            uHeightMap: { value: null },
            uTexel: { value: new THREE.Vector2(1 / simSize, 1 / simSize) },
            uAspect: { value: 1.0 },
            uTime: { value: 0.0 },
            uTint: { value: new THREE.Color(0x60a5fa) }
          };

          window.addEventListener("themeColorChange", (ev) => {
            if (ev.detail && ev.detail.hex) {
              const h = ev.detail.hex.toLowerCase();
              dispUniforms.uTint.value.set(h === "#18181b" || h === "#000000" ? "#475569" : ev.detail.hex);
            }
          });
          try {
            const sv = localStorage.getItem("subhan_theme_accent");
            if (sv) {
              const h = sv.toLowerCase();
              dispUniforms.uTint.value.set(h === "#18181b" || h === "#000000" ? "#475569" : sv);
            }
          } catch (e) {}

          const dispMat = new THREE.ShaderMaterial({
            uniforms: dispUniforms,
            vertexShader: `
              varying vec2 vUv;
              void main() {
                vUv = uv;
                gl_Position = vec4(position, 1.0);
              }
            `,
            fragmentShader: `
              uniform sampler2D uHeightMap;
              uniform vec2 uTexel;
              uniform float uAspect;
              uniform float uTime;
              uniform vec3 uTint;
              varying vec2 vUv;

              float rand(vec2 co) {
                return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
              }

              void main() {
                float hL = texture2D(uHeightMap, vUv - vec2(uTexel.x, 0.0)).r;
                float hR = texture2D(uHeightMap, vUv + vec2(uTexel.x, 0.0)).r;
                float hD = texture2D(uHeightMap, vUv - vec2(0.0, uTexel.y)).r;
                float hU = texture2D(uHeightMap, vUv + vec2(0.0, uTexel.y)).r;

                vec2 normal = vec2(hL - hR, hD - hU) * 0.42;
                vec2 uv = vUv + normal;

                // Theme-tinted atmospheric water surface
                vec3 bgTop = mix(vec3(0.32, 0.36, 0.42), uTint * 0.58, 0.52);
                vec3 bgBot = mix(vec3(0.46, 0.52, 0.60), uTint * 0.78, 0.42);
                vec3 col = mix(bgBot, bgTop, smoothstep(0.0, 1.0, uv.y));

                // Centered glowing white orb distorted by water refraction
                vec2 center = vec2(0.5 * uAspect, 0.52);
                vec2 pos = vec2(uv.x * uAspect, uv.y);
                float dist = length(pos - center);

                float outerBloom = exp(-dist * dist * 5.2) * 0.48;
                float midGlow = smoothstep(0.36, 0.08, dist) * 0.68;
                float coreOrb = smoothstep(0.21, 0.14, dist) * 0.92;

                col += vec3(0.85, 0.92, 1.0) * outerBloom;
                col = mix(col, vec3(0.95, 0.97, 1.0), clamp(midGlow, 0.0, 1.0));
                col = mix(col, vec3(1.0, 1.0, 1.0), clamp(coreOrb, 0.0, 1.0));

                // Specular ripple highlights
                float spec = clamp(dot(normalize(vec3(normal * 6.0, 1.0)), normalize(vec3(0.2, 0.4, 1.0))) - 0.92, 0.0, 1.0);
                col += vec3(0.85, 0.93, 1.0) * spec * 2.2;

                // Subtle editorial film grain
                float grain = (rand(vUv * 420.0 + fract(uTime * 0.7)) - 0.5) * 0.045;
                col += grain;

                gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
              }
            `
          });

          const simScene = new THREE.Scene();
          simScene.add(new THREE.Mesh(quadGeo, simMat));

          const dispScene = new THREE.Scene();
          dispScene.add(new THREE.Mesh(quadGeo, dispMat));

          function resizeWater() {
            const w = arcSection.clientWidth || window.innerWidth;
            const h = arcSection.clientHeight || 600;
            wRenderer.setSize(w, h, false);
            wRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            const aspect = w / Math.max(h, 1);
            simUniforms.uAspect.value = aspect;
            dispUniforms.uAspect.value = aspect;
          }

          resizeWater();
          window.addEventListener("resize", resizeWater);

          let pendingStrength = 0;
          let lastAmbientTime = 0;

          arcSection.addEventListener(
            "mousemove",
            (e) => {
              const rect = arcSection.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
              const ny = 1.0 - (e.clientY - rect.top) / Math.max(rect.height, 1);
              simUniforms.uPrevMouse.value.copy(simUniforms.uMouse.value);
              simUniforms.uMouse.value.set(nx, ny);
              pendingStrength = 0.22;
            },
            { passive: true }
          );

          function animateWater(now) {
            const t = now * 0.001;
            dispUniforms.uTime.value = t;

            // Gentle ambient droplet ripple every ~2.4s when idle
            if (pendingStrength <= 0.001 && t - lastAmbientTime > 2.4) {
              lastAmbientTime = t;
              simUniforms.uMouse.value.set(0.38 + Math.random() * 0.24, 0.38 + Math.random() * 0.24);
              pendingStrength = 0.14;
            }

            simUniforms.uPrev.value = rtA.texture;
            simUniforms.uStrength.value = pendingStrength;
            pendingStrength *= 0.45;

            wRenderer.setRenderTarget(rtB);
            wRenderer.render(simScene, orthoCam);

            dispUniforms.uHeightMap.value = rtB.texture;
            wRenderer.setRenderTarget(null);
            wRenderer.render(dispScene, orthoCam);

            const tmpRt = rtA;
            rtA = rtB;
            rtB = tmpRt;

            requestAnimationFrame(animateWater);
          }

          requestAnimationFrame(animateWater);
        }
      }

      // Flowing Ocean Wave Boundary Animation on #arc-ocean-wave-path
      const wavePath = document.getElementById("arc-ocean-wave-path");
      if (wavePath) {
        function animateWaveEdge(now) {
          const t = now * 0.0014;
          const tL = 0.065 + 0.032 * Math.sin(t);
          const tC1 = 0.015 + 0.045 * Math.sin(t + 1.1);
          const tC2 = 0.115 + 0.042 * Math.cos(t + 0.6);
          const tMid = 0.065 + 0.035 * Math.sin(t + 2.2);
          const tC3 = 0.015 + 0.045 * Math.cos(t + 1.8);
          const tC4 = 0.115 + 0.038 * Math.sin(t + 2.9);
          const tR = 0.055 + 0.032 * Math.cos(t + 0.4);

          const bR = 0.935 + 0.032 * Math.sin(t + 0.7);
          const bC1 = 0.985 + 0.035 * Math.cos(t + 1.5);
          const bC2 = 0.875 + 0.042 * Math.sin(t + 2.3);
          const bMid = 0.935 + 0.035 * Math.cos(t + 3.0);
          const bC3 = 0.985 + 0.035 * Math.sin(t + 0.9);
          const bC4 = 0.885 + 0.042 * Math.cos(t + 2.0);
          const bL = 0.94 + 0.032 * Math.sin(t + 1.9);

          const d = `M 0,${tL.toFixed(4)} C 0.2,${tC1.toFixed(4)} 0.35,${tC2.toFixed(4)} 0.55,${tMid.toFixed(4)} C 0.75,${tC3.toFixed(4)} 0.88,${tC4.toFixed(4)} 1,${tR.toFixed(4)} L 1,${bR.toFixed(4)} C 0.82,${bC1.toFixed(4)} 0.65,${bC2.toFixed(4)} 0.45,${bMid.toFixed(4)} C 0.25,${bC3.toFixed(4)} 0.12,${bC4.toFixed(4)} 0,${bL.toFixed(4)} Z`;
          wavePath.setAttribute("d", d);
          requestAnimationFrame(animateWaveEdge);
        }
        requestAnimationFrame(animateWaveEdge);
      }
    }

    // ==================== 6. SCROLLING 3D PILLS SECTION ====================
    const pillsRows = [
      {
        el: document.getElementById("pills-row-1"),
        items: [
          { label: "Shopify 2.0", accent: true },
          { label: "Liquid Architecture", accent: false },
          { label: "CRO Audits", accent: false },
          { label: "$245K+ Monthly GMV", accent: true },
          { label: "Figma to Shopify", accent: false },
          { label: "High-Converting PDPs", accent: false }
        ]
      },
      {
        el: document.getElementById("pills-row-2"),
        items: [
          { label: "Technical SEO", accent: false },
          { label: "TikTok Shop Pro", accent: true },
          { label: "Klaviyo Email Flows", accent: false },
          { label: "98% Client Satisfaction", accent: true },
          { label: "Speed Optimization", accent: false },
          { label: "A/B Split Testing", accent: false }
        ]
      },
      {
        el: document.getElementById("pills-row-3"),
        items: [
          { label: "eBay Multi-Channel", accent: true },
          { label: "Custom Theme Sections", accent: false },
          { label: "Cart Drawer Upsells", accent: false },
          { label: "18.09% Klaviyo CR", accent: true },
          { label: "21.7% Search CTR", accent: false },
          { label: "8+ Years Experience", accent: false }
        ]
      }
    ];

    pillsRows.forEach((row) => {
      if (!row.el) return;
      const html = row.items
        .map(
          (item) => `
          <span class="pill-3d${item.accent ? " pill-3d--accent" : ""}">
            <span class="pill-3d-dot"></span>
            ${escapeHtml(item.label)}
          </span>`
        )
        .join("");
      // Duplicate track twice for seamless infinite scroll loop
      row.el.innerHTML = html + html;
    });

    const pillsStage = document.getElementById("pills-3d-stage");
    if (pillsStage) {
      window.addEventListener(
        "scroll",
        () => {
          const rect = pillsStage.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            const p = (rect.top / window.innerHeight - 0.5) * 10;
            pillsStage.style.transform = `perspective(1100px) rotateX(${p.toFixed(2)}deg)`;
          }
        },
        { passive: true }
      );
    }

    // ==================== 7. SHOPIFY PORTFOLIO 3x2 (6 CARDS) SEQUENTIAL 1-BY-1 WIPE ====================
    const k4Grid = document.getElementById("kocoro-4grid");
    if (k4Grid) {
      const allBrands = data && Array.isArray(data.brands) ? data.brands : [];
      const topStores = [...allBrands.slice(0, 5), allBrands[6] || allBrands[5]].filter(Boolean);
      k4Grid.innerHTML = topStores
        .map((b, idx) => {
          const bannerSrc = `assets/stores/store-${idx + 1}.jpg`;
          const domain = b.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
          return `
          <a href="${escapeHtml(b.url)}" target="_blank" rel="noopener noreferrer" class="k4-panel" data-card-idx="${idx}">
            <div>
              <div class="k4-card-bar">
                <span class="k4-panel-num">${String(idx + 1).padStart(2, "0")}</span>
                <div class="k4-card-toggle" role="group" aria-label="View mode for ${escapeHtml(b.name)}">
                  <button type="button" class="k4-card-toggle-btn active" data-view="desktop" title="Desktop view" aria-label="Desktop view">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                      <line x1="8" y1="21" x2="16" y2="21"></line>
                      <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>
                  </button>
                  <button type="button" class="k4-card-toggle-btn" data-view="mobile" title="Mobile view" aria-label="Mobile view">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                      <line x1="12" y1="18" x2="12.01" y2="18"></line>
                    </svg>
                  </button>
                </div>
              </div>
              <div class="k4-banner-wrap">
                <div class="k4-banner-fallback">
                  <span>LIVE SHOPIFY STORE</span>
                  <strong>${escapeHtml(domain)}</strong>
                </div>
                <img
                  src="${bannerSrc}"
                  alt="${escapeHtml(b.name)} full homepage layout"
                  class="k4-banner-img"
                  loading="lazy"
                  onerror="this.style.display='none'"
                />
              </div>
              <div class="k4-panel-top">
                <span class="k4-panel-tag">${escapeHtml(b.tag || b.discipline)}</span>
              </div>
              <h3 class="k4-panel-title">${escapeHtml(b.name)}</h3>
              <div class="k4-panel-role">${escapeHtml(b.role)} · ${escapeHtml(b.category)}</div>
              <p class="k4-panel-desc">${escapeHtml(b.summary)}</p>
            </div>
            <div class="k4-panel-foot">
              <span>${escapeHtml(domain)}</span>
              <span>Visit Store ↗</span>
            </div>
          </a>`;
        })
        .join("");

      k4Grid.querySelectorAll(".k4-panel").forEach((panel) => {
        const idx = Number(panel.getAttribute("data-card-idx"));
        const wrap = panel.querySelector(".k4-banner-wrap");
        const img = panel.querySelector(".k4-banner-img");

        let isHovered = false;
        let userActiveUntil = 0;
        let isDragging = false;
        let dragMoved = false;
        let dragStartY = 0;
        let dragStartScroll = 0;
        let floatScroll = 0;

        panel.querySelectorAll(".k4-card-toggle-btn").forEach((btn) => {
          btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const mode = btn.getAttribute("data-view") || "desktop";
            panel.querySelectorAll(".k4-card-toggle-btn").forEach((b) => {
              b.classList.toggle("active", b === btn);
            });
            panel.classList.toggle("is-mobile-view", mode === "mobile");
            if (img) {
              img.style.display = "block";
              img.src =
                mode === "mobile"
                  ? `assets/stores/mobile-${idx + 1}.jpg`
                  : `assets/stores/store-${idx + 1}.jpg`;
            }
            if (wrap) {
              wrap.scrollTop = 0;
              floatScroll = 0;
            }
          });
        });

        if (wrap) {
          wrap.addEventListener("mouseenter", () => {
            isHovered = true;
            floatScroll = wrap.scrollTop;
          });
          wrap.addEventListener("mouseleave", () => {
            isHovered = false;
            floatScroll = wrap.scrollTop;
          });

          // Manual wheel/touch control pauses auto-pan briefly
          wrap.addEventListener(
            "wheel",
            () => {
              userActiveUntil = performance.now() + 2500;
              floatScroll = wrap.scrollTop;
            },
            { passive: true }
          );
          wrap.addEventListener(
            "touchstart",
            () => {
              userActiveUntil = performance.now() + 3000;
              floatScroll = wrap.scrollTop;
            },
            { passive: true }
          );

          // Click-and-drag vertical scrolling inside preview
          wrap.addEventListener("mousedown", (e) => {
            isDragging = true;
            dragMoved = false;
            dragStartY = e.clientY;
            dragStartScroll = wrap.scrollTop;
            userActiveUntil = performance.now() + 3000;
          });
          window.addEventListener("mousemove", (e) => {
            if (!isDragging) return;
            const dy = e.clientY - dragStartY;
            if (Math.abs(dy) > 4) dragMoved = true;
            wrap.scrollTop = dragStartScroll - dy;
            floatScroll = wrap.scrollTop;
            userActiveUntil = performance.now() + 3000;
          });
          window.addEventListener("mouseup", () => {
            if (isDragging) isDragging = false;
          });
          wrap.addEventListener("click", (e) => {
            if (dragMoved) {
              e.preventDefault();
              e.stopPropagation();
              dragMoved = false;
            }
          });

          // Silky-smooth slow auto-scroll down on hover, slow return up on leave
          function autoPanStep(now) {
            const maxScroll = Math.max(0, wrap.scrollHeight - wrap.clientHeight);
            if (!isDragging && now > userActiveUntil && maxScroll > 4) {
              const isMobile = panel.classList.contains("is-mobile-view");
              if (isHovered) {
                const downSpeed = isMobile ? 1.45 : 1.25;
                if (floatScroll < maxScroll) {
                  floatScroll = Math.min(maxScroll, floatScroll + downSpeed);
                  wrap.scrollTop = floatScroll;
                }
              } else if (floatScroll > 0.2) {
                const upSpeed = isMobile ? 1.85 : 1.6;
                floatScroll = Math.max(0, floatScroll - upSpeed);
                wrap.scrollTop = floatScroll;
              }
            }
            requestAnimationFrame(autoPanStep);
          }
          requestAnimationFrame(autoPanStep);
        }
      });

      if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
        const k4Panels = Array.from(k4Grid.querySelectorAll(".k4-panel"));
        const rows = [k4Panels.slice(0, 3), k4Panels.slice(3, 6)];

        rows.forEach((rowPanels) => {
          if (!rowPanels.length) return;
          window.gsap.fromTo(
            rowPanels,
            {
              clipPath: "inset(0% 0% 100% 0%)",
              y: -16,
              opacity: 0
            },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              y: 0,
              opacity: 1,
              stagger: 0.2,
              duration: 1.15,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: rowPanels[0],
                start: "top 88%",
                end: "top 46%",
                scrub: 1.8
              }
            }
          );
        });
      }
    }

    // ==================== 8. FREE STORE AUDIT INQUIRY FORM ====================
    const auditForm = document.getElementById("auditForm");
    if (auditForm) {
      const customProjectInput = document.getElementById("customProjectType");
      const liveStoreWrap = document.getElementById("liveStoreWrap");
      const brandKitWrap = document.getElementById("brandKitWrap");

      auditForm.querySelectorAll(".service-chips").forEach((group) => {
        const mode = group.dataset.mode || "single";
        group.querySelectorAll(".audit-chip").forEach((chip) => {
          chip.addEventListener("click", () => {
            if (mode === "multi") {
              chip.classList.toggle("active");
            } else {
              group.querySelectorAll(".audit-chip").forEach((c) => c.classList.remove("active"));
              chip.classList.add("active");
              if (group.dataset.group === "projectType") {
                const t = chip.dataset.type;
                if (customProjectInput) {
                  customProjectInput.style.display = t === "custom" ? "block" : "none";
                }
                if (t === "new") {
                  if (liveStoreWrap) liveStoreWrap.style.display = "none";
                  if (brandKitWrap) brandKitWrap.style.display = "block";
                } else {
                  if (liveStoreWrap) liveStoreWrap.style.display = "block";
                  if (brandKitWrap) brandKitWrap.style.display = "none";
                }
              }
            }
          });
        });
      });

      auditForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const activeTypeChip = auditForm.querySelector('[data-group="projectType"] .audit-chip.active');
        const projectType =
          activeTypeChip && activeTypeChip.dataset.type === "custom"
            ? (customProjectInput ? customProjectInput.value.trim() : "") || "Custom Project"
            : (activeTypeChip ? activeTypeChip.textContent : "") || "Shopify Project";
        const services =
          Array.from(auditForm.querySelectorAll('[data-group="services"] .audit-chip.active'))
            .map((c) => c.textContent)
            .join(", ") || "General Audit";
        const budget = document.getElementById("budgetInput").value.trim();
        const timeline = document.getElementById("timelineInput").value.trim();
        const storeUrl = document.getElementById("storeUrl").value.trim() || "N/A (New Brand)";
        const brandKit = document.getElementById("brandKitInput").value.trim() || "N/A";
        const refUrl = document.getElementById("refUrl").value.trim() || "None provided";
        const monthlyRev = document.getElementById("monthlyRev").value.trim() || "Not specified";
        const clientEmail = document.getElementById("clientEmail").value.trim();
        const clientWhatsapp = document.getElementById("clientWhatsapp").value.trim();
        const notes = document.getElementById("projectNotes").value.trim() || "None";

        const msgEl = document.getElementById("formMsg");
        const btn = document.getElementById("submitAuditBtn");
        btn.disabled = true;
        btn.textContent = "Sending...";

        const payload = {
          _subject: `New Shopify Audit Request: ${projectType} (${budget})`,
          _template: "table",
          Project_Type: projectType,
          Services_Needed: services,
          Estimated_Budget: budget,
          Target_Timeline: timeline,
          Live_Store_URL: storeUrl,
          Brand_Kit_Assets: brandKit,
          Reference_Store_URL: refUrl,
          Monthly_Revenue: monthlyRev,
          Client_Email: clientEmail,
          Client_WhatsApp: clientWhatsapp,
          Notes: notes
        };

        try {
          const res = await fetch("https://formsubmit.co/ajax/Subhanshopify786@gmail.com", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error("Network error");
          msgEl.textContent = "✓ Request sent to Subhanshopify786@gmail.com! I will get back to you shortly.";
          auditForm.reset();
          if (customProjectInput) customProjectInput.style.display = "none";
          if (liveStoreWrap) liveStoreWrap.style.display = "block";
          if (brandKitWrap) brandKitWrap.style.display = "none";
        } catch (err) {
          const mailBody = encodeURIComponent(
            `Project Type: ${projectType}\nServices: ${services}\nBudget: ${budget}\nTimeline: ${timeline}\nStore URL: ${storeUrl}\nBrand Kit: ${brandKit}\nReference URL: ${refUrl}\nMonthly Revenue: ${monthlyRev}\nClient Email: ${clientEmail}\nWhatsApp: ${clientWhatsapp}\nNotes: ${notes}`
          );
          window.location.href = `mailto:Subhanshopify786@gmail.com?subject=${encodeURIComponent(payload._subject)}&body=${mailBody}`;
          msgEl.textContent = "✓ Opening your email client to send directly to Subhanshopify786@gmail.com.";
        } finally {
          btn.disabled = false;
          btn.textContent = "Request Free Store Audit →";
        }
      });
    }
  }

  // ==================== GLOBAL MAGNETIC BUTTON ANIMATION ====================
  function attachMagnetic(el, strength) {
    if (!el || el.dataset.magneticInit === "1") return;
    el.dataset.magneticInit = "1";
    el.classList.add("magnetic-el");
    el.addEventListener("mousemove", (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      const clampedX = Math.max(-10, Math.min(10, dx));
      const clampedY = Math.max(-8, Math.min(8, dy));
      el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transform = "translate3d(0px, 0px, 0px)";
    });
  }

  function initMagneticButtons() {
    const selector = [
      ".btn",
      ".k4-view-all",
      ".k4-view-portfolio-btn",
      ".audit-submit-btn",
      ".audit-chip",
      ".k4-card-toggle-btn",
      ".filter-btn",
      ".vid-ctrl-btn",
      ".arc-play-btn",
      ".nav-links a",
      ".nav-utils a",
      ".brand-wordmark"
    ].join(",");
    document.querySelectorAll(selector).forEach((el) => {
      attachMagnetic(el, 0.28);
    });
  }

  initMagneticButtons();
  // Re-run briefly after dynamic card renders (e.g. Shopify filter clicks)
  const observerMag = new MutationObserver(() => initMagneticButtons());
  observerMag.observe(document.body, { childList: true, subtree: true });

  // ==================== 18 COLOR SCHEME SWITCHER + CUSTOM COLOR PICKER ====================
  const THEME_PRESETS = [
    { name: "Electric Blue", hex: "#2563eb" },
    { name: "Crimson Red", hex: "#dc2626" },
    { name: "Emerald Green", hex: "#16a34a" },
    { name: "Royal Purple", hex: "#7c3aed" },
    { name: "Sunset Orange", hex: "#ea580c" },
    { name: "Cyber Cyan", hex: "#0891b2" },
    { name: "Hot Pink", hex: "#db2777" },
    { name: "Amber Gold", hex: "#d97706" },
    { name: "Neon Lime", hex: "#65a30d" },
    { name: "Deep Indigo", hex: "#4f46e5" },
    { name: "Rose Coral", hex: "#e11d48" },
    { name: "Ocean Teal", hex: "#0d9488" },
    { name: "Violet Magenta", hex: "#c026d3" },
    { name: "Copper Rust", hex: "#b45309" },
    { name: "Ice Sky", hex: "#0284c7" },
    { name: "Mint Jade", hex: "#059669" },
    { name: "Berry Wine", hex: "#be123c" },
    { name: "Graphite Silver", hex: "#64748b" },
    { name: "Pure Black", hex: "#18181b" },
    { name: "Pure White", hex: "#e2e8f0" }
  ];

  function shadeHex(hex, percent) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + Math.round((255 * percent) / 100)));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + Math.round((255 * percent) / 100)));
    const b = Math.min(255, Math.max(0, (num & 255) + Math.round((255 * percent) / 100)));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function hexToRgbStr(hex) {
    const clean = hex.replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
    return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  }

  function applyThemeColor(hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    const isMonoDark = hex.toLowerCase() === "#18181b" || hex.toLowerCase() === "#000000";
    const hover = isMonoDark ? "#27272a" : shadeHex(hex, -12);
    const border = isMonoDark ? "#a1a1aa" : shadeHex(hex, 22);
    const root = document.documentElement;
    root.style.setProperty("--accent-bg", hex);
    root.style.setProperty("--accent-bg-hover", hover);
    root.style.setProperty("--accent-border", border);
    root.style.setProperty("--blue", border);
    root.style.setProperty("--blue-hover", hover);
    window.__THEME_ACCENT__ = hex;
    window.__THEME_RGB__ = hexToRgbStr(isMonoDark ? "#e2e8f0" : border);
    window.dispatchEvent(new CustomEvent("themeColorChange", { detail: { hex, border, hover, isMonoDark } }));
    const dot = document.getElementById("theme-active-dot");
    if (dot) dot.style.background = hex;
    const picker = document.getElementById("theme-custom-picker");
    if (picker) picker.value = hex;
    document.querySelectorAll(".theme-swatch-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.hex.toLowerCase() === hex.toLowerCase());
    });
    try {
      localStorage.setItem("subhan_theme_accent", hex);
    } catch (e) {}
  }

  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const themePanel = document.getElementById("theme-panel");
  const swatchesGrid = document.getElementById("theme-swatches-grid");
  const customPicker = document.getElementById("theme-custom-picker");

  if (swatchesGrid) {
    swatchesGrid.innerHTML = THEME_PRESETS.map(
      (t) =>
        `<button type="button" class="theme-swatch-btn" data-hex="${t.hex}" title="${t.name}" aria-label="${t.name}" style="background:${t.hex};"></button>`
    ).join("");
    swatchesGrid.querySelectorAll(".theme-swatch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyThemeColor(btn.dataset.hex);
        if (typeof showToast === "function") showToast(`Theme: ${btn.title}`);
      });
    });
  }

  if (customPicker) {
    customPicker.addEventListener("input", (e) => {
      applyThemeColor(e.target.value);
    });
  }

  if (themeToggleBtn && themePanel) {
    themeToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = themePanel.classList.toggle("open");
      themeToggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
    document.addEventListener("click", (e) => {
      if (!themePanel.contains(e.target) && !themeToggleBtn.contains(e.target)) {
        themePanel.classList.remove("open");
        themeToggleBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  try {
    const saved = localStorage.getItem("subhan_theme_accent");
    if (saved) applyThemeColor(saved);
  } catch (e) {}

  // ==================== ANIMATED FLOATING VOICE GUIDE MASCOT ====================
  (function initGuideMascot() {
    if (document.getElementById("guide-bot-wrap")) return;

    const wrap = document.createElement("div");
    wrap.className = "guide-bot-wrap";
    wrap.id = "guide-bot-wrap";
    wrap.innerHTML = `
      <div class="guide-bubble" id="guide-bubble">
        <div class="guide-bubble-head">
          <span class="guide-bubble-title">Subhan Guide</span>
          <div class="guide-controls">
            <button type="button" class="guide-ctrl-btn" id="guide-mute-btn" title="Mute / Unmute" aria-label="Mute or Unmute">🔊</button>
            <input type="range" class="guide-vol-slider" id="guide-vol-slider" min="0" max="1" step="0.05" value="0.85" aria-label="Guide Voice Volume" />
            <button type="button" class="guide-ctrl-btn" id="guide-close-btn" title="Hide bubble" aria-label="Hide bubble">✕</button>
          </div>
        </div>
        <div id="guide-text">Hey! I'm Subhan's guide. Click me to hear about each section!</div>
      </div>
      <button type="button" class="guide-mascot-btn" id="guide-mascot-btn" aria-label="Interactive portfolio guide character" title="Click me!">
        <svg viewBox="0 0 68 68" width="68" height="68" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Antenna -->
          <line x1="34" y1="6" x2="34" y2="15" stroke="var(--accent-border, #60a5fa)" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="34" cy="5.5" r="3.2" fill="var(--accent-border, #60a5fa)"/>
          <!-- Waving Right Arm -->
          <g class="bot-arm-wave">
            <rect x="48" y="34" width="12" height="6" rx="3" fill="var(--accent-bg, #2563eb)" stroke="#fff" stroke-width="1.4"/>
            <circle cx="60" cy="37" r="3.5" fill="#fff"/>
          </g>
          <!-- Left Arm -->
          <rect x="8" y="36" width="11" height="6" rx="3" fill="var(--accent-bg, #2563eb)" stroke="#fff" stroke-width="1.4"/>
          <!-- Body -->
          <rect x="20" y="38" width="28" height="20" rx="8" fill="#0f172a" stroke="var(--accent-border, #60a5fa)" stroke-width="2"/>
          <circle cx="34" cy="48" r="4.2" fill="var(--accent-bg, #2563eb)"/>
          <!-- Head -->
          <rect x="14" y="15" width="40" height="26" rx="10" fill="#0b1220" stroke="#ffffff" stroke-width="2"/>
          <!-- Visor -->
          <rect x="19" y="20" width="30" height="15" rx="6" fill="#020617" stroke="var(--accent-border, #60a5fa)" stroke-width="1.4"/>
          <!-- Blinking Eyes -->
          <circle class="bot-eye" cx="27" cy="26.5" r="2.8" fill="var(--accent-border, #60a5fa)"/>
          <circle class="bot-eye" cx="41" cy="26.5" r="2.8" fill="var(--accent-border, #60a5fa)"/>
          <!-- Talking Mouth -->
          <rect class="bot-mouth" x="30" y="30.5" width="8" height="2.6" rx="1.3" fill="#ffffff" style="transform-origin: 34px 31.8px;"/>
        </svg>
      </button>
    `;
    document.body.appendChild(wrap);

    const bubble = document.getElementById("guide-bubble");
    const textEl = document.getElementById("guide-text");
    const mascotBtn = document.getElementById("guide-mascot-btn");
    const muteBtn = document.getElementById("guide-mute-btn");
    const volSlider = document.getElementById("guide-vol-slider");
    const closeBtn = document.getElementById("guide-close-btn");

    let muted = false;
    let volume = 0.85;
    let currentLine = "Hey! I'm Subhan's guide. Scroll down to explore live Shopify stores and skills!";
    let lastSectionId = "";
    let userInteracted = false;

    function speak(line, force) {
      currentLine = line;
      if (textEl) textEl.textContent = line;
      if (bubble) bubble.classList.remove("hidden");
      if (!("speechSynthesis" in window) || muted || volume <= 0) return;
      if (!userInteracted && !force) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(line);
        utter.volume = volume;
        utter.rate = 1.02;
        utter.pitch = 1.08;
        utter.onstart = () => mascotBtn.classList.add("speaking");
        utter.onend = () => mascotBtn.classList.remove("speaking");
        utter.onerror = () => mascotBtn.classList.remove("speaking");
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    }

    function bounceAndSpeak() {
      userInteracted = true;
      mascotBtn.classList.remove("bounce");
      void mascotBtn.offsetWidth;
      mascotBtn.classList.add("bounce");
      setTimeout(() => mascotBtn.classList.remove("bounce"), 580);
      speak(currentLine, true);
    }

    mascotBtn.addEventListener("click", bounceAndSpeak);

    closeBtn.addEventListener("click", () => {
      bubble.classList.add("hidden");
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      mascotBtn.classList.remove("speaking");
    });

    muteBtn.addEventListener("click", () => {
      muted = !muted;
      muteBtn.textContent = muted || volume === 0 ? "🔇" : "🔊";
      if (muted && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        mascotBtn.classList.remove("speaking");
      }
    });

    volSlider.addEventListener("input", () => {
      volume = Number(volSlider.value);
      muted = volume === 0;
      muteBtn.textContent = muted ? "🔇" : "🔊";
    });

    const sectionGuides = [
      { id: "kocoro-4grid-section", msg: "Here is the Shopify Portfolio! Click the desktop or mobile icon on any card to preview it." },
      { id: "about-subhan", msg: "Meet Subhan Aziz — 8 plus years building high-converting Shopify, CRO, SEO, TikTok Shop, and eBay brands." },
      { id: "arc-showcase", msg: "Interactive Skill Showcase! Click any card to watch full Shopify and TikTok Shop case study videos." },
      { id: "metrics", msg: "Numbers that matter — over 245 thousand dollars in monthly client GMV and 98 percent satisfaction!" },
      { id: "pills-3d-section", msg: "Here is Subhan's full growth stack across Shopify 2.0, CRO, Klaviyo, SEO, TikTok Shop, and eBay." },
      { id: "audit", msg: "Ready to scale? Fill out this quick form for a free 15-minute Shopify and CRO audit!" }
    ];

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.target.id !== lastSectionId) {
              const found = sectionGuides.find((s) => s.id === entry.target.id);
              if (found) {
                lastSectionId = found.id;
                speak(found.msg, false);
              }
            }
          });
        },
        { threshold: 0.35 }
      );
      sectionGuides.forEach((s) => {
        const el = document.getElementById(s.id);
        if (el) obs.observe(el);
      });
    }

    document.addEventListener(
      "click",
      () => {
        userInteracted = true;
      },
      { once: true }
    );
  })();
})();
