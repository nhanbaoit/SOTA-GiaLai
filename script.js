if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
if (!window.location.hash) {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Off-Canvas Drawer + Drill-Down Submenu
  const menuToggle = document.getElementById("menu-toggle");
  const mainNav = document.getElementById("main-nav");
  const navBackdrop = document.getElementById("nav-backdrop");
  const drawerClose = document.getElementById("drawer-close");
  const drawerBack = document.getElementById("drawer-back");
  const drawerBackLabel = document.getElementById("drawer-back-label");
  const siteHeader = document.querySelector(".site-header");

  function resetDrilldown() {
    if (!mainNav) return;
    mainNav.classList.remove("is-drilldown");
    mainNav.querySelectorAll(".nav-item.is-subopen").forEach((item) => {
      item.classList.remove("is-subopen");
      const link = item.querySelector(".nav-link");
      if (link) link.setAttribute("aria-expanded", "false");
    });
  }

  function closeDrawer() {
    if (!mainNav) return;
    mainNav.classList.remove("is-open");
    if (navBackdrop) navBackdrop.classList.remove("is-open");
    if (siteHeader) siteHeader.classList.remove("has-drawer-open");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    resetDrilldown();
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const open = mainNav.classList.toggle("is-open");
      if (navBackdrop) navBackdrop.classList.toggle("is-open", open);
      if (siteHeader) siteHeader.classList.toggle("has-drawer-open", open);
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
      if (!open) resetDrilldown();
    });

    if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
    if (navBackdrop) navBackdrop.addEventListener("click", closeDrawer);
    if (drawerBack) drawerBack.addEventListener("click", resetDrilldown);

    mainNav
      .querySelectorAll(".nav-item.has-dropdown > .nav-link")
      .forEach((trigger) => {
        trigger.addEventListener("click", (e) => {
          if (window.innerWidth <= 960) {
            e.preventDefault();
            resetDrilldown();
            const parent = trigger.parentElement;
            parent.classList.add("is-subopen");
            mainNav.classList.add("is-drilldown");
            if (drawerBackLabel)
              drawerBackLabel.textContent = trigger.textContent.trim();
            trigger.setAttribute("aria-expanded", "true");
            mainNav.scrollTop = 0;
          }
        });
      });

    mainNav
      .querySelectorAll(
        ".nav-dropdown a, .nav-item:not(.has-dropdown) > .nav-link",
      )
      .forEach((a) => a.addEventListener("click", closeDrawer));
  }

  // 2. Hero Slider tự động + nút chấm
  const slides = document.querySelectorAll("#hero-slides .slide");
  const dots = document.querySelectorAll("#slider-dots .slider-dot");
  let slideIdx = 0;
  function showSlide(idx) {
    slides.forEach((s, i) => s.classList.toggle("is-active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    slideIdx = idx;
  }
  dots.forEach((dot) =>
    dot.addEventListener("click", () => showSlide(Number(dot.dataset.slide))),
  );
  if (slides.length > 1) {
    setInterval(() => showSlide((slideIdx + 1) % slides.length), 6000);
  }

  // 3. Domain Search Mode & Demo
  const modeBtns = document.querySelectorAll(".mode-btn");
  const domainForm = document.getElementById("domain-search-form");
  const domainInput = document.getElementById("domain-input");
  const domainResult = document.getElementById("domain-result");

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      modeBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (domainInput) {
        domainInput.placeholder =
          btn.dataset.mode === "multi"
            ? "Nhập nhiều tên miền, cách nhau bởi dấu phẩy (vd: sota.vn, sota.com)"
            : "Nhập tên miền bạn muốn tìm kiếm (vd: sotagialai.vn)";
      }
    });
  });

  const domainTooltip = document.getElementById("domain-tooltip");
  let tooltipTimer = null;
  let domainCheckSeq = 0;

  const clearDomainResult = () => {
    if (!domainResult) return;
    domainCheckSeq += 1;
    domainResult.textContent = "";
    domainResult.classList.remove("is-error", "is-available", "is-taken");
  };

  const setDomainResult = (message, statusClass) => {
    if (!domainResult) return;
    domainResult.textContent = message;
    domainResult.classList.remove("is-error", "is-available", "is-taken");
    if (statusClass) domainResult.classList.add(statusClass);
  };

  const parseAndValidateDomain = (rawInput) => {
    let candidate = rawInput.trim();
    let wasUrl = false;
    if (/^(https?:)?\/\//i.test(candidate)) {
      wasUrl = true;
      try {
        const parsed = new URL(
          candidate.startsWith("//") ? `https:${candidate}` : candidate,
        );
        candidate = parsed.hostname;
      } catch {
        candidate = candidate
          .replace(/^(https?:)?\/\//i, "")
          .split(/[/?#:]/)[0];
      }
    }
    candidate = candidate.toLowerCase();

    if (!candidate || candidate.length > 253) {
      return {
        valid: false,
        reason: "Tên miền hơi dài (tối đa 253 ký tự), bạn rút gọn lại giúp SOTA nhé.",
      };
    }
    if (candidate.includes("..") || !candidate.includes(".")) {
      return {
        valid: false,
        reason:
          "Hãy nhập tên miền đầy đủ gồm cả phần đuôi nhé (ví dụ: sotagialai.vn hoặc thuonghieu.com).",
      };
    }

    const labels = candidate.split(".");
    const labelRegex = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
    for (const label of labels) {
      if (label.length > 63) {
        return {
          valid: false,
          reason:
            "Tên miền hơi dài — mỗi phần tối đa 63 ký tự, bạn rút gọn lại nhé.",
        };
      }
      if (label.length < 1 || !labelRegex.test(label)) {
        return {
          valid: false,
          reason:
            'Tên miền chưa đúng quy chuẩn — chỉ dùng chữ cái, số và dấu "-" ở giữa, không đặt "-" ở đầu hoặc cuối nhé.',
        };
      }
    }
    const tld = labels[labels.length - 1];
    if (!/^[a-z]{2,}$/.test(tld)) {
      return {
        valid: false,
        reason: `Đuôi ".${tld}" chưa hợp lệ, bạn thử chọn đuôi phổ biến như .vn, .com.vn hoặc .com nhé.`,
      };
    }

    return { valid: true, domain: candidate, wasUrl };
  };

  const checkDomainDns = async (domain) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=NS`,
        { signal: controller.signal },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.Status === 0) return "taken";
      if (data.Status === 3) return "available";
      return "unknown";
    } finally {
      clearTimeout(timeoutId);
    }
  };

  if (domainInput) {
    domainInput.addEventListener("input", () => {
      if (domainTooltip) {
        domainTooltip.classList.remove("is-visible");
        clearTimeout(tooltipTimer);
      }
      clearDomainResult();
    });
  }

  if (domainForm && domainInput && domainResult) {
    const handleDomainCheck = async () => {
      const rawVal = domainInput.value.trim();
      if (!rawVal) {
        clearDomainResult();
        if (domainTooltip) {
          domainTooltip.classList.add("is-visible");
          clearTimeout(tooltipTimer);
          tooltipTimer = setTimeout(
            () => domainTooltip.classList.remove("is-visible"),
            2600,
          );
        } else {
          setDomainResult(
            "Vui lòng nhập tên miền bạn muốn kiểm tra (vd: sotagialai.vn).",
            "is-error",
          );
        }
        domainInput.focus();
        return;
      }
      if (domainTooltip) domainTooltip.classList.remove("is-visible");

      const activeMode =
        document.querySelector(".mode-btn.is-active")?.dataset.mode || "single";
      const candidates =
        activeMode === "multi"
          ? rawVal
              .split(/[,\n]+/)
              .map((s) => s.trim())
              .filter(Boolean)
          : [rawVal];

      const parsedList = candidates.map(parseAndValidateDomain);
      const firstInvalid = parsedList.find((item) => !item.valid);
      if (firstInvalid) {
        setDomainResult(firstInvalid.reason, "is-error");
        domainInput.focus();
        return;
      }

      const validDomains = parsedList.map((item) => item.domain);
      if (parsedList.length === 1 && parsedList[0].wasUrl) {
        domainInput.value = validDomains[0];
      }

      const seq = ++domainCheckSeq;
      setDomainResult(`Đang tra cứu tên miền "${validDomains.join(", ")}"...`, null);

      try {
        const statuses = await Promise.all(
          validDomains.map(async (d) => ({
            domain: d,
            status: await checkDomainDns(d),
          })),
        );
        if (seq !== domainCheckSeq) return;

        if (statuses.length === 1) {
          const { domain, status } = statuses[0];
          if (status === "taken") {
            setDomainResult(
              `Tiếc quá! "${domain}" đã có chủ sở hữu. Bạn thử đổi sang đuôi khác (.vn, .com.vn) hoặc tên gần giống nhé!`,
              "is-taken",
            );
          } else if (status === "available") {
            setDomainResult(
              `Tin vui! "${domain}" có thể vẫn còn trống — liên hệ SOTA Gia Lai để kiểm tra chính xác & giữ tên miền sớm nhất nhé.`,
              "is-available",
            );
          } else {
            setDomainResult(
              `Hiện chưa kiểm tra trực tuyến được cho "${domain}". Gọi ngay 0939.857.111 để chuyên viên SOTA tra cứu giúp bạn nhé!`,
              "is-error",
            );
          }
          return;
        }

        const summary = statuses
          .map(({ domain, status }) => {
            if (status === "taken") return `${domain}: Đã có người đăng ký`;
            if (status === "available") return `${domain}: Có thể còn trống`;
            return `${domain}: Cần kiểm tra thêm`;
          })
          .join(" • ");
        const allTaken = statuses.every((s) => s.status === "taken");
        const anyAvail = statuses.some((s) => s.status === "available");
        setDomainResult(
          summary,
          allTaken ? "is-taken" : anyAvail ? "is-available" : "is-error",
        );
      } catch {
        if (seq !== domainCheckSeq) return;
        setDomainResult(
          `Hiện chưa kiểm tra trực tuyến được cho "${validDomains.join(", ")}". Gọi ngay 0939.857.111 để chuyên viên SOTA tra cứu giúp bạn nhé!`,
          "is-error",
        );
      }
    };

    domainForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleDomainCheck();
    });

    domainInput.addEventListener("keydown", (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter") {
        e.preventDefault();
        handleDomainCheck();
      }
    });
  }

  // 3B. Băng chuyền tên miền nhích từng thẻ, nút < > & dừng khi hover
  const marqueeWrap = document.querySelector(".domain-carousel-wrap");
  const marqueeTrack = document.querySelector(".marquee-track");
  const tldPrev = document.getElementById("tld-prev");
  const tldNext = document.getElementById("tld-next");
  if (marqueeWrap && marqueeTrack) {
    let paused = false;
    let animating = false;
    marqueeWrap.addEventListener("mouseenter", () => {
      paused = true;
    });
    marqueeWrap.addEventListener("mouseleave", () => {
      paused = false;
    });

    const stepNext = () => {
      if (animating) return;
      const firstCard = marqueeTrack.querySelector(".tld-card");
      if (!firstCard) return;
      animating = true;
      const step = firstCard.offsetWidth + 16;
      marqueeTrack.style.transition =
        "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)";
      marqueeTrack.style.transform = `translateX(-${step}px)`;
      setTimeout(() => {
        marqueeTrack.style.transition = "none";
        firstCard.parentElement.appendChild(firstCard);
        marqueeTrack.style.transform = "translateX(0)";
        animating = false;
      }, 520);
    };

    const stepPrev = () => {
      if (animating) return;
      const cards = marqueeTrack.querySelectorAll(".tld-card");
      if (!cards.length) return;
      animating = true;
      const lastCard = cards[cards.length - 1];
      const step = lastCard.offsetWidth + 16;
      marqueeTrack.style.transition = "none";
      cards[0].parentElement.insertBefore(lastCard, cards[0]);
      marqueeTrack.style.transform = `translateX(-${step}px)`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          marqueeTrack.style.transition =
            "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)";
          marqueeTrack.style.transform = "translateX(0)";
          setTimeout(() => {
            animating = false;
          }, 520);
        });
      });
    };

    if (tldNext) tldNext.addEventListener("click", stepNext);
    if (tldPrev) tldPrev.addEventListener("click", stepPrev);
    setInterval(() => {
      if (!paused) stepNext();
    }, 2800);
  }

  // 4. Sticky Split Bảng giá Tên miền (tự đổi Quốc tế <-> Việt Nam khi lướt)
  // 4. (Đã chuyển sang hiển thị song song cả Tên miền Quốc tế & Việt Nam)

  // 5. Center Spotlight Carousel cho Dự án + Lọc theo đúng danh mục + Auto-play 3.5s
  const filterBar = document.querySelector(".filter-bar--sota");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const stageEl = document.querySelector(".projects-stage");
  let activeFilter = "all";
  let activeProjIndex = 0;
  let projAutoTimer = null;
  let isStagePaused = false;

  function getVisibleProjectCards() {
    if (activeFilter === "all") return projectCards;
    return projectCards.filter(
      (card) => card.dataset.category === activeFilter,
    );
  }

  function stopProjectAutoplay() {
    if (projAutoTimer) {
      clearInterval(projAutoTimer);
      projAutoTimer = null;
    }
  }

  function startProjectAutoplay() {
    stopProjectAutoplay();
    const visibleCards = getVisibleProjectCards();
    if (isStagePaused || document.hidden || visibleCards.length <= 1) return;
    projAutoTimer = setInterval(() => {
      const currentCards = getVisibleProjectCards();
      if (currentCards.length <= 1) {
        stopProjectAutoplay();
        return;
      }
      activeProjIndex = (activeProjIndex + 1) % currentCards.length;
      renderSpotlight();
    }, 3500);
  }

  function renderSpotlight() {
    const visibleCards = getVisibleProjectCards();
    const visibleSet = new Set(visibleCards);
    const total = visibleCards.length;
    projectCards.forEach((card) => {
      card.classList.remove(
        "is-center",
        "is-prev",
        "is-next",
        "is-far-prev",
        "is-far-next",
      );
      const isVisible = visibleSet.has(card);
      card.classList.toggle("is-filtered-out", !isVisible);
      if (isVisible) {
        card.removeAttribute("aria-hidden");
        card.removeAttribute("inert");
      } else {
        card.setAttribute("aria-hidden", "true");
        card.setAttribute("inert", "");
      }
    });
    if (!total) return;

    if (activeProjIndex >= total || activeProjIndex < 0) {
      activeProjIndex = 0;
    }

    visibleCards.forEach((card, i) => {
      if (total === 1) {
        if (i === 0) card.classList.add("is-center");
        return;
      }
      if (total === 2) {
        card.classList.add(i === activeProjIndex ? "is-center" : "is-next");
        return;
      }
      let diff = i - activeProjIndex;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      if (diff === 0) card.classList.add("is-center");
      else if (diff === -1) card.classList.add("is-prev");
      else if (diff === 1) card.classList.add("is-next");
      else if (diff === -2) card.classList.add("is-far-prev");
      else if (diff === 2) card.classList.add("is-far-next");
    });
  }

  if (projectCards.length) {
    renderSpotlight();
    startProjectAutoplay();

    projectCards.forEach((card) => {
      card.addEventListener("click", () => {
        const visibleCards = getVisibleProjectCards();
        const visIdx = visibleCards.indexOf(card);
        if (visIdx === -1 || visIdx === activeProjIndex) return;
        activeProjIndex = visIdx;
        renderSpotlight();
        startProjectAutoplay();
      });
    });

    // Tạm dừng chuyển slide khi người dùng hover/chạm để xem trang web
    stageEl?.addEventListener("mouseenter", () => {
      isStagePaused = true;
      stopProjectAutoplay();
    });
    stageEl?.addEventListener("mouseleave", () => {
      isStagePaused = false;
      startProjectAutoplay();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopProjectAutoplay();
      else startProjectAutoplay();
    });

    // Touch swipe cho mobile
    let touchStartX = 0;
    stageEl?.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
        isStagePaused = true;
        stopProjectAutoplay();
      },
      { passive: true },
    );
    stageEl?.addEventListener(
      "touchend",
      (e) => {
        const visibleCards = getVisibleProjectCards();
        const dx = e.changedTouches[0].screenX - touchStartX;
        if (visibleCards.length > 1 && Math.abs(dx) > 40) {
          activeProjIndex =
            dx < 0
              ? (activeProjIndex + 1) % visibleCards.length
              : (activeProjIndex - 1 + visibleCards.length) %
                visibleCards.length;
          renderSpotlight();
        }
        isStagePaused = false;
        startProjectAutoplay();
      },
      { passive: true },
    );
  }

  if (filterBar) {
    filterBar.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) > 0) {
          e.preventDefault();
          filterBar.scrollLeft += e.deltaY;
        }
      },
      { passive: false },
    );
  }
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      activeFilter = btn.dataset.filter || "all";
      activeProjIndex = 0;
      renderSpotlight();
      startProjectAutoplay();
    });
  });

  // 6. Tab Bảng giá (Website / Hosting) + Sliding Gold Pill Glider
  const pricingTabsWrap = document.querySelector(".pricing-tabs");
  const pricingGlider = pricingTabsWrap?.querySelector(".pricing-tab-glider");
  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".pricing-panel");

  const movePricingGlider = (activeBtn) => {
    if (!pricingTabsWrap || !pricingGlider || !activeBtn) return;
    const padLeft =
      parseFloat(getComputedStyle(pricingTabsWrap).paddingLeft) || 5;
    pricingGlider.style.width = `${activeBtn.offsetWidth}px`;
    pricingGlider.style.transform = `translateX(${activeBtn.offsetLeft - padLeft}px)`;
  };

  if (tabBtns.length) {
    const initialTab =
      document.querySelector(".tab-btn.is-active") || tabBtns[0];
    movePricingGlider(initialTab);
    window.addEventListener("resize", () => {
      movePricingGlider(
        document.querySelector(".tab-btn.is-active") || tabBtns[0],
      );
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        movePricingGlider(
          document.querySelector(".tab-btn.is-active") || tabBtns[0],
        );
      });
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("is-active"));
      panels.forEach((p) => p.classList.remove("is-active"));
      btn.classList.add("is-active");
      movePricingGlider(btn);
      const target = document.getElementById(`tab-${btn.dataset.tab}`);
      if (target) target.classList.add("is-active");
    });
  });

  // 6B. Dịch vụ Nổi bật Carousel
  const svcTrack = document.getElementById("svc-track");
  const svcDots = document.querySelectorAll("#svc-dots .svc-dot");
  if (svcTrack && svcDots.length) {
    let svcIdx = 0;
    const moveSvc = (idx) => {
      const card = svcTrack.querySelector(".svc-card");
      if (!card) return;
      svcIdx = idx;
      const step = card.offsetWidth + 20;
      svcTrack.style.transform = `translateX(-${svcIdx * step}px)`;
      svcDots.forEach((d, i) => d.classList.toggle("is-active", i === svcIdx));
    };
    svcDots.forEach((dot) =>
      dot.addEventListener("click", () => moveSvc(Number(dot.dataset.idx))),
    );
    window.addEventListener("resize", () => moveSvc(svcIdx));
  }

  // 6C. Bảng giá Hosting đầy đủ 23 gói trên trang bang-gia.html
  const hostingFullPanels = document.getElementById("hosting-full-panels");
  if (hostingFullPanels) {
    const HOSTING_CATALOG = {
      "full-personal": {
        label: "Cá nhân",
        plans: [
          {
            name: "Cá Nhân",
            storage: "3GB",
            price: 279000,
            specs: [
              "70GB Băng thông",
              "30 Sub Domain",
              "3 MySQL",
              "3 Addon Domain",
              "30 Park Domain",
            ],
          },
          {
            name: "Cá Nhân +",
            storage: "4GB",
            price: 350000,
            featured: true,
            specs: [
              "120GB Băng thông",
              "40 Sub Domain",
              "4 MySQL",
              "4 Addon Domain",
              "40 Park Domain",
            ],
          },
          {
            name: "Cá Nhân ++",
            storage: "5GB",
            price: 406000,
            specs: [
              "160GB Băng thông",
              "60 Sub Domain",
              "5 MySQL",
              "5 Addon Domain",
              "60 Park Domain",
            ],
          },
          {
            name: "Cửa Hàng +",
            storage: "7GB",
            price: 500000,
            specs: [
              "280GB Băng thông",
              "120 Sub Domain",
              "7 MySQL",
              "7 Addon Domain",
              "120 Park Domain",
            ],
          },
          {
            name: "Cửa Hàng ++",
            storage: "8GB",
            price: 542000,
            specs: [
              "340GB Băng thông",
              "180 Sub Domain",
              "8 MySQL",
              "8 Addon Domain",
              "180 Park Domain",
            ],
          },
          {
            name: "Doanh Nghiệp",
            storage: "10GB",
            price: 600000,
            specs: [
              "KGH Băng thông",
              "400 Sub Domain",
              "10 MySQL",
              "10 Addon Domain",
              "400 Park Domain",
            ],
          },
        ],
      },
      "full-standard": {
        label: "Phổ thông",
        plans: [
          {
            name: "Doanh Nghiệp",
            storage: "16GB",
            price: 840000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "16 MySQL",
              "16 Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "DN +",
            storage: "20GB",
            price: 1000000,
            featured: true,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "20 MySQL",
              "20 Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "DN ++",
            storage: "30GB",
            price: 1340000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "30 MySQL",
              "30 Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "DN +++",
            storage: "40GB",
            price: 1667000,
            specs: [
              "KGH Băng thông",
              "KGH Địa chỉ email",
              "KGH Sub Domain",
              "40 MySQL",
              "40 Addon Domain",
              "Park Domain",
            ],
          },
          {
            name: "DN +++",
            storage: "50GB",
            price: 2000000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "50 MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "DN ++++",
            storage: "60GB",
            price: 2334000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "60 MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "DN +++++",
            storage: "70GB",
            price: 2670000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "70 MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "SEO HOSTING (DN)",
            storage: "80GB",
            price: 2980000,
            specs: [
              "KGH Băng thông",
              "10 Địa chỉ email",
              "KGH Sub Domain",
              "80 MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "SEO HOSTING PRO",
            storage: "90GB",
            price: 3200000,
            specs: [
              "KGH Băng thông",
              "20 Địa chỉ email",
              "KGH Sub Domain",
              "90 MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
        ],
      },
      "full-pro": {
        label: "Chuyên nghiệp",
        plans: [
          {
            name: "SUPER HOSTING",
            storage: "100GB",
            price: 3888000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "KGH MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "SUPER HOSTING +",
            storage: "120GB",
            price: 4428000,
            featured: true,
            specs: [
              "KGH Băng thông",
              "KGH Địa chỉ email",
              "KGH Sub Domain",
              "KGH MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "SUPER HOSTING ++",
            storage: "130GB",
            price: 4430000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "KGH MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "SUPER HOSTING +++",
            storage: "150GB",
            price: 5400000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "KGH MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "PREMIUM HOSTING +",
            storage: "200GB",
            price: 6000000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "KGH MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
        ],
      },
      "full-vip": {
        label: "VIP",
        plans: [
          {
            name: "PREMIUM HOSTING ++",
            storage: "300GB",
            price: 8000000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "KGH MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "TẬP ĐOÀN 500GB",
            storage: "500GB",
            price: 11000000,
            featured: true,
            specs: [
              "KGH Băng thông",
              "KGH Địa chỉ email",
              "KGH Sub Domain",
              "KGH MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
          {
            name: "TẬP ĐOÀN +",
            storage: "1TB",
            price: 16000000,
            specs: [
              "KGH Băng thông",
              "KGH Sub Domain",
              "KGH MySQL",
              "KGH Addon Domain",
              "KGH Park Domain",
            ],
          },
        ],
      },
    };

    const fmtVnd = (n) => `${Math.round(n).toLocaleString("vi-VN")}đ`;
    let currentCatalogTab = "full-personal";
    let currentYears = 1;
    let currentDiscount = 0;

    const renderHostingCatalog = () => {
      const group = HOSTING_CATALOG[currentCatalogTab];
      if (!group) return;
      const months = currentYears * 12;
      hostingFullPanels.innerHTML = `<div class="hosting-full-grid">${group.plans
        .map((plan) => {
          const origTotal = plan.price * months;
          const finalTotal = origTotal * (1 - currentDiscount);
          const saved = origTotal - finalTotal;
          const pkgLabel = `Hosting ${group.label} — ${plan.name} (${plan.storage}) • ${currentYears} năm (${fmtVnd(finalTotal)})`;
          return `
            <article class="hosting-full-card${plan.featured ? " is-featured" : ""}">
              ${plan.featured ? '<span class="hosting-full-badge">Phổ biến nhất</span>' : ""}
              <div class="hosting-full-head">
                <div>
                  <span class="hosting-full-eyebrow">GÓI HOSTING</span>
                  <h3>${plan.name}</h3>
                </div>
                <div class="hosting-full-storage">
                  <strong>${plan.storage}</strong>
                  <span>DUNG LƯỢNG</span>
                </div>
              </div>
              <div class="hosting-full-price">${fmtVnd(plan.price)}<span>/tháng</span></div>
              <ul class="hosting-full-specs">
                ${plan.specs.map((s) => `<li>✓ ${s}</li>`).join("")}
              </ul>
              <div class="hosting-full-summary">
                ${
                  saved > 0
                    ? `<div class="summary-top"><span>Tổng ${currentYears} năm</span><span class="summary-save">Tiết kiệm ${fmtVnd(saved)}</span></div>
                       <div class="summary-bottom"><s>${fmtVnd(origTotal)}</s><strong class="is-total">${fmtVnd(finalTotal)}</strong></div>`
                    : `<div class="summary-top"><span>Tổng ${currentYears} năm</span><strong class="is-total">${fmtVnd(finalTotal)}</strong></div>`
                }
              </div>
              <button type="button" class="btn btn-blue btn-full js-hosting-order" data-package="${pkgLabel}">
                Đăng ký →
              </button>
            </article>
          `;
        })
        .join("")}</div>`;
    };

    document.querySelectorAll("#hosting .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentCatalogTab = btn.dataset.tab || "full-personal";
        renderHostingCatalog();
      });
    });

    const termBtns = document.querySelectorAll(".hosting-term-btn");
    termBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentYears = Number(btn.dataset.years || 1);
        currentDiscount = Number(btn.dataset.discount || 0);
        termBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderHostingCatalog();
      });
    });

    hostingFullPanels.addEventListener("click", (e) => {
      const btn = e.target.closest(".js-hosting-order");
      if (!btn) return;
      openModal({
        triggerEl: btn,
        service: "hosting",
        packageName: btn.dataset.package || "Hosting",
      });
    });

    renderHostingCatalog();
  }

  // 7. Quy trình 6 bước dạng Split Interactive (ảnh lớn bên trái + 6 bước bên phải)
  const processSplit = document.getElementById("process-split");
  const processStepCards = Array.from(
    document.querySelectorAll("#process-steps-nav .process-step-card"),
  );
  const processSlides = Array.from(
    document.querySelectorAll("#process-stage-media .process-stage-slide"),
  );
  const processTag = document.getElementById("process-stage-tag");
  const processTitle = document.getElementById("process-stage-title");
  const processDesc = document.getElementById("process-stage-desc");

  if (processSplit && processStepCards.length && processSlides.length) {
    let activeStepIdx = 0;
    let processHoverTimer = null;
    let processAutoTimer = null;
    let processHovered = false;
    let processInView = false;

    const activateProcessStep = (idx) => {
      activeStepIdx =
        ((idx % processStepCards.length) + processStepCards.length) %
        processStepCards.length;
      const activeCard = processStepCards[activeStepIdx];

      processStepCards.forEach((card, i) => {
        const active = i === activeStepIdx;
        card.classList.toggle("is-active", active);
        card.setAttribute("aria-selected", active ? "true" : "false");
      });

      processSlides.forEach((slide, i) => {
        slide.classList.toggle("is-active", i === activeStepIdx);
      });

      if (processTag && activeCard.dataset.stepTag) {
        processTag.textContent = activeCard.dataset.stepTag;
      }
      if (processTitle) {
        processTitle.textContent =
          activeCard.querySelector("h3")?.textContent.trim() || "";
      }
      if (processDesc) {
        processDesc.textContent =
          activeCard.querySelector("p")?.textContent.trim() || "";
      }
    };

    const syncProcessTimer = () => {
      const prefersReduced =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (processAutoTimer) {
        clearInterval(processAutoTimer);
        processAutoTimer = null;
      }
      if (!prefersReduced && processInView && !processHovered) {
        processAutoTimer = setInterval(() => {
          activateProcessStep(activeStepIdx + 1);
        }, 4800);
      }
    };

    processStepCards.forEach((card, idx) => {
      card.addEventListener("mouseenter", () => {
        clearTimeout(processHoverTimer);
        processHoverTimer = setTimeout(() => activateProcessStep(idx), 80);
      });
      card.addEventListener("click", () => {
        clearTimeout(processHoverTimer);
        activateProcessStep(idx);
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activateProcessStep(idx);
        }
      });
    });

    processSplit.addEventListener("mouseenter", () => {
      processHovered = true;
      syncProcessTimer();
    });
    processSplit.addEventListener("mouseleave", () => {
      processHovered = false;
      clearTimeout(processHoverTimer);
      syncProcessTimer();
    });
    processSplit.addEventListener("focusin", () => {
      processHovered = true;
      syncProcessTimer();
    });
    processSplit.addEventListener("focusout", () => {
      if (!processSplit.contains(document.activeElement)) {
        processHovered = false;
        syncProcessTimer();
      }
    });

    if ("IntersectionObserver" in window) {
      const processObs = new IntersectionObserver(
        (entries) => {
          processInView = entries[0].isIntersecting;
          syncProcessTimer();
        },
        { threshold: 0.2 },
      );
      processObs.observe(processSplit);
    }

    activateProcessStep(0);
  }

  // 8. Đường sóng Timeline cho Stats Banner (hiển thị số tĩnh trực tiếp)
  const statsBanner = document.querySelector(".stats-banner");
  const statsWaveProgress = document.getElementById("stats-wave-progress");
  const statCols = Array.from(
    document.querySelectorAll("#stats-row .stat-col"),
  );
  if (statsBanner && statsWaveProgress && statCols.length) {
    const svgEl = statsWaveProgress.ownerSVGElement;
    const statsRowEl = document.getElementById("stats-row");
    const totalLen = statsWaveProgress.getTotalLength();
    statsWaveProgress.style.strokeDasharray = `${totalLen}`;
    let stepLengths = [
      totalLen * 0.2,
      totalLen * 0.45,
      totalLen * 0.7,
      totalLen,
    ];
    let manualStep = null;
    let cycleStart = performance.now();
    const CYCLE_MS = 5600;

    const findLengthForSvgX = (targetX) => {
      let lo = 0;
      let hi = totalLen;
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2;
        if (statsWaveProgress.getPointAtLength(mid).x < targetX) lo = mid;
        else hi = mid;
      }
      return (lo + hi) / 2;
    };

    const applyWaveLength = (drawnLen, activeIdx) => {
      statsWaveProgress.style.strokeDashoffset = `${Math.max(0, totalLen - drawnLen)}`;
      statCols.forEach((col, i) => {
        col.classList.toggle("is-passed", i <= activeIdx);
        col.classList.toggle("is-active", i === activeIdx);
      });
    };

    const wrapEl = svgEl ? svgEl.closest(".stats-timeline-wrap") : null;
    const syncNodesToWave = () => {
      if (!svgEl || !statsRowEl || !wrapEl) return;
      const svgRect = svgEl.getBoundingClientRect();
      if (!svgRect.width || !svgRect.height) return;
      const wrapRect = wrapEl.getBoundingClientRect();
      const svgTopInWrap = svgRect.top - wrapRect.top;

      stepLengths = statCols.map((col) => {
        const colRect = col.getBoundingClientRect();
        const centerX = colRect.left + colRect.width / 2 - svgRect.left;
        const svgX = Math.max(
          0,
          Math.min(1200, (centerX / svgRect.width) * 1200),
        );
        const len = findLengthForSvgX(svgX);
        const pt = statsWaveProgress.getPointAtLength(len);
        const node = col.querySelector(".stat-node");
        if (node) {
          const nodeYInWrap = svgTopInWrap + (pt.y / 110) * svgRect.height;
          const colTopInWrap = statsRowEl.offsetTop + col.offsetTop;
          node.style.top = `${nodeYInWrap - colTopInWrap}px`;
        }
        return len;
      });

      if (manualStep !== null) {
        applyWaveLength(stepLengths[manualStep] ?? totalLen, manualStep);
      }
    };

    statCols.forEach((col, idx) => {
      const focusStep = () => {
        manualStep = idx;
        statsWaveProgress.style.opacity = "1";
        applyWaveLength(stepLengths[idx] ?? totalLen, idx);
      };
      const releaseStep = () => {
        manualStep = null;
        cycleStart = performance.now();
      };
      col.addEventListener("mouseenter", focusStep);
      col.addEventListener("focus", focusStep);
      col.addEventListener("click", focusStep);
      col.addEventListener("mouseleave", releaseStep);
      col.addEventListener("blur", releaseStep);
    });

    syncNodesToWave();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncNodesToWave);
    }
    window.addEventListener("load", syncNodesToWave);
    window.addEventListener("resize", syncNodesToWave);

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      applyWaveLength(totalLen, statCols.length - 1);
    } else {
      const tickWave = (now) => {
        if (manualStep === null) {
          const t = ((now - cycleStart) % CYCLE_MS) / CYCLE_MS;
          if (t < 0.72) {
            const p = t / 0.72;
            const eased = 1 - Math.pow(1 - p, 1.35);
            const drawn = eased * totalLen;
            let passedIdx = -1;
            stepLengths.forEach((sLen, i) => {
              if (drawn >= sLen - 6) passedIdx = i;
            });
            statsWaveProgress.style.opacity = "1";
            applyWaveLength(drawn, passedIdx);
          } else if (t < 0.9) {
            statsWaveProgress.style.opacity = "1";
            applyWaveLength(totalLen, statCols.length - 1);
          } else {
            const fade = 1 - (t - 0.9) / 0.1;
            statsWaveProgress.style.opacity = `${Math.max(0, fade)}`;
            if (fade < 0.15) applyWaveLength(0, -1);
          }
        }
        requestAnimationFrame(tickWave);
      };
      requestAnimationFrame(tickWave);
    }
  }

  // Helper Focus Trap cho Dialog/Modal
  const getFocusableElements = (container) => {
    if (!container) return [];
    const selector = [
      "a[href]",
      "button:not([disabled])",
      "input:not([disabled]):not([type='hidden'])",
      "select:not([disabled])",
      "textarea:not([disabled])",
      "[tabindex]:not([tabindex='-1'])",
    ].join(",");
    return Array.from(container.querySelectorAll(selector)).filter((el) => {
      if (el.closest("[hidden]")) return false;
      return el.offsetParent !== null || el === document.activeElement;
    });
  };

  const handleDialogFocusTrap = (e, container) => {
    if (e.key !== "Tab") return;
    const focusables = getFocusableElements(container);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === first || !container.contains(document.activeElement)) {
        e.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !container.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  };

  // 9. Modal & Form liên hệ Demo
  const contactModal = document.getElementById("contact-modal");
  const contactDialog = contactModal?.querySelector(".contact-modal-dialog");
  const openContactBtn = document.getElementById("open-contact-modal");
  const closeContactBtn = document.getElementById("close-contact-modal");
  const contactBackdrop = document.getElementById("contact-modal-backdrop");
  const fullNameInput = document.getElementById("c-name");
  const phoneInput = document.getElementById("c-phone");
  const serviceSelect = document.getElementById("c-service");
  const packageGroup = document.getElementById("c-package-group");
  const packageInput = document.getElementById("c-package");
  const formStatus = document.getElementById("form-status");
  let lastModalTrigger = null;

  const openModal = ({ triggerEl = null, service = null, packageName = "" } = {}) => {
    if (!contactModal) return;
    lastModalTrigger = triggerEl || document.activeElement;
    if (serviceSelect && service) {
      serviceSelect.value = service;
    }
    if (packageGroup && packageInput) {
      if (packageName) {
        packageInput.value = packageName;
        packageGroup.hidden = false;
      } else {
        packageInput.value = "";
        packageGroup.hidden = true;
      }
    }
    if (formStatus) {
      formStatus.textContent = "";
      formStatus.className = "form-status";
    }
    contactModal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      (fullNameInput || closeContactBtn)?.focus();
    });
  };

  const closeModal = () => {
    if (!contactModal) return;
    contactModal.setAttribute("hidden", "");
    document.body.style.overflow = "";
    const trigger = lastModalTrigger;
    lastModalTrigger = null;
    if (trigger && trigger.isConnected && typeof trigger.focus === "function") {
      trigger.focus();
    }
  };

  if (openContactBtn) {
    openContactBtn.addEventListener("click", () =>
      openModal({ triggerEl: openContactBtn }),
    );
  }
  if (closeContactBtn) closeContactBtn.addEventListener("click", closeModal);
  if (contactBackdrop) contactBackdrop.addEventListener("click", closeModal);

  // Đăng ký gói Hosting trực tiếp từ bảng giá -> giữ nguyên gói đã chọn
  document
    .querySelectorAll(".hosting-matrix tfoot a[href='#contact']")
    .forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const cell = btn.closest("td");
        const row = cell?.parentElement;
        const table = btn.closest("table");
        const panel = btn.closest(".pricing-panel");
        const colIdx = row ? Array.from(row.children).indexOf(cell) : -1;
        const headerTh =
          colIdx > 0 && table
            ? table.querySelector(`thead tr th:nth-child(${colIdx + 1})`)
            : null;
        const planTitle =
          headerTh?.querySelector("h3")?.textContent.trim() || "";
        const planPrice =
          headerTh?.querySelector(".hm-price")?.textContent.replace(/\s+/g, "") ||
          "";
        const tabId = panel?.id?.replace(/^tab-/, "");
        const groupName = tabId
          ? document
              .querySelector(`.tab-btn[data-tab="${tabId}"]`)
              ?.textContent.trim() || ""
          : "";
        const pkgLabel = [
          groupName ? `Hosting ${groupName}` : "Hosting",
          planTitle,
          planPrice ? `(${planPrice})` : "",
        ]
          .filter(Boolean)
          .join(" — ");
        openModal({
          triggerEl: btn,
          service: "hosting",
          packageName: pkgLabel,
        });
      });
    });

  // Các nút mở modal dịch vụ cụ thể (Website, Mail Server, Tuyển dụng)
  document.querySelectorAll(".js-open-service-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal({
        triggerEl: btn,
        service: btn.dataset.service || "website",
        packageName: btn.dataset.package || "",
      });
    });
  });

  document.addEventListener("keydown", (e) => {
    if (!contactModal || contactModal.hasAttribute("hidden")) return;
    if (e.key === "Escape") {
      closeModal();
    } else if (e.key === "Tab") {
      handleDialogFocusTrap(e, contactDialog || contactModal);
    }
  });

  const contactForm = document.getElementById("contact-form");
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = fullNameInput?.value.trim() || "";
      const phone = phoneInput?.value.trim() || "";
      if (!name || !phone) {
        formStatus.textContent =
          "Vui lòng nhập đầy đủ Họ tên và Số điện thoại.";
        formStatus.className = "form-status is-error";
        return;
      }
      const chosenPkg = packageInput?.value.trim();
      formStatus.textContent = chosenPkg
        ? `Cảm ơn ${name}! Yêu cầu tư vấn (${chosenPkg}) tại Gia Lai đã được ghi nhận.`
        : `Cảm ơn ${name}! Yêu cầu tư vấn tại Gia Lai đã được ghi nhận.`;
      formStatus.className = "form-status is-success";
      contactForm.reset();
      if (packageGroup) packageGroup.hidden = true;
    });
  }

  // 10. Click đuôi tên miền (chip Hero hoặc bảng giá) để điền nhanh lên ô tra cứu
  const domainPricingEl = document.getElementById("domain-pricing");
  const domainInputEl = document.getElementById("domain-input");
  const domainSearchEl = document.getElementById("domain-search");
  function fillDomainWithTld(tld, shouldScroll) {
    if (!domainInputEl || !tld) return;
    let rawBase = domainInputEl.value.trim();
    if (/^(https?:)?\/\//i.test(rawBase)) {
      rawBase = rawBase.replace(/^(https?:)?\/\//i, "").split(/[/?#:]/)[0];
    }
    const currentVal = rawBase.split(".")[0] || "sotagialai";
    domainInputEl.value = `${currentVal}${tld}`;
    clearDomainResult();
    if (shouldScroll && domainSearchEl) {
      domainSearchEl.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => domainInputEl.focus(), 350);
    } else {
      domainInputEl.focus();
    }
  }
  document.querySelectorAll(".spaceship-tld-chip").forEach((chip) => {
    chip.addEventListener("click", () =>
      fillDomainWithTld(chip.dataset.tld, false),
    );
  });
  if (domainInputEl) {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!reducedMotion) {
      const sampleDomains = [
        "Nhập tên miền của bạn...",
        "sotagialai.vn",
        "thuonghieu.com",
        "quynhon.com.vn",
        "doanhnghiep.io.vn",
      ];
      let wordIdx = 0;
      let charIdx = 0;
      let isDeleting = false;
      let typeTimer = null;

      const tickTypewriter = () => {
        if (
          domainInputEl.value.trim() ||
          document.activeElement === domainInputEl
        ) {
          typeTimer = setTimeout(tickTypewriter, 400);
          return;
        }
        const word = sampleDomains[wordIdx];
        if (!isDeleting) {
          charIdx += 1;
          domainInputEl.placeholder = `${word.slice(0, charIdx)}|`;
          if (charIdx === word.length) {
            isDeleting = true;
            typeTimer = setTimeout(tickTypewriter, 5000);
            return;
          }
          typeTimer = setTimeout(tickTypewriter, 85);
        } else {
          charIdx -= 1;
          domainInputEl.placeholder =
            charIdx > 0 ? `${word.slice(0, charIdx)}|` : "|";
          if (charIdx === 0) {
            isDeleting = false;
            wordIdx = (wordIdx + 1) % sampleDomains.length;
            typeTimer = setTimeout(tickTypewriter, 350);
            return;
          }
          typeTimer = setTimeout(tickTypewriter, 45);
        }
      };

      domainInputEl.addEventListener("focus", () => {
        domainInputEl.placeholder = "Nhập tên miền của bạn...";
      });
      domainInputEl.addEventListener("blur", () => {
        if (!domainInputEl.value.trim()) {
          clearTimeout(typeTimer);
          charIdx = 0;
          isDeleting = false;
          tickTypewriter();
        }
      });

      tickTypewriter();
    }
  }
  if (domainPricingEl && domainInputEl && domainSearchEl) {
    domainPricingEl.addEventListener("click", (e) => {
      const featBtn = e.target.closest(".domain-feat-btn");
      if (featBtn) {
        fillDomainWithTld(featBtn.dataset.tld, true);
        return;
      }
      const row = e.target.closest("#domain-full-tbody tr");
      if (row) {
        const tld = row.dataset.tld;
        fillDomainWithTld(tld, true);
      }
    });
  }

  // 10B. Bảng giá chi tiết 41 đuôi tên miền (Việt Nam & Quốc tế từ sotagroup.vn)
  const toggleAllDomainsBtn = document.getElementById("toggle-all-domains");
  const collapseAllDomainsBtn = document.getElementById("collapse-all-domains");
  const domainFullPanel = document.getElementById("domain-full-panel");
  const domainFullTbody = document.getElementById("domain-full-tbody");
  const tldSearchInput = document.getElementById("tld-search-input");
  const domainGroupBtns = document.querySelectorAll(".domain-group-btn");

  if (domainFullPanel && domainFullTbody) {
    const DOMAIN_FULL_PRICES = [
      { tld: ".VN", init: "825.000đ", renew: "480.000đ", group: "vn" },
      { tld: ".COM.VN", init: "695.000đ", renew: "360.000đ", group: "vn" },
      { tld: ".NET.VN", init: "695.000đ", renew: "360.000đ", group: "vn" },
      { tld: ".EDU.VN", init: "400.000đ", renew: "200.000đ", group: "vn" },
      { tld: ".INFO.VN", init: "400.000đ", renew: "200.000đ", group: "vn" },
      { tld: ".GOV.VN", init: "400.000đ", renew: "200.000đ", group: "vn" },
      { tld: ".PRO.VN", init: "400.000đ", renew: "200.000đ", group: "vn" },
      { tld: ".AP.VN", init: "60.000đ", renew: "Liên hệ", group: "vn" },
      { tld: ".ON.VN", init: "400.000đ", renew: "400.000đ", group: "vn" },
      { tld: ".AD.VN", init: "200.000đ", renew: "200.000đ", group: "vn" },
      { tld: ".BIZ.VN", init: "445.000đ", renew: "355.000đ", group: "vn" },
      { tld: ".NAME.VN", init: "400.000đ", renew: "200.000đ", group: "vn" },
      { tld: ".HEALTH.VN", init: "200.000đ", renew: "200.000đ", group: "vn" },
      { tld: ".COM", init: "448.200đ", renew: "448.200đ", group: "intl" },
      { tld: ".NET", init: "490.000đ", renew: "490.000đ", group: "intl" },
      { tld: ".ORG", init: "385.000đ", renew: "385.000đ", group: "intl" },
      { tld: ".EU", init: "368.000đ", renew: "368.000đ", group: "intl" },
      { tld: ".US", init: "259.000đ", renew: "259.000đ", group: "intl" },
      { tld: ".BIZ", init: "429.000đ", renew: "429.000đ", group: "intl" },
      { tld: ".ASIA", init: "439.000đ", renew: "439.000đ", group: "intl" },
      { tld: ".CC", init: "300.000đ", renew: "300.000đ", group: "intl" },
      { tld: ".INFO", init: "695.000đ", renew: "695.000đ", group: "intl" },
      { tld: ".NAME", init: "320.000đ", renew: "320.000đ", group: "intl" },
      { tld: ".PRO", init: "750.000đ", renew: "750.000đ", group: "intl" },
      { tld: ".ME", init: "750.000đ", renew: "750.000đ", group: "intl" },
      { tld: ".TEL", init: "430.000đ", renew: "430.000đ", group: "intl" },
      { tld: ".WS", init: "904.000đ", renew: "904.000đ", group: "intl" },
      { tld: ".TOP", init: "250.000đ", renew: "250.000đ", group: "intl" },
      { tld: ".TV", init: "829.000đ", renew: "829.000đ", group: "intl" },
      { tld: ".ARCHI", init: "829.000đ", renew: "2.993.000đ", group: "intl" },
      { tld: ".MOBI", init: "1.088.000đ", renew: "1.088.000đ", group: "intl" },
      { tld: ".BZ", init: "849.000đ", renew: "849.000đ", group: "intl" },
      { tld: ".IN", init: "619.000đ", renew: "619.000đ", group: "intl" },
      { tld: ".CO.UK", init: "300.000đ", renew: "300.000đ", group: "intl" },
      { tld: ".CO", init: "770.000đ", renew: "770.000đ", group: "intl" },
      { tld: ".XYZ", init: "459.000đ", renew: "459.000đ", group: "intl" },
      { tld: ".TECH", init: "1.440.000đ", renew: "1.440.000đ", group: "intl" },
      { tld: ".DEV", init: "490.000đ", renew: "490.000đ", group: "intl" },
      { tld: ".HOST", init: "2.434.000đ", renew: "2.434.000đ", group: "intl" },
      { tld: ".PRESS", init: "1.857.000đ", renew: "1.857.000đ", group: "intl" },
      { tld: ".APP", init: "490.000đ", renew: "490.000đ", group: "intl" },
    ];

    let activeGroup = "all";

    const renderFullDomains = () => {
      const q = (tldSearchInput?.value || "").trim().toLowerCase();
      const rows = DOMAIN_FULL_PRICES.filter((item) => {
        const matchGroup = activeGroup === "all" || item.group === activeGroup;
        const matchQuery = !q || item.tld.toLowerCase().includes(q);
        return matchGroup && matchQuery;
      });
      if (!rows.length) {
        domainFullTbody.innerHTML =
          '<tr><td colspan="4" style="text-align:center;color:#6b7280;padding:24px;">Không tìm thấy đuôi tên miền phù hợp.</td></tr>';
        return;
      }
      domainFullTbody.innerHTML = rows
        .map(
          (item) =>
            `<tr data-tld="${item.tld.toLowerCase()}"><td><strong>${item.tld}</strong></td><td>${item.init}</td><td>${item.renew}</td><td><span class="domain-transfer-free">Miễn phí</span></td></tr>`,
        )
        .join("");
    };

    const setPanelOpen = (open) => {
      domainFullPanel.hidden = !open;
      if (toggleAllDomainsBtn) {
        toggleAllDomainsBtn.setAttribute(
          "aria-expanded",
          open ? "true" : "false",
        );
        toggleAllDomainsBtn.textContent = open
          ? "Thu gọn bảng giá tên miền ↑"
          : "Xem tất cả bảng giá tên miền (41 đuôi) ↓";
      }
      if (open) {
        renderFullDomains();
        domainFullPanel.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
    };

    if (!domainFullPanel.hidden) {
      renderFullDomains();
    }
    if (toggleAllDomainsBtn) {
      toggleAllDomainsBtn.addEventListener("click", () =>
        setPanelOpen(domainFullPanel.hidden),
      );
    }
    if (collapseAllDomainsBtn) {
      collapseAllDomainsBtn.addEventListener("click", () => {
        setPanelOpen(false);
        domainPricingEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    domainGroupBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGroup = btn.dataset.group || "all";
        domainGroupBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderFullDomains();
      });
    });
    if (tldSearchInput) {
      tldSearchInput.addEventListener("input", renderFullDomains);
    }
  }

  // Back to Top Button
  const backToTopBtn = document.getElementById("back-to-top");
  if (backToTopBtn) {
    const toggleBackToTop = () => {
      backToTopBtn.classList.toggle("is-visible", window.scrollY > 420);
    };
    window.addEventListener("scroll", toggleBackToTop, { passive: true });
    toggleBackToTop();
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Scroll Reveal (crisp fade-up with stagger)
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealGroups = [
    ".section-center",
    ".stats-banner-head",
    ".logos-head",
    ".orbit-header",
    ".orbit-stage",
    ".domain-feat-card",
    ".domain-full-panel",
    ".projects-stage",
    ".hosting-matrix-wrap",
    ".tier-card",
    ".svc-bento-card",
    ".process-step-card",
    ".sota-gallery-card",
    ".reviews-wall",
    ".cta-strip",
  ];
  const revealTargets = Array.from(
    document.querySelectorAll(revealGroups.join(",")),
  );

  if (revealTargets.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("is-revealed"));
    } else {
      // Stagger sibling items inside grids/rows for crisp sequential entrance
      const parentCounters = new WeakMap();
      revealTargets.forEach((el) => {
        const parent = el.parentElement;
        const idx = parent ? parentCounters.get(parent) || 0 : 0;
        if (parent) parentCounters.set(parent, idx + 1);
        const delayMs = Math.min(idx * 70, 280);
        el.style.setProperty("--reveal-delay", `${delayMs}ms`);
        el.classList.add("reveal-up");
      });

      const revealObs = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
      );

      revealTargets.forEach((el) => revealObs.observe(el));
    }
  }

  // Carousel 6 thẻ tên miền nổi bật trên Mobile (scroll-snap + dots)
  const featGrid = document.querySelector(".domain-featured-grid");
  const featDotsWrap = document.getElementById("domain-feat-dots");
  if (featGrid && featDotsWrap) {
    const featCards = Array.from(
      featGrid.querySelectorAll(".domain-feat-card"),
    );
    const dots = featCards.map((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `domain-feat-dot${i === 0 ? " is-active" : ""}`;
      dot.setAttribute("aria-label", `Xem thẻ tên miền ${i + 1}`);
      dot.addEventListener("click", () => {
        featCards[i].scrollIntoView({
          behavior: "smooth",
          inline: "center",
          block: "nearest",
        });
      });
      featDotsWrap.appendChild(dot);
      return dot;
    });

    let featScrollRaf = false;
    featGrid.addEventListener(
      "scroll",
      () => {
        if (featScrollRaf) return;
        featScrollRaf = true;
        requestAnimationFrame(() => {
          featScrollRaf = false;
          const center = featGrid.scrollLeft + featGrid.clientWidth / 2;
          let closestIdx = 0;
          let minDist = Infinity;
          featCards.forEach((card, i) => {
            const cardCenter = card.offsetLeft + card.offsetWidth / 2;
            const dist = Math.abs(cardCenter - center);
            if (dist < minDist) {
              minDist = dist;
              closestIdx = i;
            }
          });
          dots.forEach((d, i) =>
            d.classList.toggle("is-active", i === closestIdx),
          );
        });
      },
      { passive: true },
    );
  }

  // Lightbox xem ảnh hoạt động SOTA (CEO Vietnam style)
  const lightbox = document.getElementById("sota-lightbox");
  const lbTriggers = Array.from(document.querySelectorAll("[data-lb-index]"));
  if (lightbox && lbTriggers.length) {
    const lbItems = [
      {
        src: "images/sota-team-1.jpg",
        caption: "Đội ngũ Sota Group tại Hội nghị Doanh nghiệp BC Global",
      },
      {
        src: "images/sota-activity-1.jpg",
        caption: "Lễ ký kết hợp tác MOU cùng Đại học HUFLIT",
      },
      {
        src: "images/sota-team-2.jpg",
        caption:
          "Đội ngũ Sota Group tư vấn & kết nối chuyển đổi số doanh nghiệp",
      },
      {
        src: "images/sota-activity-4.jpg",
        caption: "Chương trình thúc đẩy chuyển đổi số cho Doanh nghiệp TP.HCM",
      },
      {
        src: "images/sota-activity-2.jpg",
        caption: "Sota Group đồng hành đào tạo cùng FPT Polytechnic",
      },
    ];
    const lbImg = document.getElementById("lb-img");
    const lbCaption = document.getElementById("lb-caption");
    const lbCounter = document.getElementById("lb-counter");
    const lbThumbs = document.getElementById("lb-thumbs");
    const lbPrev = document.getElementById("lb-prev");
    const lbNext = document.getElementById("lb-next");
    const lbClose = document.getElementById("lb-close");
    const lbZoom = document.getElementById("lb-zoom");
    const lbPlay = document.getElementById("lb-play");
    const lbFs = document.getElementById("lb-fullscreen");
    const lbThumbsToggle = document.getElementById("lb-thumbs-toggle");

    let currentIdx = 0;
    let playTimer = null;
    let lastLbTrigger = null;

    const thumbButtons = lbItems.map((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lb-thumb-btn";
      btn.setAttribute("aria-label", `Xem ảnh ${idx + 1}: ${item.caption}`);
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = "";
      btn.appendChild(img);
      btn.addEventListener("click", () => showSlide(idx));
      lbThumbs?.appendChild(btn);
      return btn;
    });

    const stopAutoPlay = () => {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
      }
      lbPlay?.classList.remove("is-active");
    };

    const showSlide = (idx) => {
      currentIdx = (idx + lbItems.length) % lbItems.length;
      const item = lbItems[currentIdx];
      lightbox.classList.remove("is-zoomed");
      lbZoom?.classList.remove("is-active");
      if (lbImg) {
        lbImg.src = item.src;
        lbImg.alt = item.caption;
      }
      if (lbCaption) lbCaption.textContent = item.caption;
      if (lbCounter)
        lbCounter.textContent = `${currentIdx + 1} / ${lbItems.length}`;
      thumbButtons.forEach((btn, i) =>
        btn.classList.toggle("is-active", i === currentIdx),
      );
    };

    const openLightbox = (idx, triggerEl = null) => {
      lastLbTrigger = triggerEl || document.activeElement;
      showSlide(idx);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      lbClose?.focus();
    };

    const closeLightbox = () => {
      stopAutoPlay();
      if (document.fullscreenElement === lightbox) {
        document.exitFullscreen?.().catch(() => {});
      }
      lightbox.hidden = true;
      lightbox.classList.remove("is-zoomed");
      document.body.style.overflow = "";
      const trigger = lastLbTrigger;
      lastLbTrigger = null;
      if (trigger && trigger.isConnected && typeof trigger.focus === "function") {
        trigger.focus();
      }
    };

    lbTriggers.forEach((trigger) => {
      const idx = Number(trigger.dataset.lbIndex || 0);
      trigger.addEventListener("click", () => openLightbox(idx, trigger));
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx, trigger);
        }
      });
    });

    lbPrev?.addEventListener("click", () => showSlide(currentIdx - 1));
    lbNext?.addEventListener("click", () => showSlide(currentIdx + 1));
    lbClose?.addEventListener("click", closeLightbox);

    const toggleZoom = () => {
      const zoomed = lightbox.classList.toggle("is-zoomed");
      lbZoom?.classList.toggle("is-active", zoomed);
    };
    lbZoom?.addEventListener("click", toggleZoom);
    lbImg?.addEventListener("click", toggleZoom);

    lbPlay?.addEventListener("click", () => {
      if (playTimer) {
        stopAutoPlay();
      } else {
        lbPlay.classList.add("is-active");
        playTimer = setInterval(() => showSlide(currentIdx + 1), 2800);
      }
    });

    lbFs?.addEventListener("click", () => {
      if (document.fullscreenElement === lightbox) {
        document.exitFullscreen?.().catch(() => {});
      } else {
        lightbox.requestFullscreen?.().catch(() => {});
      }
    });

    lbThumbsToggle?.addEventListener("click", () => {
      if (!lbThumbs) return;
      const willHide = !lbThumbs.hidden;
      lbThumbs.hidden = willHide;
      lbThumbsToggle.classList.toggle("is-active", !willHide);
    });

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lb-stage")) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showSlide(currentIdx - 1);
      else if (e.key === "ArrowRight") showSlide(currentIdx + 1);
      else if (e.key === "Tab") handleDialogFocusTrap(e, lightbox);
    });
  }
});
