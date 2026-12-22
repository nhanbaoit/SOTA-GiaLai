document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Menu Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mainNav = document.getElementById('main-nav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mainNav.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // 2. Hero Slider tự động + nút chấm
  const slides = document.querySelectorAll('#hero-slides .slide');
  const dots = document.querySelectorAll('#slider-dots .slider-dot');
  let slideIdx = 0;
  function showSlide(idx) {
    slides.forEach((s, i) => s.classList.toggle('is-active', i === idx));
    dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
    slideIdx = idx;
  }
  dots.forEach((dot) => dot.addEventListener('click', () => showSlide(Number(dot.dataset.slide))));
  if (slides.length > 1) {
    setInterval(() => showSlide((slideIdx + 1) % slides.length), 6000);
  }

  // 3. Domain Search Mode & Demo
  const modeBtns = document.querySelectorAll('.mode-btn');
  const domainForm = document.getElementById('domain-search-form');
  const domainInput = document.getElementById('domain-input');
  const domainResult = document.getElementById('domain-result');

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (domainInput) {
        domainInput.placeholder =
          btn.dataset.mode === 'multi'
            ? 'Nhập nhiều tên miền, cách nhau bởi dấu phẩy (vd: sota.vn, sota.com)'
            : 'Nhập tên miền bạn muốn tìm kiếm (vd: sotagialai.vn)';
      }
    });
  });

  if (domainForm && domainInput && domainResult) {
    domainForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = domainInput.value.trim();
      if (!val) {
        domainResult.textContent = 'Vui lòng nhập tên miền bạn muốn kiểm tra (vd: sotagialai.vn).';
        return;
      }
      domainResult.textContent = `Tên miền "${val}" sẵn sàng đăng ký tại Sota Gia Lai! Vui lòng để lại SĐT bên dưới để giữ tên miền.`;
    });
  }

  // 3B. Băng chuyền tên miền nhích từng thẻ, nút < > & dừng khi hover
  const marqueeWrap = document.querySelector('.domain-carousel-wrap');
  const marqueeTrack = document.querySelector('.marquee-track');
  const tldPrev = document.getElementById('tld-prev');
  const tldNext = document.getElementById('tld-next');
  if (marqueeWrap && marqueeTrack) {
    let paused = false;
    let animating = false;
    marqueeWrap.addEventListener('mouseenter', () => { paused = true; });
    marqueeWrap.addEventListener('mouseleave', () => { paused = false; });

    const stepNext = () => {
      if (animating) return;
      const firstCard = marqueeTrack.querySelector('.tld-card');
      if (!firstCard) return;
      animating = true;
      const step = firstCard.offsetWidth + 16;
      marqueeTrack.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
      marqueeTrack.style.transform = `translateX(-${step}px)`;
      setTimeout(() => {
        marqueeTrack.style.transition = 'none';
        firstCard.parentElement.appendChild(firstCard);
        marqueeTrack.style.transform = 'translateX(0)';
        animating = false;
      }, 520);
    };

    const stepPrev = () => {
      if (animating) return;
      const cards = marqueeTrack.querySelectorAll('.tld-card');
      if (!cards.length) return;
      animating = true;
      const lastCard = cards[cards.length - 1];
      const step = lastCard.offsetWidth + 16;
      marqueeTrack.style.transition = 'none';
      cards[0].parentElement.insertBefore(lastCard, cards[0]);
      marqueeTrack.style.transform = `translateX(-${step}px)`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          marqueeTrack.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
          marqueeTrack.style.transform = 'translateX(0)';
          setTimeout(() => { animating = false; }, 520);
        });
      });
    };

    if (tldNext) tldNext.addEventListener('click', stepNext);
    if (tldPrev) tldPrev.addEventListener('click', stepPrev);
    setInterval(() => { if (!paused) stepNext(); }, 2800);
  }

  // 4. Sticky Split Bảng giá Tên miền (tự đổi Quốc tế <-> Việt Nam khi lướt)
  const kickerEl = document.getElementById('domain-kicker');
  const titleEl = document.getElementById('domain-title');
  const descEl = document.getElementById('domain-desc');
  const indDots = document.querySelectorAll('.sticky-indicators .ind-dot');
  const domainGroups = document.querySelectorAll('[data-domain-group]');

  const domainCopy = {
    intl: {
      kicker: '01 / TÊN MIỀN QUỐC TẾ',
      title: 'Tên miền Quốc tế phổ biến',
      desc: 'Phù hợp doanh nghiệp mở rộng thị trường, đăng ký nhanh trong 5 phút và bảo mật chủ thể.'
    },
    vn: {
      kicker: '02 / TÊN MIỀN VIỆT NAM',
      title: 'Tên miền Việt Nam chính chủ',
      desc: 'Tăng uy tín pháp lý tại Việt Nam, ưu tiên thứ hạng Google.vn và được VNNIC bảo hộ.'
    }
  };

  if (domainGroups.length && kickerEl) {
    const intlGroup = document.querySelector('[data-domain-group="intl"]');
    const vnGroup = document.querySelector('[data-domain-group="vn"]');
    const indicatorsWrap = document.getElementById('domain-indicators');

    const setDomainActive = (key) => {
      if (!intlGroup || !vnGroup) return;
      intlGroup.classList.toggle('is-active', key === 'intl');
      vnGroup.classList.toggle('is-active', key === 'vn');
      if (indicatorsWrap) indicatorsWrap.classList.toggle('is-vn', key === 'vn');
      const info = domainCopy[key];
      if (!info) return;
      kickerEl.textContent = info.kicker;
      titleEl.textContent = info.title;
      descEl.textContent = info.desc;
      indDots.forEach((d) => d.classList.toggle('is-active', d.dataset.target === key));
    };

    indDots.forEach((dot) => {
      dot.addEventListener('click', () => setDomainActive(dot.dataset.target));
    });

    setDomainActive('intl');
  }

  // 5. Lọc dự án theo ngành + kéo ngang thanh filter
  const filterBar = document.querySelector('.filter-bar--sota');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  if (filterBar) {
    filterBar.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > 0) {
        e.preventDefault();
        filterBar.scrollLeft += e.deltaY;
      }
    }, { passive: false });
  }
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const filter = btn.dataset.filter;
      projectCards.forEach((card) => {
        card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });

  // 6. Tab Bảng giá (Website / Hosting) + Sliding Gold Pill Glider
  const pricingTabsWrap = document.querySelector('.pricing-tabs');
  const pricingGlider = pricingTabsWrap?.querySelector('.pricing-tab-glider');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.pricing-panel');

  const movePricingGlider = (activeBtn) => {
    if (!pricingTabsWrap || !pricingGlider || !activeBtn) return;
    const padLeft = parseFloat(getComputedStyle(pricingTabsWrap).paddingLeft) || 5;
    pricingGlider.style.width = `${activeBtn.offsetWidth}px`;
    pricingGlider.style.transform = `translateX(${activeBtn.offsetLeft - padLeft}px)`;
  };

  if (tabBtns.length) {
    const initialTab = document.querySelector('.tab-btn.is-active') || tabBtns[0];
    movePricingGlider(initialTab);
    window.addEventListener('resize', () => {
      movePricingGlider(document.querySelector('.tab-btn.is-active') || tabBtns[0]);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        movePricingGlider(document.querySelector('.tab-btn.is-active') || tabBtns[0]);
      });
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('is-active'));
      panels.forEach((p) => p.classList.remove('is-active'));
      btn.classList.add('is-active');
      movePricingGlider(btn);
      const target = document.getElementById(`tab-${btn.dataset.tab}`);
      if (target) target.classList.add('is-active');
    });
  });

  // 6A. Toggle xem thông số kỹ thuật Hosting
  const toggleSpecsBtn = document.getElementById('toggle-hosting-specs');
  const specsDrawer = document.getElementById('hosting-specs-drawer');
  if (toggleSpecsBtn && specsDrawer) {
    toggleSpecsBtn.addEventListener('click', () => {
      const isHidden = specsDrawer.hasAttribute('hidden');
      if (isHidden) {
        specsDrawer.removeAttribute('hidden');
        toggleSpecsBtn.setAttribute('aria-expanded', 'true');
        toggleSpecsBtn.innerHTML = 'Thu gọn thông số kỹ thuật <span aria-hidden="true">↑</span>';
      } else {
        specsDrawer.setAttribute('hidden', '');
        toggleSpecsBtn.setAttribute('aria-expanded', 'false');
        toggleSpecsBtn.innerHTML = 'Xem tất cả thông số kỹ thuật <span aria-hidden="true">↗</span>';
      }
    });
  }

  // 6B. Dịch vụ Nổi bật Carousel
  const svcTrack = document.getElementById('svc-track');
  const svcDots = document.querySelectorAll('#svc-dots .svc-dot');
  if (svcTrack && svcDots.length) {
    let svcIdx = 0;
    const moveSvc = (idx) => {
      const card = svcTrack.querySelector('.svc-card');
      if (!card) return;
      svcIdx = idx;
      const step = card.offsetWidth + 20;
      svcTrack.style.transform = `translateX(-${svcIdx * step}px)`;
      svcDots.forEach((d, i) => d.classList.toggle('is-active', i === svcIdx));
    };
    svcDots.forEach((dot) => dot.addEventListener('click', () => moveSvc(Number(dot.dataset.idx))));
    window.addEventListener('resize', () => moveSvc(svcIdx));
  }

  // 7. Quy trình 6 bước dạng Hover Morph Panels (Hostinger style)
  const morphSteps = Array.from(document.querySelectorAll('#process-morph .morph-step'));
  if (morphSteps.length) {
    const activateStep = (target) => {
      morphSteps.forEach((step) => step.classList.toggle('is-active', step === target));
    };
    morphSteps.forEach((step) => {
      step.addEventListener('mouseenter', () => activateStep(step));
      step.addEventListener('click', () => activateStep(step));
      step.addEventListener('focus', () => activateStep(step));
    });
  }

  // 8. Hiệu ứng Count-Up cho Stats Banner khi cuộn tới
  const statsBanner = document.querySelector('.stats-banner');
  const countNums = document.querySelectorAll('.count-num');
  if (statsBanner && countNums.length) {
    let counted = false;
    const runCountUp = () => {
      if (counted) return;
      counted = true;
      const duration = 1500;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        countNums.forEach((el) => {
          const target = Number(el.dataset.target || 0);
          const suffix = el.dataset.suffix || '';
          const pad = Number(el.dataset.pad || 0);
          const val = Math.round(target * eased);
          let text = val >= 1000 ? val.toLocaleString('vi-VN') : String(val);
          if (pad > 0) text = text.padStart(pad, '0');
          el.textContent = text + suffix;
        });
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const statsObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runCountUp();
          statsObs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    statsObs.observe(statsBanner);
  }

  // 9. Modal & Form liên hệ Demo
  const contactModal = document.getElementById('contact-modal');
  const openContactBtn = document.getElementById('open-contact-modal');
  const closeContactBtn = document.getElementById('close-contact-modal');
  const contactBackdrop = document.getElementById('contact-modal-backdrop');
  const fullNameInput = document.getElementById('fullName');

  const openModal = () => {
    if (!contactModal) return;
    contactModal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    setTimeout(() => fullNameInput?.focus(), 60);
  };
  const closeModal = () => {
    if (!contactModal) return;
    contactModal.setAttribute('hidden', '');
    document.body.style.overflow = '';
  };

  if (openContactBtn) openContactBtn.addEventListener('click', openModal);
  if (closeContactBtn) closeContactBtn.addEventListener('click', closeModal);
  if (contactBackdrop) contactBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && contactModal && !contactModal.hasAttribute('hidden')) {
      closeModal();
    }
  });

  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('fullName').value.trim();
      const phone = document.getElementById('phone').value.trim();
      if (!name || !phone) {
        formStatus.textContent = 'Vui lòng nhập đầy đủ Họ tên và Số điện thoại.';
        formStatus.className = 'form-status is-error';
        return;
      }
      formStatus.textContent = `Cảm ơn ${name}! Yêu cầu tư vấn tại Gia Lai đã được ghi nhận.`;
      formStatus.className = 'form-status is-success';
      contactForm.reset();
    });
  }

  // 10. Click đuôi tên miền trong bảng giá để điền nhanh lên ô tra cứu
  const domainPricingEl = document.getElementById('domain-pricing');
  const domainInputEl = document.getElementById('domain-input');
  const domainSearchEl = document.getElementById('domain-search');
  if (domainPricingEl && domainInputEl && domainSearchEl) {
    domainPricingEl.addEventListener('click', (e) => {
      const row = e.target.closest('.price-table-2col .table-row');
      if (!row) return;
      const tld = row.querySelector('strong')?.textContent.trim().toLowerCase();
      if (!tld) return;
      const currentVal = domainInputEl.value.trim().split('.')[0] || 'sotagialai';
      domainInputEl.value = `${currentVal}${tld}`;
      domainSearchEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => domainInputEl.focus(), 350);
    });
  }

  // 11. Sticky Floating Pill Sub-Nav + Sliding Black Pill (Hostinger style)
  const floatingNav = document.getElementById('floating-subnav');
  if (floatingNav) {
    const fnavGlider = floatingNav.querySelector('.fnav-glider');
    const fnavLinks = Array.from(floatingNav.querySelectorAll('.fnav-item'));
    const fnavSections = fnavLinks
      .map((link) => document.getElementById(link.dataset.section))
      .filter(Boolean);

    const moveGlider = (activeLink) => {
      if (!fnavGlider || !activeLink) return;
      const padLeft = parseFloat(getComputedStyle(floatingNav).paddingLeft) || 5;
      fnavGlider.style.width = `${activeLink.offsetWidth}px`;
      fnavGlider.style.transform = `translateX(${activeLink.offsetLeft - padLeft}px)`;
    };

    let clickLockTimer = null;

    const setActiveLink = (activeLink) => {
      if (!activeLink) return;
      fnavLinks.forEach((link) => {
        link.classList.toggle('is-active', link === activeLink);
      });
      moveGlider(activeLink);
    };

    const updateFloatingNav = () => {
      if (clickLockTimer) return;
      const triggerViewportY = 240;
      let activeId = fnavSections[0]?.id || '';
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (atBottom && fnavSections.length) {
        activeId = fnavSections[fnavSections.length - 1].id;
      } else {
        for (const sec of fnavSections) {
          if (sec.getBoundingClientRect().top <= triggerViewportY) {
            activeId = sec.id;
          }
        }
      }
      const activeLink =
        fnavLinks.find((link) => link.dataset.section === activeId) || fnavLinks[0];
      setActiveLink(activeLink);
    };

    fnavLinks.forEach((link) => {
      link.addEventListener('click', () => {
        setActiveLink(link);
        clearTimeout(clickLockTimer);
        clickLockTimer = setTimeout(() => {
          clickLockTimer = null;
          updateFloatingNav();
        }, 750);
      });
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateFloatingNav);
    }

    window.addEventListener('scroll', updateFloatingNav, { passive: true });
    window.addEventListener('resize', updateFloatingNav);
    updateFloatingNav();
  }
});
