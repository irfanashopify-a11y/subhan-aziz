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
        let lastTime = 0;
        const msPerChar = 18;

        function step(now) {
          if (!lastTime) lastTime = now;
          if (now - lastTime >= msPerChar) {
            lastTime = now;
            if (idx < charSpans.length) {
              charSpans[idx].style.display = "inline";
              idx++;
            }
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
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.shadowColor = "rgba(255, 255, 255, 0.95)";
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

    // ==================== 5. CURVED 3D ARC 5-CARD CAROUSEL (AUTO + MANUAL) ====================
    const arcStage = document.getElementById("arc-stage");
    if (arcStage) {
      const arcItems = [
        {
          title: "Shopify 2.0",
          num: "01",
          tag: "subhanshopify-01",
          bg: "linear-gradient(155deg, #22c55e, #15803d)",
          href: "shopify.html",
          pattern: "grid-block"
        },
        {
          title: "CRO & Funnels",
          num: "02",
          tag: "subhanshopify-02",
          bg: "linear-gradient(155deg, #a855f7, #7e22ce)",
          href: "shopify.html?filter=CRO",
          pattern: "diamond-x"
        },
        {
          title: "Technical SEO",
          num: "03",
          tag: "subhanshopify-03",
          bg: "linear-gradient(155deg, #3b82f6, #1d4ed8)",
          href: "#about-subhan",
          pattern: "bars"
        },
        {
          title: "TikTok Shop",
          num: "04",
          tag: "subhanshopify-04",
          bg: "linear-gradient(155deg, #18181b, #050507)",
          href: "#about-subhan",
          pattern: "quad-arrows"
        },
        {
          title: "eBay Scaling",
          num: "05",
          tag: "subhanshopify-05",
          bg: "linear-gradient(155deg, #ef4444, #b91c1c)",
          href: "#about-subhan",
          pattern: "halo"
        }
      ];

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
            let op = 0.28;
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
      let isHovering = false;
      let dragMoved = false;
      let dragStartX = 0;
      let dragStartOffset = 0;

      const cardEls = arcItems.map((item, idx) => {
        const a = document.createElement("a");
        a.className = "arc-card";
        a.href = item.href;
        a.style.background = item.bg;
        a.innerHTML = `
          <div class="arc-card-head">
            <span>${escapeHtml(item.title)}</span>
            <span class="arc-card-num">${escapeHtml(item.num)}</span>
          </div>
          <div class="arc-card-graphic">${buildPatternSvg(item.pattern)}</div>
          <div class="arc-card-foot">${escapeHtml(item.tag)}</div>
        `;
        a.addEventListener("click", (e) => {
          if (dragMoved) {
            e.preventDefault();
            return;
          }
          const total = arcItems.length;
          let diff = ((idx - currentOffset) % total + total) % total;
          if (diff > total / 2) diff -= total;
          if (Math.abs(diff) > 0.35) {
            e.preventDefault();
            targetOffset += diff;
          }
        });
        arcStage.appendChild(a);
        return a;
      });

      arcStage.addEventListener("mouseenter", () => {
        isHovering = true;
      });
      arcStage.addEventListener("mouseleave", () => {
        isHovering = false;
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

      // Horizontal trackpad / Shift+wheel manual scroll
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
        // Gentle auto-scroll when user isn't dragging or hovering a card
        if (!isDragging && !isHovering) {
          targetOffset += 0.0036;
        }

        currentOffset += (targetOffset - currentOffset) * 0.08;
        const total = arcItems.length;
        const radius = window.innerWidth < 640 ? 580 : 880;
        const stepDeg = window.innerWidth < 640 ? 20 : 17.5;

        cardEls.forEach((el, i) => {
          let diff = ((i - currentOffset) % total + total) % total;
          if (diff > total / 2) diff -= total;

          const angleDeg = diff * stepDeg;
          const rad = (angleDeg * Math.PI) / 180;
          const x = Math.sin(rad) * radius;
          const y = (1 - Math.cos(rad)) * radius;
          const z = 75 - Math.abs(diff) * 70;
          const rotY = -diff * 13;
          const scale = Math.max(0.84, 1 - Math.abs(diff) * 0.05);
          const zIndex = Math.round(30 - Math.abs(diff) * 5);
          const opacity = Math.abs(diff) > 2.45 ? 0 : 1;

          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateZ(${angleDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
          el.style.zIndex = String(zIndex);
          el.style.opacity = String(opacity);
        });

        requestAnimationFrame(renderArc);
      }

      requestAnimationFrame(renderArc);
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
  }
})();
